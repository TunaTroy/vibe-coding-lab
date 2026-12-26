import { isPublishedQuestion } from '../services/questionBankPolicy';
import { createHash } from 'crypto';
import { Prisma, PrismaClient, Question } from '@prisma/client';
import { level2DraftSchema, Level2Draft } from './presentSimpleLevel2Draft';
import { isLevelAnswerCorrect } from '../services/fillBlankGrading';
import { reviewedBankReady } from '../services/levelAttemptService';

type Db = PrismaClient | Prisma.TransactionClient;
export function canonical(value: unknown): string {
  const normalized = JSON.parse(JSON.stringify(value));
  const sort = (v: any): any => Array.isArray(v) ? v.map(sort) : v && typeof v === 'object'
    ? Object.fromEntries(Object.keys(v).sort().map(key => [key, sort(v[key])])) : v;
  return JSON.stringify(sort(normalized));
}
export const digest = (value: unknown) => createHash('sha256').update(canonical(value)).digest('hex');
function requireSame(actual: unknown, expected: unknown, message: string) {
  if (canonical(actual) !== canonical(expected)) throw new Error(message);
}

export function validateApprovedLevel2(bank: Level2Draft) {
  level2DraftSchema.parse(bank);
  const m16 = bank.questions.find(q => q.code === 'PS-L2-M16')!;
  const h03 = bank.questions.find(q => q.code === 'PS-L2-H03')!;
  if (!m16.prompt.includes('một người duy nhất') || m16.correctAnswer !== 'opens' ||
    m16.payload.sentence !== 'Who ___ the classroom door every morning?' ||
    m16.payload.metadata.grammarSkill !== 'WHO_SUBJECT_QUESTION') throw new Error('M16 approval mismatch.');
  requireSame(m16.payload.acceptedAnswers, ['opens'], 'M16 answer mismatch.');
  if (h03.prompt !== 'Dùng do, the children và put để hoàn thành câu hỏi Where ở hiện tại đơn. Sắp xếp các từ đúng thứ tự, không thêm từ khác hoặc dùng phủ định.' ||
    h03.payload.sentence !== 'When the lesson ends, where ___ their books?' ||
    h03.correctAnswer !== 'do the children put' ||
    h03.payload.metadata.grammarSkill !== 'TWO_CLAUSE_WH_SUBJECT') throw new Error('H03 approval mismatch.');
  requireSame(h03.payload.acceptedAnswers, ['do the children put'], 'H03 answer mismatch.');
  for (const q of bank.questions) {
    if (!/[À-ỹ]/u.test(q.payload.explanation)) throw new Error(`Missing Vietnamese explanation: ${q.code}`);
    for (const answer of q.payload.acceptedAnswers) {
      const normalizedVariant = ` \t${answer.toUpperCase().replace(/'/g, '’').replace(/ /g, '  \n ')} `;
      if (!isLevelAnswerCorrect({ ...q, submittedAnswer: answer }) ||
        !isLevelAnswerCorrect({ ...q, submittedAnswer: normalizedVariant }) ||
        isLevelAnswerCorrect({ ...q, submittedAnswer: answer + ' extra' })) throw new Error(`Grader mismatch: ${q.code}`);
    }
  }
}

export async function publicTables(db: Db): Promise<string[]> {
  const rows = await db.$queryRaw<Array<{ tablename: string }>>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`;
  return rows.map(row => row.tablename);
}
const identifier = (name: string) => `"${name.replace(/"/g, '""')}"`;

// Hash all columns of every public table without exporting user credentials or personal data.
export async function captureDatabaseState(db: Db) {
  const tables: Record<string, { count: number; hash: string }> = {};
  for (const table of await publicTables(db)) {
    const [row] = await db.$queryRawUnsafe<Array<{ count: bigint; hash: string }>>(
      `SELECT count(*) AS count, md5(COALESCE(string_agg(to_jsonb(t)::text, E'\\n' ORDER BY to_jsonb(t)::text COLLATE "C"), '')) AS hash FROM public.${identifier(table)} t`);
    tables[table] = { count: Number(row.count), hash: row.hash };
  }
  const questions = await db.question.findMany({ orderBy: { id: 'asc' } });
  const balances = await db.user.aggregate({ _sum: { coinBalance: true }, _count: true });
  return { tables, questions, balances };
}
export type DatabaseState = Awaited<ReturnType<typeof captureDatabaseState>>;
const content = (q: Pick<Question, 'type' | 'prompt' | 'payload' | 'correctAnswer' | 'difficulty'>) => ({
  type: q.type, prompt: q.prompt, payload: q.payload, correctAnswer: q.correctAnswer, difficulty: q.difficulty,
});

export async function inspectLevel2Publication(db: Db, levelId: string, bank: Level2Draft) {
  validateApprovedLevel2(bank);
  const level = await db.level.findUniqueOrThrow({ where: { id: levelId } });
  if (level.order !== 2 || level.isBoss) throw new Error('Target must be a normal Level 2.');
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
    finalPublished: { EASY: 20, MEDIUM: 16, HARD: 4 }, existing, attempts, references };
}
export type PublicationPlan = Awaited<ReturnType<typeof inspectLevel2Publication>>;

export function verifyPublicationDelta(before: DatabaseState, after: DatabaseState, plan: PublicationPlan, bank: Level2Draft) {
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
  if (pool.length !== 40 || !reviewedBankReady(pool, 2)) throw new Error('Published bank is not ready.');
  requireSame(['EASY', 'MEDIUM', 'HARD'].map(tier => pool.filter(q => q.difficulty === tier).length), [20, 16, 4], 'Wrong difficulty counts.');
  for (const q of pool) {
    const source = bank.questions.find(item => item.code === q.code);
    if (!source) throw new Error('Unexpected published code.');
    requireSame(content(q), content(source), `Published content mismatch: ${q.code}`);
  }
}

export async function publishLevel2Bank(prisma: PrismaClient, bank: Level2Draft, expected: PublicationPlan, baseline: DatabaseState) {
  return prisma.$transaction(async tx => {
    await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '5s'");
    // Briefly block writes while comparing the baseline and verifying the exact atomic delta.
    const names = (await publicTables(tx)).map(name => `public.${identifier(name)}`).join(', ');
    await tx.$executeRawUnsafe(`LOCK TABLE ${names} IN SHARE ROW EXCLUSIVE MODE`);
    const before = await captureDatabaseState(tx);
    requireSame(before, baseline, 'Database drift since dry run. Publication refused.');
    const plan = await inspectLevel2Publication(tx, expected.levelId, bank);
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
