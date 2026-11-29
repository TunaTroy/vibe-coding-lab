import { DailyActivity } from '@prisma/client';

const DAY = 86_400_000;
const MAX_ATTEMPT_SECONDS = 30 * 60;
const vietnamDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
});

export type ActivityTotals = Pick<DailyActivity, 'attempts' | 'xp' | 'seconds' | 'checkedIn' | 'freezeUsed'>;
const emptyDay: ActivityTotals = { attempts: 0, xp: 0, seconds: 0, checkedIn: false, freezeUsed: false };

export function learningDate(timestamp: Date): Date {
  const parts = Object.fromEntries(vietnamDate.formatToParts(timestamp).map(part => [part.type, part.value]));
  return new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
}

export function moveDate(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY);
}

export function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function hasActivity(activity?: ActivityTotals | null): boolean {
  return !!activity && (activity.attempts > 0 || activity.checkedIn);
}

export function summarizeActivity(activities: Array<ActivityTotals & { date: Date }>, today: Date) {
  const from = moveDate(today, -89);
  const present = new Map<string, ActivityTotals>();
  let span = 0;
  let longest = 0;
  let longestInWindow = 0;
  let windowSpan = 0;
  let lastCovered = -Infinity;
  let lastActiveDate: string | null = null;
  let activeDays = 0;
  let seconds = 0;
  let xp = 0;

  for (const { date, ...activity } of activities) {
    const key = dateKey(date);
    const inWindow = date >= from;
    xp += activity.xp;
    if (inWindow) {
      present.set(key, activity);
      seconds += activity.seconds;
    }
    const active = hasActivity(activity);
    if (!active && !activity.freezeUsed) continue;
    if (date.getTime() - lastCovered !== DAY) {
      span = 0;
      windowSpan = 0;
    }
    lastCovered = date.getTime();
    if (active) {
      span += 1;
      longest = Math.max(longest, span);
      lastActiveDate = key;
      if (inWindow) {
        activeDays += 1;
        windowSpan += 1;
        longestInWindow = Math.max(longestInWindow, windowSpan);
      }
    }
  }

  const calendar = Array.from({ length: 90 }, (_, index) => {
    const date = dateKey(moveDate(from, index));
    return { date, ...(present.get(date) ?? emptyDay) };
  });
  return {
    streak: { current: today.getTime() - lastCovered <= DAY ? span : 0, longest, lastActiveDate },
    xp,
    calendar,
    summary: { activeDays, seconds, longest: longestInWindow },
  };
}

export function learnerLevel(xp: number) {
  let number = 1;
  let current = xp;
  let goal = 200;
  while (current >= goal) {
    current -= goal;
    number += 1;
    goal += 100;
  }
  return { number, xp, current, goal, next: goal - current };
}

export function attemptSeconds(startedAt: Date, completedAt: Date): number {
  const elapsed = Math.floor((completedAt.getTime() - startedAt.getTime()) / 1000);
  return Math.min(MAX_ATTEMPT_SECONDS, Math.max(0, elapsed));
}
