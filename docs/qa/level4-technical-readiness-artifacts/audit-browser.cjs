
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto');
const {pathToFileURL}=require('url');
const root=path.resolve(__dirname,'../../..'),frontend=path.join(root,'frontend'),out=__dirname;
const req=require('module').createRequire(path.join(frontend,'package.json'));
const {chromium}=require(path.join(root,'.local-backups/level3-uat-tools/node_modules/playwright-core'));
const esbuild=req('esbuild'),postcss=req('postcss'),tailwind=req('tailwindcss');
const draft=JSON.parse(fs.readFileSync(path.join(root,'docs/curriculum/present-simple-level4-draft.json'),'utf8'));
const client="\nimport React from 'react';\nimport {createRoot} from 'react-dom/client';\nimport {flushSync} from 'react-dom';\nimport {MemoryRouter,Routes,Route,Link} from 'react-router-dom';\nimport Play from './src/pages/PlayLevelPage.jsx';\nimport ReviewPage from './src/pages/LevelAttemptReviewPage.jsx';\nimport Layout from './src/components/layout/AuthenticatedLayout.jsx';\nimport Cloze from './src/components/quiz/type/ClozeQuestion.jsx';\nimport Review from './src/components/quiz/AnswerReviewQuestion.jsx';\nimport Card from './src/components/ui/Card.jsx';\nconst authored=__DRAFT__;\nconst root=createRoot(document.getElementById('root'));\nconst order=['PS-L4-H01','PS-L4-E01','PS-L4-E05','PS-L4-M08','PS-L4-M09','PS-L4-M11','PS-L4-M15','PS-L4-H04','PS-L4-H09','PS-L4-H15'];\nconst snapshots=authored.map((q,i)=>{\n const indices=q.payload.bank.map((_,j)=>(j+i+1)%q.payload.bank.length).reverse();\n return {id:q.code,questionId:q.code,position:1,type:q.type,prompt:q.prompt,answer:null,\n payload:{segments:q.payload.segments,bank:indices.map(j=>q.payload.bank[j])},\n key:q.correctAnswer.map(j=>indices.indexOf(j)),explanation:q.payload.explanation};\n});\nconst chosen=order.map((code,i)=>({...snapshots.find(q=>q.id===code),position:i+1}));\nlet mount=0;\nconst audit=window.audit={authored,snapshots,chosen,saves:[],failSave:false,saveDelay:0,loadDelay:0,failLoad:false,events:[]};\nfunction stored(){return JSON.parse(localStorage.getItem('qa-l4-mock-saved')||'{}');}\nfunction attempt(completed=false){\n const saved=stored();\n const qs=chosen.map(({key,explanation,...q})=>({...q,answer:saved[q.id]??null,\n ...(completed?{review:{correctAnswer:key,explanation,isCorrect:JSON.stringify(saved[q.id])===JSON.stringify(key)}}:{})}));\n const score=qs.filter(q=>q.review?.isCorrect).length*10;\n return {id:'qa-cloze-attempt',status:completed?'COMPLETED':'ACTIVE',teachingFallback:false,\n level:{id:'qa-level4',tenseId:'qa-tense',order:4,name:'QA Cloze',passScore:70,coinReward:30},\n questions:qs,result:completed?{score,stars:score>=90?3:0,passed:score>=70,coinAwarded:0,coinReason:'NOT_PERFECT'}:null};\n}\naudit.api={\n async start(){await new Promise(r=>setTimeout(r,audit.loadDelay));if(audit.failLoad)throw {message:'QA load failed',status:503};return attempt();},\n async get(){return attempt(localStorage.getItem('qa-l4-completed')==='true');},\n async save(a,q,answer){\n  audit.saves.push({q,answer:[...answer]});\n  await new Promise(r=>setTimeout(r,audit.saveDelay));\n  if(audit.failSave)throw {message:'QA save failed',status:503};\n  const saved=stored();saved[q]=answer;localStorage.setItem('qa-l4-mock-saved',JSON.stringify(saved));return {saved:true};\n },\n async submit(){localStorage.setItem('qa-l4-completed','true');return attempt(true);}\n};\naudit.render=(mode='play',index=0)=>{\n flushSync(()=>root.render(null));\n const q=snapshots[index];\n if(mode==='component'||mode==='review'){\n  const complete={...q,answer:q.key,review:{correctAnswer:q.key,explanation:q.explanation,isCorrect:true}};\n  flushSync(()=>root.render(<main className=\"mx-auto max-w-3xl p-4\"><Card className=\"p-6 sm:p-8\">{mode==='component'?<Cloze question={q} onSelect={a=>audit.events.push(a)} />:<Review question={complete}/>}</Card></main>));return;\n }\n flushSync(()=>root.render(<MemoryRouter key={++mount} initialEntries={['/play/qa-level4']}><Routes>\n <Route element={<Layout/>}>\n <Route path=\"/play/:levelId\" element={<Play/>}/>\n <Route path=\"/play/:levelId/review/:attemptId\" element={<ReviewPage/>}/>\n <Route path=\"/tenses/:tenseId/levels\" element={<Link to=\"/play/qa-level4\">QA return to Cloze</Link>}/>\n </Route></Routes></MemoryRouter>));\n};\naudit.reset=()=>{localStorage.clear();audit.saves=[];audit.failSave=false;audit.saveDelay=0;audit.failLoad=false;audit.loadDelay=0;audit.render();};\naudit.render();\n".replace('__DRAFT__',JSON.stringify(draft.questions));
const checks=[],screenshots=[],network=[],pageErrors=[];
let context,page;
function record(id,status,details){checks.push({id,status,details});console.log(JSON.stringify(checks.at(-1)));}
const saveResults=()=>fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify({scope:'actual installed Chrome, real components/layout/CSS, mocked API, synthetic learner; no server or database',checks,screenshots,network,pageErrors},null,2));
async function main(){
 fs.mkdirSync(path.join(out,'temp'),{recursive:true});
 process.env.TEMP=path.join(out,'temp');process.env.TMP=path.join(out,'temp');
 const config=(await import(pathToFileURL(path.join(frontend,'tailwind.config.js')).href)).default;
 const sources=[];
 function walk(dir){for(const f of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,f.name);if(f.isDirectory())walk(p);else if(/\.(jsx?|css)$/.test(p))sources.push(p);}}
 walk(path.join(frontend,'src'));
 const css=await postcss([tailwind({...config,content:sources.filter(p=>!p.endsWith('.css')).map(p=>({raw:fs.readFileSync(p,'utf8'),extension:'jsx'}))})]).process(fs.readFileSync(path.join(frontend,'src/index.css'),'utf8'),{from:undefined});
 const result=await esbuild.build({stdin:{contents:client,resolveDir:frontend,loader:'jsx'},bundle:true,write:false,jsx:'automatic',metafile:true,define:{'import.meta.env':'{}'},plugins:[{
 name:'offline-api-and-auth',setup(build){
  build.onResolve({filter:/services\/levelService|hooks\/useAuth/},args=>({path:args.path.includes('levelService')?'api':'auth',namespace:'qa'}));
  build.onLoad({filter:/.*/,namespace:'qa'},args=>({contents:args.path==='auth'?
   "const user={id:'qa-browser-learner',email:'learner@audit.invalid',coinBalance:0,role:'STUDENT'};export const useAuth=()=>({user,loading:false,logout:async()=>{},refreshUser:()=>{}});":
   "export const startLevelAttempt=(...a)=>window.audit.api.start(...a);export const fetchLevelAttempt=(...a)=>window.audit.api.get(...a);export const saveLevelAnswer=(...a)=>window.audit.api.save(...a);export const submitLevelAttempt=(...a)=>window.audit.api.submit(...a);"}));
 }}]});
 fs.writeFileSync(path.join(out,'browser-source-hashes.json'),JSON.stringify(Object.fromEntries(sources.map(p=>[path.relative(root,p).replaceAll('\\','/'),crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')])),null,2));
 const html='<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css.css+'</style><body><div id="root"></div><script>'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script></body></html>';
 const file=path.join(out,'offline-cloze.html');fs.writeFileSync(file,html);
 context=await chromium.launchPersistentContext(path.join(out,'chrome-profile'),{executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,viewport:{width:1440,height:900},downloadsPath:path.join(out,'downloads'),args:['--disable-background-networking','--disable-component-update','--no-first-run']});
 await context.route(/^https?:/,route=>{network.push({url:new URL(route.request().url()).origin,blocked:true});return route.abort();});
 page=await context.newPage();page.on('pageerror',e=>pageErrors.push(e.message));page.setDefaultTimeout(7000);
 await page.goto(pathToFileURL(file).href);await page.waitForFunction(()=>Boolean(window.audit));await page.evaluate(()=>window.audit.reset());await page.getByLabel('Chỗ trống số 1',{exact:true}).waitFor();
 const blanks=()=>page.locator('button[aria-label^="Chỗ trống số"]');
 const blank=i=>blanks().nth(i);
 const token=w=>page.getByRole('button',{name:w,exact:true});
 const first=await page.evaluate(()=>window.audit.chosen[0]);
 const select=async(i,idx)=>{await token(first.payload.bank[idx]).click();await blank(i).click();};
 await select(0,first.key[0]);assert.equal(await blank(0).innerText(),first.payload.bank[first.key[0]]);
 assert(await token(first.payload.bank[first.key[0]]).isDisabled());
 assert((await token(first.payload.bank[first.key[0]]).getAttribute('class')).includes('line-through'));
 assert.equal(await page.evaluate(()=>window.audit.saves.length),0);
 const unused=first.payload.bank.findIndex((_,i)=>!first.key.includes(i));
 await select(0,unused);assert.equal(await blank(0).innerText(),first.payload.bank[unused]);assert(!(await token(first.payload.bank[first.key[0]]).isDisabled()));
 await blank(0).click();assert.equal(await blank(0).innerText(),'…');
 await blank(0).click();await token(first.payload.bank[first.key[0]]).click();
 record('fill-replace-clear-single-use','PASS',{bothSelectionOrders:true,usedTokenDisabled:true,usedTokenStruckThrough:true,incompleteSaveCount:0});
 await page.reload();await blank(0).waitFor();assert.equal(await blank(0).innerText(),'…');
 record('partial-refresh','FAIL',{severity:'HIGH',observation:'one selected blank disappears after actual reload; mock server received no partial save'});
 await select(0,first.key[0]);await page.getByRole('button',{name:'← Levels',exact:true}).click();await page.getByRole('link',{name:'QA return to Cloze'}).click();await blank(0).waitFor();assert.equal(await blank(0).innerText(),'…');
 record('partial-navigation','FAIL',{severity:'HIGH',observation:'leave via Levels and return loses partial Cloze selection'});
 for(let i=0;i<first.key.length;i++)await select(i,first.key[i]);
 await page.getByRole('button',{name:/Câu tiếp theo/}).waitFor();
 assert.equal(await page.evaluate(()=>window.audit.saves.length),1);
 assert.equal(await blanks().locator(':scope').count(),4);
 assert(await blank(3).isDisabled());
 assert.equal(await page.getByRole('button',{name:'Chốt đáp án',exact:true}).count(),0);
 record('last-selection-auto-lock','FAIL',{severity:'HIGH',observation:'fourth choice immediately saved and all blanks locked; cannot correct final selection; no confirmation button'});
 await page.screenshot({path:path.join(out,'desktop-auto-locked.png'),fullPage:true,animations:'disabled'});screenshots.push('desktop-auto-locked.png');
 // The mocked server persists completed answers across reload, as real normal attempts do.
 await page.reload();await blank(0).waitFor();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('qa-l4-mock-saved'))['PS-L4-H01'].length),4);
 assert((await page.locator('body').innerText()).includes('Câu 2/10'));
 record('complete-answer-resume','PASS',{observation:'reload retains submitted first answer and advances to next unanswered passage'});
 await page.evaluate(()=>window.audit.reset());await blank(0).waitFor();
 await page.evaluate(()=>window.audit.failSave=true);
 for(let i=0;i<first.key.length;i++)await select(i,first.key[i]);
 await page.getByRole('alert').waitFor();assert(!(await blank(0).isDisabled()));
 assert.equal(await page.getByRole('button',{name:/Câu tiếp theo/}).count(),0);
 const calls=await page.evaluate(()=>window.audit.saves.length);
 await page.evaluate(()=>window.audit.failSave=false);
 await blank(3).click();await select(3,first.key[3]);await page.getByRole('button',{name:/Câu tiếp theo/}).waitFor();
 assert.equal(await page.evaluate(()=>window.audit.saves.length),calls+1);
 record('save-error-retry','PASS',{observation:'error alert and editable picks; retry requires clearing/refilling a blank (no explicit retry action)',usabilityRisk:'MEDIUM'});
 await page.evaluate(()=>window.audit.reset());await blank(0).waitFor();
 await page.evaluate(()=>{window.audit.loadDelay=1000;window.audit.render();});
 await page.getByText(/Đang tải level/).waitFor();
 record('load-pending','PASS',{visibleLoadingText:true});
 await blank(0).waitFor();
 await page.evaluate(()=>{window.audit.failLoad=true;window.audit.loadDelay=0;window.audit.render();});
 await page.getByRole('button',{name:'Thử tải lại',exact:true}).waitFor();
 await page.evaluate(()=>window.audit.failLoad=false);await page.getByRole('button',{name:'Thử tải lại',exact:true}).click();await blank(0).waitFor();
 record('load-error-retry','PASS',{visibleRetryButton:true});
 // Actual full shell + Play page at required viewports, then all 40 component and review views.
 for(const [name,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
  await page.setViewportSize({width,height});await page.evaluate(()=>window.audit.reset());await blank(0).waitFor();
  await page.screenshot({path:path.join(out,name+'-full-page.png'),fullPage:true,animations:'disabled'});screenshots.push(name+'-full-page.png');
  const shell=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight}));
  const overflow=[],sizes=[];
  for(let index=0;index<40;index++){
   await page.evaluate(i=>window.audit.render('component',i),index);
   const measurements=await page.evaluate(()=>{
    const card=document.querySelector('#root main>div'),buttons=[...card.querySelectorAll('button')],r=card.getBoundingClientRect();
    return {code:window.audit.snapshots[window.audit.authored.findIndex(q=>q.prompt===card.querySelector('h2').textContent)]?.id,
    cardWidth:r.width,scrollWidth:card.scrollWidth,viewport:innerWidth,
    overflow:buttons.filter(b=>b.getBoundingClientRect().right>r.right+1||b.getBoundingClientRect().left<r.left-1).length,
    sizes:buttons.map(b=>({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height,blank:!!b.getAttribute('aria-label')}))};
   });
   if(measurements.scrollWidth>measurements.cardWidth+1||measurements.overflow)overflow.push({index,...measurements});
   sizes.push(...measurements.sizes);
   await page.evaluate(i=>window.audit.render('review',i),index);
   const q=await page.evaluate(i=>window.audit.snapshots[i],index);
   assert((await page.getByLabel('Giải thích ngữ pháp').innerText()).includes(q.explanation));
  }
  await page.evaluate(()=>window.audit.render('component',38));
  await page.screenshot({path:path.join(out,name+'-multiword-tokens.png'),fullPage:true,animations:'disabled'});screenshots.push(name+'-multiword-tokens.png');
  record('responsive-'+name,overflow.length?'FAIL':'PASS',{viewport:{width,height},shell,componentPassages:40,reviews:40,overflows:overflow,
    minBlankHeight:Math.min(...sizes.filter(s=>s.blank).map(s=>s.h)),minBankHeight:Math.min(...sizes.filter(s=>!s.blank).map(s=>s.h)),
    below44px:sizes.filter(s=>s.h<44||s.w<44).length,font:'system fallback; no external font requests'});
 }
 await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>{localStorage.clear();localStorage.setItem('qa-l4-mock-saved',JSON.stringify(Object.fromEntries(window.audit.chosen.map(q=>[q.id,q.key]))));window.audit.render();});
 await page.getByRole('button',{name:/Nộp bài/}).click();await page.getByRole('dialog').waitFor();
 await page.getByRole('button',{name:'XEM LẠI BÀI LÀM',exact:true}).click();
 await page.getByRole('heading',{name:/Xem lại bài làm/}).waitFor();
 await page.getByLabel('Giải thích ngữ pháp').waitFor();
 await page.screenshot({path:path.join(out,'mobile-completed-review.png'),fullPage:true,animations:'disabled'});screenshots.push('mobile-completed-review.png');
 record('actual-review-route','PASS',{submittedAndCorrectAnswersVisible:true,vietnameseExplanationVisible:true,note:'completed response fixture; actual review page/router'});
 record('runtime-errors',pageErrors.length?'FAIL':'PASS',{pageErrors,externalRequestsBlocked:network.length});
 saveResults();await context.close();console.log('Browser audit completed; defects intentionally recorded as FAIL.');
}
main().catch(async e=>{saveResults();fs.writeFileSync(path.join(out,'browser-harness-error.txt'),e.stack);console.error(e.message);if(context)await context.close();process.exitCode=1;});

