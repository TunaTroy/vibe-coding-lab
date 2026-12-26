import { execFileSync, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Prisma, PrismaClient, Question, Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { publishedQuestionWhere } from '../services/questionBankPolicy';

const { banks, publish } = require('../../../scripts/deploy/database.cjs') as {
  banks: () => { questions: { code: string }[] }[];
  publish: (db: PrismaClient, approved: ReturnType<typeof banks>) => Promise<void>;
};
const { setRole } = require('../../../scripts/admin/set-role.cjs') as {
  setRole: (db: PrismaClient, args: string[]) => Promise<{ email: string; role: Role }>;
};

it('upgrades populated Phase 4, replays the 200 pinned questions, and guards role assignment', async () => {
  const url = new URL(process.env.DATABASE_URL ?? '');
  expect(url.hostname).toBe('localhost');
  expect(url.port).toBe('5432');
  expect(url.pathname).toMatch(/^\/todo_app_coin_test_\d+$/);
  const [db] = await prisma.$queryRaw<{ name: string; address: string; port: number; schema: string }[]>
    `SELECT current_database() AS name, inet_server_addr()::text AS address, inet_server_port() AS port, current_schema() AS schema`;
  expect(db).toMatchObject({ name: url.pathname.slice(1), port: 5432, schema: 'public' });
  expect(['::1/128', '127.0.0.1/32']).toContain(db.address);
  const schema = `teacher_${randomUUID().replace(/-/g, '')}`;
  url.searchParams.set('schema', schema);
  const temp = mkdtempSync(join(tmpdir(), 'teacher-prisma-'));
  const source = resolve(__dirname, '../../prisma');
  const migration = '20261129000000_teacher_question_authoring';
  const isolated = new PrismaClient({ datasources: { db: { url: url.toString() } } });
  const migrate = () => execFileSync(process.execPath, [
    require.resolve('prisma'), 'migrate', 'deploy', '--schema', join(temp, 'schema.prisma'),
  ], { env: { ...process.env, DATABASE_URL: url.toString() }, stdio: 'pipe', timeout: 25000 });
  const roleScript = resolve(__dirname, '../../../scripts/admin/set-role.cjs');
  const roleCli = (args: string[], databaseUrl: string) => spawnSync(process.execPath,
    [roleScript, ...args],
    { env: { ...process.env, DATABASE_URL: databaseUrl }, encoding: 'utf8' });

  try {
    cpSync(join(source, 'schema.prisma'), join(temp, 'schema.prisma'));
    cpSync(join(source, 'migrations'), join(temp, 'migrations'), {
      recursive: true, filter: file => !file.endsWith(migration),
    });
    migrate();

    const user = await isolated.user.create({ data: { email: 'role-cli@test.local' } });
    const tense = await isolated.tense.create({ data: { code: 'UPGRADE_TEST', name: 'Upgrade test', order: 2 } });
    const level = await isolated.level.create({ data: { tenseId: tense.id, order: 1, passScore: 70, coinReward: 50 } });
    await isolated.$executeRaw`
      INSERT INTO questions (id, level_id, type, prompt, payload, correct_answer, "order", code, published, reviewed_at, updated_at)
      VALUES ('legacy-live', ${level.id}, 'MULTIPLE_CHOICE', 'Original', '{"options":["a","b","c","d"]}'::jsonb, '1'::jsonb, 1, 'LEGACY-1', true, now(), now()),
             ('legacy-draft', ${level.id}, 'MULTIPLE_CHOICE', 'Draft', '{"options":["a","b","c","d"]}'::jsonb, '1'::jsonb, 2, 'LEGACY-2', false, null, now())
    `;
    const countLegacy = async () => (await isolated.$queryRaw<{ count: number }[]>`
      SELECT COUNT(*)::int AS count FROM questions WHERE published
    `)[0].count;
    const countBefore = await countLegacy();
    expect(countBefore).toBe(1);
    cpSync(join(source, 'migrations', migration), join(temp, 'migrations', migration), { recursive: true });
    migrate();
    migrate();
    expect(await countLegacy()).toBe(countBefore);
    expect(await isolated.question.findMany({ where: { levelId: level.id, ...publishedQuestionWhere } }))
      .toEqual([expect.objectContaining({ id: 'legacy-live', status: null, correctAnswer: 1 })]);
    expect(await isolated.question.findUniqueOrThrow({ where: { id: 'legacy-draft' } }))
      .toMatchObject({ status: null, published: false });

    expect(await setRole(isolated, [' ROLE-CLI@test.local ', 'TEACHER'])).toEqual({ email: user.email, role: 'TEACHER' });
    await expect(setRole(isolated, [user.email, 'OWNER'])).rejects.toThrow();
    await expect(setRole(isolated, ['missing@test.local', 'ADMIN'])).rejects.toMatchObject({ code: 'P2025' });
    const result = roleCli([user.email, 'ADMIN'], url.toString());
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ email: user.email, role: 'ADMIN' });
    expect(roleCli([user.email, 'ADMIN'], '').stderr).toContain('Check the explicit database configuration');
    expect(roleCli([user.email, 'OWNER'], url.toString()).stderr).toContain('Usage:');
    expect(roleCli(['missing@test.local', 'ADMIN'], url.toString()).stderr).toContain('User not found.');
    const imported = spawnSync(process.execPath, ['-e', 'require(process.argv[1])', roleScript],
      { env: { ...process.env, DATABASE_URL: '' }, encoding: 'utf8' });
    expect(imported).toMatchObject({ status: 0, stdout: '', stderr: '' });

    const approved = banks(); // Loads the original files and verifies the unchanged pinned SHA-256.
    expect(approved.flatMap(bank => bank.questions)).toHaveLength(200);
    await publish(isolated, approved);
    const pinnedRows = () => isolated.question.findMany({
      where: { level: { tense: { code: 'PRESENT_SIMPLE' } }, status: null },
      orderBy: [{ levelId: 'asc' }, { code: 'asc' }],
    });
    const pinned = await pinnedRows();
    expect(pinned).toHaveLength(200);
    expect(pinned.map(q => q.code).sort()).toEqual(approved.flatMap(bank => bank.questions.map(q => q.code)).sort());
    const teacher = await isolated.user.create({ data: { email: 'publisher-teacher@test.local', role: 'TEACHER' } });
    const samples = new Map(pinned.map(row => [row.levelId, row]));
    const authored: Question[] = [];
    for (const row of samples.values()) {
      authored.push(await isolated.question.create({ data: {
        levelId: row.levelId, type: row.type, difficulty: row.difficulty, prompt: row.prompt,
        payload: row.payload as Prisma.InputJsonValue, correctAnswer: row.correctAnswer as Prisma.InputJsonValue,
        code: `TA-${row.levelId}`, order: 300, status: 'PUBLISHED', published: true,
        reviewedAt: new Date(), createdById: teacher.id, reviewedById: user.id,
      } }));
    }
    await publish(isolated, banks());
    expect(await pinnedRows()).toEqual(pinned);
    const preserved = await isolated.question.findMany({ where: { createdById: teacher.id }, orderBy: { id: 'asc' } });
    expect(preserved).toEqual(authored.sort((a, b) => a.id.localeCompare(b.id)));
  } finally {
    await isolated.$disconnect();
    rmSync(temp, { recursive: true, force: true });
    // The schema name is generated inside the verified loopback test database.
    await prisma.$executeRaw`DROP SCHEMA IF EXISTS ${Prisma.raw('"' + schema + '"')} CASCADE`;
    await prisma.$disconnect();
  }
}, 55000);
