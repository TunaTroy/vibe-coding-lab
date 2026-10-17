# Present Simple Level 3 — real Chrome browser UAT

**Verdict: NO-GO for child-facing Level 3 browser acceptance. Testing completed; no gameplay fixes applied.**

Date: 2026-10-13 (Asia/Bangkok); evidence timestamps use UTC 2026-10-12. Matrix: **39 PASS, 6 FAIL, 1 BLOCKED, 4 NOT TESTED, 3 KNOWN LIMITATION** (53 scenarios). The three known-limitation rows reproduce one existing defect; no grading failure was observed.

## Environment and execution

- Requested URL opened in Google Chrome: http://localhost:5173/tenses/cmt78ayze00018jkjsjm3u4j9/levels. It redirected the fresh unauthenticated browser to login.
- Full interactive UAT URL: http://localhost:4173/tenses/cmt78ayze00018jkjsjm3u4j9/levels, backed by http://localhost:4100. Same current checkout and real Express/Prisma application; no response mocks. Original :5173/:4000 servers were left untouched.
- Browser: installed **Google Chrome 154.0.8037.98**, driven headlessly by Playwright Core. Real DOM clicks, form input, navigation, reload, and browser network events; not an offline component fixture. Viewports: 1440×900, 768×1024, 390×844; desktop Chrome emulation, not physical devices.
- One clearly named disposable local QA account was registered using the UI and logged in with its own generated password. Levels 1 and 2 were played normally to unlock Level 3. No credentials were reset and no progression was seeded.
- Correct-answer oracle: the approved curriculum JSON on disk, mapped to the visible shuffled text. Active API responses were inspected for leakage; no leaked answers were used. Result/review assertions compare the actual browser-triggered server response with that independent oracle.
- Seven completed Level 3 attempts, **70 sets / 280 pair submissions**, covering **39/40 authored sets**. PS-L3-E05 was not sampled. H07 appeared with the corrected sisters wording. Every one of the 70 completed sets was opened in review and checked; no 40/40 browser-coverage claim.
- No React page exceptions, unexpected backend 5xx, incorrect scoring, unexpected Coin awards or saved-index remapping defects observed. Randomization evidence is finite observational coverage, not proof of every possible permutation.
- Test harness issues (initial cookie restoration, response waiting, asynchronous review navigation, intentional username ellipsis) were resolved and relevant scenarios re-executed. The retained matching harness interruption is a synchronization issue, not an app review defect; the final review/responsive logs are authoritative.

## Database safety

Source identity verified: localhost:5432/todo_app, schema public, server address ::1/128. A fresh custom-format pg_dump was restored successfully to **todo_app_coin_test_20261012200718116**. All **16 public-table counts and content hashes matched** before browser testing. No migration/seed/reset/db push was run.

Backup: C:/Users/AD/Documents/vibe-coding-lab/.local-backups/todo_app_pre_browser_uat_20261012200718116.dump (contains private source data; retained in ignored local storage, not included in shareable browser artifacts). SHA-256: cb578678d6f1e9372a33df19c61928de4272d9b4e7bd32e46d352c8a4b48ca9a.

Pre-test dedicated QA state: no user initially; after registration, balance 0, no attempts, claims or progress. Normal L1/L2 play earned 10+15 on the **isolated clone**. Final QA state: balance **45**, nine completed attempts (L1, L2 and seven L3), three claims and three transactions. Level 3 has exactly one +20 transaction/claim. [qa-registered.json](../../test-results/level3-browser-uat/20261012200718116/qa-registered.json), [qa-pre-level3.json](../../test-results/level3-browser-uat/20261012200718116/qa-pre-level3.json), [qa-final.json](../../test-results/level3-browser-uat/20261012200718116/qa-final.json).

After testing, **todo_app is unchanged across all 16 public tables**. On the clone, excluding only the dedicated QA user and that user's related rows reproduces every original table count/hash exactly. Existing users, balances, histories, question banks, snapshots and Boss records are intact. [database-preflight.json](../../test-results/level3-browser-uat/20261012200718116/database-preflight.json), [database-postflight.json](../../test-results/level3-browser-uat/20261012200718116/database-postflight.json), [clone-protected-integrity.json](../../test-results/level3-browser-uat/20261012200718116/clone-protected-integrity.json).

## Test matrix

PASS means successfully executed in Chrome. FAIL means reproduced behavior contrary to the acceptance/UX expectation. BLOCKED is an environmental dependency. NOT TESTED means no such browser execution. KNOWN LIMITATION is reproduced existing behavior, not a fix.

| ID | Scenario | Result | Evidence | Notes |
|---|---|---|---|---|
| A01 | Requested URL opens in real Chrome; unauthenticated redirect | PASS | [01-original-url-login.png](../../test-results/level3-browser-uat/20261012200718116/01-original-url-login.png) | Original :5173 was inspected without logging in or writing gameplay data. |
| A02 | Normal QA registration and password login | PASS | [auth-checks.json](../../test-results/level3-browser-uat/20261012200718116/auth-checks.json) | Disposable account; no authentication bypass. |
| A03 | Correct Present Simple journey; new-user Level 3 lock | PASS | [journey-auth.json](../../test-results/level3-browser-uat/20261012200718116/journey-auth.json) | Level 1 available; Levels 2–5 and Boss locked. |
| A04 | Normal prerequisite progression | PASS | [unlock-checks.json](../../test-results/level3-browser-uat/20261012200718116/unlock-checks.json) | Played L1 and L2 through UI, 10/10 each; Level 3 unlocked. |
| A05 | Level 3 loads ten four-pair sets | PASS | [04-level3-desktop.png](../../test-results/level3-browser-uat/20261012200718116/04-level3-desktop.png) | Seven normal attempts; no crash or missing/duplicate options. |
| B01 | Four distinct correct choices save and grade correctly | PASS | [I-perfect-first-result.json](../../test-results/level3-browser-uat/20261012200718116/I-perfect-first-result.json) | One entire set counts as one of ten questions. |
| C01 | Exactly one wrong pair / three correct pairs | PASS | [matching-result.json](../../test-results/level3-browser-uat/20261012200718116/matching-result.json) | Duplicated an option to make exactly one pair wrong; whole set incorrect. |
| C02 | Two swapped pairs | PASS | [matching-result.json](../../test-results/level3-browser-uat/20261012200718116/matching-result.json) | Whole set incorrect. |
| C03 | Entirely incorrect mapping | PASS | [matching-result.json](../../test-results/level3-browser-uat/20261012200718116/matching-result.json) | Whole set incorrect. |
| C04 | Three pairs and one incomplete | PASS | [07-three-pairs-incomplete.png](../../test-results/level3-browser-uat/20261012200718116/07-three-pairs-incomplete.png) | No Next/Submit control until the fourth choice. |
| C05 | Correct an earlier mistake before fourth choice | PASS | [matching-checks.json](../../test-results/level3-browser-uat/20261012200718116/matching-checks.json) | Correct final mapping accepted. |
| C06 | Correct a mistake after fourth choice | FAIL | [09-fourth-pair-auto-lock.png](../../test-results/level3-browser-uat/20261012200718116/09-fourth-pair-auto-lock.png) | L3-UAT-001: all controls disabled despite edit instruction. |
| D01 | Duplicate right-option selection | FAIL | [10-duplicate-options-accepted.png](../../test-results/level3-browser-uat/20261012200718116/10-duplicate-options-accepted.png) | L3-UAT-002: accepts, saves and locks duplicates without warning. Server grades them incorrect. |
| E01 | One partial pair then refresh | KNOWN LIMITATION | [06-one-partial-after-refresh.png](../../test-results/level3-browser-uat/20261012200718116/06-one-partial-after-refresh.png) | L3-UAT-003: unsaved pair disappears. |
| E02 | Three partial pairs then refresh | KNOWN LIMITATION | [08-three-pairs-after-refresh.png](../../test-results/level3-browser-uat/20261012200718116/08-three-pairs-after-refresh.png) | L3-UAT-003: all three disappear. |
| E03 | Partial pair, leave and return | KNOWN LIMITATION | [matching-checks.json](../../test-results/level3-browser-uat/20261012200718116/matching-checks.json) | L3-UAT-003: partial choice disappears; attempt resumes. |
| E04 | Stable attempt, questions and shuffle on resume | PASS | [matching-checks.json](../../test-results/level3-browser-uat/20261012200718116/matching-checks.json) | IDs and both column orders compared across refresh/navigation. |
| E05 | Previously saved complete answer survives refresh | PASS | [matching-checks.json](../../test-results/level3-browser-uat/20261012200718116/matching-checks.json) | Reload advances to first unanswered set and retains saved mapping. |
| F01 | Ten-question 3 EASY / 5 MEDIUM / 2 HARD quota | PASS | [sampling-summary.json](../../test-results/level3-browser-uat/20261012200718116/sampling-summary.json) | Observed in all seven browser-created attempts. |
| F02 | Independent column ordering and correct remapping | PASS | [sampling-summary.json](../../test-results/level3-browser-uat/20261012200718116/sampling-summary.json) | 69/70 sets have different left/right permutations; one coincidental equal permutation is valid. All reviewed keys agree with offline oracle. |
| F03 | Random selection and recent-repeat preference | PASS | [sampling-summary.json](../../test-results/level3-browser-uat/20261012200718116/sampling-summary.json) | No overlap with either preceding attempt, across all seven attempts. Finite observations, not a statistical proof. |
| F04 | Pre-submission answer privacy | PASS | [attempt-cmv5ov9sx001sy53zihb5km8l-ACTIVE.json](../../test-results/level3-browser-uat/20261012200718116/attempt-cmv5ov9sx001sy53zihb5km8l-ACTIVE.json) | Observed active question payloads contain only left/right; no correctAnswer, explanation, review or author metadata. Correct answers came from local approved curriculum. |
| G01 | Pass result, score and stars | PASS | [11-seven-correct-result.png](../../test-results/level3-browser-uat/20261012200718116/11-seven-correct-result.png) | 7/10 = 70/100, two stars, pass. Also observed 8/10 and 9/10. |
| G02 | Fail result and score | PASS | [fail-result.png](../../test-results/level3-browser-uat/20261012200718116/fail-result.png) | 1/10 = 10/100, zero stars, fail, +0 Coin. |
| G03 | Rapid double-click Submit and result refresh | PASS | [qa-final.json](../../test-results/level3-browser-uat/20261012200718116/qa-final.json) | Consistent completed attempts and one Level 3 claim; no duplicate reward. Normal UI can send only its permitted requests. |
| G04 | Completed result contains no raw object/undefined/null | PASS | [extras-checks.json](../../test-results/level3-browser-uat/20261012200718116/extras-checks.json) | Observed result dialog and review text. |
| H01 | All reviewed sets: four correct pairings and submitted choices | PASS | [responsive-checks.json](../../test-results/level3-browser-uat/20261012200718116/responsive-checks.json) | 70 sets across seven completed attempts reviewed; 39 distinct authored questions. |
| H02 | Vietnamese explanations and original shuffled labels | PASS | [12-review-incorrect-2.png](../../test-results/level3-browser-uat/20261012200718116/12-review-incorrect-2.png) | Exact approved explanation and all four index-to-label pairs compared on every reviewed set. |
| H03 | Older attempt review remains unchanged after replay | PASS | [extras-checks.json](../../test-results/level3-browser-uat/20261012200718116/extras-checks.json) | Original 7/10 attempt reopened after later attempts. |
| H04 | Completed-attempt history UI | PASS | [history-completed-attempts.png](../../test-results/level3-browser-uat/20261012200718116/history-completed-attempts.png) | Saved history displayed; UI limits list to five most recent attempts. |
| I01 | 7/10, 8/10 and 9/10 give no conquest Coin | PASS | [qa-final.json](../../test-results/level3-browser-uat/20261012200718116/qa-final.json) | All three scores executed through UI before first perfect. |
| I02 | First eligible 10/10 awards +20 once | PASS | [I-perfect-first-result.png](../../test-results/level3-browser-uat/20261012200718116/I-perfect-first-result.png) | Browser response FIRST_PERFECT; isolated balance 25 → 45. |
| I03 | Repeated perfect awards +0 | PASS | [I-perfect-repeat-result.png](../../test-results/level3-browser-uat/20261012200718116/I-perfect-repeat-result.png) | Two later perfect runs both ALREADY_CLAIMED, +0. |
| I04 | Coin claims/ledger remain idempotent | PASS | [qa-final.json](../../test-results/level3-browser-uat/20261012200718116/qa-final.json) | Exactly one Level 3 +20 transaction and claim after double-clicks, refresh and replays. |
| I05 | Progression unlock and best score preservation | PASS | [progression-after-replays.png](../../test-results/level3-browser-uat/20261012200718116/progression-after-replays.png) | L4 unlock visible after L3 pass; later failure preserves prior progress. L5/Boss remain locked; neither started. |
| UX01 | Desktop active layout, 1440×900 | PASS | [active-desktop.png](../../test-results/level3-browser-uat/20261012200718116/active-desktop.png) | No unwanted horizontal scrolling, clipping or overlap observed. |
| UX02 | Tablet active layout and real selections, 768×1024 | PASS | [tablet-complete-set.png](../../test-results/level3-browser-uat/20261012200718116/tablet-complete-set.png) | Four selections saved correctly; no horizontal overflow. |
| UX03 | Mobile active layout and real selections, 390×844 | PASS | [mobile-complete-set.png](../../test-results/level3-browser-uat/20261012200718116/mobile-complete-set.png) | Changed a partial pair, completed set and graded correctly; no horizontal overflow. |
| UX04 | Long HARD review at all three widths | PASS | [hard-review-mobile.png](../../test-results/level3-browser-uat/20261012200718116/hard-review-mobile.png) | Wrapped without clipped/overlapping answers; mobile requires substantial vertical scrolling. |
| UX05 | Child-friendly mobile pairing directions | FAIL | [active-mobile.png](../../test-results/level3-browser-uat/20261012200718116/active-mobile.png) | L3-UAT-004: says right, but choices are below the viewport. |
| UX06 | Explain all-or-nothing scoring before play | FAIL | [04-level3-desktop.png](../../test-results/level3-browser-uat/20261012200718116/04-level3-desktop.png) | L3-UAT-005: no explicit warning that one wrong pair loses the entire set. |
| UX07 | Navigation tap-target size | FAIL | [active-mobile-layout.json](../../test-results/level3-browser-uat/20261012200718116/active-mobile-layout.json) | L3-UAT-006: Levels control is 16px high; review navigation links are 20px high. Pair buttons themselves are ≥52px high in measured sample. |
| T01 | Browser Back/Forward | PASS | [extras-checks.json](../../test-results/level3-browser-uat/20261012200718116/extras-checks.json) | Same attempt retained. |
| T02 | Temporary offline save and recovery | PASS | [network-offline-save-error.png](../../test-results/level3-browser-uat/20261012200718116/network-offline-save-error.png) | Error shown; picks retained in current page; reselecting a pair after reconnect saves. Retry interaction is not obvious. |
| T03 | Stale session after logout in second tab | PASS | [session-expired-save.png](../../test-results/level3-browser-uat/20261012200718116/session-expired-save.png) | HTTP 401 with Vietnamese expiry message; reload redirects to login. |
| T04 | Normal relogin resumes saved data | PASS | [extras-checks.json](../../test-results/level3-browser-uat/20261012200718116/extras-checks.json) | Same attempt; previously committed answer survives, rejected unsaved answer absent. |
| T05 | React exceptions and unexpected backend 5xx | PASS | [diagnostics-summary.json](../../test-results/level3-browser-uat/20261012200718116/diagnostics-summary.json) | Zero observed page exceptions and backend 5xx. Expected 401/offline errors were captured. |
| T06 | Browser favicon resource | FAIL | [review-diagnostics.json](../../test-results/level3-browser-uat/20261012200718116/review-diagnostics.json) | L3-UAT-007: /favicon.ico returns 404. |
| T07 | External font / Google sign-in resource loading | BLOCKED | [review-diagnostics.json](../../test-results/level3-browser-uat/20261012200718116/review-diagnostics.json) | Environment denied fonts.googleapis.com and accounts.google.com. Password flow remained usable; Google OAuth not exercised. |
| N01 | Natural JWT expiry after eight hours | NOT TESTED | [extras-checks.json](../../test-results/level3-browser-uat/20261012200718116/extras-checks.json) | Logout-induced stale session tested; did not wait eight hours. |
| N02 | Cross-account attempt ownership attack | NOT TESTED | [auth-checks.json](../../test-results/level3-browser-uat/20261012200718116/auth-checks.json) | Only one disposable user used; no second-user authenticated ownership test. |
| N03 | Tampered/foreign IDs or malformed index API requests | NOT TESTED | [matching-checks.json](../../test-results/level3-browser-uat/20261012200718116/matching-checks.json) | No request forgery substituted for normal UI actions; UI duplicate submission was tested. |
| N04 | PS-L3-E05 rendered and reviewed in a browser | NOT TESTED | [sampling-summary.json](../../test-results/level3-browser-uat/20261012200718116/sampling-summary.json) | Only authored set not sampled in seven attempts. No claim of 40/40 browser coverage. |

## Defects, ranked by severity

### L3-UAT-001 — HIGH: Fourth choice irreversibly locks the set without confirmation

- **Reproduce:** Open any active Matching set. Select four pairs. Try clicking any paired sentence to correct it before pressing Next.
- **Expected:** The advertised “Chạm lại cặp đã nối để đổi” action remains available until an explicit confirmation, or the irreversible action is clearly announced.
- **Actual:** The fourth click immediately saves the answer and disables all eight pairing controls. No Edit, Undo or confirmation is available; a mistap costs the entire set.
- **Evidence:** [09-fourth-pair-auto-lock.png](../../test-results/level3-browser-uat/20261012200718116/09-fourth-pair-auto-lock.png), [level3-uat-matching-sanitized-trace.zip](../../test-results/level3-browser-uat/20261012200718116/level3-uat-matching-sanitized-trace.zip).
- **Likely cause:** Hypothesis supported by source inspection: MatchingQuestion calls onSelect on the fourth choice; PlayLevelPage changes to selected and passes locked=true.
- **Suggested minimal fix:** Add an explicit Confirm set action or allow editing/re-saving a completed set before advancing. Keep server grading unchanged.
- **Blocks acceptance:** YES — unrecoverable accidental answers contradict visible instructions.

### L3-UAT-002 — MEDIUM: Duplicate choices silently violate the one-use instruction

- **Reproduce:** Choose one right option for the first sentence. Choose that same option for another sentence. Finish the other two pairs.
- **Expected:** Clear feedback prevents duplicate use for this one-to-one bank, or moving an option visibly unpairs its previous sentence.
- **Actual:** Both sentences retain the same right option with a gold checkmark. No warning appears; completing the fourth pair locks this invalid mapping. Backend safely grades the set incorrect.
- **Evidence:** [10-duplicate-options-accepted.png](../../test-results/level3-browser-uat/20261012200718116/10-duplicate-options-accepted.png), [12-review-incorrect-2.png](../../test-results/level3-browser-uat/20261012200718116/12-review-incorrect-2.png).
- **Likely cause:** Hypothesis: shared Matching interaction permits legacy many-to-one mappings and has no bank-specific uniqueness UI rule.
- **Suggested minimal fix:** For published one-to-one Level 3 sets, prevent or explicitly reassign used choices with clear feedback. Preserve legacy/Boss compatibility and scoring.
- **Blocks acceptance:** YES for child-facing acceptance alongside the automatic lock.

### L3-UAT-003 — MEDIUM: Unsaved partial choices disappear on refresh or navigation (KNOWN LIMITATION)

- **Reproduce:** Select one pair; refresh. Repeat with three pairs. Select a pair, use Levels, then reopen Level 3.
- **Expected:** Partial choices persist, or leaving warns that unsaved choices will be lost.
- **Actual:** Partial choices disappear in all three cases. Attempt identity and saved shuffled order remain intact. A fully committed four-pair answer survives.
- **Evidence:** [05-one-partial-before-refresh.png](../../test-results/level3-browser-uat/20261012200718116/05-one-partial-before-refresh.png), [06-one-partial-after-refresh.png](../../test-results/level3-browser-uat/20261012200718116/06-one-partial-after-refresh.png), [07-three-pairs-incomplete.png](../../test-results/level3-browser-uat/20261012200718116/07-three-pairs-incomplete.png), [08-three-pairs-after-refresh.png](../../test-results/level3-browser-uat/20261012200718116/08-three-pairs-after-refresh.png).
- **Likely cause:** Hypothesis supported by observed requests/source: partial picks remain component state; no save request is sent until all four exist.
- **Suggested minimal fix:** Persist partial drafts separately with attempt/question ownership, or add a clear unsaved-state warning. Do not loosen the completed-answer grading contract.
- **Blocks acceptance:** Known residual limitation; needs explicit acceptance or a separately approved fix. Not represented as fixed.

### L3-UAT-004 — MEDIUM: Mobile instructions point right while options are below the fold

- **Reproduce:** Open an active Matching set at 390×844. Read “chọn bên phải →”. Scroll to the available options and select one.
- **Expected:** Directions match the single-column layout; the active sentence remains easy to identify while choosing an answer.
- **Actual:** All four sentences appear above all four options. In the recorded set the first option starts at y=870, below the 844px viewport; “right” is misleading. Pairing works but needs scrolling and remembering the active sentence.
- **Evidence:** [active-mobile.png](../../test-results/level3-browser-uat/20261012200718116/active-mobile.png), [active-mobile-controls.json](../../test-results/level3-browser-uat/20261012200718116/active-mobile-controls.json), [mobile-one-pair-selected.png](../../test-results/level3-browser-uat/20261012200718116/mobile-one-pair-selected.png).
- **Likely cause:** Hypothesis: md:grid-cols-2 collapses below 768px, while directional copy remains static.
- **Suggested minimal fix:** Use layout-neutral or responsive directions and show the active sentence near the options on narrow screens.
- **Blocks acceptance:** YES for mobile child-facing acceptance; desktop remains functional.

### L3-UAT-005 — MEDIUM: All-or-nothing scoring is not explained before the attempt

- **Reproduce:** Open Level 3 and read the prompt, interaction help and status text. Finish a set with three correct pairs and one wrong pair; review the result.
- **Expected:** A brief child-readable instruction explains that all four pairs must be correct to earn this question’s point.
- **Actual:** Instructions explain one-use options and slash order, but never state that one wrong pair loses the whole set. Server correctly applies that policy.
- **Evidence:** [04-level3-desktop.png](../../test-results/level3-browser-uat/20261012200718116/04-level3-desktop.png), [10-duplicate-options-accepted.png](../../test-results/level3-browser-uat/20261012200718116/10-duplicate-options-accepted.png), [11-seven-correct-result.png](../../test-results/level3-browser-uat/20261012200718116/11-seven-correct-result.png).
- **Likely cause:** Hypothesis: interaction instructions describe pairing but omit the scoring contract.
- **Suggested minimal fix:** Add concise Vietnamese copy such as “Đúng cả 4 cặp mới được tính đúng 1 câu.” Keep scoring unchanged.
- **Blocks acceptance:** Should fix before child acceptance; no backend grading defect.

### L3-UAT-006 — LOW: Small navigation controls are hard to tap

- **Reproduce:** At 390×844 inspect/use “← Levels”; open review and use “← Kết quả” / “Danh sách level →”.
- **Expected:** Navigation targets have comfortable touch padding, approximately 44px high for young learners.
- **Actual:** Measured Levels height is 16px; review link buttons are 20px. Matching pair controls are much larger and passed the measured sizing check.
- **Evidence:** [active-mobile.png](../../test-results/level3-browser-uat/20261012200718116/active-mobile.png), [active-mobile-layout.json](../../test-results/level3-browser-uat/20261012200718116/active-mobile-layout.json), [review-mobile-layout.json](../../test-results/level3-browser-uat/20261012200718116/review-mobile-layout.json).
- **Likely cause:** Hypothesis: text-only navigation buttons lack touch padding/min-height.
- **Suggested minimal fix:** Increase hit areas without enlarging all typography; retain spacing around adjacent controls.
- **Blocks acceptance:** NO by itself.

### L3-UAT-007 — LOW: Missing favicon emits a browser 404

- **Reproduce:** Open the app in a fresh Chrome context and inspect console/network diagnostics.
- **Expected:** Browser icon resource loads or is explicitly configured.
- **Actual:** Chrome reports http://localhost:4173/favicon.ico 404; gameplay continues.
- **Evidence:** [review-diagnostics.json](../../test-results/level3-browser-uat/20261012200718116/review-diagnostics.json).
- **Likely cause:** Hypothesis: no favicon file/link resolves for Vite’s default browser request.
- **Suggested minimal fix:** Add/configure the intended favicon in a separately approved change.
- **Blocks acceptance:** NO.

## Children’s UX assessment

Pair buttons are large, selected rows have a distinct gold state, and early mistakes can be corrected before completing the fourth pair. The slash-order explanation is present and multi-part English answers wrap. There is no evidence of clipped answer text in tested active/review screens.

The interaction still feels like a dense form for a young child. A long Vietnamese task prompt precedes a second instruction; HARD sets contain several clauses per row. Review repeats the full sentences in both answer blocks as semicolon-separated paragraphs. Mobile requires substantial scrolling; the active sentence can be off-screen while choosing an option. Short steps, a worked example, a visible 4/4 completion count, per-pair review rows, and a clear confirmation would improve comprehension. These are evaluator observations, not results from a real child usability study.

## Console, network and persistence findings

See [diagnostics-summary.json](../../test-results/level3-browser-uat/20261012200718116/diagnostics-summary.json) and per-phase diagnostics. Zero captured page exceptions and server 5xx. Expected HTTP 401s occurred during unauthenticated loading and the deliberately invalidated session. A deliberate offline save produced ERR_INTERNET_DISCONNECTED and an accurate error message; picks stayed visible, and manual re-selection after reconnect saved successfully. There is no obvious Retry save button.

External font and Google sign-in script requests failed with ERR_NETWORK_ACCESS_DENIED in the execution environment; fallback fonts were used. This limits typography/OAuth verification and is not attributed to a Level 3 defect. A separate real /favicon.ico 404 is recorded as L3-UAT-007. Natural eight-hour expiry, cross-account authenticated ownership and forged foreign-ID/malformed-index requests were not tested.

**Partial draft choices remain unsaved and are lost on refresh/navigation.** Complete answers, attempt identity, sampled questions, both shuffled orders, completed scores and historical review survive. No claim that the partial-draft limitation was fixed.

## Evidence, scripts and verification

Artifact directory: C:/Users/AD/Documents/vibe-coding-lab/test-results/level3-browser-uat/20261012200718116. Includes screenshots, sanitized browser-response snapshots, per-phase execution checks, network diagnostics, table hashes, and six sanitized Playwright traces. Authentication was not traced. Cookie/authorization fields and JWT/password values were redacted; trace screencasts retain one original frame per second plus all action/DOM/network events. No standalone video was recorded; traces include screen frames. [trace-sanitization.json](../../test-results/level3-browser-uat/20261012200718116/trace-sanitization.json), [artifact-privacy-scan.json](../../test-results/level3-browser-uat/20261012200718116/artifact-privacy-scan.json).

New test-only files:

- `scripts/qa/level3-uat-environment.cjs` — guarded dump/restore, isolated app launcher and read-only integrity snapshots.
- `scripts/qa/level3-browser-uat.cjs` — real browser phases: auth, unlock, matching, review, rewards, extras, responsive.
- `scripts/qa/sanitize-level3-traces.py` — trace sanitization and screencast frame sampling.
- `scripts/qa/report-level3-browser-uat.cjs` — evidence-based report assembly.
- `docs/qa/present-simple-level3-browser-uat.md` and `test-results/level3-browser-uat/20261012200718116/` — report and evidence.

Playwright Core was installed only under ignored `.local-backups/level3-uat-tools`; no application package manifest or lockfile changed. Private credentials, browser profile and backup stay under ignored `.local-backups`; do not share those files. Raw traces were removed on 2026-10-17 after verification against retained sanitized traces; see the [cleanup report](present-simple-level3-5-cleanup-report.md). Run the phase scripts with Node after preparing a fresh isolated clone; the environment helper refuses to overwrite an existing state file. Do not repoint them at todo_app for gameplay.

Verification: real browser phases completed; read-only source and clone-protected integrity checks passed; both new Node runners passed `node --check`; `git diff --check` passed (existing LF/CRLF warnings only). Existing 336 backend tests and frontend builds were **not rerun** for this test-only task and are not evidence for any browser PASS.

The temporary isolated backend :4100 and frontend :4173 were stopped after testing. Original :4000/:5173 processes were not stopped. The disposable database and private backup remain available locally for follow-up reproduction.

## Acceptance recommendation

**NO-GO.** First address the irreversible fourth-choice lock and silent duplicate selection, then correct the mobile directions and explicitly explain all-or-nothing scoring. Retest those paths on all three viewports. Keep partial-choice persistence listed as an outstanding known limitation until it is separately approved and fixed or explicitly accepted.

**No production gameplay code changed. No questions published, migrations or seeds run, existing histories modified, commits, pushes or deployments performed. Level 4 was not started. todo_app UNCHANGED.**
