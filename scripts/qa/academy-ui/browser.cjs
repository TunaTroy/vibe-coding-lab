// Full built app, isolated HTTP fixtures. No backend or database is started.
// Uses the Playwright installation already available in this workspace.
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert/strict');
const root = path.resolve(__dirname, '../../..');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || path.join(root, '.local-backups/level3-uat-tools/node_modules/playwright-core'));
const mode = process.argv[2] || 'after';
const dist = path.join(root, mode === 'baseline' ? '.local-backups/academy-ui-baseline/dist' : 'frontend/dist');
const out = path.join(root, 'docs/qa/academy-ui-20261017', mode);
fs.mkdirSync(out, { recursive: true });
const types = ['MULTIPLE_CHOICE', 'FILL_BLANK', 'MATCHING', 'CLOZE', 'TRUE_FALSE_NOT_GIVEN'];
const names = ['Chọn đáp án', 'Điền từ', 'Nối câu', 'Điền đoạn văn', 'Đọc và chọn nhận định'];
const payloads = [
  { options: ['plays football with her friends after school', 'play football with her friends after school', 'playing football with her friends after school', 'played football with her friends after school'] },
  { sentence: 'Mai ___ football with her friends after school.', hint: 'Chú ý chủ ngữ của câu.' },
  { left: ['Mai plays football after school.', 'We read books in the school library.', 'He walks to the stadium with his brother.', 'They practise English together every Friday.'], right: ['Chúng tôi đọc sách ở thư viện trường.', 'Các bạn luyện tiếng Anh cùng nhau mỗi thứ Sáu.', 'Mai chơi bóng đá sau giờ học.', 'Bạn ấy đi bộ đến sân vận động cùng anh trai.'] },
  { segments: ['Every afternoon, Mai ', ' football with her classmates. Her brother ', ' books in the library. They ', ' English together after dinner.'], bank: ['read', 'plays', 'reads', 'practise', 'playing'] },
  { passage: 'Mai is a student at the football academy. She walks to school with her brother every morning. After school, she practises football with her friends. On Fridays, the team reads English stories in the library. Their teacher helps them understand new words. Mai enjoys learning with her team because everyone can ask questions and share ideas.', statement: 'Mai and her teammates read English stories on Fridays.' },
];
const answers = [0, 'plays', [2, 0, 3, 1], [1, 2, 3], 'TRUE'];
const user = { id: 'ui-learner', email: 'NguyenMinhAnhTenHocVienRatDaiDeKiemTraGiaoDien@example.test', role: 'STUDENT', coinBalance: 1234567890 };
const levels = types.map((type, i) => ({ id: 'l' + (i + 1), type: 'LEVEL', order: i + 1, name: names[i], tenseId: 't1', tenseName: 'Present Simple', unlocked: true, isUnlocked: true, starsEarned: i < 2 ? 3 : 0, passScore: 70, coinReward: 40 }));
const boss = { id: 'b1', name: 'Người gác ngữ pháp', tenseId: 't1', type: 'BOSS', groupIndex: 1, sourceStart: 1, sourceEnd: 5, passThreshold: 7, unlocked: true, passed: false, bestStars: 0, bestScore: 0 };
const clone = x => JSON.parse(JSON.stringify(x));
const question = (order, pos) => ({ id: `q${order}-${pos}`, questionId: `source-${order}-${pos}`, type: types[order - 1], position: pos, prompt: `${names[order - 1]} · Câu ${pos}`, payload: clone(payloads[order - 1]), answer: null });
const makeAttempt = order => ({ id: 'a' + order, status: 'ACTIVE', teachingFallback: false, level: levels[order - 1], questions: Array.from({ length: 10 }, (_, i) => question(order, i + 1)), result: null });
const complete = (a, passed = true) => ({ ...clone(a), status: 'COMPLETED', result: { score: passed ? 100 : 60, stars: passed ? 3 : 0, passed, coinAwarded: passed ? 40 : 0, coinReason: passed ? 'FIRST_PERFECT' : 'NOT_PERFECT' }, questions: a.questions.map((q, i) => ({ ...q, answer: q.answer ?? answers[a.level.order - 1], review: { isCorrect: passed || i < 6, correctAnswer: answers[a.level.order - 1], explanation: 'Đây là lời giải fixture dùng riêng cho kiểm thử giao diện. Chủ ngữ và động từ cần phù hợp với nhau.' } })) });
const players = [1, 2, 3, 4].map(rank => ({ rank, name: rank === 1 ? 'Nguyễn Minh Anh với tên hiển thị dài để kiểm tra xuống dòng trên điện thoại' : 'Học viên ' + rank, coins: 1234567890 - rank, stars: 300, isCurrentUser: rank === 4 }));
const checks = [], screenshots = [], requests = [], issues = [], pageErrors = [], contrast = [], targets = [];
function save(name, value) { fs.writeFileSync(path.join(out, name), JSON.stringify(value, null, 2)); }
function record(name, details) { checks.push({ name, status: 'PASS', ...details }); console.log('PASS ' + name); }
let browser, context, page;
const state = { authenticated: true, attempts: {}, failSave: false, failSubmit: false, delay: 0, listState: '', bossPosition: 1, bossComplete: false, bossLocked: false };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const resolved = path.resolve(dist, '.' + decodeURIComponent(url.pathname));
  const file = resolved.startsWith(dist + path.sep) && fs.existsSync(resolved) && fs.statSync(resolved).isFile() ? resolved : path.join(dist, 'index.html');
  res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' })[path.extname(file)] || 'application/octet-stream');
  res.end(fs.readFileSync(file));
});
const base = 'http://127.0.0.1:4350';
async function shot(name) {
  const width = page.viewportSize().width;
  await page.evaluate(() => document.fonts.ready);
  const file = `${width}-${name}.png`;
  await page.screenshot({ path: path.join(out, file), fullPage: true, animations: 'disabled' });
  const overflow = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth, elements: [...document.querySelectorAll('h1,h2,h3,p,button,input,blockquote')].filter(e => e.getBoundingClientRect().width && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).slice(0, 12).map(e => ({ tag: e.tagName, text: e.textContent.slice(0, 90) })) }));
  if (overflow.scroll > width || overflow.elements.length) issues.push({ name, width, ...overflow });
  screenshots.push({ file, viewport: page.viewportSize(), route: new URL(page.url()).pathname, state: name, overflow });
  const audit = await page.evaluate(() => {
    const rgba = s => { const a = s.match(/[\d.]+/g)?.map(Number); return a?.length >= 3 ? [a[0], a[1], a[2], a[3] ?? 1] : [0, 0, 0, 0]; };
    const blend = (a, b) => a.slice(0, 3).map((v, i) => v * a[3] + b[i] * (1 - a[3]));
    const luminance = rgb => rgb.map(c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }).reduce((v, c, i) => v + c * [.2126, .7152, .0722][i], 0);
    const samples = [], smallTargets = [];
    for (const e of document.querySelectorAll('p,span,h1,h2,h3,label,button,a,summary,input')) {
      if (!e.getClientRects().length || e.closest('[aria-hidden="true"], [aria-hidden=""]')) continue;
      const style = getComputedStyle(e), rect = e.getBoundingClientRect();
      if (style.visibility === 'hidden' || !rect.width || !rect.height) continue;
      if (e.matches('button,a,input,summary') && !e.disabled && (rect.height < 43 || rect.width < 43)) smallTargets.push({ tag: e.tagName, text: e.textContent.trim().slice(0, 60), width: rect.width, height: rect.height });
      const placeholder = e.matches('input[placeholder]') && !e.value;
      if (!placeholder && ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const chain = []; let parent = e;
      while (parent) { chain.unshift(parent); parent = parent.parentElement; }
      if (chain.some(n => getComputedStyle(n).backgroundImage !== 'none' || Number(getComputedStyle(n).opacity) !== 1)) continue;
      let bg = [255, 255, 255]; for (const node of chain) bg = blend(rgba(getComputedStyle(node).backgroundColor), bg);
      const textStyle = placeholder ? getComputedStyle(e, '::placeholder') : style;
      const fg = blend(rgba(textStyle.color), bg), l1 = luminance(fg), l2 = luminance(bg);
      const ratio = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
      const large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && Number(style.fontWeight) >= 700);
      samples.push({ text: (placeholder ? e.placeholder : e.textContent.trim()).slice(0, 70), placeholder, foreground: fg.map(Math.round), background: bg.map(Math.round), ratio: +ratio.toFixed(2), required: large ? 3 : 4.5, pass: ratio >= (large ? 3 : 4.5) });
    }
    return { samples, smallTargets };
  });
  contrast.push({ name, width, ...audit });
  if (audit.smallTargets.length) targets.push({ name, width, targets: audit.smallTargets });
}
async function go(route) { await page.goto(base + route); await page.waitForTimeout(80); }
function box() { return page.locator('.quiz-question').count().then(n => n ? page.locator('.quiz-question') : page.getByRole('heading', { name: /· Câu/ }).locator('..')); }
async function choose(order, full = true) {
  const q = await box();
  if (order === 1) await q.getByRole('button').first().click();
  if (order === 2) { const input = q.getByRole('textbox'); await input.fill(' Plays '); if (full) await input.press('Enter'); }
  if (order === 3) for (let i = 0; i < (full ? 4 : 1); i++) { await q.locator(`[data-matching-left="${i}"]`).click(); await q.locator(`[data-matching-right="${answers[2][i]}"]`).click(); }
  if (order === 4) for (let i = 0; i < (full ? 3 : 1); i++) { await q.locator(`[data-cloze-token="${answers[3][i]}"]`).click(); await q.locator(`[data-cloze-blank="${i}"]`).click(); }
  if (order === 5) await q.locator('[data-true-false-option="TRUE"]').click();
}
const next = () => page.getByRole('button', { name: /Câu tiếp theo|Nộp bài/ });
async function confirm(order) { if (order >= 3) await page.getByRole('button', { name: /^(Chốt đáp án|Thử lưu lại)$/ }).click(); }
async function waitSaved() { await next().waitFor(); }
function bossAttempt() {
  const pos = state.bossPosition;
  return { id: 'ba1', bossId: 'b1', status: state.bossComplete ? 'COMPLETED' : 'ACTIVE', bossHp: state.bossComplete ? 0 : 100 - (pos - 1) * 10, currentPosition: pos, totalQuestions: 10, correctCount: pos - 1, currentQuestion: question(((pos - 1) % 5) + 1, pos), result: state.bossComplete ? { passed: true, score: 10, stars: 3, coinAwarded: 60, coinReason: 'FIRST_PERFECT', bossHp: 0 } : null };
}
async function routeApi(route) {
  const req = route.request(), url = new URL(req.url()), p = url.pathname.replace(/\/$/, ''), method = req.method();
  const body = req.postDataJSON();
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': base, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, PUT' } });
  const api = p.startsWith('/api/') || p.startsWith('/auth/') || p === '/todos';
  if (!api) { if (url.origin === base) return route.continue(); return route.abort(); }
  requests.push({ method, path: p, body });
  let data, status = 200;
  if (state.delay) await new Promise(r => setTimeout(r, state.delay));
  if (p === '/auth/me') { data = state.authenticated ? { user } : { message: 'Unauthorized.' }; status = state.authenticated ? 200 : 401; }
  else if (p === '/auth/login' || p === '/auth/register') { data = { message: 'Thông tin đăng nhập chưa đúng.' }; status = 400; }
  else if (p === '/api/levels') data = { levels };
  else if (p === '/api/tenses') data = { tenses: state.listState === 'empty' ? [] : [{ id: 't1', name: 'Present Simple', order: 1, isUnlocked: true }, { id: 't2', name: 'Present Continuous', order: 2, isUnlocked: false }] };
  else if (p === '/api/tenses/t1/journey') data = { tense: { id: 't1', name: 'Present Simple' }, nodes: [...levels.slice(0, 5), boss, { ...levels[4], id: 'l6', order: 6, name: 'Bài học tiếp theo', unlocked: false, starsEarned: 0 }] };
  else if (p === '/api/levels/attempts/completed/t1') data = [{ id: 'a1', levelId: 'l1', score: 100, completedAt: '2026-10-17T00:00:00Z' }];
  else if (p === '/api/leaderboard') data = { players: state.listState === 'empty' ? [] : players };
  else if (/\/api\/levels\/l\d\/attempts$/.test(p)) { const order = Number(p.match(/l(\d)\/attempts/)[1]); if (!state.attempts[order] || state.attempts[order].status === 'COMPLETED') state.attempts[order] = makeAttempt(order); data = state.attempts[order]; }
  else if (/\/api\/levels\/attempts\/a\d\/answers$/.test(p)) { const order = Number(p.match(/a(\d)\/answers/)[1]); if (state.failSave) { state.failSave = false; return route.abort(); } const q = state.attempts[order].questions.find(q => q.id === body.questionId); assert(q); q.answer = clone(body.answer); data = { saved: true }; }
  else if (/\/api\/levels\/attempts\/a\d\/submit$/.test(p)) { const order = Number(p.match(/a(\d)\/submit/)[1]); if (state.failSubmit) { state.failSubmit = false; return route.abort(); } state.attempts[order] = complete(state.attempts[order]); data = state.attempts[order]; }
  else if (/\/api\/levels\/attempts\/a\d$/.test(p)) data = state.attempts[Number(p.at(-1))];
  else if (p === '/api/bosses/b1') data = { ...boss, unlocked: !state.bossLocked };
  else if (p === '/api/bosses/b1/attempts') { if (state.bossComplete) { state.bossPosition = 1; state.bossComplete = false; } data = bossAttempt(); }
  else if (p === '/api/boss-attempts/ba1') data = bossAttempt();
  else if (p === '/api/boss-attempts/ba1/answers') {
    if (state.failSave) { state.failSave = false; return route.abort(); }
    const pos = state.bossPosition; state.bossPosition++; state.bossComplete = pos === 10;
    data = { isCorrect: true, questionNumber: pos, correctAnswer: answers[(pos - 1) % 5], explanation: 'Lời giải Boss chỉ xuất hiện sau khi xác nhận.', bossHpBefore: 110 - pos * 10, bossHpAfter: 100 - pos * 10, correctCount: pos, nextQuestion: state.bossComplete ? null : bossAttempt().currentQuestion, result: state.bossComplete ? bossAttempt().result : null };
  }
  else if (p === '/todos') data = { todos: [] };
  else throw new Error('Unmocked API request: ' + p);
  if (state.listState === 'error' && ['/api/tenses', '/api/leaderboard'].includes(p)) { status = 500; data = { message: 'Fixture error' }; }
  return route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': base, 'access-control-allow-credentials': 'true' }, body: JSON.stringify(data) });
}
async function levelRegression(order) {
  state.attempts[order] = makeAttempt(order);
  await go('/play/l' + order); await page.getByRole('heading', { name: `${names[order - 1]} · Câu 1`, exact: true }).waitFor();
  const start = requests.filter(r => r.path.endsWith('/answers')).length;
  if (order >= 3) {
    await choose(order, false);
    assert.equal(requests.filter(r => r.path.endsWith('/answers')).length, start, 'draft must not save');
    await page.reload(); await page.getByRole('heading', { name: /· Câu 1/ }).waitFor();
    if (order === 3) assert((await page.locator('[data-matching-left="0"]').innerText()).includes(payloads[2].right[2]));
    if (order === 4) assert((await page.locator('[data-cloze-blank="0"]').innerText()).includes('plays'));
    if (order === 5) assert.equal(await page.locator('[data-true-false-option="TRUE"]').getAttribute('aria-pressed'), 'true');
    record('draft reload level ' + order);
  }
  if (order === 2) {
    await choose(order, false);
    assert.equal(requests.filter(r => r.path.endsWith('/answers')).length, start, 'typing must not save');
    assert.equal(await page.getByRole('textbox').inputValue(), ' Plays ');
    await page.getByRole('textbox').evaluate(e => { window.__qaInput = e; });
    await page.setViewportSize({ width: 768, height: 900 });
    await page.setViewportSize({ width: 390, height: 844 });
    assert(await page.getByRole('textbox').evaluate(e => e === window.__qaInput && e === document.activeElement));
    assert.equal(requests.filter(r => r.path.endsWith('/answers')).length, start, 'responsive resize must not blur/save');
    await shot('fill-focused');
    record('fill typing keeps focus and DOM value without save');
  }
  state.failSave = true;
  // A new full Cloze selection must clear the restored first blank first.
  if (order === 4) await page.locator('[data-cloze-blank="0"]').click();
  await choose(order); await confirm(order); await page.getByRole('alert').first().waitFor();
  await shot('level-' + order + '-save-error');
  assert.equal(state.attempts[order].questions[0].answer, null);
  if (order >= 3) await confirm(order); else await choose(order);
  await waitSaved();
  assert.deepEqual(state.attempts[order].questions[0].answer, answers[order - 1]);
  const q = await box(); assert(await q.locator('button:disabled,input:disabled').count() > 0);
  const savedRequests = requests.filter(r => r.path.endsWith('/answers')).length;
  assert.equal(savedRequests - start, 2, 'one failed and one successful save only');
  await shot('level-' + order + '-saved');
    await page.reload(); await page.getByRole('heading', { name: /· Câu 2/ }).waitFor();
  for (let pos = 2; pos <= 10; pos++) {
    await choose(order); await confirm(order); await waitSaved();
    if (pos < 10) await next().click();
  }
  state.failSubmit = true;
  await next().click(); await page.getByRole('alert').first().waitFor();
  await shot('level-' + order + '-submit-error');
  await next().click(); await page.getByRole('dialog').waitFor();
  await shot('level-' + order + '-result');
  assert.equal(state.attempts[order].result.score, 100);
  assert.equal(state.attempts[order].result.stars, 3);
  assert.equal(state.attempts[order].result.coinAwarded, 40);
  if (mode !== 'baseline') {
    assert(await page.getByRole('dialog').evaluate(e => e.contains(document.activeElement)), 'initial modal focus');
    for (let i = 0; i < 7; i++) { await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab'); assert(await page.getByRole('dialog').evaluate(e => e.contains(document.activeElement))); }
  }
  await page.getByRole('button', { name: /xem lại bài làm/i }).click();
  await page.getByRole('region', { name: 'Giải thích ngữ pháp' }).waitFor();
  await shot('level-' + order + '-review');
  await page.getByRole('button', { name: /^Câu 10:/ }).click();
  await page.reload(); await page.getByLabel('Câu 10 trên 10', { exact: true }).waitFor();
  await page.getByRole('button', { name: /← Kết quả/ }).click(); await page.getByRole('dialog').waitFor();
  await page.getByRole('button', { name: /(?:Chơi|Làm) lại level này/ }).click();
  await page.getByRole('heading', { name: /· Câu 1/ }).waitFor();
  record('level ' + order + ': exact save, lock, restore, ten questions, submit retry, result, review and replay');
}
async function main() {
  await new Promise(resolve => server.listen(4350, '127.0.0.1', resolve));
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.route('**/*', routeApi);
  await context.addInitScript(() => { let seed = 123; Math.random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646; });
  page = await context.newPage(); page.setDefaultTimeout(10000); page.on('pageerror', e => pageErrors.push(e.message));
  for (let order = 1; order <= 5; order++) await levelRegression(order);
  // Boss: all renderers, explicit confirmation, retry, resume and ten answers.
  await go('/bosses/b1'); await page.getByRole('button', { name: /BẮT ĐẦU TRẬN ĐẤU|Bắt đầu trận đấu/ }).click();
  for (let pos = 1; pos <= 10; pos++) {
    const order = (pos - 1) % 5 + 1;
    await page.getByRole('heading', { name: new RegExp('· Câu ' + pos + '$') }).waitFor();
    const count = requests.filter(r => r.path.includes('/boss-attempts/') && r.method === 'POST').length;
    await choose(order);
    assert.equal(requests.filter(r => r.path.includes('/boss-attempts/') && r.method === 'POST').length, count);
    assert.equal(await page.getByText('Lời giải Boss chỉ xuất hiện sau khi xác nhận.').count(), 0);
    if (pos === 1) { state.failSave = true; await page.getByRole('button', { name: /XÁC NHẬN ĐÁP ÁN|Xác nhận đáp án/ }).click(); await page.getByRole('alert').waitFor(); await shot('boss-save-error'); }
    await page.getByRole('button', { name: /XÁC NHẬN ĐÁP ÁN|Xác nhận đáp án/ }).click();
    if (pos < 10) { await page.getByText('Lời giải Boss chỉ xuất hiện sau khi xác nhận.').waitFor(); await page.getByRole('button', { name: /CÂU TIẾP THEO|Câu tiếp theo/ }).click(); }
    if (pos === 5) { await page.reload(); await page.getByRole('heading', { name: /· Câu 6$/ }).waitFor(); }
  }
  await page.getByRole('heading', { name: /CHIẾN THẮNG|Chiến thắng/ }).waitFor(); await shot('boss-result');
  record('Boss all five types: no save before confirm, retry, feedback timing, resume and result');
  const behavior = requests.filter(r => /\/answers$|\/submit$/.test(r.path));
  save('behavior.json', behavior);
  if (mode !== 'baseline') assert.deepEqual(behavior, JSON.parse(fs.readFileSync(path.join(out, '../baseline/behavior.json'))), 'baseline/after payload sequence');
  record('request payload sequence', { writes: behavior.length });
  state.attempts[1] = makeAttempt(1);
  await go('/play/l1'); await page.getByRole('heading', { name: /· Câu 1/ }).waitFor();
  let count = requests.filter(r => r.path.endsWith('/answers')).length;
  state.delay = 250;
  await (await box()).getByRole('button').first().evaluate(e => { e.click(); e.click(); });
  if (mode !== 'baseline') { await page.getByText('Đang lưu đáp án...', { exact: true }).waitFor(); assert.equal(await page.getByText('Đã lưu đáp án.', { exact: true }).count(), 0); }
  await shot('mc-saving'); await waitSaved(); state.delay = 0;
  assert.equal(requests.filter(r => r.path.endsWith('/answers')).length - count, 1);
  state.attempts[1].questions.forEach(q => { q.answer = 0; });
  await page.reload(); await next().waitFor();
  count = requests.filter(r => r.path.endsWith('/submit')).length;
  state.delay = 250; await next().evaluate(e => { e.click(); e.click(); });
  await page.getByRole('dialog').waitFor(); state.delay = 0;
  assert.equal(requests.filter(r => r.path.endsWith('/submit')).length - count, 1);
  record('rapid double save/submit causes one request; saving is not reported as saved');
  // Responsive views. Every screenshot uses the current build and labelled fixture state.
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const [route, name] of [['/home','home'],['/tenses','tenses'],['/tenses/t1/levels','levels'],['/leaderboard','leaderboard'],['/profile','profile-upcoming'],['/shop','shop-upcoming'],['/war-mode','war-upcoming'],['/todos','notes-empty'],['/missing','not-found']]) { await go(route); await shot(name); }
    for (let order = 1; order <= 5; order++) {
      state.attempts[order] = makeAttempt(order); await go('/play/l' + order); await page.getByRole('heading', { name: /· Câu 1/ }).waitFor(); await shot('type-' + order);
      state.attempts[order] = complete(makeAttempt(order), false); await go(`/play/l${order}/review/a${order}`); await page.getByRole('region', { name: 'Giải thích ngữ pháp' }).waitFor(); await shot('review-type-' + order);
    }
    await go('/play/l1?completed=a1'); await page.getByRole('dialog').waitFor(); await shot('result-not-passed');
    state.authenticated = false;
    for (const route of ['/login','/register']) { await go(route); await page.getByLabel('Email', { exact: true }).waitFor(); await shot(route.slice(1)); await page.locator('form button[type="submit"]').click(); await shot(route.slice(1) + '-errors'); }
    state.authenticated = true;
    await page.evaluate(() => sessionStorage.clear()); state.bossComplete = false; state.bossPosition = 1;
    await go('/bosses/b1'); await page.getByRole('button', { name: /BẮT ĐẦU TRẬN ĐẤU|Bắt đầu trận đấu/ }).waitFor(); await shot('boss-intro');
    for (let order = 1; order <= 5; order++) { state.bossPosition = order; await page.evaluate(() => sessionStorage.setItem('boss-attempt:b1', 'ba1')); await go('/bosses/b1'); await page.getByRole('heading', { name: new RegExp('· Câu ' + order + '$') }).waitFor(); await shot('boss-type-' + order); }
  }
  await go('/home'); await page.getByRole('button', { name: 'Mở menu' }).click();
  const drawer = page.getByRole('dialog', { name: 'Menu điều hướng' }); await drawer.waitFor();
  assert(await drawer.evaluate(e => e.contains(document.activeElement)));
  await page.keyboard.press('Shift+Tab'); assert(await drawer.evaluate(e => e.contains(document.activeElement)));
  await shot('drawer-open'); await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('button', { name: 'Mở menu' }).evaluate(e => e === document.activeElement), true);
  record('drawer focus containment, Escape and return focus');
  for (const value of ['empty', 'error']) { state.listState = value; await go('/tenses'); await shot('tenses-' + value); await go('/leaderboard'); await shot('leaderboard-' + value); } state.listState = '';
  state.delay = 700; await go('/play/l1'); await shot('loading'); state.delay = 0;
  record('three viewports, long text/names/numbers, empty/error/loading states');
  assert.equal(pageErrors.length, 0, 'browser runtime errors');
  if (mode !== 'baseline') assert.equal(issues.length, 0, 'horizontal overflow; see issues.json');
}
main().then(() => record('complete')).catch(e => { checks.push({ name: 'run', status: 'FAIL', error: e.stack }); console.error(e); process.exitCode = 1; }).finally(async () => {
  save('checks.json', checks); save('screenshots.json', screenshots); save('requests.json', requests); save('issues.json', issues); save('page-errors.json', pageErrors); save('contrast.json', contrast); save('targets.json', targets);
  const crypto = require('crypto');
  save('build.json', { mode, capturedAt: new Date().toISOString(), browser: browser?.version(), assets: fs.readdirSync(path.join(dist, 'assets')).map(file => ({ file, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(dist, 'assets', file))).digest('hex') })), network: 'All API fulfilled/aborted by test; third-party network blocked; no database', fixtureTypes: types });
  if (page && process.exitCode) await page.screenshot({ path: path.join(out, 'failure.png'), fullPage: true }).catch(() => {});
  await browser?.close(); server.close();
});
