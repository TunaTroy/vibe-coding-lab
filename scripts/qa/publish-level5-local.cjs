// Level 5 adapter for the Level 2/3 publication protocol. No seed, migration,
// application-rule changes, or writes to any other database.
const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const crypto = require('crypto'), { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '../..'), back = path.join(root, 'fullstack-todo-app-jwt-authentication');
require(path.join(back, 'node_modules/dotenv')).config({ path: path.join(back, '.env') });
require(path.join(back, 'node_modules/ts-node')).register({ project: path.join(back, 'tsconfig.json'), transpileOnly: true });
const { PrismaClient } = require(path.join(back, 'node_modules/@prisma/client'));
const { captureDatabaseState, canonical, digest, publicTables } = require(path.join(back, 'src/curriculum/presentSimpleLevel2Publication'));
const { assertLocalPublicationUrl, assertLocalDatabaseIdentity } = require(path.join(back, 'src/curriculum/localPublicationSafety'));
const { verifyMigrationBytes } = require(path.join(back, 'src/curriculum/migrationIntegrity'));
const { isPublishedQuestion } = require(path.join(back, 'src/services/questionBankPolicy'));
const { reviewedBankReady, LEVEL_QUOTAS, snapshotQuestion, sampleLevelQuestions } = require(path.join(back, 'src/services/levelAttemptService'));
const { isLevelAnswerCorrect } = require(path.join(back, 'src/services/fillBlankGrading'));
const { conquestAmount } = require(path.join(back, 'src/services/coinRewardService'));
const out = path.join(root, '.local-backups/level5-publication-20261017');
const source = path.join(root, 'docs/curriculum/present-simple-level5-draft.json');
const sha = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const read = name => JSON.parse(fs.readFileSync(path.join(out, name), 'utf8'));
const save = (name, value) => fs.writeFileSync(path.join(out, name), JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
const same = (a, b, message) => assert.equal(canonical(a), canonical(b), message);
const quote = s => '"' + s.replace(/"/g, '""') + '"';
const content = q => Object.fromEntries(['type', 'prompt', 'payload', 'correctAnswer', 'difficulty'].map(k => [k, q[k]]));
const counts = rows => Object.fromEntries(['EASY', 'MEDIUM', 'HARD'].map(d => [d, rows.filter(q => q.difficulty === d).length]));
const url = assertLocalPublicationUrl(process.env.DATABASE_URL || '');
const db = new PrismaClient();
const bank = JSON.parse(fs.readFileSync(source, 'utf8'));
function validate() {
  assert.equal(sha(source), '54c39bcf705538e5df00dcf37807c1d032a973a14099fe9ff8aef6d80368c14b');
  const { loadLevel5Draft } = require(path.join(back, 'src/curriculum/presentSimpleLevel5Draft'));
  same(loadLevel5Draft(), bank);
  const editorial = JSON.parse(fs.readFileSync(path.join(root, 'test-results/level5-editorial-revision/20261017/revision-summary.json')));
  assert.equal(editorial.afterSha256, sha(source)); assert.equal(editorial.changedCodes.length, 25); assert.equal(editorial.changedPassages, 21);
  const handoff = JSON.parse(fs.readFileSync(path.join(root, 'test-results/level5-editorial-revision/20261017/handoff-files.json')));
  for (const file of ['docs/curriculum/present-simple-level5-draft.json', 'docs/curriculum/present-simple-level5-review.md', 'docs/curriculum/present-simple-level5-editorial-changes.md']) {
    assert.equal(sha(path.join(root, file)), handoff.files.find(f => f.path === file).sha256, 'Approved editorial file changed: ' + file);
  }
  const review = fs.readFileSync(path.join(root, 'docs/curriculum/present-simple-level5-review.md'), 'utf8');
  const changes = fs.readFileSync(path.join(root, 'docs/curriculum/present-simple-level5-editorial-changes.md'), 'utf8');
  assert.equal((review.match(/^## PS-L5-/gm) || []).length, 40);
  for (const q of bank.questions) {
    const block = review.split('## ' + q.code + ' ')[1].split('\n## ')[0];
    for (const value of [q.prompt, q.payload.passage, q.payload.statement, q.correctAnswer, q.payload.explanation, q.payload.metadata.evidence]) assert(block.includes(value), 'Review mismatch: ' + q.code);
    if (editorial.changedCodes.includes(q.code)) {
      const delta = changes.split('### ' + q.code + '\n')[1].split('\n### ')[0];
      for (const value of [q.payload.passage, q.payload.statement, q.correctAnswer, q.payload.explanation]) assert(delta.includes(value), 'Change-table mismatch: ' + q.code);
    }
  }
  assert.equal(bank.questions.length, 40); assert.equal(new Set(bank.questions.map(q => q.code)).size, 40);
  same(counts(bank.questions), { EASY: 4, MEDIUM: 12, HARD: 24 });
  same(Object.fromEntries(['TRUE', 'FALSE', 'NOT_GIVEN'].map(key => [key, bank.questions.filter(q => q.correctAnswer === key).length])), { TRUE: 14, FALSE: 13, NOT_GIVEN: 13 });
  same(bank.attemptQuota, LEVEL_QUOTAS[5]); same(LEVEL_QUOTAS[5], { EASY: 1, MEDIUM: 3, HARD: 6 });
  assert.equal(conquestAmount('PRESENT_SIMPLE', 'LEVEL', 5), 40);
  for (const q of bank.questions) {
    const snapshot = snapshotQuestion(q);
    same(snapshot.correctAnswer, q.correctAnswer);
    same(snapshot.payload, { passage: q.payload.passage, statement: q.payload.statement, explanation: q.payload.explanation });
    for (const key of ['TRUE', 'FALSE', 'NOT_GIVEN']) assert.equal(isLevelAnswerCorrect({ ...q, submittedAnswer: key }), key === q.correctAnswer);
  }
  assert(reviewedBankReady(bank.questions.map(q => ({ ...q, id: q.code, published: true, reviewedAt: new Date() })), 5));
}
async function identity(client = db) {
  const [actual] = await client.$queryRawUnsafe('SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address, inet_server_port() AS port, (SELECT oid::text FROM pg_database WHERE datname=current_database()) AS oid');
  assertLocalDatabaseIdentity(actual); same(actual, read('identity.json').identity, 'Verified target identity changed');
  return actual;
}
async function inspect(client, levelId) {
  const level = await client.level.findUniqueOrThrow({ where: { id: levelId }, include: { tense: true } });
  assert.equal(level.order, 5); assert.equal(level.isBoss, false); assert.equal(level.tense.code, 'PRESENT_SIMPLE');
  const existing = await client.question.findMany({ where: { levelId }, orderBy: { id: 'asc' } });
  const codes = bank.questions.map(q => q.code);
  const coded = await client.question.findMany({ where: { code: { in: codes }, status: null } });
  assert.equal(new Set(coded.map(q => q.code)).size, coded.length, 'Duplicate stable code');
  for (const row of coded) {
    assert.equal(row.levelId, levelId, 'Foreign stable code');
    same(content(row), content(bank.questions.find(q => q.code === row.code)), 'Conflicting content: ' + row.code);
  }
  return { levelId, bankHash: digest(bank), existing,
    inserts: codes.filter(code => !coded.some(q => q.code === code)),
    updates: coded.filter(q => !q.published || !q.reviewedAt).map(q => q.id).sort(),
    unpublishes: existing.filter(q => q.status === null && q.published && !codes.includes(q.code)).map(q => q.id).sort() };
}
async function snapshot() {
  return db.$transaction(async tx => {
    await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY'); await identity(tx);
    const plan = await inspect(tx, read('identity.json').level.id);
    return { plan, state: await captureDatabaseState(tx) };
  }, { isolationLevel: 'RepeatableRead', timeout: 30000 });
}
function verifyDelta(before, after, plan) {
  same(Object.keys(after.tables), Object.keys(before.tables));
  for (const table of Object.keys(before.tables).filter(t => t !== 'questions')) same(after.tables[table], before.tables[table], 'Protected table: ' + table);
  same(after.balances, before.balances, 'Coin balances');
  for (const old of before.questions) {
    const current = after.questions.find(q => q.id === old.id); assert(current, 'Deleted historical question');
    if (plan.updates.includes(old.id) || plan.unpublishes.includes(old.id)) {
      const { published, reviewedAt, updatedAt, ...rest } = current;
      const { published: op, reviewedAt: or, updatedAt: ou, ...oldRest } = old;
      same(rest, oldRest); assert.equal(published, plan.updates.includes(old.id));
      if (published) assert(reviewedAt); if (!published || or) same(reviewedAt, or);
    } else same(current, old, 'Historical question changed: ' + old.id);
  }
  same(after.questions.filter(q => !before.questions.some(o => o.id === q.id)).map(q => q.code).sort(), [...plan.inserts].sort());
  const pool = after.questions.filter(q => q.levelId === plan.levelId && q.status === null && isPublishedQuestion(q));
  assert.equal(pool.length, 40); assert(reviewedBankReady(pool, 5)); same(counts(pool), { EASY: 4, MEDIUM: 12, HARD: 24 });
  for (const q of pool) same(content(q), content(bank.questions.find(b => b.code === q.code)), 'Published content');
}
const pg = (exe, args) => {
  const result = spawnSync('C:/Program Files/PostgreSQL/18/bin/' + exe + '.exe', args, {
    env: { ...process.env, PGPASSWORD: decodeURIComponent(url.password) }, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024,
  });
  assert.equal(result.status, 0, exe + ' failed: ' + result.stderr); return result.stdout;
};
async function main() {
  validate();
  const action = process.argv[2];
  if (action === 'validate') { console.log('PASS approved source/review/change-table hashes; 40 records / 4-12-24 / 14-13-13; 25 revised codes, 21 rewritten passages; enum snapshots/grading; quota 1/3/6; +40. No database reads/writes.'); return; }
  await identity();
  if (action === 'check') {
    const migrationDir = path.join(back, 'prisma/migrations');
    const migrations = await db.$queryRawUnsafe('SELECT migration_name, checksum, finished_at, rolled_back_at FROM _prisma_migrations ORDER BY migration_name');
    same(migrations.map(m => m.migration_name), fs.readdirSync(migrationDir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort());
    const migrationEvidence = migrations.map(m => {
      assert(m.finished_at && !m.rolled_back_at);
      return { name: m.migration_name, ...verifyMigrationBytes(fs.readFileSync(path.join(migrationDir, m.migration_name, 'migration.sql')), m.checksum, () => {
        const r = spawnSync('git', ['show', 'HEAD:fullstack-todo-app-jwt-authentication/prisma/migrations/' + m.migration_name + '/migration.sql'], { cwd: root, windowsHide: true });
        return r.status === 0 ? r.stdout : null;
      }) };
    });
    const current = await snapshot();
    save('plan.json', { createdAt: new Date().toISOString(), identity: await identity(), sourceSha256: sha(source), migrationEvidence, ...current });
    console.log(JSON.stringify({ action, inserts: current.plan.inserts.length, updates: current.plan.updates.length, unpublishes: current.plan.unpublishes.length, before: current.state.tables, backupDirectory: out })); return;
  }
  const manifest = read('plan.json'); same(manifest.identity, await identity()); same(manifest.sourceSha256, sha(source));
  if (action === 'backup') {
    same(await snapshot(), { plan: manifest.plan, state: manifest.state }, 'Drift before backup');
    const dump = path.join(out, 'todo_app-before-level5.dump'); assert(!fs.existsSync(dump));
    const args = ['-h', url.hostname, '-p', url.port, '-U', decodeURIComponent(url.username), '-d', manifest.identity.database];
    pg('pg_dump', [...args, '-Fc', '-f', dump]);
    const toc = pg('pg_restore', ['-l', dump]); assert(toc.includes('TABLE DATA public questions'));
    fs.writeFileSync(path.join(out, 'archive-toc.txt'), toc, { flag: 'wx' });
    // Decode every archive entry without creating or writing another database.
    const sql = path.join(out, 'archive-decoded.sql'); pg('pg_restore', ['--file', sql, dump]);
    const decoded = fs.readFileSync(sql, 'utf8');
    for (const table of Object.keys(manifest.state.tables)) assert(decoded.includes('COPY public.' + (table === '_prisma_migrations' ? table : table)), 'Missing table in archive: ' + table);
    same(await snapshot(), { plan: manifest.plan, state: manifest.state }, 'Drift during backup');
    fs.writeFileSync(path.join(out, 'ROLLBACK.md'), '# Targeted Level 5 rollback\n\nRun from the repository root: `node scripts/qa/publish-level5-local.cjs rollback`.\n\nThe rollback pins the verified database OID, checks the published content against the result receipt, and runs atomically. It deletes only publication-created questions with no attempt/Boss references. Referenced new questions are unpublished and retained for history. Previous publication flags/timestamps are restored only on planned changed rows. All other tables and old questions must retain their pre-rollback hashes or the transaction aborts.\n\nFull disaster backup: `todo_app-before-level5.dump`; plan and result receipts contain the exact before/after question records. Archive listing and complete SQL decoding passed. No restore rehearsal was performed because other database writes are forbidden. Do not restore the full dump over a running game: it would undo later gameplay.\n', { flag: 'wx' });
    save('backup.json', { createdAt: new Date().toISOString(), identity: manifest.identity, dump, dumpSha256: sha(dump), decodedSha256: sha(sql), planSha256: sha(path.join(out, 'plan.json')), stateHash: digest(manifest.state), archiveEntries: toc.split('\n').filter(l => /^\d/.test(l)).length, restoreRehearsal: false });
    console.log('PASS full backup; archive list and complete decode; baseline unchanged; targeted rollback prepared.'); return;
  }
  if (action === 'apply') {
    const backup = read('backup.json'); same(backup.identity, manifest.identity); same(backup.dumpSha256, sha(backup.dump)); same(backup.planSha256, sha(path.join(out, 'plan.json'))); same(backup.stateHash, digest(manifest.state));
    const current = await snapshot();
    if (canonical(current.state) !== canonical(manifest.state)) {
      verifyDelta(manifest.state, current.state, manifest.plan);
      assert.equal(current.plan.inserts.length + current.plan.updates.length + current.plan.unpublishes.length, 0);
      // A verified read-only repeat does not depend on ephemeral TCP pool ports.
      console.log('ALREADY_APPLIED: exact delta verified; zero writes.'); return;
    }
    const processEvidence = JSON.parse(fs.readFileSync(path.join(out, 'process-identity.json'), 'utf8').replace(/^\uFEFF/, ''));
    assert(Date.now() - Date.parse(processEvidence.capturedAt) < 300000, 'Process receipt must be less than five minutes old');
    const backendPid = processEvidence.listeners.find(l => l.LocalPort === 4000).OwningProcess;
    assert(processEvidence.backendSockets.length > 0, 'No backend database sockets');
    const connections = await db.$queryRawUnsafe("SELECT datname, client_port FROM pg_stat_activity WHERE client_addr IN ('::1'::inet, '127.0.0.1'::inet)");
    for (const socket of processEvidence.backendSockets) {
      assert.equal(socket.OwningProcess, backendPid); assert.equal(socket.RemotePort, manifest.identity.port);
      assert(connections.some(c => c.client_port === socket.LocalPort && c.datname === manifest.identity.database), 'Backend socket does not match verified database');
    }
    const age = Date.now() - Date.parse(backup.createdAt); assert(age >= 0 && age < 3600000, 'Backup must be less than one hour old');
    const result = await db.$transaction(async tx => {
      await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '5s'");
      await tx.$executeRawUnsafe('LOCK TABLE ' + (await publicTables(tx)).map(t => 'public.' + quote(t)).join(', ') + ' IN SHARE ROW EXCLUSIVE MODE');
      await identity(tx); same(await captureDatabaseState(tx), manifest.state, 'Database drift'); same(await inspect(tx, manifest.plan.levelId), manifest.plan, 'Plan drift');
      let order = Math.max(10, ...manifest.plan.existing.map(q => q.order)); const reviewedAt = new Date();
      for (const code of manifest.plan.inserts) { const q = bank.questions.find(q => q.code === code); await tx.question.create({ data: { ...content(q), code, levelId: manifest.plan.levelId, order: ++order, published: true, reviewedAt } }); }
      for (const id of manifest.plan.updates) await tx.question.update({ where: { id }, data: { published: true, reviewedAt: manifest.plan.existing.find(q => q.id === id).reviewedAt || reviewedAt } });
      for (const id of manifest.plan.unpublishes) await tx.question.update({ where: { id }, data: { published: false } });
      const after = await captureDatabaseState(tx); verifyDelta(manifest.state, after, manifest.plan); return { publishedAt: new Date().toISOString(), after };
    }, { timeout: 30000, maxWait: 10000 });
    save('result.json', { sourceSha256: sha(source), authorization: 'User approved the 2026-10-17 editorial revision and local publication in this conversation', ...result }); console.log('PUBLISHED 40: EASY 4 / MEDIUM 12 / HARD 24; all protected records unchanged.'); return;
  }
  if (action === 'verify') {
    const current = await snapshot(); verifyDelta(manifest.state, current.state, manifest.plan);
    assert.equal(current.plan.inserts.length + current.plan.updates.length + current.plan.unpublishes.length, 0);
    save('verified-' + Date.now() + '.json', { verifiedAt: new Date().toISOString(), state: current.state, pendingChanges: 0 });
    console.log('PASS exact publication delta, 40 approved questions, zero repeat writes, all other tables and historical questions unchanged.'); return;
  }
  if (action === 'rollback') {
    const result = read('result.json');
    const receipt = await db.$transaction(async tx => {
      await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '5s'");
      await tx.$executeRawUnsafe('LOCK TABLE ' + (await publicTables(tx)).map(t => 'public.' + quote(t)).join(', ') + ' IN SHARE ROW EXCLUSIVE MODE');
      await identity(tx); const before = await captureDatabaseState(tx);
      const newRows = result.after.questions.filter(q => !manifest.state.questions.some(old => old.id === q.id));
      const deleted = [], retained = [];
      for (const q of newRows) {
        same(before.questions.find(row => row.id === q.id), q, 'Publication row changed; manual review required');
        // BossQuestion owns an independent content snapshot; only normal
        // attempt questions reference Question.id in this schema.
        const refs = await tx.levelAttemptQuestion.count({ where: { questionId: q.id } });
        if (refs) { await tx.question.update({ where: { id: q.id }, data: { published: false } }); retained.push(q.id); }
        else { await tx.question.delete({ where: { id: q.id } }); deleted.push(q.id); }
      }
      for (const id of [...manifest.plan.updates, ...manifest.plan.unpublishes]) {
        same(before.questions.find(q => q.id === id), result.after.questions.find(q => q.id === id), 'Changed historical row');
        const old = manifest.state.questions.find(q => q.id === id);
        await tx.question.update({ where: { id }, data: { published: old.published, reviewedAt: old.reviewedAt, updatedAt: old.updatedAt } });
      }
      const after = await captureDatabaseState(tx);
      for (const table of Object.keys(before.tables).filter(t => t !== 'questions')) same(before.tables[table], after.tables[table], 'Rollback touched protected table');
      for (const old of manifest.state.questions) same(after.questions.find(q => q.id === old.id), before.questions.find(q => q.id === old.id) && ([...manifest.plan.updates, ...manifest.plan.unpublishes].includes(old.id) ? old : before.questions.find(q => q.id === old.id)));
      return { rolledBackAt: new Date().toISOString(), deleted, retained, after };
    }, { timeout: 30000, maxWait: 10000 });
    save('rollback-' + Date.now() + '.json', receipt); console.log(JSON.stringify({ deleted: receipt.deleted.length, retainedUnpublishedForHistory: receipt.retained.length })); return;
  }
  throw Error('Use validate|check|backup|apply|verify|rollback');
}
if (require.main === module) main().catch(e => { console.error(e.message.replace(/postgres(?:ql)?:\/\/\S+/gi, '[REDACTED DATABASE URL]')); process.exitCode = 1; }).finally(() => db.$disconnect());
module.exports = { inspect, verifyDelta, validate, db };
