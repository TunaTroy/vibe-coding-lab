import { Question } from '@prisma/client';
import { LEVEL_QUOTAS, reviewedBankReady, sampleLevelQuestions, snapshotQuestion } from '../services/levelAttemptService';

const make = (tier: 'EASY' | 'MEDIUM' | 'HARD', count: number, type: Question['type']): Question[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${tier}-${i}`, levelId: 'level-1', code: `${tier}-${i}`, difficulty: tier,
    reviewedAt: new Date(), published: true, type, prompt: `Question ${tier}-${i}`,
    payload: { options: ['a', 'b', 'c', 'd'] }, correctAnswer: 1, order: i + 1,
    createdAt: new Date(), updatedAt: new Date(),
    status: null, createdById: null, reviewedById: null, archivedAt: null,
    reviewNote: null, version: 0, supersedesId: null,
  }));

describe('reviewed bank and attempt sampling', () => {
  it('requires 40 reviewed, published, valid questions and tier coverage', () => {
    const pool = [...make('EASY', 28, 'MULTIPLE_CHOICE'), ...make('MEDIUM', 12, 'MULTIPLE_CHOICE')];
    expect(reviewedBankReady(pool, 1)).toBe(true);
    expect(reviewedBankReady(pool.slice(1), 1)).toBe(false);
    expect(reviewedBankReady(pool.map((q, i) => i === 0 ? { ...q, reviewedAt: null } : q), 1)).toBe(false);
    expect(reviewedBankReady(pool.map((q, i) => i === 0 ? { ...q, type: 'CLOZE' as const } : q), 1)).toBe(false);
    expect(reviewedBankReady(pool.map((q, i) => i === 0 ? { ...q, payload: { options: ['a', 'b', 'b', 'd'] } } : q), 1)).toBe(false);
  });

  it.each([1, 2, 3, 4, 5])('draws exactly the Level %i difficulty quota', level => {
    const pool = [...make('EASY', 16, 'MULTIPLE_CHOICE'), ...make('MEDIUM', 16, 'MULTIPLE_CHOICE'), ...make('HARD', 16, 'MULTIPLE_CHOICE')];
    const draw = sampleLevelQuestions(pool, LEVEL_QUOTAS[level], []);
    expect(draw).toHaveLength(10);
    expect(new Set(draw.map(q => q.id)).size).toBe(10);
    for (const tier of ['EASY', 'MEDIUM', 'HARD'] as const) {
      expect(draw.filter(q => q.difficulty === tier)).toHaveLength(LEVEL_QUOTAS[level][tier]);
    }
  });

  it('avoids two recent attempts when possible and relaxes oldest before newest', () => {
    const pool = [...make('EASY', 10, 'MULTIPLE_CHOICE'), ...make('MEDIUM', 8, 'MULTIPLE_CHOICE')];
    const recent = [['EASY-0', 'EASY-1', 'MEDIUM-0'], ['EASY-2', 'EASY-3', 'MEDIUM-1']];
    const draw = sampleLevelQuestions(pool, LEVEL_QUOTAS[1], recent);
    // Six unseen easy items are available; the seventh comes from the older attempt.
    expect(draw.filter(q => q.difficulty === 'EASY' && recent[1].includes(q.id))).toHaveLength(1);
    expect(draw.some(q => recent[0].includes(q.id))).toBe(false);
  });

  it('rejects a tier shortage without changing the quota', () => {
    expect(() => sampleLevelQuestions(make('EASY', 6, 'MULTIPLE_CHOICE'), LEVEL_QUOTAS[1], []))
      .toThrow('insufficient');
  });

  it('shuffles options, remaps the answer and removes hidden payload metadata', () => {
    const source = { type: 'MULTIPLE_CHOICE' as const, payload: { options: ['a', 'right', 'c', 'd'], hint: 'right', correctAnswer: 1 }, correctAnswer: 1 };
    const positions = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const snapshot = snapshotQuestion(source);
      const options = (snapshot.payload as { options: string[] }).options;
      expect([...options].sort()).toEqual(['a', 'c', 'd', 'right']);
      expect(options[snapshot.correctAnswer as number]).toBe('right');
      expect(snapshot.payload).not.toHaveProperty('hint');
      expect(snapshot.payload).not.toHaveProperty('correctAnswer');
      positions.add(snapshot.correctAnswer as number);
    }
    expect(positions.size).toBeGreaterThan(1);
    expect(source.payload.options).toEqual(['a', 'right', 'c', 'd']);
  });

  it('rejects ambiguous multiple choice options', () => {
    expect(() => snapshotQuestion({ type: 'MULTIPLE_CHOICE', payload: { options: ['a', 'A'] }, correctAnswer: 0 })).toThrow('invalid');
  });

  it('saves a shuffled cloze word bank with remapped blank answers', () => {
    const source = { type: 'CLOZE' as const,
      payload: { segments: ['I ', ' and she ', '.'], bank: ['go', 'goes', 'went'], explanation: 'I go; she goes.', hint: 'hidden' },
      correctAnswer: [0, 1] };
    for (let i = 0; i < 20; i++) {
      const snapshot = snapshotQuestion(source);
      const payload = snapshot.payload as { bank: string[]; segments: string[]; explanation: string };
      const answer = snapshot.correctAnswer as number[];
      expect([...payload.bank].sort()).toEqual(['go', 'goes', 'went']);
      expect(answer.map(index => payload.bank[index])).toEqual(['go', 'goes']);
      expect(payload.segments).toEqual(source.payload.segments);
      expect(payload.explanation).toBe('I go; she goes.');
      expect(payload).not.toHaveProperty('hint');
    }
  });
});
