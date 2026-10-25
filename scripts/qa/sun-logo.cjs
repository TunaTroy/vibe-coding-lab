// Visual check of the built app; API fixtures never touch the backend/database.
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert/strict');
const root = path.resolve(__dirname, '../..');
const { chromium } = require(path.join(root, '.local-backups/level3-uat-tools/node_modules/playwright-core'));
const phase = process.argv[2] || 'after';
const out = path.join(root, 'docs/qa/sun-logo', phase);
const dist = path.join(root, 'frontend/dist');
fs.mkdirSync(out, { recursive: true });
const server = http.createServer((req, res) => {
  const requested = path.resolve(dist, '.' + new URL(req.url, 'http://localhost').pathname);
  const file = requested.startsWith(dist + path.sep) && fs.existsSync(requested) && fs.statSync(requested).isFile() ? requested : path.join(dist, 'index.html');
  res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' })[path.extname(file)] || 'application/octet-stream');
  res.end(fs.readFileSync(file));
});
async function main() {
  await new Promise(resolve => server.listen(4361, '127.0.0.1', resolve));
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const checks = [], errors = [];
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    let authenticated = false;
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      url.pathname = url.pathname.replace(/\/$/, '');
      if (url.pathname.startsWith('/auth/') || url.pathname.startsWith('/api/')) {
        const data = url.pathname === '/auth/me' ? (authenticated ? { user: { id: 'logo-qa', email: 'learner@example.test', role: 'STUDENT' } } : {})
          : url.pathname === '/api/leaderboard' ? { players: [] }
          : url.pathname === '/api/levels' ? { levels: [] } : { tenses: [] };
        return route.fulfill({ status: url.pathname === '/auth/me' && !authenticated ? 401 : 200, contentType: 'application/json', headers: { 'access-control-allow-origin': 'http://127.0.0.1:4361', 'access-control-allow-credentials': 'true' }, body: JSON.stringify(data) });
      }
      return url.origin === 'http://127.0.0.1:4361' ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', error => { errors.push(error.message); console.error(error.message); });
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 960 });
      for (const route of ['/login', '/register', '/home']) {
        authenticated = route === '/home';
        await page.goto('http://127.0.0.1:4361' + route);
        await page.locator(route === '/home' ? 'header' : 'form').waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(250);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        if (phase === 'after') {
          for (const logo of await page.locator('img[src$="sun-logo.svg"]').all()) {
            if (!await logo.isVisible()) continue;
            const box = await logo.boundingBox();
            assert.equal(box.width, box.height);
            assert(await logo.evaluate(e => e.complete && e.naturalWidth > 0));
          }
        }
        await page.screenshot({ path: path.join(out, `${width}-${route.slice(1)}.png`), fullPage: true });
        if (route === '/home' && width < 1280) {
          await page.getByRole('button', { name: 'Mở menu', exact: true }).click();
          await page.getByRole('dialog').waitFor();
          await page.screenshot({ path: path.join(out, `${width}-sidebar-open.png`), fullPage: true });
          await page.keyboard.press('Escape');
          assert.equal(await page.getByRole('dialog').count(), 0);
        }
        checks.push({ width, route, overflow: false });
      }
    }
    const favicon = await page.locator('link[rel="icon"]').getAttribute('href');
    const response = await context.request.get('http://127.0.0.1:4361' + favicon);
    assert(response.ok());
    assert((await response.text()).includes('<svg'));
    if (phase === 'after') {
      await page.setContent(`<html><body style="margin:24px;background:#fff;font:16px Arial"><p>Logo: 16 / 24 / 32 / 48 / 128 px</p>${[16,24,32,48,128].map(size => `<img src="http://127.0.0.1:4361/sun-logo.svg" width="${size}" height="${size}" style="margin:12px;border-radius:20%">`).join('')}<p>Favicon: 16 / 32 px</p>${[16,32].map(size => `<img src="http://127.0.0.1:4361/favicon.svg" width="${size}" height="${size}" style="margin:12px">`).join('')}<div style="background:#15354a;padding:16px;margin-top:16px">${[32,48].map(size => `<img src="http://127.0.0.1:4361/sun-logo.svg" width="${size}" height="${size}" style="margin:12px;border-radius:20%">`).join('')}</div></body></html>`);
      await page.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
      await page.setViewportSize({ width: 650, height: 440 });
      await page.screenshot({ path: path.join(out, 'small-sizes.png') });
    }
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'checks.json'), JSON.stringify({ checks, favicon, pageErrors: errors, api: 'isolated read-only fixtures' }, null, 2));
    console.log(`PASS ${phase}: 9 pages, 2 drawers, no overflow or page errors, favicon SVG loads`);
  } finally { await browser.close(); server.close(); }
}
main().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
