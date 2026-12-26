import { publishedQuestionWhere } from '../services/questionBankPolicy';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { Prisma, PrismaClient, Question } from '@prisma/client';
import { z } from 'zod';
import { reviewedBankReady } from '../services/levelAttemptService';

const reviewFile = resolve(__dirname, '../../../docs/curriculum/present-simple-level1-review.json');

const questionSchema = z.object({
  code: z.string().regex(/^PS-L1-[EM]\d{2}$/),
  difficulty: z.enum(['EASY', 'MEDIUM']),
  type: z.literal('MULTIPLE_CHOICE'),
  prompt: z.string().trim().min(1),
  payload: z.object({ options: z.array(z.string().trim().min(1)).length(4) }).strict(),
  correctAnswer: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(1),
}).strict();

const bankSchema = z.object({
  curriculum: z.literal('PRESENT_SIMPLE'),
  levelOrder: z.literal(1),
  reviewStatus: z.literal('EDITORIALLY_APPROVED'),
  published: z.literal(false),
  questions: z.array(questionSchema).length(40),
}).strict().superRefine((bank, ctx) => {
  const codes = new Set<string>();
  const prompts = new Set<string>();
  bank.questions.forEach((q, i) => {
    const tier = i < 28 ? 'EASY' : 'MEDIUM';
    const code = `PS-L1-${i < 28 ? 'E' : 'M'}${String(i < 28 ? i + 1 : i - 27).padStart(2, '0')}`;
    if (q.code !== code || q.difficulty !== tier) ctx.addIssue({ code: 'custom', message: `Unexpected code or difficulty at position ${i + 1}` });
    if (codes.has(q.code) || prompts.has(q.prompt.toLowerCase())) ctx.addIssue({ code: 'custom', message: `Duplicate code or prompt: ${q.code}` });
    codes.add(q.code);
    prompts.add(q.prompt.toLowerCase());
    if (new Set(q.payload.options.map(option => option.toLowerCase())).size !== 4) {
      ctx.addIssue({ code: 'custom', message: `Duplicate options: ${q.code}` });
    }
  });
});

export type Level1Bank = z.infer<typeof bankSchema>;

export function loadLevel1Bank(): Level1Bank {
  return bankSchema.parse(JSON.parse(readFileSync(reviewFile, 'utf8')));
}

const bankPayload = (q: Level1Bank['questions'][number]) => ({
  options: q.payload.options,
  explanation: q.explanation,
});

type Db = PrismaClient | Prisma.TransactionClient;

export async function inspectLevel1Publication(db: Db, levelId: string, bank: Level1Bank) {
  const existing = await db.question.findMany({ where: { levelId, status: null } });
  const codes = new Set(bank.questions.map(q => q.code));
  const foreignPublished = existing.filter(q => q.published && !codes.has(q.code ?? ''));
  if (foreignPublished.length) throw new Error('Level 1 has published questions outside the approved bank. Resolve them before publication.');
  for (const q of bank.questions) {
    const current = existing.find(row => row.code === q.code);
    const payload = current?.payload && typeof current.payload === 'object' && !Array.isArray(current.payload)
      ? current.payload as Record<string, unknown> : {};
    if (current && (current.type !== q.type || current.prompt !== q.prompt || current.difficulty !== q.difficulty ||
      JSON.stringify(payload.options) !== JSON.stringify(q.payload.options) || payload.explanation !== q.explanation ||
      current.correctAnswer !== q.correctAnswer)) {
      throw new Error(`Question ${q.code} already exists with different content. Refusing to overwrite it.`);
    }
  }
  return { existing, toCreate: bank.questions.filter(q => !existing.some(row => row.code === q.code)).length };
}

// Only an explicit publication command calls this. Existing rows and attempt snapshots are never rewritten.
export async function publishLevel1Bank(prisma: PrismaClient, levelId: string, bank: Level1Bank) {
  return prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM levels WHERE id = ${levelId} FOR UPDATE`;
    const { existing } = await inspectLevel1Publication(tx, levelId, bank);
    let nextOrder = Math.max(10, ...existing.map(q => q.order));
    const reviewedAt = new Date();
    for (const q of bank.questions) {
      const current = existing.find(row => row.code === q.code);
      if (current) {
        if (!current.published || !current.reviewedAt) await tx.question.update({
          where: { id: current.id },
          data: { published: true, reviewedAt: current.reviewedAt ?? reviewedAt },
        });
      } else {
        await tx.question.create({ data: {
          levelId, order: ++nextOrder, code: q.code, difficulty: q.difficulty,
          type: q.type, prompt: q.prompt, payload: bankPayload(q), correctAnswer: q.correctAnswer,
          reviewedAt, published: true,
        } });
      }
    }
    const pool: Question[] = await tx.question.findMany({ where: { levelId, ...publishedQuestionWhere, status: null } });
    if (pool.length !== 40 || !reviewedBankReady(pool, 1)) throw new Error('Published Level 1 bank failed readiness checks.');
    return { levelId, published: pool.length };
  });
}
