// Test on a new local scratch database. Never run suites on the learner database.
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '../..');
const back = path.join(root, 'fullstack-todo-app-jwt-authentication');
const { PrismaClient } = require(path.join(back, 'node_modules/@prisma/client'));
const local = require(path.join(back, 'node_modules/dotenv')).parse(fs.readFileSync(path.join(back, '.env')));
const source = new URL(local.DATABASE_URL);
assert(['localhost', '127.0.0.1', '[::1]'].includes(source.hostname), 'Only local scratch verification is allowed');
const name = 'todo_app_coin_test_' + Date.now();
const target = new URL(source); target.pathname = '/' + name;
const env = { ...process.env, DATABASE_URL: target.toString(), JWT_SECRET: 'isolated-deployment-test-secret', GOOGLE_CLIENT_ID: 'google-client-id', NODE_ENV: 'test', ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK: 'false' };
async function main() {
  const db = new PrismaClient({ datasources: { db: { url: source.toString() } } });
  try {
    await db.$executeRawUnsafe(`CREATE DATABASE "${name}"`);
    console.log('Created isolated local verification database: ' + name);
    const migration = spawnSync(process.execPath, [path.join(back, 'node_modules/prisma/build/index.js'), 'migrate', 'deploy'], { cwd: back, env, encoding: 'utf8', windowsHide: true });
    assert.equal(migration.status, 0, 'Scratch migrations failed; raw credentials suppressed');
    const tests = spawnSync(process.execPath, [path.join(back, 'node_modules/jest/bin/jest.js'), '--runInBand'], { cwd: back, env, stdio: 'inherit', windowsHide: true });
    process.exitCode = tests.status || 0;
  } finally { await db.$disconnect(); }
}
main().catch(() => { console.error('Local scratch verification failed; no existing database was modified'); process.exitCode = 1; });
