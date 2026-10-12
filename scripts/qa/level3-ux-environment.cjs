// QA infrastructure only. Never writes to the source database.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const root = path.resolve(__dirname, '../..');
const backend = path.join(root, 'fullstack-todo-app-jwt-authentication');
require(path.join(backend, 'node_modules/dotenv')).config({ path: path.join(backend, '.env') });
const { PrismaClient } = require(path.join(backend, 'node_modules/@prisma/client'));
const source = new URL(process.env.DATABASE_URL);
if (source.hostname !== 'localhost' || source.port !== '5432' || source.pathname !== '/todo_app' || (source.searchParams.get('schema') || 'public') !== 'public') throw Error('Unexpected source');
const stateFile = path.join(root, '.local-backups/level3-ux-state.json');
const bin = 'C:/Program Files/PostgreSQL/18/bin';
const env = { ...process.env, PGPASSWORD: decodeURIComponent(source.password) };
const base = ['-h', 'localhost', '-p', '5432', '-U', decodeURIComponent(source.username)];
function pg(exe, args) {
  const r = spawnSync(path.join(bin, exe + '.exe'), args, { env, encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024 });
  if (r.status !== 0) throw Error(`${exe} failed: ${r.stderr}`);
  return r.stdout;
}
async function audit(url) {
  const db = new PrismaClient({ datasources: { db: { url } } });
  try { return await db.$transaction(async tx => {
    await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
    const identity = await tx.$queryRawUnsafe('SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address, inet_server_port() AS port');
    const tables = await tx.$queryRawUnsafe("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename");
    const hashes = {};
    for (const { tablename } of tables) {
      [hashes[tablename]] = await tx.$queryRawUnsafe(`SELECT count(*)::int AS count, md5(COALESCE(string_agg(to_jsonb(t)::text, E'\\n' ORDER BY to_jsonb(t)::text COLLATE "C"), '')) AS hash FROM public."${tablename.replace(/"/g, '""')}" t`);
    }
    return { identity: identity[0], hashes };
  }); } finally { await db.$disconnect(); }
}
async function main() {
  const command = process.argv[2];
  if (command === 'prepare') {
    if (fs.existsSync(stateFile)) throw Error('Existing UAT environment; refusing replacement');
    const stamp = new Date().toISOString().replace(/\D/g, '');
    const name = 'todo_app_coin_test_' + stamp;
    const backup = path.join(root, '.local-backups', 'todo_app_pre_ux_regression_' + stamp + '.dump');
    const artifact = path.join(root, 'test-results/level3-ux-regression', stamp);
    fs.mkdirSync(artifact, { recursive: true });
    const before = await audit(source.href);
    if (before.identity.database !== 'todo_app' || before.identity.schema !== 'public' || before.identity.port !== 5432 || !['::1', '::1/128', '127.0.0.1', '127.0.0.1/32'].includes(before.identity.address)) throw Error('Identity failure');
    pg('pg_dump', [...base, '-d', 'todo_app', '-Fc', '-f', backup]);
    const toc = pg('pg_restore', ['-l', backup]);
    if (!toc.includes('TABLE DATA public questions')) throw Error('Incomplete dump');
    pg('createdb', [...base, name]);
    pg('pg_restore', [...base, '-d', name, '--exit-on-error', backup]);
    const clone = new URL(source); clone.pathname = '/' + name;
    const restored = await audit(clone.href);
    if (JSON.stringify(before.hashes) !== JSON.stringify(restored.hashes)) throw Error('Restore data mismatch');
    // Store only identities and hashes, never user rows or connection secrets.
    const state = { stamp, name, backup, artifact, before, restored, backupSha256: crypto.createHash('sha256').update(fs.readFileSync(backup)).digest('hex') };
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
    fs.writeFileSync(path.join(artifact, 'database-preflight.json'), JSON.stringify(state, null, 2));
    console.log(JSON.stringify({ database: name, backup, artifact, restoredTables: Object.keys(before.hashes).length }));
  } else {
    const state = JSON.parse(fs.readFileSync(stateFile));
    if (!/^todo_app_coin_test_\d+$/.test(state.name)) throw Error('Invalid clone name');
    const clone = new URL(source); clone.pathname = '/' + state.name;
    if (command === 'serve') {
      const childEnv = { ...process.env, DATABASE_URL: clone.href, PORT: '4100', NODE_ENV: 'development' };
      const backendLog = fs.openSync(path.join(root, '.local-backups/level3-ux-backend.log'), 'a');
      const frontendLog = fs.openSync(path.join(root, '.local-backups/level3-ux-frontend.log'), 'a');
      const back = spawn(process.execPath, ['-r', 'ts-node/register', 'src/server.ts'], { cwd: backend, env: { ...childEnv, TS_NODE_FILES: 'true' }, stdio: ['ignore', backendLog, backendLog], detached: true, windowsHide: true }); back.unref();
      const front = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], { cwd: path.join(root, 'frontend'), env: { ...process.env, VITE_API_URL: 'http://localhost:4100' }, stdio: ['ignore', frontendLog, frontendLog], detached: true, windowsHide: true }); front.unref();
      console.log(JSON.stringify({ backendPid: back.pid, frontendPid: front.pid, database: state.name }));
    } else if (command === 'verify') {
      const after = await audit(source.href);
      const unchanged = JSON.stringify(after.hashes) === JSON.stringify(state.before.hashes);
      fs.writeFileSync(path.join(state.artifact, 'database-postflight.json'), JSON.stringify({ unchanged, after }, null, 2));
      console.log(JSON.stringify({ todo_appUnchanged: unchanged, tables: Object.keys(after.hashes).length }));
      if (!unchanged) throw Error('Source changed');
    } else if (command === 'clone-integrity') {
      const db = new PrismaClient({ datasources: { db: { url: clone.href } } });
      try {
        const qa = await db.user.findMany({ where: { email: { in: ['level3-ux-' + state.stamp + '@example.test', 'level3-ux-other-' + state.stamp + '@example.test'] } }, select: { id: true } });
        if (!qa.length) throw Error('No dedicated QA account found');
        const ids = qa.map(user => user.id);
        const hashes = await db.$transaction(async tx => {
          await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
          const result = {};
          for (const table of Object.keys(state.before.hashes)) {
            const columns = await tx.$queryRawUnsafe('SELECT column_name FROM information_schema.columns WHERE table_schema=\'public\' AND table_name=$1', table);
            let filter = '';
            if (table === 'users') filter = 'WHERE id <> ALL($1::text[])';
            else if (columns.some(c => c.column_name === 'user_id')) filter = 'WHERE user_id <> ALL($1::text[])';
            else if (table === 'level_attempt_questions') filter = 'WHERE attempt_id NOT IN (SELECT id FROM level_attempts WHERE user_id = ANY($1::text[]))';
            else if (table === 'boss_attempt_questions') filter = 'WHERE attempt_id NOT IN (SELECT id FROM boss_attempts WHERE user_id = ANY($1::text[]))';
            [result[table]] = await tx.$queryRawUnsafe(`SELECT count(*)::int AS count, md5(COALESCE(string_agg(to_jsonb(t)::text, E'\\n' ORDER BY to_jsonb(t)::text COLLATE "C"), '')) AS hash FROM (SELECT * FROM public."${table}" ${filter}) t`, ...(filter ? [ids] : []));
          }
          return result;
        });
        const unchanged = JSON.stringify(hashes) === JSON.stringify(state.before.hashes);
        fs.writeFileSync(path.join(state.artifact, 'clone-protected-integrity.json'), JSON.stringify({ unchanged, excludedOnlyDedicatedQaAccounts: ids, hashes }, null, 2));
        console.log(JSON.stringify({ allOriginalCloneRecordsUnchanged: unchanged }));
        if (!unchanged) throw Error('Existing clone data changed');
      } finally { await db.$disconnect(); }
    } else if (command === 'bank-check') {
      const db = new PrismaClient({ datasources: { db: { url: source.href } } });
      try {
        const bank = JSON.parse(fs.readFileSync(path.join(root,'docs/curriculum/present-simple-level3-draft.json')));
        const rows = await db.question.findMany({ where:{ published:true,level:{order:3,tense:{code:'PRESENT_SIMPLE'}} },select:{code:true,difficulty:true,type:true,payload:true,correctAnswer:true} });
        const counts={EASY:0,MEDIUM:0,HARD:0};
        const {isDeepStrictEqual}=require('util');
        if(rows.length!==40)throw Error('Unexpected published count');
        for(const row of rows){const approved=bank.questions.find(q=>q.code===row.code);if(!approved||!isDeepStrictEqual(row.payload,approved.payload)||!isDeepStrictEqual(row.correctAnswer,approved.correctAnswer)||row.type!==approved.type||row.difficulty!==approved.difficulty)throw Error('Published content mismatch '+row.code);counts[row.difficulty]++;}
        if(JSON.stringify(counts)!=='{"EASY":12,"MEDIUM":20,"HARD":8}')throw Error('Bank quota changed');
        fs.writeFileSync(path.join(state.artifact,'published-bank-integrity.json'),JSON.stringify({published:rows.length,counts,allApprovedContentMatches:true,draftSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'docs/curriculum/present-simple-level3-draft.json'))).digest('hex')},null,2));
        console.log(JSON.stringify({published:rows.length,counts,allApprovedContentMatches:true}));
      } finally { await db.$disconnect(); }
    } else if (command === 'qa-snapshot') {
      const db = new PrismaClient({ datasources: { db: { url: clone.href } } });
      try {
        const email = 'level3-ux-' + state.stamp + '@example.test';
        const user = await db.user.findUnique({ where: { email }, select: { id: true, coinBalance: true } });
        const snapshot = user ? { user, progress: await db.levelProgress.findMany({ where: { userId: user.id } }), claims: await db.coinConquestClaim.findMany({ where: { userId: user.id } }), transactions: await db.coinTransaction.findMany({ where: { userId: user.id } }), attempts: await db.levelAttempt.findMany({ where: { userId: user.id } }) } : { user: null, progress: [], claims: [], transactions: [], attempts: [] };
        const label = process.argv[3] || 'current';
        fs.writeFileSync(path.join(state.artifact, 'qa-' + label + '.json'), JSON.stringify(snapshot, null, 2));
        console.log(JSON.stringify({ label, balance: user?.coinBalance ?? null, attempts: snapshot.attempts.length, claims: snapshot.claims.length }));
      } finally { await db.$disconnect(); }
    } else throw Error('Unknown command');
  }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
