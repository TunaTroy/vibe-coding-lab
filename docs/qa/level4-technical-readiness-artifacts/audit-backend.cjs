// Read-only application audit. All application data below are synthetic in-memory fixtures.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const {createRequire}=require('module');
const root=path.resolve(__dirname,'../../..');
const backend=path.join(root,'fullstack-todo-app-jwt-authentication');
const req=createRequire(path.join(backend,'package.json'));
const ts=req('typescript'),express=req('express'),request=req('supertest'),jwt=req('jsonwebtoken');
const out=__dirname,clone=x=>structuredClone(x),checks=[],queries=[],imports={};
const bank=JSON.parse(fs.readFileSync(path.join(root,'docs/curriculum/present-simple-level4-draft.json'),'utf8'));
const approved=bank.questions.map((q,i)=>({...clone(q),id:q.code,levelId:'qa-level4',order:i+11,published:true,reviewedAt:new Date(0)}));
const teaching=bank.questions.slice(0,10).map((q,i)=>({...clone(q),id:'qa-teach-'+i,levelId:'qa-level4',order:i+1,code:null,reviewedAt:null,published:false}));
let mode='reviewed',serial=0;
const attempts=[],progress=new Map(),claims=new Set(),ledger=[],balances=new Map();
const level={id:'qa-level4',tenseId:'qa-tense',order:4,name:'QA Cloze',passScore:70,coinReward:999,tense:{code:'PRESENT_SIMPLE'}};
function allQs(){return mode==='teaching-only'?teaching:[...teaching,...approved];}
function match(a,w={}){return Object.entries(w).every(([k,v])=>k==='level'?true:v&&typeof v==='object'?(v.in?v.in.includes(a[k]):v.not===null?a[k]!==null:v.lte!==undefined?a[k]<=v.lte:true):a[k]===v);}
function fields(x,select){return select?Object.fromEntries(Object.keys(select).map(k=>[k,x[k]])):x;}
const db={
 $transaction:async fn=>fn(db),$queryRaw:async()=>[],
 level:{findUnique:async({where})=>where.id?(where.id===level.id?clone(level):null):where.tenseId_order?.order===3?{id:'qa-level3',tenseId:'qa-tense',order:3}:null},
 question:{findMany:async args=>{queries.push({model:'question',args:clone(args)});return clone(allQs().filter(q=>match(q,args.where)).sort((a,b)=>a.order-b.order));}},
 levelProgress:{
  findUnique:async({where})=>{const x=where.userId_levelId;if(x.levelId==='qa-level3')return x.userId==='locked'?null:{passedAt:new Date(0)};return clone(progress.get(x.userId+':'+x.levelId)??null);},
  create:async({data})=>{const x={id:'progress-'+data.userId,...data};progress.set(data.userId+':'+data.levelId,x);return clone(x);},
  update:async({where,data})=>{const x=[...progress.values()].find(x=>x.id===where.id);Object.assign(x,data);return clone(x);},
  upsert:async({where,create,update})=>{const key=where.userId_levelId.userId+':'+where.userId_levelId.levelId;const old=progress.get(key);const x=old?Object.assign(old,update):{id:'progress-'+create.userId,...create};progress.set(key,x);return clone(x);}
 },
 levelAttempt:{
  findFirst:async({where})=>clone(attempts.find(a=>match(a,where))??null),
  findMany:async({where,take,select})=>clone(attempts.filter(a=>match(a,where)).slice().reverse().slice(0,take??100).map(a=>fields(a,select))),
  create:async({data})=>{const id='qa-attempt-'+(++serial);const a={id,userId:data.userId,levelId:data.levelId,level:clone(level),status:'ACTIVE',teachingFallback:!!data.teachingFallback,score:null,stars:null,coinAwarded:null,coinReason:null,
   questions:data.questions.create.map((q,i)=>({id:id+'-q'+i,attemptId:id,...clone(q),submittedAnswer:null,isCorrect:null}))};attempts.push(a);return clone(a);},
  update:async({where,data})=>{const a=attempts.find(a=>a.id===where.id);Object.assign(a,data);return clone(a);},
  findUniqueOrThrow:async({where})=>clone(attempts.find(a=>a.id===where.id))
 },
 levelAttemptQuestion:{
  update:async({where,data})=>{const q=attempts.flatMap(a=>a.questions).find(q=>q.id===where.id);Object.assign(q,clone(data));return clone(q);},
  updateMany:async({where,data})=>{const qs=attempts.flatMap(a=>a.questions).filter(q=>match(q,where));qs.forEach(q=>Object.assign(q,clone(data)));return {count:qs.length};}
 },
 coinConquestClaim:{createMany:async({data})=>{const key=data[0].rewardKey;if(claims.has(key))return {count:0};claims.add(key);return {count:1};}},
 coinTransaction:{create:async({data})=>{ledger.push(clone(data));return data;}},
 user:{update:async({where,data})=>{balances.set(where.id,(balances.get(where.id)||0)+data.coinBalance.increment);return {id:where.id};}}
};
const secret=crypto.randomBytes(32).toString('hex'); // Ephemeral fixture key, never logged.
const localEnv={NODE_ENV:'test',ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK:'false'};
const cache=new Map();
function load(file){
 file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;
 const text=fs.readFileSync(file,'utf8');imports[path.relative(root,file).replaceAll('\\','/')]=crypto.createHash('sha256').update(text).digest('hex');
 const module={exports:{}};cache.set(file,module);
 const compiled=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
 const localRequire=id=>{
  if(id.endsWith('/config/prisma'))return {prisma:db};
  if(id.endsWith('/config/env'))return {env:{JWT_SECRET:secret}};
  if(id.startsWith('.'))return load(path.resolve(path.dirname(file),id+'.ts'));
  if(id==='@prisma/client')return {Role:{STUDENT:'STUDENT',ADMIN:'ADMIN'}};
  return req(id);
 };
 vm.runInNewContext(compiled,{require:localRequire,module,exports:module.exports,process:{env:localEnv},console,Error,Date,Math,Set,Map,Buffer},{filename:file});
 return module.exports;
}
const route=load(path.join(backend,'src/routes/levelRoutes.ts')).default;
const serviceModule=load(path.join(backend,'src/services/levelAttemptService.ts'));
const reward=load(path.join(backend,'src/services/coinRewardService.ts'));
const app=express();app.use(req('cookie-parser')());app.use(express.json());app.use('/api/levels',route);
app.use((e,r,s,n)=>s.status(500).json({message:e.message}));
function call(method,url,user='learner',body){
 let r=request(app)[method](url);
 if(user)r=r.set('Cookie','token='+jwt.sign({sub:user,email:user+'@audit.invalid',role:'STUDENT'},secret,{expiresIn:'5m'}));
 if(body!==undefined)r=r.send(body);return r;
}
function record(id,status,details){checks.push({id,status,details});}
function sanitized(data){for(const q of data.questions){assert.deepEqual(Object.keys(q.payload).sort(),['bank','segments']);assert(!('review'in q));assert(!('correctAnswer'in q));}assert.equal(data.result,null);}
async function main(){
 const legacy='/api/levels/qa-level4/questions',start='/api/levels/qa-level4/attempts';
 for(const config of [{NODE_ENV:'test',ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK:'false'},{NODE_ENV:'production',ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK:'true'}]){
  Object.assign(localEnv,config);assert.equal((await call('get',legacy)).status,410);record('legacy-gate-'+config.NODE_ENV,'PASS',config);
 }
 Object.assign(localEnv,{NODE_ENV:'test',ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK:'true'});
 assert.equal((await call('get',legacy,null)).status,401);
 assert.equal((await request(app).get(legacy).set('Cookie','token=invalid-audit-token')).status,401);
 assert.equal((await call('get',legacy,'locked')).status,403);
 const leaked=await call('get',legacy);assert.equal(leaked.status,200);
 assert.equal(leaked.body.questions.length,50);
 assert(leaked.body.questions.every(q=>!('correctAnswer'in q)));
 const q=leaked.body.questions.find(q=>q.id==='PS-L4-M08');
 assert(q.payload.explanation.includes('does'));
 assert(q.payload.metadata.blankRationales.length===3);
 const recovered=q.payload.explanation.split('\n').map(line=>q.payload.bank.indexOf(line.split(': ')[1].split('. ')[0]));
 assert.deepEqual(recovered,bank.questions.find(q=>q.code==='PS-L4-M08').correctAnswer);
 record('legacy-pre-submit-explanation-leak','FAIL',{severity:'CRITICAL',authenticatedRole:'STUDENT',ordinaryUnlockedLearner:true,httpStatus:200,rows:50,unpublishedTeachingRows:10,
  topLevelCorrectAnswerAbsent:true,explanationAndMetadataExposed:true,reconstructedM08Key:recovered,requires:'nonproduction and teaching fallback true',liveDeployment:'NOT TESTED'});
 fs.writeFileSync(path.join(out,'legacy-response-excerpt.json'),JSON.stringify({fixtureOnly:true,question:q,query:queries.at(-1)},null,2));
 const started=await call('post',start);assert.equal(started.status,200);sanitized(started.body);
 const a=attempts.find(a=>a.id===started.body.id),url='/api/levels/attempts/'+a.id;
 assert.equal(a.questions.length,10);
 assert.deepEqual(Object.fromEntries(['EASY','MEDIUM','HARD'].map(t=>[t,a.questions.filter(q=>q.difficulty===t).length])),{EASY:2,MEDIUM:4,HARD:4});
 assert.equal(a.questions.reduce((n,q)=>n+q.payload.segments.length-1,0),32);
 assert(a.questions.every(q=>q.questionId.startsWith('PS-L4')));
 const resumed=await call('post',start);assert.equal(resumed.body.id,a.id);assert.deepEqual(resumed.body,started.body);
 for(const method of ['get','put','post']){
  const p=method==='get'?url:method==='put'?url+'/answers':url+'/submit';
  assert.equal((await call(method,p,null,method==='put'?{questionId:a.questions[0].id,answer:a.questions[0].correctAnswer}:undefined)).status,401);
  assert.equal((await call(method,p,'other',method==='put'?{questionId:a.questions[0].id,answer:a.questions[0].correctAnswer}:undefined)).status,404);
 }
 assert.equal((await call('post',start,'locked')).status,403);
 assert.equal((await call('post',url+'/submit')).status,400);
 const first=a.questions[0],n=first.correctAnswer.length;
 const bad=[[],first.correctAnswer.slice(1),Array(n).fill(0),Array(n).fill(null),first.correctAnswer.map(String),[-1,...first.correctAnswer.slice(1)],[99,...first.correctAnswer.slice(1)]];
 for(const answer of bad)assert.equal((await call('put',url+'/answers','learner',{questionId:first.id,answer})).status,400);
 assert.equal((await call('put',url+'/answers','learner',{questionId:'foreign',answer:first.correctAnswer})).status,400);
 assert.equal((await call('put',url+'/answers','learner',{questionId:first.id,answer:first.correctAnswer,correctAnswer:first.correctAnswer})).status,400);
 assert.equal((await call('put',url+'/answers','learner',{questionId:first.id,answer:first.correctAnswer})).status,200);
 sanitized((await call('get',url)).body);
 record('normal-auth-ownership-validation-privacy','PASS',{unauthed:401,foreignAttempt:404,lockedLevel:403,incompleteSubmit:400,invalidAnswers:bad.length,quota:{EASY:2,MEDIUM:4,HARD:4},blanks:32,resumeStable:true});
 // Legacy POST yields keys without completing the active attempt, even with wrong-shaped Cloze arrays.
 const legacySubmission=await call('post','/api/levels/qa-level4/submit','learner',{answers:allQs().map(q=>({questionId:q.id,answer:[]}))});
 assert.equal(legacySubmission.status,200);assert.equal(legacySubmission.body.score,0);
 assert.deepEqual(legacySubmission.body.correctAnswers['PS-L4-M08'],recovered);
 assert.equal(a.status,'ACTIVE');
 record('legacy-submit-key-oracle','FAIL',{severity:'CRITICAL',httpStatus:200,returnedKeys:Object.keys(legacySubmission.body.correctAnswers).length,submittedArrays:'empty',activeNormalAttemptStatus:a.status,coinAwarded:legacySubmission.body.coinAwarded});
 // One wrong blank in a HARD passage: 31/32 blanks correct still scores 90.
 const hard=a.questions.find(q=>q.difficulty==='HARD');
 for(const q of a.questions){
  const answer=[...q.correctAnswer];if(q===hard)answer[0]=q.payload.bank.findIndex((_,i)=>!answer.includes(i));
  assert.equal((await call('put',url+'/answers','learner',{questionId:q.id,answer})).status,200);
 }
 const completed=await call('post',url+'/submit');assert.equal(completed.status,200);
 assert.equal(completed.body.result.score,90);assert.equal(completed.body.result.coinAwarded,0);
 assert(completed.body.questions.every(q=>q.review?.correctAnswer&&q.review.explanation));
 assert.equal((await call('put',url+'/answers','learner',{questionId:first.id,answer:first.correctAnswer})).status,409);
 assert.equal((await call('get',url,'other')).status,404);
 record('whole-passage-score-and-completed-review','PASS',{correctBlanks:31,totalBlanks:32,correctPassages:9,score:90,coins:0,postCompleteMutation:409});
 // Perfect attempt and subsequent replay: actual reward code, simulated transaction/uniqueness.
 for(let i=0;i<2;i++){
  const r=await call('post',start,'reward-user'),attempt=attempts.find(a=>a.id===r.body.id);
  for(const q of attempt.questions)await call('put','/api/levels/attempts/'+attempt.id+'/answers','reward-user',{questionId:q.id,answer:q.correctAnswer});
  const result=(await call('post','/api/levels/attempts/'+attempt.id+'/submit','reward-user')).body.result;
  assert.equal(result.coinAwarded,i===0?30:0);
 }
 assert.equal(balances.get('reward-user'),30);assert.equal(reward.conquestAmount('PRESENT_SIMPLE','LEVEL',4),30);
 record('coin-contract','PASS',{firstPerfect:30,replayPerfect:0,nonPerfect:0,note:'real reward code with in-memory transaction/unique-claim fake; database race/rollback NOT TESTED'});
 mode='teaching-only';localEnv.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK='false';
 assert.equal((await call('post',start,'fallback-user')).status,409);
 localEnv.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK='true';
 const fallback=await call('post',start,'fallback-user');assert.equal(fallback.status,200);sanitized(fallback.body);assert.equal(fallback.body.teachingFallback,true);
 assert.equal(fallback.body.level.coinReward,0);
 record('unpublished-fallback-path','PASS',{disabledGate:409,enabledFallback:200,teachingQuestions:10,sanitized:true,quotaNotEnforcedForTeachingFallback:true,coins:0});
 let snapshots=0;
 for(const q of bank.questions)for(let i=0;i<100;i++){const s=serviceModule.snapshotQuestion(q);assert.deepEqual(s.correctAnswer.map(n=>s.payload.bank[n]),q.correctAnswer.map(n=>q.payload.bank[n]));assert.deepEqual(s.payload.segments,q.payload.segments);snapshots++;}
 record('cloze-shuffle-remap','PASS',{snapshots,segmentOrderPreserved:true});
 const result={scope:'real Express routes/auth/controllers/services with an in-memory Prisma substitute; no database module or real credentials',checks,imports,draftSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'docs/curriculum/present-simple-level4-draft.json'))).digest('hex')};
 fs.writeFileSync(path.join(out,'backend-results.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify({checks,sourceFiles:Object.keys(imports).length},null,2));
}
main().catch(e=>{fs.writeFileSync(path.join(out,'backend-harness-error.txt'),e.stack);console.error(e.message);process.exitCode=1;});

