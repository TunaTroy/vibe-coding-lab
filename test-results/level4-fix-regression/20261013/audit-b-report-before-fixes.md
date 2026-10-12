# Present Simple Level 4 — technical readiness and security audit

Date: 2026-10-13. Auditor: Codex Terminal 2. **Final verdict: NO-GO for publication. Ready for a separately authorized, narrowly scoped implementation phase.**

The approved curriculum remains unchanged: **40 CLOZE questions, 8 EASY / 16 MEDIUM / 16 HARD, 128 blanks, 2/4/4 normal-attempt quota**. Level 4 is **NOT PUBLISHED**.

Approved draft SHA-256: `bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7`.

## 1. Findings and publication decision

| ID | Severity | Status | Finding | Publication impact |
|---|---|---|---|---|
| SEC-01 | CRITICAL | FAIL | With the nonproduction teaching flag enabled, an ordinary unlocked STUDENT can retrieve answer-bearing Cloze explanations and metadata, plus unpublished teaching rows, through legacy GET. | Block publication until student access is removed or a verified safe boundary excludes this route. |
| SEC-02 | CRITICAL | FAIL | Legacy POST accepts empty Cloze answer arrays and returns all source keys while a normal attempt remains ACTIVE. Filtering only the legacy GET response does not fix this second path. | Block publication; both legacy endpoints must be addressed together. |
| UX-01 | HIGH | FAIL | Filling the last blank immediately saves and locks the passage. The final selection cannot be corrected before confirmation because there is no confirmation step. | Fix before publication. |
| UX-02 | HIGH | FAIL | Partial Cloze choices disappear after refresh and after navigating away/back. Level 3 draft persistence does not cover Cloze. | Fix before publication. |
| UX-03 | MEDIUM | FAIL | The learner is not told before answering that every blank must be correct for any passage credit. | Add an explicit scoring explanation before publication. |
| UI-01 | MEDIUM | FAIL | Blank buttons measure 40px high at desktop/tablet widths; the adjacent Matching work uses a 44px minimum convention. | Bring Cloze targets to the same minimum and verify tablet touch use. This is not a claim of a formal accessibility-standard violation. |
| UX-04 | MEDIUM | FAIL | After a save error, choices remain editable, but retry requires clearing/refilling a blank. The pending-save state has no dedicated visible saving message. | Add a visible save/retry state with the confirmation fix. |
| A11Y-01 | MEDIUM | FAIL | Held-token state is communicated visually without aria-pressed/live feedback. A filled blank retains the accessible name “Chỗ trống số N”, without naming its chosen token. | Improve state announcements with the interaction fix; assistive-technology testing remains NOT TESTED. |
| REL-01 | Release verification | NOT TESTED | Real SQL transactions, concurrent reward claims, deployed configuration and real-device touch behavior were not exercised. | Run the appropriate isolated acceptance checks after implementation and before publication. |

**Actual exploit versus deployment uncertainty:** SEC-01 and SEC-02 were reproduced through the real Express route definitions, real JWT authentication middleware, controllers, repository and service code, using synthetic in-memory database fixtures. These are confirmed defects under the stated flag configuration, not merely suspicious source lines. Production and flag-disabled requests returned 410 in the same harness. The currently running server, its flags, actual Level 4 database rows and live learner accounts were not queried. This report does **not** claim that a production or current local deployment is presently exposing these endpoints.

The NO-GO verdict also stands independently of the legacy configuration because UX-01 and UX-02 are reproduced in actual Chrome using the real Cloze player.

## 2. Scope, evidence and status meanings

- **PASS:** the stated behavior worked in the specified check, or the stated source inspection established the property. A source-only PASS is labelled as such.
- **FAIL:** the stated requirement is unmet; evidence identifies whether this was reproduced or established by source inspection.
- **BLOCKED:** a release gate cannot be cleared until its dependencies are resolved. Publication is BLOCKED by the findings above.
- **NOT TESTED:** no execution evidence is claimed.

Only this report and the new [Level 4 QA artifact directory](level4-technical-readiness-artifacts/) were written. No application source, package/dependency file, curriculum file, database, Level 3 artifact, Boss or Coin implementation was changed. No seed, migration, publication, commit, push or deployment ran. No shared development server was restarted or reconfigured.

Evidence:

- [Backend harness](level4-technical-readiness-artifacts/audit-backend.cjs) and [backend results](level4-technical-readiness-artifacts/backend-results.json).
- [Sanitized legacy-response fixture excerpt](level4-technical-readiness-artifacts/legacy-response-excerpt.json).
- [Chrome harness](level4-technical-readiness-artifacts/audit-browser.cjs) and [browser results](level4-technical-readiness-artifacts/browser-results.json).
- [Frontend source fingerprints](level4-technical-readiness-artifacts/browser-source-hashes.json) and [scope verification](level4-technical-readiness-artifacts/scope-verification.json).
- Screenshots linked in section 8.

The backend harness loads the existing TypeScript modules with a loader that substitutes **only synthetic configuration and an in-memory Prisma-shaped fixture** for the application's database/configuration modules. It exercises the existing JWT signature verification with a random ephemeral test key and role STUDENT. It never loads the real database module, reads real credentials, or logs cookies/tokens. Supertest uses its own temporary HTTP listener; it does not contact the shared app.

Fixture counts of “50 questions / 10 unpublished” describe the harness's 40 approved-content copies plus ten synthetic teaching rows. They are **not live database inventory**. Synthetic published/reviewed flags exist only in process memory; the approved draft on disk remains unpublished.

The Chrome harness uses installed **Google Chrome 154.0.8037.98** with a separate profile under the QA artifact directory. It bundles the actual React components, player, review page, authenticated layout and current Tailwind/source CSS in memory. Auth and API transport are replaced with a synthetic learner and mock attempt responses. There is no shared server or database connection. Screenshots disable animations to capture fully rendered content. External web fonts are not loaded; system fallback fonts are used.

Harness setup issues were resolved before the final runs: the backend VM needed a shared Error constructor to preserve instanceof behavior; sandbox access prevented esbuild from reading installed files, so the browser harness was rerun with approved escalation; the standalone browser bundle needed a Vite environment stub; reruns needed to clear their own persisted mock state. Retained harness-error text files describe those earlier harness failures, not unresolved gameplay failures. Final results are the JSON evidence linked above.

## 3. Cloze architecture and exact implementation files

| Layer | Files / relevant locations | Current behavior |
|---|---|---|
| Data model | [schema.prisma](../../fullstack-todo-app-jwt-authentication/prisma/schema.prisma), Question and LevelAttemptQuestion | JSON payload/key; own snapshot prompt, difficulty, payload, correctAnswer and submittedAnswer. |
| Rendering | [ClozeQuestion.jsx](../../frontend/src/components/quiz/type/ClozeQuestion.jsx), lines 29–148 | Segments rendered inline; one button between adjacent segments; shared bank of string tokens. |
| Dispatcher | [QuestionRenderer.jsx](../../frontend/src/components/quiz/QuestionRenderer.jsx), lines 27–49 | CLOZE selects ClozeQuestion; key scopes component state to question ID. Same dispatcher serves normal levels and Boss. |
| Player and locking | [PlayLevelPage.jsx](../../frontend/src/pages/PlayLevelPage.jsx), initial effect, handleSelect and QuestionRenderer props | Starts/resumes an attempt, passes saved answer, saves a complete selection, sets saving/selected phase, locks when phase is not answering. |
| API client | [levelService.js](../../frontend/src/services/levelService.js) | Normal attempt methods plus still-exported legacy question/submit methods. Normal player uses attempt methods. |
| Routes/auth | [levelRoutes.ts](../../fullstack-todo-app-jwt-authentication/src/routes/levelRoutes.ts), lines 11–24; [requireAuth.ts](../../fullstack-todo-app-jwt-authentication/src/middleware/requireAuth.ts); [levelAttemptController.ts](../../fullstack-todo-app-jwt-authentication/src/controllers/levelAttemptController.ts) | JWT cookie authentication; strict normal answer body; teaching flag only on legacy endpoints. No student/admin distinction on those legacy routes. |
| Normal engine | [levelAttemptService.ts](../../fullstack-todo-app-jwt-authentication/src/services/levelAttemptService.ts), quotas, snapshotQuestion, validAnswer, serialize/start/get/saveAnswer/submit | Published reviewed bank gate, ten-question sampling, saved shuffled banks, owner checks, exact grading and completion review. |
| Grading | [fillBlankGrading.ts](../../fullstack-todo-app-jwt-authentication/src/services/fillBlankGrading.ts), isLevelAnswerCorrect | CLOZE falls through to exact JSON equality. Typed FILL_BLANK normalization does not apply. |
| Legacy backend | [levelController.ts](../../fullstack-todo-app-jwt-authentication/src/controllers/levelController.ts); [levelService.ts](../../fullstack-todo-app-jwt-authentication/src/services/levelService.ts), lines 48–85 and submitLevel; [levelRepository.ts](../../fullstack-todo-app-jwt-authentication/src/repositories/levelRepository.ts), lines 49–54; [authValidators.ts](../../fullstack-todo-app-jwt-authentication/src/validators/authValidators.ts) | Unfiltered-by-publication question query; only Matching payload is whitelisted; legacy submission returns source keys. |
| Review | [LevelAttemptReviewPage.jsx](../../frontend/src/pages/LevelAttemptReviewPage.jsx); [AnswerReviewQuestion.jsx](../../frontend/src/components/quiz/AnswerReviewQuestion.jsx); [answerReview.js](../../frontend/src/components/quiz/answerReview.js) | Completed attempt only; numbered blanks/bank, submitted and correct token labels, saved Vietnamese explanations and server verdict. |
| Progression | [progressionService.ts](../../fullstack-todo-app-jwt-authentication/src/services/progressionService.ts) | Level 4 requires the prior level's passedAt; no Boss checkpoint gate between Levels 3 and 4. |
| Coin | [coinRewardService.ts](../../fullstack-todo-app-jwt-authentication/src/services/coinRewardService.ts); Prisma claim/ledger models | +30 for first eligible perfect Level 4; no partial/per-blank reward. |
| Shared Level 3 work | [MatchingQuestion.jsx](../../frontend/src/components/quiz/type/MatchingQuestion.jsx); [matchingDrafts.js](../../frontend/src/services/matchingDrafts.js); shared player/dispatcher/review/layout | Matching-only confirmation, draft storage and state feedback. These improvements do not activate for Cloze. |
| Frontend route table/layout | [app/App.jsx](../../frontend/src/app/App.jsx); [AuthenticatedLayout.jsx](../../frontend/src/components/layout/AuthenticatedLayout.jsx); [vite.config.js](../../frontend/vite.config.js) | Protected play/review routes; API proxy; responsive shell. No normal frontend import of the Level 4 curriculum JSON was found. |
| Related Boss path | [bossRoutes.ts](../../fullstack-todo-app-jwt-authentication/src/routes/bossRoutes.ts); [bossService.ts](../../fullstack-todo-app-jwt-authentication/src/services/bossService.ts); [BattleQuestion.jsx](../../frontend/src/components/boss/BattleQuestion.jsx) | Separate question table, attempt contract and explicit confirm flow using Cloze draftMode. Preserve this behavior. |

### Selection and snapshot contract

payload.segments is a string array. Blank count is segments.length minus one. payload.bank is a string array and can contain multiword tokens. answer[i] is a zero-based index into the **saved bank**, for blank i in original passage order.

The component stores choices (index or null), held token/blank, and displayOrder in local useState. Token-first or blank-first selection works. Each blank holds one scalar index. Used tokens are disabled and struck through. Selecting an unused token then a filled blank replaces that choice and releases the old token. Tapping a filled blank with no token held clears it.

Duplicate **indices** are prevented in ordinary interactions and rejected by the normal backend. Duplicate **display text** is not generally forbidden by the Cloze engine: two different bank indices could show the same word. This approved bank avoids the problem; all its bank strings and required tokens are distinct within each passage. A future publication validator should keep that content constraint.

Normal snapshotQuestion uses a fresh cryptographic Fisher–Yates bank permutation for each question, then maps each source answer index to its new position. Segments are not shuffled. The bank and key are stored together at attempt creation; get/resume does not reshuffle. This is independent per-question bank randomization, not Matching's independent left/right permutations.

Cloze snapshots preserve segments, bank and explanation; editorial metadata is omitted. Normal active serialization returns only segments/bank, plus the learner's own submittedAnswer. Completion adds saved correctAnswer, isCorrect, explanation and the result's correctAnswers map. The review therefore uses the same saved bank order, not today's source bank.

**PASS:** 4,000 actual snapshot transformations recovered the intended answer words and preserved segments. Source inspection confirms snapshot values are copied into the attempt-question records inside the transaction. A real database mutation-after-start and transactional rollback test was **NOT TESTED** in this audit.

## 4. API and frontend route security inventory

All paths below are mounted on the existing backend; the route execution evidence uses the isolated harness.

| Surface | Before-submit exposure / authorization | Status and evidence |
|---|---|---|
| POST /api/levels/:id/attempts | Requires authenticated user and unlocked level. Uses only published, reviewed, coded rows in normal mode; resumes only this user's ACTIVE attempt. Active response hides key/review/explanation/metadata. | PASS — isolated route execution; quota and resume checked. |
| GET /api/levels/attempts/:attemptId | Query includes both attempt ID and authenticated user ID. Active response contains only public payload plus own saved choices. Completed owner may view the saved key. | PASS — active privacy, own completed review and foreign-owner 404 reproduced. |
| PUT /api/levels/attempts/:attemptId/answers | Strict { questionId, answer } body. Owner check, ACTIVE check, membership and complete unique-index validation. Returns { questionId, saved: true }, no correctness oracle. | PASS — malformed/duplicate/incomplete inputs and injected correctAnswer rejected; foreign ID 400, foreign owner 404, completed attempt 409. |
| POST /api/levels/attempts/:attemptId/submit | Owner check. Requires ten saved complete question answers, then completes the attempt before exposing results/keys. | PASS — premature submit 400; normal completed review allowed. Real SQL atomicity NOT TESTED. |
| GET /api/levels/attempts/completed/:tenseId | Filters userId and COMPLETED; selects attempt ID, level ID, completion date and score, not question keys. | PASS — source inspection; this history endpoint was not separately executed. |
| GET /api/levels/:id/questions | requireAuth + teachingOnly + level-unlock check. Repository filters only levelId; payload projection is restricted only for MATCHING, not CLOZE. | FAIL / CRITICAL when teaching gate enabled — SEC-01 reproduced. |
| POST /api/levels/:id/submit | Same teaching gate/unlock check. Requires each question ID once, but accepts [] as a Cloze answer via legacy schema; returns all keys and can update ordinary level progress. | FAIL / CRITICAL when enabled — SEC-02 reproduced. |
| GET /api/levels, /first, /api/tenses, /api/tenses/:tenseId/levels, /journey | Authentication and progress/metadata listings; these services do not serialize question payloads or keys. | PASS — source inspection for Cloze answer exposure; no live listing tests. |
| /api/bosses/:id and /api/boss-attempts/:attemptId | Separate Boss tables/ownership. Current and next Cloze questions whitelist segments/bank. Correct key/explanation is returned only as feedback after answering that Boss question. | PASS — source inspection of pre-answer projection/ownership; Boss runtime regression NOT TESTED. Not a pre-answer Level 4 normal-attempt leak. |
| /play/:levelId | Protected frontend route using start/get/save/submit attempt APIs. Correct answers are not supplied by the approved JSON in the application bundle. | PASS — source inspection and actual page with mocked sanitized responses. Server auth remains authoritative. |
| /play/:levelId?completed=… and /play/:levelId/review/:attemptId | Frontend checks completed status and level ID; backend checks ownership. Changing a URL cannot turn an ACTIVE/foreign attempt into readable review. | PASS — source checks plus backend owner/state tests; completed review page rendered in Chrome. |
| Legacy frontend functions fetchLevelQuestions / submitLevel | Still callable API helpers even though normal PlayLevelPage does not use them. Hiding their UI does not prevent a learner making HTTP requests. | FAIL security boundary if the legacy routes remain enabled for students. |

### SEC-01: reproduced legacy GET leak

Preconditions: NODE_ENV is not production; ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK equals the string true; a valid ordinary STUDENT cookie; Level 3 already passed so Level 4 is unlocked.

Reproduction in the harness:

1. Provide synthetic 40 reviewed/published Cloze records and ten unpublished teaching records for the fixture Level 4.
2. Before submitting any answer, GET /api/levels/qa-level4/questions.
3. Observe HTTP 200 and all 50 questions, including the ten unpublished fixtures.
4. Inspect PS-L4-M08. Top-level correctAnswer is absent, but payload.explanation contains “Ô 1: does”, “Ô 2: stops”, “Ô 3: wait”. payload.metadata includes the answer-bearing blankRationales.
5. Look those answer strings up in the returned bank. The reconstructed source mapping is [1,5,2], equal to the approved answer.

The exact query is { where: { levelId }, orderBy: { order: 'asc' } }; there is no published/reviewedAt predicate. [The response excerpt](level4-technical-readiness-artifacts/legacy-response-excerpt.json) contains only synthetic fixture content, no cookie or token.

No authentication bypass is necessary. The service checks progress but not an admin role. A legitimate learner who has reached Level 4 satisfies the access check.

Boundary tests: no cookie or invalid token → 401; locked learner → 403; teaching flag false → 410; NODE_ENV=production even with flag true → 410. **The exploit is confirmed only in the enabled teaching configuration.** No deployed configuration was tested.

### SEC-02: reproduced legacy POST key retrieval during an active attempt

Preconditions are the same. Merely whitelisting the GET payload still leaves this problem:

1. Start a normal reviewed Level 4 attempt. Its status is ACTIVE, with keys hidden.
2. Obtain the level's source question IDs through the legacy question listing.
3. POST /api/levels/qa-level4/submit with one entry per source question and answer: [] for each.
4. Legacy validation accepts those number arrays, then compares them with the keys and scores zero.
5. Response is HTTP 200 with correctAnswers for all 50 fixture questions and coinAwarded=0.
6. The separate normal attempt remains ACTIVE. The learner can recover words from source bank indices, map them into the normal attempt's shuffled bank, and submit those indices.

The legacy POST is technically a submission to a **different** grading flow; it does not finish or freeze the normal attempt. That distinction makes the returned keys a pre-submit oracle for normal gameplay, rather than ordinary review of the same completed attempt.

Source also shows that legacy submission writes LevelProgress. A subsequent correct legacy submission can affect progression and may set bestScore=100, invoking the normal reward service's legacy-perfect safeguard later. No such action was performed against any database. Disabling rewards alone does not secure keys or isolate progress.

### Unpublished content and teaching fallback

Normal start without a ready reviewed bank returns 409 when fallback is disabled. With nonproduction fallback explicitly enabled, the engine instead loads exactly ten order<=10 teaching rows, returns sanitized active payloads and awards zero teaching Coin. This path intentionally bypasses publication flags and does not apply the reviewed 2/4/4 difficulty quota.

**PASS for the existing opt-in contract; not permission to expose reviewed answers.** The harness reproduced 409 with the flag off and a sanitized ten-question teaching attempt with the flag on. The dedicated legacy GET is worse: it returns all rows and their private payload, not just this sanitized teaching attempt.

A current deployment with the flag off has no demonstrated leak through these two legacy routes. Conversely, flipping it on later reopens both confirmed paths. Publication readiness needs an enforced student-safe boundary, not an assumption that nobody will call unused frontend functions.

### Existing tests inspected

- [requireAuth.test.ts](../../fullstack-todo-app-jwt-authentication/src/tests/requireAuth.test.ts): missing/invalid JWT and valid STUDENT cases.
- [levelIntegration.test.ts](../../fullstack-todo-app-jwt-authentication/src/tests/levelIntegration.test.ts), getLevelQuestions test: asserts absence of the top-level correctAnswer on an MCQ fixture. It does not test answer-bearing Cloze payload fields.
- [levelAttemptIntegration.test.ts](../../fullstack-todo-app-jwt-authentication/src/tests/levelAttemptIntegration.test.ts): ownership, incomplete submission, active privacy, saved snapshots and completed review, including a Cloze fixture among five types.
- [levelAttemptSampling.test.ts](../../fullstack-todo-app-jwt-authentication/src/tests/levelAttemptSampling.test.ts): tier quotas and Cloze bank remapping.
- [level3AttemptIntegration.test.ts](../../fullstack-todo-app-jwt-authentication/src/tests/level3AttemptIntegration.test.ts), teaching-route assertions near line 141: protects Matching left/right only. This does not establish Cloze privacy.
- [coinRewardService.test.ts](../../fullstack-todo-app-jwt-authentication/src/tests/coinRewardService.test.ts) and [coinEconomyIntegration.test.ts](../../fullstack-todo-app-jwt-authentication/src/tests/coinEconomyIntegration.test.ts): relevant reward coverage exists; no claim that these suites ran during this audit.

These files were read, not executed. The database-writing suites were deliberately not run. The dedicated audit harness provides the executed route evidence.

## 5. Interaction audit

| Learner action | Status | Confirmed behavior |
|---|---|---|
| Fill each blank | PASS | Both token→blank and blank→token work in actual Chrome. Single-word and multiword tokens use the same index contract. |
| Replace an earlier token | PASS before completion | Selecting an unused token then the filled blank replaces it and releases the old token. |
| Clear an earlier token | PASS before completion | Tap a filled blank without holding a token; it returns to empty and the bank token becomes usable. There is no explicit visible clear button/instruction. |
| Use a token at most once | PASS | Used token is disabled in UI; repeated indices rejected by the normal backend. No ordinary-tap silent duplicate was reproduced. Adversarial same-frame input races were NOT TESTED. |
| Recognize used tokens | PASS visually | Disabled, dimmed and struck through; held-token border/background changes. Nonvisual feedback is deficient (A11Y-01). |
| Correct the final blank before confirmation | FAIL | Filling blank 4 immediately invokes onSelect; parent saves and locks all blanks. There is no “Chốt đáp án” button for normal Cloze. |
| Refresh an unfinished passage | FAIL | Actual page reload loses the one selected blank because no complete-answer save occurred and there is no Cloze draft storage. |
| Navigate away/back | FAIL | Levels navigation followed by return remounts the question and loses incomplete choices. |
| Submit incomplete work safely | PASS | UI does not commit partial arrays or offer Next yet. Normal backend rejects incomplete/null/duplicate arrays and an attempt without ten saved answers. |
| Review after final submission | PASS | Actual completed review route shows the numbered passage, saved bank, submitted/correct labels, verdict and Vietnamese explanation. |

### Confirmation and error details

The automatic behavior spans two files: ClozeQuestion.commitIfComplete invokes onSelect when all entries are non-null; PlayLevelPage.handleSelect sets phase=saving, then selected after the save. The renderer receives locked whenever phase is not answering. This is why editing works until the last fill and then stops.

The backend permits replacing a complete saved answer while the attempt is ACTIVE. Therefore premature immutability is a **frontend interaction decision**, not a required grading or snapshot constraint. No backend grading change is needed to introduce deliberate confirmation.

Save failure was simulated with the actual player: an error alert appears, phase returns to answering and filled choices remain. Recovery works only by clearing/refilling a blank to trigger another onSelect; there is no dedicated retry button. Pending-save phase disables the question without its own “Đang lưu…” status. Loading-attempt and load-error retry states worked in Chrome. Slow real network behavior was NOT TESTED.

### What is shared with Level 3, and what is not

Shared: PlayLevelPage, QuestionRenderer, AnswerReviewQuestion, review navigation, the common attempt service, progression and Coin services, responsive layout and button primitives.

Matching currently has an opt-in deliberate interaction object, a confirm button, explicit clear controls, used-option move feedback and local draft support. supportsMatchingDraft requires ACTIVE, nonfallback, level order **3**, MATCHING type and a 4×4 shape. Cloze is type CLOZE at order **4**, so it does not qualify. ClozeQuestion also does not consume matchingInteraction.

Do not enable Boss draftMode as a shortcut: that mode emits partial arrays and maintains a separate display shuffle, while the normal save endpoint requires complete distinct indices. Boss already has its own confirmation parent. The smallest safe design is a Cloze normal-attempt interaction path that preserves Boss behavior.

## 6. Partial-selection persistence

**FAIL for partial Cloze; PASS for complete saved answers.**

A partial array lives only inside ClozeQuestion.useState. The normal mode calls no parent handler until complete. The player therefore has neither an array to persist locally nor a valid partial request accepted by the server. Current Matching localStorage helpers deliberately exclude Cloze.

Chrome evidence distinguishes these cases:

- One chosen token → reload → blank empty: reproduced.
- One chosen token → Levels → return → blank empty: reproduced.
- Complete first passage saved → reload → saved array retained by the mock server and player advances to the next unanswered passage: reproduced with the real player. Backend owner-scoped start/get resume was separately tested with in-memory fixtures.

Recommended minimal fix: persist only learner choices, keyed by user + attempt + question, with a fingerprint of the saved segments/bank. Restore only for the same ACTIVE attempt and unchanged snapshot. Reject malformed/duplicate indices; clear stale data on successful confirmation, completion, logout/user switch and snapshot mismatch. Handle unavailable storage visibly. Do not store private keys or explanations, and do not reuse a source-bank key against a shuffled snapshot.

Full backend partial-answer persistence is not necessary to meet the local refresh/navigation requirement. If chosen later, it needs a separate schema/API compatibility design rather than weakening complete-answer validation.

## 7. Scoring, difficulty, progression and Coin

| Contract | Status | Evidence |
|---|---|---|
| One passage = one question | PASS | isLevelAnswerCorrect yields one boolean per saved question; submit counts questions. |
| Every blank required for credit | PASS | Exact JSON answer-array equality; one wrong token makes the passage incorrect. |
| No partial credit | PASS | Fixture with 31/32 correct blanks but one wrong HARD blank scored 9/10 passages = 90, not 96.875 or per-blank credit. |
| Ten passages / 32 blanks | PASS | Real normal start with approved-content fixture selected ten; 2×2 + 4×3 + 4×4 = 32. |
| 2 EASY / 4 MEDIUM / 4 HARD | PASS | LEVEL_QUOTAS[4] and executed normal start. Final question order is shuffled. |
| Unchanged bank | PASS | Forty codes, tiers and 128 blanks; draft hash equals the corrected approved hash. |
| Progression | PASS, source + isolated route check | Prior Level 3 passedAt required; locked learner start and legacy GET returned 403. Submission uses the stored level.passScore. |
| Level 4 reward | PASS, in-memory execution | conquestAmount(PRESENT_SIMPLE, LEVEL, 4)=30. First eligible perfect attempt +30; next perfect replay 0; 90-point attempt 0; teaching fallback 0. |
| Reward race/rollback behavior | NOT TESTED | Real code uses transaction, user row lock, unique claim/ledger keys; the fixture does not emulate PostgreSQL concurrency or rollback. |
| Scoring explanation before answering | FAIL | Player shows passScore and Câu N/10; neither player nor Cloze instructions state all-or-nothing passage credit or 32 total blanks. |

The source uses score=correctCount×10. Stars are 3 at score>=90, 2 at >=70, otherwise 1 at the stored passScore. Passing preserves/unlocks progression independently of perfect-only Coin. This audit's synthetic level uses passScore=70; **the real database's Level 4 passScore was not queried** and is not asserted here.

First-perfect rewards are protected by the existing CoinConquestClaim key, ledger rewardKey and transaction. Earlier historical bestScore=100 has the existing LEGACY_PERFECT safeguard. These contracts must not change during the Cloze UX/security work.

All-or-nothing marking is compatible with this curriculum but increases the consequence of a slip in a four-blank passage: one wrong HARD blank forfeits the same ten points as an entirely wrong passage. The 16 HARD blanks are half the attempt. Current interaction needs two selections per blank, at least 64 token/blank taps plus nine Next actions and one final submission, before corrections or scrolling. This is a workload estimate, not measured learner timing.

The long repeated Vietnamese prompt and four-blank passage put the word bank below the initial fold on the tested mobile H01 screen. Learners must move between passage and bank; immediate final locking and draft loss magnify that burden. Preserve 2/4/4 and the 40 approved records. Explain the rule at the player level, for example: “Mỗi đoạn là một câu, được 10 điểm khi tất cả ô đều đúng. Bài có 10 đoạn, tổng cộng 32 ô.”

## 8. Responsive UI and Chrome evidence

**Executed:** installed Chrome at the exact requested CSS viewports, actual layout/player and all 40 component views plus all 40 answer-review views at each size. Component/review sweeps use the real Card/Cloze/Review components; the representative H01 full-player screenshots include the actual authenticated shell. Transport is mocked throughout.

| Viewport | Horizontal overflow | Minimum empty-blank height | Minimum bank-token height | Other observation |
|---|---|---:|---:|---|
| Desktop 1440×900 | PASS — no card/button overflow in 40 passages | 40px — FAIL against chosen 44px UI target | 44px — PASS | Full H01 page fits 900px document height. |
| Tablet 768×1024 | PASS — no card/button overflow in 40 passages | 40px — FAIL against chosen 44px UI target | 44px — PASS | Full H01 page fits 1024px document height. |
| Mobile 390×844 | PASS — no card/button overflow in 40 passages | 48px — PASS | 44px — PASS | H01 document height 1075px; bank is below initial viewport, requiring vertical scrolling. |

The desktop/tablet heights result from the responsive text line height combined with padding; Cloze lacks the explicit min-h-11 present in the new Matching UI. Width is at least 96px for blank buttons. Multiword tokens such as never shouts and are often wrap as bank items without overflowing the tested card. Used-state and selected-state styles are visible, but state announcements remain deficient.

Screenshots:

- [Desktop full player](level4-technical-readiness-artifacts/desktop-full-page.png), [tablet full player](level4-technical-readiness-artifacts/tablet-full-page.png), [mobile full player](level4-technical-readiness-artifacts/mobile-full-page.png).
- [Desktop multiword tokens](level4-technical-readiness-artifacts/desktop-multiword-tokens.png), [tablet multiword tokens](level4-technical-readiness-artifacts/tablet-multiword-tokens.png), [mobile multiword tokens](level4-technical-readiness-artifacts/mobile-multiword-tokens.png).
- [Automatic lock after final selection](level4-technical-readiness-artifacts/desktop-auto-locked.png).
- [Mobile completed review](level4-technical-readiness-artifacts/mobile-completed-review.png).

Final browser run: no page exceptions, no external HTTP requests. All screenshots are actual Chrome captures. Review text and Vietnamese explanations rendered for all 40 items at each viewport.

**NOT TESTED:** physical touchscreen devices, assistive technology, external Inter font loading, browser zoom/large-text preferences, orientation changes, deployed API/browser end-to-end behavior, real session expiry and real network interruption. Geometry PASS does not make the interaction/security findings PASS.

## 9. Recommended minimal implementation, in priority order

### P0 — close both legacy answer paths

Choose an explicit student-safe policy for both legacy routes. The smallest strong boundary is to retire the old question/submit flow for learners (410), or restrict it to a separate authorized admin/test role with no learner access. Pin and verify the deployment configuration; keep normal production attempts as the sole learner flow.

If a teaching feature must remain, whitelist Cloze segments/bank, exclude unintended unpublished/reviewed-bank exposure, prevent retrieval of keys for an ACTIVE normal attempt, and isolate teaching submissions from normal progress. Merely sanitizing GET or disabling Coin is insufficient because SEC-02 remains.

Acceptance evidence must include STUDENT auth, locked/unlocked users, flag off/on, production/nonproduction, both GET and POST, direct HTTP requests, unpublished rows and an ACTIVE normal attempt. Do not rely only on frontend routing or tests that check top-level correctAnswer.

### P1 — deliberate normal Cloze confirmation and draft persistence

Keep all filled blanks editable until the learner explicitly confirms. Add a complete-only “Chốt đáp án” action, disable edits only while a save is pending or after success, and show a visible saving/error/retry state. Prevent duplicate requests and retain selected indices on failure.

Add Cloze-scoped local draft persistence with the snapshot/owner rules in section 6. Do not change normal backend grading or relax its complete-array validation. Preserve Boss draftMode and current Matching behavior.

Acceptance: final-blank correction, replacement/clear, no duplicate use, double input/confirmation, failed-save retry, refresh/navigation, logout/user switch, stale snapshot rejection and saved-order resume.

### P2 — scoring clarity, touch and accessible feedback

Explain ten all-or-nothing passage questions / 32 blanks before answering; keep existing difficulty/reward/score rules. Give blank buttons a consistent 44px minimum at all breakpoints. Expose selected/used/held state and chosen blank values accessibly, and tell learners how to clear a choice. Consider the mobile passage/bank scrolling burden without changing approved question wording.

Repeat Chrome at all three viewports, and perform tablet/mobile touch and keyboard/screen-reader acceptance. Preserve the currently working review, used-token styling and wrapping.

### Publication gate after implementation

- Confirm SEC-01/02 are no longer reachable by a STUDENT in any supported learner configuration.
- Pass final-blank editing, explicit confirmation and partial-draft persistence checks.
- Verify the learner-facing scoring rule and accessible touch targets.
- Run targeted real-database integration/concurrency tests only against a verified disposable database.
- Recheck source fingerprints after Terminal 1 finishes shared edits.
- Validate the unchanged approved bank and a concrete, separately approved publication plan. This audit creates no publisher and grants no publication permission.

## 10. Concurrent Level 3 work and preservation

The workspace already had edits to PlayLevelPage, QuestionRenderer, AnswerReviewQuestion, review navigation, authentication/draft lifecycle, shared layout and backend level services. The new Matching files and QA work were also present. None were edited, restored or formatted by this audit.

The main potential conflicts for a future implementation are:

- PlayLevelPage's phase handling, draft wiring and auth cleanup.
- QuestionRenderer's interaction props and stable keys.
- AnswerReviewQuestion and shared review navigation.
- levelService's legacy payload filter and levelRoutes' teaching gate.
- levelAttemptService's snapshots/validation.
- Shared touch-target/layout primitives and frontend tests.

Prefer a Cloze-specific interaction/storage addition with the smallest reviewed shared-file changes. Coordinate those integration points with Terminal 1 before implementation; do not overwrite or generalize its Matching changes during this audit.

At verification, hashes of **80 tested/imported application source files** still matched their test-time fingerprints. The approved draft hash matched exactly, and all four curriculum file hashes were recorded in [scope-verification.json](level4-technical-readiness-artifacts/scope-verification.json). This is evidence of no source drift between the recorded tests and verification, not a claim that another terminal never edited files earlier or later.

## 11. Reproduction and remaining validation limits

From the repository root, using already installed dependencies:

```powershell
node docs/qa/level4-technical-readiness-artifacts/audit-backend.cjs
node docs/qa/level4-technical-readiness-artifacts/audit-browser.cjs
```

Both harnesses write evidence only under the new QA artifact directory. The Chrome harness may require the same sandbox escalation used in this audit. It uses the existing Playwright installation under .local-backups/level3-uat-tools without modifying it. There is no npm install, app build, server restart or database connection.

Harness completion with exit code zero means the audit ran and assertions matched observations. It does **not** mean product readiness: deliberately reproduced defects are recorded as FAIL in the result JSON.

The browser transport fixture is not a substitute for live auth/API testing; the backend in-memory fixture is not a substitute for actual SQL semantics. Existing database-writing suites were not run, no disposable database was needed for these reproductions, and todo_app was not accessed. Current live configuration and real Level 4 database readiness remain NOT TESTED.

## 12. Final gate

**NO-GO for Level 4 technical readiness/publication. Publication is BLOCKED.**

The next phase can be a separately authorized implementation of the identified security and Cloze interaction fixes. The engine's schema, answer remapping, normal active privacy, passage grading, 2/4/4 quota and existing +30 first-perfect reward are compatible and should remain unchanged.

**AUDIT COMPLETE. NO GAMEPLAY FIXES IMPLEMENTED. LEVEL 4 NOT PUBLISHED. todo_app UNCHANGED BY THIS AUDIT.**

Stop after this audit. Do not publish, seed, migrate, commit, push, deploy, or begin Level 5.

