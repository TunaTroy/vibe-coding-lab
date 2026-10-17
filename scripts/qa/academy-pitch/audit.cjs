const fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto');
const root=path.resolve(__dirname,'../../..'),snapshot=path.join(root,'.local-backups/academy-pitch-before');
const files=JSON.parse(fs.readFileSync(path.join(snapshot,'tracked.json'),'utf8'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const compared=files.filter(f=>fs.existsSync(path.join(snapshot,f))&&fs.statSync(path.join(snapshot,f)).isFile());
const changed=compared.filter(f=>hash(fs.readFileSync(path.join(root,f)))!==hash(fs.readFileSync(path.join(snapshot,f))));
const protectedFiles=compared.filter(f=>f.startsWith('fullstack-todo-app-jwt-authentication/')||/^frontend\/(package.*json|src\/(hooks|services|data|app|components\/quiz)\/)/.test(f)||/^frontend\/src\/pages\/(PlayLevelPage|BossBattlePage|LevelAttemptReviewPage)\.jsx$/.test(f));
assert.deepEqual(changed.filter(f=>protectedFiles.includes(f)),[]);
const parser=require(path.join(root,'frontend/node_modules/@babel/parser'));
const parse=s=>parser.parse(s,{sourceType:'module',plugins:['jsx']});
function normalize(n){if(!n||typeof n!=='object')return n;if(Array.isArray(n))return n.map(normalize);return Object.fromEntries(Object.entries(n).filter(([k])=>!['start','end','loc','extra','leadingComments','trailingComments','innerComments','comments'].includes(k)).map(([k,v])=>[k,normalize(v)]));}
function extract(ast,predicate){const found=[];function visit(n){if(!n||typeof n!=='object')return;if(predicate(n))found.push(JSON.stringify(normalize(n)));Object.values(n).forEach(v=>Array.isArray(v)?v.forEach(visit):v&&typeof v==='object'&&visit(v));}visit(ast);return found.sort();}
const callbackFiles=['components/layout/AuthenticatedLayout.jsx','components/layout/SidebarNav.jsx','components/layout/PageShell.jsx','components/home/LearningProgress.jsx','components/home/LeaderboardWidget.jsx','components/ui/Button.jsx','pages/LevelSelectPage.jsx'];
for(const relative of callbackFiles){const file='frontend/src/'+relative;const before=parse(fs.readFileSync(path.join(snapshot,file),'utf8')),after=parse(fs.readFileSync(path.join(root,file),'utf8'));
  const callbacks=n=>n.type==='JSXAttribute'&&/^(on[A-Z]|ref$|key$)/.test(n.name.name);
  // Level cards retain their original keys, event callbacks and history navigation.
  assert.deepEqual(extract(after,callbacks),extract(before,callbacks),'interaction props: '+file);
  if(relative==='pages/LevelSelectPage.jsx') {const effects=n=>n.type==='CallExpression'&&n.callee.name==='useEffect';assert.deepEqual(extract(after,effects),extract(before,effects),'journey loading/retry/history lifecycle');}
}
const out=path.join(root,'docs/qa/academy-pitch-20261017');
const after=JSON.parse(fs.readFileSync(path.join(out,'after/behavior.json'))),before=JSON.parse(fs.readFileSync(path.join(out,'before/behavior.json')));
assert.deepEqual(after,before);
const contrast=JSON.parse(fs.readFileSync(path.join(out,'after/contrast.json'))).flatMap(x=>x.samples);
const issues=JSON.parse(fs.readFileSync(path.join(out,'after/issues.json')));
assert.equal(issues.length,0);
const result={comparedFiles:compared.length,protectedFiles:protectedFiles.length,changed,callbackFiles,identicalAnswerSubmitRequests:after.length,contrastSamples:contrast.length,contrastFailures:contrast.filter(x=>!x.pass),overflow:issues};
fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
