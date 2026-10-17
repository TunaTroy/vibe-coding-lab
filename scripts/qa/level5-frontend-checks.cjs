const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '../..'), frontend = path.join(root, 'frontend'), out = path.join(root, 'test-results/level5-implementation/20261017');
const results = [];
function run(name, args) {
  const r = spawnSync(process.execPath, args, { cwd: frontend, encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
  fs.writeFileSync(path.join(out, name + '.log'), r.stdout + r.stderr); results.push({ name, status: r.status === 0 ? 'PASS' : 'FAIL', exitCode: r.status });
  console.log(JSON.stringify(results.at(-1))); if (r.status !== 0) { console.error((r.stdout + r.stderr).slice(-2000)); process.exitCode = 1; }
}
run('frontend-unit', ['--test', ...JSON.parse(fs.readFileSync(path.join(frontend, 'package.json'))).scripts.test.split(' ').slice(2)]);
run('frontend-build', ['node_modules/vite/bin/vite.js', 'build']);
run('true-false-component', ['scripts/test-true-false-interaction.cjs']);
for (const [type, marker] of [['cloze', "path.resolve(frontend,'../test-results/level4-fix-regression/20261013')"], ['matching', "path.resolve(frontend, '../.local-backups/matching-ux-components')"]]) {
  fs.mkdirSync(path.join(out, type), { recursive: true });
  const file = path.join(frontend, 'scripts/test-' + type + '-interaction.cjs');
  const code = `const fs=require('fs'),path=require('path'),Module=require('module');const file=${JSON.stringify(file)};const original=fs.readFileSync(file,'utf8');if(!original.includes(${JSON.stringify(marker)}))throw Error('Output marker changed');const source=original.replace(${JSON.stringify(marker)},${JSON.stringify(JSON.stringify(path.join(out, type)))});const m=new Module(file,module);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));m._compile(source,file);`;
  run(type + '-component', ['-e', code]);
}
fs.writeFileSync(path.join(out, 'frontend-checks.json'), JSON.stringify(results, null, 2));
