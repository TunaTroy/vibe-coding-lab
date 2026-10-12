// Read-only repository inspection. Writes only a new, exclusive manifest here.
// No application imports, environment loading, HTTP, database or test execution.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '../../..');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const paths = [];
function walk(relative) {
  for (const entry of fs.readdirSync(path.join(root, relative), { withFileTypes: true })) {
    const name = relative + '/' + entry.name;
    if (entry.isDirectory()) walk(name);
    else if (entry.isFile()) paths.push(name);
  }
}
walk('frontend/src');
walk('fullstack-todo-app-jwt-authentication/src');
paths.push('frontend/package.json', 'frontend/package-lock.json', 'frontend/vite.config.js',
  'fullstack-todo-app-jwt-authentication/package.json',
  'fullstack-todo-app-jwt-authentication/package-lock.json',
  'fullstack-todo-app-jwt-authentication/prisma/schema.prisma',
  'docs/qa/present-simple-level4-technical-readiness.md',
  'docs/qa/present-simple-level3-ux-fix-report.md',
  'docs/qa/present-simple-level3-browser-uat.md',
  ...['draft.json', 'review.md', 'coverage.md', 'editorial.md'].map(s => 'docs/curriculum/present-simple-level4-' + s));
const capturedAt = new Date().toISOString();
const files = Object.fromEntries([...new Set(paths)].sort().filter(p => fs.existsSync(path.join(root, p)))
  .map(p => [p, sha(fs.readFileSync(path.join(root, p)))]));
const draftPath = 'docs/curriculum/present-simple-level4-draft.json';
const draft = JSON.parse(fs.readFileSync(path.join(root, draftPath), 'utf8'));
const questions = draft.questions;
const difficulty = Object.fromEntries(['EASY', 'MEDIUM', 'HARD'].map(t => [t, questions.filter(q => q.difficulty === t).length]));
const blanks = questions.reduce((n, q) => n + q.payload.segments.length - 1, 0);
const mappingsValid = questions.every(q => Array.isArray(q.correctAnswer)
  && q.correctAnswer.length === q.payload.segments.length - 1
  && new Set(q.correctAnswer).size === q.correctAnswer.length
  && q.correctAnswer.every(i => Number.isInteger(i) && i >= 0 && i < q.payload.bank.length));
const approvedHash = 'bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7';
const driftDuringCapture = Object.entries(files).filter(([p, h]) => !fs.existsSync(path.join(root, p))
  || sha(fs.readFileSync(path.join(root, p))) !== h).map(([p]) => p);
const result = {
  capturedAt, stage: 'PREPARATION_ONLY_IMPLEMENTATION_IN_PROGRESS',
  finalHandoffReceived: false, acceptanceTestsRun: false, databaseAccessed: false,
  note: 'Non-atomic working-tree fingerprint, not a final reviewed revision or acceptance result. Files may change after capture.',
  head: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  gitStatus: execFileSync('git', ['status', '--short'], { cwd: root, encoding: 'utf8' }).trim().split(/\r?\n/),
  curriculum: { count: questions.length, difficulty, blanks, quota: draft.attemptQuota,
    codes: questions.map(q => q.code), uniqueCodes: new Set(questions.map(q => q.code)).size,
    mappingsValid, published: draft.published, approvedHash, hashMatchesApproved: files[draftPath] === approvedHash },
  files, driftDuringCapture,
};
const name = 'preparation-' + capturedAt.replace(/[-:.]/g, '') + '.json';
fs.writeFileSync(path.join(__dirname, name), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ artifact: name, trackedFiles: Object.keys(files).length, driftDuringCapture,
  curriculum: { count: questions.length, difficulty, blanks, mappingsValid, hashMatchesApproved: result.curriculum.hashMatchesApproved } }));
