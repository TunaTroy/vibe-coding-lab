import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app } from '../app';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { loadLevel3Draft } from '../curriculum/presentSimpleLevel3Draft';
import { LevelAttemptService } from '../services/levelAttemptService';
import { captureDatabaseState, inspectLevel3Publication, publishLevel3Bank } from '../curriculum/presentSimpleLevel3Publication';

jest.setTimeout(60000);

describe('Level 3 draft in the isolated database only', () => {
  const bank = loadLevel3Draft();
  const service = new LevelAttemptService();
  let userId: string;
  let otherId: string;
  let tenseId: string;
  let levelId: string;
  let cookie: string;
  const previousFallback = process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK;

  beforeAll(async () => {
    const url = new URL(process.env.DATABASE_URL ?? '');
    if (url.hostname !== 'localhost' || url.port !== '5432' || !/^\/todo_app_coin_test_\d+$/.test(url.pathname)) {
      throw new Error('Level 3 tests require the verified disposable test database.');
    }
    const actual = await prisma.$queryRaw<Array<{ database: string }>>`SELECT current_database() AS database`;
    expect(actual[0].database).toBe(url.pathname.slice(1));
  });

  beforeEach(async () => {
    delete process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK;
    const suffix = `${Date.now()}-${Math.random()}`;
    userId = (await prisma.user.create({ data: { email: `draft-l3-${suffix}@test.local` } })).id;
    otherId = (await prisma.user.create({ data: { email: `draft-l3-other-${suffix}@test.local` } })).id;
    tenseId = (await prisma.tense.create({ data: { code: `DRAFT_L3_TEST_${suffix}`, name: 'Disposable fixture', order: 999 } })).id;
    const previous = await prisma.level.create({ data: { tenseId, order: 2, name: 'Prerequisite fixture', passScore: 70, coinReward: 0 } });
    levelId = (await prisma.level.create({ data: { tenseId, order: 3, name: 'Draft fixture', passScore: 70, coinReward: 0 } })).id;
    await prisma.levelProgress.create({ data: { userId, levelId: previous.id, bestScore: 70, stars: 2, passedAt: new Date() } });
    // Exercise the real publisher, only in this synthetic tense in the verified disposable database.
    const plan = await inspectLevel3Publication(prisma, levelId, bank);
    await publishLevel3Bank(prisma, bank, plan, await captureDatabaseState(prisma));
    cookie = `token=${jwt.sign({ sub: userId, email: 'fixture@test.local', role: 'STUDENT' }, env.JWT_SECRET)}`;
  });

  afterEach(async () => {
    if (userId) await prisma.user.deleteMany({ where: { id: { in: [userId, otherId] } } });
    if (tenseId) await prisma.tense.delete({ where: { id: tenseId } });
    if (previousFallback === undefined) delete process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK;
    else process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = previousFallback;
  });

  it('keeps quotas, no leaks, exact resume, immutable reviews, and first-perfect +20 only', async () => {
    const recent: string[][] = [];
    for (let run = 0; run < 4; run++) {
      const started = (await request(app).post(`/api/levels/${levelId}/attempts`).set('Cookie', cookie).expect(200)).body;
      const snapshots = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: started.id }, orderBy: { position: 'asc' } });
      expect(['EASY', 'MEDIUM', 'HARD'].map(tier => snapshots.filter(q => q.difficulty === tier).length)).toEqual([3, 5, 2]);
      expect(snapshots.every(q => !recent.flat().includes(q.questionId))).toBe(true);
      expect(started.level.coinReward).toBe(20);
      expect(started.teachingFallback).toBe(false);
      expect(started.result).toBeNull();
      for (const q of started.questions) {
        expect(Object.keys(q.payload).sort()).toEqual(['left', 'right']);
        expect(q).not.toHaveProperty('correctAnswer');
        expect(q).not.toHaveProperty('review');
        expect(q).not.toHaveProperty('code');
      }
      expect((await service.start(userId, levelId)).questions).toEqual(started.questions);
      expect((await request(app).get(`/api/levels/attempts/${started.id}`).set('Cookie', cookie).expect(200)).body.questions).toEqual(started.questions);
      for (let i = 0; i < snapshots.length; i++) {
        const q = snapshots[i];
        const answer = [...q.correctAnswer as number[]];
        if (run === 0 && i === 0) answer[0] = answer[1]; // Three pairs right still scores zero for this question.
        await request(app).put(`/api/levels/attempts/${started.id}/answers`).set('Cookie', cookie)
          .send({ questionId: q.id, answer }).expect(200);
      }
      const saved = await service.get(userId, started.id);
      expect(saved.questions.every(q => !('review' in q) && !('explanation' in q.payload))).toBe(true);
      expect((await service.start(userId, levelId)).questions).toEqual(saved.questions);
      if (run === 3) {
        await prisma.question.update({ where: { id: snapshots[0].questionId }, data: {
          payload: { left: ['Changed'], right: ['Changed'], explanation: 'Nội dung mới.' }, correctAnswer: [0],
        } });
      }
      const completed = (await request(app).post(`/api/levels/attempts/${started.id}/submit`).set('Cookie', cookie)
        .send({ score: 100, correctCount: 10, coinAwarded: 999 }).expect(200)).body;
      expect(completed.result).toMatchObject({ score: run === 0 ? 90 : 100, passed: true, coinAwarded: run === 1 ? 20 : 0,
        coinReason: run === 0 ? 'NOT_PERFECT' : run === 1 ? 'FIRST_PERFECT' : 'ALREADY_CLAIMED' });
      completed.questions.forEach((q: any, i: number) => {
        const p = snapshots[i].payload as { left: string[]; right: string[]; explanation: string };
        expect(q.payload).toEqual({ left: p.left, right: p.right });
        expect(q.review).toEqual({ correctAnswer: snapshots[i].correctAnswer, isCorrect: !(run === 0 && i === 0), explanation: p.explanation });
        expect(q.answer).toEqual(saved.questions[i].answer);
      });
      expect((await service.get(userId, started.id)).result).toEqual(completed.result);
      expect((await service.submit(userId, started.id)).result).toEqual(completed.result);
      await request(app).put(`/api/levels/attempts/${started.id}/answers`).set('Cookie', cookie)
        .send({ questionId: snapshots[0].id, answer: snapshots[0].correctAnswer }).expect(409);
      recent.unshift(snapshots.map(q => q.questionId));
      recent.splice(2);
    }
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(20);
    expect(await prisma.coinConquestClaim.count({ where: { userId } })).toBe(1);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(1);
  });

  it('rejects foreign IDs, malformed/incomplete answers and ownership bypass; swapped pairs earn zero', async () => {
    const started = await service.start(userId, levelId);
    const endpoint = `/api/levels/attempts/${started.id}`;
    await request(app).get(endpoint).expect(401);
    const otherCookie = `token=${jwt.sign({ sub: otherId, email: 'other@test.local', role: 'STUDENT' }, env.JWT_SECRET)}`;
    await request(app).get(endpoint).set('Cookie', otherCookie).expect(404);
    await request(app).post(`${endpoint}/submit`).set('Cookie', otherCookie).expect(404);
    await request(app).put(`${endpoint}/answers`).set('Cookie', otherCookie)
      .send({ questionId: started.questions[0].id, answer: [0, 1, 2, 3] }).expect(404);
    await request(app).post(`${endpoint}/submit`).set('Cookie', cookie).send({ score: 100 }).expect(400);
    const q = started.questions[0];
    for (const answer of [[], [0, 1, 2], [0, 1, 2, null], [0, 1, 2, 4], [-1, 1, 2, 3],
      [0.5, 1, 2, 3], ['foreign-pair-id', 1, 2, 3], ['0', '1', '2', '3'], { leftId: 'foreign', rightId: 'foreign' }]) {
      await request(app).put(`${endpoint}/answers`).set('Cookie', cookie).send({ questionId: q.id, answer }).expect(400);
    }
    for (const questionId of ['foreign-attempt-question', q.questionId]) {
      await request(app).put(`${endpoint}/answers`).set('Cookie', cookie).send({ questionId, answer: [0, 1, 2, 3] }).expect(400);
    }
    for (const extra of [{ correctAnswer: [0, 1, 2, 3] }, { isCorrect: true }, { score: 100 }, { pairIds: ['foreign'] }]) {
      await request(app).put(`${endpoint}/answers`).set('Cookie', cookie)
        .send({ questionId: q.id, answer: [0, 1, 2, 3], ...extra }).expect(400);
    }
    expect((await service.get(userId, started.id)).questions.every(item => item.answer === null)).toBe(true);
    const snapshots = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: started.id } });
    for (const item of snapshots) {
      const answer = [...item.correctAnswer as number[]];
      [answer[0], answer[1]] = [answer[1], answer[0]];
      await service.saveAnswer(userId, started.id, item.id, answer);
    }
    expect((await service.submit(userId, started.id)).result).toMatchObject({ score: 0, coinAwarded: 0, passed: false });
    await request(app).get(`/api/levels/${levelId}/questions`).set('Cookie', cookie).expect(410);
    await request(app).post(`/api/levels/${levelId}/submit`).set('Cookie', cookie).send({ score: 100 }).expect(410);
    // The opt-in development route used to return the entire payload, including explanations.
    process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = 'true';
    const teaching = (await request(app).get(`/api/levels/${levelId}/questions`).set('Cookie', cookie).expect(200)).body;
    for (const item of teaching.questions) {
      expect(Object.keys(item.payload).sort()).toEqual(['left', 'right']);
      expect(item).not.toHaveProperty('correctAnswer');
    }
  });

  it.each([7, 8])('awards no conquest Coin for %i/10 in published Level 3', async correctCount => {
    const started = await service.start(userId, levelId);
    const snapshots = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: started.id }, orderBy: { position: 'asc' } });
    for (let i = 0; i < snapshots.length; i++) {
      const answer = [...snapshots[i].correctAnswer as number[]];
      if (i >= correctCount) [answer[0], answer[1]] = [answer[1], answer[0]];
      await service.saveAnswer(userId, started.id, snapshots[i].id, answer);
    }
    expect((await service.submit(userId, started.id)).result).toMatchObject({ score: correctCount * 10,
      passed: true, coinAwarded: 0, coinReason: 'NOT_PERFECT' });
    expect(await prisma.coinConquestClaim.count({ where: { userId } })).toBe(0);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(0);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(0);
  });
});
