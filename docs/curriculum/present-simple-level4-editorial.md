# Present Simple Level 4 — editorial audit and technical findings

Date: 2026-10-13. **FINAL EDITORIAL CORRECTIONS COMPLETE. Publication approval pending.**

Independent review reported by the user: 38 questions approved as written; two minor wording corrections required and now applied. Exactly 40 unpublished CLOZE questions and 128 blanks remain: 8 EASY / 16 MEDIUM / 16 HARD. This correction pass edits only the four existing Level 4 curriculum files. It does not publish content or change gameplay.

Draft SHA-256: `bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7`. [Complete review](present-simple-level4-review.md) · [Coverage and schema](present-simple-level4-coverage.md) · [Canonical JSON](present-simple-level4-draft.json).

## Final independent editorial corrections

The requested changes are complete; no optional content edits were made. Original JSON reviewStatus/independentApproval metadata and published/reviewedAt fields remain unchanged to preserve the other 38 question records. This section records the independent review and subsequent corrections; those historical authoring flags are not a denial of the reported review or a grant of publication approval.

| Question | Exact passage change | Preserved answer sequence and source key |
|---|---|---|
| PS-L4-M08 | “What time does the school bus leave our street?” → “What time does the school bus arrive on our street?” | does; stops; wait — `[1,5,2]` |
| PS-L4-M11 | “She uses her sister's crayons, so she ...” → “She borrows her sister's crayons instead, so she ...” | Does; doesn't; shares — `[5,3,4]` |

M08 retains the following sentences about stopping outside the bakery at seven and children waiting there. Arrival now connects directly to that stop. The Vietnamese rationale for blank 1 now names arrive, not leave, as the base verb after does.

M11 retains the opening question, the need-a-new-box clause and the sister-sharing sentence. Borrows ... instead makes the source of Hoa's crayons clearer. The Vietnamese rationale for blank 2 retains singular-subject agreement with doesn't and adds: “Hoa mượn bút màu của chị/em gái nên không cần một hộp bút mới.”

Only six JSON field paths changed:

- PS-L4-M08: `payload.segments[1]`, `payload.explanation`, `payload.metadata.blankRationales[0]`.
- PS-L4-M11: `payload.segments[1]`, `payload.explanation`, `payload.metadata.blankRationales[1]`.

Deep comparison against the pre-correction JSON held in memory confirms the other 38 complete question objects are identical. All 40 stable codes, bank arrays, correctAnswer arrays, prompts, cues, difficulty labels, publication flags and bank-level fields are unchanged. No baseline or helper file was created.

Before-correction JSON SHA-256: `196a720a6704a61d859980e67814f42d907f7a46f8ec7cd78e23dece842d9a51`.
Corrected JSON SHA-256: `bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7`.

All 40 completed passages were reread with the printed cues for grammar, coherence and unique answers. Neither correction changes a blank boundary or a grammatical choice: M08 still requires does with singular bus, stops with It, and wait with plural children; M11 still requires Does/doesn't with Hoa and shares with singular sister. Every other approved passage is unchanged. The 28,896-assignment exact-grader check does not substitute for this linguistic review.

The standalone harness below was rerun successfully on the corrected draft: 40 questions, 128 blanks, 256 bank tokens, 480 invalid-shape rejections, 4,000 remapped snapshots and 1,000 draws at 2/4/4. No database module was loaded. The Markdown exports were refreshed from the corrected records and checked against all prompts, banks, keys, completed/gapped passages and 128 Vietnamese explanations. Skill/topic counts and word-length ranges are unchanged.

The four remaining technical concerns are unchanged and not implemented here: possible Cloze explanation leakage through the opt-in legacy teaching route, loss of unsaved partial answers, clarity that one wrong blank makes the entire passage incorrect, and unverified mobile wrapping/layout. Separate publication approval is still required.

## Inspection evidence and adopted conventions

| Area | Read-only source | Finding |
|---|---|---|
| Schema | [schema.prisma](../../fullstack-todo-app-jwt-authentication/prisma/schema.prisma) | Question payload/answer are JSON; snapshots store their own prompt, payload, key and difficulty. No dedicated Cloze blank model exists. |
| Existing Level 4 | [seed.ts](../../fullstack-todo-app-jwt-authentication/prisma/seed.ts), L4 constant | Ten teaching examples use segments/bank and two distinct answer indices, usually one sentence with two verbs. Read as source only; no seed ran and current database content was not inspected. |
| Normal attempt contract | [levelAttemptService.ts](../../fullstack-todo-app-jwt-authentication/src/services/levelAttemptService.ts) | 2/4/4 sampling, two-attempt avoidance, unique indices, shuffled saved bank, remapped keys, whitelisted active payload. |
| Grader | [fillBlankGrading.ts](../../fullstack-todo-app-jwt-authentication/src/services/fillBlankGrading.ts) | CLOZE uses exact JSON array equality; special typed-answer normalization applies only to tagged FILL_BLANK. |
| UI | [ClozeQuestion.jsx](../../frontend/src/components/quiz/type/ClozeQuestion.jsx), [PlayLevelPage.jsx](../../frontend/src/pages/PlayLevelPage.jsx) | Single-use tokens, local partial choices, automatic save on final fill, then lock. Inspected source only. |
| Review | [AnswerReviewQuestion.jsx](../../frontend/src/components/quiz/AnswerReviewQuestion.jsx), [answerReview.js](../../frontend/src/components/quiz/answerReview.js) | Saved bank and numbered blanks; answers described by blank order and saved indices; Vietnamese explanation after completion. |
| Alternate teaching route | [levelService.ts](../../fullstack-todo-app-jwt-authentication/src/services/levelService.ts), [levelRoutes.ts](../../fullstack-todo-app-jwt-authentication/src/routes/levelRoutes.ts) | Teaching route is opt-in outside production; current payload filtering is Matching-specific and exposes full Cloze payload if enabled. |
| Approved prior curriculum | [Level 1 review](present-simple-level1-review.json), [Level 2 editorial](present-simple-level2-editorial.md), [Level 3 editorial](present-simple-level3-editorial.md), both draft/review/coverage sources | Stable codes, Vietnamese rationales, explicit verb/polarity/adverb cues, controlled difficulty, subject tracking, independent review before publication. |
| Historical status | [Level 2 publication report](present-simple-level2-publication-report.md), [Level 3 publication report](present-simple-level3-publication-report.md) | Later reports supersede archived draft status labels. Those labels were not treated as current database state. No changes to prior curriculum. |

Level 2's corrections establish why Who-subject tasks must specify one person and why an intended complete fragment must be explicitly requested. Level 3's H07 correction establishes why pronoun reference must be anchored in a named or clearly identified person. Level 4 applies both conventions. Lexical cues avoid open-ended synonym guessing; frequency cues specify the intended position without falsely declaring every other position ungrammatical.

## Grammar, coherence and age suitability

Internal review read every completed passage and all 128 blank explanations. The passages cover school (12), hobbies (8), family (7), routines (6), and other daily life (7). Each is a connected scene, rather than unrelated sentence fragments. All target answers are Present Simple forms or frequency phrases containing Present Simple forms. A few fixed support clauses contain familiar can; none requires answering with another tense.

Agreement checks include -s/-es/-ies, vowel+y, base forms, am/is/are, have/has, lexical do, auxiliary do/does, do-support negatives, be negatives, compound subjects, each/one-of and intervening noun phrases. Question checks distinguish be inversion, lexical-verb do-support, Who as subject and Who as object. Reference checks identify She/He/It/They and objects such as them/those. No item relies on a gender stereotype, external fact or regional collective-noun agreement.

Vocabulary is ordinary school/home English. The upper end includes librarian, cupboard, doorway, rack, interrupt, instrument, captain and farther. The independent review approved 38 passages and requested only the two wording corrections recorded above. Learner testing should still assess those terms and the length of Vietnamese instructions. Consistent British spellings are used where applicable: coloured, neighbour, practise and centre. No reading level or measured difficulty is claimed.

## Answer uniqueness and ambiguity audit

Each blank was checked against its cue, local grammar and the whole passage. The review file records the one valid token, its close contrast and the controlling rule for every blank. Across the banks there are 864 blank/token positions: 128 intended and 736 other placements. Exclusion of other verb families follows the printed lexical cue; competing inflections follow subject agreement; questions follow the printed nonnegative question requirement. Every blank is decidable without consuming the other correct tokens.

| Potential ambiguity | Draft resolution |
|---|---|
| Different verbs or synonyms fit the same context | Per-blank lemma/function cues are part of the visible prompt, following Levels 2–3. |
| A negative question also fits grammatically | Auxiliary and be-question cues explicitly request a nonnegative question. No inference from punctuation alone is needed. |
| Full and contracted negatives are equivalent | The task selects exact bank tokens; the bank never offers both equivalent spellings for a target. M15 explicitly requests the full negative phrase. No typed alternatives policy is invented. |
| Same displayed word at different bank indices | All banks are unique after lowercase/trim/space normalization; every answer token is distinct within its passage. No repeated equivalent token or capitalization-only duplicate. |
| A passage needs the same token twice | Avoided during authoring. The UI and validator require different indices; duplicating the visible word would introduce an unfair exact-index distinction. |
| Adverbs have multiple acceptable positions | M09/M10/H04/H06/H09/H15 explicitly request before the lexical verb or after be. A displaced option is task-incompatible, not necessarily ungrammatical in every context. |
| Who might refer to plural people, or be the object | M16/H13 say one pupil; their cues identify Who as subject. H13 separately identifies Who as object with she as subject. |
| A nearby noun masks the subject | Explanations identify heads explicitly, e.g. box rather than pencils, friends rather than brother, girl rather than brothers, each/one rather than the plural of-phrase. |
| Pronoun antecedents are unclear | Names and adjacent subjects anchor references. H10 names Ben before He; H15 names Lan before She. H08 distinguishes the house keys from the bike key. |

Internal result: all 40 passages have one intended complete answer under the printed constraints; all 128 target placements are grammatical and coherent. The user-reported independent review approved 38 questions and requested the two minor wording corrections, now applied and rechecked. The automated uniqueness test only establishes that the exact grader accepts one index sequence; it cannot establish natural-language uniqueness.

## Answer-leakage audit and revisions

- Correct forms are not repeated as complete words/phrases in the fixed passage segments. H01 initially repeated `is` in a fixed short answer before a be blank; that fixed sentence now describes the teacher naming the fish helper. H16 initially repeated `is` in its closing time clause; that clause now reads `during the school day`. The final scan found zero direct answer-form repetitions in fixed text.
- The cue may equal a correct base-form token, as in read or carry; this is intentional guided grammar practice inherited from prior levels. Cues never give a bank index or inflected third-person solution. Required adverbs and negative polarity are explicit scaffolds.
- Each blank has a close grammatical contrast. Twice as many tokens as blanks avoids a forced last remaining answer. Bank order is mixed in the source and reshuffled by the normal attempt engine; explanations never cite bank position.
- Correct answers, explanations and editorial metadata remain outside the active normal-attempt public payload. The in-memory tests verify the actual publicPayload whitelist and snapshot stripping; no live API privacy test was run.
- The developer teaching endpoint is a separate exposure: it currently returns the full Cloze payload, including explanation and metadata. This is a real inspected risk if that route is enabled, not a claim that the normal attempt endpoint leaks. A later authorized change should whitelist only segments/bank for Cloze there, or explicitly keep that path unavailable for reviewed content. No fix was implemented.
- Early drafting replaced an artificial `haves` distractor with a natural has/have and ride/rides contrast (E06), and changed Dad's school bag to work bag (H08). The saved draft uses only the final wording.

## Difficulty review

EASY has two local decisions in 15–21 words. MEDIUM has three decisions in 21–30 words and combines questions, negatives, be/have or specified adverb order. HARD has four decisions in 34–44 words and combines clause/subject tracking or quantifiers with several grammar rules. The inventory and skill table retain every assignment from the independently reviewed draft.

Because marking is all-or-nothing by passage, four blanks increase the consequence of a single mistake. Ten questions still score at most 100; 32 correct blank decisions do not receive separate points. This design fits the current engine but needs learner calibration. No claim is made that a shared-bank exercise exceeds typed production in every aspect of difficulty.

## Standalone validation results

Run from the repository root using an inline Node script, with existing local TypeScript only. The script parses the service source and selects named pure functions, transpiles those functions in memory, and evaluates them in a VM without imports, Prisma, environment access or application startup. It supplies only crypto.randomInt and an exports object. All fixtures are in-memory objects. No backend test suite, npm script, dependency installation, browser, API, database or server was invoked.

| Check | Result |
|---|---|
| Structure, codes, tiers and draft flags | PASS: 40 unique codes; 8/16/16; 128 blanks; 256 tokens; 2/3/4 blanks and 4/6/8 tokens by tier; unpublished/unreviewed. |
| Key/index validity and explanation agreement | PASS: distinct in-range numeric keys, no duplicate bank text, exact per-blank Vietnamese explanation/key agreement, no replacement characters or malformed segment joins. |
| Complete distinct-index answer assignments | PASS: 28,896 checked with actual isLevelAnswerCorrect; one accepted sequence per passage. |
| Invalid answer shapes | PASS: 480 rejected by actual validAnswer, covering null/empty/short/long/duplicate/string/fractional/negative/out-of-range and object values. |
| Snapshot shuffle/remap | PASS: 4,000 snapshots (100 per item); intended words recovered, segments/explanation retained, source objects unchanged, editorial metadata stripped. |
| Active payload projection | PASS: actual publicPayload returns only segments/bank; explanation/key/metadata absent. This is not a live endpoint test. |
| Reviewed-bank eligibility | PASS: real draft rejected; synthetic reviewed/published fixture accepted. No draft flags or database rows changed. |
| Sampling | PASS: 1,000 successive in-memory draws, always 10 unique questions at 2/4/4, avoiding both recent draws; tier shortage throws. |
| Duplicate passages and prior-bank collisions | PASS: 40 distinct completed passages; zero exact completed passage or sentence matches against reconstructed Level 1–3 source content. This does not prove semantic novelty. |
| Fixed-text answer repetition | PASS: no target answer word/phrase repeated in fixed passage text; legitimate printed lemma cues excluded from this scan. |
| Documentation parity (separate read-only export check) | PASS: 40 review sections contain every exact prompt, complete gapped/completed passage, bank token, key and all 128 explanations from JSON; all three Markdown files reference the same draft hash. |

During original draft authoring, the first harness run encountered Windows pipe encoding in the harness's literal Ô label. The label was escaped as Unicode in the in-memory script; the draft bytes were unaffected. That issue was resolved during authoring. The corrected draft was rerun successfully using the same Unicode-safe harness and produced the results above. No unresolved validator failure remains.

Tested source fingerprints (the other Codex instance may subsequently change shared files):

- `fullstack-todo-app-jwt-authentication/src/services/levelAttemptService.ts`: `8a5e01d13efa53702331dd482c8b6f22029ebf6b083a41329788f148e7e747ac`.
- `fullstack-todo-app-jwt-authentication/src/services/fillBlankGrading.ts`: `623233975ed756c9a771966c29eb34c00260c25b1262a01ff72b468a343912d5`.

## Technical limitations and recommendations — not implemented

1. Exact-index grading does not recognize identical token text or alternate grammatical sequences and awards no partial credit. Preserve distinct tokens and a unique key, or design a separately versioned engine change if future content needs reuse/alternatives.
2. Cloze partial choices are unsaved component state. Filling the final blank saves and locks the passage, with no separate confirmation step. Four-blank HARD questions increase the chance of losing work on refresh or locking an unintended final fill. A later UX review can consider Cloze-specific draft persistence and confirmation; do not reuse assumptions from ongoing Matching work.
3. The player uses buttons at least 96px wide, wrapping bank tokens and potentially long Vietnamese cues. Multiword tokens are supported as strings but mobile wrapping, keyboard/screen-reader navigation, saved-order resume and completion UX need a later authorized browser check. No UI check was performed here.
4. Cloze snapshots retain explanation but discard metadata. The full explanation includes every teaching rationale; editorial skill tags and contrast tokens will not be available from historical snapshots. Preserve this draft as the editorial record; no schema change is required for gameplay.
5. The legacy teaching-path leakage needs a separately authorized decision before exposing this reviewed bank through that route. Normal attempt projection already supports safe delivery.
6. The reviewed-bank readiness gate is less strict than snapshot validation for some payload shapes, and neither enforces semantic uniqueness. Any future publication validator should enforce this draft's segment/token/key checks and reject duplicate normalized token text before writing.
7. The difficulty quota is fixed, but topic and skill coverage per attempt is not. Sampling does not guarantee all 40 questions are seen before repeats. Avoid promising either behavior without a separately approved sampler change.
8. All observations are source-based. Current Level 4 database rows, settings and learner records were deliberately not queried. Another instance is editing shared gameplay code, so source compatibility must be rechecked at any later publication boundary.

No engine change is necessary to represent or grade these 40 questions through the normal attempt route. The recommendations above are recorded only.

## Scope and stopping point

Correction-pass edits are limited to these four existing files:

- `docs/curriculum/present-simple-level4-draft.json`
- `docs/curriculum/present-simple-level4-review.md`
- `docs/curriculum/present-simple-level4-coverage.md`
- `docs/curriculum/present-simple-level4-editorial.md`

At task start, the working tree already contained Level 3 application edits and untracked Level 3/QA artifacts. Those belong to parallel work and were not reverted, formatted or overwritten. All writes made by this task target the four paths above. No application code, packages, tests, previous curriculum, Boss, Coin or server configuration was modified by this task.

No database connection or database-writing operation occurred, including todo_app, learner records, seeds or migrations. No development server was restarted, stopped or reconfigured. No commit, push, publication or deployment occurred. Preservation statements describe this task's actions; they do not assert that another concurrent instance made no changes.

**LEVEL 4 EDITORIAL CORRECTIONS COMPLETE.**

**LEVEL 4 NOT PUBLISHED.**

**EXISTING GAMEPLAY CODE UNCHANGED.**

**todo_app UNCHANGED.**

Stop here and wait for separate publication approval. The independent review, completed corrections and preserved authoring metadata do not themselves authorize publication.

## Reproduce the read-only validation

From the repository root, paste the following PowerShell command. It reads the draft and existing source/dependencies, executes only selected pure functions in memory, prints a summary and writes no files. It does not load the application's database module. Source fingerprints may differ after parallel Level 3 work.

```powershell
@'
const fs = require('node:fs'), assert = require('node:assert/strict');
const vm = require('node:vm'), crypto = require('node:crypto');
const ts = require('./fullstack-todo-app-jwt-authentication/node_modules/typescript');
const base = 'fullstack-todo-app-jwt-authentication/src/services/';
const paths = [base+'levelAttemptService.ts',base+'fillBlankGrading.ts'];
const source = paths.map(p=>fs.readFileSync(p,'utf8'));
const names = new Set(['LevelAttemptError','LEVEL_QUOTAS','LEVEL_TYPES','shuffle',
'sampleLevelQuestions','publicPayload','snapshotExplanation','shuffledIndices',
'snapshotQuestion','validAnswer','reviewedBankReady','FILL_BLANK_POLICY',
'normalizeFillBlankAnswer','payloadObject','hasFillBlankPolicy','validFillBlankPolicy',
'fillBlankAcceptedAnswers','isLevelAnswerCorrect']);
const selected=[];
for(const text of source){
 const ast=ts.createSourceFile('offline.ts',text,ts.ScriptTarget.Latest,true);
 for(const n of ast.statements){
  const ns=ts.isVariableStatement(n)?n.declarationList.declarations.map(d=>d.name.getText(ast)):[n.name?.getText(ast)];
  if(ns.some(name=>names.has(name)))selected.push(n.getText(ast));
 }
}
assert(!selected.some(s=>/prisma\.|\$transaction|process\.env|^import /m.test(s)));
const program=selected.join('\n')+'\nObject.assign(exports,{validAnswer,publicPayload});';
const js=ts.transpileModule(program,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const context={exports:{},randomInt:crypto.randomInt};
vm.runInNewContext(js,context);
const engine=context.exports;
const draft=JSON.parse(fs.readFileSync('docs/curriculum/present-simple-level4-draft.json','utf8'));
const qs=draft.questions;
const normal=s=>s.normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');
assert.equal(qs.length,40);assert.equal(draft.published,false);
assert.equal(draft.reviewStatus,'DRAFT_AWAITING_EDITORIAL_APPROVAL');
assert.equal(draft.levelOrder,4);assert.equal(draft.curriculum,'PRESENT_SIMPLE');
assert.equal(JSON.stringify(draft.attemptQuota),JSON.stringify(engine.LEVEL_QUOTAS[4]));
assert.equal(new Set(qs.map(q=>q.code)).size,40);
let permutations=0,snapshots=0,invalidChecks=0,candidatePairs=0;
const completed=[],wordCounts={EASY:[],MEDIUM:[],HARD:[]};
for(const [tier,count] of Object.entries({EASY:8,MEDIUM:16,HARD:16}))
 assert.equal(qs.filter(q=>q.difficulty===tier).length,count);
function* arrangements(n,k,prefix=[]){
 if(!k){yield prefix;return;}
 for(let i=0;i<n;i++)if(!prefix.includes(i))yield* arrangements(n,k-1,[...prefix,i]);
}
for(const q of qs){
 const p=q.payload,n=p.segments.length-1,a=q.correctAnswer;
 assert.equal(q.type,'CLOZE');assert.equal(q.published,false);assert.equal(q.reviewedAt,null);
 assert.equal(p.metadata.independentApproval,false);
 assert.equal(n,{EASY:2,MEDIUM:3,HARD:4}[q.difficulty]);
 assert.equal(p.bank.length,n*2);assert.equal(new Set(p.bank.map(normal)).size,p.bank.length);
 assert.equal(new Set(a).size,n);
 assert(p.segments.every(s=>typeof s==='string'&&!s.includes('___')));
 assert(p.bank.every(s=>typeof s==='string'&&s===s.trim()&&s));
 assert(p.metadata.blankRationales.length===n&&p.metadata.blankCues.length===n);
 assert(!JSON.stringify(q).includes('\uFFFD'));
 assert(engine.validAnswer(q.type,p,a));
 assert(engine.isLevelAnswerCorrect({...q,submittedAnswer:a}));
 const words=a.map(i=>p.bank[i]);
 assert.equal(p.explanation,words.map((w,i)=>'\u00d4 '+(i+1)+': '+w+'. '+p.metadata.blankRationales[i]).join('\n'));
 let full=p.segments[0];for(let i=0;i<n;i++)full+=words[i]+p.segments[i+1];
 assert(!full.includes('  '));assert(!full.includes('___'));completed.push(full);
 wordCounts[q.difficulty].push(full.split(/\s+/).length);
 const visible=normal(p.segments.join(' '));
 for(const w of words){
  assert(/^[a-zA-Z' ]+$/.test(w));
  assert(!new RegExp('\\b'+w+'\\b','i').test(visible),q.code+' visible answer repeat');
 }
 candidatePairs+=n*p.bank.length;
 let accepted=0;
 for(const answer of arrangements(p.bank.length,n)){
  permutations++;if(engine.isLevelAnswerCorrect({...q,submittedAnswer:answer}))accepted++;
 }
 assert.equal(accepted,1);
 const invalid=[null,[],a.slice(1),[...a,a[0]],a.map(String),a.map(()=>null),a.map(()=>a[0]),
 [-1,...a.slice(1)],[p.bank.length,...a.slice(1)],[0.5,...a.slice(1)],{},'answer'];
 for(const answer of invalid){assert(!engine.validAnswer(q.type,p,answer));invalidChecks++;}
 for(let round=0;round<100;round++){
  const before=JSON.stringify(q),s=engine.snapshotQuestion(q);
  assert.equal(JSON.stringify(s.payload.segments),JSON.stringify(p.segments));
  assert.equal(JSON.stringify(s.correctAnswer.map(i=>s.payload.bank[i])),JSON.stringify(words));
  assert.equal(s.payload.explanation,p.explanation);
  assert.equal(JSON.stringify(Object.keys(s.payload).sort()),'["bank","explanation","segments"]');
  assert.equal(JSON.stringify(Object.keys(engine.publicPayload(q.type,s.payload)).sort()),'["bank","segments"]');
  assert.equal(JSON.stringify(q),before);snapshots++;
 }
}
assert.equal(new Set(completed.map(normal)).size,40);
assert(!engine.reviewedBankReady(qs,4));
const fixture=qs.map(q=>({...q,id:q.code,published:true,reviewedAt:new Date(0)}));
assert(engine.reviewedBankReady(fixture,4));
let recent=[];
for(let i=0;i<1000;i++){
 const draw=engine.sampleLevelQuestions(fixture,draft.attemptQuota,recent);
 assert.equal(draw.length,10);assert.equal(new Set(draw.map(q=>q.id)).size,10);
 for(const [tier,n] of Object.entries(draft.attemptQuota))assert.equal(draw.filter(q=>q.difficulty===tier).length,n);
 assert(!draw.some(q=>recent.flat().includes(q.id)));
 recent=[draw.map(q=>q.id),...recent].slice(0,2);
}
assert.throws(()=>engine.sampleLevelQuestions(fixture.filter(q=>q.difficulty!=='HARD'),draft.attemptQuota,[]));
const prior=[];
for(let level=1;level<=3;level++){
 const file='docs/curriculum/present-simple-level'+level+(level===1?'-review.json':'-draft.json');
 for(const q of JSON.parse(fs.readFileSync(file,'utf8')).questions){
  if(level===1)prior.push(q.prompt.replace('___',q.payload.options[q.correctAnswer]));
  if(level===2)prior.push(q.payload.sentence.replace('___',q.correctAnswer));
  if(level===3)q.payload.left.forEach((s,i)=>{
   const pieces=q.payload.right[q.correctAnswer[i]].split(/\s*\/\s*/);let j=0;
   prior.push(s.replace(/___/g,()=>pieces[j++]??'___').replace(/\s*\([^)]*\)/g,'').trim());
  });
 }
}
const priorSet=new Set(prior.map(normal));
const passageCollisions=completed.filter(s=>priorSet.has(normal(s)));
const priorSentences=new Set(prior.flatMap(s=>s.match(/[^.!?]+[.!?]/g)||[s]).map(normal));
const sentenceCollisions=completed.flatMap((s,i)=>(s.match(/[^.!?]+[.!?]/g)||[s])
 .filter(v=>priorSentences.has(normal(v))).map(text=>({code:qs[i].code,text:text.trim()})));
console.log(JSON.stringify({questions:40,counts:{EASY:8,MEDIUM:16,HARD:16},blanks:128,blanksPerAttempt:32,
bankTokens:qs.reduce((n,q)=>n+q.payload.bank.length,0),candidatePairs,permutations,snapshots,invalidChecks,
samplingRuns:1000,passageCollisions,sentenceCollisions,
wordRanges:Object.fromEntries(Object.entries(wordCounts).map(([k,v])=>[k,[Math.min(...v),Math.max(...v)]])),
draftSha256:crypto.createHash('sha256').update(fs.readFileSync('docs/curriculum/present-simple-level4-draft.json')).digest('hex'),
sourceHashes:Object.fromEntries(paths.map((p,i)=>[p,crypto.createHash('sha256').update(source[i]).digest('hex')]))},null,2));
'@ | node
```

