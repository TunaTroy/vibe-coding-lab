// Capture exact test/build output without loading or connecting to a database.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'test-results/level4-fix-regression/20261013');
const checks=[
  ['frontend-tests','frontend',['--test','src/components/quiz/answerReview.test.js','src/components/coinOutcomeRender.test.js','src/services/coinReason.test.js','src/services/matchingDrafts.test.js','src/services/clozeDrafts.test.js','src/services/authDraftLifecycle.test.js']],
  ['cloze-components','frontend',['scripts/test-cloze-interaction.cjs']],
  ['frontend-build','frontend',['node_modules/vite/bin/vite.js','build']],
];
const results=[];
for(const [label,cwd,args] of checks){const r=spawnSync(process.execPath,args,{cwd:path.join(root,cwd),encoding:'utf8',windowsHide:true,maxBuffer:12*1024*1024});fs.writeFileSync(path.join(out,label+'.log'),r.stdout+r.stderr);results.push({label,status:r.status===0?'PASS':'FAIL',exitCode:r.status});console.log(JSON.stringify(results.at(-1)));if(r.status!==0){console.error((r.stdout+r.stderr).slice(-2000));process.exitCode=1;break;}}
fs.writeFileSync(path.join(out,'final-frontend-checks.json'),JSON.stringify(results,null,2));
