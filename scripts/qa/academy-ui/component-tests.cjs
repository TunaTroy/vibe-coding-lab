// Run existing tests with their output redirected away from historical evidence.
const fs = require('fs'), path = require('path'), Module = require('module');
const root = path.resolve(__dirname, '../../..');
const out = path.join(root, '.local-backups/academy-ui-components');
for (const [name, expression, folder] of [
  ['test-matching-interaction.cjs', "path.resolve(frontend, '../.local-backups/matching-ux-components')", 'matching'],
  ['test-cloze-interaction.cjs', "path.resolve(frontend,'../test-results/level4-fix-regression/20261013')", 'cloze'],
  ['test-true-false-interaction.cjs', "path.resolve(frontend, '../test-results/level5-implementation/20261017')", 'true-false'],
]) {
  const filename = path.join(root, 'frontend/scripts', name);
  const source = fs.readFileSync(filename, 'utf8');
  if (!source.includes(expression)) throw Error('Output expression changed; inspect before running ' + name);
  fs.mkdirSync(path.join(out, folder), { recursive: true });
  const testModule = new Module(filename, module);
  testModule.filename = filename;
  testModule.paths = Module._nodeModulePaths(path.dirname(filename));
  testModule._compile(source.replace(expression, JSON.stringify(path.join(out, folder))), filename);
}
