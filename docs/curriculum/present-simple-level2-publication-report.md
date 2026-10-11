# Present Simple Level 2 — local publication report

**Status: COMPLETED. GO for local Level 2 browser acceptance.**

Read-only post-publication verification: 2026-10-11T05:54:52.419Z.

## Target and authority

- Explicit user approval authorized only publication of the corrected 40-question bank to local PostgreSQL.
- Target: `localhost:5432/todo_app`; schema `public`; server address `::1/128` (IPv6 loopback host); port 5432.
- Present Simple Level 2 ID: `cmtejaj2h0001wmnkkck81474`.
- The source JSON and original editorial exports were preserved as the approved input snapshot; their draft labels describe the archived authoring artifact. This report records the current database publication status.
- Approved JSON SHA-256: `a8fa6abbd776f56bba478fe21815370ea8b3349b62511500e6a6ec1cc4bdb75c`.
- M16 explicitly asks about one person and accepts only `opens`. H03 requires the full `do the children put` phrase. All 40 stable codes, one-blank shapes, 20/16/4 difficulty counts, accepted answers and Vietnamese explanations were validated from disk.

## Migration and identity safeguards

- All nine migrations are applied. Eight match the stored SHA-256 using exact file bytes.
- The ninth, `20260930000000_boss_foundation`, passes the strict Git-confirmed CRLF/LF exception. Only CR immediately preceding LF is normalized; no encoding, BOM, whitespace, SQL or comment changes are ignored.
- Local raw bytes: 6506; Git HEAD bytes: 6354.
- Local raw SHA-256: `e381ece11bc0a6801c57a3757ffb1f02cb3b0a6ad24e78db5ac3b72d5f049b26`.
- Git HEAD, database and normalized SHA-256: `85890b3ffcfce663128937bb896973706d55c70c4a7f45a96d352c6c703676cb`.
- Exact-byte matches remain supported for applied migrations that are not yet committed. The newline exception requires exact Git HEAD bytes to hash to the database checksum and normalized local bytes to equal normalized Git HEAD bytes.
- IPv4/IPv6 tests retain mandatory database, schema, port and actual loopback checks. Network masks other than /32 for IPv4 and /128 for IPv6, non-loopback hosts, malformed literals and connection overrides are rejected.
- No old migration file, stored checksum or migration history was edited. No migration was applied.

## Fresh backup and full restore

- Verified archive: `C:\Users\AD\Documents\vibe-coding-lab\.local-backups\todo_app_pre_level2_20261011055338751.dump`.
- Archive SHA-256: `cba4eb58f0487c1506409d02f5ccd2c7204866a0f081f8cae02fd846a148472d`.
- Restored database: `localhost:5432/todo_app_coin_restore_20261011055338751`.
- Restore verified at 2026-10-11T05:53:39.970Z.
- Restored all 16 public tables. Every table count and complete-row hash matched the protected baseline, and all question records matched exactly. The source was checked again for drift.
- Schema verification compares complete schema dumps after removing per-run pg_dump restriction tokens and rendering CHECK expressions with PostgreSQL’s own `pg_get_constraintdef(oid, true)`. All other schema text must match. Ownership/ACL clauses are excluded from this schema comparison; the full restore itself used no ownership/ACL suppression.
- The initial text-only schema check stopped on PostgreSQL regrouping parentheses in two associative AND-only Boss CHECK constraints. Read-only comparison showed identical PostgreSQL-rendered definitions. Regression tests were added for changed bounds, operators, missing constraints and unrelated schema edits; a fresh backup/restore then passed. No source schema was changed.
- Verified state digest: `0ef07177ddbc37ad4564dc4fff77cab6637e1a5e8aef1174eafc8217628e5034`.
- Verified schema digest: `1a2ef85536ef402bda629df461a85bf321b6e772cf130a06c0681afdff5c77d3`.
- Both diagnostic and verified restore databases/archives are retained locally. Gameplay tests used a different disposable database.

## Planned and actual changes

| Operation | Dry run | Actual |
| --- | ---: | ---: |
| Insert | 40 | 40 |
| Update existing row | 0 | 0 |
| Unpublish existing row | 0 | 0 |
| Delete | 0 | 0 |

- No stable-code collisions or conflicting existing content. The ten existing Level 2 teaching questions had no codes and were already unpublished; all ten remain byte-for-byte unchanged.
- Level 2 had no active/completed attempts and no question snapshot references before publication. All attempts and snapshots on other levels were preserved.
- Publication ran in one transaction with locks, a fresh baseline comparison, plan comparison and protected-data verification before commit. Any failure rolls back the transaction.
- Post-publication read-only comparison confirmed exactly the planned inserted codes/content. All 90 old question rows are unchanged; total question count is now 130.
- A subsequent inspection produces zero inserts, updates or unpublications. Actual repeat-write idempotency and rollback after a real first insert were tested on the disposable database.

| Inserted code | Database ID | Difficulty |
| --- | --- | --- |
| PS-L2-E01 | cmv3es0g40002wy06fjsyqm31 | EASY |
| PS-L2-E02 | cmv3es0ge0004wy064n5haifx | EASY |
| PS-L2-E03 | cmv3es0gf0006wy06rr1i647f | EASY |
| PS-L2-E04 | cmv3es0gg0008wy06ev06ui7l | EASY |
| PS-L2-E05 | cmv3es0gh000awy068dnrk4a5 | EASY |
| PS-L2-E06 | cmv3es0gh000cwy06ybrwh68m | EASY |
| PS-L2-E07 | cmv3es0gi000ewy06tjdaf4iu | EASY |
| PS-L2-E08 | cmv3es0gj000gwy066m6iys5b | EASY |
| PS-L2-E09 | cmv3es0gl000iwy063l69bgpe | EASY |
| PS-L2-E10 | cmv3es0gm000kwy06e02k3r2i | EASY |
| PS-L2-E11 | cmv3es0gm000mwy06c3aeqwh2 | EASY |
| PS-L2-E12 | cmv3es0gn000owy060ot41zi1 | EASY |
| PS-L2-E13 | cmv3es0go000qwy06hga1uajc | EASY |
| PS-L2-E14 | cmv3es0gp000swy06d5i14j5l | EASY |
| PS-L2-E15 | cmv3es0gp000uwy06y6uwcn2b | EASY |
| PS-L2-E16 | cmv3es0gq000wwy06ujzotr5a | EASY |
| PS-L2-E17 | cmv3es0gr000ywy06b3qp84j2 | EASY |
| PS-L2-E18 | cmv3es0gr0010wy06c89g1z28 | EASY |
| PS-L2-E19 | cmv3es0gs0012wy066apr8ien | EASY |
| PS-L2-E20 | cmv3es0gs0014wy0694hwr4zm | EASY |
| PS-L2-M01 | cmv3es0gt0016wy06nzfyr8cc | MEDIUM |
| PS-L2-M02 | cmv3es0gt0018wy06eulr9h49 | MEDIUM |
| PS-L2-M03 | cmv3es0gu001awy06r6w4hwv6 | MEDIUM |
| PS-L2-M04 | cmv3es0gv001cwy06okwffnxk | MEDIUM |
| PS-L2-M05 | cmv3es0gv001ewy06hyrclw39 | MEDIUM |
| PS-L2-M06 | cmv3es0gw001gwy06nth3hxoo | MEDIUM |
| PS-L2-M07 | cmv3es0gw001iwy06xnvfbbf8 | MEDIUM |
| PS-L2-M08 | cmv3es0gx001kwy06am1pe28o | MEDIUM |
| PS-L2-M09 | cmv3es0gy001mwy06wlrfunsy | MEDIUM |
| PS-L2-M10 | cmv3es0gy001owy06f9y0n5jv | MEDIUM |
| PS-L2-M11 | cmv3es0gz001qwy06ai0imuu4 | MEDIUM |
| PS-L2-M12 | cmv3es0h0001swy06oydpvwp0 | MEDIUM |
| PS-L2-M13 | cmv3es0h0001uwy06159mypfv | MEDIUM |
| PS-L2-M14 | cmv3es0h1001wwy06ntmvz5cc | MEDIUM |
| PS-L2-M15 | cmv3es0h2001ywy06an7qp25e | MEDIUM |
| PS-L2-M16 | cmv3es0h30020wy064tpfzd4p | MEDIUM |
| PS-L2-H01 | cmv3es0h30022wy060vn8h83h | HARD |
| PS-L2-H02 | cmv3es0h40024wy06d5ajy3jo | HARD |
| PS-L2-H03 | cmv3es0h50026wy06okpbm4ki | HARD |
| PS-L2-H04 | cmv3es0h60028wy06bo8b0li5 | HARD |

## Published bank and protected integrity

| Difficulty | Published | Per new attempt |
| --- | ---: | ---: |
| EASY | 20 | 5 |
| MEDIUM | 16 | 4 |
| HARD | 4 | 1 |
| Total | 40 | 10 |

- Runtime `reviewedBankReady` passed for the published pool. Every published question has the approved content, grading policy and review timestamp.
- Coin balance remains **700 across 8 users**. Complete user-row hashes also match, so individual balances are preserved.

| Protected table | Before | After | Complete-row hash |
| --- | ---: | ---: | --- |
| _prisma_migrations | 9 | 9 | Unchanged |
| boss_attempt_questions | 20 | 20 | Unchanged |
| boss_attempts | 2 | 2 | Unchanged |
| boss_checkpoints | 1 | 1 | Unchanged |
| boss_progress | 1 | 1 | Unchanged |
| boss_questions | 20 | 20 | Unchanged |
| coin_conquest_claims | 6 | 6 | Unchanged |
| coin_transactions | 14 | 14 | Unchanged |
| level_attempt_questions | 120 | 120 | Unchanged |
| level_attempts | 12 | 12 | Unchanged |
| level_progress | 15 | 15 | Unchanged |
| levels | 5 | 5 | Unchanged |
| tenses | 1 | 1 | Unchanged |
| todos | 1 | 1 | Unchanged |
| users | 8 | 8 | Unchanged |

- Level 1 and Levels 3–5 questions were compared row-for-row and are unchanged. Boss data, Coin configuration, progress, stars, claims, transactions and historical snapshots are unchanged.

## Tests and builds

- Write-enabled tests targeted **localhost:5432/todo_app_coin_test_20261011044851**. The runner checks the actual database name; publication/gameplay suites separately enforce isolation. No test fixtures were written to `todo_app`.
- Full backend regression: **25 suites / 281 tests passed** (`node .local-backups/run-isolated-jest.js`).
- Level 2 tests verify 5 EASY / 4 MEDIUM / 1 HARD, randomized sampling with no repeat across the two recent draws when possible, stable resume, multi-word/case/whitespace/apostrophe grading, explicit contractions, rejection of incomplete/wrong-order answers, private active payloads, completed review and immutable snapshots.
- First Level 2 perfect earns **15 Coin**; subsequent perfect/repeated submission earns **0 additional Coin**, with exactly one claim and ledger entry. Existing Level 1, Boss and Coin Economy regression suites pass.
- Publisher tests verify conflict rejection, baseline-drift rejection, preservation of active/completed snapshots, safe unpublication of synthetic teaching fixtures, idempotency and rollback.
- Frontend: **6 tests passed**. Backend and frontend production builds passed.
- `prisma validate`, `prisma migrate status` (nine migrations, up to date), and `git diff --check` passed.
- Frontend esbuild initially encountered sandbox filesystem restrictions; tests/build passed when rerun with the required execution approval. An existing non-failing inline SVG resolution warning remains.
- The full regression/build run completed before applying the already-tested publisher. Post-publication checks were read-only and verified the committed database state.

## Evidence files and final boundary

- `.local-backups/level2-publication-plan.json` — exact dry run, migration byte evidence, baseline table hashes and question rows.
- `.local-backups/level2-publication-plan.json.backup.json` — verified backup/restore receipt.
- `.local-backups/level2-publication-plan.json.result.json` — committed plan and post-write state.
- `.local-backups/level2-publication-plan.json.verified.json` — independent read-only post-publication comparison and zero pending writes.
- No unresolved automated failures. Local browser acceptance remains the next review step; no real-user Level 2 gameplay was performed during publication.
- No reset, historical deletion, migration-history edits, commits, pushes, deployment or Level 3 work. Stopped for final review.
