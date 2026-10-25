// Official CLI credentials stay in their own stores; secret values stay in memory.
const { spawnSync } = require('child_process');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert/strict');
const root = path.resolve(__dirname, '../..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
function cli(pkg, args, input) {
  const result = spawnSync(npm, ['exec', '--yes', `--package=${pkg}`, '--', pkg === 'neonctl' ? 'neonctl' : 'vercel', ...args], {
    cwd: root, encoding: 'utf8', input, shell: process.platform === 'win32', windowsHide: true,
    env: { ...process.env, NO_COLOR: '1' }, maxBuffer: 8 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error(`${pkg} ${args[0]} failed; secret-bearing diagnostics suppressed`);
  return result.stdout;
}
function connection(pooled) {
  const output = cli('neonctl', ['connection-string', 'main', '--project-id', 'shy-cell-40068846', '--database-name', 'neondb', '--ssl', 'require', ...(pooled ? ['--pooled'] : [])]);
  const raw = output.match(/postgresql:\/\/[^\s"']+/)?.[0];
  assert(raw, 'Neon did not return a connection string');
  const url = new URL(raw);
  assert(url.hostname.endsWith('.neon.tech'));
  if (pooled) {
    url.searchParams.set('connection_limit', '1');
    url.searchParams.set('pool_timeout', '20');
    url.searchParams.set('connect_timeout', '15');
  }
  return url.toString();
}
function main() {
  const action = process.argv[2];
  if (action === 'configure-google') {
    const fs = require('fs');
    const dotenv = require(path.join(root, 'fullstack-todo-app-jwt-authentication/node_modules/dotenv'));
    const front = dotenv.parse(fs.readFileSync(path.join(root, 'frontend/.env')));
    const back = dotenv.parse(fs.readFileSync(path.join(root, 'fullstack-todo-app-jwt-authentication/.env')));
    const client = front.VITE_GOOGLE_CLIENT_ID;
    assert(client && client === back.GOOGLE_CLIENT_ID && /\.apps\.googleusercontent\.com$/.test(client), 'Matching existing Google Web client required');
    for (const name of ['GOOGLE_CLIENT_ID', 'VITE_GOOGLE_CLIENT_ID']) {
      cli('vercel', ['env', 'add', name, '--environment', 'production', '--yes', '--no-sensitive', '--scope', 'nghiemtuandat1309-2239'], client);
      console.log(`Production Google Web client stored: ${name} (public value suppressed)`);
    }
    return;
  }
  if (action === 'configure') {
    const values = { DATABASE_URL: connection(true), JWT_SECRET: crypto.randomBytes(48).toString('base64url'), ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK: 'false' };
    for (const [name, value] of Object.entries(values)) {
      cli('vercel', ['env', 'add', name, '--environment', 'production', '--yes', '--sensitive', '--scope', 'nghiemtuandat1309-2239'], value);
      console.log(`Production environment stored: ${name} (value suppressed)`);
    }
    return;
  }
  assert(['inspect', 'migrate', 'publish'].includes(action), 'Expected configure/inspect/migrate/publish');
  const direct = connection(false);
  const result = spawnSync(process.execPath, [path.join(__dirname, 'database.cjs'), action], {
    cwd: root, stdio: 'inherit', windowsHide: true,
    env: { ...process.env, DEPLOY_DATABASE_URL: direct, DEPLOY_DATABASE_HOST: new URL(direct).hostname },
  });
  process.exitCode = result.status || 0;
}
module.exports = { connection };
if (require.main === module) {
  try { main(); } catch (error) { console.error(error.message.replace(/postgres(?:ql)?:\/\/\S+/g, '[REDACTED]')); process.exitCode = 1; }
}
