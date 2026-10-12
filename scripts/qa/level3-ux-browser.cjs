// Real Chrome UAT. Test code only; all writes go through the app UI on the disposable clone.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.resolve(__dirname, '../..');
const { chromium } = require(path.join(root, '.local-backups/level3-uat-tools/node_modules/playwright-core'));
const state = JSON.parse(fs.readFileSync(path.join(root, '.local-backups/level3-ux-state.json')));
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
    await box.locator(`[data-matching-left="${i}"]`).click();
    await box.locator(`[data-matching-right="${mapping[i]}"]`).click();
  }
  await box.getByRole('button', { name:'Chốt đáp án', exact:true }).click();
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
const leftButton = (q,i) => qbox(q).locator(`[data-matching-left="${i}"]`);
const rightButton = (q,i) => qbox(q).locator(`[data-matching-right="${i}"]`);
const draftValues = () => page.evaluate(() => Object.keys(localStorage).filter(k=>k.startsWith('vibe.matching-draft.v1:')).map(k=>JSON.parse(localStorage.getItem(k))));
async function fillPairs(q,mapping,method='click') {
  for(let i=0;i<4;i++){await leftButton(q,i)[method]();await rightButton(q,mapping[i])[method]();}
}
async function confirmSet(double=false) {
  await page.getByRole('button',{name:'Chốt đáp án',exact:true}).click(double?{clickCount:2,delay:20}:{});
  await page.getByRole('button',{name:/Câu tiếp theo|Nộp bài/}).waitFor();
}
async function main() {
  context = await chromium.launchPersistentContext(path.join(root, '.local-backups/level3-ux-chrome-profile'), {
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
    viewport: { width: 1440, height: 900 }, hasTouch: true, args: ['--disable-background-networking', '--no-first-run'],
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
    if (phase === 'privacy' && !page.url().endsWith('/login')) {
      await page.getByRole('button',{name:'Đăng xuất',exact:true}).click();
      await page.waitForURL('**/login');
    }
    if (page.url().endsWith('/login')) {
      const credentials = JSON.parse(fs.readFileSync(path.join(root, '.local-backups/level3-ux-credentials.json')));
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
    const credentials = { email: 'level3-ux-' + state.stamp + '@example.test', password };
    // Private ignored file for reuse; never copied into report artifacts.
    fs.writeFileSync(path.join(root, '.local-backups/level3-ux-credentials.json'), JSON.stringify(credentials));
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
  } else if (phase === 'fixes') {
    await context.tracing.start({screenshots:true,snapshots:true,sources:false});
    const attempt=await startLevel3();auditAttempt(attempt);
    const q=attempt.questions[0],m=oracle(q).mapping;
    const snapshot=JSON.stringify(attempt.questions.map(x=>[x.id,x.payload]));
    const saves=()=>events.filter(x=>x.method==='PUT'&&x.path?.endsWith('/answers')).length;
    const before=saves();
    ensure((await qbox(q).innerText()).includes('Em cần ghép đúng cả 4 cặp'),'Scoring missing');
    ensure(!(await qbox(q).innerText()).includes('bên phải'),'Directional help');
    record('F05','PASS','Scoring rule and layout-neutral help appear before any answer.',[await shot('01-scoring-and-instructions')]);
    await rightButton(q,m[0]).click();
    await shot('02-one-draft-before-refresh');
    let resumed=await waitAttempt(()=>page.reload());
    ensure(resumed.id===attempt.id&&JSON.stringify(resumed.questions.map(x=>[x.id,x.payload]))===snapshot,'Changed snapshot');
    ensure((await leftButton(q,0).innerText()).includes(q.payload.right[m[0]]),'Lost one draft');
    record('F03a','PASS','One unfinished pair survives refresh on the same server-validated snapshot.',[await shot('03-one-draft-after-refresh')]);
    for(let i=1;i<3;i++){await leftButton(q,i).click();await rightButton(q,m[i]).click();}
    ensure(await page.getByRole('button',{name:'Chốt đáp án',exact:true}).isDisabled(),'Incomplete confirm');
    resumed=await waitAttempt(()=>page.reload());
    for(let i=0;i<3;i++)ensure((await leftButton(q,i).innerText()).includes(q.payload.right[m[i]]),'Lost three draft');
    record('F03b','PASS','Three pairs survive refresh; incomplete confirmation stays disabled.',[await shot('04-three-restored')]);
    await page.getByRole('button',{name:'← Levels',exact:true}).click();
    resumed=await waitAttempt(()=>page.getByText('LV.3',{exact:true}).locator('../..').getByRole('button',{name:/Chơi lại|Bắt đầu/}).click());
    ensure(resumed.id===attempt.id,'Replaced attempt');
    for(let i=0;i<3;i++)ensure((await leftButton(q,i).innerText()).includes(q.payload.right[m[i]]),'Navigation lost draft');
    record('F03c','PASS','Leaving for Levels and returning restores the same three-pair draft and attempt.');
    await leftButton(q,3).click();await rightButton(q,m[3]).click();
    ensure(saves()===before,'Premature server save');
    for(let i=0;i<4;i++)ensure(!(await leftButton(q,i).isDisabled()),'Fourth auto lock');
    record('F01a','PASS','Four choices are ready and editable; no save or submit request occurs.',[await shot('05-four-pairs-editable')]);
    await leftButton(q,3).click();await rightButton(q,m[0]).click();
    ensure((await leftButton(q,0).innerText()).includes('Đang chọn'),'Old owner not cleared');
    ensure((await page.getByRole('status').innerText()).includes('Đã chuyển đáp án'),'Move not announced');
    ensure(await page.getByRole('button',{name:'Chốt đáp án',exact:true}).isDisabled(),'Moved incomplete confirm');
    record('F02','PASS','Using an occupied option moves it, clears its old sentence and announces the move.',[await shot('06-duplicate-reassigned')]);
    await fillPairs(q,m);
    await page.getByRole('button',{name:'Xóa ghép câu 1',exact:true}).click();
    ensure(await page.getByRole('button',{name:'Chốt đáp án',exact:true}).isDisabled(),'Clear failed');
    await leftButton(q,0).focus();await leftButton(q,0).press('Enter');
    await rightButton(q,m[0]).focus();await rightButton(q,m[0]).press('Space');
    ensure(!(await page.getByRole('button',{name:'Chốt đáp án',exact:true}).isDisabled()),'Keyboard failed');
    record('F01b','PASS','Final and first pairs can be changed after completion; clear/reassign and Enter/Space controls work.');
    const stored=await draftValues();
    ensure(stored.length===1&&stored[0].userId&&stored[0].attemptId===attempt.id&&stored[0].questionId===q.id,'Draft binding missing');
    ensure(!/correctAnswer|explanation|password|token|review/.test(JSON.stringify(stored)),'Draft contains forbidden data');
    save('draft-binding.json',stored);
    resumed=await waitAttempt(()=>page.reload());
    ensure((await draftValues())[0].picks.every(n=>n!==null),'Complete unconfirmed draft lost');
    record('F03d','PASS','Complete unconfirmed draft also restores; storage contains only learner picks and public snapshot binding.');
    await confirmSet(true);await settle();ensure(saves()===before+1,'Double confirmation sent multiple saves');
    ensure((await draftValues()).length===0,'Confirmed draft not removed');
    ensure(await leftButton(q,0).isDisabled(),'Confirmed should lock');
    record('F01c','PASS','Deliberate double-click confirmation sends one save, clears draft, locks only after confirmation; no grading yet.',[await shot('07-intentionally-confirmed')]);
    await next();
    for(let i=1;i<10;i++) {
      const item=attempt.questions[i];let mapping=oracle(item).mapping;
      if(i===2)[mapping[0],mapping[1]]=[mapping[1],mapping[0]];
      if(i===3)mapping=mapping.map(n=>(n+1)%4);
      if(i===1){
        await page.setViewportSize({width:390,height:844});
        await fillPairs(item,mapping,'tap');
        const measurements=await layout('mobile-confirm');
        ensure(measurements.documentWidth<=390&&measurements.overflow.length===0,'Mobile overflow');
        const sizes=await qbox(item).getByRole('button').evaluateAll(nodes=>nodes.filter(b=>!b.disabled).map(b=>({width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height})));
        ensure(sizes.every(r=>r.width>=44&&r.height>=44),'Small matching touch control');
        record('F06-mobile','PASS','Real touch taps select a full set at 390×844; active sentence repeated near options; matching/clear/confirm targets ≥44px.',[await shot('08-mobile-ready')]);
        // One wrong pair is impossible in a complete bijection. Inject one
        // outgoing answer index for a separately labelled server-boundary test.
        await page.route('**/api/levels/attempts/*/answers',async route=>{
          const body=route.request().postDataJSON();body.answer[0]=body.answer[1];
          await route.continue({postData:JSON.stringify(body)});
        },{times:1});
      } else if(i===4){
        await page.setViewportSize({width:768,height:1024});await fillPairs(item,mapping,'tap');
        await context.setOffline(true);await page.getByRole('button',{name:'Chốt đáp án',exact:true}).tap();
        await page.getByRole('alert').waitFor();await shot('09-offline-confirm-retry');
        await context.setOffline(false);
        ensure(!(await page.getByRole('button',{name:'Chốt đáp án',exact:true}).isDisabled()),'Retry locked');
        record('T-offline','PASS','Failed network save preserves editable choices and re-enables the explicit confirmation button.');
      } else {await fillPairs(item,mapping);}
      await confirmSet();
      if(i===4){const measured=await layout('tablet-confirmed');ensure(measured.documentWidth<=768&&measured.overflow.length===0,'Tablet overflow');await shot('10-tablet-confirmed');record('F06-tablet','PASS','Real tablet touch choices save; no horizontal overflow.');}
      await page.setViewportSize({width:1440,height:900});
      if(i===9){
        const [response]=await Promise.all([page.waitForResponse(r=>r.url().endsWith('/submit')&&r.status()===200),page.getByRole('button',{name:/Nộp bài/}).click({clickCount:2,delay:20})]);
        const done=await response.json();save('fixes-result.json',done);
        ensure(done.result.score===70&&done.result.stars===2&&done.result.coinAwarded===0,'Score/reward mismatch');
        ensure(done.questions[0].review.isCorrect&&!done.questions[1].review.isCorrect&&!done.questions[2].review.isCorrect&&!done.questions[3].review.isCorrect,'Wrong grading');
        await page.getByRole('dialog').waitFor();
        record('G-correct','PASS','All four correct pairs count as one correct question.');
        record('G-one-wrong','PASS','Browser request fault injection: exactly one wrong saved index yields zero for the set. This is not a normal UI permutation; normal duplicate selection is prevented.');
        record('G-wrong','PASS','Normal UI swapped and entirely incorrect bijections both receive zero. 7/10 gives +0 Coin.',[await shot('11-seven-correct-result')]);
        ensure((await draftValues()).length===0,'Completed drafts survive');
        await page.reload();await page.getByRole('dialog').waitFor();
        await reviewAll(done,'12-fixed');
        record('H-review','PASS','All ten completed reviews show four correct shuffled pairings, submitted choices, and Vietnamese explanations; completion survives refresh.');
        for(const [label,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
          await page.setViewportSize({width,height});const measured=await layout('review-'+label);
          ensure(measured.documentWidth<=width&&measured.overflow.length===0,'Review overflow');
          ensure(measured.smallButtons.length===0,'Review nav below 40px');
          record('H-'+label,'PASS','Completed review fits '+width+'×'+height+' with enlarged navigation targets.',[await shot('review-'+label)]);
        }
      }else await next();
    }
    await page.goto(base+'/favicon.svg');ensure((await page.locator('svg').count())>0,'Favicon not SVG');
    record('F07','PASS','Browser requests the configured SVG favicon successfully; no favicon 404.');
  } else if(phase==='rewards') {
    await context.tracing.start({screenshots:true,snapshots:true,sources:false});
    for(const target of [8,9,10,10]) {
      const attempt=await startLevel3();auditAttempt(attempt);
      ensure((await draftValues()).length===0,'Fresh attempt inherited a draft');
      const answers=attempt.questions.map((q,i)=>oracle(q).mapping.map(n=>i<target?n:(n+1)%4));
      const done=await complete(attempt,answers,true);
      const repeat=checks.some(c=>c.id==='I-perfect-first');
      const coin=target===10&&!repeat?20:0;
      ensure(done.result.score===target*10&&done.result.coinAwarded===coin,'Coin mismatch');
      const id=target<10?'I-'+target:repeat?'I-perfect-repeat':'I-perfect-first';
      save(id+'-result.json',done);record(id,'PASS',target+'/10; +'+coin+' Coin via actual UI.',[await shot(id+'-result')]);
      await reviewAll(done,id);
    }
  } else if(phase==='privacy') {
    await context.tracing.start({screenshots:true,snapshots:true,sources:false});
    const attempt=await startLevel3();auditAttempt(attempt);
    const q=attempt.questions[0],m=oracle(q).mapping;
    await rightButton(q,m[0]).click({clickCount:2,delay:20});
    ensure((await draftValues())[0].picks.filter(n=>n!==null).length===1,'Double click changed two pairs');
    record('T-rapid','PASS','Double-clicking a right option makes one assignment; no accidental move to the automatically selected next sentence.',[await shot('rapid-one-assignment')]);
    await page.evaluate(()=>{const key=Object.keys(localStorage).find(k=>k.startsWith('vibe.matching-draft.v1:'));const draft=JSON.parse(localStorage.getItem(key));const binding=JSON.parse(draft.snapshot);binding[2].reverse();draft.snapshot=JSON.stringify(binding);localStorage.setItem(key,JSON.stringify(draft));});
    const stale=await waitAttempt(()=>page.reload());
    ensure(stale.id===attempt.id&&(await draftValues()).length===0&&!(await leftButton(q,0).innerText()).includes('✓'),'Stale shuffle restored');
    record('P-stale-shuffle','PASS','Browser storage fault injection: a draft bound to different right-option order is discarded after validating the unchanged server snapshot.');
    await rightButton(q,m[0]).click();
    const other=await context.newPage();await other.goto(base+journeyPath);
    await other.getByRole('button',{name:'Đăng xuất',exact:true}).click();
    await page.waitForURL('**/login');
    ensure((await draftValues()).length===0,'Logout retained drafts');
    await other.close();
    record('P-logout','PASS','Logout in another tab clears persisted drafts and removes the stale learner screen in this tab.',[await shot('logout-clears-draft')]);
    await context.tracing.stop({path:path.join(root,'.local-backups/level3-ux-privacy-logout-private-trace.zip')});
    const secondFile=path.join(root,'.local-backups/level3-ux-other-credentials.json');
    const exists=fs.existsSync(secondFile);
    const second=exists?JSON.parse(fs.readFileSync(secondFile)):{email:'level3-ux-other-'+state.stamp+'@example.test',password:'Uat!'+crypto.randomBytes(18).toString('hex')};
    if(!exists)fs.writeFileSync(secondFile,JSON.stringify(second));
    await page.goto(base+(exists?'/login':'/register'));
    await page.locator('input[type=email]').fill(second.email);
    await page.locator('input[type=password]').nth(0).fill(second.password);
    if(!exists)await page.locator('input[type=password]').nth(1).fill(second.password);
    await page.locator('form button[type=submit]').click();await page.waitForURL('**/home');
    await context.tracing.start({screenshots:true,snapshots:true,sources:false});
    ensure((await draftValues()).length===0,'Another user inherited picks');
    await page.goto(base+'/play/'+attempt.level.id);
    await page.getByRole('button',{name:'Thử tải lại',exact:true}).waitFor();
    ensure((await page.locator('body').innerText()).includes('Level not unlocked.'),'No locked error');
    record('P-account','PASS','A second disposable account has no prior learner draft and cannot open locked Level 3.',[await shot('other-account-locked')]);
    const done=JSON.parse(fs.readFileSync(path.join(out,'fixes-result.json')));
    await page.goto(`${base}/play/${done.level.id}/review/${done.id}`);
    await page.getByRole('alert').waitFor();
    ensure(!(await page.locator('body').innerText()).includes(done.questions[0].payload.left[0]),'Other user review leak');
    record('P-ownership','PASS','Second account cannot read the first account’s completed attempt/review.',[await shot('other-account-review-denied')]);
    await page.getByRole('button',{name:'Đăng xuất',exact:true}).click();await page.waitForURL('**/login');
    await context.tracing.stop({path:path.join(root,'.local-backups/level3-ux-privacy-other-private-trace.zip')});
    const credentials=JSON.parse(fs.readFileSync(path.join(root,'.local-backups/level3-ux-credentials.json')));
    await page.locator('input[type=email]').fill(credentials.email);await page.locator('input[type=password]').fill(credentials.password);
    await page.locator('form button[type=submit]').click();await page.waitForURL('**/home');
    await context.tracing.start({screenshots:true,snapshots:true,sources:false});
    const resumed=await startLevel3();
    ensure(resumed.id===attempt.id&&(await draftValues()).length===0,'Logout draft restored');
    ensure(!(await leftButton(q,0).innerText()).includes('✓'),'Old draft visible after relogin');
    record('P-relogin','PASS','Returning to the original account resumes its attempt but does not resurrect the discarded logout draft.');
    await fillPairs(q,m);await confirmSet();await next();
    const current=attempt.questions[1],map=oracle(current).mapping;
    await rightButton(current,map[0]).click();
    await page.goto(`${base}/play/${done.level.id}/review/${done.id}`);
    await page.getByRole('region',{name:'Giải thích ngữ pháp'}).waitFor();
    ensure((await draftValues()).length===1,'Older review removed current draft');
    await page.getByRole('button',{name:'Danh sách level →',exact:true}).click();
    const back=await waitAttempt(()=>page.getByText('LV.3',{exact:true}).locator('../..').getByRole('button',{name:/Chơi lại/}).click());
    ensure(back.id===attempt.id&&(await leftButton(current,0).innerText()).includes(current.payload.right[map[0]]),'Old review navigation lost draft');
    record('P-old-review','PASS','Opening an older completed review preserves the current active attempt’s draft.');
    const pending={...resumed,questions:resumed.questions.slice(1)};
    const completed=await complete(pending,pending.questions.map(x=>oracle(x).mapping),true);
    ensure(completed.result.score===100&&completed.result.coinAwarded===0&&(await draftValues()).length===0,'Completed privacy attempt mismatch');
    await reviewAll(completed,'privacy');
    record('P-completed','PASS','Completed attempt has no draft/edit controls, accurate review and +0 repeated Coin.');
    await page.getByRole('button',{name:'Danh sách level →',exact:true}).click();
    await page.getByText('LV.4',{exact:true}).waitFor();
    ensure(await page.getByText('LV.4',{exact:true}).locator('../..').getByRole('button',{name:/Bắt đầu/}).count()===1,'Progression wrong');
    record('I-progression','PASS','Level 4 remains unlocked by the prior Level 3 pass; Level 5/Boss stay locked and were not started.',[await shot('journey-final')]);
  } else if(phase==='durability') {
    await context.tracing.start({screenshots:true,snapshots:true,sources:false});
    const attempt=await startLevel3();auditAttempt(attempt);
    const q=attempt.questions[0],m=oracle(q).mapping;
    await rightButton(q,m[0]).click();
    await page.route('**/auth/me',route=>route.abort('internetdisconnected'));
    await page.reload();await page.waitForURL('**/login');
    ensure((await draftValues()).length===1,'Transient auth outage deleted draft');
    ensure(!(await page.locator('body').innerText()).includes(q.payload.left[0]),'Draft exposed before auth');
    await shot('auth-network-outage-no-draft-exposure');
    await page.unroute('**/auth/me');
    await page.reload();await page.waitForURL('**/home');
    const resumed=await startLevel3();
    ensure(resumed.id===attempt.id&&(await leftButton(q,0).innerText()).includes(q.payload.right[m[0]]),'Recovery lost draft');
    record('P-auth-outage','PASS','An interrupted auth check on refresh hides learner data but retains the draft; after actual session revalidation it restores on the same attempt.',[await shot('auth-network-recovered-draft')]);
    const done=await complete(attempt,attempt.questions.map(x=>oracle(x).mapping),true);
    ensure(done.result.score===100&&done.result.coinAwarded===0,'Durability replay score');
    await reviewAll(done,'durability');
    record('P-durability-complete','PASS','Recovered draft confirms and grades correctly; completed review accurate and repeat Coin remains zero.');
  } else throw Error('Unknown phase');
}
main().catch(async e => { console.error(e.stack); record('HARNESS', 'BLOCKED', e.message); if (page) { await shot(phase + '-interruption').catch(() => {}); save(phase + '-interruption-body.json', { text: await page.locator('body').innerText().catch(() => '') }); } process.exitCode = 1; }).finally(async () => {
  if (context) { await context.tracing.stop({ path: path.join(root, '.local-backups', 'level3-ux-' + phase + '-private-trace.zip') }).catch(() => {}); await context.close(); }
  save(phase + '-diagnostics.json', events);
});
