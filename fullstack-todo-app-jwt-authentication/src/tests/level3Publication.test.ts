import { prisma } from '../config/prisma';
import { loadLevel3Draft } from '../curriculum/presentSimpleLevel3Draft';
import { canonical, captureDatabaseState, inspectLevel3Publication, publishLevel3Bank, validateApprovedLevel3 } from '../curriculum/presentSimpleLevel3Publication';

jest.setTimeout(60000);

describe('Level 3 atomic publication in an isolated database', () => {
  const bank = loadLevel3Draft();
  let userId: string;
  let tenseId: string;
  let levelId: string;
  let legacyId: string;

  beforeAll(async () => {
    const url = new URL(process.env.DATABASE_URL ?? '');
    if (url.hostname !== 'localhost' || url.port !== '5432' || !/^\/todo_app_coin_test_\d+$/.test(url.pathname)) {
      throw new Error('Publication tests require an isolated disposable test database.');
    }
    const [actual] = await prisma.$queryRaw<Array<{ database: string }>>`SELECT current_database() AS database`;
    expect(actual.database).toBe(url.pathname.slice(1));
  });

  beforeEach(async () => {
    const suffix = `${Date.now()}-${Math.random()}`;
    userId = (await prisma.user.create({ data: { email: `publication-l3-${suffix}@test.local`, coinBalance: 25 } })).id;
    tenseId = (await prisma.tense.create({ data: { code: `PUBLICATION_L3_${suffix}`, name: 'Disposable publication fixture', order: 999 } })).id;
    levelId = (await prisma.level.create({ data: { tenseId, order: 3, passScore: 70, coinReward: 0 } })).id;
    const legacy = await prisma.question.create({ data: { levelId, order: 1, type: 'MATCHING',
      prompt: 'Legacy fixture', payload: { left: ['I', 'She'], right: ['go', 'goes'] }, correctAnswer: [0, 1], published: true } });
    legacyId = legacy.id;
    await prisma.question.create({ data: { ...bank.questions[0], levelId, order: 11, published: false } });
    await prisma.levelProgress.create({ data: { userId, levelId, bestScore: 70, stars: 2, passedAt: new Date() } });
    for (const status of ['ACTIVE', 'COMPLETED'] as const) await prisma.levelAttempt.create({ data: {
      userId, levelId, status, teachingFallback: true,
      ...(status === 'COMPLETED' ? { score: 70, stars: 2, coinAwarded: 0, completedAt: new Date() } : {}),
      questions: { create: { questionId: legacyId, position: 1, type: legacy.type, prompt: legacy.prompt,
        payload: legacy.payload!, correctAnswer: legacy.correctAnswer!, difficulty: legacy.difficulty,
        submittedAnswer: [0, 1], isCorrect: status === 'COMPLETED' ? true : null } },
    } });
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    if (userId) await prisma.user.delete({ where: { id: userId } });
    if (tenseId) await prisma.tense.delete({ where: { id: tenseId } });
  });

  it('publishes the exact plan, preserves active/completed snapshots and repeats with no writes', async () => {
    const plan = await inspectLevel3Publication(prisma, levelId, bank);
    expect(plan.inserts).toHaveLength(39);
    expect(plan.updates.map(q => q.code)).toEqual(['PS-L3-E01']);
    expect(plan.unpublishes.map(q => q.id)).toEqual([legacyId]);
    expect(plan.attempts.map(a => a.status).sort()).toEqual(['ACTIVE', 'COMPLETED']);
    const before = await captureDatabaseState(prisma);
    const { after } = await publishLevel3Bank(prisma, bank, plan, before);
    expect(after.tables.level_attempts).toEqual(before.tables.level_attempts);
    expect(after.tables.level_attempt_questions).toEqual(before.tables.level_attempt_questions);
    expect(after.tables.level_progress).toEqual(before.tables.level_progress);
    expect(after.tables.users).toEqual(before.tables.users);
    expect(after.questions.find(q => q.id === legacyId)?.published).toBe(false);
    expect(after.questions.filter(q => q.levelId === levelId && q.published)).toHaveLength(40);
    const repeated = await inspectLevel3Publication(prisma, levelId, bank);
    expect([repeated.inserts.length, repeated.updates.length, repeated.unpublishes.length]).toEqual([0, 0, 0]);
    const second = await publishLevel3Bank(prisma, bank, repeated, after);
    expect(canonical(second.after)).toBe(canonical(after));
  });

  it('rejects a stable code on another level without changing any data', async () => {
    const other = await prisma.level.create({ data: { tenseId, order: 1, passScore: 70, coinReward: 0 } });
    await prisma.question.create({ data: { ...bank.questions[1], levelId: other.id, order: 1 } });
    const before = await captureDatabaseState(prisma);
    await expect(inspectLevel3Publication(prisma, levelId, bank)).rejects.toThrow('Foreign stable code');
    expect(canonical(await captureDatabaseState(prisma))).toBe(canonical(before));
  });

  it('rejects conflicting content without overwriting the existing row', async () => {
    await prisma.question.update({ where: { levelId_code: { levelId, code: 'PS-L3-E01' } }, data: { prompt: 'Conflicting fixture' } });
    const before = await captureDatabaseState(prisma);
    await expect(inspectLevel3Publication(prisma, levelId, bank)).rejects.toThrow('Conflicting content');
    expect(canonical(await captureDatabaseState(prisma))).toBe(canonical(before));
  });

  it('refuses any unapproved question edits, including reversal of the H07 correction', () => {
    const changed = JSON.parse(JSON.stringify(bank));
    changed.questions[38].payload.left[0] = '___ one of your friends have a pet? Yes, she ___.';
    expect(() => validateApprovedLevel3(changed)).toThrow();
    const other = JSON.parse(JSON.stringify(bank));
    other.questions[0].prompt += ' Unapproved edit.';
    expect(() => validateApprovedLevel3(other)).toThrow('Approved Level 3 content hash mismatch');
  });

  it('rejects baseline drift before making publication writes', async () => {
    const plan = await inspectLevel3Publication(prisma, levelId, bank);
    const baseline = await captureDatabaseState(prisma);
    await prisma.level.update({ where: { id: levelId }, data: { name: 'Changed fixture after dry run' } });
    const changed = await captureDatabaseState(prisma);
    await expect(publishLevel3Bank(prisma, bank, plan, baseline)).rejects.toThrow('Database drift');
    expect(canonical(await captureDatabaseState(prisma))).toBe(canonical(changed));
  });

  it('rolls back an actual first insert when a later insert fails', async () => {
    const plan = await inspectLevel3Publication(prisma, levelId, bank);
    const before = await captureDatabaseState(prisma);
    const realTransaction = prisma.$transaction.bind(prisma) as any;
    let inserts = 0;
    jest.spyOn(prisma, '$transaction').mockImplementation(((callback: any, options: any) =>
      realTransaction(async (tx: any) => callback(new Proxy(tx, { get(target, property) {
        if (property !== 'question') return target[property];
        return new Proxy(target.question, { get(questions, operation) {
          if (operation !== 'create') return questions[operation];
          return async (args: any) => {
            if (++inserts === 2) throw new Error('Simulated second insert failure');
            return questions.create(args);
          };
        } });
      } })), options)) as any);
    await expect(publishLevel3Bank(prisma, bank, plan, before)).rejects.toThrow('Simulated second insert failure');
    expect(inserts).toBe(2);
    expect(canonical(await captureDatabaseState(prisma))).toBe(canonical(before));
  });
});
