import { Prisma, Question, QuestionDifficulty, QuestionType } from '@prisma/client';
import { randomInt } from 'crypto';
import { prisma } from '../config/prisma';
import { ProgressionService } from './progressionService';
import { CoinRewardService, conquestAmount } from './coinRewardService';
import { StreakService } from './streakService';
import { fillBlankAcceptedAnswers, hasFillBlankPolicy, isLevelAnswerCorrect, validFillBlankPolicy } from './fillBlankGrading';
import { isPublishedQuestion, LEVEL_TYPES, publishedQuestionWhere } from './questionBankPolicy';

export class LevelAttemptError extends Error {
  constructor(public readonly status: number, message: string) { super(message); }
}

export const LEVEL_QUOTAS: Record<number, Record<QuestionDifficulty, number>> = {
  1: { EASY: 7, MEDIUM: 3, HARD: 0 },
  2: { EASY: 5, MEDIUM: 4, HARD: 1 },
  3: { EASY: 3, MEDIUM: 5, HARD: 2 },
  4: { EASY: 2, MEDIUM: 4, HARD: 4 },
  5: { EASY: 1, MEDIUM: 3, HARD: 6 },
};

const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// Older exclusions are relaxed first, while the difficulty quota is never relaxed.
export function sampleLevelQuestions<T extends Pick<Question, 'id' | 'difficulty'>>(
  pool: T[], quota: Record<QuestionDifficulty, number>, recent: string[][],
): T[] {
  const selected: T[] = [];
  for (const tier of ['EASY', 'MEDIUM', 'HARD'] as QuestionDifficulty[]) {
    const count = quota[tier];
    const candidates = pool.filter(q => q.difficulty === tier);
    if (candidates.length < count) throw new LevelAttemptError(409, `Reviewed ${tier} question pool is insufficient.`);
    const newest = new Set(recent[0] ?? []);
    const older = new Set(recent[1] ?? []);
    const unseen = shuffle(candidates.filter(q => !newest.has(q.id) && !older.has(q.id)));
    const olderOnly = shuffle(candidates.filter(q => older.has(q.id) && !newest.has(q.id)));
    const newestOnly = shuffle(candidates.filter(q => newest.has(q.id)));
    selected.push(...[...unseen, ...olderOnly, ...newestOnly].slice(0, count));
  }
  return shuffle(selected);
}

const fallbackEnabled = () => process.env.NODE_ENV !== 'production' && process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK === 'true';
export const publicPayload = (type: QuestionType, value: Prisma.JsonValue) => {
  const p = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  switch (type) {
    case 'MULTIPLE_CHOICE': return { options: p.options };
    case 'FILL_BLANK': return { sentence: p.sentence };
    case 'MATCHING': return { left: p.left, right: p.right };
    case 'CLOZE': return { segments: p.segments, bank: p.bank };
    case 'TRUE_FALSE_NOT_GIVEN': return { passage: p.passage, statement: p.statement };
  }
};
const snapshotExplanation = (value: Prisma.JsonValue): string | null => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const explanation = (value as Record<string, unknown>).explanation;
  return typeof explanation === 'string' && explanation.trim() ? explanation : null;
};
const shuffledIndices = (length: number) => {
  const indices = Array.from({ length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
};

// Option order and the remapped answer are saved together when the attempt is created.
export function snapshotQuestion(question: Pick<Question, 'type' | 'payload' | 'correctAnswer'>): {
  payload: Prisma.InputJsonValue; correctAnswer: Prisma.InputJsonValue;
} {
  if (question.type === 'TRUE_FALSE_NOT_GIVEN') {
    if (!validAnswer(question.type, question.payload, question.correctAnswer)) throw new LevelAttemptError(409, 'True/False/Not Given question is invalid.');
    const p = question.payload as { passage: string; statement: string };
    const explanation = snapshotExplanation(question.payload);
    return { payload: { passage: p.passage, statement: p.statement, ...(explanation ? { explanation } : {}) }, correctAnswer: question.correctAnswer as string };
  }
  if (question.type === 'FILL_BLANK' && hasFillBlankPolicy(question.payload) &&
    !validFillBlankPolicy(question.payload, question.correctAnswer)) {
    throw new LevelAttemptError(409, 'Fill blank grading policy is invalid.');
  }
  if (question.type === 'MATCHING') {
    const p = question.payload && typeof question.payload === 'object' && !Array.isArray(question.payload)
      ? question.payload as Record<string, unknown> : {};
    const { left, right } = p;
    const answer = question.correctAnswer;
    if (!Array.isArray(left) || !left.length || !Array.isArray(right) || !right.length ||
      [...left, ...right].some(item => typeof item !== 'string' || !item.trim()) ||
      !validAnswer('MATCHING', question.payload, answer)) {
      throw new LevelAttemptError(409, 'Matching question is invalid.');
    }
    // Independent permutations; saved indices, never text equality, define the mapping.
    // Repeated right indices remain supported for historical teaching questions.
    const leftOrder = shuffledIndices(left.length);
    const rightOrder = shuffledIndices(right.length);
    const explanation = snapshotExplanation(question.payload);
    return {
      payload: { left: leftOrder.map(i => left[i]), right: rightOrder.map(i => right[i]),
        ...(explanation ? { explanation } : {}) },
      correctAnswer: leftOrder.map(i => rightOrder.indexOf((answer as number[])[i])),
    };
  }
  if (question.type === 'CLOZE') {
    const p = question.payload && typeof question.payload === 'object' && !Array.isArray(question.payload)
      ? question.payload as Record<string, unknown> : {};
    const bank = p.bank;
    const segments = p.segments;
    const answer = question.correctAnswer;
    if (!Array.isArray(bank) || !bank.length || bank.some(word => typeof word !== 'string' || !word.trim()) ||
      !Array.isArray(segments) || segments.length < 2 || segments.some(segment => typeof segment !== 'string') ||
      !Array.isArray(answer) || answer.length !== segments.length - 1 || new Set(answer).size !== answer.length ||
      answer.some(index => !Number.isInteger(index) || (index as number) < 0 || (index as number) >= bank.length)) {
      throw new LevelAttemptError(409, 'Cloze question is invalid.');
    }
    const indices = shuffledIndices(bank.length);
    const explanation = snapshotExplanation(question.payload);
    return {
      payload: { segments, bank: indices.map(i => bank[i]), ...(explanation ? { explanation } : {}) },
      correctAnswer: answer.map(index => indices.indexOf(index as number)),
    };
  }
  if (question.type !== 'MULTIPLE_CHOICE') return {
    payload: question.payload as Prisma.InputJsonValue,
    correctAnswer: question.correctAnswer as Prisma.InputJsonValue,
  };
  const p = question.payload && typeof question.payload === 'object' && !Array.isArray(question.payload)
    ? question.payload as Record<string, unknown> : {};
  const options = p.options;
  const answer = question.correctAnswer;
  if (!Array.isArray(options) || options.length < 2 || options.some(option => typeof option !== 'string' || !option.trim()) ||
    new Set(options.map(option => option.trim().toLowerCase())).size !== options.length ||
    !Number.isInteger(answer) || (answer as number) < 0 || (answer as number) >= options.length) {
    throw new LevelAttemptError(409, 'Multiple choice question is invalid.');
  }
  const indices = shuffledIndices(options.length);
  const explanation = snapshotExplanation(question.payload);
  return {
    payload: { options: indices.map(i => options[i]), ...(explanation ? { explanation } : {}) },
    correctAnswer: indices.indexOf(answer as number),
  };
}

function validAnswer(type: QuestionType, payload: Prisma.JsonValue, answer: unknown): boolean {
  const p = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload as Record<string, unknown> : {};
  const index = (n: unknown, len: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < len;
  switch (type) {
    case 'MULTIPLE_CHOICE': return Array.isArray(p.options) && index(answer, p.options.length);
    case 'FILL_BLANK': return typeof answer === 'string' && answer.trim().length > 0 && answer.length <= 200;
    case 'MATCHING': return Array.isArray(p.left) && Array.isArray(p.right) && Array.isArray(answer) && answer.length === p.left.length && answer.every(n => index(n, (p.right as unknown[]).length));
    case 'CLOZE': return Array.isArray(p.segments) && Array.isArray(p.bank) && Array.isArray(answer) && answer.length === p.segments.length - 1 && new Set(answer).size === answer.length && answer.every(n => index(n, (p.bank as unknown[]).length));
    case 'TRUE_FALSE_NOT_GIVEN': return typeof p.passage === 'string' && !!p.passage.trim()
      && typeof p.statement === 'string' && !!p.statement.trim()
      && (answer === 'TRUE' || answer === 'FALSE' || answer === 'NOT_GIVEN');
  }
}

export function reviewedBankReady(
  pool: (Pick<Question, 'code' | 'published' | 'reviewedAt' | 'type' | 'prompt' | 'payload' | 'correctAnswer' | 'difficulty'> &
    Partial<Pick<Question, 'status' | 'archivedAt'>>)[], levelOrder: number,
): boolean {
  const quota = LEVEL_QUOTAS[levelOrder];
  if (!quota || pool.length < 40) return false;
  if (pool.some(q => !isPublishedQuestion(q) || q.type !== LEVEL_TYPES[levelOrder] ||
    !q.prompt.trim() || !validAnswer(q.type, q.payload, q.correctAnswer))) return false;
  if (pool.some(q => q.type === 'FILL_BLANK' && hasFillBlankPolicy(q.payload) &&
    !validFillBlankPolicy(q.payload, q.correctAnswer))) return false;
  if (levelOrder === 1 && pool.some(q => {
    const p = q.payload as Record<string, unknown>;
    const options = p.options;
    return !Array.isArray(options) || options.length !== 4 ||
      options.some(option => typeof option !== 'string' || !option.trim()) ||
      new Set(options.map(option => option.trim().toLowerCase())).size !== 4;
  })) return false;
  return Object.entries(quota).every(([tier, count]) => pool.filter(q => q.difficulty === tier).length >= count);
}

type Attempt = Prisma.LevelAttemptGetPayload<{ include: { questions: true; level: { include: { tense: true } } } }>;
const includeAttempt = { questions: { orderBy: { position: 'asc' as const } }, level: { include: { tense: true } } };

export class LevelAttemptService {
  private serialize(attempt: Attempt) {
    const completed = attempt.status === 'COMPLETED';
    return {
      id: attempt.id, status: attempt.status, teachingFallback: attempt.teachingFallback,
      level: { id: attempt.level.id, tenseId: attempt.level.tenseId, order: attempt.level.order, name: attempt.level.name, passScore: attempt.level.passScore,
        coinReward: attempt.teachingFallback ? 0 : conquestAmount(attempt.level.tense.code, 'LEVEL', attempt.level.order) },
      questions: attempt.questions.map(q => ({
        id: q.id, questionId: q.questionId, position: q.position, type: q.type, prompt: q.prompt,
        payload: publicPayload(q.type, q.payload), answer: q.submittedAnswer,
        ...(completed ? { review: { correctAnswer: q.correctAnswer, isCorrect: q.isCorrect ?? isLevelAnswerCorrect(q), explanation: snapshotExplanation(q.payload),
          ...(q.type === 'FILL_BLANK' && hasFillBlankPolicy(q.payload) ? { acceptedAnswers: fillBlankAcceptedAnswers(q.payload) } : {}) } } : {}),
      })),
      result: completed ? { score: attempt.score, stars: attempt.stars, passed: (attempt.score ?? 0) >= attempt.level.passScore,
        coinAwarded: attempt.coinAwarded, coinReason: attempt.coinReason ?? ((attempt.coinAwarded ?? 0) > 0 ? 'LEGACY_REWARD' : attempt.score === 100 ? 'LEGACY_PERFECT' : 'NOT_PERFECT'),
        correctAnswers: Object.fromEntries(attempt.questions.map(q => [q.id, q.correctAnswer])) } : null,
    };
  }

  async start(userId: string, levelId: string) {
    return prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
      const level = await tx.level.findUnique({ where: { id: levelId } });
      if (!level || level.order < 1 || level.order > 5) throw new LevelAttemptError(404, 'Level not found.');
      if (!await new ProgressionService(tx).levelUnlocked(userId, level)) throw new LevelAttemptError(403, 'Level not unlocked.');
      const active = await tx.levelAttempt.findFirst({ where: { userId, levelId, status: 'ACTIVE' }, include: includeAttempt });
      if (active) return this.serialize(active);
      const pool = await tx.question.findMany({ where: { levelId, ...publishedQuestionWhere } });
      const quota = LEVEL_QUOTAS[level.order];
      const ready = reviewedBankReady(pool, level.order);
      let chosen: Question[];
      let teachingFallback = false;
      if (ready) {
        const recentAttempts = await tx.levelAttempt.findMany({ where: { userId, levelId, status: 'COMPLETED' }, orderBy: { completedAt: 'desc' }, take: 2, include: { questions: { select: { questionId: true } } } });
        chosen = sampleLevelQuestions(pool, quota, recentAttempts.map(a => a.questions.map(q => q.questionId)));
      } else if (fallbackEnabled()) {
        const teaching = await tx.question.findMany({ where: { levelId, status: null, order: { lte: 10 } }, orderBy: { order: 'asc' } });
        if (teaching.length !== 10) throw new LevelAttemptError(409, 'Teaching fallback requires exactly ten questions.');
        chosen = teaching;
        teachingFallback = true;
      } else {
        throw new LevelAttemptError(409, 'Reviewed question bank is not ready.');
      }
      const attempt = await tx.levelAttempt.create({ data: { userId, levelId, teachingFallback, questions: { create: chosen.map((q, i) => ({
        questionId: q.id, position: i + 1, type: q.type, prompt: q.prompt, ...snapshotQuestion(q), difficulty: q.difficulty,
      })) } }, include: includeAttempt });
      return this.serialize(attempt);
    });
  }

  async get(userId: string, attemptId: string) {
    const attempt = await prisma.levelAttempt.findFirst({ where: { id: attemptId, userId }, include: includeAttempt });
    if (!attempt) throw new LevelAttemptError(404, 'Attempt not found.');
    return this.serialize(attempt);
  }

  async completedHistory(userId: string, tenseId: string) {
    return prisma.levelAttempt.findMany({
      where: { userId, status: 'COMPLETED', level: { tenseId, order: { gte: 1, lte: 5 } } },
      orderBy: { completedAt: 'desc' },
      take: 100,
      select: { id: true, levelId: true, completedAt: true, score: true },
    });
  }

  async saveAnswer(userId: string, attemptId: string, questionId: string, answer: unknown) {
    return prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
      const attempt = await tx.levelAttempt.findFirst({ where: { id: attemptId, userId }, include: includeAttempt });
      if (!attempt) throw new LevelAttemptError(404, 'Attempt not found.');
      if (attempt.status !== 'ACTIVE') throw new LevelAttemptError(409, 'Attempt already completed.');
      const question = attempt.questions.find(q => q.id === questionId);
      if (!question) throw new LevelAttemptError(400, 'Question is not in this attempt.');
      if (!validAnswer(question.type, question.payload, answer)) throw new LevelAttemptError(400, 'Invalid answer.');
      await tx.levelAttemptQuestion.update({ where: { id: question.id }, data: { submittedAnswer: answer as Prisma.InputJsonValue } });
      return { questionId, saved: true };
    });
  }

  async submit(userId: string, attemptId: string) {
    return prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
      const attempt = await tx.levelAttempt.findFirst({ where: { id: attemptId, userId }, include: includeAttempt });
      if (!attempt) throw new LevelAttemptError(404, 'Attempt not found.');
      if (attempt.status === 'COMPLETED') return this.serialize(attempt);
      if (attempt.questions.length !== 10 || attempt.questions.some(q => q.submittedAnswer === null)) throw new LevelAttemptError(400, 'Submit requires ten saved answers.');
      const correctQuestions = attempt.questions.filter(isLevelAnswerCorrect);
      const correctCount = correctQuestions.length;
      const score = correctCount * 10;
      const stars = score >= 90 ? 3 : score >= 70 ? 2 : score >= attempt.level.passScore ? 1 : 0;
      const progress = await tx.levelProgress.findUnique({ where: { userId_levelId: { userId, levelId: attempt.levelId } } });
      const passed = score >= attempt.level.passScore;
      const reward = await new CoinRewardService(tx).claimConquest({
        userId, target: 'LEVEL', targetId: attempt.levelId, attemptId, tenseCode: attempt.level.tense.code,
        levelOrder: attempt.level.order, perfect: correctCount === 10,
        previouslyPerfect: progress?.bestScore === 100, teachingFallback: attempt.teachingFallback,
      });
      await tx.levelAttemptQuestion.updateMany({ where: { attemptId, id: { in: correctQuestions.map(q => q.id) } }, data: { isCorrect: true } });
      await tx.levelAttemptQuestion.updateMany({ where: { attemptId, isCorrect: null }, data: { isCorrect: false } });
      await tx.levelProgress.upsert({ where: { userId_levelId: { userId, levelId: attempt.levelId } },
        create: { userId, levelId: attempt.levelId, bestScore: score, stars, passedAt: passed ? new Date() : null },
        update: { bestScore: Math.max(score, progress?.bestScore ?? 0), stars: Math.max(stars, progress?.stars ?? 0), passedAt: progress?.passedAt ?? (passed ? new Date() : null), lastPlayedAt: new Date() } });
      const completedAt = new Date();
      await tx.levelAttempt.update({ where: { id: attemptId }, data: { status: 'COMPLETED', score, stars, coinAwarded: reward.amount, coinReason: reward.reason, completedAt } });
      if (!attempt.teachingFallback) {
        await StreakService.recordActivity(tx, userId, {
          type: 'attempt', score, at: completedAt, startedAt: attempt.startedAt,
        });
      }
      const completed = await tx.levelAttempt.findUniqueOrThrow({ where: { id: attemptId }, include: includeAttempt });
      return this.serialize(completed);
    });
  }
}
