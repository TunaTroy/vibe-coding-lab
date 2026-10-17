const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.resolve(__dirname, '../..'), out = path.join(root, '.local-backups/level5-publication-20261017');
const save = (name, data) => fs.writeFileSync(path.join(out, name), JSON.stringify(data, null, 2), { flag: 'wx' });
async function main() {
    const { inspect, verifyDelta, validate, db } = require('./publish-level5-local.cjs');
    try {
      validate(); const bank = JSON.parse(fs.readFileSync(path.join(root, 'docs/curriculum/present-simple-level5-draft.json')));
      const rows = [];
      const mock = { level: { findUniqueOrThrow: async () => ({ order: 5, isBoss: false, tense: { code: 'PRESENT_SIMPLE' } }) }, question: { findMany: async args => args.where.levelId ? rows.filter(q => q.levelId === args.where.levelId) : rows.filter(q => args.where.code.in.includes(q.code)) } };
      assert.equal((await inspect(mock, 'L5')).inserts.length, 40);
      rows.push({ ...bank.questions[0], id: 'old', levelId: 'foreign' });
      await assert.rejects(inspect(mock, 'L5'), /Foreign stable code/);
      rows[0].levelId = 'L5'; rows[0].prompt += ' changed';
      await assert.rejects(inspect(mock, 'L5'), /Conflicting content/);
      rows[0].prompt = bank.questions[0].prompt; rows.push({ ...rows[0], id: 'duplicate' });
      await assert.rejects(inspect(mock, 'L5'), /Duplicate stable code/);
      rows.length = 0;
      rows.push(...bank.questions.map((q, i) => ({ ...q, id: 'q' + i, levelId: 'L5', published: true, reviewedAt: new Date() })));
      const plan = await inspect(mock, 'L5'); assert.equal(plan.inserts.length + plan.updates.length + plan.unpublishes.length, 0);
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

main().catch(e => { console.error(e.message); process.exitCode = 1; });
