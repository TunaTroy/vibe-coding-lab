# Present Simple Level 3 — editorial and implementation record

Date: 2026-10-13. Status: **DRAFT_AWAITING_EDITORIAL_APPROVAL**. Independent review reported by the user: 39 sets approved; the requested PS-L3-H07 correction is applied. Final publication approval is pending. Stored JSON draft/publication flags remain unchanged. **LEVEL 3 NOT PUBLISHED. todo_app UNCHANGED.**

Draft SHA-256: `1b84fc6675c69d934a8c2d7a20bcae8cc848b6dc80ec0526b3cc9ecd05dd96b6`. Counts: 12 EASY / 20 MEDIUM / 8 HARD; four meaningful pairs per question.

## Final independent editorial correction — PS-L3-H07

The user supplied the independent result: 39 APPROVED, H07 requires one correction, and four optional wording suggestions are non-blocking. Only the requested H07 correction was applied; no optional wording changes were made.

- Before: `___ one of your friends have a pet? Yes, she ___.`
- After: `___ one of your sisters have a pet? Yes, she ___.`
- Vietnamese rationale (both explanation and pairRationales[0]): “One of your sisters chỉ một người chị/em gái nên dùng Does; have giữ nguyên mẫu. She chỉ người chị/em gái đó nên câu trả lời dùng does.”
- Exact JSON fields changed: questions[38].payload.left[0], questions[38].payload.explanation, questions[38].payload.metadata.pairRationales[0]. No other JSON value changed.
- Preserved: HARD; MATCHING; SUBJECT_TRACKING_WITH_SHORT_ANSWER and all skill tags; all four right options in order ["Are / are", "Is / is", "Do / do", "Does / does"]; correctAnswer [3,2,1,0]; correct first-row option Does / does; attempt quota 3/5/2.
- Before-correction JSON SHA-256: `d32c61d26b4ac42a86990cdc8eee8b3b314073d742d6927e0fe0c4d0820a16be`. After-correction SHA-256 is recorded at the top of this file and in review/coverage.
- Deep comparison confirms all other 39 question objects are identical; the other three H07 rows, all answer keys and bank-level fields are identical. The 39 other review sections are also unchanged.

H07 recheck: one of your sisters is singular and names a sister, so Does ... have and she does fit both agreement and reference. Do / do incorrectly treats one as plural. Is / is and Are / are cannot form this neutral question with lexical have. For the other rows, Mai and her brother requires Do / do; each child and everyone require Is / is with ready; your cousins and they require Are / are with ready. Thus all 16 H07 combinations still give four valid and twelve invalid pairings. Combined with the unchanged 39 approved sets, all 160 intended pairs remain valid and all 480 other pairings remain invalid under the printed instructions.

This correction changes only these four deliverables (paths relative to C:/Users/AD/Documents/vibe-coding-lab):

- docs/curriculum/present-simple-level3-draft.json
- docs/curriculum/present-simple-level3-review.md
- docs/curriculum/present-simple-level3-coverage.md
- docs/curriculum/present-simple-level3-editorial.md

No runtime code, tests, schema, other curriculum bank, progression or reward code was changed during this correction. All validation results below were rerun against the corrected draft: 27 backend suites / 328 tests, 6 frontend tests, both builds and the Chrome check passed. Backend Jest time: 11.010 s. Frontend Vite build time: 1.37 s. All 16 todo_app public table counts/content hashes and inspected bank data matched the before-correction baseline. The existing Vite inline SVG warning remains non-blocking.

## Inspection findings

- Prisma Question stores type, prompt, payload Json, correctAnswer Json, code, difficulty, reviewedAt and published. No pair-ID fields exist. The supported Matching payload is left:string[] and right:string[]; answer[i] is the zero-based right index for left[i]. Server-only explanation and metadata fit the existing JSON payload. No schema migration is needed.
- Attempt snapshots save their own prompt, payload, correctAnswer, difficulty and submittedAnswer under a unique attempt-question ID. Answers are compared by exact JSON array equality; one wrong pair makes the question incorrect. Ten correct questions score 100. No partial-credit, threshold, progression or Coin change was made.
- Read-only inspection of the current database found Level 1: 50 rows / 40 reviewed and published, Level 2: 50 / 40, Level 3: ten unreviewed, unpublished rows. Current Level 3 passScore is 70.
- The ten current Level 3 teaching rows are go/goes, play/plays, watch/watches, do/does, have/has, eat/eats, read/reads, run/runs, like/likes and swim/swims. Each has four bare pronouns, two reusable options and repeated correct indices. Their database code values are null; their hint text reveals the pattern. Seed source mirrors these teaching forms. They were neither edited nor replaced.
- The normal attempt API already strips hint/explanation/metadata until completion. The opt-in development teaching endpoint returned the full Matching payload; it is now restricted to left/right as well. Legacy routes remain disabled by default and in production.
- Before this change, Matching snapshots were copied unchanged. Now the two columns use separate cryptographic Fisher–Yates permutations. The right permutation is inverted when remapping each newly positioned left item. Both displayed orders and the answer key are saved atomically with the new attempt. Get/resume never reshuffles. Existing saved snapshots are untouched.
- The tap UI already uses numerical indices, advances to the next empty left row, permits correction before the final choice, and saves only a complete question in normal play. The shared Boss draft mode also reports partial arrays. No matching by English text was introduced. Stable snapshot IDs scope questions; positional indices remain authoritative within their saved payload.
- Duplicate selections remain valid input, preserving legacy many-to-one teaching and Boss behavior. Against this bank's bijective key they always grade incorrect. Empty, short, null-containing, fractional, string or out-of-range answers are rejected. The endpoint accepts no foreign pair-ID format or grading fields.
- Completed review already renders both columns, submitted mappings and every correct mapping from the saved order. Labels now accommodate complete sentences/fragments and Vietnamese explanation line breaks are preserved.
- The reviewed-bank gate needs at least 40 coded, reviewed, published rows of the correct type plus tier coverage. This draft remains ineligible until an independently approved future publication.
- Existing Level 1/2 publication modules validate approved contents and planned deltas, preserve historical rows/snapshots and protect unrelated tables. No Level 3 publication function, seed entry, migration or automatic startup import was added.

## Pass 1 — English quality

All 160 completed sentences/questions were read for Present Simple grammar, agreement, naturalness, child-appropriate meaning and vocabulary. All settings are ordinary home, school, reading, art, music, pets or chores; no answer depends on stereotypes or unstated facts. Auxiliary-plus-base patterns, consonant-y versus vowel-y spelling and irregular have/do/be were checked explicitly. No past, future or continuous answer is required.

Specific findings and corrections:

1. Avoided the teaching bank's bare interchangeable He/She/It rows. Full contexts, verb cues and minimal grammatical contrasts make each left row independently decidable.
2. Shortened the common Vietnamese prompt and explained slash-separated multi-blank fragments directly. Lexical cues give a lemma, not the answer form.
3. Stated affirmative/negative polarity for sets where both would otherwise be valid. M14 and H03/H08 make clause-specific polarity explicit.
4. Restricted frequency placement to the requested neutral order (M08/M09) and explicitly requested not usually (M15/H06). Removed the loose Vietnamese paraphrase “thường không” to avoid suggesting a different negative scope.
5. H05 explicitly distinguishes the unknown agent from the object and asks about one unknown person, preventing a plural or emphatic-Who reading.
6. H07's repetitive reply “Yes, each child is” became the more natural “Yes, everyone is”; the Vietnamese rationale and skill tags now explain everyone as singular.
7. H08 explains his/hers/theirs as replacing the relevant books noun phrases, so pronoun vocabulary does not obscure subject agreement.
8. “The washing-up”, olives, lid, choir and owner are the upper end of the vocabulary load; an independent child-level editor should confirm familiarity. No cultural fact is needed to solve them.

## Pass 2 — Matching validity

The internal review considered all 16 left/right combinations per set, including pairs that might sound plausible outside the printed instructions. Results: 40/40 sets uniquely one-to-one, 160/160 intended pairs valid and 480/480 alternatives excluded by the supplied lemma/subject/polarity, agreement, clause structure or requested order. The review Markdown includes each compatibility matrix and a specific audit rationale.

All sets also passed structural validation: four distinct left contexts, four distinct right options, an explicit permutation key, a Vietnamese rationale for every row, matching blank counts and explanations consistent with the key. Explanations cite content rather than display positions, so independent shuffling cannot invalidate them.

Exact prior-bank context collisions: **0**. Exact completed-English collisions against the 40 Level 1 and 40 Level 2 source questions: **0**. No exact duplicate Level 3 contexts or sets. Similar grammar frameworks were intentionally retained as controlled contrasts; the coverage document identifies each near-duplicate family and its different learning demand. This check is not a claim that common English sentence patterns are novel.

Automated tests enumerate all 24 permutations for every set: one accepted, 23 rejected, plus duplicate, incomplete and wrong-type answers. Snapshot tests repeatedly recover the author's intended pair from separately shuffled columns. A deterministic RNG test proves that one column can move while the other remains in place. These tests check data/grader integrity; linguistic validity remains an editorial judgment; the independent review and H07 correction are recorded above.

## Code-only changes

1. levelAttemptService.ts validates Matching snapshot shape, independently shuffles both columns, remaps the key and retains only the explanation needed for review. Historical repeated-index mappings remain supported.
2. levelService.ts removes private Matching payload fields from the development teaching response. Other question types and progression/reward paths are unchanged.
3. MatchingQuestion.jsx uses sentence/option labels. AnswerReviewQuestion.jsx uses a sentence label and preserves explanation line breaks.
4. presentSimpleLevel3Draft.ts is an offline strict validator/loader with no database or publication function. It enforces counts, codes, draft flags, unique options, bijections, Vietnamese text, blank counts and explanation/key consistency.
5. Added draft/grading/API tests and a local headless Chrome component check. No dependency, package script, Prisma schema, migration, seed, Level 1/2 content, Boss service or Coin service changed.

## Validation results

These are the final rerun results after the independent H07 correction. The existing tests verify all 40 sets (12/20/8), one accepted mapping among 24 permutations per set, independent column shuffling and remapping, pre-submit answer privacy, completed review, and Level 1/2, Boss and Coin regressions. A separate before/after source comparison verifies that this correction changed only the four curriculum deliverables and left the other 39 question objects and review sections identical.

| Check | Exact command / environment | Final result |
|---|---|---|
| Backend full suite | From repository root: node .local-backups/run-level3-isolated-npm.js; wrapper verifies current_database() then runs npm test (jest --runInBand) in backend | 27 suites, 328 tests passed; 0 failures |
| Backend TypeScript | In fullstack-todo-app-jwt-authentication: npm.cmd run build | PASS |
| Frontend tests | In frontend: npm.cmd test | 6 tests passed; 0 failures |
| Frontend production build | In frontend: npm.cmd run build | PASS; 95 modules transformed |
| Browser interaction and review | In frontend: node scripts/check-level3-matching.cjs | PASS headless Chrome; all 40 reviews at 360px and 1000px, correct/submitted pairs, Vietnamese explanations, no overflow; selection, correction, incomplete state, saved resume and legacy Boss duplicates |
| Database safety | node .local-backups/level3-readonly-audit.js before, then after | READ ONLY transactions; all 16 public table counts/content hashes and inspected bank data identical |
| Whitespace | git diff --check | PASS |

Write-enabled tests used **localhost:5432/todo_app_coin_test_20261011044851**, an already existing isolated database with the required schema. The runner verifies the actual database name; the new integration suite independently checks URL and current_database() before creating anything. Draft questions were temporary fixtures in synthetic DRAFT_L3_TEST_* tenses, with cleanup, never real PRESENT_SIMPLE Level 3 content. Existing publication regression tests likewise operate only on disposable fixtures. No schema changes or migrations were run, even in the test database. The production-like todo_app connection was used solely inside explicitly READ ONLY transactions for inspection and before/after hashing; no credentials or user rows appear in these reports.

The 47 new backend tests include:

- all 40 answer keys, all wrong permutations, one wrong pair with no partial credit, independent column shuffling, source immutability and legacy repeated-index compatibility;
- malformed draft rejection, exact 12/20/8 counts, 3/5/2 quota and sampling against the actual draft for 20 draws;
- complete API lifecycle, unauthorized/foreign user and question IDs, forbidden grading fields, invalid/incomplete answers, duplicate selections, saved answer locking and swapped mappings;
- no active correctAnswer/review/explanation/metadata leak, safe development teaching payload, exact get/resume, and original snapshot review after source content changes;
- 9/10 earns zero coins, first 10/10 after that earns +20, subsequent perfect attempts earn zero, repeat submit is idempotent, and exactly one claim/ledger entry is recorded.

Existing Level 1 publication/sampling, Level 2 draft/publication/attempt, Boss, Coin Economy, progression/routes and repository suites all passed.

Execution findings: the initial new test compile identified missing coinReward on test fixtures and a Prisma input/read JSON type mismatch; both were corrected. A malformed-key test then found an undefined lookup in the offline validator; it now safely reports invalid data. The first frontend test/build run was blocked by sandbox esbuild filesystem access; the approved rerun passed. PowerShell blocks npm.ps1, so npm.cmd was used. Vite still reports the existing unresolved inline SVG noise-texture URL warning; the build succeeds. No failing final checks were hidden.

## Original implementation paths (the final correction changes only the four files listed above)

- `C:/Users/AD/Documents/vibe-coding-lab/docs/curriculum/present-simple-level3-draft.json`
- `C:/Users/AD/Documents/vibe-coding-lab/docs/curriculum/present-simple-level3-review.md`
- `C:/Users/AD/Documents/vibe-coding-lab/docs/curriculum/present-simple-level3-coverage.md`
- `C:/Users/AD/Documents/vibe-coding-lab/docs/curriculum/present-simple-level3-editorial.md`
- `C:/Users/AD/Documents/vibe-coding-lab/frontend/scripts/check-level3-matching.cjs`
- `C:/Users/AD/Documents/vibe-coding-lab/frontend/src/components/quiz/type/MatchingQuestion.jsx`
- `C:/Users/AD/Documents/vibe-coding-lab/frontend/src/components/quiz/AnswerReviewQuestion.jsx`
- `C:/Users/AD/Documents/vibe-coding-lab/fullstack-todo-app-jwt-authentication/src/curriculum/presentSimpleLevel3Draft.ts`
- `C:/Users/AD/Documents/vibe-coding-lab/fullstack-todo-app-jwt-authentication/src/services/levelAttemptService.ts`
- `C:/Users/AD/Documents/vibe-coding-lab/fullstack-todo-app-jwt-authentication/src/services/levelService.ts`
- `C:/Users/AD/Documents/vibe-coding-lab/fullstack-todo-app-jwt-authentication/src/tests/level3Draft.test.ts`
- `C:/Users/AD/Documents/vibe-coding-lab/fullstack-todo-app-jwt-authentication/src/tests/level3AttemptIntegration.test.ts`

Ignored local validation artifacts are under .local-backups/: build-level3-draft.js, write-level3-docs.js, run-level3-isolated-npm.js, level3-readonly-audit.js, level3-before.json, level3-after.json and level3-browser/ (generated test HTML and isolated Chrome profile). They are not application runtime or publication code. The checked-in draft JSON is the review source of truth; its loader does not depend on the local authoring helper.

## Remaining limits and approval gate

- Independent review approved 39 sets and identified the H07 correction, now applied. Final publication approval and learner testing remain pending. Four-by-four matching inherently permits a final link by elimination after three correct links; all rows here are nevertheless individually decidable.
- The current engine has no stable pair IDs. The stable attempt-question ID and saved column positions define the answer. No text-matching grader was added and no migration was applied. A future switch to pair-ID objects would require a separate compatibility design.
- Normal play saves a question only after all four choices; a refresh retains the exact attempt, column orders and fully saved answers but discards unsaved partial choices in the currently open question. This pre-existing contract remains unchanged.
- Duplicate choices remain selectable for legacy compatibility and grade wrong for the new one-to-one bank; they do not award partial credit or extra coins.
- Snapshot shuffling applies to new normal attempts only. Old attempts and the separate Boss snapshot implementation are unchanged. Browser checks use real components with offline fixtures, while API/database behavior is covered separately by integration tests; no live todo_app browser session was used.
- The draft metadata is not approval. Any later publication must follow independent review, a concrete publication plan and explicit authorization. There is no Level 3 publication script in this change.

**LEVEL 3 NOT PUBLISHED. todo_app UNCHANGED.** No seed, migration, commit, push or deployment was performed. Stop at this draft and testing; await final publication approval.
