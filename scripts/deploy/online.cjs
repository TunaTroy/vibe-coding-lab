// Real HTTPS acceptance against production using a new STUDENT account only.
// Password and database credentials remain in memory; reports contain no tokens.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert/strict');
const readline = require('readline');
const root = path.resolve(__dirname, '../..');
const back = path.join(root, 'fullstack-todo-app-jwt-authentication');
const { chromium } = require(path.join(root, '.local-backups/level3-uat-tools/node_modules/playwright-core'));
const { PrismaClient } = require(path.join(back, 'node_modules/@prisma/client'));
const { connection } = require('./neon-vercel.cjs');
const origin = process.argv[2];
assert(origin && /^https:\/\/[^/]+\.vercel\.app$/.test(origin), 'Explicit production HTTPS URL required');
const out = path.join(root, 'docs/deployment-evidence');
fs.mkdirSync(out, { recursive: true });
const checks = [], pageErrors = [];
const pass = name => { checks.push(name); console.log('PASS ' + name); };
const email = `qa-deploy-${Date.now()}@example.test`;
const password = crypto.randomBytes(24).toString('base64url');
async function main() {
  const db = new PrismaClient({ datasources: { db: { url: connection(false) } } });
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' });
  const page = await context.newPage(); page.setDefaultTimeout(30000);
  page.on('pageerror', e => pageErrors.push(e.message));
  const api = async (route, method = 'GET', data, expected = 200) => {
    const response = await context.request.fetch(origin + route, { method, data, headers: { Accept: 'application/json' } });
    assert.equal(response.status(), expected, `${method} ${route}: expected ${expected}, got ${response.status()}`);
    assert(response.headers()['content-type']?.includes('application/json'), `${method} ${route}: API returned non-JSON`);
    return response.json();
  };
  const screenshot = async name => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  let user, expectedCoins = 0, firstAttempt;
  try {
    assert.equal((await api('/health')).status, 'ok');
    await page.goto(origin + '/register');
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByLabel('Xác nhận mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Đăng ký', exact: true }).click();
    await page.waitForURL('**/home'); await page.locator('.home-lobby').waitFor();
    user = (await api('/auth/me')).user; assert.equal(user.role, 'STUDENT');
    const cookie = (await context.cookies()).find(c => c.name === 'token');
    assert(cookie && cookie.httpOnly && cookie.secure && cookie.sameSite === 'Lax');
    pass('HTTPS registration through UI and secure HttpOnly session');
    await api('/auth/logout', 'POST'); await api('/auth/me', 'GET', undefined, 401);
    await page.goto(origin + '/login');
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await page.waitForURL('**/home');
    pass('logout and password login through UI');
    await api('/api/admin/test', 'GET', undefined, 403);
    const cross = await context.request.post(origin + '/auth/logout', { headers: { Origin: 'https://untrusted.example' } });
    assert.equal(cross.status(), 403); await api('/auth/me');
    pass('student admin denial and cross-origin write denial');
    const tenses = (await api('/api/tenses/')).tenses;
    const tense = tenses.find(t => t.name === 'Present Simple'); assert(tense);
    const journey = await api(`/api/tenses/${tense.id}/journey`);
    const levels = journey.nodes.filter(n => n.type === 'LEVEL').sort((a,b) => a.order - b.order);
    const boss = journey.nodes.find(n => n.type === 'BOSS'); assert.equal(levels.length, 5); assert(boss);
    await api(`/api/levels/${levels[1].id}/attempts`, 'POST', undefined, 403);
    await api(`/api/bosses/${boss.id}/attempts`, 'POST', undefined, 403);
    pass('real curriculum loaded; next Level and Boss locked for new account');
    await page.goto(origin + `/tenses/${tense.id}/levels`); await page.locator('.journey-level').first().waitFor();
    await screenshot('online-journey-desktop');
    const completeLevel = async (level, repeat = false) => {
      const attempt = await api(`/api/levels/${level.id}/attempts`, 'POST');
      assert.equal(attempt.questions.length, 10); assert.equal(attempt.teachingFallback, false);
      assert(!JSON.stringify(attempt.questions).includes('correctAnswer'));
      if (!firstAttempt) firstAttempt = attempt.id;
      const own = await db.levelAttempt.findUnique({ where: { id: attempt.id } }); assert.equal(own.userId, user.id);
      const keys = await db.levelAttemptQuestion.findMany({ where: { attemptId: attempt.id } });
      if (!repeat && level.order === 1) {
        await page.goto(origin + `/play/${level.id}`);
        await page.locator('.quiz-option').first().waitFor();
        await page.locator('.quiz-option').nth(keys.find(k => k.id === attempt.questions[0].id).correctAnswer).click();
        await page.getByText('Đã lưu đáp án.', { exact: true }).waitFor();
        await screenshot('online-playing-desktop');
        await page.reload(); await page.locator('.quiz-option').first().waitFor();
        assert.equal((await api(`/api/levels/attempts/${attempt.id}`)).questions[0].answer, keys.find(k => k.id === attempt.questions[0].id).correctAnswer);
        pass('browser answer click saves to server and survives reload');
      }
      if (!repeat && level.order === 3) {
        await page.goto(origin + `/play/${level.id}`);
        await page.locator('[data-matching-left="0"]').waitFor();
        await page.locator('[data-matching-left="0"]').click();
        const answer = keys.find(k => k.id === attempt.questions[0].id).correctAnswer;
        await page.locator(`[data-matching-right="${answer[0]}"]`).click();
        await page.reload(); await page.locator('[data-matching-left="0"]').waitFor();
        assert((await page.locator('.quiz-status').innerText()).includes('1/4'));
        assert.equal((await api(`/api/levels/attempts/${attempt.id}`)).questions[0].answer, null);
        pass('Matching draft survives reload without premature server save');
      }
      for (const q of attempt.questions) {
        await api(`/api/levels/attempts/${attempt.id}/answers`, 'PUT', { questionId: q.id, answer: keys.find(k => k.id === q.id).correctAnswer });
      }
      let done;
      if (!repeat && level.order === 1) {
        await page.goto(origin + `/play/${level.id}`);
        await page.getByRole('button', { name: /Nộp bài/ }).click();
        await page.getByRole('dialog').waitFor();
        await screenshot('online-level-result');
        done = await api(`/api/levels/attempts/${attempt.id}`);
      } else done = await api(`/api/levels/attempts/${attempt.id}/submit`, 'POST');
      assert.equal(done.result.score, 100); assert.equal(done.result.passed, true);
      const award = repeat ? 0 : [10, 15, 20, 30, 40][level.order - 1];
      assert.equal(done.result.coinAwarded, award);
      expectedCoins += award;
      await api(`/api/levels/attempts/${attempt.id}/submit`, 'POST');
      assert.equal((await db.user.findUnique({ where: { id: user.id } })).coinBalance, expectedCoins);
      assert(done.questions.every(q => q.review && q.review.isCorrect));
      pass(`Level ${level.order}${repeat ? ' replay' : ''}: real questions, grading, review, award ${award}, duplicate submit safe`);
      return done;
    };
    for (const level of levels) {
      await api(`/api/levels/${level.id}/questions`, 'GET', undefined, 410);
      await completeLevel(level);
    }
    await completeLevel(levels[0], true);
    const bossMeta = await api(`/api/bosses/${boss.id}`); assert.equal(bossMeta.unlocked, true);
    const completeBoss = async repeat => {
      let attempt = await api(`/api/bosses/${boss.id}/attempts`, 'POST');
      assert.equal((await db.bossAttempt.findUnique({ where: { id: attempt.id } })).userId, user.id);
      const keys = await db.bossAttemptQuestion.findMany({ where: { attemptId: attempt.id } });
      let last, lastBody;
      for (let i = 0; i < 10; i++) {
        const q = attempt.currentQuestion; assert(q);
        lastBody = { questionId: q.id, answer: keys.find(k => k.id === q.id).correctAnswer };
        last = await api(`/api/boss-attempts/${attempt.id}/answers`, 'POST', lastBody);
        attempt = { ...attempt, currentQuestion: last.nextQuestion };
      }
      assert.equal(last.result.score, 10); assert.equal(last.result.passed, true);
      assert.equal(last.result.coinAwarded, repeat ? 0 : 60); expectedCoins += repeat ? 0 : 60;
      await api(`/api/boss-attempts/${attempt.id}/answers`, 'POST', lastBody);
      assert.equal((await db.user.findUnique({ where: { id: user.id } })).coinBalance, expectedCoins);
      pass(`Boss${repeat ? ' replay' : ''}: unlock, ten answers, result, Coin and duplicate answer safety`);
    };
    await completeBoss(false); await completeBoss(true);
    for (const route of ['/home', `/tenses/${tense.id}/levels`, `/play/${levels[0].id}?completed=${firstAttempt}`, `/play/${levels[0].id}/review/${firstAttempt}`, `/bosses/${boss.id}`]) {
      await page.goto(origin + route); await page.waitForTimeout(700);
      assert(!await page.getByRole('heading', { name: 'Không tìm thấy trang', exact: true }).count());
      assert(await page.locator('#root').innerText());
    }
    pass('direct route refresh: home, journey, Level result/review, Boss');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origin + '/home'); await page.locator('.home-lobby').waitFor();
    await page.getByRole('button', { name: 'Mở menu', exact: true }).click(); await page.getByRole('dialog').waitFor();
    await screenshot('online-mobile-menu'); await page.keyboard.press('Escape');
    const logos = page.locator('img[src*="sun-logo.svg"]');
    assert(await logos.count() > 0);
    for (const logo of await logos.all()) {
      await logo.evaluate(img => img.decode());
      assert(await logo.evaluate(e => e.complete && e.naturalWidth > 0));
      if (await logo.isVisible()) {
        const box = await logo.boundingBox(); assert.equal(box.width, box.height);
      }
    }
    const favicon = await page.locator('link[rel="icon"]').getAttribute('href');
    const fav = await context.request.get(origin + favicon); assert(fav.ok()); assert((await fav.text()).includes('#58D5F7'));
    pass('mobile layout, drawer, approved sun logo and versioned SVG favicon');
    const after = await api(`/api/tenses/${tense.id}/journey`);
    assert(after.nodes.every(n => n.type === 'LEVEL' ? n.passed : n.passed));
    const balance = await db.user.findUnique({ where: { id: user.id } }); assert.equal(balance.coinBalance, 175);
    assert.equal(await db.coinConquestClaim.count({ where: { userId: user.id } }), 6);
    assert.equal(await db.coinTransaction.count({ where: { userId: user.id } }), 6);
    await page.reload(); await page.locator('.home-lobby').waitFor();
    assert.equal((await api('/auth/me')).user.id, user.id);
    pass('reload preserves session, five completed Levels, Boss, six claims and 175 Coin');
    fs.writeFileSync(path.join(out, 'acceptance.json'), JSON.stringify({ origin, userId: user.id, testAccount: email, checks, coinBalance: expectedCoins, status: 'WAITING_FOR_SECOND_DEPLOYMENT', pageErrors }, null, 2));
    console.log('WAITING_FOR_REDEPLOY: keep this process open; press Enter after the next production deployment succeeds. Credentials remain only in memory.');
    const input = readline.createInterface({ input: process.stdin, output: process.stdout });
    await new Promise(resolve => input.once('line', resolve)); input.close();
    await api('/auth/logout', 'POST');
    await api('/auth/login', 'POST', { email, password });
    assert.equal((await api('/auth/me')).user.id, user.id);
    assert.equal((await db.user.findUnique({ where: { id: user.id } })).coinBalance, expectedCoins);
    const persisted = await api(`/api/tenses/${tense.id}/journey`); assert(persisted.nodes.every(n => n.passed));
    const reviewed = await api(`/api/levels/attempts/${firstAttempt}`); assert.equal(reviewed.status, 'COMPLETED');
    await page.goto(origin + '/home'); await page.locator('.home-lobby').waitFor(); await screenshot('online-after-redeploy');
    assert.deepEqual(pageErrors, []);
    pass('next production deployment preserves login, completed attempts, progression and 175 Coin');
    fs.writeFileSync(path.join(out, 'acceptance.json'), JSON.stringify({ origin, userId: user.id, testAccount: email, checks, coinBalance: expectedCoins, status: 'PASS', pageErrors, limitations: ['Google OAuth not enabled: requires owner Cloud Console origin setup.', 'Favicon file verified in clean context; no headless tab strip screenshot.', 'Desktop/mobile viewports in Chrome; no physical-device or load test.'] }, null, 2));
  } catch (error) {
    await page.screenshot({ path: path.join(out, 'online-failure.png'), fullPage: true }).catch(() => {});
    console.error('Visible alerts: ' + (await page.getByRole('alert').allTextContents()).join(' | ').slice(0, 400));
    throw error;
  } finally { await browser.close(); await db.$disconnect(); }
}
main().catch(error => { console.error(error.message.replace(/postgres(?:ql)?:\/\/\S+/g, '[REDACTED]')); process.exitCode = 1; });
