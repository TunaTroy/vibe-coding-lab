// Built-app visual audit. All API calls use isolated fixtures; no backend is used.
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert/strict');
const root = path.resolve(__dirname, '../..');
const { chromium } = require(path.join(root, '.local-backups/level3-uat-tools/node_modules/playwright-core'));
const phase = process.argv[2] || 'after';
const out = path.join(root, 'docs/qa/sun-logo-audit', phase);
const dist = path.join(root, 'frontend/dist');
const origin = 'http://127.0.0.1:4362';
fs.mkdirSync(out, { recursive: true });
const server = http.createServer((req, res) => {
  const requested = path.resolve(dist, '.' + new URL(req.url, origin).pathname);
  const file = requested.startsWith(dist + path.sep) && fs.existsSync(requested) && fs.statSync(requested).isFile() ? requested : path.join(dist, 'index.html');
  res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' })[path.extname(file)] || 'application/octet-stream');
  res.end(fs.readFileSync(file));
});
const level = { id: 'l1', type: 'LEVEL', order: 1, name: 'Present Simple', tenseId: 't1', tenseName: 'Present Simple', unlocked: true, isUnlocked: true, starsEarned: 0, passScore: 70, coinReward: 40 };
const boss = { id: 'b1', name: 'Người gác ngữ pháp', tenseId: 't1', type: 'BOSS', groupIndex: 1, sourceStart: 1, sourceEnd: 5, passThreshold: 7, unlocked: true, passed: false, bestStars: 0, bestScore: 0 };
const question = { id: 'q1', questionId: 'source1', position: 1, type: 'MULTIPLE_CHOICE', prompt: 'Mai ___ football after school.', payload: { options: ['plays', 'play', 'playing', 'played'] }, answer: null };
const result = { score: 100, stars: 3, passed: true, coinAwarded: 0, coinReason: 'ALREADY_REWARDED', bossHp: 0 };
const completed = { id: 'a1', status: 'COMPLETED', level, result, questions: [{ ...question, answer: 0, review: { isCorrect: true, correctAnswer: 0, explanation: 'Mai is singular: plays.' } }] };
async function main() {
  await new Promise(resolve => server.listen(4362, '127.0.0.1', resolve));
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const checks = [], errors = [], requests = [];
  try {
    // New nonpersistent browser context: no user cookies, drafts or cache are touched.
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    let authenticated = true, scenario = 'normal';
    await context.route('**/*', async route => {
      const url = new URL(route.request().url()), p = url.pathname.replace(/\/$/, '');
      if (!p.startsWith('/auth/') && !p.startsWith('/api/')) return url.origin === origin ? route.continue() : route.abort();
      requests.push({ path: p, method: route.request().method() });
      let data, status = 200;
      if (p === '/auth/me') { data = authenticated ? { user: { id: 'brand-qa', email: 'learner@example.test', role: 'STUDENT' } } : {}; status = authenticated ? 200 : 401; }
      else if (p === '/api/leaderboard') data = { players: [{ rank: 1, name: 'Learner', coins: 0, stars: 3, isCurrentUser: true }] };
      else if (p === '/api/tenses') data = { tenses: [{ id: 't1', name: 'Present Simple', order: 1, isUnlocked: true }] };
      else if (p === '/api/levels') data = { levels: [level] };
      else if (p === '/api/tenses/t1/journey') data = { tense: { id: 't1', name: 'Present Simple' }, nodes: [level, boss] };
      else if (p === '/api/levels/attempts/completed/t1') data = [];
      else if (p === '/api/levels/l1/attempts') data = { id: 'active1', status: 'ACTIVE', level, result: null, questions: [question] };
      else if (p === '/api/levels/attempts/a1') data = completed;
      else if (p === '/api/bosses/b1') {
        if (scenario === 'loading') await new Promise(resolve => setTimeout(resolve, 900));
        status = scenario === 'error' ? 500 : 200;
        data = scenario === 'error' ? { message: 'Fixture connection error' } : { ...boss, unlocked: scenario !== 'locked' };
      }
      else if (p === '/api/boss-attempts/ba1') data = { id: 'ba1', bossId: 'b1', status: scenario === 'result' ? 'COMPLETED' : 'ACTIVE', bossHp: scenario === 'result' ? 0 : 100, currentPosition: 1, totalQuestions: 10, correctCount: 0, currentQuestion: question, result: scenario === 'result' ? { ...result, score: 10 } : null };
      else throw new Error('Unexpected fixture request: ' + p);
      return route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': origin, 'access-control-allow-credentials': 'true' }, body: JSON.stringify(data) });
    });
    // Resume a fixture attempt without starting a real battle or changing progress.
    await context.addInitScript(() => sessionStorage.setItem('boss-attempt:b1', 'ba1'));
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
    async function shot(name, requireLogo = true) {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(120);
      const logos = page.locator('img[src*="sun-logo.svg"]');
      if (requireLogo) assert(await logos.count() > 0, name + ': expected brand logo');
      for (const logo of await logos.all()) {
        if (!await logo.isVisible()) continue;
        await logo.evaluate(img => img.decode());
        const box = await logo.boundingBox();
        assert.equal(box.width, box.height, name + ': square logo');
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ': no horizontal overflow');
      const file = `${page.viewportSize().width}-${name}.png`;
      await page.screenshot({ path: path.join(out, file), fullPage: true });
      checks.push({ name, file, route: new URL(page.url()).pathname, colorScheme: await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), fixture: true });
    }
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 960 });
      for (const [url, ready, name] of [
        ['/login', 'form', 'login'], ['/register', 'form', 'register'],
        ['/home', '.home-lobby', 'home'], ['/tenses', 'h2', 'tenses'],
        ['/tenses/t1/levels', '.journey-level', 'journey'],
        ['/play/l1', 'h2', 'play'], ['/play/l1?completed=a1', '[role="dialog"]', 'level-result'],
        ['/play/l1/review/a1', '[aria-label="Câu 1 trên 1"]', 'review'],
      ]) {
        scenario = 'normal'; authenticated = !['login', 'register'].includes(name);
        await page.goto(origin + url); await page.locator(ready).first().waitFor();
        await shot(name);
        if (width === 390 && name === 'home') {
          await page.getByRole('button', { name: 'Mở menu', exact: true }).click();
          await page.getByRole('dialog').waitFor(); await shot('drawer');
          await page.keyboard.press('Escape'); assert.equal(await page.getByRole('dialog').count(), 0);
        }
      }
      authenticated = true;
      for (const [state, selector] of [['normal', '.battle-question'], ['result', '.boss-result'], ['locked', '.battle-state'], ['error', '.battle-state'], ['loading', '.battle-state']]) {
        scenario = state;
        await page.goto(origin + '/bosses/b1'); await page.locator(selector).waitFor();
        await shot('boss-' + state, phase === 'after' && state === 'normal');
        if (state === 'normal' && phase === 'after') {
          assert.equal(await page.locator('.battle-question__head svg').count(), 0);
          assert.equal(await page.locator('.battle-stage__brand img[src*="sun-logo.svg"]').count(), 1);
          await page.emulateMedia({ colorScheme: 'dark' }); await shot('boss-dark-preference');
          await page.emulateMedia({ colorScheme: 'light' });
        }
      }
      await page.goto(origin + '/brand-audit-not-found'); await page.getByRole('heading', { name: 'Không tìm thấy trang' }).waitFor();
      await shot('404', false);
    }
    const favicon = await page.locator('link[rel="icon"]').getAttribute('href');
    if (phase === 'after') assert(favicon.includes('?v=sun-'), 'versioned favicon bypasses old URL cache');
    const response = await context.request.get(origin + favicon);
    assert(response.ok());
    assert.equal(await response.text(), fs.readFileSync(path.join(root, 'frontend/public/favicon.svg'), 'utf8'));
    const cache = await page.evaluate(async () => ({ workers: 'serviceWorker' in navigator ? (await navigator.serviceWorker.getRegistrations()).length : 0, cacheStorage: await caches.keys() }));
    await page.setContent(`<body style="background:#fff;padding:24px;font:16px Arial">Clean context favicon — 16 / 32 px<br>${[16,32].map(size => `<img src="${origin + favicon}" width="${size}" height="${size}" style="margin:24px">`).join('')}</body>`);
    await page.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    await page.screenshot({ path: path.join(out, 'favicon-clean-context.png') });
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'checks.json'), JSON.stringify({ phase, checks, favicon, cache, pageErrors: errors, apiRequests: requests, limitations: ['HTTP fixtures only; real authenticated accounts and database were not used.', 'Headless Chrome has no tab strip to inspect visually.', 'No separate dark theme or collapsed sidebar rail exists in source.'] }, null, 2));
    console.log(`PASS ${phase}: ${checks.length} visual states, no page errors, favicon checked in clean context`);
  } finally { await browser.close(); server.close(); }
}
main().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
