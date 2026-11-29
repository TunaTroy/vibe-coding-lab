import { Prisma } from '@prisma/client';
import { attemptSeconds, learningDate, moveDate } from './learningActivity';

type ActivityEvent =
  | { type: 'check-in'; at: Date }
  | { type: 'attempt'; startedAt: Date; at: Date; score: number };

export class StreakService {
  // The caller holds the User row lock and, for an attempt, has just finalized it.
  static async recordActivity(tx: Prisma.TransactionClient, userId: string, event: ActivityEvent): Promise<boolean> {
    const day = learningDate(event.at);
    const attempt = event.type === 'attempt' ? event : null;
    if (attempt && (!Number.isInteger(attempt.score) || attempt.score < 0 || attempt.score > 100 ||
        !Number.isFinite(attempt.startedAt.getTime()))) {
      throw new RangeError('Invalid completed attempt activity.');
    }

    const state = await tx.streakState.findUnique({ where: { userId } });
    const previous = state?.lastActiveDate ?? null;
    if (previous && day < previous) throw new RangeError('Activity predates the current streak state.');
    const where = { userId_date: { userId, date: day } };
    const checkedIn = event.type === 'check-in';
    if (checkedIn && (await tx.dailyActivity.findUnique({ where, select: { checkedIn: true } }))?.checkedIn) {
      return false;
    }

    const yesterday = moveDate(day, -1);
    const freezeBalance = state?.freezeBalance ?? 0;
    const useFreeze = previous?.getTime() === moveDate(day, -2).getTime() && freezeBalance > 0;
    if (useFreeze) {
      await tx.dailyActivity.upsert({
        where: { userId_date: { userId, date: yesterday } },
        create: { userId, date: yesterday, freezeUsed: true },
        update: { freezeUsed: true },
      });
    }

    const sameDay = previous?.getTime() === day.getTime();
    const continued = useFreeze || previous?.getTime() === yesterday.getTime();
    const previousCount = state?.currentCount ?? 0;
    const currentCount = sameDay ? previousCount : continued ? previousCount + 1 : 1;
    const xp = attempt?.score ?? 0;
    const seconds = attempt ? attemptSeconds(attempt.startedAt, attempt.at) : 0;
    const attempts = Number(attempt !== null);
    await tx.dailyActivity.upsert({
      where,
      create: { userId, date: day, xp, seconds, attempts, checkedIn },
      update: {
        xp: { increment: xp },
        seconds: { increment: seconds },
        attempts: { increment: attempts },
        ...(checkedIn ? { checkedIn: true } : {}),
      },
    });

    const totals = {
      lastActiveDate: day,
      currentCount,
      longestCount: Math.max(state?.longestCount ?? 0, currentCount),
      freezeBalance: freezeBalance - Number(useFreeze),
      totalXp: (state?.totalXp ?? 0) + xp,
    };
    await tx.streakState.upsert({
      where: { userId },
      create: { userId, ...totals },
      update: totals,
    });
    return true;
  }
}
