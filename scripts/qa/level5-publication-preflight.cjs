// Read-only verification of the live game's target; never logs credentials/user data.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto');
const root=path.resolve(__dirname,'../..'), back=path.join(root,'fullstack-todo-app-jwt-authentication');
const out=path.join(root,'.local-backups/level5-publication-20261017');
require(path.join(back,'node_modules/dotenv')).config({path:path.join(back,'.env')});
require(path.join(back,'node_modules/ts-node')).register({project:path.join(back,'tsconfig.json'),transpileOnly:true});
const {PrismaClient}=require(path.join(back,'node_modules/@prisma/client'));
const {assertLocalPublicationUrl,assertLocalDatabaseIdentity}=require(path.join(back,'src/curriculum/localPublicationSafety'));
assertLocalPublicationUrl(process.env.DATABASE_URL||'');
const db=new PrismaClient();
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
async function main(){
  fs.mkdirSync(out,{recursive:true});
  assert.equal(sha('docs/curriculum/present-simple-level5-draft.json'),'54c39bcf705538e5df00dcf37807c1d032a973a14099fe9ff8aef6d80368c14b');
  const response=await fetch('http://localhost:5173/src/services/api.js'); assert.equal(response.status,200);
  const served=await response.text(), env=JSON.parse(served.match(/import\.meta\.env = (\{[^\n]+\});/)[1]);
  const api=env.VITE_API_URL??'http://localhost:4000'; assert.equal(api,'http://localhost:4000');
  const processEvidence=JSON.parse(fs.readFileSync(path.join(out,'process-identity.json'),'utf8').replace(/^\uFEFF/,''));
  assert(Date.now()-Date.parse(processEvidence.capturedAt)<300000,'Process receipt must be fresh');
  const backendPid=processEvidence.listeners.find(l=>l.LocalPort===4000).OwningProcess;
  const state=await db.$transaction(async tx=>{
    await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
    const [identity]=await tx.$queryRawUnsafe('SELECT current_database() AS database, current_schema() AS schema, inet_server_addr()::text AS address, inet_server_port() AS port, (SELECT oid::text FROM pg_database WHERE datname=current_database()) AS oid');
    assertLocalDatabaseIdentity(identity);
    const connections=await tx.$queryRawUnsafe("SELECT datname, client_addr::text AS address, client_port, pid, application_name FROM pg_stat_activity WHERE client_addr IN ('::1'::inet,'127.0.0.1'::inet) AND pid<>pg_backend_pid() ORDER BY client_port");
    const linked=processEvidence.backendSockets.map(s=>{
      assert.equal(s.OwningProcess,backendPid); assert.equal(s.RemotePort,identity.port);
      assert(['::1','127.0.0.1'].includes(s.RemoteAddress));
      const c=connections.find(c=>c.client_port===s.LocalPort); assert(c,'Backend socket absent from pg_stat_activity');
      assert.equal(c.datname,identity.database,'Live backend uses a different database'); return c;
    });
    const databases=await tx.$queryRawUnsafe("SELECT datname AS database, oid::text AS oid FROM pg_database WHERE datname LIKE 'todo_app%' ORDER BY datname");
    const level=await tx.level.findFirstOrThrow({where:{order:5,tense:{code:'PRESENT_SIMPLE'}}});
    const previous=await tx.level.findFirstOrThrow({where:{tenseId:level.tenseId,order:4}});
    const eligibleAccountCount=await tx.levelProgress.count({where:{levelId:previous.id,passedAt:{not:null}}});
    const questions=await tx.question.findMany({where:{levelId:level.id},select:{id:true,code:true,published:true,reviewedAt:true,difficulty:true}});
    const activeAttemptCount=await tx.levelAttempt.count({where:{levelId:level.id,status:'ACTIVE'}});
    const completedAttemptCount=await tx.levelAttempt.count({where:{levelId:level.id,status:'COMPLETED'}});
    return {identity,backendPid,linkedBackendConnections:linked,databases,level,questions,eligibleAccountCount,activeAttemptCount,completedAttemptCount};
  },{isolationLevel:'RepeatableRead',timeout:30000});
  const historicalManifest=JSON.parse(fs.readFileSync(path.join(root,'test-results/level5-implementation/20261017/source-final.json')));
  const protectedSource=Object.entries(historicalManifest).filter(([f])=>f.startsWith('frontend/')||f.startsWith('fullstack-todo-app-jwt-authentication/'));
  for(const [f,hash] of protectedSource)assert.equal(sha(f),hash,'Previously tested source changed: '+f);
  const result={capturedAt:new Date().toISOString(),frontend:'http://localhost:5173',api,sourceSha256:sha('docs/curriculum/present-simple-level5-draft.json'),testedApplicationFilesUnchanged:protectedSource.length,...state};
  fs.writeFileSync(path.join(out,'identity.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify(result,null,2));
}
main().catch(e=>{console.error(e.message.replace(/postgres(?:ql)?:\/\/\S+/gi,'[REDACTED DATABASE URL]'));process.exitCode=1;}).finally(()=>db.$disconnect());
