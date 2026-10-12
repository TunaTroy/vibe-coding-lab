// Read-only audit harness. No database module is loaded: Prisma is replaced before imports.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const assert = require('node:assert/strict'), vm = require('node:vm');
const root = path.resolve(__dirname, '../../..'), out = __dirname;
const back = path.join(root, 'fullstack-todo-app-jwt-authentication');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const write = (p, v) => fs.writeFileSync(path.join(out,p), typeof v === 'string' ? v : JSON.stringify(v,null,2));
const tracked = ['frontend/src/components/quiz/type/ClozeQuestion.jsx','frontend/src/pages/PlayLevelPage.jsx','frontend/src/components/quiz/QuestionRenderer.jsx','frontend/src/components/quiz/AnswerReviewQuestion.jsx','frontend/src/services/matchingDrafts.js','fullstack-todo-app-jwt-authentication/src/services/levelAttemptService.ts','fullstack-todo-app-jwt-authentication/src/services/levelService.ts', ...['draft.json','review.md','coverage.md','editorial.md'].map(s=>'docs/curriculum/present-simple-level4-'+s)];
const fingerprints = () => Object.fromEntries(tracked.map(p=>[p,crypto.createHash('sha256').update(read(p)).digest('hex')]));
const before = fingerprints(); write('source-before.json',before);
const draft = JSON.parse(read('docs/curriculum/present-simple-level4-draft.json'));
const ts = require(path.join(back,'node_modules/typescript'));
const names = new Set(['LevelAttemptError','LEVEL_QUOTAS','LEVEL_TYPES','shuffle','sampleLevelQuestions','publicPayload','snapshotExplanation','shuffledIndices','snapshotQuestion','validAnswer','reviewedBankReady','FILL_BLANK_POLICY','normalizeFillBlankAnswer','payloadObject','hasFillBlankPolicy','validFillBlankPolicy','fillBlankAcceptedAnswers','isLevelAnswerCorrect']);
const statements=[];
for(const file of ['levelAttemptService.ts','fillBlankGrading.ts']){
  const ast=ts.createSourceFile(file,read('fullstack-todo-app-jwt-authentication/src/services/'+file),ts.ScriptTarget.Latest,true);
  for(const n of ast.statements){const ns=ts.isVariableStatement(n)?n.declarationList.declarations.map(d=>d.name.getText(ast)):[n.name?.getText(ast)]; if(ns.some(n=>names.has(n)))statements.push(n.getText(ast));}
}
assert(!statements.some(s=>/prisma\.|\$transaction|^import /m.test(s)));
const context={exports:{},randomInt:crypto.randomInt};
vm.runInNewContext(ts.transpileModule(statements.join('\n')+'\nObject.assign(exports,{validAnswer,publicPayload});',{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,context);
const engine=context.exports;
async function main(){
  // Re-run the editorial pure-function audit as written, never importing Prisma.
  const editorial=read('docs/curriculum/present-simple-level4-editorial.md');
  const script=editorial.match(/@'\r?\n([\s\S]*?)\r?\n'@ \| node/)[1];
  const run=require('node:child_process').spawnSync(process.execPath,[],{cwd:root,input:script,encoding:'utf8',windowsHide:true});
  write('pure-engine-validation.log',run.stdout+run.stderr); assert.equal(run.status,0);
  const ready=draft.questions.map(q=>({...q,published:true,reviewedAt:new Date(0)}));
  const malformed=structuredClone(ready);malformed[0].payload.segments[0]=42;
  assert(engine.reviewedBankReady(malformed,4));assert.throws(()=>engine.snapshotQuestion(malformed[0]));
  const duplicated=structuredClone(ready);duplicated[0].payload.bank[1]=duplicated[0].payload.bank[0];
  assert(engine.reviewedBankReady(duplicated,4));engine.snapshotQuestion(duplicated[0]);
  write('readiness-validator-gaps.json',{malformedSegmentPassesReadinessButSnapshotRejects:true,duplicateTokenTextPassesBoth:true,scope:'Synthetic in-memory corruptions only; approved draft was not changed and passes stronger checks.'});
  const dotenv=require(path.join(back,'node_modules/dotenv'));
  const config=dotenv.parse(fs.readFileSync(path.join(back,'.env')));
  write('configuration-observation.json',{fileFallbackEnabled:config.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK==='true',fileNodeEnv:config.NODE_ENV??'(unset)',note:'Disk configuration only; running server process overrides were not inspected. No credentials recorded.'});
  process.env.DATABASE_URL='postgresql://audit:audit@127.0.0.1:1/audit_no_database';
  process.env.JWT_SECRET=crypto.randomBytes(48).toString('hex'); process.env.GOOGLE_CLIENT_ID='audit-fixture';
  process.env.TS_NODE_COMPILER_OPTIONS=JSON.stringify({module:'CommonJS',moduleResolution:'node',ignoreDeprecations:'6.0'});
  require(path.join(back,'node_modules/ts-node/register/transpile-only'));
  const level={id:'audit-level',order:4,tenseId:'audit-tense',name:'Cloze Test',passScore:70,tense:{code:'PRESENT_SIMPLE'}};
  let unlocked=true, query, completed=false;
  const source=draft.questions[0], snap=engine.snapshotQuestion(source);
  const attempt=()=>({id:'audit-attempt',levelId:level.id,level,status:completed?'COMPLETED':'ACTIVE',teachingFallback:false,score:100,stars:3,coinAwarded:30,coinReason:'FIRST_PERFECT',questions:[{id:'audit-snapshot',questionId:source.code,position:1,type:'CLOZE',prompt:source.prompt,...snap,submittedAnswer:completed?snap.correctAnswer:null,isCorrect:completed?true:null}]});
  const db={level:{findUnique:async ({where})=>where.id?level:{id:'previous-level',order:3}},levelProgress:{findUnique:async()=>unlocked?{passedAt:new Date(0)}:null},question:{findMany:async args=>{query=args;return draft.questions.map(q=>({...q,id:q.code,levelId:level.id}));}},levelAttempt:{findFirst:async ({where})=>where.userId==='audit-user'&&where.id==='audit-attempt'?attempt():null}};
  const prismaPath=path.join(back,'src/config/prisma.ts');
  require.cache[prismaPath]={id:prismaPath,filename:prismaPath,loaded:true,exports:{prisma:db}};
  const express=require(path.join(back,'node_modules/express')), cookies=require(path.join(back,'node_modules/cookie-parser'));
  const app=express();app.use(cookies());app.use(express.json());app.use('/api/levels',require(path.join(back,'src/routes/levelRoutes.ts')).default);
  app.use((err,req,res,next)=>res.status(err.status||500).json({message:err.message}));
  const request=require(path.join(back,'node_modules/supertest')), jwt=require(path.join(back,'node_modules/jsonwebtoken'));
  const cookieFor=sub=>'token='+jwt.sign({sub,email:'fixture@example.invalid',role:'USER'},process.env.JWT_SECRET,{expiresIn:'5m'});
  const cookie=cookieFor('audit-user'), route='/api/levels/audit-level/questions', api=[];
  async function check(name,url,expected,token=cookie){const req=request(app).get(url);if(token)req.set('Cookie',token);const res=await req;assert.equal(res.status,expected,name);api.push({name,status:res.status});return res.body;}
  process.env.NODE_ENV='test';process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK='true';
  await check('Unauthenticated legacy denied',route,401,null);
  await check('Invalid session denied',route,401,'token=invalid');
  await check('Expired session denied',route,401,'token='+jwt.sign({sub:'audit-user',role:'USER'},process.env.JWT_SECRET,{expiresIn:-1}));
  unlocked=false;await check('Authenticated locked learner denied',route,403);unlocked=true;
  process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK='false';await check('Fallback disabled closes legacy route',route,410);
  process.env.ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK='true';process.env.NODE_ENV='production';await check('Production closes legacy route even with flag',route,410);
  process.env.NODE_ENV='test';const exposed=await check('Ordinary USER with Level 3 passed retrieves unpublished Cloze payloads',route,200);
  assert.equal(exposed.questions.length,40);assert.deepEqual(query.where,{levelId:level.id});
  assert(!('correctAnswer' in exposed.questions[0]));
  assert.equal(exposed.questions[0].payload.explanation,source.payload.explanation);
  assert.deepEqual(exposed.questions[0].payload.metadata,source.payload.metadata);
  for(let i=0;i<40;i++){const q=exposed.questions[i];const recovered=q.payload.explanation.split('\n').map(line=>q.payload.bank.indexOf(line.match(/^Ô \d+: ([^.]+)\./)[1]));assert.deepEqual(recovered,draft.questions[i].correctAnswer);}
  api.at(-1).evidence={questionCount:40,recoveredCompleteAnswerKeysFromExplanation:40,allSourceRowsUnpublished:true,correctAnswerTopLevelRemoved:true,explanationExposed:true,metadataExposed:true,repositoryWhere:query.where};
  const active=await check('Normal active attempt whitelists payload','/api/levels/attempts/audit-attempt',200);
  assert.deepEqual(Object.keys(active.questions[0].payload).sort(),['bank','segments']);assert.equal(active.result,null);assert(!('review' in active.questions[0]));
  await check('Other learner cannot read active attempt','/api/levels/attempts/audit-attempt',404,cookieFor('other-user'));
  completed=true;const reviewed=await check('Completed owner receives saved remapped key and explanation','/api/levels/attempts/audit-attempt',200);
  assert.deepEqual(reviewed.questions[0].review.correctAnswer,Array.from(snap.correctAnswer));
  assert.equal(reviewed.questions[0].review.explanation,source.payload.explanation);
  await check('Other learner cannot read completed attempt','/api/levels/attempts/audit-attempt',404,cookieFor('other-user'));
  write('http-security-fixture.json',{scope:'Real router, auth middleware, repository, progression and serializers; in-memory Prisma read fixtures. No real login/server/database. Test-signed USER cookie with ephemeral test secret only; no production credentials.',checks:api});
  const after=fingerprints();write('source-after.json',after);assert.deepEqual(after,before);
  console.log(JSON.stringify({pureValidation:'PASS',httpChecks:api.length,confirmedOptInLeak:true,applicationAndCurriculumHashesUnchanged:true}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
