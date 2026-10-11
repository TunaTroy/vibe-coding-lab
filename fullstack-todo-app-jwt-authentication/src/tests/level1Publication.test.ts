import { prisma } from '../config/prisma';
import { inspectLevel1Publication, loadLevel1Bank, publishLevel1Bank } from '../curriculum/presentSimpleLevel1Publication';
import { LEVEL_QUOTAS, sampleLevelQuestions, snapshotQuestion } from '../services/levelAttemptService';

jest.setTimeout(60000);

describe('approved Present Simple Level 1 publication', () => {
  const bank = loadLevel1Bank();

  it('validates all 40 reviewed questions and samples 7 EASY plus 3 MEDIUM', () => {
    expect(bank.questions).toHaveLength(40);
    expect(bank.questions.filter(q => q.difficulty === 'EASY')).toHaveLength(28);
    expect(bank.questions.filter(q => q.difficulty === 'MEDIUM')).toHaveLength(12);
    const pool = bank.questions.map((q, i) => ({ ...q, id: q.code, levelId: 'test', order: i + 11,
      reviewedAt: new Date(), published: true, createdAt: new Date(), updatedAt: new Date(),
    }));
    for (let i = 0; i < 20; i++) {
      const selected = sampleLevelQuestions(pool, LEVEL_QUOTAS[1], []);
      expect(selected).toHaveLength(10);
      expect(selected.filter(q => q.difficulty === 'EASY')).toHaveLength(7);
      expect(selected.filter(q => q.difficulty === 'MEDIUM')).toHaveLength(3);
      expect(new Set(selected.map(q => q.code)).size).toBe(10);
      for (const q of selected) {
        const snapshot = snapshotQuestion(q);
        const displayed = (snapshot.payload as { options: string[] }).options;
        const original = bank.questions.find(item => item.code === q.code)!;
        expect(displayed[snapshot.correctAnswer as number]).toBe(original.payload.options[original.correctAnswer]);
        expect(snapshot.payload).not.toHaveProperty('explanation');
      }
    }
  });

  it('adds only the reviewed bank, preserves legacy history and is idempotent', async () => {
    const suffix = `${Date.now()}-${Math.random()}`;
    const user = await prisma.user.create({ data: { email: `publication-${suffix}@test.local` } });
    const tense = await prisma.tense.create({ data: { code: `PUBLICATION_${suffix}`, name: 'Test', order: 99 } });
    const level = await prisma.level.create({ data: { tenseId: tense.id, order: 1, name: 'Test', passScore: 70, coinReward: 50 } });
    try {
      const legacy = await prisma.question.create({ data: { levelId: level.id, order: 1, type: 'MULTIPLE_CHOICE',
        prompt: 'Legacy teaching question', payload: { options: ['a', 'b', 'c', 'd'] }, correctAnswer: 1 } });
      const attempt = await prisma.levelAttempt.create({ data: { userId: user.id, levelId: level.id, teachingFallback: true,
        questions: { create: { questionId: legacy.id, position: 1, type: legacy.type, prompt: legacy.prompt,
          payload: { options: ['a', 'b', 'c', 'd'] }, correctAnswer: 1, difficulty: legacy.difficulty, submittedAnswer: 1 } } } });
      expect((await inspectLevel1Publication(prisma, level.id, bank)).toCreate).toBe(40);
      await publishLevel1Bank(prisma, level.id, bank);
      await publishLevel1Bank(prisma, level.id, bank);
      const savedLegacy = await prisma.question.findUniqueOrThrow({ where: { id: legacy.id } });
      const savedSnapshot = await prisma.levelAttemptQuestion.findFirstOrThrow({ where: { attemptId: attempt.id } });
      expect(savedLegacy.prompt).toBe(legacy.prompt);
      expect(savedLegacy.published).toBe(false);
      expect(savedSnapshot).toMatchObject({ prompt: legacy.prompt, correctAnswer: 1, submittedAnswer: 1 });
      const published = await prisma.question.findMany({ where: { levelId: level.id, published: true } });
      expect(published).toHaveLength(40);
      expect(published.filter(q => q.difficulty === 'EASY')).toHaveLength(28);
      expect(published.filter(q => q.difficulty === 'MEDIUM')).toHaveLength(12);
      for (const row of published) {
        const source = bank.questions.find(q => q.code === row.code);
        expect(source).toBeDefined();
        expect(row.payload).toMatchObject({ options: source!.payload.options, explanation: source!.explanation });
      }
      expect((await inspectLevel1Publication(prisma, level.id, bank)).toCreate).toBe(0);
      const conflictingBank = { ...bank, questions: bank.questions.map((q, i) => i === 0 ? { ...q, prompt: 'Changed after publication' } : q) };
      await expect(publishLevel1Bank(prisma, level.id, conflictingBank)).rejects.toThrow('Refusing to overwrite');
      expect((await prisma.question.findUniqueOrThrow({ where: { levelId_code: { levelId: level.id, code: 'PS-L1-E01' } } })).prompt)
        .toBe(bank.questions[0].prompt);
    } finally {
      await prisma.user.delete({ where: { id: user.id } });
      await prisma.tense.delete({ where: { id: tense.id } });
    }
  });
});
