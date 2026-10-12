const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'test-results/level4-fix-regression/20261013');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const count=(rows,key)=>rows.reduce((a,r)=>(a[r[key]]=(a[r[key]]||0)+1,a),{});
const state=read('.local-backups/level4-fix-state.json');
const oldHashes=read('test-results/level4-technical-readiness/20261013/source-before.json');
const curriculumFiles=['draft.json','review.md','coverage.md','editorial.md'].map(s=>'docs/curriculum/present-simple-level4-'+s);
const curriculumIntegrity=curriculumFiles.map(file=>({file,sha256:hash(file),matchesAuditBaseline:hash(file)===oldHashes[file]}));
if(curriculumIntegrity.some(f=>!f.matchesAuditBaseline))throw Error('Approved curriculum changed');
fs.writeFileSync(path.join(out,'curriculum-integrity.json'),JSON.stringify(curriculumIntegrity,null,2));
const phases=['unlock','interaction','rewards','privacy','final-smoke'];
const checks=phases.flatMap(phase=>read('test-results/level4-fix-regression/20261013/'+phase+'-checks.json').map(c=>({...c,phase})));
const events=phases.flatMap(p=>read('test-results/level4-fix-regression/20261013/'+p+'-events.json'));
if(checks.some(c=>c.result!=='PASS'))throw Error('Unresolved browser check');
const a=read('test-results/level4-technical-readiness/20261013/browser-results.json'),b=read('docs/qa/level4-technical-readiness-artifacts/browser-results.json');
const provenance={
  sharedReport:'docs/qa/present-simple-level4-technical-readiness.md',
  overwritten:true,note:'Earlier conversation report text and Audit A evidence differ from current Audit B report. Original Audit A Markdown is not recoverable from the current untracked file; no reconstructed document is presented as an original.',
  auditA:{evidence:'test-results/level4-technical-readiness/20261013',browser:count(a.checks,'result'),scope:a.scope,backend:'Real HTTP/auth with in-memory Prisma read fixtures; legacy POST was source-only, not executed.'},
  auditB:{evidence:'docs/qa/level4-technical-readiness-artifacts',browser:count(b.checks,'status'),scope:b.scope,backend:'Real HTTP/auth with in-memory Prisma; executed legacy POST key oracle with an ACTIVE normal attempt; no actual SQL reward races.'},
  archivedReport:'test-results/level4-fix-regression/20261013/audit-b-report-before-fixes.md',
  archivedSha256:hash('test-results/level4-fix-regression/20261013/audit-b-report-before-fixes.md'),
  currentAuditReportUnchanged:hash('docs/qa/present-simple-level4-technical-readiness.md')===hash('test-results/level4-fix-regression/20261013/audit-b-report-before-fixes.md'),
  discrepancy:'Audit A mobile-only target PASS did not assert desktop/tablet target heights. Audit B source-CSS sweep measured 40px desktop/tablet blanks; live regression now checks all three sizes at >=44px.',
};
const summary={environment:{browser:'Chrome 154.0.8037.98',frontend:'http://localhost:4283',teachingEnabledBackend:'http://localhost:4204',teachingDisabledBackend:'http://localhost:4205',gameplayDatabase:state.name,backendTestsDatabase:state.testName,backup:state.backup,restoredTableCount:Object.keys(state.before.hashes).length},
  browserCounts:count(checks,'result'),browserRecordedChecks:checks.length,uniqueBrowserIds:new Set(checks.map(c=>c.id)).size,checks,
  runtime:{pageExceptions:events.filter(e=>e.type==='exception'),http5xx:events.filter(e=>e.type==='response'&&e.status>=500),externalFailures:[...new Set(events.filter(e=>e.type==='failed-request'&&!['localhost','127.0.0.1'].includes(e.host)).map(e=>e.host+e.path))]},
  draftSha256:hash('docs/curriculum/present-simple-level4-draft.json'),
  tests:{backend:{suites:29,passed:339,failed:0},frontendUnit:{passed:22,failed:0},clozeChromeComponents:{passed:14,failed:0},matchingChromeComponents:{passed:14,failed:0},frontendBuild:'PASS',backendBuild:'PASS',prismaValidate:'PASS',gitDiffCheck:'PASS'},
};
fs.writeFileSync(path.join(out,'audit-provenance.json'),JSON.stringify(provenance,null,2));fs.writeFileSync(path.join(out,'execution-summary.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify({browser:summary.browserCounts,recorded:checks.length,uniqueIds:summary.uniqueBrowserIds,exceptions:summary.runtime.pageExceptions.length,http5xx:summary.runtime.http5xx.length,externalFailures:summary.runtime.externalFailures,auditABrowser:provenance.auditA.browser,auditBBrowser:provenance.auditB.browser}));
const matrix=checks.map(c=>`| ${c.phase} / ${c.id} | ${c.result} | ${c.notes} | ${c.evidence.map(e=>`[ảnh](../../test-results/level4-fix-regression/20261013/${e})`).join(', ')} |`).join('\n');
fs.writeFileSync(path.join(out,'browser-matrix.md'),'| ID / pha | Kết quả | Nội dung thực thi | Evidence |\n|---|---|---|---|\n'+matrix+'\n');
