// Documentation-only audit. Reuses existing isolated fixtures without modifying
// the application or previous QA evidence. Run: node <this file>.
const fs = require('fs');
const path = require('path');
const Module = require('module');
const crypto = require('crypto');
const root = path.resolve(__dirname, '../../..');
const source = path.join(root, 'scripts/qa/academy-ui/browser.cjs');
const folder = path.join(__dirname, 'observed');
fs.mkdirSync(folder, { recursive: true });
const digest = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function files(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]); }
const protectedFiles = [...files(path.join(root, 'frontend/src')), ...['frontend/index.html', 'frontend/tailwind.config.js', 'frontend/package.json', 'frontend/package-lock.json'].map(p => path.join(root, p))];
const before = Object.fromEntries(protectedFiles.map(p => [path.relative(root, p), digest(p)]));
fs.writeFileSync(path.join(__dirname, 'source-before.json'), JSON.stringify(before, null, 2));
let code = fs.readFileSync(source, 'utf8');
code = code.replace("const out = path.join(root, 'docs/qa/academy-ui-20261017', mode);", `const out = ${JSON.stringify(folder)};`);
code = code.replace("path.join(out, '../baseline/behavior.json')", "path.join(root, 'docs/qa/academy-ui-20261017/baseline/behavior.json')");
code = code.replace('async function shot(name) {', String.raw`
const measurements = [];
async function measure(name) {
  const samples = await page.evaluate(() => {
    const selectors = ['body','main','header','aside','.home-hero','#home-hero-title','.academy-card','h1','h2','h3','.quiz-prompt','.quiz-passage','.quiz-rule','.quiz-instructions','.quiz-option','.quiz-fill','.academy-button','.academy-input','.result-score','.battle-hud'];
    return selectors.flatMap(selector => [...document.querySelectorAll(selector)].filter(e => e.getClientRects().length).slice(0, 4).map(e => {
      const s = getComputedStyle(e), r = e.getBoundingClientRect();
      return { selector, text: e.textContent.trim().slice(0, 100), x:r.x,y:r.y,width:r.width,height:r.height, styles:Object.fromEntries(['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','borderColor','borderWidth','borderRadius','padding','gap','boxShadow','outlineColor','outlineWidth','outlineOffset'].map(k => [k,s[k]])) };
    }));
  });
  const cdp = await context.newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root: dom } = await cdp.send('DOM.getDocument');
  const fonts = [];
  for (const selector of ['h1','.quiz-prompt','.quiz-passage','.academy-button']) {
    const {nodeId} = await cdp.send('DOM.querySelector', {nodeId:dom.nodeId, selector});
    if (nodeId) fonts.push({selector,...await cdp.send('CSS.getPlatformFontsForNode',{nodeId})});
  }
  await cdp.detach();
  measurements.push({name,viewport:page.viewportSize(),route:new URL(page.url()).pathname,samples,fonts});
  save('measurements.json',measurements);
}
async function shot(name) {
  await page.waitForTimeout(60);
  await measure(name);`);
code = code.replace("record('three viewports, long text/names/numbers, empty/error/loading states');", String.raw`
record('three viewports, long text/names/numbers, empty/error/loading states');
await page.setViewportSize({width:1440,height:900});
await go('/home');
const cta = page.getByRole('button',{name:/Vào học/});
await cta.hover(); await shot('home-cta-hover');
await page.mouse.move(0,0); await cta.focus(); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await shot('home-cta-keyboard-focus');
state.attempts[1] = makeAttempt(1); await go('/play/l1'); await page.locator('.quiz-option').first().hover(); await shot('mc-hover');
await page.mouse.move(0,0); await page.locator('.quiz-option').first().focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await shot('mc-keyboard-focus');
state.attempts[5] = makeAttempt(5); await go('/play/l5'); await choose(5); await shot('tfng-selected-draft');
record('design audit: computed typography, platform fonts, hover/focus and draft selection');
`);
process.on('exit', () => {
  const changed = protectedFiles.filter(p => before[path.relative(root,p)] !== digest(p)).map(p => path.relative(root,p));
  fs.writeFileSync(path.join(__dirname,'source-unchanged.json'), JSON.stringify({files:protectedFiles.length,changed},null,2));
});
const auditModule = new Module(source, module);
auditModule.filename = source;
auditModule.paths = Module._nodeModulePaths(path.dirname(source));
auditModule._compile(code, source);
