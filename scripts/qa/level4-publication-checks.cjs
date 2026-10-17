const fs = require('fs'), path = require('path'), assert = require('assert/strict'), crypto = require('crypto');
const { spawnSync } = require('child_process'), Module = require('module');
const root = path.resolve(__dirname, '../..'), back = path.join(root, 'fullstack-todo-app-jwt-authentication');
const out = path.join(root, '.local-backups/level4-publication-20261017');
require(path.join(back, 'node_modules/dotenv')).config({ path: path.join(back, '.env') });
const save = (name, data) => fs.writeFileSync(path.join(out, name), JSON.stringify(data, null, 2), { flag: 'wx' });
async function main() {
  const action = process.argv[2];
  if (action === 'source') {
    const files = spawnSync('git', ['ls-files', 'frontend/src', 'fullstack-todo-app-jwt-authentication/src', 'fullstack-todo-app-jwt-authentication/prisma', 'docs/curriculum/present-simple-level4-*'], { cwd: root, encoding: 'utf8', windowsHide: true });
    assert.equal(files.status, 0);
    const hashes = Object.fromEntries(files.stdout.trim().split(/\r?\n/).map(f => [f, crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex')]));
    const dest = path.join(out, 'source-before.json');
    if (!fs.existsSync(dest)) save('source-before.json', hashes);
    else { assert.deepEqual(hashes, JSON.parse(fs.readFileSync(dest))); save('source-unchanged-' + Date.now() + '.json', { count: Object.keys(hashes).length, unchanged: true }); }
    console.log('PASS source fingerprints: ' + Object.keys(hashes).length); return;
  }
  if (action === 'component') {
    const file = path.join(root, 'frontend/scripts/test-cloze-interaction.cjs');
    const original = fs.readFileSync(file, 'utf8');
    const marker = "out=path.resolve(frontend,'../test-results/level4-fix-regression/20261013')";
    assert(original.includes(marker));
    const replacement = original.replace(marker, "out=path.resolve(frontend,'../.local-backups/level4-publication-20261017')");
    const mod = new Module(file, module); mod.filename = file; mod.paths = Module._nodeModulePaths(path.dirname(file)); mod._compile(replacement, file); return;
  }
  if (action === 'legacy') {
    const { level } = JSON.parse(fs.readFileSync(path.join(out, 'identity.json')));
    const jwt = require(path.join(back, 'node_modules/jsonwebtoken'));
    const token = jwt.sign({ sub: 'level4-publication-readonly-probe', email: 'publication-probe@example.invalid', role: 'STUDENT' }, process.env.JWT_SECRET, { expiresIn: '5m' });
    const results = [];
    for (const [method, route] of [['GET', 'questions'], ['POST', 'submit']]) {
      const r = await fetch('http://localhost:4000/api/levels/' + level.id + '/' + route, { method, headers: { Cookie: 'token=' + token, 'Content-Type': 'application/json' }, ...(method === 'POST' ? { body: JSON.stringify({ answers: [] }) } : {}) });
      const body = await r.json(); assert.equal(r.status, 410); assert.deepEqual(Object.keys(body), ['message']); results.push({ method, status: r.status, body });
    }
    const noAuth = await fetch('http://localhost:4000/api/levels/' + level.id + '/questions'); assert.equal(noAuth.status, 401);
    save('legacy-live.json', { results, unauthenticatedStatus: noAuth.status, account: 'synthetic token subject, no user created', writes: 0 }); console.log('PASS running backend: legacy GET/POST 410 message only; unauthenticated 401.'); return;
  }
  if (action === 'publisher') {
    const { inspect, verifyDelta, validate, db } = require('./publish-level4-local.cjs');
    try {
      validate(); const bank = JSON.parse(fs.readFileSync(path.join(root, 'docs/curriculum/present-simple-level4-draft.json')));
      const rows = [];
      const mock = { level: { findUniqueOrThrow: async () => ({ order: 4, isBoss: false, tense: { code: 'PRESENT_SIMPLE' } }) }, question: { findMany: async args => args.where.levelId ? rows.filter(q => q.levelId === args.where.levelId) : rows.filter(q => args.where.code.in.includes(q.code)) } };
      assert.equal((await inspect(mock, 'L4')).inserts.length, 40);
      rows.push({ ...bank.questions[0], id: 'old', levelId: 'foreign' });
      await assert.rejects(inspect(mock, 'L4'), /Foreign stable code/);
      rows[0].levelId = 'L4'; rows[0].prompt += ' changed';
      await assert.rejects(inspect(mock, 'L4'), /Conflicting content/);
      rows[0].prompt = bank.questions[0].prompt; rows.push({ ...rows[0], id: 'duplicate' });
      await assert.rejects(inspect(mock, 'L4'), /Duplicate stable code/);
      rows.length = 0;
      rows.push(...bank.questions.map((q, i) => ({ ...q, id: 'q' + i, levelId: 'L4', published: true, reviewedAt: new Date() })));
      const plan = await inspect(mock, 'L4'); assert.equal(plan.inserts.length + plan.updates.length + plan.unpublishes.length, 0);
      const before = { tables: { questions: { count: 0, hash: 'old' }, users: { count: 1, hash: 'same' } }, questions: [], balances: { balance: 123 } };
      const after = { ...before, tables: { ...before.tables, questions: { count: 40, hash: 'new' } }, questions: rows };
      const planned = { ...plan, inserts: bank.questions.map(q => q.code) };
      verifyDelta(before, after, planned);
      assert.throws(() => verifyDelta(before, { ...after, tables: { ...after.tables, users: { count: 1, hash: 'changed' } } }, planned), /Protected table/);
      assert.throws(() => verifyDelta(before, { ...after, balances: { balance: 124 } }, planned), /Coin balances/);
      save('publisher-guards.json', { foreignCode: 'PASS', conflictingContent: 'PASS', duplicateCode: 'PASS', repeatZeroWrites: 'PASS', protectedTableDrift: 'PASS', coinDrift: 'PASS' });
      console.log('PASS publisher collision, idempotency, protected table and Coin guards (in-memory; no DB writes).');
    } finally { await db.$disconnect(); } return;
  }
  throw Error('Use source|component|legacy|publisher');
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
