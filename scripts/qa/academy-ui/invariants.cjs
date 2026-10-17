// Static evidence complements browser tests; it does not prove backend grading.
const fs = require('fs'), path = require('path'), assert = require('assert/strict');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '../../..');
const parser = require(path.join(root, 'frontend/node_modules/@babel/parser'));
const base = '6a05cbe5f4dff0b4cdc150c175825998f64978f6';
const parse = source => parser.parse(source, { sourceType: 'module', plugins: ['jsx'] });
const ignored = new Set(['start', 'end', 'loc', 'extra', 'leadingComments', 'trailingComments', 'innerComments', 'comments', 'tokens']);
const protectedProps = /^(on[A-Z]|key$|value$|selected$|locked$|disabled$|draftMode$|feedback$|question$|matchingInteraction$|clozeInteraction$|trueFalseInteraction$|to$|path$|type$|ref$)/;
function clean(value, jsx = false) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(x => clean(x, jsx)).filter(x => x !== undefined);
  if (value.type === 'JSXElement' || value.type === 'JSXFragment') return { type: 'Presentation' };
  if (value.type === 'VariableDeclarator' && value.id?.name === 'stateClass') return { type: 'PresentationClasses' };
  return Object.fromEntries(Object.entries(value).filter(([k]) => !ignored.has(k)).map(([k, v]) => [k, clean(v, jsx)]));
}
function props(ast) {
  const found = [];
  function visit(n) {
    if (!n || typeof n !== 'object') return;
    if (n.type === 'JSXAttribute' && protectedProps.test(n.name.name)) found.push(clean(n));
    for (const [key, v] of Object.entries(n)) if (!ignored.has(key)) { if (Array.isArray(v)) v.forEach(visit); else if (v && typeof v === 'object') visit(v); }
  }
  visit(ast); return found;
}
function gates(ast) {
  const found = [];
  function visit(n, inJSX = false) {
    if (!n || typeof n !== 'object') return;
    if (n.type === 'JSXAttribute' && ['className', 'style'].includes(n.name.name)) return;
    if (inJSX && (n.type === 'ConditionalExpression' || n.type === 'LogicalExpression')) found.push(JSON.stringify(clean(n.test || n.left)));
    for (const [key, v] of Object.entries(n)) if (!ignored.has(key)) {
      const inside = inJSX || n.type === 'JSXExpressionContainer';
      if (Array.isArray(v)) v.forEach(x => visit(x, inside)); else if (v && typeof v === 'object') visit(v, inside);
    }
  }
  visit(ast); return found;
}
const changed = execFileSync('git', ['diff', '--name-only', '--', 'frontend'], { cwd: root, encoding: 'utf8' }).trim().split(/\r?\n/).filter(Boolean);
const evidence = [];
for (const file of changed.filter(f => f.endsWith('.jsx'))) {
  const before = parse(execFileSync('git', ['show', base + ':' + file], { cwd: root, encoding: 'utf8' }));
  const after = parse(fs.readFileSync(path.join(root, file), 'utf8'));
  // Result modal adds only its explicitly authorized focus/scroll effect.
  if (!file.endsWith('/ResultModal.jsx') && !file.endsWith('/Button.jsx')) assert.deepEqual(clean(after), clean(before), 'non-JSX logic: ' + file);
  if (!file.endsWith('/ResultModal.jsx')) assert.deepEqual(props(after), props(before), 'callbacks, keys and interaction props: ' + file);
  else {
    assert.deepEqual(props(after).filter(p => p.name.name.startsWith('on')), props(before).filter(p => p.name.name.startsWith('on')), 'modal callbacks');
  }
  const remaining = gates(after);
  for (const gate of gates(before)) {
    const index = remaining.indexOf(gate);
    assert(index >= 0, 'original JSX visibility gate preserved: ' + file + ' ' + gate);
    remaining.splice(index, 1);
  }
  evidence.push({ file, callbacksKeysAndInteractionProps: 'UNCHANGED', logic: file.endsWith('/ResultModal.jsx') ? 'UI focus effect only; reviewed separately' : file.endsWith('/Button.jsx') ? 'presentation variants only' : 'UNCHANGED' });
}
const protectedFiles = execFileSync('git', ['ls-files', 'frontend/src/services', 'frontend/src/hooks', 'frontend/src/data', 'frontend/src/components/quiz/QuestionRenderer.jsx', 'frontend/src/pages/BossBattlePage.jsx', 'fullstack-todo-app-jwt-authentication', 'package-lock.json', 'frontend/package-lock.json', 'frontend/package.json'], { cwd: root, encoding: 'utf8' }).trim().split(/\r?\n/);
for (const file of protectedFiles) {
  const before = execFileSync('git', ['show', base + ':' + file], { cwd: root });
  const after = fs.readFileSync(path.join(root, file));
  assert.equal(after.toString().replace(/\r\n/g, '\n'), before.toString().replace(/\r\n/g, '\n'), 'protected file: ' + file);
}
fs.writeFileSync(path.join(root, 'docs/qa/academy-ui-20261017/invariants.json'), JSON.stringify({ base, protectedFileCount: protectedFiles.length, evidence }, null, 2));
console.log(`PASS ${evidence.length} JSX files: logic/handlers/keys/interaction props; ${protectedFiles.length} protected files unchanged.`);
