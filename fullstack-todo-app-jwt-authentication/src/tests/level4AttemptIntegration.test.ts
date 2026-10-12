import request from 'supertest';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { app } from '../app';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { LevelAttemptService } from '../services/levelAttemptService';

jest.setTimeout(60000);
const draft = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../docs/curriculum/present-simple-level4-draft.json'), 'utf8'));
describe('Level 4 Cloze isolated SQL regression', () => {
  let userId: string, otherId: string, tenseId: string, levelId: string, cookie: string;
  const service = new LevelAttemptService();
  const previousFlag = process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK;
  const previousNodeEnv = process.env.NODE_ENV;
  beforeAll(async () => {
    const url = new URL(process.env.DATABASE_URL ?? '');
    if (url.hostname !== 'localhost' || url.port !== '5432' || !/^\/todo_app_coin_test_\d+$/.test(url.pathname) || (url.searchParams.get('schema') ?? 'public') !== 'public') throw Error('Disposable local test database required');
    const [actual] = await prisma.$queryRaw<Array<{ database: string; address: string; port: number; schema: string }>>`SELECT current_database() AS database, inet_server_addr()::text AS address, inet_server_port() AS port, current_schema() AS schema`;
    expect(actual.database).toBe(url.pathname.slice(1)); expect(actual.port).toBe(5432); expect(actual.schema).toBe('public');
    expect(['::1','::1/128','127.0.0.1','127.0.0.1/32']).toContain(actual.address);
  });
  beforeEach(async () => {
    process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = 'false';
    process.env.NODE_ENV = 'test';
    const suffix = `${Date.now()}-${Math.random()}`;
    userId = (await prisma.user.create({ data: { email: `cloze-${suffix}@test.local` } })).id;
    otherId = (await prisma.user.create({ data: { email: `cloze-other-${suffix}@test.local` } })).id;
    tenseId = (await prisma.tense.create({ data: { code: `L4_FIX_TEST_${suffix}`, name: 'Disposable Cloze fixture', order: 999 } })).id;
    const previous = await prisma.level.create({ data: { tenseId, order: 3, name: 'Prerequisite fixture', passScore: 70, coinReward: 0 } });
    levelId = (await prisma.level.create({ data: { tenseId, order: 4, name: 'Cloze fixture', passScore: 70, coinReward: 0 } })).id;
    await prisma.levelProgress.create({ data: { userId, levelId: previous.id, bestScore: 70, stars: 2, passedAt: new Date() } });
    await prisma.question.createMany({ data: draft.questions.map((q: any, i: number) => ({ levelId, code: q.code, type: q.type, prompt: q.prompt, payload: q.payload, correctAnswer: q.correctAnswer, difficulty: q.difficulty, order: i + 101, published: true, reviewedAt: new Date() })) });
    await prisma.question.create({ data: { levelId, type: 'CLOZE', prompt: 'Unpublished teaching fixture', payload: { segments: ['She ', '.'], bank: ['walks', 'walk'], hint: 'walks', explanation: 'walks', metadata: { key: [0] } }, correctAnswer: [0], order: 1 } });
    cookie = 'token=' + jwt.sign({ sub: userId, email: 'fixture@test.local', role: 'STUDENT' }, env.JWT_SECRET);
  });
  afterEach(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userId, otherId].filter(Boolean) } } });
    if (tenseId) await prisma.tense.delete({ where: { id: tenseId } });
    if (previousFlag === undefined) delete process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK; else process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = previousFlag;
    process.env.NODE_ENV = previousNodeEnv;
  });

  it('closes both legacy key oracles with flags on/off, before/during/after normal play', async () => {
    const rows = await prisma.question.findMany({ where: { levelId } });
    const emptyAnswers = rows.map(q => ({ questionId: q.id, answer: [] }));
    for (const state of ['before', 'active', 'completed']) {
      let started;
      if (state === 'active') started = await service.start(userId, levelId);
      if (state === 'completed') {
        started = await service.start(userId, levelId);
        const snapshots = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: started.id } });
        for (const q of snapshots) await service.saveAnswer(userId, started.id, q.id, q.correctAnswer);
        await service.submit(userId, started.id);
      }
      const before = await prisma.levelProgress.findUnique({ where: { userId_levelId: { userId, levelId } } });
      const transactions = await prisma.coinTransaction.count({ where: { userId } });
      for (const [flag, mode] of [['false', 'test'], ['true', 'test'], ['true', 'production']]) {
        process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = flag; process.env.NODE_ENV = mode;
        for (const res of [await request(app).get(`/api/levels/${levelId}/questions`).set('Cookie', cookie), await request(app).post(`/api/levels/${levelId}/submit`).set('Cookie', cookie).send({ answers: emptyAnswers })]) {
          expect(res.status).toBe(410); expect(Object.keys(res.body)).toEqual(['message']);
        }
      }
      expect(await prisma.levelProgress.findUnique({ where: { userId_levelId: { userId, levelId } } })).toEqual(before);
      expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(transactions);
      if (state === 'active') {
        const fetched = await service.get(userId, started!.id);
        expect(fetched.status).toBe('ACTIVE'); expect(fetched.result).toBeNull();
        for (const q of fetched.questions) { expect(Object.keys(q.payload).sort()).toEqual(['bank', 'segments']); expect(q).not.toHaveProperty('review'); expect(q.answer).toBeNull(); }
      }
    }
    await request(app).get(`/api/levels/${levelId}/questions`).expect(401);
    await request(app).post(`/api/levels/${levelId}/submit`).send({ answers: emptyAnswers }).expect(401);
  });

  it('keeps 2/4/4, 32 blanks, shuffled snapshot keys, all-or-nothing scoring and +30 exactly once', async () => {
    const recent: string[][] = [];
    for (const [run, target] of [7, 8, 9, 10, 10].entries()) {
      const started = await service.start(userId, levelId);
      const snapshots = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: started.id }, orderBy: { position: 'asc' } });
      expect(['EASY','MEDIUM','HARD'].map(d => snapshots.filter(q => q.difficulty === d).length)).toEqual([2,4,4]);
      expect(snapshots.reduce((sum,q) => sum + (q.correctAnswer as number[]).length,0)).toBe(32);
      expect(snapshots.some(q => recent.flat().includes(q.questionId))).toBe(false);
      expect((await service.start(userId, levelId)).questions).toEqual(started.questions);
      for (let i = 0; i < snapshots.length; i++) {
        const q = snapshots[i], p = q.payload as { bank: string[]; segments: string[]; explanation: string };
        const authored = draft.questions.find((source: any) => JSON.stringify(source.payload.segments) === JSON.stringify(p.segments));
        expect((q.correctAnswer as number[]).map(n => p.bank[n])).toEqual(authored.correctAnswer.map((n: number) => authored.payload.bank[n]));
        const answer = [...q.correctAnswer as number[]];
        if (i >= target) answer[0] = p.bank.findIndex((_,n) => !answer.includes(n));
        await service.saveAnswer(userId, started.id, q.id, answer);
      }
      const completed = await Promise.all([service.submit(userId, started.id), service.submit(userId, started.id)]);
      expect(completed[0].result).toEqual(completed[1].result);
      expect(completed[0].result?.score).toBe(target*10);
      expect(completed[0].result?.coinAwarded).toBe(run === 3 ? 30 : 0);
      completed[0].questions.forEach((q,i) => { expect(q.review?.correctAnswer).toEqual(snapshots[i].correctAnswer); expect(q.review?.isCorrect).toBe(i<target); expect(q.review?.explanation).toBe((snapshots[i].payload as any).explanation); });
      expect((await service.get(userId, started.id)).questions).toEqual(completed[0].questions);
      await expect(service.saveAnswer(userId, started.id, snapshots[0].id, snapshots[0].correctAnswer)).rejects.toMatchObject({status:409});
      recent.unshift(snapshots.map(q=>q.questionId));recent.splice(2);
    }
    expect((await prisma.user.findUniqueOrThrow({where:{id:userId}})).coinBalance).toBe(30);
    expect(await prisma.coinTransaction.count({where:{userId}})).toBe(1); expect(await prisma.coinConquestClaim.count({where:{userId}})).toBe(1);
  });

  it('rejects incomplete/duplicate/foreign indexes, ownership bypass and forged grading fields', async () => {
    const started = await service.start(userId, levelId), q = started.questions[0];
    const endpoint = `/api/levels/attempts/${started.id}`, n = (q.payload as any).segments.length-1, length = (q.payload as any).bank.length;
    const good = Array.from({length:n},(_,i)=>i);
    const otherCookie = 'token='+jwt.sign({sub:otherId,role:'STUDENT'},env.JWT_SECRET);
    await request(app).get(endpoint).expect(401); await request(app).get(endpoint).set('Cookie',otherCookie).expect(404);
    await request(app).post(endpoint+'/submit').set('Cookie',otherCookie).expect(404);
    await request(app).put(endpoint+'/answers').set('Cookie',otherCookie).send({questionId:q.id,answer:good}).expect(404);
    for(const answer of [[],good.slice(1),[...good,0],good.map(()=>0),[length,...good.slice(1)],[-1,...good.slice(1)],[0.5,...good.slice(1)],good.map(String),[null,...good.slice(1)]]) await request(app).put(endpoint+'/answers').set('Cookie',cookie).send({questionId:q.id,answer}).expect(400);
    await request(app).put(endpoint+'/answers').set('Cookie',cookie).send({questionId:q.questionId,answer:good}).expect(400);
    await request(app).put(endpoint+'/answers').set('Cookie',cookie).send({questionId:q.id,answer:good,correctAnswer:good,isCorrect:true}).expect(400);
    await request(app).post(endpoint+'/submit').set('Cookie',cookie).send({score:100,coinAwarded:30}).expect(400);
    expect((await service.get(userId,started.id)).questions.every(q=>q.answer===null)).toBe(true);
    expect(await prisma.coinConquestClaim.count({where:{userId}})).toBe(0);
  });
});
