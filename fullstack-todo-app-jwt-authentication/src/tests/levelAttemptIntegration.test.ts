import { prisma } from '../config/prisma';
import { LevelAttemptService } from '../services/levelAttemptService';
import { StreakService } from '../services/streakService';

jest.setTimeout(60000);

describe('normal attempt lifecycle (migrated PostgreSQL)', () => {
  const service = new LevelAttemptService();
  let userId: string;
  let otherId: string;
  let tenseId: string;
  let levelId: string;
  const previousFallback = process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK;

  beforeEach(async () => {
    const suffix = `${Date.now()}-${Math.random()}`;
    const user = await prisma.user.create({ data: { email: `attempt-${suffix}@test.local` } });
    userId = user.id;
    const other = await prisma.user.create({ data: { email: `attempt-other-${suffix}@test.local` } });
    otherId = other.id;
    const tense = await prisma.tense.create({ data: { code: `ATTEMPT_${suffix}`, name: 'Test', order: 99 } });
    tenseId = tense.id;
    const level = await prisma.level.create({ data: { tenseId: tense.id, order: 1, name: 'Test', passScore: 70, coinReward: 50 } });
    levelId = level.id;
    delete process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK;
  });

  afterEach(async () => {
    if (userId) await prisma.user.deleteMany({ where: { id: { in: [userId, otherId] } } });
    if (tenseId) await prisma.tense.delete({ where: { id: tenseId } });
    if (previousFallback === undefined) delete process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK;
    else process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = previousFallback;
  });

  async function makeBank() {
    await prisma.question.createMany({ data: Array.from({ length: 40 }, (_, i) => ({
      levelId, order: i + 1, code: `reviewed-${i + 1}`, difficulty: i < 28 ? 'EASY' as const : 'MEDIUM' as const,
      reviewedAt: new Date(), published: true, type: 'MULTIPLE_CHOICE' as const,
      prompt: `Choose form ${i + 1}`, payload: { options: ['wrong one', 'right', 'wrong two', 'wrong three'], hint: 'right', explanation: 'Động từ đúng là right.' }, correctAnswer: 1,
    })) });
  }

  it.each([7, 8, 9])('awards no Coin for %i/10 while preserving a passing result', async correctCount => {
    await makeBank();
    const started = await service.start(userId, levelId);
    for (let i = 0; i < started.questions.length; i++) {
      const question = started.questions[i];
      const correct = (question.payload as { options: string[] }).options.indexOf('right');
      await service.saveAnswer(userId, started.id, question.id, i < correctCount ? correct : (correct + 1) % 4);
    }
    const completed = await service.submit(userId, started.id);
    expect(completed.result).toMatchObject({ score: correctCount * 10, passed: true, coinAwarded: 0, coinReason: 'NOT_PERFECT' });
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(0);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(0);
  });

  it('pays the first perfect attempt after an earlier pass, then never pays again', async () => {
    await makeBank();
    const complete = async (correctCount: number) => {
      const started = await service.start(userId, levelId);
      for (let i = 0; i < started.questions.length; i++) {
        const q = started.questions[i];
        const right = (q.payload as { options: string[] }).options.indexOf('right');
        await service.saveAnswer(userId, started.id, q.id, i < correctCount ? right : (right + 1) % 4);
      }
      return service.submit(userId, started.id);
    };
    expect((await complete(7)).result).toMatchObject({ score: 70, coinAwarded: 0 });
    const earned = await complete(10);
    expect(earned.result).toMatchObject({ score: 100, coinAwarded: 10, coinReason: 'FIRST_PERFECT' });
    expect((await service.submit(userId, earned.id)).result).toEqual(earned.result);
    expect((await complete(10)).result).toMatchObject({ score: 100, coinAwarded: 0, coinReason: 'ALREADY_CLAIMED' });
    const outcome = await prisma.dailyActivity.aggregate({ where: { userId }, _sum: { attempts: true, xp: true } });
    expect(outcome._sum).toEqual({ attempts: 3, xp: 270 });
    expect(await prisma.streakState.findUnique({ where: { userId } })).toMatchObject({ totalXp: 270 });
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(10);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(1);
  });

  it('preserves a historical perfect score, balance and transaction without a second payment', async () => {
    await makeBank();
    await prisma.levelProgress.create({ data: { userId, levelId, bestScore: 100, stars: 3, passedAt: new Date() } });
    await prisma.user.update({ where: { id: userId }, data: { coinBalance: 52 } });
    await prisma.coinTransaction.create({ data: { userId, amount: 52, reason: 'Historical first-pass reward' } });
    const started = await service.start(userId, levelId);
    for (const q of started.questions) {
      await service.saveAnswer(userId, started.id, q.id, (q.payload as { options: string[] }).options.indexOf('right'));
    }
    expect((await service.submit(userId, started.id)).result).toMatchObject({ coinAwarded: 0, coinReason: 'LEGACY_PERFECT' });
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(52);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(1);
  });

  it('rejects an unreviewed bank and uses the explicit development fallback', async () => {
    await prisma.question.createMany({ data: Array.from({ length: 10 }, (_, i) => ({
      levelId, order: i + 1, type: 'MULTIPLE_CHOICE' as const,
      prompt: `Teaching ${i + 1}`, payload: { options: ['wrong', 'right'], hint: 'Practice' }, correctAnswer: 1,
    })) });
    await expect(service.start(userId, levelId)).rejects.toMatchObject({ status: 409 });
    process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK = 'true';
    const started = await service.start(userId, levelId);
    expect(started.questions).toHaveLength(10);
    expect(started.teachingFallback).toBe(true);
    expect(started.questions[0].payload).not.toHaveProperty('hint');
    for (const q of started.questions) await service.saveAnswer(userId, started.id, q.id, (q.payload as { options: string[] }).options.indexOf('right'));
    const completed = await service.submit(userId, started.id);
    expect(completed.questions.every(q => q.review?.explanation === null)).toBe(true);
    expect(await prisma.streakState.findUnique({ where: { userId } })).toBeNull();
  });

  it('rolls back a perfect Level submission if recording streak activity fails', async () => {
    await makeBank();
    const started = await service.start(userId, levelId);
    for (const q of started.questions) {
      await service.saveAnswer(userId, started.id, q.id, (q.payload as { options: string[] }).options.indexOf('right'));
    }
    const recordActivity = StreakService.recordActivity;
    const failure = jest.spyOn(StreakService, 'recordActivity').mockImplementationOnce(async (...args) => {
      await recordActivity(...args);
      throw new Error('Activity write failed');
    });
    try {
      await expect(service.submit(userId, started.id)).rejects.toThrow('Activity write failed');
    } finally {
      failure.mockRestore();
    }
    expect((await service.get(userId, started.id)).status).toBe('ACTIVE');
    expect(await prisma.levelProgress.count({ where: { userId } })).toBe(0);
    expect(await prisma.dailyActivity.count({ where: { userId } })).toBe(0);
    expect(await prisma.streakState.findUnique({ where: { userId } })).toBeNull();
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(0);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(0);
    expect((await service.submit(userId, started.id)).result).toMatchObject({ score: 100, coinAwarded: 10 });
  });

  it('samples, resumes, grades snapshots, rewards once and replays with fresh questions', async () => {
    await makeBank();
    const started = await service.start(userId, levelId);
    expect(started.questions).toHaveLength(10);
    expect(started.questions[0]).not.toHaveProperty('correctAnswer');
    expect(started.questions[0]).not.toHaveProperty('review');
    expect(started.result).toBeNull();
    expect(started.questions[0].payload).not.toHaveProperty('hint');
    expect(started.questions[0].payload).not.toHaveProperty('explanation');
    const savedSnapshot = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: started.id }, orderBy: { position: 'asc' } });
    for (const q of savedSnapshot) {
      const publicQuestion = started.questions[q.position - 1];
      expect(publicQuestion.payload).toEqual({ options: (q.payload as { options: string[] }).options });
      expect(q.payload).toHaveProperty('explanation', 'Động từ đúng là right.');
      expect((q.payload as { options: string[] }).options[q.correctAnswer as number]).toBe('right');
    }
    expect((await service.get(userId, started.id)).questions.map(q => q.payload)).toEqual(started.questions.map(q => q.payload));
    const concurrentStarts = await Promise.all([service.start(userId, levelId), service.start(userId, levelId)]);
    expect(concurrentStarts.map(a => a.id)).toEqual([started.id, started.id]);
    await expect(service.get(otherId, started.id)).rejects.toMatchObject({ status: 404 });
    await expect(service.submit(userId, started.id)).rejects.toMatchObject({ status: 400 });
    const answerIndex = (q: typeof started.questions[number]) => (q.payload as { options: string[] }).options.indexOf('right');
    const firstWrong = (answerIndex(started.questions[0]) + 1) % 4;
    await service.saveAnswer(userId, started.id, started.questions[0].id, firstWrong);
    expect((await service.get(userId, started.id)).questions[0].answer).toBe(firstWrong);
    expect((await service.get(userId, started.id)).questions[0]).not.toHaveProperty('review');
    await expect(service.saveAnswer(userId, started.id, 'foreign', 1)).rejects.toMatchObject({ status: 400 });
    await prisma.question.update({ where: { id: started.questions[0].questionId }, data: { prompt: 'Edited after start', correctAnswer: 0, payload: { options: ['changed', 'bank', 'options', 'now'], explanation: 'Changed explanation' } } });
    expect((await service.get(userId, started.id)).questions[0].prompt).toBe(started.questions[0].prompt);
    for (const q of started.questions.slice(1)) await service.saveAnswer(userId, started.id, q.id, answerIndex(q));
    const [completed, concurrentResult] = await Promise.all([service.submit(userId, started.id), service.submit(userId, started.id)]);
    expect(completed.result).toMatchObject({ score: 90, stars: 3, coinAwarded: 0, coinReason: 'NOT_PERFECT' });
    expect(completed.questions[0].review).toEqual({ correctAnswer: answerIndex(started.questions[0]), isCorrect: false, explanation: 'Động từ đúng là right.' });
    expect(completed.questions.slice(1).every(q => q.review?.isCorrect && q.review.explanation === 'Động từ đúng là right.')).toBe(true);
    expect(completed.questions[0].payload).toEqual(started.questions[0].payload);
    expect((await service.get(userId, started.id)).questions).toEqual(completed.questions);
    await expect(service.get(otherId, started.id)).rejects.toMatchObject({ status: 404 });
    expect(concurrentResult.result).toEqual(completed.result);
    expect((await service.submit(userId, started.id)).result).toEqual(completed.result);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(0);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(0);
    const replay = await service.start(userId, levelId);
    expect(replay.id).not.toBe(started.id);
    expect(replay.questions).toHaveLength(10);
    expect(replay.questions.some(q => started.questions.some(old => old.questionId === q.questionId))).toBe(false);
    expect((await service.completedHistory(userId, tenseId)).map(attempt => attempt.id)).toEqual([started.id]);
    expect(await service.completedHistory(otherId, tenseId)).toEqual([]);
  });

  it('reveals snapshot answers and explanations only after completion for all five question types', async () => {
    const fixtures = [
      { type: 'MULTIPLE_CHOICE' as const, payload: { options: ['go', 'goes', 'going', 'gone'], explanation: 'She dùng goes.' }, correct: 1, submitted: 0 },
      { type: 'FILL_BLANK' as const, payload: { sentence: 'She ___ to school.', explanation: 'She dùng goes.' }, correct: 'goes', submitted: 'goes' },
      { type: 'MATCHING' as const, payload: { left: ['I', 'She'], right: ['go', 'goes'], explanation: 'I go; she goes.' }, correct: [0, 1], submitted: [1, 0] },
      { type: 'CLOZE' as const, payload: { segments: ['I ', ' and she ', '.'], bank: ['go', 'goes', 'went'], explanation: 'I go; she goes.' }, correct: [0, 1], submitted: [0, 1] },
      { type: 'TRUE_FALSE_NOT_GIVEN' as const, payload: { passage: 'He walks to school.', statement: 'He walks to school.' }, correct: 'TRUE', submitted: 'FALSE' },
    ];
    const questions = [];
    for (let i = 0; i < 10; i++) {
      const fixture = fixtures[i % fixtures.length];
      questions.push(await prisma.question.create({ data: {
        levelId, order: i + 1, type: fixture.type, prompt: `Review question ${i + 1}`,
        payload: fixture.payload, correctAnswer: fixture.correct,
      } }));
    }
    const attempt = await prisma.levelAttempt.create({ data: { userId, levelId, status: 'ACTIVE', questions: { create: questions.map((q, i) => {
      const fixture = fixtures[i % fixtures.length];
      return { questionId: q.id, position: i + 1, type: fixture.type, prompt: q.prompt,
        payload: fixture.payload, correctAnswer: fixture.correct, submittedAnswer: fixture.submitted,
        difficulty: 'EASY' as const, isCorrect: JSON.stringify(fixture.correct) === JSON.stringify(fixture.submitted) };
    }) } } });
    const active = await service.get(userId, attempt.id);
    expect(active.result).toBeNull();
    expect(active.questions.every(q => !('review' in q) && !('explanation' in q.payload))).toBe(true);
    await expect(service.get(otherId, attempt.id)).rejects.toMatchObject({ status: 404 });
    await prisma.levelAttempt.update({ where: { id: attempt.id }, data: { status: 'COMPLETED', completedAt: new Date(), score: 40, stars: 0, coinAwarded: 0 } });
    const completed = await service.get(userId, attempt.id);
    expect(completed.questions).toHaveLength(10);
    for (let i = 0; i < 10; i++) {
      const fixture = fixtures[i % fixtures.length];
      expect(completed.questions[i].review).toEqual({
        correctAnswer: fixture.correct,
        isCorrect: JSON.stringify(fixture.correct) === JSON.stringify(fixture.submitted),
        explanation: 'explanation' in fixture.payload ? fixture.payload.explanation : null,
      });
      expect(completed.questions[i].answer).toEqual(fixture.submitted);
    }
    expect(completed.questions[4].review?.explanation).toBeNull();
    await expect(service.get(otherId, attempt.id)).rejects.toMatchObject({ status: 404 });
  });
});
