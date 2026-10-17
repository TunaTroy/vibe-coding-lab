// Chrome + actual Express/PostgreSQL clone. Oracles are read only in this harness,
// never exposed through the learner API. Each run creates new QA identities.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), assert = require('assert/strict');
const root = path.resolve(__dirname, '../..'), back = path.join(root, 'fullstack-todo-app-jwt-authentication');
const state = JSON.parse(fs.readFileSync(path.join(root, '.local-backups/level5-state.json')));
assert(/^todo_app_coin_test_\d+$/.test(state.name));
require(path.join(back, 'node_modules/dotenv')).config({ path: path.join(back, '.env') });
const url = new URL(process.env.DATABASE_URL); url.pathname = '/' + state.name;
const { PrismaClient } = require(path.join(back, 'node_modules/@prisma/client'));
const db = new PrismaClient({ datasources: { db: { url: url.href } } });
const { chromium } = require(path.join(root, '.local-backups/level3-uat-tools/node_modules/playwright-core'));
const run = new Date().toISOString().replace(/\D/g, ''), out = path.join(state.out, 'browser-' + run); fs.mkdirSync(out, { recursive: true });
const base = 'http://localhost:4295', apiBase = 'http://localhost:4215', journey = '/tenses/' + state.tenseId + '/levels';
const draft = JSON.parse(fs.readFileSync(path.join(root, 'docs/curriculum/present-simple-level5-draft.json'))).questions;
let browser, context, page, attempt, qaId; const checks = [], events = [], pageErrors = [];
const save = (name, data) => fs.writeFileSync(path.join(out, name), JSON.stringify(data, null, 2));
const record = (id, details = {}) => { checks.push({ id, status: 'PASS', ...details }); save('checks.json', checks); console.log('PASS ' + id); };
const screenshot = name => page.screenshot({ path: path.join(out, name + '.png'), fullPage: true, animations: 'disabled' });
const api = async (method, route, data) => { const r = await context.request.fetch(apiBase + route, { method, ...(data === undefined ? {} : { data }) }); return { status: r.status(), body: await r.json() }; };
const box = q => page.getByRole('heading', { name: q.prompt, exact: true }).locator('..');
const selected = q => box(q).locator('[data-true-false-option][aria-pressed="true"]');
const option = (q, value) => box(q).locator('[data-true-false-option="' + value + '"]');
const oracle = async q => (await db.levelAttemptQuestion.findUniqueOrThrow({ where: { id: q.id } })).correctAnswer;
async function waitAttempt(action) {
  const [r] = await Promise.all([page.waitForResponse(r => /\/api\/levels\/[^/]+\/attempts$/.test(new URL(r.url()).pathname) && r.status() === 200), action()]);
  attempt = await r.json(); await page.getByRole('heading', { name: (attempt.questions.find(q => q.answer === null) || attempt.questions.at(-1)).prompt, exact: true }).waitFor(); return attempt;
}
async function start(order) {
  await page.goto(base + journey); const card = page.getByText('LV.' + order, { exact: true }).locator('../..');
  return waitAttempt(() => card.getByRole('button', { name: /Bắt đầu|Chơi lại/ }).click());
}
async function confirm(q) {
  await box(q).getByRole('button', { name: /^(Chốt đáp án|Thử lưu lại)$/ }).click();
  await page.getByRole('button', { name: /Câu tiếp theo|Nộp bài/ }).waitFor();
}
async function choose(q, answer) {
  if (q.type === 'MULTIPLE_CHOICE') await box(q).getByRole('button').nth(answer).click();
  else if (q.type === 'FILL_BLANK') { await box(q).getByRole('textbox').fill(answer); await box(q).getByRole('textbox').press('Enter'); }
  else if (q.type === 'MATCHING') { for (let i = 0; i < answer.length; i++) { await box(q).locator('[data-matching-left="' + i + '"]').click(); await box(q).locator('[data-matching-right="' + answer[i] + '"]').click(); } await confirm(q); }
  else if (q.type === 'CLOZE') { for (let i = 0; i < answer.length; i++) { await box(q).locator('[data-cloze-token="' + answer[i] + '"]').click(); await box(q).locator('[data-cloze-blank="' + i + '"]').click(); } await confirm(q); }
  else { await option(q, answer).click(); await confirm(q); }
  await page.getByRole('button', { name: /Câu tiếp theo|Nộp bài/ }).waitFor();
}
async function finish(a, correct, { submitRetry = false, lostSubmit = false } = {}) {
  for (let i = 0; i < a.questions.length; i++) {
    const q = a.questions[i];
    if (q.answer === null) { const key = await oracle(q); await choose(q, i < correct ? key : key === 'TRUE' ? 'FALSE' : 'TRUE'); }
    if (i < 9) await page.getByRole('button', { name: /Câu tiếp theo/ }).click();
  }
  const submitUrl = apiBase + '/api/levels/attempts/' + a.id + '/submit';
  if (submitRetry) {
    await page.route(submitUrl, route => route.abort(), { times: 1 });
    await page.getByRole('button', { name: /Nộp bài/ }).click();
    await page.getByText(/Chưa thể kết nối|Không thể kết nối/).first().waitFor();
    await screenshot('submit-network-retry'); record('submit failure preserves saved attempt and exposes retry');
  }
  if (lostSubmit) {
    await page.route(submitUrl, async route => { await route.fetch(); await route.abort(); }, { times: 1 });
    await page.getByRole('button', { name: /Nộp bài/ }).click();
    await page.getByText(/Chưa thể kết nối|Không thể kết nối/).first().waitFor();
    record('lost final-submit response is recoverable without new reward');
  }
  const [response] = await Promise.all([page.waitForResponse(r => r.url() === submitUrl && r.status() === 200), page.getByRole('button', { name: /Nộp bài/ }).click()]);
  const done = await response.json(); await page.getByRole('dialog').waitFor();
  save('completed-' + a.id + '.json', done); return done;
}
async function audit(a) {
  assert.equal(a.questions.length, 10); assert.equal(a.teachingFallback, false); assert.equal(a.result, null); assert.equal(a.level.coinReward, 40);
  assert.equal(new Set(a.questions.map(q => q.questionId)).size, 10);
  const counts = { EASY: 0, MEDIUM: 0, HARD: 0 };
  for (const q of a.questions) {
    const source = draft.find(d => d.payload.passage === q.payload.passage && d.payload.statement === q.payload.statement); assert(source); counts[source.difficulty]++;
    assert.equal(await oracle(q), source.correctAnswer); assert.deepEqual(Object.keys(q.payload).sort(), ['passage', 'statement']); assert(!('review' in q)); assert(!('correctAnswer' in q));
  }
  assert.deepEqual(counts, { EASY: 1, MEDIUM: 3, HARD: 6 });
  record('quota / enum mapping / active privacy ' + a.id, { counts, questionIds: a.questions.map(q => q.questionId) });
}
async function review(done) {
  await page.getByRole('button', { name: 'XEM LẠI BÀI LÀM', exact: true }).click();
  await page.getByRole('heading', { name: /Xem lại bài làm/ }).waitFor();
  for (let i = 0; i < done.questions.length; i++) {
    const q = done.questions[i], source = draft.find(d => d.payload.statement === q.payload.statement);
    await page.getByRole('button', { name: new RegExp('^Câu ' + (i + 1) + ':') }).click();
    await page.getByLabel('Câu ' + (i + 1) + ' trên 10', { exact: true }).waitFor();
    assert.equal(q.review.correctAnswer, source.correctAnswer); assert.equal(q.review.explanation, source.payload.explanation);
    assert((await page.getByRole('region', { name: 'Giải thích ngữ pháp' }).innerText()).includes(source.payload.explanation));
    if (i === 0 || !q.review.isCorrect) await screenshot('review-' + done.result.score + '-' + i);
  }
  await page.reload(); await page.getByRole('heading', { name: /Xem lại bài làm/ }).waitFor();
  record('review all ten questions and reload ' + done.result.score);
}
async function main() {
  const [id] = await db.$queryRawUnsafe('SELECT current_database() AS database, (SELECT oid::text FROM pg_database WHERE datname=current_database()) AS oid');
  assert.equal(id.database, state.name); assert.equal(id.oid, state.restored.identity.oid);
  browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  context = await browser.newContext({ viewport: { width: 1440, height: 900 } }); page = await context.newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', e => pageErrors.push(e.message));
  page.on('request', r => { const u = new URL(r.url()); if (u.port === '4215') events.push({ method: r.method(), path: u.pathname }); });
  const credentials = { email: 'level5-browser-' + run + '@example.test', password: 'Qa!' + crypto.randomBytes(16).toString('hex') };
  fs.writeFileSync(path.join(root, '.local-backups/level5-credentials-' + run + '.json'), JSON.stringify(credentials));
  await page.goto(base + '/register'); await page.locator('input[type=email]').fill(credentials.email);
  await page.locator('input[type=password]').nth(0).fill(credentials.password); await page.locator('input[type=password]').nth(1).fill(credentials.password);
  await page.locator('form button[type=submit]').click(); await page.waitForURL('**/home');
  qaId = (await db.user.findUniqueOrThrow({ where: { email: credentials.email } })).id;
  save('environment.json', { browser: browser.version(), frontend: base, api: apiBase, database: id, userId: qaId });
  assert.equal((await api('POST', '/api/levels/' + state.level5Id + '/attempts', {})).status, 403);
  record('fresh learner cannot open Level 5');
  for (const order of [1, 2, 3, 4]) {
    const a = await start(order); const done = await finish(a, 10); assert.equal(done.result.score, 100); assert.equal(done.result.coinAwarded, [10, 15, 20, 30][order - 1]);
    record('real UI regression Level ' + order, { score: done.result.score, coin: done.result.coinAwarded });
  }
  const boss = (await db.bossCheckpoint.findFirstOrThrow({ where: { tenseId: state.tenseId, groupIndex: 1 } }));
  assert.equal((await api('GET', '/api/bosses/' + boss.id)).body.unlocked, false);
  let a = await start(5); await audit(a); let q = a.questions[0]; const key = await oracle(q), wrong = key === 'TRUE' ? 'FALSE' : 'TRUE';
  await option(q, wrong).click(); await option(q, key).click(); assert.equal(await selected(q).getAttribute('data-true-false-option'), key);
  assert.equal((await db.levelAttemptQuestion.findUniqueOrThrow({ where: { id: q.id } })).submittedAnswer, null);
  await box(q).getByRole('button', { name: 'Bỏ lựa chọn' }).click(); assert.equal(await selected(q).count(), 0); await option(q, key).click();
  a = await waitAttempt(() => page.reload()); assert.equal(await selected(q).getAttribute('data-true-false-option'), key);
  await page.goto(base + journey); a = await start(5); assert.equal(await selected(q).getAttribute('data-true-false-option'), key);
  record('edit, clear, refresh and leave/return retain unconfirmed draft and same attempt');
  for (const [name, width, height] of [['desktop', 1440, 900], ['tablet', 768, 1024], ['mobile', 390, 844]]) {
    await page.setViewportSize({ width, height });
    const layout = await box(q).getByRole('button').evaluateAll(nodes => ({ sizes: nodes.map(n => ({ width: n.getBoundingClientRect().width, height: n.getBoundingClientRect().height })), overflow: document.documentElement.scrollWidth > innerWidth }));
    assert(layout.sizes.every(s => s.width >= 43.9 && s.height >= 43.9)); assert(!layout.overflow); await screenshot(name); record('layout ' + name, layout);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  const saveUrl = apiBase + '/api/levels/attempts/' + a.id + '/answers';
  await page.route(saveUrl, route => route.abort(), { times: 1 }); await box(q).getByRole('button', { name: 'Chốt đáp án', exact: true }).click();
  await box(q).getByRole('button', { name: 'Thử lưu lại', exact: true }).waitFor(); assert.equal(await selected(q).getAttribute('data-true-false-option'), key); await screenshot('save-error-retry');
  record('save network failure preserves choice and exposes explicit retry');
  let release; const delay = new Promise(r => { release = r; });
  await page.route(saveUrl, async route => { await delay; await route.continue(); }, { times: 1 });
  const beforePuts = events.filter(e => e.method === 'PUT').length;
  await box(q).getByRole('button', { name: 'Thử lưu lại' }).dblclick();
  await page.getByText('Đang lưu đáp án...', { exact: true }).waitFor(); await screenshot('saving'); assert(await option(q, key).isDisabled());
  release(); await page.getByRole('button', { name: /Câu tiếp theo/ }).waitFor(); assert.equal(events.filter(e => e.method === 'PUT').length - beforePuts, 1);
  record('saving feedback and double-confirm send once');
  await page.getByRole('button', { name: /Câu tiếp theo/ }).click(); q = a.questions[1]; await option(q, await oracle(q)).click();
  await page.route(saveUrl, async route => { await route.fetch(); await route.abort(); }, { times: 1 });
  await box(q).getByRole('button', { name: 'Chốt đáp án', exact: true }).click(); await box(q).getByRole('button', { name: 'Thử lưu lại' }).waitFor();
  a = await waitAttempt(() => page.reload()); assert.notEqual(a.questions[1].answer, null);
  assert.equal(await page.locator('[data-true-false-option][aria-pressed="true"]').count(), 0);
  record('lost save response: server answer wins on refresh and next unanswered question opens');
  // Complete this interaction attempt without special helper's fixed ten-question loop.
  for (let i = 2; i < 10; i++) { q = a.questions[i]; await choose(q, i < 6 ? await oracle(q) : (await oracle(q)) === 'TRUE' ? 'FALSE' : 'TRUE'); if (i < 9) await page.getByRole('button', { name: /Câu tiếp theo/ }).click(); }
  const [submit] = await Promise.all([page.waitForResponse(r => r.url().endsWith('/' + a.id + '/submit') && r.status() === 200), page.getByRole('button', { name: /Nộp bài/ }).click()]);
  let done = await submit.json(); await page.getByRole('dialog').waitFor(); assert.equal(done.result.score, 60); assert.equal(done.result.stars, 0); assert.equal(done.result.coinAwarded, 0); await screenshot('result-60');
  assert.equal((await api('GET', '/api/bosses/' + boss.id)).body.unlocked, false); record('6/10 fails, zero stars/Coin, Boss remains locked'); await review(done);
  for (const [runIndex, correct] of [7, 8, 9, 10, 10].entries()) {
    a = await start(5); await audit(a); done = await finish(a, correct, { submitRetry: correct === 7, lostSubmit: correct === 10 && runIndex === 3 });
    assert.equal(done.result.score, correct * 10); assert.equal(done.result.stars, correct >= 9 ? 3 : 2); assert.equal(done.result.coinAwarded, runIndex === 3 ? 40 : 0);
    await screenshot('result-' + correct + '-' + runIndex); record('score/stars/reward run ' + runIndex, done.result);
    const repeated = await api('POST', '/api/levels/attempts/' + done.id + '/submit', {}); assert.equal(repeated.status, 200); assert.deepEqual(repeated.body.result, done.result);
    assert.equal((await api('GET', '/api/bosses/' + boss.id)).body.unlocked, true);
    if (correct === 7 || correct === 10) await review(done);
  }
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: qaId } })).coinBalance, 115);
  assert.equal(await db.coinConquestClaim.count({ where: { userId: qaId, targetId: state.level5Id } }), 1);
  record('Level 5 first perfect +40 exactly once; balance 75 -> 115; pass at 70 opens separate Boss');
  // Verify logout clears TFNG drafts before another real user signs in.
  a = await start(5); q = a.questions[0]; await option(q, 'NOT_GIVEN').click();
  assert(await page.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('vibe.true-false-draft.v1:'))));
  await page.getByRole('button', { name: /Đăng xuất/ }).first().click(); await page.waitForURL('**/login');
  assert.equal(await page.evaluate(() => Object.keys(localStorage).filter(k => /vibe\.(true-false|cloze|matching)-draft/.test(k)).length), 0);
  record('logout clears all shared draft namespaces');
  await page.locator('input[type=email]').fill(credentials.email); await page.locator('input[type=password]').fill(credentials.password); await page.locator('form button[type=submit]').click(); await page.waitForURL('**/home');
  a = await start(5); assert.equal(await page.locator('[data-true-false-option][aria-pressed="true"]').count(), 0); record('login resumes server attempt without logged-out local draft');
  assert.equal(pageErrors.length, 0); save('events.json', { events, pageErrors });
  save('summary.json', { status: 'PASS', checks: checks.length, userId: qaId, output: out, finalCoin: 115, bossUnlocked: true, sourceDatabaseUsed: false });
  fs.writeFileSync(path.join(state.out, 'latest-browser.json'), JSON.stringify({ out, status: 'PASS', userId: qaId }, null, 2));
}
main().catch(async e => { save('failure.json', { message: e.message, stack: e.stack, pageErrors }); if (page) await screenshot('failure').catch(() => {}); console.error(e.message); process.exitCode = 1; }).finally(async () => { if (browser) await browser.close(); await db.$disconnect(); });
