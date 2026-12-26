import { loadLevel5Draft, level5DraftSchema } from '../curriculum/presentSimpleLevel5Draft';
import { isLevelAnswerCorrect } from '../services/fillBlankGrading';
import { reviewedBankReady, snapshotQuestion } from '../services/levelAttemptService';
import { Question } from '@prisma/client';
const rows = (): Question[] => loadLevel5Draft().questions.map((q, i) => ({
  ...q, id: q.code, levelId: 'draft', order: i + 1, createdAt: new Date(), updatedAt: new Date(),
  status: null, createdById: null, reviewedById: null, archivedAt: null, reviewNote: null, version: 0, supersedesId: null,
}));

describe('unapproved Level 5 draft structural checks (not linguistic proof)', () => {
  it('has 40 unpublished unique records, 4/12/24 proposed tiers, and 14/13/13 labels', () => {
    const bank = loadLevel5Draft();
    expect(['EASY', 'MEDIUM', 'HARD'].map(d => bank.questions.filter(q => q.difficulty === d).length)).toEqual([4, 12, 24]);
    expect(['TRUE', 'FALSE', 'NOT_GIVEN'].map(a => bank.questions.filter(q => q.correctAnswer === a).length)).toEqual([14, 13, 13]);
    expect(reviewedBankReady(rows(), 5)).toBe(false);
  });
  it('preserves enum keys and review explanation in snapshots but excludes metadata', () => {
    for (const q of loadLevel5Draft().questions) {
      const saved = snapshotQuestion(q);
      expect(saved).toEqual({ payload: { passage: q.payload.passage, statement: q.payload.statement, explanation: q.payload.explanation }, correctAnswer: q.correctAnswer });
      for (const answer of ['TRUE', 'FALSE', 'NOT_GIVEN']) expect(isLevelAnswerCorrect({ ...q, submittedAnswer: answer })).toBe(answer === q.correctAnswer);
    }
  });
  it('rejects invalid material instead of silently marking it ready', () => {
    const bank = loadLevel5Draft(); bank.questions[0].payload.passage = '';
    expect(() => level5DraftSchema.parse(bank)).toThrow();
    expect(() => snapshotQuestion(bank.questions[0])).toThrow('invalid');
    const pool = rows().map(q => ({ ...q, published: true, reviewedAt: new Date() }));
    expect(reviewedBankReady(pool, 5)).toBe(true);
    pool[0].payload = { passage: 'A valid passage.', statement: '' };
    expect(reviewedBankReady(pool, 5)).toBe(false);
  });
});
