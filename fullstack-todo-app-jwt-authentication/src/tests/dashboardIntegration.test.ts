import { randomUUID } from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../app';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { checkIn, claimMilestone, getDashboard } from '../controllers/dashboardController';
import { LeaderboardController } from '../controllers/leaderboardController';
import { LeaderboardRepository } from '../repositories/leaderboardRepository';
import { DashboardService } from '../services/dashboardService';
import { LeaderboardService } from '../services/leaderboardService';
import { learningDate, moveDate } from '../services/learningActivity';

describe('Outcomes Dashboard with migrated PostgreSQL', () => {
  let learner: string;
  let peer: string;
  let admin: string;
  function session(id = learner) {
    return `token=${jwt.sign({ sub: id, email: 'dashboard@test.local', role: 'STUDENT' }, env.JWT_SECRET)}`;
  }

  beforeAll(async () => {
    const database = new URL(env.DATABASE_URL);
    if (database.hostname !== 'localhost' || database.port !== '5432' ||
        !/^\/todo_app_coin_test_\d+$/.test(database.pathname) || (database.searchParams.get('schema') ?? 'public') !== 'public') {
      throw new Error('Use an isolated local PostgreSQL test database.');
    }
    const [actual] = await prisma.$queryRaw<Array<{ database: string; address: string; schema: string; port: number }>>
      `SELECT current_database() AS database, inet_server_addr()::text AS address, current_schema() AS schema, inet_server_port() AS port`;
    expect(actual).toMatchObject({ database: database.pathname.slice(1), schema: 'public', port: 5432 });
    expect(['::1/128', '127.0.0.1/32']).toContain(actual.address);
  });

  beforeEach(async () => {
    const suffix = randomUUID();
    learner = (await prisma.user.create({ data: { email: `learner-${suffix}@test.local` } })).id;
    peer = (await prisma.user.create({ data: { email: `peer-${suffix}@test.local` } })).id;
    admin = (await prisma.user.create({ data: { email: `admin-${suffix}@test.local`, role: 'ADMIN' } })).id;
  });

  afterEach(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [learner, peer, admin] } } });
  });

  it('authenticates dashboard reads, rewards, and period rankings, and exposes only the caller’s dashboard', async () => {
    const direct = express();
    direct.get('/dashboard', getDashboard);
    await request(direct).get('/dashboard').expect(401);
    await request(app).get('/api/dashboard').expect(401);
    await request(app).post('/api/streak/check-in').expect(401);
    await request(app).post('/api/streak/freeze/buy').expect(401);
    await request(app).post('/api/milestones/streak-7/claim').expect(401);
    await request(app).get('/api/leaderboard?period=week&metric=xp').expect(401);
    await prisma.user.update({ where: { id: peer }, data: { coinBalance: 900 } });
    await request(app).get(`/api/dashboard?userId=${peer}`).set('Cookie', session()).expect(400);
    const result = await request(app).get('/api/dashboard').set('Cookie', session()).expect(200);
    expect(result.headers['cache-control']).toBe('private, no-store');
    expect(result.body).toMatchObject({ coins: 0, checkIn: { done: false, reward: 10 }, summary: { activeDays: 0 } });
    expect(result.body.calendar).toHaveLength(90);
    await request(app).get('/api/dashboard').set('Cookie', session('deleted-account')).expect(401);
    await request(app).post('/api/streak/check-in').set('Cookie', session('deleted-account')).expect(401);
  });

  it('credits daily check-in once even across concurrent requests and leaves attempts and XP unchanged', async () => {
    await request(app).post('/api/streak/check-in').set('Cookie', session()).send({ xp: 100, coins: 999 }).expect(400);
    const results = await Promise.all([0, 1].map(() => request(app).post('/api/streak/check-in').set('Cookie', session()).expect(200)));
    expect(results.map(result => result.body.changed).sort()).toEqual([false, true]);
    expect(results[0].body.dashboard).toMatchObject({ coins: 10, checkIn: { done: true }, streak: { current: 1 } });
    expect(results[0].body.dashboard.calendar[89]).toMatchObject({ attempts: 0, xp: 0, checkedIn: true });
    const entries = await prisma.coinTransaction.findMany({ where: { userId: learner } });
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ amount: 10, source: 'CHECK_IN' });
    expect(await prisma.dailyActivity.count({ where: { userId: peer } })).toBe(0);
  });

  it('accepts an absent body for check-in and claim handlers', async () => {
    const direct = express();
    direct.use((req, _res, next) => {
      req.user = { id: learner, email: 'dashboard@test.local', role: 'STUDENT' };
      next();
    });
    direct.post('/check-in', checkIn);
    direct.post('/milestones/:id/claim', claimMilestone);
    await request(direct).post('/check-in').expect(200);
    await request(direct).post('/milestones/streak-7/claim').expect(409);
  });

  it('rolls back daily activity if the ledger write fails', async () => {
    const service = new DashboardService(() => new Date('2026-11-25T01:00:00Z'));
    await prisma.coinTransaction.create({
      data: { userId: learner, amount: 10, reason: 'Duplicate key fixture', rewardKey: `CHECKIN:${learner}:2026-11-25` },
    });
    await expect(service.checkIn(learner)).rejects.toMatchObject({ code: 'P2002' });
    expect(await prisma.dailyActivity.count({ where: { userId: learner } })).toBe(0);
    expect((await service.getDashboard(learner)).coins).toBe(0);
    const failure = jest.spyOn(DashboardService.prototype, 'getDashboard').mockRejectedValueOnce(new Error('unexpected'));
    try {
      const response = await request(app).get('/api/dashboard').set('Cookie', session()).expect(500);
      expect(response.body.message).toBe('Internal server error.');
    } finally {
      failure.mockRestore();
    }
  });

  it('validates purchase input and handles client retries without a second debit or negative balance', async () => {
    await prisma.user.update({ where: { id: learner }, data: { coinBalance: 100 } });
    const buy = (requestId: string) => request(app).post('/api/streak/freeze/buy').set('Cookie', session()).send({ requestId });
    await buy('invalid').expect(400);
    const key = randomUUID();
    const results = await Promise.all([buy(key).expect(200), buy(key).expect(200)]);
    expect(results.map(result => result.body.changed).sort()).toEqual([false, true]);
    expect(results[0].body.dashboard).toMatchObject({ coins: 0, freeze: { balance: 1, price: 100 } });
    await buy(randomUUID()).expect(409);
    expect(await prisma.coinTransaction.count({ where: { userId: learner, amount: -100 } })).toBe(1);
  });

  it('automatically uses a Freeze on one missed Vietnam day and resets after missing two', async () => {
    let now = new Date('2026-11-25T16:59:00Z');
    const service = new DashboardService(() => now);
    await prisma.streakState.create({ data: { userId: learner, freezeBalance: 2 } });
    expect((await service.checkIn(learner)).dashboard.today).toBe('2026-11-25');
    await service.checkIn(peer);
    now = new Date('2026-11-25T17:01:00Z');
    expect((await service.getDashboard(learner)).checkIn.done).toBe(false);
    now = new Date('2026-11-26T17:01:00Z');
    const { dashboard } = await service.checkIn(learner);
    expect(dashboard).toMatchObject({ coins: 20, streak: { current: 2 }, freeze: { balance: 1 } });
    const withoutFreeze = await service.checkIn(peer);
    expect(withoutFreeze.dashboard).toMatchObject({ streak: { current: 1 }, freeze: { balance: 0 } });
    expect(dashboard.calendar[88]).toMatchObject({ date: '2026-11-26', freezeUsed: true, checkedIn: false });
    now = new Date('2026-11-29T17:01:00Z');
    expect((await service.checkIn(learner)).dashboard).toMatchObject({ streak: { current: 1 }, freeze: { balance: 1 } });
  });

  it('rejects ineligible milestones, shows readiness, and claims a reached milestone once', async () => {
    const claim = (id: string) => request(app).post(`/api/milestones/${id}/claim`).set('Cookie', session());
    await claim('invalid').expect(400);
    await claim('streak-9').expect(404);
    await claim('streak-7').expect(409);
    await claim('streak-7').send({ reward: 1000 }).expect(400);
    const today = learningDate(new Date());
    await prisma.dailyActivity.createMany({
      data: Array.from({ length: 7 }, (_, index) => ({ userId: learner, date: moveDate(today, -index), attempts: 1, xp: 75 })),
    });
    await prisma.streakState.create({
      data: { userId: learner, lastActiveDate: today, currentCount: 7, longestCount: 7, totalXp: 7 * 75 },
    });
    const snapshot = await request(app).get('/api/dashboard').set('Cookie', session()).expect(200);
    expect(snapshot.body.milestones).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'streak-7', status: 'ready' }),
      expect.objectContaining({ id: 'level-3', status: 'ready' }),
      expect.objectContaining({ id: 'streak-14', status: 'locked' }),
    ]));
    const [first, second] = await Promise.all([claim('streak-7').expect(200), claim('streak-7').expect(200)]);
    expect([first.body.changed, second.body.changed].sort()).toEqual([false, true]);
    expect(first.body.dashboard.coins).toBe(25);
    expect(second.body.dashboard.coins).toBe(25);
    expect(await prisma.userMilestone.findMany({ where: { userId: learner } })).toMatchObject([
      { milestoneId: 'streak-7', rewardKey: `MILESTONE:${learner}:streak-7` },
    ]);
    expect(await prisma.coinTransaction.count({ where: { userId: learner, source: 'MILESTONE' } })).toBe(1);
  });

  it('retains a committed claim if that milestone is retired', async () => {
    const id = 'streak-999';
    await prisma.milestone.create({ data: { id, kind: 'STREAK', title: 'Fixture', threshold: 1, coinReward: 5, sortOrder: 999 } });
    const service = new DashboardService(() => new Date('2026-11-25T01:00:00Z'));
    try {
      await service.checkIn(learner);
      expect((await service.claimMilestone(learner, id)).changed).toBe(true);
      await prisma.milestone.update({ where: { id }, data: { active: false } });
      const replay = await service.claimMilestone(learner, id);
      expect(replay.changed).toBe(false);
      expect(replay.dashboard.milestones).toContainEqual(expect.objectContaining({ id, status: 'claimed' }));
      await expect(service.claimMilestone(peer, id)).rejects.toMatchObject({ status: 404 });
      expect((await service.getDashboard(peer)).milestones).not.toContainEqual(expect.objectContaining({ id }));
    } finally {
      await prisma.userMilestone.deleteMany({ where: { milestoneId: id } });
      await prisma.milestone.delete({ where: { id } });
    }
  });

  it('keeps all-time totals for a stale streak outside the heatmap', async () => {
    const service = new DashboardService(() => new Date('2026-11-25T01:00:00Z'));
    await prisma.streakState.create({ data: {
      userId: learner, lastActiveDate: new Date('2026-07-25'), currentCount: 7, longestCount: 14, totalXp: 500,
    } });
    expect(await service.getDashboard(learner)).toMatchObject({
      streak: { current: 0, longest: 14, lastActiveDate: '2026-07-25' },
      level: { number: 3, xp: 500 }, summary: { activeDays: 0, seconds: 0 },
    });
  });

  it('serializes independent Freeze purchases and rolls back a failed inventory write', async () => {
    await prisma.user.update({ where: { id: learner }, data: { coinBalance: 100 } });
    await prisma.streakState.create({ data: { userId: learner, freezeBalance: 1 } });
    const service = new DashboardService();
    const results = await Promise.allSettled([service.buyFreeze(learner, randomUUID()), service.buyFreeze(learner, randomUUID())]);
    expect(results.map(result => result.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(await service.getDashboard(learner)).toMatchObject({ coins: 0, freeze: { balance: 2 } });
    await prisma.user.update({ where: { id: learner }, data: { coinBalance: 100 } });
    await prisma.streakState.update({ where: { userId: learner }, data: { freezeBalance: 2_147_483_647 } });
    await expect(service.buyFreeze(learner, randomUUID())).rejects.toThrow();
    expect(await service.getDashboard(learner)).toMatchObject({ coins: 100, freeze: { balance: 2_147_483_647 } });
    expect(await prisma.coinTransaction.count({ where: { userId: learner, source: 'STREAK_FREEZE' } })).toBe(1);
  });

  it('selects week and month totals by XP or seconds and keeps the Coin leaderboard compatible', async () => {
    const service = new LeaderboardService(new LeaderboardRepository(), () => new Date('2026-11-25T01:00:00Z'));
    const today = learningDate(new Date('2026-11-25T01:00:00Z'));
    await prisma.dailyActivity.createMany({
      data: [
        { userId: learner, date: today, attempts: 1, xp: 90, seconds: 30 },
        { userId: learner, date: moveDate(today, -8), attempts: 1, xp: 95, seconds: 100 },
        { userId: peer, date: today, attempts: 1, xp: 10, seconds: 70 },
        { userId: admin, date: today, attempts: 1, xp: 100, seconds: 300 },
      ],
    });
    expect(await service.getPeriodLeaderboard(learner, 'week', 'xp')).toMatchObject([
      { value: 90, rank: 1, isCurrentUser: true }, { value: 10, rank: 2, isCurrentUser: false },
    ]);
    expect(await service.getPeriodLeaderboard(learner, 'week', 'time')).toMatchObject([{ value: 70 }, { value: 30 }]);
    expect(await service.getPeriodLeaderboard(learner, 'month', 'time')).toMatchObject([{ value: 130 }, { value: 70 }]);
    await prisma.dailyActivity.update({ where: { userId_date: { userId: peer, date: today } }, data: { xp: 90 } });
    expect((await service.getPeriodLeaderboard(learner, 'week', 'xp')).map(row => row.isCurrentUser)).toEqual([true, false]);
    await prisma.dailyActivity.update({ where: { userId_date: { userId: peer, date: today } }, data: { xp: 0, attempts: 0, checkedIn: true } });
    expect(await service.getPeriodLeaderboard(learner, 'week', 'xp')).toHaveLength(1);
    const auth = session();
    await request(app).get('/api/leaderboard?period=bad&metric=xp').set('Cookie', auth).expect(400);
    const period = await request(app).get('/api/leaderboard?period=month&metric=xp').set('Cookie', auth).expect(200);
    expect(period.headers['cache-control']).toBe('private, no-store');
    const legacy = await request(app).get('/api/leaderboard').set('Cookie', auth).expect(200);
    const legacyExplicit = await request(app).get('/api/leaderboard?metric=coin').set('Cookie', auth).expect(200);
    expect(legacyExplicit.body).toEqual(legacy.body);
    expect(legacy.body.players).toEqual(expect.arrayContaining([expect.objectContaining({ coins: 0, stars: 0, isCurrentUser: true })]));
  });

  it('changes calendar months at Vietnam midnight and keeps a week crossing a year boundary', async () => {
    let now = new Date('2026-12-31T16:59:00Z');
    const service = new LeaderboardService(new LeaderboardRepository(), () => now);
    await prisma.dailyActivity.createMany({ data: [
      { userId: learner, date: new Date('2026-12-22'), attempts: 1, xp: 5 },
      { userId: learner, date: new Date('2026-12-31'), attempts: 1, xp: 70 },
      { userId: learner, date: new Date('2027-01-01'), attempts: 1, xp: 60 },
    ] });
    expect(await service.getPeriodLeaderboard(learner, 'month', 'xp')).toMatchObject([{ value: 75 }]);
    expect(await service.getPeriodLeaderboard(learner, 'week', 'xp')).toMatchObject([{ value: 70 }]);
    now = new Date('2026-12-31T17:01:00Z');
    expect(await service.getPeriodLeaderboard(learner, 'month', 'xp')).toMatchObject([{ value: 60 }]);
    expect(await service.getPeriodLeaderboard(learner, 'week', 'xp')).toMatchObject([{ value: 130 }]);
    expect(await service.getPeriodLeaderboard(learner, 'month', 'time')).toEqual([]);
  });

  it('breaks a complete leaderboard tie by account ID without returning the ID or email', async () => {
    await prisma.user.update({ where: { id: learner }, data: { email: 'same-name@one.test' } });
    await prisma.user.update({ where: { id: peer }, data: { email: 'same-name@two.test' } });
    const now = new Date('2026-11-25T01:00:00Z');
    const service = new LeaderboardService(new LeaderboardRepository(), () => now);
    await prisma.dailyActivity.createMany({ data: [learner, peer].map(userId => ({
      userId, date: learningDate(now), attempts: 1, xp: 40,
    })) });
    const ordered = [learner, peer].sort((a, b) => a.localeCompare(b));
    expect(await service.getPeriodLeaderboard(learner, 'week', 'xp')).toEqual(ordered.map((id, index) => ({
      rank: index + 1, name: 'same-name', value: 40, isCurrentUser: id === learner,
    })));
  });

  it('rejects incomplete, duplicated and incompatible filters and propagates repository errors', async () => {
    for (const query of ['period=month', 'metric=xp', 'period=week&metric=coin', 'period=week&period=month&metric=xp', 'metric=coin&other=1']) {
      await request(app).get(`/api/leaderboard?${query}`).set('Cookie', session()).expect(400);
    }
    const failure = jest.spyOn(LeaderboardRepository.prototype, 'findPeriodTotals').mockRejectedValueOnce(new Error('Query failed'));
    try {
      await request(app).get('/api/leaderboard?period=week&metric=xp').set('Cookie', session()).expect(500);
    } finally {
      failure.mockRestore();
    }
  });

  it('protects the standalone leaderboard controller and preserves summed legacy stars', async () => {
    const repo = new LeaderboardRepository();
    const direct = express();
    const controller = new LeaderboardController(new LeaderboardService(repo));
    direct.get('/leaderboard', controller.getLeaderboard);
    await request(direct).get('/leaderboard').expect(401);
    const tense = await prisma.tense.create({
      data: {
        code: `DASHBOARD_${randomUUID()}`, name: 'Fixture', order: 999,
        levels: { create: [1, 2].map(order => ({ order, name: 'Fixture', passScore: 70, coinReward: 0 })) },
      },
      include: { levels: { orderBy: { order: 'asc' } } },
    });
    try {
      await prisma.levelProgress.createMany({
        data: tense.levels.map((level, index) => ({ userId: learner, levelId: level.id, stars: index + 2 })),
      });
      expect((await repo.findAllRanked()).find(row => row.id === learner)).toMatchObject({ coinBalance: 0, totalStars: 5 });
    } finally {
      await prisma.tense.delete({ where: { id: tense.id } });
    }
  });
});
