# Present Simple Level 3 — UX fixes and real Chrome regression

**Recommendation: GO for local Level 3 browser acceptance.** 43 PASS, 0 FAIL, 1 BLOCKED, 2 NOT TESTED (46 browser scenarios). Original seven issues, including partial-draft persistence, are repaired and exercised. External-resource and coverage limits below remain explicit.

Date: 2026-10-13 Asia/Bangkok; evidence folder timestamp uses UTC. No commit, push, deployment or publication performed.

## Investigation documented before editing

Read the original report and screenshots/traces in `test-results/level3-browser-uat/20261012200718116`. Before production edits, this report recorded the planned component, page, draft-storage, auth, review-navigation and favicon changes. Traced the actual Matching event handler into PlayLevelPage and the existing attempt API: per-question saving does not grade; final attempt submission owns grading and rewards. No schema change was needed.

The deliberate boundary is per-question **Chốt đáp án** → existing answer-save endpoint, followed by the existing Next/final Submit model. Confirmation makes that answer read-only as the existing flow did; selecting the fourth pair alone does not. Choosing an occupied option moves it rather than forcing a child to release it first; clear labels and an announcement explain which sentence needs a new answer.

## Root causes and before/after behavior

| Fix | Verified root cause / before | After | Evidence |
|---|---|---|---|
| 1 — Fourth selection | The fourth click called onSelect; PlayLevelPage saved and immediately entered selected/locked state. | Fourth click only makes 4/4 ready. All sentences remain editable. Chốt đáp án deliberately saves through the existing answer endpoint; Nộp bài still alone grades/rewards. Pending refs guard duplicate saves/submits; a double-click option guard avoids accidental reassignment. | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| 2 — Duplicate choices | Shared Matching allowed repeated indexes for historical teaching/Boss many-to-one answers. | Normal non-teaching four-pair Level 3 opts into unique assignments: choosing a used option moves it and clears its old sentence, announced in an aria-live status. Each pair has a clear button. Legacy/Boss contracts remain opt-out and compatible. | [06-duplicate-reassigned.png](../../test-results/level3-ux-regression/20261012203210191/06-duplicate-reassigned.png) |
| 3 — Partial draft loss | Unfinished picks were only useState; the server accepts completed answers, not partial arrays. | Browser localStorage stores only learner choices and an exact public snapshot binding. Validate after authenticated server start/resume. Bound to user, attempt, level, snapshot question, type and both column orders. Server answers always win. Clear on confirmation, completion, logout, account switch, invalidation/replacement; malformed/expired bindings rejected. An older review does not erase a newer active draft. | [draft-binding.json](../../test-results/level3-ux-regression/20261012203210191/draft-binding.json) |
| 4 — Responsive help | Directions said left/right despite a single-column mobile layout. | Layout-neutral Vietnamese instructions; active sentence repeated beside the option list; used options identify their current sentence. | [08-mobile-ready.png](../../test-results/level3-ux-regression/20261012203210191/08-mobile-ready.png) |
| 5 — Scoring explanation | Interaction instructions omitted the four-pair all-or-nothing contract. | Before input: “Mỗi bộ có 4 cặp. Em cần ghép đúng cả 4 cặp để được tính đúng 1 câu.” No partial credit added. | [01-scoring-and-instructions.png](../../test-results/level3-ux-regression/20261012203210191/01-scoring-and-instructions.png) |
| 6 — Touch targets | Play navigation was 16px high; review links 20px and question pager 40px. | Relevant navigation, pager, pair, clear, confirmation and next controls have ≥44px minimum targets. Enter/Space keyboard actions, focus rings, mouse clicks and actual touch taps exercised. | [review-mobile.png](../../test-results/level3-ux-regression/20261012203210191/review-mobile.png) |
| 7 — Favicon | No favicon was declared in the HTML. | SVG favicon extracted from the existing crest, configured in index.html; successful real browser request. No branding redesign. | [fixes-diagnostics.json](../../test-results/level3-ux-regression/20261012203210191/fixes-diagnostics.json) |

## Changed files and boundaries

| Path | Reason |
|---|---|
| frontend/src/components/quiz/type/MatchingQuestion.jsx | Editable complete state; deliberate confirmation; clear/move behavior; keyboard/touch labels, progress and feedback; legacy mode preserved. |
| frontend/src/components/quiz/QuestionRenderer.jsx | Forward opt-in Matching interaction props without changing other renderers. |
| frontend/src/pages/PlayLevelPage.jsx | Validated draft restore/save/cleanup; scoped Level 3 opt-in; guarded per-question save, next and final submit; touch navigation. |
| frontend/src/services/matchingDrafts.js | Small versioned local draft store with owner/snapshot/shape/TTL validation and stale cleanup. |
| frontend/src/hooks/useAuth.jsx | Bind drafts to verified user; clear on logout/account switch; invalidate stale tabs on storage owner changes. |
| frontend/src/services/authService.js | Signal confirmed 401 separately from transient session-check failure so network outages do not erase drafts. |
| frontend/src/pages/LevelAttemptReviewPage.jsx | 44px navigation; clear completed attempt drafts without deleting a different active attempt’s draft. |
| frontend/index.html; frontend/public/favicon.svg | Configure existing crest as favicon. |
| frontend/package.json | Register draft/auth tests and Chrome component command; no new dependency/lockfile change. |
| frontend/src/services/matchingDrafts.test.js; frontend/src/services/authDraftLifecycle.test.js | Persistence, malformed/foreign/stale data, ownership, authoritative completed answers and transient-auth regression tests. |
| frontend/scripts/test-matching-interaction.cjs | 14 actual Chrome React component interaction checks; no API/DB fixture writes. |
| scripts/qa/level3-ux-environment.cjs | Fresh guarded backup/restore, isolated launch, read-only source/bank/protected clone audits. |
| scripts/qa/level3-ux-browser.cjs | Actual application UI phases and captured browser evidence. |
| scripts/qa/sanitize-level3-ux-traces.py; scripts/qa/report-level3-ux-regression.cjs | Redact private trace material, scan artifacts and assemble this report. |
| docs/qa/present-simple-level3-ux-fix-report.md; test-results/level3-ux-regression/20261012203210191/ | Investigation, final report and new evidence. |

Only the files listed above were changed for this task. Earlier/unrelated working-tree changes were retained, including existing backend/curriculum changes. No backend grader, sampler, Coin rule, migration or approved question content was edited. Level 4 was neither implemented nor played by this task.

## Draft safety and lifecycle

Draft namespace: `vibe.matching-draft.v1:<user>:<attempt>:<snapshot-question>`. Values contain version, user/attempt/level/question IDs, public type/ordered-column binding, learner index picks and timestamp. No keys, correct answers, explanations, credentials or tokens are stored. Drafts are restored only after an authenticated active attempt response matches their exact shape and ordering; confirmed server answers and completed attempts override local choices. Default lifetime is 24 hours.

Auth ownership is synchronized after verified login/session recovery. Explicit logout and confirmed unauthorized sessions clear drafts. Other tabs lose stale learner screens when ownership changes. Transient `/auth/me` network failure hides learner content without erasing it; only successful revalidation restores the draft. Confirmed answers remove their draft; final submission removes the attempt drafts. Another active attempt replaces older drafts for the same level. Opening an older completed review preserves the current attempt’s draft.

Local persistence is browser-specific, not cross-device synchronization. If browser storage is denied/full, a visible warning tells the learner not to close the page before confirming. No server schema/migration was introduced.

## Automated tests, integration and builds

| Check | Result | Evidence |
|---|---|---|
| Backend Jest on isolated todo_app_coin_test_20261011044851 | 28 suites, 336 tests passed | [verification-results.json](../../test-results/level3-ux-regression/20261012203210191/verification-results.json) |
| Frontend node tests | 17 passed, 0 failed | [frontend-test.log](../../test-results/level3-ux-regression/20261012203210191/frontend-test.log) |
| Actual Chrome React component interaction harness | 14 checks passed | [frontend-run-test-matching.log](../../test-results/level3-ux-regression/20261012203210191/frontend-run-test-matching.log) |
| Existing Chrome component/review fixture | 40 shuffled reviews at 360px and 1000px, correction/resume and legacy Boss duplicates passed | [verification-results.json](../../test-results/level3-ux-regression/20261012203210191/verification-results.json) |
| Frontend production build | PASS, 96 modules | [frontend-run-build.log](../../test-results/level3-ux-regression/20261012203210191/frontend-run-build.log) |
| Backend TypeScript build; Prisma validate | PASS; valid schema, no database mutation | [verification-results.json](../../test-results/level3-ux-regression/20261012203210191/verification-results.json) |
| git diff --check | PASS; existing LF/CRLF warnings only | Final command verification |

The backend suite covers Level 1/2, Level 3 grading/quota, Boss and Coin V1 including first-perfect/repeat behavior. Database-writing fixtures ran only on the guarded disposable integration database. They did not touch the browser clone or todo_app. Component tests cover fourth-choice editability, final/earlier correction, clear/move, rapid input, duplicate confirmation, incomplete blocking, remount persistence, shuffled binding, locked historical data, answer privacy and correct review; node tests cover user/attempt separation, malformed/expired drafts, server precedence, logout and transient session errors.

Initial sandbox esbuild file-access failures were rerun successfully with the required filesystem permission; those were environmental failures, not hidden failing tests. The final frontend tests/build were rerun after the last production change. A pre-existing unresolved background-noise SVG URL produces a Vite build warning; it is unrelated to this scope and did not fail the build.

## Real application browser execution

Browser: installed Google Chrome 154.0.8037.98, Playwright Core, headless Chromium engine with real mouse/keyboard/touch events. Viewports 1440×900, 768×1024, 390×844. Original requested :5173 journey URL was opened unauthenticated as a smoke test; full gameplay used **http://localhost:4173/tenses/cmt78ayze00018jkjsjm3u4j9/levels**, isolated backend :4100 and database **todo_app_coin_test_20261012203210191**. Original :5173/:4000 processes were left untouched.

A new disposable account registered and played Levels 1 and 2 normally to unlock Level 3. A second clearly identified QA account checked account isolation and ownership denial. No user credentials/progress were reset or bypassed. 7 Level 3 attempts exercised 70 sets and 39/40 distinct authored questions; all completed sets were reviewed against the approved offline oracle. Correct keys were never taken from an active API leak.

**One-wrong-pair distinction:** In a four-option bijection, exactly one wrong pair is mathematically impossible: a wrong choice displaces another pair. Normal UI tests use swapped/rotated mappings and incomplete blocking. The specifically requested one-wrong server check deliberately altered one outgoing answer index with Playwright routing after real UI confirmation. That malformed duplicate mapping was graded all-or-nothing by the real server and recorded as fault injection, not ordinary UI behavior. All other gameplay saves/submits used ordinary UI actions.

| ID | Scenario / observed behavior | Result | Evidence |
|---|---|---|
| A01 | Requested running URL opens in Chrome and unauthenticated access redirects to login. | PASS | [01-original-url-login.png](../../test-results/level3-ux-regression/20261012203210191/01-original-url-login.png) |
| A02 | Disposable QA user registered through the normal UI on the isolated backend. | PASS | [auth-checks.json](../../test-results/level3-ux-regression/20261012203210191/auth-checks.json) |
| A03 | Present Simple journey loads; Level 3 card is locked for a newly registered learner. | PASS | [02-new-user-locked-journey.png](../../test-results/level3-ux-regression/20261012203210191/02-new-user-locked-journey.png) |
| U1 | Level 1 completed 10/10 through normal UI, +10 Coin; Level 2 unlocked. | PASS | [unlock-level1-result.png](../../test-results/level3-ux-regression/20261012203210191/unlock-level1-result.png) |
| U2 | Level 2 completed 10/10 through normal UI, +15 Coin; Level 3 unlocked. | PASS | [unlock-level2-result.png](../../test-results/level3-ux-regression/20261012203210191/unlock-level2-result.png) |
| F05 | Scoring rule and layout-neutral help appear before any answer. | PASS | [01-scoring-and-instructions.png](../../test-results/level3-ux-regression/20261012203210191/01-scoring-and-instructions.png) |
| F03a | One unfinished pair survives refresh on the same server-validated snapshot. | PASS | [03-one-draft-after-refresh.png](../../test-results/level3-ux-regression/20261012203210191/03-one-draft-after-refresh.png) |
| F03b | Three pairs survive refresh; incomplete confirmation stays disabled. | PASS | [04-three-restored.png](../../test-results/level3-ux-regression/20261012203210191/04-three-restored.png) |
| F03c | Leaving for Levels and returning restores the same three-pair draft and attempt. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| F01a | Four choices are ready and editable; no save or submit request occurs. | PASS | [05-four-pairs-editable.png](../../test-results/level3-ux-regression/20261012203210191/05-four-pairs-editable.png) |
| F02 | Using an occupied option moves it, clears its old sentence and announces the move. | PASS | [06-duplicate-reassigned.png](../../test-results/level3-ux-regression/20261012203210191/06-duplicate-reassigned.png) |
| F01b | Final and first pairs can be changed after completion; clear/reassign and Enter/Space controls work. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| F03d | Complete unconfirmed draft also restores; storage contains only learner picks and public snapshot binding. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| F01c | Deliberate double-click confirmation sends one save, clears draft, locks only after confirmation; no grading yet. | PASS | [07-intentionally-confirmed.png](../../test-results/level3-ux-regression/20261012203210191/07-intentionally-confirmed.png) |
| F06-mobile | Real touch taps select a full set at 390×844; active sentence repeated near options; matching/clear/confirm targets ≥44px. | PASS | [08-mobile-ready.png](../../test-results/level3-ux-regression/20261012203210191/08-mobile-ready.png) |
| T-offline | Failed network save preserves editable choices and re-enables the explicit confirmation button. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| F06-tablet | Real tablet touch choices save; no horizontal overflow. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| G-correct | All four correct pairs count as one correct question. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| G-one-wrong | Browser request fault injection: exactly one wrong saved index yields zero for the set. This is not a normal UI permutation; normal duplicate selection is prevented. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| G-wrong | Normal UI swapped and entirely incorrect bijections both receive zero. 7/10 gives +0 Coin. | PASS | [11-seven-correct-result.png](../../test-results/level3-ux-regression/20261012203210191/11-seven-correct-result.png) |
| H-review | All ten completed reviews show four correct shuffled pairings, submitted choices, and Vietnamese explanations; completion survives refresh. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| H-desktop | Completed review fits 1440×900 with enlarged navigation targets. | PASS | [review-desktop.png](../../test-results/level3-ux-regression/20261012203210191/review-desktop.png) |
| H-tablet | Completed review fits 768×1024 with enlarged navigation targets. | PASS | [review-tablet.png](../../test-results/level3-ux-regression/20261012203210191/review-tablet.png) |
| H-mobile | Completed review fits 390×844 with enlarged navigation targets. | PASS | [review-mobile.png](../../test-results/level3-ux-regression/20261012203210191/review-mobile.png) |
| F07 | Browser requests the configured SVG favicon successfully; no favicon 404. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json) |
| I-8 | 8/10; +0 Coin via actual UI. | PASS | [I-8-result.png](../../test-results/level3-ux-regression/20261012203210191/I-8-result.png) |
| I-9 | 9/10; +0 Coin via actual UI. | PASS | [I-9-result.png](../../test-results/level3-ux-regression/20261012203210191/I-9-result.png) |
| I-perfect-first | 10/10; +20 Coin via actual UI. | PASS | [I-perfect-first-result.png](../../test-results/level3-ux-regression/20261012203210191/I-perfect-first-result.png) |
| I-perfect-repeat | 10/10; +0 Coin via actual UI. | PASS | [I-perfect-repeat-result.png](../../test-results/level3-ux-regression/20261012203210191/I-perfect-repeat-result.png) |
| T-rapid | Double-clicking a right option makes one assignment; no accidental move to the automatically selected next sentence. | PASS | [rapid-one-assignment.png](../../test-results/level3-ux-regression/20261012203210191/rapid-one-assignment.png) |
| P-stale-shuffle | Browser storage fault injection: a draft bound to different right-option order is discarded after validating the unchanged server snapshot. | PASS | [privacy-checks.json](../../test-results/level3-ux-regression/20261012203210191/privacy-checks.json) |
| P-logout | Logout in another tab clears persisted drafts and removes the stale learner screen in this tab. | PASS | [logout-clears-draft.png](../../test-results/level3-ux-regression/20261012203210191/logout-clears-draft.png) |
| P-account | A second disposable account has no prior learner draft and cannot open locked Level 3. | PASS | [other-account-locked.png](../../test-results/level3-ux-regression/20261012203210191/other-account-locked.png) |
| P-ownership | Second account cannot read the first account’s completed attempt/review. | PASS | [other-account-review-denied.png](../../test-results/level3-ux-regression/20261012203210191/other-account-review-denied.png) |
| P-relogin | Returning to the original account resumes its attempt but does not resurrect the discarded logout draft. | PASS | [privacy-checks.json](../../test-results/level3-ux-regression/20261012203210191/privacy-checks.json) |
| P-old-review | Opening an older completed review preserves the current active attempt’s draft. | PASS | [privacy-checks.json](../../test-results/level3-ux-regression/20261012203210191/privacy-checks.json) |
| P-completed | Completed attempt has no draft/edit controls, accurate review and +0 repeated Coin. | PASS | [privacy-checks.json](../../test-results/level3-ux-regression/20261012203210191/privacy-checks.json) |
| I-progression | Level 4 remains unlocked by the prior Level 3 pass; Level 5/Boss stay locked and were not started. | PASS | [journey-final.png](../../test-results/level3-ux-regression/20261012203210191/journey-final.png) |
| P-auth-outage | An interrupted auth check on refresh hides learner data but retains the draft; after actual session revalidation it restores on the same attempt. | PASS | [auth-network-recovered-draft.png](../../test-results/level3-ux-regression/20261012203210191/auth-network-recovered-draft.png) |
| P-durability-complete | Recovered draft confirms and grades correctly; completed review accurate and repeat Coin remains zero. | PASS | [durability-checks.json](../../test-results/level3-ux-regression/20261012203210191/durability-checks.json) |
| R-sampling | All observed attempts have 3/5/2, independent column permutations and no question from either preceding attempt; review mapping assertions passed. | PASS | [sampling-summary.json](../../test-results/level3-ux-regression/20261012203210191/sampling-summary.json) |
| R-answer-privacy | Each browser-started active attempt was checked: question payload has left/right only, with no correctAnswer, review, explanation or answer-bearing metadata. The approved disk bank was the independent oracle. | PASS | [fixes-checks.json](../../test-results/level3-ux-regression/20261012203210191/fixes-checks.json), [sampling-summary.json](../../test-results/level3-ux-regression/20261012203210191/sampling-summary.json) |
| R-console | No React/page exceptions, unexpected backend 5xx or favicon 404. Deliberate offline/unauthorized cases logged. | PASS | [diagnostics-summary.json](../../test-results/level3-ux-regression/20261012203210191/diagnostics-summary.json) |
| R-external | External Google font/sign-in scripts are denied by the execution environment. Password login works; Google OAuth is not an acceptance claim. | BLOCKED | [diagnostics-summary.json](../../test-results/level3-ux-regression/20261012203210191/diagnostics-summary.json) |
| R-expiry | Natural eight-hour JWT expiration was not waited out. Real multi-tab logout and unauthorized recovery were tested; TTL/corrupt drafts have unit coverage. | NOT TESTED | [privacy-checks.json](../../test-results/level3-ux-regression/20261012203210191/privacy-checks.json) |
| R-bank-coverage | Authored sets not sampled in this real-browser run: PS-L3-E11. The separate component fixture checks all 40 reviews, not 40/40 application sampling. | NOT TESTED | [sampling-summary.json](../../test-results/level3-ux-regression/20261012203210191/sampling-summary.json) |

## Responsive, console and network observations

Desktop and tablet maintain two columns; mobile stacks them, with layout-neutral copy and the active sentence repeated near the choices. Each clear/confirm action has its own comfortable target. Actual mobile/tablet touch assignments graded correctly. Completed review wraps at all three viewports with no observed clipping/overlap/horizontal overflow. The approved long prompts and full-sentence reviews still require substantial vertical scrolling; no curriculum rewrite was made.

Observed page exceptions: **0**; backend 5xx: **0**; favicon failures: **0**. Expected offline errors and HTTP 401/403/404 during deliberate authentication/ownership checks are captured. Google font/GSI requests are denied by the execution environment, so fallback fonts were used and Google OAuth remains outside the PASS claims. [diagnostics-summary.json](../../test-results/level3-ux-regression/20261012203210191/diagnostics-summary.json).

A nonblocking existing clarity issue was exposed by the second-account direct-URL test: the locked-level fallback shows English “Level not unlocked.” instead of child-friendly Vietnamese. This was recorded, not silently expanded into a global error-message rewrite. The privacy harness originally expected translated text; it was corrected to assert the real denial and rerun successfully. The retained interruption screenshot is harness evidence, not a failed permission boundary.

## Database, bank and reward protection

Source identity: localhost:5432/todo_app, schema public, server ::1/128. Fresh pg_dump: C:/Users/AD/Documents/vibe-coding-lab/.local-backups/todo_app_pre_ux_regression_20261012203210191.dump. Backup SHA-256: 4f3330574e229797230efed4b4c93e74ad632e56f9da1fefc6fab5a240504483. Full restore to the disposable clone succeeded, and all **16 public-table counts/content hashes matched** before tests. No seed, migration, reset or db push ran against todo_app.

After testing, todo_app matches its pre-test hashes for all 16 public tables. Excluding only the two new QA accounts and their related rows, every original cloned record also matches. Published Level 3 remains exactly **40 MATCHING sets, 12 EASY / 20 MEDIUM / 8 HARD**, with all payloads and correct mappings equal to the approved JSON. [database-postflight.json](../../test-results/level3-ux-regression/20261012203210191/database-postflight.json), [clone-protected-integrity.json](../../test-results/level3-ux-regression/20261012203210191/clone-protected-integrity.json), [published-bank-integrity.json](../../test-results/level3-ux-regression/20261012203210191/published-bank-integrity.json).

Primary QA balance started at 0, became 25 after normal L1/L2 play and ended at **45**. Exactly three total claims/transactions: L1 +10, L2 +15, L3 +20. Browser runs at 7/10, 8/10 and 9/10 gave +0; first L3 10/10 +20; subsequent perfects +0. Completed attempt count: 9; active: 0. No duplicate Level 3 claim after double-confirm/double-submit, refresh or replays. [qa-final.json](../../test-results/level3-ux-regression/20261012203210191/qa-final.json).

## Artifacts and remaining limits

Evidence: C:/Users/AD/Documents/vibe-coding-lab/test-results/level3-ux-regression/20261012203210191. Screenshots, real browser response snapshots, phase checks/diagnostics, storage binding, frontend logs and sanitized Playwright traces are included. Authentication input was not traced; cookie/authorization headers, passwords and JWTs were redacted/scanned. Trace frames retain one original frame per second alongside action/DOM/network events. Private credentials and pg_dump remain in ignored local storage. Raw traces were removed on 2026-10-17 after verification against retained sanitized traces; see the [cleanup report](present-simple-level3-5-cleanup-report.md). [trace-sanitization.json](../../test-results/level3-ux-regression/20261012203210191/trace-sanitization.json), [artifact-privacy-scan.json](../../test-results/level3-ux-regression/20261012203210191/artifact-privacy-scan.json).

Remaining limits: external OAuth/font resources blocked; natural multi-hour expiry not executed; physical iOS/Android devices not tested (Chrome viewport/touch emulation was); browser-local drafts do not sync between devices and depend on available local storage. The old partial-selection loss is **fixed for the tested normal refresh/navigation flow**, including recovery after a transient session-check outage. No new grading or reward risk was observed.

Temporary isolated :4100/:4173 servers were stopped after testing. The original :4000/:5173 servers remain available. The disposable clone and private backup are retained locally for reproduction.

**GO:** the verified Level 3 interaction blockers are repaired and regression evidence supports local browser acceptance. This is not approval to publish, deploy or start Level 4. No question publication, historical-data changes, commit or push was performed. **todo_app UNCHANGED.**
