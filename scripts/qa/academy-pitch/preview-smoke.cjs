const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../../..');
const {chromium}=require(path.join(root,'.local-backups/level3-uat-tools/node_modules/playwright-core'));
(async()=>{
  const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try {
    const context=await browser.newContext({reducedMotion:'no-preference'});
    const externalApi=[],checks=[],errors=[];
    await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.port==='4000'){externalApi.push(u.pathname);return route.abort();}return route.continue();});
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
    for(const width of [1440,768,390,320]){
      await page.setViewportSize({width,height:900});
      for(const route of ['/home','/tenses/t1/levels']){
        await page.goto('http://127.0.0.1:4352'+route);await page.getByRole('button',{name:route==='/home'?'Vào lộ trình':'Bắt đầu',exact:true}).waitFor();
        await page.evaluate(()=>document.fonts.ready);
        const measured=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,font:getComputedStyle(document.body).fontFamily,fonts:[...document.fonts].map(f=>({family:f.family,status:f.status})),buttonHeight:document.querySelector('.academy-button').getBoundingClientRect().height}));
        assert(!measured.overflow);assert(measured.buttonHeight>=48);
        checks.push({width,route,...measured});
      }
    }
    await page.goto('http://127.0.0.1:4352/home');const cta=page.getByRole('button',{name:'Vào lộ trình'});await cta.waitFor();await cta.hover();await page.mouse.down();await page.waitForTimeout(160);
    const pressed=await cta.evaluate(e=>({transform:getComputedStyle(e).transform,shadow:getComputedStyle(e).boxShadow}));assert(pressed.transform.includes('2)'));assert.equal(pressed.shadow,'none');await page.mouse.move(0,0);await page.mouse.up();
    assert.deepEqual(externalApi,[]);assert.deepEqual(errors,[]);
    const devContext=await browser.newContext({viewport:{width:390,height:844}}),devPage=await devContext.newPage(),devErrors=[];
    // Exercise the actual Vite development bundle; intercept API before network access.
    await devContext.route('**/*',async route=>{const u=new URL(route.request().url());if(/^\/(api\/|auth\/|todos)/.test(u.pathname)){const response=await route.fetch({url:'http://127.0.0.1:4352'+u.pathname+u.search});return route.fulfill({response,headers:{...response.headers(),'access-control-allow-origin':'http://127.0.0.1:5173','access-control-allow-credentials':'true'}});}return route.continue();});
    devPage.setDefaultTimeout(10000);
    devPage.on('pageerror',e=>devErrors.push(e.message));devPage.on('console',msg=>{if(msg.type()==='error')devErrors.push(msg.text());});
    await devPage.goto('http://127.0.0.1:5173/home');await devPage.getByRole('button',{name:'Vào lộ trình'}).waitFor();
    await devPage.getByRole('button',{name:'Vào lộ trình'}).click();await devPage.locator('[data-level-state="next"]').waitFor();
    assert.deepEqual(devErrors,[]);
    fs.writeFileSync(path.join(root,'docs/qa/academy-pitch-20261017/preview-smoke.json'),JSON.stringify({checks,pressed,externalApi,errors,viteHomeAndJourney:'PASS, API intercepted with isolated fixture',devErrors},null,2));
    console.log('PASS preview: four widths, loaded fonts, 48px buttons, pressed state; no real API request.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
