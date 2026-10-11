import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app } from '../app';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { loadLevel2Draft } from '../curriculum/presentSimpleLevel2Draft';
import { LevelAttemptService } from '../services/levelAttemptService';

jest.setTimeout(60000);

describe('Level 2 draft compatibility in a disposable database', () => {
  const bank = loadLevel2Draft();
  const service = new LevelAttemptService();
  let userId: string;
  let otherId: string;
  let tenseId: string;
  let levelId: string;
  let cookie: string;

  beforeAll(async () => {
    const url = new URL(process.env.DATABASE_URL ?? '');
    if (url.hostname !== 'localhost' || url.port !== '5432' || !/^\/todo_app_coin_test_\d+$/.test(url.pathname)) {
      throw new Error('Level 2 draft integration requires the verified disposable test database.');
    }
    const actual = await prisma.$queryRaw<Array<{ database: string }>>`SELECT current_database() AS database`;
    expect(actual[0].database).toBe(url.pathname.slice(1));
  });

  beforeEach(async () => {
    const suffix = `${Date.now()}-${Math.random()}`;
    userId = (await prisma.user.create({ data: { email: `draft-l2-${suffix}@test.local` } })).id;
    otherId = (await prisma.user.create({ data: { email: `draft-l2-other-${suffix}@test.local` } })).id;
    tenseId = (await prisma.tense.create({ data: { code: `DRAFT_L2_TEST_${suffix}`, name: 'Disposable draft fixture', order: 999 } })).id;
    const first = await prisma.level.create({ data: { tenseId, order: 1, name: 'Prerequisite fixture', passScore: 70, coinReward: 0 } });
    levelId = (await prisma.level.create({ data: { tenseId, order: 2, name: 'Draft test fixture', passScore: 70, coinReward: 0 } })).id;
    await prisma.levelProgress.create({ data: { userId, levelId: first.id, bestScore: 70, stars: 2, passedAt: new Date() } });
    // Synthetic test tense only. No PRESENT_SIMPLE content is published or updated.
    await prisma.question.createMany({ data: bank.questions.map((q, i) => ({
      ...q, levelId, order: i + 1, published: true, reviewedAt: new Date(),
    })) });
    cookie = `token=${jwt.sign({ sub: userId, email: 'draft@test.local', role: 'STUDENT' }, env.JWT_SECRET)}`;
  });

  afterEach(async () => {
    if (userId) await prisma.user.deleteMany({ where: { id: { in: [userId, otherId] } } });
    if (tenseId) await prisma.tense.delete({ where: { id: tenseId } });
  });

  it('keeps 5/4/1, anti-repeat, hidden answers, stable resume and immutable review snapshots', async () => {
    const previous: string[][] = [];
    for (let run = 0; run < 3; run++) {
      const response = await request(app).post(`/api/levels/${levelId}/attempts`).set('Cookie', cookie).expect(200);
      const started = response.body;
      const snapshots = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: started.id }, orderBy: { position: 'asc' } });
      expect(['EASY', 'MEDIUM', 'HARD'].map(tier => snapshots.filter(q => q.difficulty === tier).length)).toEqual([5, 4, 1]);
      expect(snapshots.every(q => !previous.flat().includes(q.questionId))).toBe(true);
      expect(started.result).toBeNull();
      for (const q of started.questions) {
        expect(q).not.toHaveProperty('correctAnswer');
        expect(q).not.toHaveProperty('review');
        expect(Object.keys(q.payload)).toEqual(['sentence']);
      }
      expect((await service.start(userId, levelId)).id).toBe(started.id);
      expect((await service.get(userId, started.id)).questions).toEqual(started.questions);
      const otherCookie = `token=${jwt.sign({ sub: otherId, email: 'other@test.local', role: 'STUDENT' }, env.JWT_SECRET)}`;
      await request(app).get(`/api/levels/attempts/${started.id}`).set('Cookie', otherCookie).expect(404);
      await request(app).put(`/api/levels/attempts/${started.id}/answers`).set('Cookie', cookie)
        .send({ questionId: snapshots[0].id, answer: snapshots[0].correctAnswer, acceptedAnswers: ['anything'] }).expect(400);
      for (const q of snapshots) {
        const p = q.payload as { acceptedAnswers: string[] };
        const answer = p.acceptedAnswers[p.acceptedAnswers.length - 1].toUpperCase().replace(/'/g, '’').replace(/ /g, '  ');
        await request(app).put(`/api/levels/attempts/${started.id}/answers`).set('Cookie', cookie)
          .send({ questionId: q.id, answer: ` ${answer} ` }).expect(200);
      }
      const saved = await service.get(userId, started.id);
      expect(saved.questions.every(q => !('review' in q) && Object.keys(q.payload).join() === 'sentence')).toBe(true);
      if (run === 2) {
        const q = snapshots[0];
        await prisma.question.update({ where: { id: q.questionId }, data: {
          correctAnswer: 'changed after start', payload: { sentence: 'Changed ___ sentence.', acceptedAnswers: ['changed after start'], explanation: 'Changed after start.' },
        } });
      }
      const completed = (await request(app).post(`/api/levels/attempts/${started.id}/submit`).set('Cookie', cookie).expect(200)).body;
      expect(completed.result).toMatchObject({ score: 100, coinAwarded: run === 0 ? 15 : 0 });
      completed.questions.forEach((q: any, i: number) => {
        const p = snapshots[i].payload as { acceptedAnswers: string[]; explanation: string; sentence: string };
        expect(q.review).toMatchObject({ isCorrect: true, correctAnswer: snapshots[i].correctAnswer, acceptedAnswers: p.acceptedAnswers, explanation: p.explanation });
        expect(q.payload.sentence).toBe(p.sentence);
        expect(q.answer).toBe(saved.questions[i].answer);
      });
      expect((await service.get(userId, started.id)).result).toEqual(completed.result);
      expect((await service.submit(userId, started.id)).result).toEqual(completed.result);
      previous.unshift(snapshots.map(q => q.questionId));
      previous.splice(2);
    }
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(15);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(1);
    expect(await prisma.coinConquestClaim.count({ where: { userId } })).toBe(1);
  });

  it('grades contractions and complete question fragments without accepting incomplete or incorrect answers', async () => {
    const cases = [
      ['PS-L2-M01', ' DOESN’T   LIKE ', "doesn't likes"],
      ['PS-L2-M02', 'DON’T PLAY', 'dont play'],
      ['PS-L2-M03', 'does not\thave', "doesn't has"],
      ['PS-L2-M04', 'AREN’T', 'is not'],
      ['PS-L2-M05', 'ISN’T', 'isnt'],
      ['PS-L2-M06', 'DO YOUR PARENTS COOK', 'does your parents cook'],
      ['PS-L2-M08', 'does   your aunt work', 'your aunt works'],
      ['PS-L2-M11', ' USUALLY FINISHES ', 'usually finish'],
      ['PS-L2-H03', ' DO  THE CHILDREN\tPUT ', 'do'],
      ['PS-L2-M15', 'ARE YOUR TWO BEST FRIENDS', 'do your two best friends'],
    ];
    const questions = await prisma.question.findMany({ where: { levelId } });
    // Deliberately chosen snapshots exercise every answer shape, independently of random sampling.
    for (const correct of [false, true]) {
      const attempt = await prisma.levelAttempt.create({ data: { userId, levelId, questions: { create: cases.map(([code], i) => {
        const q = questions.find(q => q.code === code)!;
        return { questionId: q.id, position: i + 1, type: q.type, prompt: q.prompt,
          payload: q.payload!, correctAnswer: q.correctAnswer!, difficulty: q.difficulty };
      }) } } });
      const snapshots = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: attempt.id }, orderBy: { position: 'asc' } });
      for (let i = 0; i < snapshots.length; i++) await service.saveAnswer(userId, attempt.id, snapshots[i].id, cases[i][correct ? 1 : 2]);
      const completed = await service.submit(userId, attempt.id);
      expect(completed.result).toMatchObject({ score: correct ? 100 : 0, coinAwarded: correct ? 15 : 0 });
      expect(completed.questions.every(q => q.review?.isCorrect === correct)).toBe(true);
      const h03 = completed.questions[8];
      expect(h03.payload).toEqual({ sentence: 'When the lesson ends, where ___ their books?' });
      expect(h03.review).toMatchObject({
        correctAnswer: 'do the children put', acceptedAnswers: ['do the children put'], isCorrect: correct,
      });
    }
  });
});
