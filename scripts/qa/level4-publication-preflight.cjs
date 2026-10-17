// Read-only identification. Never prints credentials, tokens, or user records.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), assert = require('assert/strict');
const root = path.resolve(__dirname, '../..'), back = path.join(root, 'fullstack-todo-app-jwt-authentication');
require(path.join(back, 'node_modules/dotenv')).config({ path: path.join(back, '.env') });
const { PrismaClient } = require(path.join(back, 'node_modules/@prisma/client'));
const db = new PrismaClient();
const out = path.join(root, '.local-backups/level4-publication-20261017');
fs.mkdirSync(out, { recursive: true });
async function main() {
  const served = await fetch('http://localhost:5173/src/services/api.js').then(r => { assert.equal(r.status, 200); return r.text(); });
  const env = JSON.parse(served.match(/import\.meta\.env = (\{[^\n]+\});/)[1]);
  const api = env.VITE_API_URL ?? 'http://localhost:4000';
  assert.equal(api, 'http://localhost:4000');
  const state = await db.$transaction(async tx => {
    await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
    const [identity] = await tx.$queryRawUnsafe('SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address, inet_server_port() AS port, (SELECT oid::text FROM pg_database WHERE datname=current_database()) AS oid');
    const connections = await tx.$queryRawUnsafe("SELECT datname, client_addr::text AS address, client_port, pid, application_name FROM pg_stat_activity WHERE client_addr IN ('::1'::inet,'127.0.0.1'::inet) AND pid <> pg_backend_pid() ORDER BY client_port");
    const level = await tx.level.findFirstOrThrow({ where: { order: 4, tense: { code: 'PRESENT_SIMPLE' } } });
    const questions = await tx.question.findMany({ where: { levelId: level.id }, select: { id: true, code: true, published: true, reviewedAt: true, difficulty: true } });
    const previous = await tx.level.findFirstOrThrow({ where: { order: 3, tenseId: level.tenseId } });
    const eligible = await tx.levelProgress.count({ where: { levelId: previous.id, passedAt: { not: null } } });
    return { identity, connections, level, questions, eligibleAccountCount: eligible };
  });
  const draft = fs.readFileSync(path.join(root, 'docs/curriculum/present-simple-level4-draft.json'));
  const draftSha256 = crypto.createHash('sha256').update(draft).digest('hex');
  assert.equal(draftSha256, 'bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7');
  const result = { capturedAt: new Date().toISOString(), frontend: 'http://localhost:5173', api, draftSha256, ...state };
  fs.writeFileSync(path.join(out, 'identity.json'), JSON.stringify(result, null, 2), { flag: 'wx' });
  console.log(JSON.stringify(result, null, 2));
}
main().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => db.$disconnect());
