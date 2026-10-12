// Actual production page/components in Chrome; isolated in-memory API and auth fixtures.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),front=path.join(root,'frontend');
const esbuild=require(path.join(front,'node_modules/esbuild'));
const {chromium}=require(path.join(root,'.local-backups/level3-uat-tools/node_modules/playwright-core'));
const draft=JSON.parse(fs.readFileSync(path.join(root,'docs/curriculum/present-simple-level4-draft.json'),'utf8'));
const checks=[],diagnostics=[];const output=(name,data)=>fs.writeFileSync(path.join(__dirname,name),typeof data==='string'?data:JSON.stringify(data,null,2));
const record=(id,result,notes)=>checks.push({id,result,notes});
let fixture, saves=0, rejectSave=false;
function reset(){
  saves=0;rejectSave=false;
  const qs=[draft.questions.find(q=>q.code==='PS-L4-H16'),...draft.questions.filter(q=>q.code!=='PS-L4-H16').slice(0,9)];
  fixture={id:'audit-attempt',status:'ACTIVE',teachingFallback:false,level:{id:'audit-level',tenseId:'audit-tense',order:4,name:'Cloze Test',passScore:70,coinReward:30},questions:qs.map((q,i)=>({id:'snapshot-'+i,questionId:q.code,position:i+1,type:'CLOZE',prompt:q.prompt,payload:{segments:q.payload.segments,bank:[...q.payload.bank].reverse()},answer:null,key:q.correctAnswer.map(n=>q.payload.bank.length-1-n),explanation:q.payload.explanation})),result:null};
}
function visible(){return {...fixture,questions:fixture.questions.map(({key,explanation,...q})=>({...q,...(fixture.status==='COMPLETED'?{review:{correctAnswer:key,isCorrect:JSON.stringify(q.answer)===JSON.stringify(key),explanation}}:{})}))};}
async function main(){
  reset();
  const build=await esbuild.build({stdin:{contents:`import React from 'react';import {createRoot} from 'react-dom/client';import {BrowserRouter,Routes,Route,Link} from 'react-router-dom';import Play from './src/pages/PlayLevelPage.jsx';import Review from './src/pages/LevelAttemptReviewPage.jsx';createRoot(document.getElementById('root')).render(<BrowserRouter><div style={{padding:8,color:'#fff',background:'#333'}}>AUDIT FIXTURE · no database · <Link to='/away'>Leave fixture</Link></div><div style={{padding:16}}><Routes><Route path='/play/:levelId' element={<Play/>}/><Route path='/play/:levelId/review/:attemptId' element={<Review/>}/><Route path='*' element={<Link to='/play/audit-level'>Return to passage</Link>}/></Routes></div></BrowserRouter>);`,resolveDir:front,loader:'jsx'},bundle:true,write:false,format:'iife',jsx:'automatic',plugins:[{name:'audit-fixtures',setup(build){
    build.initialOptions.define={'import.meta.env':'{}'};
    build.onResolve({filter:/\/hooks\/useAuth$/},()=>({path:'auth',namespace:'fixture'}));
    build.onResolve({filter:/\/services\/levelService$/},()=>({path:'api',namespace:'fixture'}));
    build.onLoad({filter:/.*/,namespace:'fixture'},({path:p})=>({loader:'js',contents:p==='auth'?`const user={id:'audit-user',email:'audit@example.invalid',coinBalance:0};export const useAuth=()=>({user,logout:async()=>{},refreshUser:()=>{}});`:`const get=async(url,body)=>{const r=await fetch(url,{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const data=await r.json();if(!r.ok)throw Object.assign(new Error(data.message),{status:r.status});return data};export const startLevelAttempt=()=>get('/fixture/attempt');export const fetchLevelAttempt=()=>get('/fixture/attempt');export const saveLevelAnswer=(attempt,questionId,answer)=>get('/fixture/answer',{questionId,answer});export const submitLevelAttempt=()=>get('/fixture/submit',{});`}));
  }}]});
  const css=fs.readFileSync(path.join(front,'dist/assets',fs.readdirSync(path.join(front,'dist/assets')).find(n=>n.endsWith('.css'))));
  const server=http.createServer(async(req,res)=>{
    if(req.url==='/bundle.js'){res.setHeader('Content-Type','text/javascript');res.end(build.outputFiles[0].contents);return;}
    if(req.url==='/style.css'){res.setHeader('Content-Type','text/css');res.end(css);return;}
    if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return;}
    if(req.url.startsWith('/fixture/')){
      res.setHeader('Content-Type','application/json');
      if(req.url==='/fixture/answer'){let raw='';for await(const chunk of req)raw+=chunk;const b=JSON.parse(raw);if(rejectSave){res.writeHead(503);res.end(JSON.stringify({message:'Audit simulated unavailable service'}));return;}fixture.questions.find(q=>q.id===b.questionId).answer=b.answer;saves++;}
      if(req.url==='/fixture/submit'){fixture.status='COMPLETED';const correct=fixture.questions.filter(q=>JSON.stringify(q.answer)===JSON.stringify(q.key)).length;fixture.result={score:correct*10,stars:correct>=9?3:correct>=7?2:0,passed:correct>=7,coinAwarded:0,coinReason:'NOT_PERFECT',correctAnswers:Object.fromEntries(fixture.questions.map(q=>[q.id,q.key]))};}
      res.end(JSON.stringify(req.url==='/fixture/answer'?{saved:true}:visible()));return;
    }
    res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"></head><body style="background:#131313"><div id="root"></div><script src="/bundle.js"></script></body></html>');
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
    const context=await browser.newContext({viewport:{width:1440,height:900},hasTouch:true});
    const page=await context.newPage();
    page.on('pageerror',e=>diagnostics.push({type:'exception',message:e.message}));
    page.on('console',m=>{if(m.type()==='error')diagnostics.push({type:'console',message:m.text()});});
    page.on('response',r=>{if(r.status()>=400)diagnostics.push({type:'http',path:new URL(r.url()).pathname,status:r.status()});});
    const blanks=()=>page.getByRole('button',{name:/Chỗ trống số/});
    const token=i=>page.getByRole('button',{name:fixture.questions[0].payload.bank[i],exact:true});
    const load=async()=>{await page.goto(base+'/play/audit-level');await blanks().first().waitFor();};
    const place=async(b,t)=>{await token(t).click();await blanks().nth(b).click();};
    const snap=async(name)=>page.screenshot({path:path.join(__dirname,name+'.png'),fullPage:true});
    await load();assert.equal(await blanks().count(),4);record('B01','PASS','Actual PlayLevelPage renders four-blank HARD fixture with eight tokens.');
    await place(0,0);assert(await token(0).isDisabled());record('B02','PASS','Used token is visibly struck out and disabled; cannot assign same bank index twice.');
    await blanks().nth(0).click();assert.equal(await blanks().nth(0).textContent(),'…');assert(await token(0).isEnabled());record('B03','PASS','Click filled blank clears it and returns token before completion.');
    await place(0,0);await token(1).click();await blanks().nth(0).click();assert.equal(await blanks().nth(0).textContent(),fixture.questions[0].payload.bank[1]);record('B04','PASS','Selecting another token then filled blank replaces it before completion.');
    const bankBefore=fixture.questions[0].payload.bank.join('|');await page.reload();await blanks().first().waitFor();assert.equal(await blanks().nth(0).textContent(),'…');assert.equal(saves,0);record('B05','FAIL','One partial selection disappears after real browser reload; no save was sent.');
    for(let i=0;i<3;i++)await place(i,i);await snap('desktop-three-unsaved');await page.reload();await blanks().first().waitFor();assert.deepEqual(await blanks().allTextContents(),['…','…','…','…']);record('B06','FAIL','Three partial selections disappear after reload; saved bank order and attempt remain unchanged.');
    await place(0,0);await page.getByRole('link',{name:'Leave fixture'}).click();await page.getByRole('link',{name:'Return to passage'}).click();await blanks().first().waitFor();assert.equal(await blanks().nth(0).textContent(),'…');record('B07','FAIL','Client navigation away/back remounts Cloze with all partial choices lost.');
    for(let i=0;i<4;i++)await place(i,i);await page.waitForFunction(()=>Array.from(document.querySelectorAll('button[aria-label^="Chỗ trống"]')).every(b=>b.disabled));assert.equal(saves,1);await snap('desktop-auto-locked');record('B08','FAIL','Final fill immediately sends save and disables every blank/token; no deliberate confirmation.');
    assert.equal(fixture.status,'ACTIVE');record('B09','PASS','Automatic per-question save does not grade or complete the ten-passage attempt.');
    await page.reload();await blanks().first().waitFor();assert.equal(fixture.questions[0].payload.bank.join('|'),bankBefore);assert.equal(saves,1);record('B10','PASS','Reload resumes same fixture attempt and skips already saved passage; one complete answer remains saved.');
    reset();await load();await token(0).focus();await page.keyboard.press('Enter');await blanks().nth(0).focus();await page.keyboard.press('Space');assert.equal(await blanks().nth(0).textContent(),fixture.questions[0].payload.bank[0]);record('B11','PASS','Native button keyboard Enter/Space fills a blank.');
    const measurements=[];
    for(const [name,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
      reset();await page.setViewportSize({width,height});await load();await token(0).tap();await blanks().nth(0).tap();
      const metrics=await page.evaluate(()=>({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,buttons:Array.from(document.querySelectorAll('button')).map(b=>({text:b.textContent.trim(),label:b.getAttribute('aria-label'),width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height}))}));
      measurements.push({name,...metrics});await snap(name+'-four-blank-passage');assert(metrics.documentWidth<=width);
    }
    record('B12','PASS','Desktop/tablet/mobile production page fixture wraps the four-blank passage and token bank without horizontal document overflow; actual touch taps fill a blank.');
    const mobile=measurements.find(m=>m.name==='mobile');const undersized=mobile.buttons.filter(b=>b.height<44||b.width<44);
    record('B13',undersized.length?'FAIL':'PASS',`${undersized.length} mobile controls below 44×44; measured sizes in viewport-metrics.json.`);output('viewport-metrics.json',measurements);
    const text=await page.locator('body').innerText();record('B14',/cả.*(?:ô|chỗ trống)|toàn bộ.*đúng/.test(text)?'PASS':'FAIL','No all-blanks-required passage scoring explanation visible before answering.');
    reset();rejectSave=true;await load();for(let i=0;i<4;i++)await place(i,i);await page.getByText('Audit simulated unavailable service',{exact:true}).waitFor();assert(await blanks().nth(0).isEnabled());assert.equal(saves,0);await snap('save-failure-retains-local-choices');record('B15','PASS','Simulated save 503 shows error, unlocks UI and retains local choices; no persisted answer.');
    rejectSave=false;await blanks().nth(3).click();await place(3,3);await page.waitForFunction(()=>document.querySelector('button[aria-label="Chỗ trống số 1"]')?.disabled);assert.equal(saves,1);record('B16','PASS','Clear/reselect final blank retries successfully after simulated save failure.');
    // Complete using real page buttons; test data keys come from offline fixture, never learner responses.
    reset();await load();
    for(let qi=0;qi<10;qi++){
      const q=fixture.questions[qi];for(let b=0;b<q.key.length;b++){await page.getByRole('button',{name:q.payload.bank[q.key[b]],exact:true}).click();await blanks().nth(b).click();}
      await page.getByRole('button',{name:qi===9?/Nộp bài/:/Câu tiếp/}).click();
    }
    await page.getByRole('button',{name:/XEM LẠI BÀI LÀM/}).click();await page.getByRole('heading',{name:/Xem lại bài làm/}).waitFor();
    for(let qi=0;qi<10;qi++){
      await page.goto(base+'/play/audit-level/review/audit-attempt?q='+(qi+1));await page.getByRole('heading',{name:'Vì sao?'}).waitFor();
      const body=await page.locator('body').innerText(),q=fixture.questions[qi];q.key.forEach((k,i)=>assert(body.includes('Ô '+(i+1)+': '+q.payload.bank[k])));assert(body.includes(q.explanation));
    }
    record('B17','PASS','Actual page completes ten fixture passages, result opens review, and all ten saved answer lists/explanations resolve to the same shuffled bank. Fixture grading/reward is NOT backend integration evidence.');
    await page.goto(base+'/play/audit-level/review/audit-attempt?q=1');await page.getByRole('heading',{name:'Vì sao?'}).waitFor();await snap('mobile-completed-review');
    const multi=draft.questions.find(q=>q.payload.bank.some(w=>w.includes(' ')));
    const multiLayouts=[];
    for(const [name,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
      reset();fixture.questions[0]={...fixture.questions[0],prompt:multi.prompt,payload:{segments:multi.payload.segments,bank:multi.payload.bank},key:multi.correctAnswer,explanation:multi.payload.explanation};
      await page.setViewportSize({width,height});await load();const index=multi.payload.bank.findIndex(w=>w.includes(' '));await place(0,index);
      const metrics=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bankButtons:Array.from(document.querySelectorAll('.flex.flex-wrap.gap-2\\.5 button')).map(b=>({text:b.textContent,width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height}))}));
      assert(metrics.scrollWidth<=width);multiLayouts.push({viewport:name,code:multi.code,...metrics});await snap(name+'-multiword-token');
    }
    output('multiword-layouts.json',multiLayouts);record('B19','PASS','Actual multiword token from approved draft displays inside blank and bank at all three viewports without horizontal document overflow.');
    record('B18',diagnostics.some(d=>d.type==='exception')?'FAIL':'PASS','No React/page exceptions in exercised fixture UI. Simulated save 503 is intentional.');
    output('browser-results.json',{scope:'Real Chrome production React pages; auth and APIs replaced in-memory, no database/publication/login. Existing built CSS used. Not full application integration UAT.',browser:browser.version(),url:base,checks,diagnostics});
    console.log(JSON.stringify({browser:browser.version(),counts:checks.reduce((a,c)=>(a[c.result]=(a[c.result]||0)+1,a),{}),artifacts:__dirname}));
  }finally{await browser?.close();await new Promise(r=>server.close(r));}
}
main().catch(e=>{output('browser-failure.txt',e.stack);output('browser-partial-results.json',{checks,diagnostics});console.error(e.message);process.exitCode=1});
