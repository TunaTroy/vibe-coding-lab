| ID / pha | Kết quả | Nội dung thực thi | Evidence |
|---|---|---|---|
| unlock / smoke-5173 | PASS | Shared frontend unauthenticated smoke redirects to login; no login/gameplay writes on todo_app. | [ảnh](../../test-results/level4-fix-regression/20261013/shared-5173-login-smoke.png) |
| unlock / qa-register | PASS | Disposable learner registered through normal UI on isolated clone. |  |
| unlock / level4-unlock-gate | PASS | New learner cannot start Level 4 before passing Level 3. |  |
| unlock / prerequisite-1 | PASS | Actual UI completed Level 1: 10/10, +10 Coin. | [ảnh](../../test-results/level4-fix-regression/20261013/level1-result.png) |
| unlock / prerequisite-2 | PASS | Actual UI completed Level 2: 10/10, +15 Coin. | [ảnh](../../test-results/level4-fix-regression/20261013/level2-result.png) |
| unlock / prerequisite-3 | PASS | Actual UI completed Level 3: 10/10, +20 Coin. | [ảnh](../../test-results/level4-fix-regression/20261013/level3-result.png) |
| unlock / level4-unlocked | PASS | Normal Level 1–3 progression completed through UI; Level 4 ready. | [ảnh](../../test-results/level4-fix-regression/20261013/level4-unlocked.png) |
| interaction / login-interaction | PASS | Normal password login to isolated QA account. |  |
| interaction / legacy-interaction | PASS | Both legacy GET and forged POST return 410, no keys or payload, on flag-enabled 4204 and flag-disabled 4205. |  |
| interaction / scoring-incomplete | PASS | Whole-passage rule appears before answering; incomplete confirmation disabled. |  |
| interaction / refresh-one | PASS | One draft choice restored on exact same attempt/saved bank. | [ảnh](../../test-results/level4-fix-regression/20261013/one-selection-after-refresh.png) |
| interaction / refresh-three | PASS | Three of four choices restore with original shuffled indexes. |  |
| interaction / navigation-draft | PASS | Leave to journey and return resumes same unfinished passage and draft. |  |
| interaction / last-fill-editable | PASS | Fourth selection stays editable and does not save or grade. | [ảnh](../../test-results/level4-fix-regression/20261013/four-filled-still-editable.png) |
| interaction / edit-clear-rapid-unique | PASS | Final and earlier blanks can be corrected; double-clicks do not corrupt choices; used tokens remain single-use. |  |
| interaction / layout-desktop | PASS | Real Cloze touch interaction and all targets at least 44×44; no horizontal overflow. | [ảnh](../../test-results/level4-fix-regression/20261013/cloze-desktop.png) |
| interaction / layout-tablet | PASS | Real Cloze touch interaction and all targets at least 44×44; no horizontal overflow. | [ảnh](../../test-results/level4-fix-regression/20261013/cloze-tablet.png) |
| interaction / layout-mobile | PASS | Real Cloze touch interaction and all targets at least 44×44; no horizontal overflow. | [ảnh](../../test-results/level4-fix-regression/20261013/cloze-mobile.png) |
| interaction / save-failure | PASS | Aborted real answer request shows explicit retry and preserves choices/draft. | [ảnh](../../test-results/level4-fix-regression/20261013/network-save-error-retry.png) |
| interaction / retry-save-state | PASS | Explicit retry succeeds, pending message is visible, server confirmation clears draft. |  |
| interaction / one-wrong-blank | PASS | 31/32 blanks correct gives 9/10 passages, score 90 and +0 Coin. | [ảnh](../../test-results/level4-fix-regression/20261013/nine-correct-result.png) |
| interaction / incorrect-review | PASS | Ten passages review uses the same shuffled snapshot, distinguishes choices and correct answers, and shows approved Vietnamese explanations. |  |
| interaction / legacy-interaction | PASS | Both legacy GET and forged POST return 410, no keys or payload, on flag-enabled 4204 and flag-disabled 4205. |  |
| interaction / completed-immutable | PASS | Completed answer editing rejected by real server. |  |
| interaction / console-interaction | PASS | No React/page exception; diagnostics distinguish intentional failures and external resource failures. |  |
| rewards / login-rewards | PASS | Normal password login to isolated QA account. |  |
| rewards / score-7 | PASS | 7/10 through UI: +0 Coin. Double-click, HTTP duplicate submit and refresh retain same result. | [ảnh](../../test-results/level4-fix-regression/20261013/score-7-result.png) |
| rewards / score-8 | PASS | 8/10 through UI: +0 Coin. Double-click, HTTP duplicate submit and refresh retain same result. | [ảnh](../../test-results/level4-fix-regression/20261013/score-8-result.png) |
| rewards / first-perfect | PASS | 10/10 through UI: +30 Coin. Double-click, HTTP duplicate submit and refresh retain same result. | [ảnh](../../test-results/level4-fix-regression/20261013/first-perfect-result.png) |
| rewards / perfect-review | PASS | Ten passages review uses the same shuffled snapshot, distinguishes choices and correct answers, and shows approved Vietnamese explanations. |  |
| rewards / repeat-perfect | PASS | 10/10 through UI: +0 Coin. Double-click, HTTP duplicate submit and refresh retain same result. | [ảnh](../../test-results/level4-fix-regression/20261013/repeat-perfect-result.png) |
| rewards / fresh-attempt-clean | PASS | New shuffled attempt inherits no completed draft. |  |
| rewards / console-rewards | PASS | No React/page exception; diagnostics distinguish intentional failures and external resource failures. |  |
| privacy / login-privacy | PASS | Normal password login to isolated QA account. |  |
| privacy / auth-network-draft | PASS | Temporary auth network failure hides gameplay but retains draft; successful session restoration and snapshot validation restore choices. |  |
| privacy / logout-clears | PASS | Logout removes Cloze drafts. |  |
| privacy / account-ownership | PASS | New QA account cannot see prior draft or fetch the other account attempt. |  |
| privacy / unauthorized-clears | PASS | Real 401 on session restoration clears drafts and hides gameplay. |  |
| privacy / console-privacy | PASS | No React/page exception; diagnostics distinguish intentional failures and external resource failures. |  |
| final-smoke / login-final-smoke | PASS | Normal password login to isolated QA account. |  |
| final-smoke / held-cancel-status | PASS | Final code announces cancelling held token consistently with aria-pressed. |  |
| final-smoke / keyboard-real-app | PASS | Enter/Space fills blank through actual app and writes learner draft. |  |
| final-smoke / back-forward-draft | PASS | Browser Back/Forward preserves exact draft and active attempt. |  |
| final-smoke / server-answer-priority | PASS | Server accepted PUT but response was lost: reload uses saved server answer, clears local draft, advances within same active attempt, no final grade/reward. |  |
| final-smoke / legacy-final-smoke | PASS | Both legacy GET and forged POST return 410, no keys or payload, on flag-enabled 4204 and flag-disabled 4205. |  |
| final-smoke / console-final-smoke | PASS | No React/page exception; diagnostics distinguish intentional failures and external resource failures. |  |
