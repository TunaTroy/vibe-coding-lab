import { randomUUID } from 'node:crypto';
import { prisma } from '../config/prisma';
import { StreakService } from '../services/streakService';

describe('StreakService on disposable PostgreSQL', () => {
  let userId: string;

  beforeAll(async () => {
    const url = new URL(process.env.DATABASE_URL ?? '');
    if (url.hostname !== 'localhost' || url.port !== '5432' ||
        !/^\/todo_app_coin_test_\d+$/.test(url.pathname) || (url.searchParams.get('schema') ?? 'public') !== 'public') {
      throw new Error('Use an isolated local PostgreSQL test database.');
    }
    const [actual] = await prisma.$queryRaw<Array<{ database: string; address: string; schema: string; port: number }>>
      `SELECT current_database() AS database, inet_server_addr()::text AS address, current_schema() AS schema, inet_server_port() AS port`;
    expect(actual).toMatchObject({ database: url.pathname.slice(1), schema: 'public', port: 5432 });
    expect(['::1/128', '127.0.0.1/32']).toContain(actual.address);
  });

  beforeEach(async () => {
    userId = (await prisma.user.create({ data: { email: `streak-${randomUUID()}@test.local` } })).id;
  });

  afterEach(async () => {
    if (userId) await prisma.user.delete({ where: { id: userId } });
  });

  function record(event: Parameters<typeof StreakService.recordActivity>[2]) {
    return prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
      return StreakService.recordActivity(tx, userId, event);
    });
  }

  const checkIn = (at: string) => record({ type: 'check-in', at: new Date(at) });

  it('records learning at 23:59 and 00:01 in Vietnam across month and year boundaries', async () => {
    await record({ type: 'attempt', startedAt: new Date('2026-12-31T16:58:00Z'), at: new Date('2026-12-31T16:59:00Z'), score: 70 });
    await record({ type: 'attempt', startedAt: new Date('2026-12-31T16:59:00Z'), at: new Date('2026-12-31T17:01:00Z'), score: 0 });
    expect(await prisma.dailyActivity.findMany({ where: { userId }, orderBy: { date: 'asc' } })).toMatchObject([
      { date: new Date('2026-12-31'), attempts: 1, xp: 70, seconds: 60 },
      { date: new Date('2027-01-01'), attempts: 1, xp: 0, seconds: 120 },
    ]);
    expect(await prisma.streakState.findUnique({ where: { userId } })).toMatchObject({
      lastActiveDate: new Date('2027-01-01'), currentCount: 2, longestCount: 2, totalXp: 70,
    });
  });

  it('counts multiple same-day attempts and one check-in as one streak day', async () => {
    const at = new Date('2026-11-25T01:10:00Z');
    await record({ type: 'attempt', startedAt: new Date('2026-11-25T01:00:00Z'), at, score: 100 });
    await record({ type: 'attempt', startedAt: new Date('2026-11-25T01:09:00Z'), at, score: 30 });
    expect(await Promise.all([checkIn(at.toISOString()), checkIn(at.toISOString())])).toEqual(expect.arrayContaining([true, false]));
    expect(await prisma.dailyActivity.findFirst({ where: { userId } })).toMatchObject({
      attempts: 2, xp: 130, seconds: 660, checkedIn: true,
    });
    expect(await prisma.streakState.findUnique({ where: { userId } })).toMatchObject({ currentCount: 1, totalXp: 130 });
  });

  it.each([
    [2, '2026-11-27T01:00:00Z', 2, 1, true],
    [0, '2026-11-27T01:00:00Z', 1, 0, false],
    [2, '2026-11-28T01:00:00Z', 1, 2, false],
  ])('handles stock %i and return on %s', async (stock, returnedAt, currentCount, remaining, used) => {
    await checkIn('2026-11-25T01:00:00Z');
    await prisma.streakState.update({ where: { userId }, data: { freezeBalance: stock } });
    await checkIn(returnedAt);
    expect(await prisma.streakState.findUnique({ where: { userId } })).toMatchObject({ currentCount, freezeBalance: remaining });
    const frozen = await prisma.dailyActivity.findMany({ where: { userId, freezeUsed: true } });
    expect(frozen).toHaveLength(used ? 1 : 0);
    if (used) expect(frozen[0]).toMatchObject({ date: new Date('2026-11-26'), xp: 0, seconds: 0, attempts: 0, checkedIn: false });
  });

  it.each([
    [1.5, new Date('2026-11-25')],
    [-1, new Date('2026-11-25')],
    [101, new Date('2026-11-25')],
    [100, new Date('invalid')],
  ])('rejects invalid score %p or start %p', async (score, startedAt) => {
    await expect(record({ type: 'attempt', score, startedAt, at: new Date('2026-11-25') })).rejects.toThrow(RangeError);
    expect(await prisma.dailyActivity.count({ where: { userId } })).toBe(0);
  });

  it('rejects invalid or backdated events and keeps previously committed state', async () => {
    await checkIn('2026-11-25T01:00:00Z');
    await expect(checkIn('2026-11-24T01:00:00Z')).rejects.toThrow('Activity predates');
    await expect(checkIn('invalid')).rejects.toThrow(RangeError);
    expect(await prisma.dailyActivity.count({ where: { userId } })).toBe(1);
  });

  it('rolls back the recorded day and state if the enclosing operation fails', async () => {
    await expect(prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
      await StreakService.recordActivity(tx, userId, { type: 'check-in', at: new Date('2026-11-25') });
      throw new Error('After activity');
    })).rejects.toThrow('After activity');
    expect(await prisma.dailyActivity.count({ where: { userId } })).toBe(0);
    expect(await prisma.streakState.findUnique({ where: { userId } })).toBeNull();
  });
});
