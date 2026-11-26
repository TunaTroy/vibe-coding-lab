import { MilestoneKind, Prisma, StreakState } from '@prisma/client';
import { prisma } from '../config/prisma';
import { dateKey, learnerLevel, learningDate, moveDate, summarizeActivity } from './learningActivity';
import { StreakService } from './streakService';

const CHECK_IN_REWARD = 10;
const FREEZE_PRICE = 100;
type Tx = Prisma.TransactionClient;
type Period = 'week' | 'month';
type Metric = 'xp' | 'time';
type Source = 'CHECK_IN' | 'STREAK_FREEZE' | 'MILESTONE';

export class DashboardError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

function milestoneKey(userId: string, id: string): string {
  return `MILESTONE:${userId}:${id}`;
}

function milestoneProgress(kind: MilestoneKind, state: Pick<StreakState, 'longestCount' | 'totalXp'> | null) {
  return kind === 'STREAK' ? state?.longestCount ?? 0 : learnerLevel(state?.totalXp ?? 0).number;
}

async function dashboardSnapshot(tx: Tx, userId: string, today: Date) {
  const [user, activities, milestones] = await Promise.all([
    tx.user.findUnique({ where: { id: userId }, select: { coinBalance: true, streakState: true } }),
    tx.dailyActivity.findMany({ where: { userId, date: { gte: moveDate(today, -89), lte: today } }, orderBy: { date: 'asc' } }),
    tx.milestone.findMany({
      where: { OR: [{ active: true }, { claims: { some: { userId } } }] },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      include: { claims: { where: { userId }, select: { rewardKey: true } } },
    }),
  ]);
  if (!user) throw new DashboardError(401, 'Tài khoản không còn hoạt động.');
  const { calendar, summary } = summarizeActivity(activities, today);
  const state = user.streakState;
  const lastActive = state?.lastActiveDate;
  const streak = {
    current: lastActive && lastActive >= moveDate(today, -1) && lastActive <= today ? state.currentCount : 0,
    longest: state?.longestCount ?? 0,
    lastActiveDate: lastActive ? dateKey(lastActive) : null,
  };
  const level = learnerLevel(state?.totalXp ?? 0);
  return {
    today: dateKey(today),
    coins: user.coinBalance,
    streak,
    level,
    checkIn: { done: calendar[89].checkedIn, reward: CHECK_IN_REWARD },
    freeze: { balance: state?.freezeBalance ?? 0, price: FREEZE_PRICE },
    calendar,
    summary,
    milestones: milestones.map(item => {
      const progress = milestoneProgress(item.kind, state);
      const status = item.claims.length ? 'claimed' : progress >= item.threshold ? 'ready' : 'locked';
      return {
        id: item.id, kind: item.kind === 'STREAK' ? 'streak' : 'level', title: item.title,
        goal: item.threshold, reward: item.coinReward, progress, status,
      };
    }),
  };
}

async function logCoin(tx: Tx, userId: string, amount: number, source: Source, referenceId: string, rewardKey: string, reason: string) {
  await tx.coinTransaction.create({ data: { userId, amount, source, referenceId, rewardKey, reason } });
}

export class DashboardService {
  constructor(private readonly now = () => new Date()) {}

  async getDashboard(userId: string) {
    const today = learningDate(this.now());
    return prisma.$transaction(tx => dashboardSnapshot(tx, userId, today), { isolationLevel: 'RepeatableRead' });
  }

  private async mutate(userId: string, operation: (tx: Tx, now: Date) => Promise<boolean>) {
    return prisma.$transaction(async tx => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
      if (!locked.length) throw new DashboardError(401, 'Tài khoản không còn hoạt động.');
      const now = this.now();
      const changed = await operation(tx, now);
      return { changed, dashboard: await dashboardSnapshot(tx, userId, learningDate(now)) };
    });
  }

  async checkIn(userId: string) {
    return this.mutate(userId, async (tx, now) => {
      if (!await StreakService.recordActivity(tx, userId, { type: 'check-in', at: now })) return false;
      const day = dateKey(learningDate(now));
      await logCoin(tx, userId, CHECK_IN_REWARD, 'CHECK_IN', day, `CHECKIN:${userId}:${day}`, 'Điểm danh hằng ngày');
      await tx.user.update({ where: { id: userId }, data: { coinBalance: { increment: CHECK_IN_REWARD } } });
      return true;
    });
  }

  async buyFreeze(userId: string, requestId: string) {
    return this.mutate(userId, async tx => {
      const rewardKey = `FREEZE:${userId}:${requestId}`;
      if (await tx.coinTransaction.findUnique({ where: { rewardKey }, select: { id: true } })) return false;
      const balance = await tx.user.updateMany({
        where: { id: userId, coinBalance: { gte: FREEZE_PRICE } },
        data: { coinBalance: { decrement: FREEZE_PRICE } },
      });
      if (!balance.count) throw new DashboardError(409, 'Bạn chưa đủ Đô la Đạt để mua Streak Freeze.');
      await logCoin(tx, userId, -FREEZE_PRICE, 'STREAK_FREEZE', requestId, rewardKey, 'Mua Streak Freeze');
      await tx.streakState.upsert({
        where: { userId },
        create: { userId, freezeBalance: 1 },
        update: { freezeBalance: { increment: 1 } },
      });
      return true;
    });
  }

  async claimMilestone(userId: string, milestoneId: string) {
    return this.mutate(userId, async (tx, now) => {
      const item = await tx.milestone.findUnique({
        where: { id: milestoneId },
        include: { claims: { where: { userId }, select: { rewardKey: true } } },
      });
      if (!item) throw new DashboardError(404, 'Không tìm thấy mốc thưởng.');
      if (item.claims.length) return false;
      if (!item.active) throw new DashboardError(404, 'Không tìm thấy mốc thưởng.');
      const state = await tx.streakState.findUnique({ where: { userId }, select: { longestCount: true, totalXp: true } });
      if (milestoneProgress(item.kind, state) < item.threshold) throw new DashboardError(409, 'Bạn chưa đạt mốc thưởng này.');
      const rewardKey = milestoneKey(userId, item.id);
      await logCoin(tx, userId, item.coinReward, 'MILESTONE', item.id, rewardKey, item.title);
      await tx.userMilestone.create({ data: { userId, milestoneId, rewardKey, claimedAt: now } });
      await tx.user.update({ where: { id: userId }, data: { coinBalance: { increment: item.coinReward } } });
      return true;
    });
  }

  async getLeaderboard(currentUserId: string, period: Period, metric: Metric) {
    const today = learningDate(this.now());
    const first = period === 'month' ? moveDate(today, 1 - today.getUTCDate())
      : moveDate(today, -((today.getUTCDay() + 6) % 7));
    const sums = await prisma.dailyActivity.groupBy({
      by: ['userId'],
      where: { date: { gte: first, lte: today }, user: { role: 'STUDENT' } },
      _sum: { xp: true, seconds: true },
    });
    const field = metric === 'xp' ? 'xp' : 'seconds';
    const points = new Map(sums.map(row => [row.userId, Number(row._sum[field])]));
    const students = await prisma.user.findMany({
      where: { id: { in: [...points.keys()] }, role: 'STUDENT' },
      select: { id: true, email: true },
      orderBy: { email: 'asc' },
    });
    return students
      .flatMap(student => {
        const value = points.get(student.id);
        return value ? [{ name: student.email.split('@')[0], value, isCurrentUser: student.id === currentUserId }] : [];
      })
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, 'vi'))
      .map((student, index) => ({ ...student, rank: index + 1 }));
  }
}
