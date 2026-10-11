import { loadLevel2Draft, level2DraftSchema } from '../curriculum/presentSimpleLevel2Draft';
import { FILL_BLANK_POLICY, isLevelAnswerCorrect, normalizeFillBlankAnswer } from '../services/fillBlankGrading';
import { LEVEL_QUOTAS, sampleLevelQuestions, snapshotQuestion } from '../services/levelAttemptService';
import { loadLevel1Bank } from '../curriculum/presentSimpleLevel1Publication';

const bank = loadLevel2Draft();
const wrongAnswers = [
  'pack', 'catchs', 'studys', 'enjoies', 'washs', 'carrys', 'tidies', 'visits',
  'is', 'are', 'is', 'am', 'haves', 'has', 'have', 'has', 'does', 'do', 'gos', 'do',
  "doesn't likes", "doesn't play", "doesn't has", "isn't", "don't open",
  'your parents cook', 'walks', 'your aunt works', 'gets', 'do',
  'usually finish', 'is usually', 'faces', 'have', 'do your two best friends', 'open',
  'water', "don't have", 'do', 'are always',
];

describe('offline Present Simple Level 2 draft', () => {
  it('has exactly 40 stable, unpublished, schema-compatible questions and the 5/4/1 quota', () => {
    expect(bank.published).toBe(false);
    expect(bank.reviewStatus).toBe('DRAFT_AWAITING_EDITORIAL_APPROVAL');
    expect(bank.attemptQuota).toEqual(LEVEL_QUOTAS[2]);
    expect(['EASY', 'MEDIUM', 'HARD'].map(tier => bank.questions.filter(q => q.difficulty === tier).length))
      .toEqual([20, 16, 4]);
    const level1Sentences = new Set(loadLevel1Bank().questions.map(q => normalizeFillBlankAnswer(q.prompt)));
    for (const q of bank.questions) {
      expect(q.payload.sentence.match(/___/g)).toHaveLength(1);
      expect(level1Sentences.has(normalizeFillBlankAnswer(q.payload.sentence))).toBe(false);
      expect(snapshotQuestion(q)).toEqual({ payload: q.payload, correctAnswer: q.correctAnswer });
    }
  });

  it.each(bank.questions.map((q, i) => [q.code, q, wrongAnswers[i]] as const))(
    '%s accepts only the declared equivalent answers, with safe normalization', (_code, q, wrong) => {
      for (const answer of q.payload.acceptedAnswers) {
        expect(isLevelAnswerCorrect({ ...q, submittedAnswer: answer })).toBe(true);
        const variant = ` \t${answer.toUpperCase().replace(/'/g, '’').replace(/ /g, '  \n ')}\n `;
        expect(isLevelAnswerCorrect({ ...q, submittedAnswer: variant })).toBe(true);
      }
      expect(isLevelAnswerCorrect({ ...q, submittedAnswer: wrong })).toBe(false);
      expect(isLevelAnswerCorrect({ ...q, submittedAnswer: q.correctAnswer + '.' })).toBe(false);
      expect(isLevelAnswerCorrect({ ...q, submittedAnswer: q.correctAnswer + ' extra' })).toBe(false);
      expect(isLevelAnswerCorrect({ ...q, submittedAnswer: null })).toBe(false);
    },
  );

  it('does not guess contractions, repair missing apostrophes or reorder words', () => {
    const q = bank.questions.find(q => q.code === 'PS-L2-M01')!;
    for (const answer of ['doesnt like', 'doesn t like', 'does not likes', 'like does not', 'never likes']) {
      expect(isLevelAnswerCorrect({ ...q, submittedAnswer: answer })).toBe(false);
    }
    for (const apostrophe of ["'", '‘', '’', 'ʼ', '＇']) {
      expect(isLevelAnswerCorrect({ ...q, submittedAnswer: `doesn${apostrophe}t like` })).toBe(true);
    }
  });

  it('requires the complete, correctly ordered H03 question fragment', () => {
    const q = bank.questions.find(q => q.code === 'PS-L2-H03')!;
    expect(isLevelAnswerCorrect({ ...q, submittedAnswer: ' DO  THE CHILDREN\tPUT ' })).toBe(true);
    for (const answer of ['do', 'the children do put', 'does the children put', 'do the children puts', "don't the children put"]) {
      expect(isLevelAnswerCorrect({ ...q, submittedAnswer: answer })).toBe(false);
    }
  });

  it('preserves exact grading for historical fills and other question types', () => {
    const legacy = { type: 'FILL_BLANK' as const, payload: { sentence: 'She ___.' }, correctAnswer: 'plays' };
    expect(isLevelAnswerCorrect({ ...legacy, submittedAnswer: 'plays' })).toBe(true);
    expect(isLevelAnswerCorrect({ ...legacy, submittedAnswer: ' PLAYS ' })).toBe(false);
    expect(isLevelAnswerCorrect({ type: 'MULTIPLE_CHOICE', payload: {}, correctAnswer: 1, submittedAnswer: '1' })).toBe(false);
    expect(isLevelAnswerCorrect({ type: 'MATCHING', payload: {}, correctAnswer: [0, 1], submittedAnswer: [0, 1] })).toBe(true);
  });

  it('rejects ambiguous duplicate answers, changed quotas and multiple blanks', () => {
    const changeFirst = (patch: object) => ({ ...bank, questions: [{ ...bank.questions[0], ...patch }, ...bank.questions.slice(1)] });
    expect(level2DraftSchema.safeParse({ ...bank, attemptQuota: { EASY: 6, MEDIUM: 3, HARD: 1 } }).success).toBe(false);
    expect(level2DraftSchema.safeParse({ ...bank, published: true }).success).toBe(false);
    expect(level2DraftSchema.safeParse(changeFirst({ payload: { ...bank.questions[0].payload, acceptedAnswers: ['packs', ' PACKS '] } })).success).toBe(false);
    expect(level2DraftSchema.safeParse(changeFirst({ payload: { ...bank.questions[0].payload, sentence: 'She ___ and ___.' } })).success).toBe(false);
    expect(level2DraftSchema.safeParse(changeFirst({ payload: { ...bank.questions[0].payload, acceptedAnswers: ['pack'] } })).success).toBe(false);
    expect(level2DraftSchema.safeParse(changeFirst({ code: bank.questions[1].code })).success).toBe(false);
    expect(level2DraftSchema.safeParse(changeFirst({ payload: { ...bank.questions[0].payload, sentence: bank.questions[1].payload.sentence } })).success).toBe(false);
    expect(FILL_BLANK_POLICY).toBe('FILL_BLANK_EXACT_V1');
  });

  it('samples the real draft with no repeat against the two most recent attempts', () => {
    const pool = bank.questions.map((q, i) => ({ ...q, id: q.code, levelId: 'draft', order: i + 1,
      published: true, reviewedAt: new Date(), createdAt: new Date(), updatedAt: new Date(),
    }));
    const recent: string[][] = [];
    for (let run = 0; run < 12; run++) {
      const draw = sampleLevelQuestions(pool, LEVEL_QUOTAS[2], recent);
      expect(draw).toHaveLength(10);
      expect(['EASY', 'MEDIUM', 'HARD'].map(tier => draw.filter(q => q.difficulty === tier).length)).toEqual([5, 4, 1]);
      expect(draw.every(q => !recent.flat().includes(q.id))).toBe(true);
      recent.unshift(draw.map(q => q.id));
      recent.splice(2);
    }
  });
});
