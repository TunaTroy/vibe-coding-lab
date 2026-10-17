// Isolated UI fixture runner; reuses existing tests and writes NEW evidence only.
const fs = require('fs'), path = require('path'), Module = require('module');
const root = path.resolve(__dirname, '../../..');
const filename = path.join(root, 'scripts/qa/academy-ui/browser.cjs');
let code = fs.readFileSync(filename, 'utf8').split('async function main() {')[0];
code = code.replace("mode === 'baseline' ? '.local-backups/academy-ui-baseline/dist'", "mode === 'before' ? '.local-backups/academy-pitch-before/dist'");
code = code.replace("'docs/qa/academy-ui-20261017'", "'docs/qa/academy-pitch-20261017'");
code = code.replace("unlocked: true, isUnlocked: true, starsEarned: i < 2 ? 3 : 0", "unlocked: i < 3, isUnlocked: i < 3, passed: i < 2, starsEarned: i < 2 ? 3 : 0");
code = code.replace("passThreshold: 7, unlocked: true", "passThreshold: 7, unlocked: false");
code = code.replace("else if (p === '/api/levels') data = { levels };", "else if (p === '/api/levels') data = { levels: state.listState === 'empty' ? [] : levels };");
code = code.replace("['/api/tenses', '/api/leaderboard'].includes(p)", "['/api/tenses', '/api/leaderboard', '/api/levels', '/api/tenses/t1/journey'].includes(p)");
code = code.replace("nodes: [...levels.slice(0, 5), boss, { ...levels[4], id: 'l6', order: 6, name: 'Bài học tiếp theo', unlocked: false, starsEarned: 0 }]", "nodes: state.listState === 'empty' ? [] : [...levels.slice(0, 5), boss]");
code = code.replace("{ '.html': 'text/html',", "{ '.png': 'image/png', '.webp': 'image/webp', '.html': 'text/html',");
code += fs.readFileSync(path.join(__dirname, 'scenarios.cjs'), 'utf8');
const m = new Module(filename, module); m.filename=filename; m.paths=Module._nodeModulePaths(path.dirname(filename)); m._compile(code, filename);
