// Live 5173/4000 smoke using one disposable QA user. Never opens a real user's attempt.
// No answers saved, no final submission, no Coin claim. Cleanup restores exact baseline.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto');
const root=path.resolve(__dirname,'../..'),back=path.join(root,'fullstack-todo-app-jwt-authentication');
const out=path.join(root,'.local-backups/level5-publication-20261017');
require(path.join(back,'node_modules/dotenv')).config({path:path.join(back,'.env')});
require(path.join(back,'node_modules/ts-node')).register({project:path.join(back,'tsconfig.json'),transpileOnly:true});
const {PrismaClient}=require(path.join(back,'node_modules/@prisma/client'));
const {captureDatabaseState,canonical}=require(path.join(back,'src/curriculum/presentSimpleLevel2Publication'));
const {chromium}=require(path.join(root,'.local-backups/level3-uat-tools/node_modules/playwright-core'));
const db=new PrismaClient(),identity=JSON.parse(fs.readFileSync(path.join(out,'identity.json')));
const baseline=JSON.parse(fs.readFileSync(path.join(out,'result.json'))).after;
const bank=JSON.parse(fs.readFileSync(path.join(root,'docs/curriculum/present-simple-level5-draft.json'))).questions;
const checks=[],requests=[],errors=[];
const save=(name,value)=>fs.writeFileSync(path.join(out,name),JSON.stringify(value,null,2)+'\n');
const same=(a,b,message)=>assert.equal(canonical(a),canonical(b),message);
const check=(name,detail={})=>{checks.push({name,status:'PASS',...detail});save('browser-checks.json',checks);console.log('PASS '+name);};
let browser,page,qa;
async function state(){return db.$transaction(async tx=>{await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');return captureDatabaseState(tx);},{isolationLevel:'RepeatableRead',timeout:30000});}
async function main(){
  const [actual]=await db.$queryRawUnsafe('SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address, inet_server_port() AS port, (SELECT oid::text FROM pg_database WHERE datname=current_database()) AS oid');
  same(actual,identity.identity,'QA target mismatch');same(await state(),baseline,'Database drift before QA');
  browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const context=await browser.newContext({viewport:{width:1440,height:900}});page=await context.newPage();page.setDefaultTimeout(15000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{const u=new URL(r.url());if(u.hostname==='localhost'&&u.port==='4000')requests.push({method:r.method(),path:u.pathname});});
  await page.route('**/api/levels/attempts/**',route=>{
    const r=route.request();if(r.method()!=='GET'){errors.push('Blocked unexpected answer save/final submission');return route.abort();}return route.continue();
  });
  const suffix=crypto.randomUUID(),password='Publication!'+crypto.randomBytes(18).toString('hex');
  qa={id:'level5-publication-qa-'+suffix,email:'level5-publication-'+suffix+'@example.test'};
  save('qa-owned-record.json',{...qa,cleanup:'pending',createdBy:'level5-publication-browser.cjs'});
  await db.user.create({data:{...qa,passwordHash:await require(path.join(back,'node_modules/bcryptjs')).hash(password,10),role:'STUDENT'}});
  await page.goto('http://localhost:5173/login');await page.locator('input[type=email]').fill(qa.email);await page.locator('input[type=password]').fill(password);await page.locator('form button[type=submit]').click();await page.waitForURL('**/home');
  check('Actual Chrome login on 5173/4000 with newly created QA account',{browser:browser.version()});
  const api=async(route,method='GET',body)=>{const r=await context.request.fetch('http://localhost:4000'+route,{method,...(body===undefined?{}:{data:body})});return{status:r.status(),body:await r.json()};};
  const journeyPath='/api/tenses/'+identity.level.tenseId+'/journey';
  const lockedJourney=await api(journeyPath);assert.equal(lockedJourney.status,200);assert.equal(lockedJourney.body.nodes.find(n=>n.id===identity.level.id).unlocked,false);
  const denied=await api('/api/levels/'+identity.level.id+'/attempts','POST',{});assert.equal(denied.status,403);assert.equal(await db.levelAttempt.count({where:{userId:qa.id}}),0);
  await page.goto('http://localhost:5173/tenses/'+identity.level.tenseId+'/levels');
  await page.getByText('LV.5',{exact:true}).waitFor();await page.screenshot({path:path.join(out,'level5-locked.png'),fullPage:true});
  check('Fresh QA account: Level 5 locked in journey, start API 403, no attempt');
  const previous=await db.level.findFirstOrThrow({where:{tenseId:identity.level.tenseId,order:4}});
  // This fixture belongs solely to the newly created disposable QA user.
  await db.levelProgress.create({data:{userId:qa.id,levelId:previous.id,bestScore:70,stars:2,passedAt:new Date()}});
  const journey=await api(journeyPath);assert.equal(journey.status,200);assert.equal(journey.body.nodes.find(n=>n.id===identity.level.id).unlocked,true);
  const boss=journey.body.nodes.find(n=>n.type==='BOSS'||n.kind==='BOSS');assert(boss,'Boss node absent');assert.equal(boss.unlocked,false);
  await page.reload();const card=page.getByText('LV.5',{exact:true}).locator('../..');await card.getByRole('button',{name:/Bắt đầu/}).waitFor();
  await page.screenshot({path:path.join(out,'level5-unlocked.png'),fullPage:true});
  check('QA-only Level 4 prerequisite opens Level 5; Boss still locked');
  const [response]=await Promise.all([page.waitForResponse(r=>r.url()==='http://localhost:4000/api/levels/'+identity.level.id+'/attempts'&&r.status()===200),card.getByRole('button',{name:/Bắt đầu/}).click()]);
  const attempt=await response.json();assert.equal(attempt.status,'ACTIVE');assert.equal(attempt.teachingFallback,false);assert.equal(attempt.level.coinReward,40);assert.equal(attempt.result,null);assert.equal(attempt.questions.length,10);
  const snapshot=await db.levelAttempt.findUniqueOrThrow({where:{id:attempt.id},include:{questions:true}});assert.equal(snapshot.userId,qa.id);
  const counts={EASY:0,MEDIUM:0,HARD:0},codes=[];assert.equal(new Set(attempt.questions.map(q=>q.questionId)).size,10);
  for(const q of attempt.questions){
    same(Object.keys(q.payload).sort(),['passage','statement']);assert(!('correctAnswer'in q));assert(!('review'in q));assert.equal(q.answer,null);
    const authored=bank.find(b=>b.payload.passage===q.payload.passage&&b.payload.statement===q.payload.statement);assert(authored,'API content differs from approved revision');
    counts[authored.difficulty]++;codes.push(authored.code);
    const saved=snapshot.questions.find(s=>s.id===q.id);same(saved.correctAnswer,authored.correctAnswer);assert.equal(saved.payload.explanation,authored.payload.explanation);assert.equal(saved.submittedAnswer,null);
  }
  same(counts,{EASY:1,MEDIUM:3,HARD:6});
  save('api-smoke.json',{attemptId:attempt.id,account:'disposable QA only',count:10,counts,codes,teachingFallback:false,coinReward:40,sourceMappingMatches:true,privateAnswersAbsent:true,answersSaved:0,submissions:0});
  check('Live API: ten unique approved questions, quota 1/3/6, correct SQL snapshot keys, +40 contract, no answer leakage');
  const q=attempt.questions[0];await page.getByRole('heading',{name:q.prompt,exact:true}).waitFor();
  assert((await page.locator('blockquote').innerText()).includes(q.payload.passage));assert((await page.locator('body').innerText()).includes(q.payload.statement));
  assert.equal(await page.locator('[data-true-false-option]').count(),3);assert.equal(await page.locator('[data-answer-result]').count(),0);
  assert(await page.getByRole('button',{name:'Chốt đáp án',exact:true}).isDisabled());
  for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
    await page.setViewportSize({width,height});const layout=await page.locator('[data-true-false-option]').evaluateAll(es=>({sizes:es.map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})),overflow:document.documentElement.scrollWidth>window.innerWidth}));
    assert.equal(layout.overflow,false);assert(layout.sizes.every(s=>s.width>=43.9&&s.height>=43.9));
    await page.screenshot({path:path.join(out,'level5-'+name+'.png'),fullPage:true});check('Actual '+name+' render matches approved passage/statement; three labels; no overflow',{width,height});
  }
  await page.reload();await page.getByRole('heading',{name:q.prompt,exact:true}).waitFor();
  const resumed=await api('/api/levels/attempts/'+attempt.id);assert.equal(resumed.status,200);assert.equal(resumed.body.id,attempt.id);assert(resumed.body.questions.every(q=>q.answer===null));
  assert.equal(await db.levelAttempt.count({where:{userId:qa.id}}),1);check('Refresh resumes the same unanswered QA attempt');
  const legacy=await api('/api/levels/'+identity.level.id+'/questions');assert.equal(legacy.status,410);same(Object.keys(legacy.body),['message']);
  assert.equal(await db.coinTransaction.count({where:{userId:qa.id}}),0);assert.equal(await db.coinConquestClaim.count({where:{userId:qa.id}}),0);assert.equal(await db.levelAttempt.count({where:{userId:qa.id,status:'COMPLETED'}}),0);
  assert(!requests.some(r=>r.method==='PUT'||r.path.endsWith('/submit')));assert.equal(errors.length,0);
  check('Legacy GET closed; zero saved answers, completed attempts or Coin claims; no main-account session');save('browser-network-summary.json',{requests,pageErrors:errors});
}
async function cleanup(){
  if(browser)await browser.close();
  if(qa){
    const owned=await db.user.findUnique({where:{id:qa.id}});
    if(owned){assert.equal(owned.email,qa.email);assert(qa.id.startsWith('level5-publication-qa-'));assert.equal(owned.coinBalance,0);assert.equal(await db.coinTransaction.count({where:{userId:qa.id}}),0);assert.equal(await db.coinConquestClaim.count({where:{userId:qa.id}}),0);assert.equal(await db.levelAttempt.count({where:{userId:qa.id,status:'COMPLETED'}}),0);await db.user.delete({where:{id:qa.id}});}
    same(await state(),baseline,'QA cleanup did not restore exact post-publication baseline');save('qa-owned-record.json',{...qa,cleanup:'complete',baselineRestoredExactly:true});check('QA-only user/progress/attempt removed; all 16 table hashes restored to publication baseline');
  }
}
main().catch(async e=>{if(page&&!page.isClosed())await page.screenshot({path:path.join(out,'browser-failure.png'),fullPage:true}).catch(()=>{});save('browser-failure.json',{message:e.message,errors});console.error(e.message);process.exitCode=1;}).finally(async()=>{try{await cleanup();}finally{await db.$disconnect();}});
