import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { dateKey, learnerLevel, learningDate, moveDate, recordLearningActivity, summarizeActivity } from './learningActivity';

const CHECK_IN_REWARD = 10;
const FREEZE_PRICE = 100;
const milestones = [
  { id: 'streak-7', kind: 'streak', title: 'Khởi động bền bỉ', goal: 7, reward: 25 },
  { id: 'streak-14', kind: 'streak', title: 'Hai tuần giữ nhịp', goal: 14, reward: 50 },
  { id: 'streak-30', kind: 'streak', title: 'Đội trưởng kỷ luật', goal: 30, reward: 100 },
  { id: 'level-3', kind: 'level', title: 'Gương mặt triển vọng', goal: 3, reward: 25 },
  { id: 'level-5', kind: 'level', title: 'Cầu thủ chủ lực', goal: 5, reward: 50 },
  { id: 'level-10', kind: 'level', title: 'Ngôi sao học viện', goal: 10, reward: 100 },
] as const;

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

async function dashboardSnapshot(tx: Tx, userId: string, today: Date) {
  const [user, activities, claims] = await Promise.all([
    tx.user.findUnique({ where: { id: userId }, select: { coinBalance: true, streakFreezeCount: true } }),
    tx.dailyActivity.findMany({ where: { userId, date: { lte: today } }, orderBy: { date: 'asc' } }),
    tx.coinTransaction.findMany({
      where: { userId, rewardKey: { in: milestones.map(item => milestoneKey(userId, item.id)) } },
      select: { rewardKey: true },
    }),
  ]);
  if (!user) throw new DashboardError(401, 'Tài khoản không còn hoạt động.');
  const { calendar, streak, summary, xp } = summarizeActivity(activities, today);
  const level = learnerLevel(xp);
  const claimed = new Set(claims.map(transaction => transaction.rewardKey));
  return {
    today: dateKey(today),
    coins: user.coinBalance,
    streak,
    level,
    checkIn: { done: calendar[89].checkedIn, reward: CHECK_IN_REWARD },
    freeze: { balance: user.streakFreezeCount, price: FREEZE_PRICE },
    calendar,
    summary,
    milestones: milestones.map(item => {
      const progress = item.kind === 'streak' ? streak.longest : level.number;
      const status = claimed.has(milestoneKey(userId, item.id)) ? 'claimed' : progress >= item.goal ? 'ready' : 'locked';
      return { ...item, progress, status };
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

  private async mutate(userId: string, operation: (tx: Tx, today: Date) => Promise<boolean>) {
    return prisma.$transaction(async tx => {
      const locked = await tx.$queryRaw<Array<{ id: string }>>`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
      if (!locked.length) throw new DashboardError(401, 'Tài khoản không còn hoạt động.');
      const today = learningDate(this.now());
      const changed = await operation(tx, today);
      return { changed, dashboard: await dashboardSnapshot(tx, userId, today) };
    });
  }

  async checkIn(userId: string) {
    return this.mutate(userId, async (tx, today) => {
      if (!await recordLearningActivity(tx, userId, today, { type: 'check-in' })) return false;
      const day = dateKey(today);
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
        data: { coinBalance: { decrement: FREEZE_PRICE }, streakFreezeCount: { increment: 1 } },
      });
      if (!balance.count) throw new DashboardError(409, 'Bạn chưa đủ Đô la Đạt để mua Streak Freeze.');
      await logCoin(tx, userId, -FREEZE_PRICE, 'STREAK_FREEZE', requestId, rewardKey, 'Mua Streak Freeze');
      return true;
    });
  }

  async claimMilestone(userId: string, milestoneId: string) {
    return this.mutate(userId, async (tx, today) => {
      const dashboard = await dashboardSnapshot(tx, userId, today);
      const item = dashboard.milestones.find(milestone => milestone.id === milestoneId);
      if (!item) throw new DashboardError(404, 'Không tìm thấy mốc thưởng.');
      if (item.status === 'claimed') return false;
      if (item.status !== 'ready') throw new DashboardError(409, 'Bạn chưa đạt mốc thưởng này.');
      await logCoin(tx, userId, item.reward, 'MILESTONE', item.id, milestoneKey(userId, item.id), item.title);
      await tx.user.update({ where: { id: userId }, data: { coinBalance: { increment: item.reward } } });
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
