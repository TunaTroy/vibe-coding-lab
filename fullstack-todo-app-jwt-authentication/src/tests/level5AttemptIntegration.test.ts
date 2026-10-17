import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app } from '../app';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { LevelAttemptService } from '../services/levelAttemptService';
import { ProgressionService } from '../services/progressionService';
import { loadLevel5Draft } from '../curriculum/presentSimpleLevel5Draft';

jest.setTimeout(60000);
const draft = loadLevel5Draft();
describe('Level 5 real SQL/HTTP on a disposable database', () => {
  let userId: string, otherId: string, tenseId: string, levelId: string, previousId: string, cookie: string;
  const service = new LevelAttemptService();
  const oldFlag = process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK, oldMode = process.env.NODE_ENV;
  beforeAll(async () => {
    const url = new URL(process.env.DATABASE_URL ?? '');
    if (url.hostname !== 'localhost' || url.port !== '5432' || !/^\/todo_app_coin_test_\d+$/.test(url.pathname) || (url.searchParams.get('schema') ?? 'public') !== 'public') throw Error('Verified disposable database required');
    const [actual] = await prisma.$queryRaw<Array<{ database: string; address: string; schema: string; port: number }>>`SELECT current_database() AS database, inet_server_addr()::text AS address, current_schema() AS schema, inet_server_port() AS port`;
    expect(actual.database).toBe(url.pathname.slice(1)); expect(actual.port).toBe(5432); expect(actual.schema).toBe('public'); expect(['::1/128', '127.0.0.1/32']).toContain(actual.address);
  });
  beforeEach(async () => {
    process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = 'false'; process.env.NODE_ENV = 'test';
    const suffix = Date.now() + '-' + Math.random();
    userId = (await prisma.user.create({ data: { email: `level5-${suffix}@test.local` } })).id;
    otherId = (await prisma.user.create({ data: { email: `level5-other-${suffix}@test.local` } })).id;
    tenseId = (await prisma.tense.create({ data: { code: `L5_TEST_${suffix}`, name: 'Level 5 test', order: 999 } })).id;
    previousId = (await prisma.level.create({ data: { tenseId, order: 4, name: 'Prerequisite', passScore: 70, coinReward: 0 } })).id;
    levelId = (await prisma.level.create({ data: { tenseId, order: 5, name: 'TFNG', passScore: 70, coinReward: 0 } })).id;
    await prisma.levelProgress.create({ data: { userId, levelId: previousId, bestScore: 70, stars: 2, passedAt: new Date() } });
    await prisma.question.createMany({ data: draft.questions.map((q, i) => ({ ...q, levelId, order: 101 + i, published: true, reviewedAt: new Date() })) });
    cookie = 'token=' + jwt.sign({ sub: userId, role: 'STUDENT' }, env.JWT_SECRET);
  });
  afterEach(async () => {
    process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = oldFlag; process.env.NODE_ENV = oldMode;
    await prisma.user.deleteMany({ where: { id: { in: [userId, otherId] } } });
    await prisma.bossCheckpoint.deleteMany({ where: { tenseId } });
    await prisma.tense.deleteMany({ where: { id: tenseId } });
  });
  afterAll(() => prisma.$disconnect());
  it('closes legacy keys/oracle in every mode and exposes only public active snapshots', async () => {
    const a = await service.start(userId, levelId);
    const before = await prisma.levelProgress.findMany({ where: { userId } });
    const legacyAnswers = (await prisma.question.findMany({ where: { levelId } })).map(q => ({ questionId: q.id, answer: 'TRUE' }));
    for (const mode of ['test', 'production']) for (const flag of ['true', 'false', undefined]) {
      process.env.NODE_ENV = mode;
      if (flag === undefined) delete process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK; else process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = flag;
      for (const res of [await request(app).get(`/api/levels/${levelId}/questions`).set('Cookie', cookie), await request(app).post(`/api/levels/${levelId}/submit`).set('Cookie', cookie).send({ answers: legacyAnswers })]) {
        expect(res.status).toBe(410); expect(Object.keys(res.body)).toEqual(['message']);
      }
    }
    const fetched = await service.get(userId, a.id); expect(fetched.status).toBe('ACTIVE'); expect(fetched.result).toBeNull();
    for (const q of fetched.questions) { expect(Object.keys(q.payload).sort()).toEqual(['passage', 'statement']); expect(q).not.toHaveProperty('review'); expect(q).not.toHaveProperty('correctAnswer'); }
    expect(await prisma.levelProgress.findMany({ where: { userId } })).toEqual(before);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(0);
    await request(app).get(`/api/levels/${levelId}/questions`).expect(401);
    await request(app).post(`/api/levels/${levelId}/submit`).send({ answers: [] }).expect(401);
  });
  it('keeps 1/3/6, enum mapping, scores/stars, immutable review and first perfect +40 exactly once', async () => {
    const recent: string[][] = [];
    for (const [run, correct] of [0, 6, 7, 8, 9, 10, 10].entries()) {
      const a = await service.start(userId, levelId);
      const rows = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: a.id }, orderBy: { position: 'asc' } });
      expect(['EASY', 'MEDIUM', 'HARD'].map(d => rows.filter(q => q.difficulty === d).length)).toEqual([1, 3, 6]);
      expect(new Set(rows.map(q => q.questionId)).size).toBe(10); expect(rows.some(q => recent.flat().includes(q.questionId))).toBe(false);
      expect((await service.start(userId, levelId)).id).toBe(a.id);
      await expect(service.submit(userId, a.id)).rejects.toMatchObject({ status: 400 });
      for (const [i, q] of rows.entries()) {
        const source = draft.questions.find(s => s.payload.statement === (q.payload as any).statement)!;
        expect(q.correctAnswer).toBe(source.correctAnswer); expect(q.payload).not.toHaveProperty('metadata');
        await service.saveAnswer(userId, a.id, q.id, i < correct ? q.correctAnswer : q.correctAnswer === 'TRUE' ? 'FALSE' : 'TRUE');
      }
      const done = await Promise.all([service.submit(userId, a.id), service.submit(userId, a.id)]);
      expect(done[0].result).toEqual(done[1].result); expect(done[0].result?.score).toBe(correct * 10);
      expect(done[0].result?.stars).toBe(correct >= 9 ? 3 : correct >= 7 ? 2 : 0);
      expect(done[0].result?.coinAwarded).toBe(run === 5 ? 40 : 0);
      done[0].questions.forEach((q, i) => { expect(q.review?.correctAnswer).toBe(rows[i].correctAnswer); expect(q.review?.explanation).toBe((rows[i].payload as any).explanation); expect(q.review?.isCorrect).toBe(i < correct); });
      await expect(service.saveAnswer(userId, a.id, rows[0].id, 'TRUE')).rejects.toMatchObject({ status: 409 });
      expect((await service.get(userId, a.id)).questions).toEqual(done[0].questions);
      recent.unshift(rows.map(q => q.questionId)); recent.splice(2);
    }
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(40);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(1); expect(await prisma.coinConquestClaim.count({ where: { userId } })).toBe(1);
  });
  it('rejects forged values and other owners without providing a grading oracle', async () => {
    const a = await service.start(userId, levelId), q = a.questions[0], endpoint = `/api/levels/attempts/${a.id}`;
    const other = 'token=' + jwt.sign({ sub: otherId, role: 'STUDENT' }, env.JWT_SECRET);
    await request(app).get(endpoint).expect(401); await request(app).get(endpoint).set('Cookie', other).expect(404);
    await request(app).put(endpoint + '/answers').set('Cookie', other).send({ questionId: q.id, answer: 'TRUE' }).expect(404);
    await request(app).post(endpoint + '/submit').set('Cookie', other).expect(404);
    for (const answer of ['true', 'NOT GIVEN', '', 0, ['TRUE'], null]) await request(app).put(endpoint + '/answers').set('Cookie', cookie).send({ questionId: q.id, answer }).expect(400);
    await request(app).put(endpoint + '/answers').set('Cookie', cookie).send({ questionId: q.id, answer: 'TRUE', correctAnswer: 'TRUE' }).expect(400);
    await request(app).put(endpoint + '/answers').set('Cookie', cookie).send({ questionId: q.questionId, answer: 'TRUE' }).expect(400);
    const saved = await request(app).put(endpoint + '/answers').set('Cookie', cookie).send({ questionId: q.id, answer: 'TRUE' });
    expect(saved.body).toEqual({ questionId: q.id, saved: true });
    await service.saveAnswer(userId, a.id, q.id, 'NOT_GIVEN'); expect((await service.get(userId, a.id)).questions[0].answer).toBe('NOT_GIVEN');
    expect(await prisma.coinConquestClaim.count({ where: { userId } })).toBe(0);
  });
  it('requires passed Level 4 for Level 5 and all five passed levels for the separate BossCheckpoint', async () => {
    const progression = new ProgressionService();
    expect(await progression.levelUnlocked(otherId, { tenseId, order: 5 })).toBe(false);
    await expect(service.start(otherId, levelId)).rejects.toMatchObject({ status: 403 });
    expect(await progression.levelUnlocked(userId, { tenseId, order: 5 })).toBe(true);
    const boss = await prisma.bossCheckpoint.create({ data: { tenseId, groupIndex: 1, sourceStart: 1, sourceEnd: 5, name: 'Separate checkpoint', published: true } });
    for (const order of [1, 2, 3]) {
      const l = await prisma.level.create({ data: { tenseId, order, name: 'Prerequisite', passScore: 70, coinReward: 0 } });
      await prisma.levelProgress.create({ data: { userId, levelId: l.id, bestScore: 70, passedAt: new Date() } });
    }
    expect(await progression.bossUnlocked(userId, boss)).toBe(false);
    await prisma.levelProgress.create({ data: { userId, levelId, bestScore: 70, passedAt: new Date() } });
    expect(await progression.bossUnlocked(userId, boss)).toBe(true);
    await prisma.levelProgress.update({ where: { userId_levelId: { userId, levelId: previousId } }, data: { passedAt: null } });
    expect(await progression.bossUnlocked(userId, boss)).toBe(false);
  });
});
