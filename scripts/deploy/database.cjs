// Neon-only production bootstrap. Does not load .env or export local database data.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert/strict');
const { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '../..');
const back = path.join(root, 'fullstack-todo-app-jwt-authentication');
require(path.join(back, 'node_modules/ts-node')).register({ project: path.join(back, 'tsconfig.json'), transpileOnly: true });
const { PrismaClient } = require(path.join(back, 'node_modules/@prisma/client'));
const { publishedQuestionWhere } = require(path.join(back, 'src/services/questionBankPolicy'));
const { reviewedBankReady } = require(path.join(back, 'src/services/levelAttemptService'));
const { bossSeedQuestions } = require(path.join(back, 'prisma/bossSeed'));
const approvedMigrations = [
  '20260805000000_init',
  '20260809000000_google_oauth_addition',
  '20260811034700_add_role_field',
  '20260824044436_add_quiz_models',
  '20260829172819_add_level_name',
  '20260830081702_add_is_boss_to_level',
  '20260930000000_boss_foundation',
  '20261010000000_level_attempt_engine',
  '20261011000000_coin_economy_v1',
  '20261125000000_outcomes_dashboard',
  '20261126000000_dashboard_streak_state',
  '20261129000000_teacher_question_authoring',
  '20261130000000_shop_redemptions',
];
const hashes = [
  '6f9c8ee242156ec2627fbfc5d76e0ba92a4a6f748c732406a8d5741e413f350d',
  'a8fa6abbd776f56bba478fe21815370ea8b3349b62511500e6a6ec1cc4bdb75c',
  '1b84fc6675c69d934a8c2d7a20bcae8cc848b6dc80ec0526b3cc9ecd05dd96b6',
  'bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7',
  '54c39bcf705538e5df00dcf37807c1d032a973a14099fe9ff8aef6d80368c14b',
];
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const canonical = value => JSON.stringify(value, (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
const names = ['Trắc Nghiệm', 'Điền Từ', 'Nối Câu', 'Điền Đoạn Văn', 'Đúng / Sai / Không Đề Cập'];
function banks() {
  return hashes.map((hash, i) => {
    const file = path.join(root, `docs/curriculum/present-simple-level${i + 1}-${i ? 'draft' : 'review'}.json`);
    const bytes = fs.readFileSync(file);
    assert.equal(sha(bytes), hash, `Approved Level ${i + 1} bytes changed`);
    const bank = JSON.parse(bytes);
    assert.equal(bank.questions.length, 40);
    assert.equal(new Set(bank.questions.map(q => q.code)).size, 40);
    assert(reviewedBankReady(bank.questions.map(q => ({ ...q, id: q.code, published: true, reviewedAt: new Date() })), i + 1));
    return bank;
  });
}
function target() {
  const raw = process.env.DEPLOY_DATABASE_URL;
  assert(raw, 'DEPLOY_DATABASE_URL must explicitly select the online direct connection');
  const url = new URL(raw);
  assert.equal(url.protocol, 'postgresql:');
  assert(url.hostname.endsWith('.neon.tech') && !url.hostname.includes('-pooler.'), 'Direct Neon connection required');
  assert.equal(url.hostname, process.env.DEPLOY_DATABASE_HOST, 'Target host must match the verified Neon project');
  assert.equal(url.searchParams.get('sslmode'), 'require', 'TLS required');
  assert.equal(url.pathname, '/neondb', 'Use the dedicated project neondb, never the local database');
  return raw;
}
function runPrisma(args, url) {
  const result = spawnSync(process.execPath, [path.join(back, 'node_modules/prisma/build/index.js'), ...args], {
    cwd: back, encoding: 'utf8', env: { ...process.env, DATABASE_URL: url }, windowsHide: true,
  });
  // CLI logs never receive a connection string; only a success/failure code is printed.
  if (result.status !== 0) throw new Error(`Prisma ${args.slice(0, 2).join(' ')} failed (exit ${result.status}); credentials and raw diagnostics suppressed`);
}
async function migrationHistory(db) {
  const tables = await db.$queryRaw`SELECT tablename FROM pg_tables WHERE schemaname='public'`;
  if (!tables.some(t => t.tablename === '_prisma_migrations')) {
    assert.equal(tables.length, 0, 'Existing schema without migration history; refusing to apply');
    return;
  }
  const rows = await db.$queryRaw`SELECT migration_name, checksum, finished_at, rolled_back_at FROM _prisma_migrations ORDER BY migration_name`;
  for (const row of rows) {
    assert(row.finished_at && !row.rolled_back_at, 'Incomplete migration requires inspection');
    const file = path.join(back, 'prisma/migrations', row.migration_name, 'migration.sql');
    assert(fs.existsSync(file), 'Unknown online migration');
    const bytes = fs.readFileSync(file);
    // A fresh online project uses current repository bytes; do not rewrite SQL/history.
    assert.equal(sha(bytes), row.checksum, 'Online migration checksum differs; inspect before proceeding');
  }
}
async function publish(db, approved) {
  await db.$transaction(async tx => {
    const tense = await tx.tense.upsert({ where: { code: 'PRESENT_SIMPLE' }, create: { code: 'PRESENT_SIMPLE', name: 'Present Simple', order: 1 }, update: {} });
    const levels = [];
    for (let i = 0; i < approved.length; i++) {
      const order = i + 1;
      const level = await tx.level.upsert({ where: { tenseId_order: { tenseId: tense.id, order } },
        create: { tenseId: tense.id, order, name: names[i], passScore: 70, coinReward: 50, isBoss: false }, update: {} });
      assert.equal(level.passScore, 70); assert.equal(level.isBoss, false);
      levels.push(level);
      const existing = await tx.question.findMany({ where: { levelId: level.id, status: null } });
      const codes = new Set(approved[i].questions.map(q => q.code));
      assert(!existing.some(q => q.published && !codes.has(q.code)), 'Unexpected published content');
      for (const [index, q] of approved[i].questions.entries()) {
        const payload = i === 0 ? { options: q.payload.options, explanation: q.explanation } : q.payload;
        const content = { type: q.type, prompt: q.prompt, payload, correctAnswer: q.correctAnswer, difficulty: q.difficulty };
        const current = existing.find(row => row.code === q.code);
        if (current) {
          assert.equal(canonical(Object.fromEntries(Object.keys(content).map(k => [k, current[k]]))), canonical(content), `Conflicting online content: ${q.code}`);
          assert(current.published && current.reviewedAt, 'Existing unpublished content needs separate review');
        } else {
          await tx.question.create({ data: { ...content, levelId: level.id, code: q.code, order: index + 1, published: true, reviewedAt: new Date() } });
        }
      }
      const pool = await tx.question.findMany({ where: { levelId: level.id, ...publishedQuestionWhere, status: null } });
      assert.equal(pool.length, 40); assert(reviewedBankReady(pool, order));
    }
    const boss = await tx.bossCheckpoint.upsert({ where: { tenseId_groupIndex: { tenseId: tense.id, groupIndex: 1 } },
      create: { tenseId: tense.id, groupIndex: 1, sourceStart: 1, sourceEnd: 5, name: 'Người Gác Ngữ Pháp', published: true, passThreshold: 7 }, update: {} });
    assert.equal(boss.sourceStart, 1); assert.equal(boss.sourceEnd, 5); assert.equal(boss.passThreshold, 7); assert(boss.published);
    const existingBoss = await tx.bossQuestion.findMany({ where: { bossId: boss.id } });
    assert(!existingBoss.some(q => q.published && !bossSeedQuestions.some(source => source.code === q.code)), 'Unexpected Boss bank');
    for (const q of bossSeedQuestions) {
      const content = { sourceLevelId: levels[q.order - 1].id, type: q.type, prompt: q.prompt, payload: q.payload, correctAnswer: q.correctAnswer, explanation: q.explanation, published: true };
      const current = existingBoss.find(row => row.code === q.code);
      if (current) assert.equal(canonical(Object.fromEntries(Object.keys(content).map(k => [k, current[k]]))), canonical(content), 'Conflicting Boss content');
      else await tx.bossQuestion.create({ data: { ...content, bossId: boss.id, code: q.code } });
    }
    assert.equal(await tx.bossQuestion.count({ where: { bossId: boss.id, published: true } }), 20);
  }, { timeout: 60000, isolationLevel: 'Serializable' });
}
function verifySourceMigrations(directory) {
  const entries = [...fs.readdirSync(directory)].filter(name => name !== 'migration_lock.toml').sort();
  assert.deepEqual(entries, approvedMigrations, 'Unexpected or missing source migration');
  for (const name of entries) {
    const file = path.join(directory, name, 'migration.sql');
    assert(fs.statSync(file, { throwIfNoEntry: false })?.isFile(), `Missing migration.sql for ${name}`);
  }
}
async function main() {
  const approved = banks();
  verifySourceMigrations(path.join(back, 'prisma/migrations'));
  console.log(`Approved source preflight: 200 Level questions, 20 existing Boss checkpoint questions, ${approvedMigrations.length} migrations`);
  const mode = process.argv[2] || 'preflight';
  if (mode === 'preflight') return;
  assert(['inspect', 'migrate', 'publish'].includes(mode));
  const url = target();
  const db = new PrismaClient({ datasources: { db: { url } } });
  try {
    await migrationHistory(db);
    if (mode === 'migrate') {
      runPrisma(['migrate', 'deploy'], url);
      await migrationHistory(db);
      runPrisma(['migrate', 'diff', '--from-schema-datasource', 'prisma/schema.prisma', '--to-schema-datamodel', 'prisma/schema.prisma', '--exit-code'], url);
      console.log('Production migrations and schema verified');
    }
    if (mode === 'publish') {
      runPrisma(['migrate', 'diff', '--from-schema-datasource', 'prisma/schema.prisma', '--to-schema-datamodel', 'prisma/schema.prisma', '--exit-code'], url);
      await publish(db, approved);
      console.log('Published: 5 x 40 approved questions, 1 Boss x 20 checkpoint questions; no user data imported');
    }
    console.log(`Neon ${mode} complete`);
  } finally { await db.$disconnect(); }
}
module.exports = { verifySourceMigrations, banks, publish };
if (require.main === module) {
  main().catch(error => { console.error(error instanceof assert.AssertionError ? 'Safety check failed: ' + error.message.split('\n')[0] : error.message.replace(/postgres(?:ql)?:\/\/\S+/g, '[REDACTED]')); process.exitCode = 1; });
}
