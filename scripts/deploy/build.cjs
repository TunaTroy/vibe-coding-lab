const { spawnSync } = require('child_process');
const path = require('path');
const root = path.resolve(__dirname, '../..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
function run(args, folder) {
  const result = spawnSync(npm, args, { cwd: path.join(root, folder), stdio: 'inherit', shell: process.platform === 'win32', env: process.env });
  if (result.status !== 0) process.exit(result.status || 1);
}
run(['exec', '--', 'prisma', 'generate'], 'fullstack-todo-app-jwt-authentication');
run(['run', 'build'], 'fullstack-todo-app-jwt-authentication');
run(['run', 'build'], 'frontend');
