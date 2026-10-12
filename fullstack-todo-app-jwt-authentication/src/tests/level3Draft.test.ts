import { loadLevel3Draft, level3DraftSchema } from '../curriculum/presentSimpleLevel3Draft';
import { LEVEL_QUOTAS, reviewedBankReady, sampleLevelQuestions, snapshotQuestion } from '../services/levelAttemptService';
import { isLevelAnswerCorrect } from '../services/fillBlankGrading';
import { conquestAmount } from '../services/coinRewardService';

const bank = loadLevel3Draft();
const permutations = (items: number[]): number[][] => items.length === 0 ? [[]] :
  items.flatMap((item, i) => permutations(items.filter((_, j) => i !== j)).map(rest => [item, ...rest]));
const pool = bank.questions.map((q, i) => ({ ...q, id: q.code, levelId: 'offline', order: i + 1,
  published: true, reviewedAt: new Date(), createdAt: new Date(), updatedAt: new Date() }));

describe('offline Present Simple Level 3 draft', () => {
  it('has exactly 12/20/8, four pairs, draft metadata, 3/5/2 quota and unchanged +20 eligibility', () => {
    expect(bank.questions).toHaveLength(40);
    expect(['EASY', 'MEDIUM', 'HARD'].map(tier => bank.questions.filter(q => q.difficulty === tier).length)).toEqual([12, 20, 8]);
    expect(bank.attemptQuota).toEqual(LEVEL_QUOTAS[3]);
    expect(bank.published).toBe(false);
    expect(bank.questions.every(q => !q.published && q.reviewedAt === null && !q.payload.metadata.independentApproval)).toBe(true);
    expect(reviewedBankReady(pool, 3)).toBe(true);
    expect(reviewedBankReady(pool.map(q => ({ ...q, published: false, reviewedAt: null })), 3)).toBe(false);
    expect(conquestAmount('PRESENT_SIMPLE', 'LEVEL', 3)).toBe(20);
  });

  it.each(bank.questions.map(q => [q.code, q] as const))('%s accepts exactly one of 24 permutations; no partial credit', (_code, q) => {
    const accepted = permutations([0, 1, 2, 3]).filter(answer => isLevelAnswerCorrect({ ...q, submittedAnswer: answer }));
    expect(accepted).toEqual([q.correctAnswer]);
    for (const answer of [null, [], q.correctAnswer.slice(1), [0, 0, 0, 0], ['0', '1', '2', '3']]) {
      expect(isLevelAnswerCorrect({ ...q, submittedAnswer: answer })).toBe(false);
    }
    const oneWrong = [...q.correctAnswer];
    oneWrong[0] = oneWrong[1];
    expect(isLevelAnswerCorrect({ ...q, submittedAnswer: oneWrong })).toBe(false);
    // Check each shuffled saved mapping against the author's source, then grade it.
    for (let run = 0; run < 8; run++) {
      const snapshot = snapshotQuestion(q);
      const p = snapshot.payload as { left: string[]; right: string[]; explanation: string };
      const answer = snapshot.correctAnswer as number[];
      p.left.forEach((left, i) => {
        const sourceIndex = q.payload.left.indexOf(left); // Test oracle only; runtime never matches text.
        expect(p.right[answer[i]]).toBe(q.payload.right[q.correctAnswer[sourceIndex]]);
      });
      expect(p.explanation).toBe(q.payload.explanation);
      expect(Object.keys(p).sort()).toEqual(['explanation', 'left', 'right']);
      expect(isLevelAnswerCorrect({ type: 'MATCHING', payload: p, correctAnswer: answer, submittedAnswer: answer })).toBe(true);
    }
  });

  it('shuffles columns independently with six independent random draws, without mutating the bank', () => {
    const q = bank.questions[0];
    const before = JSON.stringify(q);
    const spy = jest.spyOn(require('crypto'), 'randomInt');
    try {
      // Left rotates; right stays in place. A shared permutation would fail this check.
      [0, 0, 0, 3, 2, 1].forEach(n => spy.mockReturnValueOnce(n));
      const snapshot = snapshotQuestion(q);
      const p = snapshot.payload as { left: string[]; right: string[] };
      expect(p.left).toEqual([q.payload.left[1], q.payload.left[2], q.payload.left[3], q.payload.left[0]]);
      expect(p.right).toEqual(q.payload.right);
      expect(snapshot.correctAnswer).toEqual([q.correctAnswer[1], q.correctAnswer[2], q.correctAnswer[3], q.correctAnswer[0]]);
      expect(spy.mock.calls).toEqual([[4], [3], [2], [4], [3], [2]]);
      expect(JSON.stringify(q)).toBe(before);
    } finally { spy.mockRestore(); }
  });

  it('preserves repeated-index legacy matching and rejects malformed snapshot sources', () => {
    const legacy = { type: 'MATCHING' as const, payload: { left: ['I', 'She', 'They', 'He'], right: ['go', 'goes'], hint: 'secret' }, correctAnswer: [0, 1, 0, 1] };
    const snapshot = snapshotQuestion(legacy);
    const p = snapshot.payload as { left: string[]; right: string[] };
    p.left.forEach((left, i) => expect(p.right[(snapshot.correctAnswer as number[])[i]])
      .toBe(['She', 'He'].includes(left) ? 'goes' : 'go'));
    expect(p).not.toHaveProperty('hint');
    expect(isLevelAnswerCorrect({ ...legacy, submittedAnswer: [0, 1, 0, 1] })).toBe(true);
    for (const patch of [{ payload: { left: [], right: ['x'] } }, { payload: { left: ['x'], right: [3] } },
      { correctAnswer: [0, 1, 2, 4] }, { correctAnswer: [0, 1] }, { correctAnswer: [0, 1, 2, null] }]) {
      expect(() => snapshotQuestion({ ...bank.questions[0], ...patch } as any)).toThrow('Matching question is invalid');
    }
  });

  it('rejects duplicate options, non-bijective keys, stale explanations, publication flags and wrong quotas', () => {
    const change = (patch: object) => ({ ...bank, questions: [{ ...bank.questions[0], ...patch }, ...bank.questions.slice(1)] });
    expect(level3DraftSchema.safeParse({ ...bank, published: true }).success).toBe(false);
    expect(level3DraftSchema.safeParse({ ...bank, attemptQuota: { EASY: 4, MEDIUM: 4, HARD: 2 } }).success).toBe(false);
    for (const patch of [{ code: 'PS-L3-E02' }, { difficulty: 'HARD' }, { reviewedAt: new Date() }, { published: true },
      { correctAnswer: [0, 0, 2, 3] }, { correctAnswer: [0, 1, 2, 4] },
      { payload: { ...bank.questions[0].payload, right: ['pack', ' PACK ', 'cleans', 'clean'] } },
      { payload: { ...bank.questions[0].payload, explanation: 'Giải thích sai.' } },
      { payload: { ...bank.questions[0].payload, left: ['No blank.', ...bank.questions[0].payload.left.slice(1)] } }]) {
      expect(level3DraftSchema.safeParse(change(patch)).success).toBe(false);
    }
  });

  it('samples the real draft at 3/5/2, avoids the last two attempts, and explores the bank', () => {
    const recent: string[][] = [];
    const signatures = new Set<string>();
    for (let run = 0; run < 20; run++) {
      const draw = sampleLevelQuestions(pool, LEVEL_QUOTAS[3], recent);
      expect(new Set(draw.map(q => q.id)).size).toBe(10);
      expect(['EASY', 'MEDIUM', 'HARD'].map(tier => draw.filter(q => q.difficulty === tier).length)).toEqual([3, 5, 2]);
      expect(draw.every(q => !recent.flat().includes(q.id))).toBe(true);
      signatures.add(draw.map(q => q.id).sort().join(','));
      recent.unshift(draw.map(q => q.id));
      recent.splice(2);
    }
    expect(signatures.size).toBeGreaterThan(2);
  });
});
