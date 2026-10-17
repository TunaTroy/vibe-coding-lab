// Actual local API/UI smoke with a disposable, explicitly identified QA user.
// Never uses an existing user's session and never submits an attempt or claims Coin.
const fs = require('fs'), path = require('path'), assert = require('assert/strict'), crypto = require('crypto');
const root = path.resolve(__dirname, '../..'), back = path.join(root, 'fullstack-todo-app-jwt-authentication');
const out = path.join(root, '.local-backups/level4-publication-20261017');
require(path.join(back, 'node_modules/dotenv')).config({ path: path.join(back, '.env') });
require(path.join(back, 'node_modules/ts-node')).register({ project: path.join(back, 'tsconfig.json'), transpileOnly: true });
const { PrismaClient } = require(path.join(back, 'node_modules/@prisma/client'));
const { captureDatabaseState, canonical } = require(path.join(back, 'src/curriculum/presentSimpleLevel2Publication'));
const { chromium } = require(path.join(root, '.local-backups/level3-uat-tools/node_modules/playwright-core'));
const db = new PrismaClient(), baseline = JSON.parse(fs.readFileSync(path.join(out, 'result.json'))).after;
const identity = JSON.parse(fs.readFileSync(path.join(out, 'identity.json')));
const bank = JSON.parse(fs.readFileSync(path.join(root, 'docs/curriculum/present-simple-level4-draft.json'))).questions;
const checks = [], requests = [], errors = [];
const save = (name, value) => fs.writeFileSync(path.join(out, name), JSON.stringify(value, null, 2));
const check = (name, details = {}) => { checks.push({ name, status: 'PASS', ...details }); save('browser-checks.json', checks); console.log('PASS ' + name); };
const same = (a, b, message) => assert.equal(canonical(a), canonical(b), message);
let browser, page, qa;
async function state() { return db.$transaction(async tx => { await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY'); return captureDatabaseState(tx); }, { isolationLevel: 'RepeatableRead', timeout: 30000 }); }
async function main() {
  const [actual] = await db.$queryRawUnsafe('SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address, inet_server_port() AS port, (SELECT oid::text FROM pg_database WHERE datname=current_database()) AS oid');
  same(actual, identity.identity, 'QA target mismatch'); same(await state(), baseline, 'Drift before QA; refuse fixture');
  browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await context.newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', r => { const u = new URL(r.url()); if (u.hostname === 'localhost' && u.port === '4000') requests.push({ method: r.method(), path: u.pathname }); });
  // The safety route prevents any accidental final submission even by the harness.
  await page.route('**/api/levels/attempts/*/submit', route => { errors.push('Unexpected final-submit request blocked'); return route.abort(); });
  const suffix = crypto.randomUUID();
  qa = { id: 'level4-publication-qa-' + suffix, email: 'level4-publication-' + suffix + '@example.test' };
  const password = 'Publication!' + crypto.randomBytes(18).toString('hex');
  save('qa-owned-record.json', { ...qa, createdBy: 'level4-publication-browser.cjs', cleanup: 'pending', startedAt: new Date().toISOString() });
  await db.user.create({ data: { ...qa, passwordHash: await require(path.join(back, 'node_modules/bcryptjs')).hash(password, 10), role: 'STUDENT' } });
  await page.goto('http://localhost:5173/login');
  await page.locator('input[type=email]').fill(qa.email); await page.locator('input[type=password]').fill(password);
  await page.locator('form button[type=submit]').click(); await page.waitForURL('**/home');
  check('Actual UI password login on frontend 5173 / backend 4000', { browser: browser.version() });
  const api = async (route, method = 'GET', body) => {
    const r = await context.request.fetch('http://localhost:4000' + route, { method, ...(body === undefined ? {} : { data: body }) });
    return { status: r.status(), body: await r.json() };
  };
  const locked = await api('/api/levels/' + identity.level.id + '/attempts', 'POST', {});
  assert.equal(locked.status, 403); assert.equal(await db.levelAttempt.count({ where: { userId: qa.id } }), 0);
  check('Unqualified QA student remains locked (403; zero attempts)');
  const previous = await db.level.findFirstOrThrow({ where: { tenseId: identity.level.tenseId, order: 3 } });
  // Only this new QA user's prerequisite fixture changes. Existing progress and
  // the production unlock rule are untouched; no gameplay is fabricated for a real user.
  await db.levelProgress.create({ data: { userId: qa.id, levelId: previous.id, bestScore: 70, stars: 2, passedAt: new Date() } });
  const journey = await api('/api/tenses/' + identity.level.tenseId + '/journey');
  assert.equal(journey.status, 200); assert.equal(journey.body.nodes.find(n => n.id === identity.level.id).unlocked, true);
  await page.goto('http://localhost:5173/tenses/' + identity.level.tenseId + '/levels');
  const card = page.getByText('LV.4', { exact: true }).locator('../..');
  await card.getByRole('button', { name: /Bắt đầu/ }).waitFor();
  await page.screenshot({ path: path.join(out, 'level4-unlocked.png'), fullPage: true });
  const [response] = await Promise.all([
    page.waitForResponse(r => r.url() === 'http://localhost:4000/api/levels/' + identity.level.id + '/attempts' && r.status() === 200),
    card.getByRole('button', { name: /Bắt đầu/ }).click(),
  ]);
  const attempt = await response.json(); assert.equal(attempt.status, 'ACTIVE'); assert.equal(attempt.teachingFallback, false); assert.equal(attempt.questions.length, 10); assert.equal(attempt.level.coinReward, 30); assert.equal(attempt.result, null);
  const snapshot = await db.levelAttempt.findUniqueOrThrow({ where: { id: attempt.id }, include: { questions: true } });
  const counts = { EASY: 0, MEDIUM: 0, HARD: 0 };
  assert.equal(new Set(attempt.questions.map(q => q.questionId)).size, 10);
  for (const q of attempt.questions) {
    same(Object.keys(q.payload).sort(), ['bank', 'segments']); assert(!('correctAnswer' in q)); assert(!('review' in q));
    const saved = snapshot.questions.find(s => s.id === q.id);
    const authored = bank.find(b => canonical(b.payload.segments) === canonical(q.payload.segments)); assert(authored);
    counts[authored.difficulty]++;
    same(saved.correctAnswer.map(i => q.payload.bank[i]), authored.correctAnswer.map(i => authored.payload.bank[i]), 'Actual SQL snapshot answer mapping');
  }
  same(counts, { EASY: 2, MEDIUM: 4, HARD: 4 }); assert.equal(attempt.questions.reduce((n, q) => n + q.payload.segments.length - 1, 0), 32);
  save('api-smoke.json', { attemptId: attempt.id, count: 10, counts, blanks: 32, unique: true, teachingFallback: false, reward: attempt.level.coinReward, sourceMappingMatches: true, privateAnswersAbsent: true });
  check('Level 4 opens via journey; API delivers 10 approved passages, 2/4/4, correct snapshot mapping, +30 contract');
  const q = attempt.questions[0];
  const heading = () => page.getByRole('heading', { name: q.prompt, exact: true });
  const box = () => heading().locator('..');
  await heading().waitFor();
  for (const [name, width, height] of [['desktop', 1440, 900], ['tablet', 768, 1024], ['mobile', 390, 844]]) {
    await page.setViewportSize({ width, height });
    const layout = await page.locator('[data-cloze-blank], [data-cloze-token]').evaluateAll(elements => ({ sizes: elements.map(el => ({ width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height })), overflow: document.documentElement.scrollWidth > window.innerWidth }));
    assert(layout.sizes.every(s => s.width >= 43.9 && s.height >= 43.9)); assert.equal(layout.overflow, false);
    await page.screenshot({ path: path.join(out, 'level4-' + name + '.png'), fullPage: true });
    check('Responsive ' + name + ': no horizontal overflow; targets >=44px', { width, height });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  const blank = i => box().locator('[data-cloze-blank="' + i + '"]');
  const token = i => box().locator('[data-cloze-token="' + i + '"]');
  await token(0).click(); await blank(0).click();
  const chosenText = await blank(0).innerText();
  await page.reload(); await heading().waitFor(); assert.equal(await blank(0).innerText(), chosenText);
  const resumed = await api('/api/levels/attempts/' + attempt.id); assert.equal(resumed.status, 200); assert.equal(resumed.body.questions[0].answer, null);
  assert.equal(await db.levelAttempt.count({ where: { userId: qa.id } }), 1);
  check('Partial draft survives real refresh; same active attempt; no answer automatically saved');
  for (let i = 1; i < q.payload.segments.length - 1; i++) { await token(i).click(); await blank(i).click(); }
  assert(await box().getByRole('button', { name: 'Chốt đáp án', exact: true }).isEnabled());
  assert(await blank(q.payload.segments.length - 2).isEnabled());
  const noSave = await db.levelAttemptQuestion.findUniqueOrThrow({ where: { id: q.id } }); assert.equal(noSave.submittedAnswer, null);
  await page.screenshot({ path: path.join(out, 'level4-full-draft-editable.png'), fullPage: true });
  check('Final blank remains editable; explicit confirmation required; no automatic save');
  for (const [method, route] of [['GET', 'questions'], ['POST', 'submit']]) {
    const r = await api('/api/levels/' + identity.level.id + '/' + route, method, method === 'POST' ? { answers: [] } : undefined);
    assert.equal(r.status, 410); same(Object.keys(r.body), ['message']);
  }
  const ownerDenied = await context.request.get('http://localhost:4000/api/levels/attempts/' + attempt.id, { headers: { Cookie: '' } }); assert.equal(ownerDenied.status(), 401);
  assert.equal(await db.coinTransaction.count({ where: { userId: qa.id } }), 0); assert.equal(await db.coinConquestClaim.count({ where: { userId: qa.id } }), 0);
  assert.equal(await db.levelAttempt.count({ where: { userId: qa.id, status: 'COMPLETED' } }), 0);
  assert(!requests.some(r => r.path.startsWith('/api/levels/attempts/') && r.path.endsWith('/submit')));
  assert.equal(errors.length, 0);
  check('Legacy routes still closed during ACTIVE attempt; no final submission, history completion, or Coin claim');
  save('browser-network-summary.json', { requests, pageErrors: errors });
}
async function cleanup() {
  if (browser) await browser.close();
  if (qa) {
    const owned = await db.user.findUnique({ where: { id: qa.id } });
    if (owned) {
      assert.equal(owned.email, qa.email); assert(qa.id.startsWith('level4-publication-qa-')); assert.equal(owned.coinBalance, 0);
      assert.equal(await db.coinTransaction.count({ where: { userId: qa.id } }), 0);
      await db.user.delete({ where: { id: qa.id } }); // Cascades only this run's QA progress/attempt/snapshots.
    }
    same(await state(), baseline, 'Database did not return to exact post-publication baseline after QA cleanup');
    save('qa-owned-record.json', { ...qa, createdBy: 'level4-publication-browser.cjs', cleanup: 'complete', baselineRestoredExactly: true });
    check('QA records removed; all 16 table fingerprints equal post-publication baseline');
  }
}
main().catch(async e => { if (page && !page.isClosed()) await page.screenshot({ path: path.join(out, 'browser-failure.png'), fullPage: true }).catch(() => {}); save('browser-failure.json', { message: e.message, errors }); console.error(e.message); process.exitCode = 1; }).finally(async () => { try { await cleanup(); } finally { await db.$disconnect(); } });
