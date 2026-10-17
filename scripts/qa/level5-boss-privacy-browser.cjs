const fs = require('fs'), path = require('path'), assert = require('assert/strict'), crypto = require('crypto');
const root = path.resolve(__dirname, '../..'), back = path.join(root, 'fullstack-todo-app-jwt-authentication');
const state = JSON.parse(fs.readFileSync(path.join(root, '.local-backups/level5-state.json')));
const latest = JSON.parse(fs.readFileSync(path.join(state.out, 'latest-browser.json'))), run = path.basename(latest.out).replace('browser-', '');
const credentials = JSON.parse(fs.readFileSync(path.join(root, '.local-backups/level5-credentials-' + run + '.json')));
require(path.join(back, 'node_modules/dotenv')).config({ path: path.join(back, '.env') });
const url = new URL(process.env.DATABASE_URL); assert(/^todo_app_coin_test_\d+$/.test(state.name)); url.pathname = '/' + state.name;
const { PrismaClient } = require(path.join(back, 'node_modules/@prisma/client')), db = new PrismaClient({ datasources: { db: { url: url.href } } });
const { chromium } = require(path.join(root, '.local-backups/level3-uat-tools/node_modules/playwright-core'));
const out = path.join(state.out, 'boss-privacy-' + Date.now()); fs.mkdirSync(out, { recursive: true });
const base = 'http://localhost:4295', apiBase = 'http://localhost:4215', checks = []; let browser, context, page;
const record = (id, data = {}) => { checks.push({ id, status: 'PASS', ...data }); fs.writeFileSync(path.join(out, 'checks.json'), JSON.stringify(checks, null, 2)); console.log('PASS ' + id); };
const api = async (method, route, data) => { const r = await context.request.fetch(apiBase + route, { method, ...(data === undefined ? {} : { data }) }); return { status: r.status(), body: await r.json() }; };
const shot = name => page.screenshot({ path: path.join(out, name + '.png'), fullPage: true, animations: 'disabled' });
async function login() { await page.goto(base + '/login'); await page.locator('input[type=email]').fill(credentials.email); await page.locator('input[type=password]').fill(credentials.password); await page.locator('form button[type=submit]').click(); await page.waitForURL('**/home'); }
async function main() {
  const [id] = await db.$queryRawUnsafe('SELECT current_database() AS database, (SELECT oid::text FROM pg_database WHERE datname=current_database()) AS oid');
  assert.equal(id.database, state.name); assert.equal(id.oid, state.restored.identity.oid);
  browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); page = await context.newPage(); page.setDefaultTimeout(15000); await login();
  const active = (await api('POST', '/api/levels/' + state.level5Id + '/attempts', {})).body;
  const all = await db.question.findMany({ where: { levelId: state.level5Id } });
  for (const [method, route, data] of [['GET', 'questions'], ['POST', 'submit', { answers: all.map(q => ({ questionId: q.id, answer: 'TRUE' })) }]]) {
    const r = await api(method, '/api/levels/' + state.level5Id + '/' + route, data); assert.equal(r.status, 410); assert.deepEqual(Object.keys(r.body), ['message']);
  }
  assert.equal((await api('GET', '/api/levels/attempts/' + active.id)).body.status, 'ACTIVE');
  record('actual teaching-enabled backend closes legacy GET and valid POST during ACTIVE Level 5');
  const boss = await db.bossCheckpoint.findFirstOrThrow({ where: { tenseId: state.tenseId, groupIndex: 1 } });
  await page.goto(base + '/bosses/' + boss.id);
  for (let replay = 0; replay < 2; replay++) {
    const [start] = await Promise.all([page.waitForResponse(r => r.url() === apiBase + '/api/bosses/' + boss.id + '/attempts' && r.status() === 200), page.getByRole('button', { name: replay ? 'Đánh lại' : /BẮT ĐẦU TRẬN ĐẤU/ }).click()]);
    const a = await start.json(); let q = a.currentQuestion, feedback;
    const rows = await db.bossAttemptQuestion.findMany({ where: { attemptId: a.id } });
    const counts = Object.values(rows.reduce((m, r) => { m[r.sourceLevelId] = (m[r.sourceLevelId] || 0) + 1; return m; }, {})); assert.deepEqual(counts.sort(), [2, 2, 2, 2, 2]);
    for (let i = 0; i < 10; i++) {
      assert(!('correctAnswer' in q)); assert(!('explanation' in q.payload));
      const key = rows.find(r => r.id === q.id).correctAnswer;
      const box = page.getByRole('heading', { name: q.prompt, exact: true }).locator('..'); await box.waitFor();
      if (q.type === 'MULTIPLE_CHOICE') await box.getByRole('button').nth(key).click();
      else if (q.type === 'FILL_BLANK') await box.getByRole('textbox').fill(key);
      else if (q.type === 'MATCHING') for (let j = 0; j < key.length; j++) { await box.locator('[data-matching-left="' + j + '"]').click(); await box.locator('[data-matching-right="' + key[j] + '"]').click(); }
      else if (q.type === 'CLOZE') for (let j = 0; j < key.length; j++) { await box.locator('[data-cloze-token="' + key[j] + '"]').click(); await box.locator('[data-cloze-blank="' + j + '"]').click(); }
      else {
        const wrong = key === 'TRUE' ? 'FALSE' : 'TRUE'; await box.locator('[data-true-false-option="' + wrong + '"]').click(); await box.locator('[data-true-false-option="' + key + '"]').click();
        assert.equal(await box.getByRole('button', { name: 'Chốt đáp án', exact: true }).count(), 0);
        record('Boss TFNG remains editable with one parent confirmation', { replay, position: i + 1 });
      }
      const [res] = await Promise.all([page.waitForResponse(r => r.url() === apiBase + '/api/boss-attempts/' + a.id + '/answers' && r.status() === 200), page.getByRole('button', { name: /XÁC NHẬN ĐÁP ÁN/ }).click()]);
      feedback = await res.json(); assert.equal(feedback.isCorrect, true);
      if (i < 9) { q = feedback.nextQuestion; await page.getByRole('button', { name: /CÂU TIẾP THEO/ }).click(); }
    }
    assert.equal(feedback.result.score, 10); assert.equal(feedback.result.coinAwarded, replay === 0 ? 60 : 0);
    await page.getByRole('button', { name: 'TIẾP TỤC HÀNH TRÌNH' }).waitFor(); await shot('boss-perfect-' + replay);
    record('Boss full browser perfect ' + replay, feedback.result);
  }
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: latest.userId } })).coinBalance, 175);
  assert.equal(await db.coinConquestClaim.count({ where: { userId: latest.userId, targetId: boss.id } }), 1);
  record('Boss reward stays separate: +60 once, repeat +0, total QA balance 175');
  await page.goto(base + '/play/' + state.level5Id);
  await page.locator('[data-true-false-option="TRUE"]').click();
  assert(await page.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('vibe.true-false-draft.v1:'))));
  await context.addCookies([{ name: 'token', value: 'invalid-test-token', domain: 'localhost', path: '/' }]);
  await page.reload(); await page.waitForURL('**/login');
  assert.equal(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('vibe.true-false-draft.v1:')).length), 0);
  record('real invalid-cookie 401 hides gameplay and clears TFNG draft');
  const other = { email: 'level5-other-' + Date.now() + '@example.test', password: 'Qa!' + crypto.randomBytes(16).toString('hex') };
  await page.goto(base + '/register'); await page.locator('input[type=email]').fill(other.email); await page.locator('input[type=password]').nth(0).fill(other.password); await page.locator('input[type=password]').nth(1).fill(other.password); await page.locator('form button[type=submit]').click(); await page.waitForURL('**/home');
  assert.equal((await api('GET', '/api/levels/attempts/' + active.id)).status, 404);
  assert.equal((await api('PUT', '/api/levels/attempts/' + active.id + '/answers', { questionId: active.questions[0].id, answer: 'TRUE' })).status, 404);
  assert.equal((await api('POST', '/api/levels/attempts/' + active.id + '/submit', {})).status, 404);
  assert.equal((await api('POST', '/api/levels/' + state.level5Id + '/attempts', {})).status, 403);
  record('new real account has no stale draft and cannot read/save/submit another user attempt or unlock Level 5');
  fs.writeFileSync(path.join(state.out, 'latest-boss-privacy.json'), JSON.stringify({ out, status: 'PASS', checks: checks.length }, null, 2));
}
main().catch(async e => { fs.writeFileSync(path.join(out, 'failure.json'), JSON.stringify({ message: e.message, stack: e.stack }, null, 2)); if (page) await shot('failure').catch(() => {}); console.error(e.message); process.exitCode = 1; }).finally(async () => { if (browser) await browser.close(); await db.$disconnect(); });
