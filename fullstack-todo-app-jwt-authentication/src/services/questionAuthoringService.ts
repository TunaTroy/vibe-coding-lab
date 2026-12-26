import { Prisma, QuestionStatus, Role } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { prisma } from '../config/prisma';
import { QuestionContent, questionContentSchema } from '../validators/questionAuthoringValidators';
import { reviewedBankReady } from './levelAttemptService';
import { LEVEL_TYPES, publishedQuestionWhere } from './questionBankPolicy';

type Actor = { id: string; role: Role };
type ListFilters = { levelId?: string; status?: QuestionStatus; before?: string; limit: number };
type CreateInput = { levelId: string; supersedesId?: string; question: QuestionContent };
type DraftInput = { version: number; question: QuestionContent };

export class QuestionAuthoringError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

function ownership(actor: Actor): Prisma.QuestionWhereInput {
  return { status: { not: null }, createdById: actor.role === Role.ADMIN ? { not: null } : actor.id };
}

async function findQuestion(db: Prisma.TransactionClient, actor: Actor, id: string) {
  const question = await db.question.findFirst({ where: { id, ...ownership(actor) }, include: { level: true } });
  if (!question) throw new QuestionAuthoringError(404, 'Question not found.');
  return question;
}

function assertLevelQuestion(levelOrder: number, question: QuestionContent) {
  if (LEVEL_TYPES[levelOrder] !== question.type) throw new QuestionAuthoringError(422, 'Question type must match its Level.');
}

function validateStoredQuestion(question: { type: string; prompt: string; difficulty: string; payload: unknown; correctAnswer: unknown; level: { order: number; passScore: number } }) {
  const { type, prompt, difficulty, payload, correctAnswer, level } = question;
  const result = questionContentSchema.safeParse({ type, prompt, difficulty, payload, correctAnswer });
  if (!result.success) throw new QuestionAuthoringError(422, 'Stored question is incomplete or invalid.');
  assertLevelQuestion(level.order, result.data);
  if (level.passScore < 1 || level.passScore > 100) throw new QuestionAuthoringError(422, 'Invalid Level pass score.');
}

async function updateDraft(actor: Actor, id: string, version: number, data: Prisma.QuestionUncheckedUpdateManyInput) {
  return prisma.$transaction(async tx => {
    const updated = await tx.question.updateMany({
      where: { id, createdById: actor.id, status: 'DRAFT', version, published: false, attemptQuestions: { none: {} } },
      data: { ...data, version: { increment: 1 } },
    });
    const question = await findQuestion(tx, actor, id);
    if (updated.count !== 1) throw new QuestionAuthoringError(409, 'Question is no longer an editable draft at this version.');
    return question;
  });
}

async function withLevelLock<T>(actor: Actor, id: string, action: (tx: Prisma.TransactionClient, question: Awaited<ReturnType<typeof findQuestion>>) => Promise<T>) {
  return prisma.$transaction(async tx => {
    const { levelId } = await findQuestion(tx, actor, id);
    // The lock serializes decisions for different questions in the same bank.
    await tx.$queryRaw`SELECT id FROM levels WHERE id = ${levelId} FOR UPDATE`;
    return action(tx, await findQuestion(tx, actor, id));
  });
}

async function requireReadyBank(tx: Prisma.TransactionClient, level: { id: string; order: number }) {
  const pool = await tx.question.findMany({ where: { levelId: level.id, ...publishedQuestionWhere } });
  if (!reviewedBankReady(pool, level.order)) {
    throw new QuestionAuthoringError(409, 'Change would leave the reviewed question bank below its requirements.');
  }
}

function requireReviewVersion(question: { status: QuestionStatus | null; version: number }, version: number) {
  if (question.status !== 'IN_REVIEW' || question.version !== version) {
    throw new QuestionAuthoringError(409, 'Question is no longer in review at this version.');
  }
}

export async function listQuestions(actor: Actor, filters: ListFilters) {
  const rows = await prisma.question.findMany({
    where: { ...ownership(actor), levelId: filters.levelId,
      ...(filters.status ? { status: filters.status } : {}),
      id: { lt: filters.before },
    },
    orderBy: { id: 'desc' }, take: filters.limit + 1,
    select: { id: true, levelId: true, type: true, prompt: true, difficulty: true, status: true,
      createdById: true, updatedAt: true, version: true },
  });
  const items = rows.slice(0, filters.limit);
  return { items, next: rows.length > filters.limit ? items[items.length - 1].id : null };
}

export const getQuestion = (actor: Actor, id: string) => findQuestion(prisma, actor, id);

export async function createQuestion(actor: Actor, { levelId, supersedesId, question }: CreateInput) {
  const level = await prisma.level.findFirst({
    where: { id: levelId, isBoss: false, order: { gte: 1, lte: 5 }, tense: { code: 'PRESENT_SIMPLE' } },
  });
  if (!level) throw new QuestionAuthoringError(404, 'Authoring Level not found.');
  assertLevelQuestion(level.order, question);
  if (supersedesId) {
    const previous = await findQuestion(prisma, actor, supersedesId);
    if (previous.levelId !== levelId || previous.status !== 'PUBLISHED') {
      throw new QuestionAuthoringError(409, 'A revision must replace a published question in the same Level.');
    }
  }
  return prisma.question.create({
    data: { ...question, code: `TA-${randomUUID()}`, levelId, order: 11,
      createdById: actor.id, supersedesId, status: 'DRAFT' },
  });
}

export async function editQuestion(actor: Actor, id: string, { version, question }: DraftInput) {
  const current = await findQuestion(prisma, actor, id);
  assertLevelQuestion(current.level.order, question);
  return updateDraft(actor, id, version, question);
}

export async function submitQuestion(actor: Actor, id: string, version: number) {
  const current = await findQuestion(prisma, actor, id);
  validateStoredQuestion(current);
  return updateDraft(actor, id, version, {
    status: 'IN_REVIEW', reviewedById: null, reviewedAt: null, reviewNote: null,
  });
}

export function publishQuestion(actor: Actor, id: string, version: number) {
  return withLevelLock(actor, id, async (tx, question) => {
    if (question.status === 'PUBLISHED' && question.version === version + 1) return question;
    requireReviewVersion(question, version);
    validateStoredQuestion(question);
    const now = new Date();
    if (question.supersedesId) {
      const archived = await tx.question.updateMany({
        where: { id: question.supersedesId, levelId: question.levelId, createdById: question.createdById, status: 'PUBLISHED' },
        data: { status: 'ARCHIVED', published: false, archivedAt: now, version: { increment: 1 } },
      });
      if (archived.count !== 1) throw new QuestionAuthoringError(409, 'The original question is no longer published.');
    }
    const published = await tx.question.update({ where: { id }, data: {
      status: 'PUBLISHED', published: true, reviewedById: actor.id, reviewedAt: now, version: { increment: 1 },
    }, include: { level: true } });
    if (question.supersedesId) await requireReadyBank(tx, question.level);
    return published;
  });
}

export function rejectQuestion(actor: Actor, id: string, version: number, reason: string) {
  return withLevelLock(actor, id, (tx, question) => {
    requireReviewVersion(question, version);
    return tx.question.update({ where: { id }, data: {
      status: 'DRAFT', reviewNote: reason, reviewedById: actor.id, reviewedAt: new Date(), version: { increment: 1 },
    } });
  });
}

export function archiveQuestion(actor: Actor, id: string, version: number) {
  return withLevelLock(actor, id, async (tx, question) => {
    if (question.status !== 'PUBLISHED' || question.version !== version) {
      throw new QuestionAuthoringError(409, 'Question is no longer published at this version.');
    }
    const archived = await tx.question.update({ where: { id }, data: {
      status: 'ARCHIVED', archivedAt: new Date(), published: false, version: { increment: 1 },
    } });
    await requireReadyBank(tx, question.level);
    return archived;
  });
}
