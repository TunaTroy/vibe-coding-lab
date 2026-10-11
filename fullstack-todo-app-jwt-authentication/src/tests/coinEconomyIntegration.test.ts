import { prisma } from '../config/prisma';
import { LEVEL_QUOTAS, LevelAttemptService } from '../services/levelAttemptService';
import { CoinRewardService, conquestRewardKey } from '../services/coinRewardService';
import { QuestionDifficulty, QuestionType } from '@prisma/client';

jest.setTimeout(60000);

const types: QuestionType[] = [
  'MULTIPLE_CHOICE', 'FILL_BLANK', 'MATCHING', 'CLOZE', 'TRUE_FALSE_NOT_GIVEN',
];
const fixtures = [
  { payload: { options: ['go', 'goes', 'went', 'gone'] }, correct: 1 },
  { payload: { sentence: 'She ___ to school.' }, correct: 'goes' },
  { payload: { left: ['I', 'She'], right: ['go', 'goes'] }, correct: [0, 1] },
  { payload: { segments: ['She ', ' and he ', '.'], bank: ['go', 'goes', 'went', 'gone'] }, correct: [1, 3] },
  { payload: { passage: 'She goes to school.', statement: 'She goes to school.' }, correct: 'TRUE' },
];

describe('Coin Economy database integration', () => {
  const service = new LevelAttemptService();
  let userId: string;
  let otherId: string;
  let tenseIds: string[];
  let levelIds: string[];

  beforeEach(async () => {
    const suffix = `${Date.now()}-${Math.random()}`;
    const user = await prisma.user.create({ data: { email: `economy-${suffix}@test.local` } });
    const other = await prisma.user.create({ data: { email: `economy-other-${suffix}@test.local` } });
    userId = user.id;
    otherId = other.id;
    const tense = await prisma.tense.create({ data: { code: `ECONOMY_${suffix}`, name: 'Test economy', order: 99 } });
    tenseIds = [tense.id];
    const levels = [];
    for (let order = 1; order <= 5; order++) {
      levels.push(await prisma.level.create({ data: { tenseId: tense.id, order, name: `Level ${order}`, passScore: 70, coinReward: 999 } }));
    }
    levelIds = levels.map(level => level.id);
  });

  afterEach(async () => {
    if (userId) await prisma.user.deleteMany({ where: { id: { in: [userId, otherId] } } });
    for (const tenseId of tenseIds ?? []) await prisma.tense.delete({ where: { id: tenseId } });
  });

  async function publishBank(order: number, levelId: string) {
    const quota = LEVEL_QUOTAS[order];
    const difficulties = (['EASY', 'MEDIUM', 'HARD'] as QuestionDifficulty[])
      .flatMap(difficulty => Array.from({ length: quota[difficulty] }, () => difficulty))
      .concat(Array.from({ length: 30 }, () => 'EASY' as QuestionDifficulty));
    const fixture = fixtures[order - 1];
    await prisma.question.createMany({ data: difficulties.map((difficulty, i) => ({
      levelId, order: i + 1, code: `Q${i + 1}`, difficulty, reviewedAt: new Date(), published: true,
      type: types[order - 1], prompt: `Question ${i + 1}`, payload: fixture.payload,
      correctAnswer: fixture.correct,
    })) });
  }

  async function complete(levelId: string, correctCount: number) {
    const started = await service.start(userId, levelId);
    const snapshots = await prisma.levelAttemptQuestion.findMany({
      where: { attemptId: started.id }, orderBy: { position: 'asc' },
    });
    for (let i = 0; i < snapshots.length; i++) {
      const q = snapshots[i];
      const right = q.correctAnswer;
      const wrong = q.type === 'MULTIPLE_CHOICE' ? ((right as number) + 1) % 4
        : q.type === 'FILL_BLANK' ? 'wrong'
        : q.type === 'MATCHING' ? [1, 0]
        : q.type === 'CLOZE' ? [0, 0]
        : 'FALSE';
      await service.saveAnswer(userId, started.id, q.id, i < correctCount ? right : wrong);
    }
    return service.submit(userId, started.id);
  }

  it('pays 10, 15, 20, 30, 40 only for first perfect results across Levels 1–5', async () => {
    for (let order = 1; order <= 5; order++) await publishBank(order, levelIds[order - 1]);
    await prisma.levelProgress.createMany({ data: levelIds.slice(0, 4).map(levelId => ({
      userId, levelId, bestScore: 70, stars: 2, passedAt: new Date(),
    })) });
    const amounts = [10, 15, 20, 30, 40];
    for (let order = 1; order <= 5; order++) {
      const completed = await complete(levelIds[order - 1], 10);
      expect(completed.result).toMatchObject({ score: 100, coinAwarded: amounts[order - 1], coinReason: 'FIRST_PERFECT' });
    }
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(user.coinBalance).toBe(115);
    const ledger = await prisma.coinTransaction.findMany({ where: { userId }, orderBy: { amount: 'asc' } });
    expect(ledger.map(row => row.amount)).toEqual(amounts);
    expect(ledger.every(row => row.rewardKey && row.referenceId && row.source === 'CONQUEST_LEVEL')).toBe(true);
    expect(await prisma.coinConquestClaim.count({ where: { userId } })).toBe(5);
  });

  it('pays zero at 7–9/10, once after a prior pass, and zero on replay', async () => {
    await publishBank(1, levelIds[0]);
    for (const score of [7, 8, 9]) {
      expect((await complete(levelIds[0], score)).result).toMatchObject({
        score: score * 10, coinAwarded: 0, coinReason: 'NOT_PERFECT',
      });
    }
    const first = await complete(levelIds[0], 10);
    expect(first.result).toMatchObject({ coinAwarded: 10, coinReason: 'FIRST_PERFECT' });
    expect((await service.submit(userId, first.id)).result).toEqual(first.result);
    expect((await complete(levelIds[0], 10)).result).toMatchObject({
      coinAwarded: 0, coinReason: 'ALREADY_CLAIMED',
    });
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(10);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(1);
    expect(await prisma.coinConquestClaim.count({ where: { userId } })).toBe(1);
    expect(await prisma.levelProgress.findUniqueOrThrow({ where: { userId_levelId: { userId, levelId: levelIds[0] } } }))
      .toMatchObject({ bestScore: 100, stars: 3 });
  });

  it('keeps equal-order levels in different tenses independent and rejects foreign attempts', async () => {
    await publishBank(1, levelIds[0]);
    const suffix = `${Date.now()}-${Math.random()}`;
    const tense = await prisma.tense.create({ data: { code: `ECONOMY_OTHER_${suffix}`, name: 'Other', order: 100 } });
    tenseIds.push(tense.id);
    const otherLevel = await prisma.level.create({ data: { tenseId: tense.id, order: 1, name: 'Other Level 1', passScore: 70, coinReward: 999 } });
    await publishBank(1, otherLevel.id);
    const started = await service.start(userId, levelIds[0]);
    await expect(service.get(otherId, started.id)).rejects.toMatchObject({ status: 404 });
    await expect(service.submit(otherId, started.id)).rejects.toMatchObject({ status: 404 });
    await expect(service.saveAnswer(userId, started.id, started.questions[0].id, { tampered: true })).rejects.toMatchObject({ status: 400 });
    const snapshots = await prisma.levelAttemptQuestion.findMany({ where: { attemptId: started.id } });
    for (const q of snapshots) await service.saveAnswer(userId, started.id, q.id, q.correctAnswer);
    expect((await service.submit(userId, started.id)).result?.coinAwarded).toBe(10);
    expect((await complete(otherLevel.id, 10)).result?.coinAwarded).toBe(10);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(20);
    expect(await prisma.coinConquestClaim.count({ where: { userId } })).toBe(2);
  });

  it('serializes concurrent perfect claims and rolls back an interrupted reward', async () => {
    const targetId = levelIds[0];
    const claim = (attemptId: string) => prisma.$transaction(tx => new CoinRewardService(tx).claimConquest({
      userId, target: 'LEVEL', targetId, attemptId, tenseCode: 'TEST', levelOrder: 1,
      perfect: true, previouslyPerfect: false,
    }));
    const results = await Promise.all([claim('concurrent-a'), claim('concurrent-b')]);
    expect(results.map(result => result.amount).sort()).toEqual([0, 10]);
    expect(await prisma.coinConquestClaim.count({ where: { rewardKey: conquestRewardKey(userId, 'LEVEL', targetId) } })).toBe(1);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(1);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(10);
    await expect(prisma.$transaction(async tx => {
      await new CoinRewardService(tx).claimConquest({ userId, target: 'LEVEL', targetId: levelIds[1],
        attemptId: 'rollback', tenseCode: 'TEST', levelOrder: 2, perfect: true, previouslyPerfect: false });
      throw new Error('abort transaction');
    })).rejects.toThrow('abort transaction');
    expect(await prisma.coinConquestClaim.count({ where: { userId } })).toBe(1);
    expect(await prisma.coinTransaction.count({ where: { userId } })).toBe(1);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).coinBalance).toBe(10);
  });
});
