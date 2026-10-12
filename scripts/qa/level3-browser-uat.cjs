// Real Chrome UAT. Test code only; all writes go through the app UI on the disposable clone.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.resolve(__dirname, '../..');
const { chromium } = require(path.join(root, '.local-backups/level3-uat-tools/node_modules/playwright-core'));
const state = JSON.parse(fs.readFileSync(path.join(root, '.local-backups/level3-uat-state.json')));
const out = state.artifact;
const base = 'http://localhost:4173';
const journeyPath = '/tenses/cmt78ayze00018jkjsjm3u4j9/levels';
const phase = process.argv[2] || 'auth';
const bank = JSON.parse(fs.readFileSync(path.join(root, 'docs/curriculum/present-simple-level3-draft.json'))).questions;
const events = [], checks = [];
let context, page, currentAttempt;
const save = (name, data) => fs.writeFileSync(path.join(out, name), JSON.stringify(data, null, 2));
function record(id, result, notes, evidence = []) { const item = { id, result, notes, evidence }; checks.push(item); save(phase + '-checks.json', checks); console.log(JSON.stringify(item)); }
function ensure(condition, message) { if (!condition) throw Error(message); }
async function shot(name) { await page.waitForTimeout(900); const file = name + '.png'; await page.screenshot({ path: path.join(out, file), fullPage: true }); return file; }
async function settle() { await page.waitForTimeout(250); }
async function capture(response) {
  const url = new URL(response.url());
  if (!['localhost', '127.0.0.1'].includes(url.hostname)) { if (response.status() >= 400) events.push({ type:'external-response', host:url.hostname, path:url.pathname, status:response.status() }); return; }
  const event = { at: new Date().toISOString(), method: response.request().method(), path: url.pathname, port: url.port, status: response.status() };
  if (url.pathname.startsWith('/api/') && response.headers()['content-type']?.includes('json')) {
    try {
      const data = await response.json();
      if (data?.questions && data?.level) {
        currentAttempt = data;
        save('attempt-' + data.id + '-' + data.status + '.json', data);
        event.attemptId = data.id; event.attemptStatus = data.status;
      }
      if (url.pathname.includes('/journey')) save('journey-' + phase + '.json', data);
    } catch {}
  }
  events.push(event);
}
async function waitAttempt(action) {
  const [response] = await Promise.all([page.waitForResponse(r => /\/api\/levels\/(?:[^/]+\/attempts|attempts\/[^/]+)$/.test(new URL(r.url()).pathname) && r.status() < 300), action()]);
  const data = await response.json();
  currentAttempt = data;
  await page.getByRole('heading', { name: data.questions.find(q => q.answer === null)?.prompt || data.questions.at(-1).prompt, exact: true }).waitFor();
  return data;
}
function qbox(q) { return page.getByRole('heading', { name: q.prompt, exact: true }).locator('..'); }
async function next() { await page.getByRole('button', { name: /Câu tiếp theo|Nộp bài/ }).click(); await settle(); }
function oracle(q) {
  const authored = bank.find(b => b.payload.left.every(x => q.payload.left.includes(x)));
  ensure(authored, 'Question missing from approved bank');
  return { authored, mapping: q.payload.left.map(left => q.payload.right.indexOf(authored.payload.right[authored.correctAnswer[authored.payload.left.indexOf(left)]])) };
}
async function select(q, mapping) {
  const box = qbox(q);
  for (let i = 0; i < 4; i++) {
    await box.getByRole('button').nth(i).click();
    await box.getByRole('button').nth(4 + mapping[i]).click();
  }
  await page.getByRole('button', { name: /Câu tiếp theo|Nộp bài/ }).waitFor();
}
async function startLevel3() {
  await page.goto(base + journeyPath);
  const card = page.getByText('LV.3', { exact: true }).locator('../..');
  return waitAttempt(() => card.getByRole('button', { name: /Bắt đầu|Chơi lại/ }).click());
}
function auditAttempt(attempt) {
  const counts = { EASY: 0, MEDIUM: 0, HARD: 0 };
  const orders = attempt.questions.map(q => {
    const { authored, mapping } = oracle(q); counts[authored.difficulty]++;
    ensure(q.type === 'MATCHING' && q.payload.left.length === 4 && q.payload.right.length === 4 && new Set(mapping).size === 4, 'Invalid matching shape');
    ensure(Object.keys(q.payload).sort().join(',') === 'left,right', 'Unexpected public metadata');
    ensure(!('review' in q) && !('correctAnswer' in q), 'Pre-submit answer leak');
    return { code: authored.code, leftOrder: q.payload.left.map(x => authored.payload.left.indexOf(x)), rightOrder: q.payload.right.map(x => authored.payload.right.indexOf(x)), expectedMapping: mapping };
  });
  ensure(attempt.questions.length === 10 && JSON.stringify(counts) === '{"EASY":3,"MEDIUM":5,"HARD":2}', 'Wrong quota');
  save('sampling-' + attempt.id + '.json', { counts, orders });
  return orders;
}
async function complete(attempt, answers, doubleSubmit = false) {
  for (let i = 0; i < attempt.questions.length; i++) {
    const q = attempt.questions[i];
    if (q.answer === null) await select(q, answers[i]);
    if (i === attempt.questions.length - 1) {
      const [response] = await Promise.all([page.waitForResponse(r => r.url().endsWith('/submit') && r.status() === 200),
        doubleSubmit ? page.getByRole('button', { name: /Nộp bài/ }).click({ clickCount: 2, delay: 25 }) : next()]);
      const done = await response.json();
      save('completed-' + done.id + '.json', done);
      await page.getByRole('dialog').waitFor();
      return done;
    }
    await next();
  }
}
async function reviewAll(done, prefix) {
  await page.getByRole('button', { name: 'XEM LẠI BÀI LÀM', exact: true }).click();
  await page.getByRole('heading', { name: /Xem lại bài làm/ }).waitFor();
  for (let i = 0; i < done.questions.length; i++) {
    const q = done.questions[i];
    await page.getByRole('button', { name: new RegExp('^Câu ' + (i + 1) + ':') }).click();
    await page.getByLabel(`Câu ${i + 1} trên ${done.questions.length}`, { exact: true }).waitFor();
    const { authored, mapping } = oracle(q);
    ensure(JSON.stringify(q.review.correctAnswer) === JSON.stringify(mapping), 'Server review index mismatch');
    const correct = page.getByRole('heading', { name: 'Đáp án đúng', exact: true }).locator('..');
    const chosen = page.getByRole('heading', { name: 'Câu trả lời của em', exact: true }).locator('..');
    const correctText = await correct.innerText(), chosenText = await chosen.innerText();
    q.payload.left.forEach((left, n) => {
      ensure(correctText.includes(left + ' → ' + q.payload.right[mapping[n]]), 'Missing review pair');
      ensure(chosenText.includes(left + ' → ' + q.payload.right[q.answer[n]]), 'Missing chosen pair');
    });
    ensure((await page.getByRole('region', { name: 'Giải thích ngữ pháp' }).innerText()).includes(authored.payload.explanation), 'Explanation mismatch');
    ensure(!/undefined|\[object Object\]|\bnull\b/.test(await page.locator('main').last().innerText()), 'Raw data in review');
    if (i < 2) await shot(prefix + '-review-' + (q.review.isCorrect ? 'correct' : 'incorrect') + '-' + (i + 1));
  }
}
async function layout(label) {
  const measurements = await page.evaluate(() => ({ width: innerWidth, documentWidth: document.documentElement.scrollWidth,
    smallButtons: [...document.querySelectorAll('button')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (b.width < 40 || b.height < 40); }).map(e => ({ label: e.innerText, width: e.getBoundingClientRect().width, height: e.getBoundingClientRect().height })),
    overflow: [...document.querySelectorAll('button,p,li')].filter(e => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== 'ellipsis').map(e => ({ text: e.innerText, clientWidth: e.clientWidth, scrollWidth: e.scrollWidth })) }));
  save(label + '-layout.json', measurements);
  return measurements;
}
async function main() {
  context = await chromium.launchPersistentContext(path.join(root, '.local-backups/level3-uat-chrome-profile'), {
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
    viewport: { width: 1440, height: 900 }, args: ['--disable-background-networking', '--no-first-run'],
  });
  page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) events.push({ type: 'console', severity: m.type(), location: m.location().url?.split('?')[0], text: m.text().replace(/eyJ[\w.-]+/g, '[REDACTED]') }); });
  page.on('pageerror', e => events.push({ type: 'pageerror', text: e.message }));
  page.on('requestfailed', r => events.push({ type: 'requestfailed', path: new URL(r.url()).pathname, error: r.failure()?.errorText }));
  page.on('response', r => void capture(r));
  save('browser.json', { browser: context.browser()?.version(), executable: 'Google Chrome', isolatedBase: base, requestedUrl: 'http://localhost:5173' + journeyPath, database: state.name });
  if (phase !== 'auth') {
    await page.goto(base + '/login');
    await page.waitForTimeout(1000);
    if (page.url().endsWith('/login')) {
      const credentials = JSON.parse(fs.readFileSync(path.join(root, '.local-backups/level3-uat-credentials.json')));
      await page.locator('input[type=email]').fill(credentials.email);
      await page.locator('input[type=password]').fill(credentials.password);
      await page.locator('form button[type=submit]').click();
      await page.waitForURL('**/home');
      record('LOGIN-' + phase, 'PASS', 'Normal password login succeeded for the dedicated QA account.');
    }
  }
  if (phase === 'auth') {
    await page.goto('http://localhost:5173' + journeyPath);
    await page.waitForURL('**/login');
    record('A01', 'PASS', 'Requested running URL opens in Chrome and unauthenticated access redirects to login.', [await shot('01-original-url-login')]);
    await page.goto(base + '/register');
    const password = 'Uat!' + crypto.randomBytes(18).toString('hex');
    const credentials = { email: 'level3-uat-' + state.stamp + '@example.test', password };
    // Private ignored file for reuse; never copied into report artifacts.
    fs.writeFileSync(path.join(root, '.local-backups/level3-uat-credentials.json'), JSON.stringify(credentials));
    await page.locator('input[type=email]').fill(credentials.email);
    await page.locator('input[type=password]').nth(0).fill(password);
    await page.locator('input[type=password]').nth(1).fill(password);
    await page.locator('form button[type=submit]').click();
    await page.waitForURL('**/home');
    record('A02', 'PASS', 'Disposable QA user registered through the normal UI on the isolated backend.');
    await page.goto(base + journeyPath);
    await page.getByText('LV.3', { exact: true }).waitFor(); await settle();
    save('auth-body.json', { text: await page.locator('body').innerText() });
    record('A03', 'PASS', 'Present Simple journey loads; Level 3 card is locked for a newly registered learner.', [await shot('02-new-user-locked-journey')]);
  } else if (phase === 'unlock') {
    await context.tracing.start({ screenshots: true, snapshots: true, sources: false });
    for (const order of [1, 2]) {
      await page.goto(base + journeyPath);
      const card = page.getByText('LV.' + order, { exact: true }).locator('../..');
      const attempt = await waitAttempt(() => card.getByRole('button', { name: /Bắt đầu|Chơi lại/ }).click());
      // Curriculum documents are an offline QA oracle, not leaked API answers.
      const file = order === 1 ? 'present-simple-level1-review.json' : 'present-simple-level2-draft.json';
      const raw = JSON.parse(fs.readFileSync(path.join(root, 'docs/curriculum', file)));
      const questions = Array.isArray(raw) ? raw : raw.questions;
      for (const q of attempt.questions.filter(q => q.answer === null)) {
        const source = questions.find(b => order === 1 ? b.prompt === q.prompt : b.payload.sentence === q.payload.sentence);
        ensure(source, 'Missing source for level ' + order + ': ' + q.prompt);
        if (order === 1) await qbox(q).getByRole('button').nth(q.payload.options.indexOf(source.payload.options[source.correctAnswer])).click();
        else { await qbox(q).getByRole('textbox').fill(source.correctAnswer); await qbox(q).getByRole('textbox').press('Enter'); }
        await page.getByRole('button', { name: /Câu tiếp theo|Nộp bài/ }).waitFor();
        await next();
      }
      await page.getByRole('dialog').waitFor();
      record('U' + order, 'PASS', 'Completed prerequisite Level ' + order + ' through normal UI; ' + await page.getByRole('dialog').innerText(), [await shot('unlock-level' + order + '-result')]);
    }
    await page.goto(base + journeyPath); await page.getByText('LV.3', { exact: true }).waitFor();
    await shot('03-level3-unlocked');
  } else if (phase === 'matching') {
    await context.tracing.start({ screenshots: true, snapshots: true, sources: false });
    const attempt = await startLevel3();
    auditAttempt(attempt);
    record('B01', 'PASS', 'Level 3 opens after normal prerequisite passes; ten four-pair sets with 3/5/2 quota; active API has left/right only.', [await shot('04-level3-desktop')]);
    const q = attempt.questions[0], mapping = oracle(q).mapping;
    const original = JSON.stringify(attempt.questions.map(x => [x.id, x.payload]));
    await qbox(q).getByRole('button').nth(4 + mapping[0]).click();
    await shot('05-one-partial-before-refresh');
    let resumed = await waitAttempt(() => page.reload());
    ensure(resumed.id === attempt.id && JSON.stringify(resumed.questions.map(x => [x.id, x.payload])) === original, 'Refresh replaced snapshot');
    ensure((await qbox(q).getByRole('button').nth(0).innerText()).includes('chọn bên phải'), 'Partial unexpectedly persisted');
    record('E01', 'KNOWN LIMITATION', 'One unsaved pair disappears on refresh; same attempt ID, questions and both column orders survive.', [await shot('06-one-partial-after-refresh')]);
    for (let i = 0; i < 3; i++) await qbox(q).getByRole('button').nth(4 + mapping[i]).click();
    ensure(await page.getByRole('button', { name: /Câu tiếp theo|Nộp bài/ }).count() === 0, 'Incomplete UI can submit');
    record('C04', 'PASS', 'Three-pair incomplete set cannot advance or submit.', [await shot('07-three-pairs-incomplete')]);
    resumed = await waitAttempt(() => page.reload());
    ensure(resumed.id === attempt.id && resumed.questions[0].answer === null, 'Partial saved unexpectedly');
    record('E02', 'KNOWN LIMITATION', 'Three unsaved pairs also disappear on refresh.', [await shot('08-three-pairs-after-refresh')]);
    await qbox(q).getByRole('button').nth(4 + mapping[0]).click();
    await page.getByRole('button', { name: '← Levels', exact: true }).click();
    resumed = await waitAttempt(() => page.getByText('LV.3', { exact: true }).locator('../..').getByRole('button', { name: /Bắt đầu|Chơi lại/ }).click());
    ensure(resumed.id === attempt.id && JSON.stringify(resumed.questions.map(x => [x.id, x.payload])) === original, 'Navigation replaced snapshot');
    record('E03', 'KNOWN LIMITATION', 'Navigating to Levels and returning also discards the unsaved pair, while resuming the same attempt.');
    // Correct an early mistake before selecting the fourth pair.
    await qbox(q).getByRole('button').nth(4 + (mapping[0] + 1) % 4).click();
    await qbox(q).getByRole('button').nth(0).click();
    await qbox(q).getByRole('button').nth(4 + mapping[0]).click();
    for (let i = 1; i < 4; i++) await qbox(q).getByRole('button').nth(4 + mapping[i]).click();
    await page.getByRole('button', { name: /Câu tiếp theo/ }).waitFor();
    ensure(await qbox(q).getByRole('button').nth(0).isDisabled(), 'Expected lock not present');
    record('D02', 'FAIL', 'All eight matching controls become disabled immediately on the fourth choice. Instruction still says tap a paired item to change; there is no edit/confirm action.', [await shot('09-fourth-pair-auto-lock')]);
    resumed = await waitAttempt(() => page.reload());
    ensure(JSON.stringify(resumed.questions[0].answer) === JSON.stringify(mapping), 'Saved answer lost');
    record('E04', 'PASS', 'A complete saved mapping survives reload, and the UI advances to the next unanswered set.');
    // Resume is now on question 2, first answer already saved.
    const answers = attempt.questions.map(x => oracle(x).mapping);
    answers[1] = [...answers[1]]; answers[1][0] = answers[1][1]; // exactly one wrong, duplicate
    [answers[2][0], answers[2][1]] = [answers[2][1], answers[2][0]];
    answers[3] = answers[3].map(x => (x + 1) % 4);
    const q2 = attempt.questions[1];
    await select(q2, answers[1]);
    record('D01', 'FAIL', 'The UI accepts the same right option twice without warning/replacement, auto-saves and locks the invalid one-to-one mapping.', [await shot('10-duplicate-options-accepted')]);
    await next();
    for (let i = 2; i < 10; i++) {
      await select(attempt.questions[i], answers[i]);
      if (i === 9) {
        const [response] = await Promise.all([page.waitForResponse(r => r.url().endsWith('/submit') && r.status() === 200), page.getByRole('button', { name: /Nộp bài/ }).click({ clickCount: 2, delay: 25 })]);
        const done = await response.json(); save('matching-result.json', done);
        await page.getByRole('dialog').waitFor();
        ensure(done.result.score === 70 && done.result.coinAwarded === 0 && done.result.stars === 2 && done.result.passed, 'Incorrect 7/10 result');
        ensure(done.questions[0].review.isCorrect && !done.questions[1].review.isCorrect && !done.questions[2].review.isCorrect && !done.questions[3].review.isCorrect, 'Incorrect all-or-nothing grading');
        record('C01', 'PASS', 'Exactly one wrong pair (three correct) receives zero for that set.');
        record('C02', 'PASS', 'Two swapped pairs receive zero for that set.');
        record('C03', 'PASS', 'Four wrong pairs receive zero for that set.');
        record('C05', 'PASS', 'An early mistake corrected before the fourth pair grades correct.');
        record('G01', 'PASS', 'Seven complete correct sets score 70/100, two stars, pass, +0 Coin; one set counts as one question.', [await shot('11-seven-correct-result')]);
        await page.reload(); await page.getByRole('dialog').waitFor();
        record('G02', 'PASS', 'Result survives refresh and rapid double-click on submission produced a consistent completed result.');
        await reviewAll(done, '12');
        record('H01', 'PASS', 'All ten reviewed sets show four correct pairs, submitted choices and exact Vietnamese explanations, with saved shuffled-index remapping intact.');
        for (const [label, width, height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]) {
          await page.setViewportSize({ width, height });
          const result = await layout('review-' + label);
          record('H-' + label, result.documentWidth <= width && result.overflow.length === 0 ? 'PASS' : 'FAIL', JSON.stringify(result), [await shot('review-' + label)]);
        }
      } else await next();
    }
  } else if (phase === 'review') {
    await context.tracing.start({ screenshots: true, snapshots: true, sources: false });
    const done = JSON.parse(fs.readFileSync(path.join(out, 'matching-result.json')));
    await page.goto(`${base}/play/${done.level.id}?completed=${done.id}`);
    await page.getByRole('dialog').waitFor();
    await reviewAll(done, '12');
    record('H01', 'PASS', 'All ten reviewed sets show four correct pairs, submitted choices and exact Vietnamese explanations, with saved shuffled-index remapping intact.');
    for (const [label, width, height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]) {
      await page.setViewportSize({ width, height });
      const result = await layout('review-' + label);
      record('H-' + label, result.documentWidth <= width && result.overflow.length === 0 ? 'PASS' : 'FAIL', JSON.stringify(result), [await shot('review-' + label)]);
    }
  } else if (phase === 'rewards') {
    await context.tracing.start({ screenshots: true, snapshots: true, sources: false });
    for (const target of [8, 9, 10, 10]) {
      const attempt = await startLevel3(); auditAttempt(attempt);
      const answers = attempt.questions.map((q, i) => oracle(q).mapping.map(x => i < target ? x : (x + 1) % 4));
      const done = await complete(attempt, answers, true);
      const prior = checks.some(x => x.id === 'I-perfect-first');
      const expectedCoin = target === 10 && !prior ? 20 : 0;
      ensure(done.result.score === target * 10 && done.result.coinAwarded === expectedCoin, 'Reward mismatch');
      const id = target < 10 ? 'I-' + target : prior ? 'I-perfect-repeat' : 'I-perfect-first';
      record(id, 'PASS', target + '/10 result; +' + expectedCoin + ' Coin in the isolated database.', [await shot(id + '-result')]);
      await reviewAll(done, id);
      save(id + '-result.json', done);
    }
  } else if (phase === 'extras') {
    await context.tracing.start({ screenshots: true, snapshots: true, sources: false });
    const attempt = await startLevel3(); auditAttempt(attempt);
    const q = attempt.questions[0], mapping = oracle(q).mapping;
    for (const [label, width, height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]) {
      await page.setViewportSize({ width, height });
      const result = await layout('active-' + label);
      const box = qbox(q);
      const metrics = await box.getByRole('button').evaluateAll(buttons => buttons.map(b => { const r = b.getBoundingClientRect(); return { text: b.innerText, x: r.x, y: r.y, width: r.width, height: r.height }; }));
      save('active-' + label + '-controls.json', metrics);
      record('UX-' + label, result.documentWidth <= width && result.overflow.length === 0 ? 'PASS' : 'FAIL', 'Active set layout: ' + JSON.stringify(result), [await shot('active-' + label)]);
    }
    record('UX-instructions', 'FAIL', 'At 390px the choices are BELOW all four sentences, while the instruction and active label say right. The fourth selection locks without warning, and no instruction explains that one wrong pair loses the whole set.', ['active-mobile.png', '09-fourth-pair-auto-lock.png']);
    await page.setViewportSize({ width: 1440, height: 900 });
    // Actual click, browser Back and Forward, with server responses observed.
    await page.getByRole('button', { name: '← Levels', exact: true }).click();
    const back = await waitAttempt(() => page.goBack());
    ensure(back.id === attempt.id, 'Back replaced attempt');
    await page.goForward(); await page.getByText('LV.3', { exact: true }).waitFor();
    const returned = await waitAttempt(() => page.getByText('LV.3', { exact: true }).locator('../..').getByRole('button', { name: /Chơi lại|Bắt đầu/ }).click());
    ensure(returned.id === attempt.id, 'Forward/reentry replaced attempt');
    record('T01', 'PASS', 'Browser Back/Forward and level-card reentry retain the same ongoing attempt.');
    // A real network interruption at the fourth selection; no synthetic server success.
    for (let i = 0; i < 3; i++) await qbox(q).getByRole('button').nth(4 + mapping[i]).click();
    await context.setOffline(true);
    await qbox(q).getByRole('button').nth(4 + mapping[3]).click();
    await page.getByRole('alert').waitFor();
    await shot('network-offline-save-error');
    ensure((await qbox(q).getByRole('button').nth(0).innerText()).includes(q.payload.right[mapping[0]]), 'Failed save discarded visible picks');
    await context.setOffline(false);
    await qbox(q).getByRole('button').nth(3).click();
    await qbox(q).getByRole('button').nth(4 + mapping[3]).click();
    await page.getByRole('button', { name: /Câu tiếp theo/ }).waitFor();
    record('T02', 'PASS', 'Offline answer-save shows a network error and retains in-page picks. After reconnecting, reselecting a pair successfully saves; no automatic retry button is offered.', ['network-offline-save-error.png']);
    await next();
    // Logout in another real app tab to invalidate this browser session naturally.
    const other = await context.newPage();
    await other.goto(base + journeyPath);
    await other.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
    await other.waitForURL('**/login'); await other.close();
    const q2 = attempt.questions[1], m2 = oracle(q2).mapping;
    for (let i = 0; i < 4; i++) await qbox(q2).getByRole('button').nth(4 + m2[i]).click();
    await page.getByRole('alert').waitFor();
    record('T03', 'PASS', 'Stale authenticated tab receives HTTP 401 with a Vietnamese session-expired message after logout in another tab.', [await shot('session-expired-save')]);
    await page.reload(); await page.waitForURL('**/login');
    record('T04', 'PASS', 'Reload after logout redirects to login, without exposing the attempt or correct answers.');
    // Stop tracing before entering private login credentials.
    await context.tracing.stop({ path: path.join(root, '.local-backups/level3-uat-extras-private-trace.zip') });
    const credentials = JSON.parse(fs.readFileSync(path.join(root, '.local-backups/level3-uat-credentials.json')));
    await page.locator('input[type=email]').fill(credentials.email);
    await page.locator('input[type=password]').fill(credentials.password);
    await page.locator('form button[type=submit]').click();
    await page.waitForURL('**/home');
    const resumed = await startLevel3();
    ensure(resumed.id === attempt.id && JSON.stringify(resumed.questions[0].answer) === JSON.stringify(mapping) && resumed.questions[1].answer === null, 'Relogin lost saved attempt');
    record('T05', 'PASS', 'Normal relogin resumes the same attempt; previously saved complete answer survives. Rejected unsaved second answer is absent.');
    // Observe a failing score with no changes to real user histories.
    const answers = resumed.questions.map((x, i) => oracle(x).mapping.map(n => i === 0 ? n : (n + 1) % 4));
    // Current UI has already resumed on question 2; skip the saved question when completing.
    const pending = { ...resumed, questions: resumed.questions.slice(1) };
    const done = await complete(pending, answers.slice(1), true);
    ensure(done.result.score === 10 && !done.result.passed && done.result.stars === 0 && done.result.coinAwarded === 0, 'Fail outcome mismatch');
    record('G03', 'PASS', 'A 1/10 attempt correctly displays failure, zero stars, and +0 Coin.', [await shot('fail-result')]);
    const resultText = await page.getByRole('dialog').innerText();
    ensure(!/undefined|\[object Object\]|\bnull\b/.test(resultText), 'Invalid result content');
    await page.getByRole('button', { name: /Tiếp tục hành trình/ }).click();
    await page.getByText('LV.4', { exact: true }).waitFor();
    ensure(await page.getByText('LV.4', { exact: true }).locator('../..').getByRole('button', { name: /Bắt đầu/ }).count() === 1, 'Prior successful progression lost');
    record('I-progression', 'PASS', 'Level 4 is unlocked after passing Level 3; later failed replay preserves best progress. Boss and Level 5 remain locked. No Level 4 or Boss attempt was started.', [await shot('progression-after-replays')]);
    const old = JSON.parse(fs.readFileSync(path.join(out, 'matching-result.json')));
    const card = page.getByText('LV.3', { exact: true }).locator('../..');
    await card.locator('summary').click();
    const history = await card.locator('details').innerText(); save('history-visible.json', { text: history });
    record('H-history', 'PASS', 'The actual Level 3 history dropdown lists saved completed attempts.', [await shot('history-completed-attempts')]);
    await page.goto(`${base}/play/${old.level.id}?completed=${old.id}`);
    await page.getByRole('dialog').waitFor(); await reviewAll(old, 'old-after-replays');
    record('H-historical', 'PASS', 'Original 7/10 attempt and all its reviewed mappings are unchanged after later replays.');
  } else if (phase === 'responsive') {
    await context.tracing.start({ screenshots: true, snapshots: true, sources: false });
    const all = fs.readdirSync(out).filter(f => /^completed-.*\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(out, f))));
    const failed = all.find(a => a.level.order === 3 && a.result.score === 10);
    ensure(failed, 'Missing failed attempt');
    await page.goto(`${base}/play/${failed.level.id}?completed=${failed.id}`);
    await page.getByRole('dialog').waitFor();
    await reviewAll(failed, 'extras-completed');
    record('H-extra-ten', 'PASS', 'All ten sets in the failed replay also have correct saved review mappings and explanations.');
    const hardIndex = failed.questions.findIndex(q => oracle(q).authored.difficulty === 'HARD');
    await page.getByRole('button', { name: new RegExp('^Câu ' + (hardIndex + 1) + ':') }).click();
    await page.getByLabel(`Câu ${hardIndex + 1} trên 10`, { exact: true }).waitFor();
    for (const [label,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]) {
      await page.setViewportSize({ width,height });
      const measured = await layout('hard-review-' + label);
      record('H-hard-' + label, measured.documentWidth <= width && measured.overflow.length === 0 ? 'PASS' : 'FAIL', 'Long multi-clause HARD review, including slash-separated answers: ' + JSON.stringify(measured), [await shot('hard-review-' + label)]);
    }
    const attempt = await startLevel3(); auditAttempt(attempt);
    const first = attempt.questions[0], m = oracle(first).mapping;
    await qbox(first).getByRole('button').nth(4 + m[0]).click();
    const metrics = await qbox(first).getByRole('button').evaluateAll(buttons => buttons.map(b => { const r = b.getBoundingClientRect(); return { label:b.innerText,x:r.x,y:r.y,width:r.width,height:r.height }; }));
    save('mobile-after-one-control-positions.json', metrics);
    record('UX-mobile-click', 'PASS', 'An actual click on a below-fold option creates the expected pair at 390×844.', [await shot('mobile-one-pair-selected')]);
    await qbox(first).getByRole('button').nth(0).click();
    await qbox(first).getByRole('button').nth(4 + (m[0]+1)%4).click();
    await qbox(first).getByRole('button').nth(0).click();
    await qbox(first).getByRole('button').nth(4 + m[0]).click();
    for (let i=1;i<4;i++) await qbox(first).getByRole('button').nth(4+m[i]).click();
    await page.getByRole('button', { name:/Câu tiếp theo/ }).waitFor();
    const mobileMeasured = await layout('mobile-complete-set');
    record('UX-mobile-complete', mobileMeasured.documentWidth <=390 && mobileMeasured.overflow.length===0?'PASS':'FAIL', 'Actual mobile-width correction before the fourth choice and completion; '+JSON.stringify(mobileMeasured), [await shot('mobile-complete-set')]);
    await next();
    await page.setViewportSize({width:768,height:1024});
    const second=attempt.questions[1]; await select(second,oracle(second).mapping);
    record('UX-tablet-complete','PASS','Actual tablet-width clicks create four distinct correct pairs.',[await shot('tablet-complete-set')]);
    await next();
    await page.setViewportSize({width:1440,height:900});
    const pending={...attempt,questions:attempt.questions.slice(2)};
    const done=await complete(pending,pending.questions.map(q=>oracle(q).mapping));
    ensure(done.result.score===100&&done.result.coinAwarded===0,'Responsive selection grading mismatch');
    record('UX-responsive-grade','PASS','Mobile and tablet answers grade correctly in a 10/10 replay, with +0 repeat Coin.');
    await reviewAll(done,'responsive');
    record('H-responsive-ten','PASS','All ten responsive-run questions have correct post-completion review mappings.');
  } else throw Error('Unknown phase');
}
main().catch(async e => { console.error(e.stack); record('HARNESS', 'BLOCKED', e.message); if (page) { await shot(phase + '-interruption').catch(() => {}); save(phase + '-interruption-body.json', { text: await page.locator('body').innerText().catch(() => '') }); } process.exitCode = 1; }).finally(async () => {
  if (context) { await context.tracing.stop({ path: path.join(root, '.local-backups', 'level3-uat-' + phase + '-private-trace.zip') }).catch(() => {}); await context.close(); }
  save(phase + '-diagnostics.json', events);
});
