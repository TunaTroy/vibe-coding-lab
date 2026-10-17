// Only fresh, receipt-bound local clones may receive fixtures/tests. Source is read-only.
const fs = require('fs'), path = require('path'), assert = require('assert/strict'), crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const root = path.resolve(__dirname, '../..'), back = path.join(root, 'fullstack-todo-app-jwt-authentication');
require(path.join(back, 'node_modules/dotenv')).config({ path: path.join(back, '.env') });
const { PrismaClient } = require(path.join(back, 'node_modules/@prisma/client'));
const source = new URL(process.env.DATABASE_URL), privateDir = path.join(root, '.local-backups');
assert.equal(source.hostname, 'localhost'); assert.equal(source.port, '5432'); assert.equal(source.pathname, '/todo_app'); assert.equal(source.searchParams.get('schema') || 'public', 'public');
const stateFile = path.join(privateDir, 'level5-state.json'), out = path.join(root, 'test-results/level5-implementation/20261017');
fs.mkdirSync(out, { recursive: true });
const save = (name, data) => fs.writeFileSync(path.join(out, name), JSON.stringify(data, null, 2));
const saveState = s => fs.writeFileSync(stateFile, JSON.stringify(s, null, 2));
const base = ['-h', source.hostname, '-p', source.port, '-U', decodeURIComponent(source.username)];
function pg(exe, args) { const r = spawnSync('C:/Program Files/PostgreSQL/18/bin/' + exe + '.exe', args, { env: { ...process.env, PGPASSWORD: decodeURIComponent(source.password) }, encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024 }); assert.equal(r.status, 0, exe + ': ' + r.stderr); return r.stdout; }
function client(database) { const url = new URL(source); url.pathname = '/' + database; return new PrismaClient({ datasources: { db: { url: url.href } } }); }
async function audit(db, expected) { return db.$transaction(async tx => {
  await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
  const [identity] = await tx.$queryRawUnsafe('SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address, inet_server_port() AS port, (SELECT oid::text FROM pg_database WHERE datname=current_database()) AS oid');
  assert.equal(identity.database, expected); assert.equal(identity.schema, 'public'); assert.equal(identity.port, 5432); assert(['::1/128', '127.0.0.1/32'].includes(identity.address));
  const tables = await tx.$queryRawUnsafe("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename"), hashes = {}, keys = {};
  for (const { tablename: t } of tables) {
    const table = 'public."' + t.replace(/"/g, '""') + '"';
    [hashes[t]] = await tx.$queryRawUnsafe(`SELECT count(*)::int AS count, md5(COALESCE(string_agg(to_jsonb(t)::text, E'\\n' ORDER BY to_jsonb(t)::text COLLATE "C"), '')) AS hash FROM ${table} t`);
    const pk = await tx.$queryRawUnsafe('SELECT a.attname AS name FROM pg_index i JOIN pg_attribute a ON a.attrelid=i.indrelid AND a.attnum=ANY(i.indkey) WHERE i.indrelid=$1::regclass AND i.indisprimary ORDER BY a.attnum', table);
    assert(pk.length);
    const expr = 'jsonb_build_array(' + pk.map(c => '"' + c.name.replace(/"/g, '""') + '"::text').join(',') + ')::text';
    keys[t] = { expr, values: (await tx.$queryRawUnsafe(`SELECT ${expr} AS key FROM ${table}`)).map(r => r.key) };
  }
  return { identity, hashes, keys };
}, { timeout: 30000, isolationLevel: 'RepeatableRead' }); }
async function main() {
  const action = process.argv[2];
  if (action === 'prepare') {
    assert(!fs.existsSync(stateFile), 'Existing Level 5 environment; refuse to replace');
    const db = client('todo_app');
    try {
      const before = await audit(db, 'todo_app');
      const stamp = new Date().toISOString().replace(/\D/g, ''), name = 'todo_app_coin_test_' + stamp;
      const backup = path.join(privateDir, 'todo_app_before_level5_' + stamp + '.dump');
      pg('pg_dump', [...base, '-d', 'todo_app', '-Fc', '-f', backup]); assert(pg('pg_restore', ['-l', backup]).includes('TABLE DATA public questions'));
      pg('createdb', [...base, name]); pg('pg_restore', [...base, '-d', name, '--exit-on-error', backup]);
      const clone = client(name);
      try {
        const restored = await audit(clone, name); assert.notEqual(restored.identity.oid, before.identity.oid); assert.deepEqual(restored.hashes, before.hashes);
        const state = { stamp, name, backup, out, before, restored, children: [] };
        saveState(state); save('database-preflight.json', { source: before.identity, sourceHashes: before.hashes, clone: restored.identity, restoredHashesMatch: true, createdFreshByThisRun: true, backup, backupSha256: crypto.createHash('sha256').update(fs.readFileSync(backup)).digest('hex') });
        console.log(JSON.stringify({ source: before.identity, clone: restored.identity, tables: tablesCount(restored), backup }));
      } finally { await clone.$disconnect(); }
    } finally { await db.$disconnect(); } return;
  }
  const state = JSON.parse(fs.readFileSync(stateFile)); assert(/^todo_app_coin_test_\d+$/.test(state.name));
  const db = client(state.name);
  try {
    const checked = await audit(db, state.name); assert.deepEqual(checked.identity, state.restored.identity);
    if (action === 'fixture') {
      const bank = JSON.parse(fs.readFileSync(path.join(root, 'docs/curriculum/present-simple-level5-draft.json')));
      assert.equal(bank.questions.length, 40); assert(bank.questions.every(q => q.published === false && q.reviewedAt === null));
      const level = await db.level.findFirstOrThrow({ where: { order: 5, tense: { code: 'PRESENT_SIMPLE' } } });
      assert.equal(await db.question.count({ where: { levelId: level.id, published: true } }), 0);
      assert.equal(await db.question.count({ where: { code: { in: bank.questions.map(q => q.code) } } }), 0);
      await db.question.createMany({ data: bank.questions.map((q, i) => ({ ...q, levelId: level.id, order: 101 + i, published: true, reviewedAt: new Date() })) });
      state.level5Id = level.id; state.tenseId = level.tenseId; saveState(state);
      save('fixture.json', { database: state.name, level5Id: level.id, count: 40, scope: 'Unapproved content is usable only as a QA fixture in the fresh verified clone.' });
      console.log('Loaded 40 draft fixtures into verified clone only.'); return;
    }
    if (action === 'tests') {
      if (!state.testName) {
        state.testName = 'todo_app_coin_test_' + new Date().toISOString().replace(/\D/g, '');
        pg('createdb', [...base, state.testName]); pg('pg_restore', [...base, '-d', state.testName, '--schema-only', '--exit-on-error', state.backup]);
        const test = client(state.testName); try { state.testIdentity = (await audit(test, state.testName)).identity; } finally { await test.$disconnect(); }
        saveState(state);
      }
      assert.notEqual(state.testName, state.name); assert.notEqual(state.testIdentity.oid, state.before.identity.oid);
      const test = client(state.testName); try { assert.deepEqual((await audit(test, state.testName)).identity, state.testIdentity); } finally { await test.$disconnect(); }
      const url = new URL(source); url.pathname = '/' + state.testName;
      const r = spawnSync(process.execPath, ['node_modules/jest/bin/jest.js', '--runInBand'], { cwd: back, env: { ...process.env, DATABASE_URL: url.href, NODE_ENV: 'test', ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK: 'false' }, encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024 });
      fs.writeFileSync(path.join(out, 'backend-tests.log'), r.stdout + r.stderr); save('backend-test-environment.json', { identity: state.testIdentity, freshSchemaOnlyRestore: true, exitCode: r.status }); console.log((r.stdout + r.stderr).slice(-5000)); assert.equal(r.status, 0); return;
    }
    if (action === 'serve') {
      for (const port of [4215, 4295]) await new Promise((resolve, reject) => { const s = require('net').createServer(); s.once('error', reject); s.listen(port, '127.0.0.1', () => s.close(resolve)); });
      state.children = [];
      const url = new URL(source); url.pathname = '/' + state.name;
      for (const [port, cwd, args, extra] of [[4215, back, ['dist/server.js'], { DATABASE_URL: url.href, PORT: '4215', NODE_ENV: 'development', ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK: 'true' }], [4295, path.join(root, 'frontend'), ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '4295', '--strictPort'], { VITE_API_URL: 'http://localhost:4215' }]]) {
        const log = fs.openSync(path.join(privateDir, 'level5-server-' + port + '.log'), 'a'); const child = spawn(process.execPath, args, { cwd, env: { ...process.env, ...extra }, stdio: ['ignore', log, log], detached: true, windowsHide: true }); child.unref(); state.children.push({ pid: child.pid, port });
      }
      saveState(state); save('servers.json', { database: state.name, children: state.children }); console.log(JSON.stringify(state.children)); return;
    }
    if (action === 'verify') {
      const original = client('todo_app'); try { const after = await audit(original, 'todo_app'); assert.deepEqual(after.hashes, state.before.hashes); save('database-postflight.json', { identity: after.identity, hashes: after.hashes, all16TablesUnchanged: true }); } finally { await original.$disconnect(); }
      const hashes = {};
      for (const [table, keys] of Object.entries(state.before.keys)) [hashes[table]] = await db.$queryRawUnsafe(`SELECT count(*)::int AS count, md5(COALESCE(string_agg(to_jsonb(t)::text, E'\\n' ORDER BY to_jsonb(t)::text COLLATE "C"), '')) AS hash FROM (SELECT * FROM public."${table.replace(/"/g, '""')}" WHERE ${keys.expr} = ANY($1::text[])) t`, keys.values);
      assert.deepEqual(hashes, state.before.hashes); save('clone-original-records-integrity.json', { allOriginalRowsUnchanged: true, hashes }); console.log('PASS source database and every original cloned record unchanged.'); return;
    }
    throw Error('Use prepare|fixture|tests|serve|verify');
  } finally { await db.$disconnect(); }
}
const tablesCount = s => Object.keys(s.hashes).length;
main().catch(e => { console.error(e.message); process.exitCode = 1; });
