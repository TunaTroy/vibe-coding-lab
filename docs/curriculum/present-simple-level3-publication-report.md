# Present Simple Level 3 — local publication report

**Status: COMPLETED. GO for Level 3 browser acceptance against the current workspace build.**

Verified at 2026-10-12T19:37:22.296Z (UTC). Publication was expressly authorized after independent editorial approval and the H07 correction. This report supersedes the historical “not published” status in the frozen draft/review records. Their four source files remain byte-for-byte unchanged from the approved source. Database Question.published and reviewedAt are the authoritative runtime publication fields; the payload's draft metadata records the authored source, not a second runtime publication gate.

## Target and migration safety

- URL target: localhost:5432/todo_app, schema public only. Actual server identity: database=todo_app, schema=public, port=5432, address=::1/128.
- localhost resolved to ::1 (IPv6), 127.0.0.1 (IPv4). The existing strict loopback checker accepted host-mask forms and rejected non-host networks; it was not bypassed. No non-public application schemas were found.
- All 9 migration directories exactly matched applied migration records; every record was finished and not rolled back. No SQL or migration-history rows were changed.

| Migration | Integrity result |
|---|---|
| 20260805000000_init | EXACT_BYTES |
| 20260809000000_google_oauth_addition | EXACT_BYTES |
| 20260811034700_add_role_field | EXACT_BYTES |
| 20260824044436_add_quiz_models | EXACT_BYTES |
| 20260829172819_add_level_name | EXACT_BYTES |
| 20260830081702_add_is_boss_to_level | EXACT_BYTES |
| 20260930000000_boss_foundation | GIT_CONFIRMED_CRLF_LF_ONLY |
| 20261010000000_level_attempt_engine | EXACT_BYTES |
| 20261011000000_coin_economy_v1 | EXACT_BYTES |

The only newline exception is 20260930000000_boss_foundation: exact Git HEAD SHA-256 and database checksum both equal `85890b3ffcfce663128937bb896973706d55c70c4a7f45a96d352c6c703676cb`; byte normalization removes CR only immediately before LF and confirms no other differences. Historical SQL was not rewritten. Prisma schema validation passed.

## Approved bank and privacy

Source JSON SHA-256: `1b84fc6675c69d934a8c2d7a20bcae8cc848b6dc80ec0526b3cc9ecd05dd96b6`. Semantic approved-bank digest: `bfb7a549e14302f629bbc3249004d1badee8373aea5376e92a0f2460fde431a7`. The publisher pins both the corrected JSON bytes and the whole-bank semantic digest, reloading disk on each invocation. The four source document hashes are pinned to the dry-run manifest and rechecked at backup, apply and verification.

Exactly 40 MATCHING sets, four pairs each, unique codes E01–E12 / M01–M20 / H01–H08, and 12/20/8 tiers validated. PS-L3-H07 reads “___ one of your sisters have a pet? Yes, she ___.”; its correct option is Does / does and its saved source mapping remains [3,2,1,0]. All other 39 question records are unchanged from the independently reviewed bank.

The approved 4×4 editorial audits retain 160 intended valid pairings and 480 invalid alternatives under the printed instructions. Structural validation checks unique options, complete bijections, explanations and blank counts. Automated tests enumerate all 24 permutations per set, accept exactly one, and reject the other 23; grammar validity itself remains an editorial finding.

The normal API exposes only left/right before completion. New attempts independently shuffle left and right and save the remapped key. Source ordering, codes, answer keys, explanations and private metadata do not expose the pairing through active responses. Completed review uses the saved order, key and explanation even after source changes. The opt-in legacy teaching endpoint also strips Matching private payload fields.

## Fresh backup and complete restore

- Backup: [C:/Users/AD/Documents/vibe-coding-lab/.local-backups/todo_app_pre_level3_20261012193647346.dump](C:/Users/AD/Documents/vibe-coding-lab/.local-backups/todo_app_pre_level3_20261012193647346.dump)
- Archive SHA-256: `c90efa05d99feb31737881b2c93bff7ad9fea13a87ce088ab5d73c3379a272c9`.
- Verified disposable restore: `todo_app_coin_restore_20261012193647346`, completed at 2026-10-12T19:36:49.159Z.
- All 16 public table counts/content hashes, full question records, user count and aggregate Coin balance matched the pre-publication state. All public sequence values matched (0 sequences).
- Full restore used pg_restore --exit-on-error without ownership/ACL suppression. Schema verification compared the entire schema dumps after removing per-run pg_dump restriction tokens and rendering CHECK expressions with PostgreSQL pg_get_constraintdef(oid, true). No manual expression normalization was used. Schema comparison dump excludes ownership/ACL clauses; full restoration did not.
- Restored state digest: `4afbe9d4cc673cfcc4b2d1b66e12f6bf51dea3fc5a29935745ce796427d0afed`. Schema digest: `1a2ef85536ef402bda629df461a85bf321b6e772cf130a06c0681afdff5c77d3`. Source drift checks passed before and after backup. Apply verified the archive hash, plan hash, baseline and backup age (less than one hour).

## Exact dry run versus actual delta

Target Present Simple Level 3 ID: `cmtejaj2x000dwmnk8p2svrja`. Before publication it had ten unreviewed/unpublished teaching rows, no active or completed Level 3 attempts and no Level 3 historical snapshots. Global stable-code collision checks found no foreign ownership or conflicting content.

| Operation | Planned | Actual | Codes |
|---|---:|---:|---|
| INSERT | 40 | 40 | PS-L3-E01..E12; PS-L3-M01..M20; PS-L3-H01..H08 |
| UPDATE | 0 | 0 | None |
| UNPUBLISH | 0 | 0 | None |
| DELETE | 0 | 0 | None |

Exact inserted codes:

- PS-L3-E01
- PS-L3-E02
- PS-L3-E03
- PS-L3-E04
- PS-L3-E05
- PS-L3-E06
- PS-L3-E07
- PS-L3-E08
- PS-L3-E09
- PS-L3-E10
- PS-L3-E11
- PS-L3-E12
- PS-L3-M01
- PS-L3-M02
- PS-L3-M03
- PS-L3-M04
- PS-L3-M05
- PS-L3-M06
- PS-L3-M07
- PS-L3-M08
- PS-L3-M09
- PS-L3-M10
- PS-L3-M11
- PS-L3-M12
- PS-L3-M13
- PS-L3-M14
- PS-L3-M15
- PS-L3-M16
- PS-L3-M17
- PS-L3-M18
- PS-L3-M19
- PS-L3-M20
- PS-L3-H01
- PS-L3-H02
- PS-L3-H03
- PS-L3-H04
- PS-L3-H05
- PS-L3-H06
- PS-L3-H07
- PS-L3-H08

All 40 new rows have published=true, a reviewedAt timestamp, exact approved content, and orders 11–50. The ten legacy Level 3 rows retain their IDs, content, order and publication state; no existing Question row was changed. Total Question count changed from 130 to 170. Level 3 now has 50 total rows and exactly 40 usable published rows.

| Tier | Published sets | Per attempt |
|---|---:|---:|
| EASY | 12 | 3 |
| MEDIUM | 20 | 5 |
| HARD | 8 | 2 |
| Total | 40 | 10 |

The atomic publisher locks public tables against concurrent writes, compares the entire baseline and exact plan, writes only planned Question changes, and verifies the full delta before commit. Any unexpected difference raises and rolls back. The isolated tests cover a real insert followed by a simulated failure and verify rollback. After publication the read-only planner found zero remaining changes, proving idempotent completion. Repeat publication is also tested as a no-write operation on the isolated database.

## Protected records

All 15 non-Question public tables matched exact before/after counts and hashes. All 130 pre-existing Question records also matched field-for-field, including every Level 1/2/4/5 row and legacy Level 3 row. No balance, ledger, claim, progression, attempt or snapshot changed.

| Table | Before count | After count | Before hash | After hash |
|---|---:|---:|---|---|
| _prisma_migrations | 9 | 9 | 8f05505db1d75fb63edd1baa045426d4 | 8f05505db1d75fb63edd1baa045426d4 |
| boss_attempt_questions | 20 | 20 | dda7e5841198e2098781f8aadb083559 | dda7e5841198e2098781f8aadb083559 |
| boss_attempts | 2 | 2 | 2232d429ee42b088375cbbcbdce8e332 | 2232d429ee42b088375cbbcbdce8e332 |
| boss_checkpoints | 1 | 1 | a875fbcbb8736d4ea62e8a9bf3c9b7cd | a875fbcbb8736d4ea62e8a9bf3c9b7cd |
| boss_progress | 1 | 1 | b424880abbdf87c814a15b50580417d1 | b424880abbdf87c814a15b50580417d1 |
| boss_questions | 20 | 20 | b78c3d4227d8d15b868a019e60e165d5 | b78c3d4227d8d15b868a019e60e165d5 |
| coin_conquest_claims | 6 | 6 | b2ce233acc406137c97974a916da85fa | b2ce233acc406137c97974a916da85fa |
| coin_transactions | 14 | 14 | ac87dd97c8941db6315588aaa2772ddd | ac87dd97c8941db6315588aaa2772ddd |
| level_attempt_questions | 130 | 130 | bd5fde8201f30a1ce8af0a2cceca7e83 | bd5fde8201f30a1ce8af0a2cceca7e83 |
| level_attempts | 13 | 13 | 04f3e6462fcd684067abd29c2851388f | 04f3e6462fcd684067abd29c2851388f |
| level_progress | 16 | 16 | c4d024deadd54632decdc509248cb1b4 | c4d024deadd54632decdc509248cb1b4 |
| levels | 5 | 5 | d07a2b62ad8169ce6a082bf61d3abc27 | d07a2b62ad8169ce6a082bf61d3abc27 |
| questions | 130 | 170 | 2070a481da27bf637293fb5b5af31688 | 47c779643905ab5a32b8c2e99c65de8f |
| tenses | 1 | 1 | b692e11cbc6993fe810a4774298b3fcf | b692e11cbc6993fe810a4774298b3fcf |
| todos | 1 | 1 | e34143081b539ba662f2ca636615e2ea | e34143081b539ba662f2ca636615e2ea |
| users | 8 | 8 | 0f20b81d0e3b696164ecf564208ab0dd | 0f20b81d0e3b696164ecf564208ab0dd |

Question hashes differ only because of the 40 verified planned inserts. Hash of all pre-existing Question records before/after: `f33a85eb4425a9400eff71ed02548c92232a76a7cdbd7915056a3355fde6e48e` (identical). User count and aggregate Coin balances: before={"_sum":{"coinBalance":700},"_count":8}, after={"_sum":{"coinBalance":700},"_count":8} (identical). Existing normal attempt totals remained 13 attempts / 130 snapshots; Boss totals remained 2 attempts / 20 snapshots. The zero Level 3 historical attempts is an inventory finding, not a deletion.

## Complete validation results

All commands below passed. Integration/fixture writes used only localhost:5432/todo_app_coin_test_20261011044851, with URL and actual database-name guards. That isolated database was already provisioned; no migration or seed was needed. The verified restore database was kept separate. No fixture-writing tests or gameplay attempts ran on todo_app.

The complete isolated backend suite passed both before publication (13.419 s) and again after publication (11.933 s): 28 suites / 336 tests on each run. The second run provides the post-publication gameplay/regression check without writing to todo_app.

| Check | Exact command | Result |
|---|---|---|
| Backend full suite | Repository root: node .local-backups/run-level3-isolated-npm.js (guarded wrapper runs npm test → jest --runInBand) | 28 suites, 336 tests PASS |
| Backend build | Backend: npm.cmd run build | PASS |
| Prisma validation | Backend: node node_modules/prisma/build/index.js validate | PASS |
| Frontend tests | Frontend: npm.cmd test | 6 tests PASS |
| Frontend build | Frontend: npm.cmd run build | PASS; 95 modules |
| Chrome component check | Frontend: node scripts/check-level3-matching.cjs | PASS; all 40 saved/shuffled reviews at 360px and 1000px, no overflow, selection/correction/resume and legacy compatibility |
| Whitespace | Repository root: git diff --check | PASS |
| Read-only post-publication verification | Backend: node node_modules/ts-node/dist/bin.js prisma/publishPresentSimpleLevel3.ts --verify ../.local-backups/level3-publication-plan.json | PASS; exact delta, protected records unchanged, 40 usable questions, zero pending writes |

New publication tests cover planned insert/update/unpublish behavior, active/completed snapshot preservation, idempotence, foreign-code conflicts, differing content, unapproved bank changes, baseline drift and transaction rollback. The real publisher is used to prepare Level 3 attempt fixtures in synthetic tenses in the isolated database.

Gameplay tests verify ten questions at 3/5/2, recent-repeat preference, independently shuffled columns and saved index remapping, strict server grading, ownership, malformed/foreign IDs, privacy, resume/replay and review. Level 3 scores 7/10, 8/10 and 9/10 award no conquest Coin; the first eligible 10/10 grants exactly +20, repeats grant +0, and only one claim and ledger row are created. Level 1, Level 2, Boss and Coin regression suites pass. Scoring remains all-or-nothing per four-pair set, one of ten questions; thresholds and reward constants are unchanged.

Duplicate choice semantics are deliberately preserved: repeated indices remain valid input for historical many-to-one sets. For this new bijective bank, a duplicate selection is rejected as a correct answer (zero credit for that question), not necessarily with HTTP 400. Malformed/incomplete/out-of-range answers are rejected at input validation. No partial-credit or grading-policy change was hidden in publication.

The existing Vite unresolved inline SVG noise-texture warning remains; the build succeeds. Frontend tests/build/Chrome ran with approved escalation because the sandbox previously blocked esbuild reads. No dependencies were changed.

## Evidence files and changed implementation paths

- `C:/Users/AD/Documents/vibe-coding-lab/.local-backups/level3-publication-plan.json`
- `C:/Users/AD/Documents/vibe-coding-lab/.local-backups/level3-publication-plan.json.backup.json`
- `C:/Users/AD/Documents/vibe-coding-lab/.local-backups/level3-publication-plan.json.result.json`
- `C:/Users/AD/Documents/vibe-coding-lab/.local-backups/level3-publication-plan.json.verified.json`

New/updated publication implementation and test files:

- `C:/Users/AD/Documents/vibe-coding-lab/fullstack-todo-app-jwt-authentication/prisma/publishPresentSimpleLevel3.ts`
- `C:/Users/AD/Documents/vibe-coding-lab/fullstack-todo-app-jwt-authentication/src/curriculum/presentSimpleLevel3Publication.ts`
- `C:/Users/AD/Documents/vibe-coding-lab/fullstack-todo-app-jwt-authentication/src/tests/level3Publication.test.ts`
- `C:/Users/AD/Documents/vibe-coding-lab/fullstack-todo-app-jwt-authentication/src/tests/level3AttemptIntegration.test.ts`
- `C:/Users/AD/Documents/vibe-coding-lab/docs/curriculum/present-simple-level3-publication-report.md`

Earlier Matching engine/UI changes from the draft work remain in the workspace and passed regressions. No source curriculum content was changed during publication.

## Browser acceptance and remaining limitations

**GO** for manual Level 3 browser acceptance using the current workspace backend/frontend build. No authenticated gameplay test was run against todo_app after publication, because those actions would write attempts/progress. The offline browser check and isolated HTTP/database tests cover the implementation separately. If an existing local backend process predates the Matching code fixes, restart it to load the current build before browser acceptance.

Unsaved partial Matching selections still reset on refresh. The exact attempt, shuffled column order and fully saved answers persist. This is an outstanding UX limitation; publication introduced no new draft persistence.

The 40 sets are now published locally. No prisma migrate reset, prisma db push, migration application, general seed, historical row replacement/deletion, commit, push or deployment occurred. Level 4 work was not started. After the single authorized publication transaction, todo_app verification was read-only.
