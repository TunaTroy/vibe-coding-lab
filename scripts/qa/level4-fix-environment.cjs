// Isolated QA only: source database connections are read-only; fixture writes
// require a fresh restored clone whose identity is checked before every command.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const {spawn,spawnSync}=require('child_process');
const root=path.resolve(__dirname,'../..'),back=path.join(root,'fullstack-todo-app-jwt-authentication');
require(path.join(back,'node_modules/dotenv')).config({path:path.join(back,'.env')});
const {PrismaClient}=require(path.join(back,'node_modules/@prisma/client'));
const source=new URL(process.env.DATABASE_URL);
if(source.hostname!=='localhost'||source.port!=='5432'||source.pathname!=='/todo_app'||(source.searchParams.get('schema')||'public')!=='public')throw Error('Unexpected source');
const out=path.join(root,'test-results/level4-fix-regression/20261013');fs.mkdirSync(out,{recursive:true});
const privateDir=path.join(root,'.local-backups'),stateFile=path.join(privateDir,'level4-fix-state.json');
const write=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2));
const base=['-h','localhost','-p','5432','-U',decodeURIComponent(source.username)];
function pg(exe,args){const r=spawnSync('C:/Program Files/PostgreSQL/18/bin/'+exe+'.exe',args,{env:{...process.env,PGPASSWORD:decodeURIComponent(source.password)},encoding:'utf8',windowsHide:true,maxBuffer:32*1024*1024});if(r.status!==0)throw Error(exe+' failed: '+r.stderr);return r.stdout;}
async function audit(url){const db=new PrismaClient({datasources:{db:{url}}});try{return await db.$transaction(async tx=>{
  await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
  const [identity]=await tx.$queryRawUnsafe('SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address, inet_server_port() AS port');
  assert.equal(identity.database,new URL(url).pathname.slice(1));assert.equal(identity.schema,'public');assert.equal(identity.port,5432);assert(['::1','::1/128','127.0.0.1','127.0.0.1/32'].includes(identity.address));
  const tables=await tx.$queryRawUnsafe("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename"),hashes={};
  for(const {tablename:t} of tables){[hashes[t]]=await tx.$queryRawUnsafe(`SELECT count(*)::int AS count, md5(COALESCE(string_agg(to_jsonb(t)::text, E'\\n' ORDER BY to_jsonb(t)::text COLLATE "C"), '')) AS hash FROM public."${t.replace(/"/g,'""')}" t`);}
  return {identity,hashes};
},{timeout:30000});}finally{await db.$disconnect();}}
async function main(){
  const command=process.argv[2];
  if(command==='prepare'){
    if(fs.existsSync(stateFile))throw Error('Refusing to replace existing QA clone');
    const stamp=new Date().toISOString().replace(/\D/g,''),name='todo_app_coin_test_'+stamp,backup=path.join(privateDir,'todo_app_before_level4_fixes_'+stamp+'.dump');
    const before=await audit(source.href);pg('pg_dump',[...base,'-d','todo_app','-Fc','-f',backup]);assert(pg('pg_restore',['-l',backup]).includes('TABLE DATA public questions'));
    pg('createdb',[...base,name]);pg('pg_restore',[...base,'-d',name,'--exit-on-error',backup]);
    const clone=new URL(source);clone.pathname='/'+name;const restored=await audit(clone.href);assert.deepEqual(restored.hashes,before.hashes);
    const state={stamp,name,backup,out,before,restored,backupSha256:crypto.createHash('sha256').update(fs.readFileSync(backup)).digest('hex')};fs.writeFileSync(stateFile,JSON.stringify(state,null,2));write('database-preflight.json',state);
    console.log(JSON.stringify({clone:name,backup,restoredTables:Object.keys(restored.hashes).length}));return;
  }
  const state=JSON.parse(fs.readFileSync(stateFile));if(!/^todo_app_coin_test_\d+$/.test(state.name))throw Error('Invalid disposable clone');
  const clone=new URL(source);clone.pathname='/'+state.name;
  if(command==='verify'){const after=await audit(source.href);const unchanged=JSON.stringify(after.hashes)===JSON.stringify(state.before.hashes);write('database-postflight.json',{unchanged,after});assert(unchanged,'todo_app changed');console.log(JSON.stringify({todo_appUnchanged:true,tables:Object.keys(after.hashes).length}));return;}
  const identity=await audit(clone.href);assert.equal(identity.identity.database,state.name);
  if(command==='protected-clone'){
    const original=new PrismaClient({datasources:{db:{url:source.href}}}),db=new PrismaClient({datasources:{db:{url:clone.href}}});
    try{
      const ids=await original.$transaction(async tx=>{await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');const r={};for(const t of Object.keys(state.before.hashes)){const table='public."'+t.replace(/"/g,'""')+'"';const pk=await tx.$queryRawUnsafe('SELECT a.attname AS name FROM pg_index i JOIN pg_attribute a ON a.attrelid=i.indrelid AND a.attnum=ANY(i.indkey) WHERE i.indrelid=$1::regclass AND i.indisprimary ORDER BY a.attnum',table);assert(pk.length,'Missing primary key');const expr='jsonb_build_array('+pk.map(c=>'"'+c.name.replace(/"/g,'""')+'"::text').join(',')+')::text';r[t]={expr,values:(await tx.$queryRawUnsafe(`SELECT ${expr} AS key FROM ${table}`)).map(row=>row.key)};}return r;});
      const hashes=await db.$transaction(async tx=>{await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');const r={};for(const t of Object.keys(ids)){[r[t]]=await tx.$queryRawUnsafe(`SELECT count(*)::int AS count, md5(COALESCE(string_agg(to_jsonb(t)::text, E'\\n' ORDER BY to_jsonb(t)::text COLLATE "C"), '')) AS hash FROM (SELECT * FROM public."${t.replace(/"/g,'""')}" WHERE ${ids[t].expr} = ANY($1::text[])) t`,ids[t].values);}return r;});
      const unchanged=JSON.stringify(hashes)===JSON.stringify(state.before.hashes);write('clone-original-records-integrity.json',{unchanged,hashes,scope:'All rows whose primary keys existed in the original backup; only new QA/fixture rows excluded.'});assert(unchanged,'Original cloned rows changed');
      const qs=await db.question.findMany({where:{levelId:state.level4Id,published:true}}),draft=JSON.parse(fs.readFileSync(path.join(root,'docs/curriculum/present-simple-level4-draft.json'))).questions;
      assert.equal(qs.length,40);for(const q of qs){const d=draft.find(d=>d.code===q.code);assert(d);for(const key of ['type','prompt','payload','correctAnswer','difficulty'])assert.deepEqual(q[key],d[key]);}
      write('isolated-bank-integrity.json',{count:qs.length,counts:['EASY','MEDIUM','HARD'].map(t=>qs.filter(q=>q.difficulty===t).length),allApprovedContentMatches:true});console.log(JSON.stringify({allOriginalCloneRowsUnchanged:true,fixtureContentMatches:true}));
    }finally{await original.$disconnect();await db.$disconnect();}return;
  }
  if(command==='serve-frontend'){
    await new Promise((resolve,reject)=>{const s=require('net').createServer();s.once('error',reject);s.listen(4283,'127.0.0.1',()=>s.close(resolve));});
    const log=fs.openSync(path.join(privateDir,'level4-frontend.log'),'a');const c=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','4283','--strictPort'],{cwd:path.join(root,'frontend'),env:{...process.env,VITE_API_URL:'http://localhost:4204'},stdio:['ignore',log,log],detached:true,windowsHide:true});c.unref();state.children=state.children.filter(c=>c.port!==4283);state.children.push({pid:c.pid,port:4283});fs.writeFileSync(stateFile,JSON.stringify(state,null,2));write('servers.json',{database:state.name,children:state.children});console.log(JSON.stringify({frontendPid:c.pid,port:4283}));return;
  }
  if(command==='fixture'){
    const draftPath=path.join(root,'docs/curriculum/present-simple-level4-draft.json'),bytes=fs.readFileSync(draftPath),draft=JSON.parse(bytes);
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7');
    const qs=draft.questions;assert.equal(qs.length,40);assert.deepEqual(['EASY','MEDIUM','HARD'].map(d=>qs.filter(q=>q.difficulty===d).length),[8,16,16]);
    for(const q of qs){assert.equal(q.type,'CLOZE');assert.equal(q.published,false);assert.equal(q.correctAnswer.length,q.payload.segments.length-1);assert.equal(new Set(q.correctAnswer).size,q.correctAnswer.length);assert.equal(new Set(q.payload.bank.map(t=>t.trim().toLowerCase())).size,q.payload.bank.length);}
    const db=new PrismaClient({datasources:{db:{url:clone.href}}});try{
      const level=await db.level.findFirstOrThrow({where:{order:4,tense:{code:'PRESENT_SIMPLE'}}});
      const existing=await db.question.findMany({where:{levelId:level.id}});assert(!existing.some(q=>q.published),'Clone Level 4 already has published rows');assert(!existing.some(q=>qs.some(d=>d.code===q.code)),'Fixture already loaded');
      await db.$transaction(qs.map((q,i)=>db.question.create({data:{levelId:level.id,code:q.code,type:'CLOZE',difficulty:q.difficulty,prompt:q.prompt,payload:q.payload,correctAnswer:q.correctAnswer,order:101+i,published:true,reviewedAt:new Date()}})));
      state.level4Id=level.id;state.tenseId=level.tenseId;fs.writeFileSync(stateFile,JSON.stringify(state,null,2));write('isolated-fixture.json',{database:state.name,levelId:level.id,inserted:40,sourceRowsChanged:false,sourceDraftUnchanged:true,existingTeachingRowsPreserved:existing.length});console.log(JSON.stringify({isolatedFixture:40,levelId:level.id}));
    }finally{await db.$disconnect();}return;
  }
  if(command==='serve'){
    // Refuse port reuse; never terminate or replace another terminal's server.
    for(const port of [4204,4205,4283])await new Promise((resolve,reject)=>{const s=require('net').createServer();s.once('error',reject);s.listen(port,'127.0.0.1',()=>s.close(resolve));});
    const children=[];
    for(const [port,flag] of [[4204,'true'],[4205,'false']]){const log=fs.openSync(path.join(privateDir,`level4-backend-${port}.log`),'a');const c=spawn(process.execPath,['dist/server.js'],{cwd:back,env:{...process.env,DATABASE_URL:clone.href,PORT:String(port),NODE_ENV:'development',ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK:flag},stdio:['ignore',log,log],detached:true,windowsHide:true});c.unref();children.push({pid:c.pid,port,flag});}
    const log=fs.openSync(path.join(privateDir,'level4-frontend.log'),'a');const c=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','4283','--strictPort'],{cwd:path.join(root,'frontend'),env:{...process.env,VITE_API_URL:'http://localhost:4204'},stdio:['ignore',log,log],detached:true,windowsHide:true});c.unref();children.push({pid:c.pid,port:4283});state.children=children;fs.writeFileSync(stateFile,JSON.stringify(state,null,2));write('servers.json',{database:state.name,children});console.log(JSON.stringify({children,database:state.name}));return;
  }
  if(command==='tests'){
    // Publication tests deliberately claim globally stable codes in synthetic
    // levels. They need empty tables, separate from the realistic gameplay clone.
    if(!state.testName){state.testName='todo_app_coin_test_'+new Date().toISOString().replace(/\D/g,'');pg('createdb',[...base,state.testName]);pg('pg_restore',[...base,'-d',state.testName,'--schema-only','--exit-on-error',state.backup]);fs.writeFileSync(stateFile,JSON.stringify(state,null,2));}
    assert(/^todo_app_coin_test_\d+$/.test(state.testName)&&state.testName!==state.name);
    const testUrl=new URL(source);testUrl.pathname='/'+state.testName;const checked=await audit(testUrl.href);assert.equal(checked.identity.database,state.testName);
    const logFile=path.join(out,'backend-tests.log');if(fs.existsSync(logFile)&&!fs.existsSync(path.join(out,'backend-tests-initial-clone.log')))fs.copyFileSync(logFile,path.join(out,'backend-tests-initial-clone.log'));
    const r=spawnSync(process.execPath,['node_modules/jest/bin/jest.js','--runInBand'],{cwd:back,env:{...process.env,DATABASE_URL:testUrl.href,NODE_ENV:'test',ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK:'false'},encoding:'utf8',windowsHide:true,maxBuffer:32*1024*1024});fs.writeFileSync(logFile,r.stdout+r.stderr);write('backend-test-environment.json',{database:state.testName,schemaOnlyRestore:true,gameplayClone:state.name});console.log((r.stdout+r.stderr).slice(-4000));if(r.status!==0)throw Error('Backend regression failed');return;
  }
  if(command==='qa-snapshot'){
    const db=new PrismaClient({datasources:{db:{url:clone.href}}});try{
      const users=await db.user.findMany({where:{email:{startsWith:'level4-fix-'+state.stamp}},select:{id:true,coinBalance:true}}),ids=users.map(u=>u.id);
      const data={users,progress:await db.levelProgress.findMany({where:{userId:{in:ids}}}),claims:await db.coinConquestClaim.findMany({where:{userId:{in:ids}}}),transactions:await db.coinTransaction.findMany({where:{userId:{in:ids}}}),attempts:await db.levelAttempt.findMany({where:{userId:{in:ids}}})};write('qa-'+(process.argv[3]||'current')+'.json',data);console.log(JSON.stringify({users:users.length,balances:users.map(u=>u.coinBalance),attempts:data.attempts.length,claims:data.claims.length}));
    }finally{await db.$disconnect();}return;
  }
  throw Error('Unknown command');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
