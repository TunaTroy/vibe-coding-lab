import { randomUUID } from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../app';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { getDashboard } from '../controllers/dashboardController';
import { DashboardService } from '../services/dashboardService';
import { learningDate, moveDate } from '../services/learningActivity';

describe('Outcomes Dashboard with migrated PostgreSQL', () => {
  let learner: string;
  let peer: string;
  let admin: string;
  function session(id = learner) {
    return `token=${jwt.sign({ sub: id, email: 'dashboard@test.local', role: 'STUDENT' }, env.JWT_SECRET)}`;
  }

  beforeAll(() => {
    const database = new URL(env.DATABASE_URL);
    if (database.hostname !== 'localhost' || database.port !== '5432' ||
        !/^\/todo_app_coin_test_\d+$/.test(database.pathname) || (database.searchParams.get('schema') ?? 'public') !== 'public') {
      throw new Error('Use an isolated local PostgreSQL test database.');
    }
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
    const result = await request(app).get(`/api/dashboard?userId=${peer}`).set('Cookie', session()).expect(200);
    expect(result.headers['cache-control']).toBe('private, no-store');
    expect(result.body).toMatchObject({ coins: 0, checkIn: { done: false, reward: 10 }, summary: { activeDays: 0 } });
    expect(result.body.calendar).toHaveLength(90);
    await request(app).get('/api/dashboard').set('Cookie', session('deleted-account')).expect(401);
    await request(app).post('/api/streak/check-in').set('Cookie', session('deleted-account')).expect(401);
  });

  it('credits daily check-in once even across concurrent requests and leaves attempts and XP unchanged', async () => {
    const results = await Promise.all([0, 1].map(() => request(app).post('/api/streak/check-in').set('Cookie', session()).expect(200)));
    expect(results.map(result => result.body.changed).sort()).toEqual([false, true]);
    expect(results[0].body.dashboard).toMatchObject({ coins: 10, checkIn: { done: true }, streak: { current: 1 } });
    expect(results[0].body.dashboard.calendar[89]).toMatchObject({ attempts: 0, xp: 0, checkedIn: true });
    const entries = await prisma.coinTransaction.findMany({ where: { userId: learner } });
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ amount: 10, source: 'CHECK_IN' });
    expect(await prisma.dailyActivity.count({ where: { userId: peer } })).toBe(0);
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
    await prisma.user.update({ where: { id: learner }, data: { streakFreezeCount: 2 } });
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
    const today = learningDate(new Date());
    await prisma.dailyActivity.createMany({
      data: Array.from({ length: 7 }, (_, index) => ({ userId: learner, date: moveDate(today, -index), attempts: 1, xp: 75 })),
    });
    const snapshot = await request(app).get('/api/dashboard').set('Cookie', session()).expect(200);
    expect(snapshot.body.milestones).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'streak-7', status: 'ready' }),
      expect.objectContaining({ id: 'level-3', status: 'ready' }),
      expect.objectContaining({ id: 'streak-14', status: 'locked' }),
    ]));
    const first = await claim('streak-7').expect(200);
    expect(first.body).toMatchObject({ changed: true, dashboard: { coins: 25 } });
    const retry = await claim('streak-7').expect(200);
    expect(retry.body).toMatchObject({ changed: false, dashboard: { coins: 25 } });
    expect(await prisma.coinTransaction.count({ where: { userId: learner, source: 'MILESTONE' } })).toBe(1);
  });

  it('selects week and month totals by XP or seconds and keeps the Coin leaderboard compatible', async () => {
    const service = new DashboardService(() => new Date('2026-11-25T01:00:00Z'));
    const today = learningDate(new Date('2026-11-25T01:00:00Z'));
    await prisma.dailyActivity.createMany({
      data: [
        { userId: learner, date: today, attempts: 1, xp: 90, seconds: 30 },
        { userId: learner, date: moveDate(today, -8), attempts: 1, xp: 95, seconds: 100 },
        { userId: peer, date: today, attempts: 1, xp: 10, seconds: 70 },
        { userId: admin, date: today, attempts: 1, xp: 100, seconds: 300 },
      ],
    });
    expect(await service.getLeaderboard(learner, 'week', 'xp')).toMatchObject([
      { value: 90, rank: 1, isCurrentUser: true }, { value: 10, rank: 2, isCurrentUser: false },
    ]);
    expect(await service.getLeaderboard(learner, 'week', 'time')).toMatchObject([{ value: 70 }, { value: 30 }]);
    expect(await service.getLeaderboard(learner, 'month', 'time')).toMatchObject([{ value: 130 }, { value: 70 }]);
    await prisma.dailyActivity.update({ where: { userId_date: { userId: peer, date: today } }, data: { xp: 90 } });
    expect((await service.getLeaderboard(learner, 'week', 'xp')).map(row => row.isCurrentUser)).toEqual([true, false]);
    await prisma.dailyActivity.update({ where: { userId_date: { userId: peer, date: today } }, data: { xp: 0, attempts: 0, checkedIn: true } });
    expect(await service.getLeaderboard(learner, 'week', 'xp')).toHaveLength(1);
    const auth = session();
    await request(app).get('/api/leaderboard?period=bad&metric=xp').set('Cookie', auth).expect(400);
    const period = await request(app).get('/api/leaderboard?period=month&metric=xp').set('Cookie', auth).expect(200);
    expect(period.headers['cache-control']).toBe('private, no-store');
    const legacy = await request(app).get('/api/leaderboard').set('Cookie', auth).expect(200);
    const legacyExplicit = await request(app).get('/api/leaderboard?metric=coin').set('Cookie', auth).expect(200);
    expect(legacyExplicit.body).toEqual(legacy.body);
    expect(legacy.body.players).toEqual(expect.arrayContaining([expect.objectContaining({ coins: 0, stars: 0, isCurrentUser: true })]));
  });
});
