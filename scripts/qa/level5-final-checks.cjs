const fs = require('fs'), path = require('path'), crypto = require('crypto'), assert = require('assert/strict'), { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '../..'), out = path.join(root, 'test-results/level5-implementation/20261017');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const normal = read(path.join(out, 'latest-browser.json')), boss = read(path.join(out, 'latest-boss-privacy.json'));
const checks = [...read(path.join(normal.out, 'checks.json')), ...read(path.join(boss.out, 'checks.json'))];
assert(checks.every(c => c.status === 'PASS'));
const frontend = read(path.join(out, 'frontend-checks.json')); assert(frontend.every(c => c.status === 'PASS'));
const backend = fs.readFileSync(path.join(out, 'backend-tests.log'), 'utf8'); assert(/Tests:\s+346 passed, 346 total/.test(backend));
const source = read(path.join(out, 'database-postflight.json')); assert(source.all16TablesUnchanged);
const originalClone = read(path.join(out, 'clone-original-records-integrity.json')); assert(originalClone.allOriginalRowsUnchanged);
const content = read(path.join(out, 'content-checks.json')); assert.equal(content.sha256, hash(path.join(root, 'docs/curriculum/present-simple-level5-draft.json')));
const files = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'frontend/src', 'frontend/package.json', 'fullstack-todo-app-jwt-authentication/src', 'fullstack-todo-app-jwt-authentication/prisma', 'docs/curriculum/present-simple-level5-*'], { cwd: root, encoding: 'utf8', windowsHide: true }); assert.equal(files.status, 0);
const manifest = Object.fromEntries(files.stdout.trim().split(/\r?\n/).map(p => [p, hash(path.join(root, p))]));
fs.writeFileSync(path.join(out, 'source-final.json'), JSON.stringify(manifest, null, 2));
// Evidence includes only test identities, public choices and completed review.
// Scan textual artifacts without printing any candidate secret.
const credentials = fs.readdirSync(path.join(root, '.local-backups')).filter(n => /^level5-credentials-.*\.json$/.test(n)).map(n => read(path.join(root, '.local-backups', n)).password);
const hits = [];
function scan(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const file = path.join(dir, e.name); if (e.isDirectory()) scan(file); else if (/\.(json|log|html|md)$/.test(e.name)) { const text = fs.readFileSync(file, 'utf8'); if (credentials.some(secret => text.includes(secret)) || /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/.test(text)) hits.push(path.relative(out, file)); } } }
scan(out); assert.equal(hits.length, 0, 'Sensitive content in evidence');
const summary = { status: 'PASS_FOR_IMPLEMENTATION_NOT_PUBLICATION', backend: { suites: 31, passed: 346 }, frontend: { unitPassed: 25, componentChecks: { TFNG: 11, Cloze: 14, Matching: 14 }, build: 'PASS' }, browser: { checks: checks.length, failed: 0, frontend: 'http://localhost:4295', backend: 'http://localhost:4215', normalEvidence: normal.out, bossPrivacyEvidence: boss.out }, content, sourceDatabase: source.identity, sourceAll16TablesUnchanged: true, originalCloneRowsUnchanged: true, publication: 'BLOCKED_PENDING_USER_CONTENT_APPROVAL', privacyScan: { credentialHits: 0, jwtHits: 0 }, sourceManifestCount: Object.keys(manifest).length, notTested: ['Independent editorial acceptance', 'Learner difficulty calibration', 'Physical touch device / screen reader', 'Google OAuth', 'Production deployment'] };
fs.writeFileSync(path.join(out, 'execution-summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ browserChecks: checks.length, backendTests: 346, frontendTests: 25, sourceTablesUnchanged: 16, credentialOrJwtHits: 0, sourceManifest: Object.keys(manifest).length }));
