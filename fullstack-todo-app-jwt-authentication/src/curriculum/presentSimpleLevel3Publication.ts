import { isPublishedQuestion } from '../services/questionBankPolicy';
import { Prisma, PrismaClient, Question } from '@prisma/client';
import { level3DraftSchema, Level3Draft } from './presentSimpleLevel3Draft';
import { isLevelAnswerCorrect } from '../services/fillBlankGrading';
import { reviewedBankReady } from '../services/levelAttemptService';

type Db = PrismaClient | Prisma.TransactionClient;
export { canonical, digest, captureDatabaseState } from './presentSimpleLevel2Publication';
import { canonical, digest, publicTables, captureDatabaseState, DatabaseState } from './presentSimpleLevel2Publication';
function requireSame(actual: unknown, expected: unknown, message: string) {
  if (canonical(actual) !== canonical(expected)) throw new Error(message);
}

// Pins all 40 editorially approved records, including the final H07 correction.
// Draft flags are source provenance; runtime publication uses Question.published/reviewedAt.
export const APPROVED_LEVEL3_DIGEST = 'bfb7a549e14302f629bbc3249004d1badee8373aea5376e92a0f2460fde431a7';
export function validateApprovedLevel3(bank: Level3Draft) {
  level3DraftSchema.parse(bank);
  if (digest(bank) !== APPROVED_LEVEL3_DIGEST) throw new Error('Approved Level 3 content hash mismatch.');
  const h07 = bank.questions.find(q => q.code === 'PS-L3-H07')!;
  if (h07.payload.left[0] !== '___ one of your sisters have a pet? Yes, she ___.' ||
    h07.payload.right[h07.correctAnswer[0]] !== 'Does / does') throw new Error('H07 approval mismatch.');
  requireSame(h07.correctAnswer, [3, 2, 1, 0], 'H07 mapping mismatch.');
  for (const q of bank.questions) {
    if (!isLevelAnswerCorrect({ ...q, submittedAnswer: q.correctAnswer })) throw new Error('Matching grader mismatch.');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (j !== q.correctAnswer[i]) {
      const wrong = [...q.correctAnswer]; wrong[i] = j;
      if (isLevelAnswerCorrect({ ...q, submittedAnswer: wrong })) throw new Error('Incorrect mapping accepted.');
    }
  }
}

const identifier = (name: string) => '"' + name.replace(/"/g, '""') + '"';
const content = (q: Pick<Question, 'type' | 'prompt' | 'payload' | 'correctAnswer' | 'difficulty'>) => ({
  type: q.type, prompt: q.prompt, payload: q.payload, correctAnswer: q.correctAnswer, difficulty: q.difficulty,
});

export async function inspectLevel3Publication(db: Db, levelId: string, bank: Level3Draft) {
  validateApprovedLevel3(bank);
  const level = await db.level.findUniqueOrThrow({ where: { id: levelId } });
  if (level.order !== 3 || level.isBoss) throw new Error('Target must be a normal Level 3.');
  const existing = await db.question.findMany({ where: { levelId }, orderBy: { id: 'asc' } });
  const codes = bank.questions.map(q => q.code);
  const globallyCoded = await db.question.findMany({ where: { code: { in: codes }, status: null } });
  for (const row of globallyCoded) {
    if (row.levelId !== levelId) throw new Error(`Foreign stable code: ${row.code}. Refusing reassignment.`);
    requireSame(content(row), content(bank.questions.find(q => q.code === row.code)!),
      `Conflicting content: ${row.code}. Refusing to overwrite.`);
  }
  const inserts = bank.questions.filter(q => !existing.some(row => row.code === q.code)).map(q => q.code);
  const updates = existing.filter(q => codes.includes(q.code ?? '') && (!q.published || !q.reviewedAt))
    .map(q => ({ id: q.id, code: q.code! }));
  const unpublishes = existing.filter(q => q.status === null && q.published && !codes.includes(q.code ?? ''))
    .map(q => ({ id: q.id, code: q.code }));
  const attempts = await db.levelAttempt.findMany({ where: { levelId }, orderBy: { id: 'asc' },
    select: { id: true, status: true, teachingFallback: true, _count: { select: { questions: true } } } });
  const references = await db.levelAttemptQuestion.findMany({ where: { question: { levelId } }, orderBy: { id: 'asc' },
    select: { id: true, attemptId: true, questionId: true } });
  return { levelId, bankHash: digest(bank), inserts, updates, unpublishes,
    finalPublished: { EASY: 12, MEDIUM: 20, HARD: 8 }, existing, attempts, references };
}
export type PublicationPlan = Awaited<ReturnType<typeof inspectLevel3Publication>>;

export function verifyPublicationDelta(before: DatabaseState, after: DatabaseState, plan: PublicationPlan, bank: Level3Draft) {
  requireSame(Object.keys(after.tables), Object.keys(before.tables), 'Table list changed.');
  for (const name of Object.keys(before.tables).filter(name => name !== 'questions')) {
    requireSame(after.tables[name], before.tables[name], `Protected table changed: ${name}`);
  }
  requireSame(after.balances, before.balances, 'Coin balances changed.');
  for (const old of before.questions) {
    const current = after.questions.find(q => q.id === old.id);
    if (!current) throw new Error(`Historical question deleted: ${old.id}`);
    if (plan.updates.some(q => q.id === old.id) || plan.unpublishes.some(q => q.id === old.id)) {
      const update = plan.updates.some(q => q.id === old.id);
      const { published, reviewedAt, updatedAt, ...rest } = current;
      const { published: oldPublished, reviewedAt: oldReviewedAt, updatedAt: oldUpdatedAt, ...oldRest } = old;
      requireSame(rest, oldRest, `Unexpected historical question edit: ${old.id}`);
      if (published !== update || (update && !reviewedAt)) throw new Error('Publication flags mismatch.');
      if (!update || oldReviewedAt) requireSame(reviewedAt, oldReviewedAt, 'Historical review date changed.');
    } else requireSame(current, old, `Unplanned question edit: ${old.id}`);
  }
  const inserted = after.questions.filter(q => !before.questions.some(old => old.id === q.id));
  requireSame(inserted.map(q => q.code).sort(), [...plan.inserts].sort(), 'Inserted codes differ from plan.');
  const pool = after.questions.filter(q => q.levelId === plan.levelId && q.status === null && isPublishedQuestion(q));
  if (pool.length !== 40 || !reviewedBankReady(pool, 3)) throw new Error('Published bank is not ready.');
  requireSame(['EASY', 'MEDIUM', 'HARD'].map(tier => pool.filter(q => q.difficulty === tier).length), [12, 20, 8], 'Wrong difficulty counts.');
  for (const q of pool) {
    const source = bank.questions.find(item => item.code === q.code);
    if (!source) throw new Error('Unexpected published code.');
    requireSame(content(q), content(source), `Published content mismatch: ${q.code}`);
  }
}

export async function publishLevel3Bank(prisma: PrismaClient, bank: Level3Draft, expected: PublicationPlan, baseline: DatabaseState) {
  return prisma.$transaction(async tx => {
    await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '5s'");
    // Briefly block writes while comparing the baseline and verifying the exact atomic delta.
    const names = (await publicTables(tx)).map(name => `public.${identifier(name)}`).join(', ');
    await tx.$executeRawUnsafe(`LOCK TABLE ${names} IN SHARE ROW EXCLUSIVE MODE`);
    const before = await captureDatabaseState(tx);
    requireSame(before, baseline, 'Database drift since dry run. Publication refused.');
    const plan = await inspectLevel3Publication(tx, expected.levelId, bank);
    requireSame(plan, expected, 'Publication plan drift. Publication refused.');
    let nextOrder = Math.max(10, ...plan.existing.map(q => q.order));
    const reviewedAt = new Date();
    for (const code of plan.inserts) {
      const q = bank.questions.find(q => q.code === code)!;
      await tx.question.create({ data: { ...q, levelId: plan.levelId, order: ++nextOrder, reviewedAt, published: true } });
    }
    for (const q of plan.updates) await tx.question.update({ where: { id: q.id },
      data: { published: true, reviewedAt: plan.existing.find(row => row.id === q.id)!.reviewedAt ?? reviewedAt } });
    for (const q of plan.unpublishes) await tx.question.update({ where: { id: q.id }, data: { published: false } });
    const after = await captureDatabaseState(tx);
    verifyPublicationDelta(before, after, plan, bank);
    return { plan, after };
  }, { timeout: 30000, maxWait: 10000 });
}
