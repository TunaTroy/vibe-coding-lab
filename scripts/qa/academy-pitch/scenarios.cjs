async function main() {
  await new Promise(resolve => server.listen(4350, '127.0.0.1', resolve));
  browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.route('**/*', routeApi);
  await context.addInitScript(() => { let seed=123; Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646; });
  page=await context.newPage(); page.setDefaultTimeout(10000); page.on('pageerror', e=>pageErrors.push(e.message));
  state.attempts[1]=complete(makeAttempt(1));
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:width<768?844:900});
    for(const [url,name] of [['/home','home'],['/tenses/t1/levels','levels'],['/tenses','tenses']]) {await go(url); await page.waitForTimeout(250); await shot(name);}
    for(let order=1;order<=5;order++) {state.attempts[order]=makeAttempt(order); await go('/play/l'+order);await page.locator('.quiz-question').waitFor();await shot('type-'+order);}
    await page.evaluate(()=>sessionStorage.clear());state.bossLocked=false;state.bossComplete=false;await go('/bosses/b1');await page.getByRole('button',{name:/Bắt đầu trận đấu|BẮT ĐẦU TRẬN ĐẤU/}).waitFor();await shot('boss-intro');
    state.bossPosition=5;await page.evaluate(()=>sessionStorage.setItem('boss-attempt:b1','ba1'));await go('/bosses/b1');await page.locator('.quiz-question').waitFor();await shot('boss-tfng');
    state.attempts[1]=complete(makeAttempt(1));
  }
  await page.setViewportSize({width:390,height:844});
  for(const value of ['empty','error']) {state.listState=value;for(const [url,name] of [['/home','home'],['/tenses/t1/levels','levels']]){await go(url);await page.waitForTimeout(250);await shot(name+'-'+value)}}state.listState='';
  state.delay=800;await go('/home');await shot('home-loading');state.delay=0;await page.waitForTimeout(1800);
  const originalName=levels[2].name;levels[2].name='Matching · Ghép câu tiếng Anh và nghĩa tiếng Việt với tên bài rất dài để kiểm tra xuống dòng';await go('/tenses/t1/levels');await shot('levels-long-name');levels[2].name=originalName;
  await go('/home');await page.getByRole('button',{name:'Mở menu'}).click();await shot('drawer');await page.keyboard.press('Shift+Tab');assert(await page.getByRole('dialog').evaluate(e=>e.contains(document.activeElement)));await page.keyboard.press('Escape');assert(await page.getByRole('button',{name:'Mở menu'}).evaluate(e=>e===document.activeElement));
  if(mode==='after') {
    await page.getByRole('button',{name:'Vào lộ trình'}).click();await page.waitForURL('**/tenses/t1/levels');
    await page.locator('[data-level-state="next"]').waitFor();
    assert.equal(await page.locator('[data-level-state="next"]').count(),1);
    assert.equal(await page.locator('.topbar-wallet strong').innerText(),'1.234.567.886');
    await page.getByText('Đã nhận 40 Coin ở lượt perfect này.',{exact:true}).waitFor();
    await page.locator('[data-level-state="next"]').getByRole('button',{name:'Bắt đầu',exact:true}).click();await page.waitForURL('**/play/l3');
    await go('/tenses/t1/levels');assert.equal(await page.locator('[data-level-state="locked"] button').count(),0);
    await page.getByText('Xem bài đã làm',{exact:true}).click();await page.getByRole('button',{name:/100 điểm/}).click();await page.waitForURL('**/play/l1/review/a1');await shot('review');
    levels.forEach(l=>{l.passed=true;l.unlocked=true});boss.unlocked=true;
    await go('/home');await page.waitForTimeout(200);await shot('home-next-boss');
    await go('/tenses/t1/levels');await shot('levels-next-boss');await page.getByRole('link',{name:/Vào trận Boss/}).click();await page.waitForURL('**/bosses/b1');
    boss.passed=true;boss.bestScore=10;boss.bestStars=3;await go('/home');await page.waitForTimeout(200);await shot('home-completed');
    levels.forEach((l,i)=>{l.passed=i<2;l.unlocked=i<3});boss.unlocked=false;boss.passed=false;
    state.attempts[1].result.coinReason='ALREADY_CLAIMED';state.attempts[1].result.coinAwarded=0;
    await go('/tenses/t1/levels');await shot('levels-reward-already-claimed');
    assert(!(await page.locator('.level-reward-note').innerText()).includes('40 Coin'));
    state.attempts[1].result.coinReason='FIRST_PERFECT';state.attempts[1].result.coinAwarded=40;
    await go('/home');const button=page.getByRole('button',{name:'Vào lộ trình'});await button.hover();await page.waitForTimeout(150);await shot('cta-hover');await page.mouse.down();await shot('cta-pressed');await page.mouse.move(0,0);await page.mouse.up();await button.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');await shot('cta-focus');
    record('navigation, next/locked/completed/Boss, history, hover/pressed/focus');
  }
  // Shared Button/card/shell affect these already-accepted interactions.
  for(let order=1;order<=5;order++) await levelRegression(order);
  const writes=requests.filter(r=>/\/answers$|\/submit$/.test(r.path));save('behavior.json',writes);
  if(mode==='after') assert.deepEqual(writes,JSON.parse(fs.readFileSync(path.join(out,'../before/behavior.json'))));
  record('shared styles: five quiz types, draft/retry/submit/review and identical writes');
  if(mode==='after') assert.equal(issues.length,0,'overflow');assert.equal(pageErrors.length,0,'runtime');
}
main().catch(e=>{console.error(e);checks.push({status:'FAIL',error:e.stack});process.exitCode=1}).finally(async()=>{
  for(const [n,v] of Object.entries({checks,screenshots,issues,requests,contrast,targets,'page-errors':pageErrors}))save(n+'.json',v);
  if(page&&process.exitCode)await page.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});
  await browser?.close();server.close();
});
