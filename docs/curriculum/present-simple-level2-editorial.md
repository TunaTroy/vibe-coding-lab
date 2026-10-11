# Present Simple Level 2 — editorial findings and verification

Status: **DRAFT_AWAITING_EDITORIAL_APPROVAL**. The independent review approved 38 questions and requested two corrections. Both corrections are now implemented and validated; final publication approval is still pending. No Level 2 publication command or seed hook was added.

## Final editorial corrections — 2026-10-11

- **PS-L2-M16:** prompt now reads “Hỏi về một người duy nhất mở cửa lớp mỗi sáng. Điền một từ: dạng hiện tại đơn của open.” The explanation and grammar cue explicitly identify one person as the singular subject of the who-question, explain `open` → `opens`, and distinguish a subject question from do/does inversion. Sentence remains `Who ___ the classroom door every morning?`; canonical answer and sole accepted answer remain `opens`; MEDIUM and `WHO_SUBJECT_QUESTION` are preserved.
- **PS-L2-H03:** replaced the single-auxiliary task with the exact requested prompt: “Dùng do, the children và put để hoàn thành câu hỏi Where ở hiện tại đơn. Sắp xếp các từ đúng thứ tự, không thêm từ khác hoặc dùng phủ định.” Sentence is now `When the lesson ends, where ___ their books?`; canonical answer and sole accepted answer are `do the children put`. HARD and `TWO_CLAUSE_WH_SUBJECT` are preserved. The Vietnamese explanation and cue cover the separate clause subjects, plural agreement, auxiliary–subject–base-verb order and the requirement to fill the whole phrase.
- **PS-L2-E03:** unchanged. “Lily studies five new English words each day” is grammatical and sufficiently natural; no clear improvement justified changing an approved item.
- Compared the final JSON with the saved pre-correction draft: only M16 and H03 question objects changed. The other 38 questions, IDs, difficulty distribution and 5/4/1 quota are unchanged. Exported the Markdown review and coverage again from the corrected JSON.
- Added a real-grader regression for H03: accepts uppercase and repeated whitespace; rejects the old `do` answer, wrong order, wrong auxiliary agreement, an inflected `puts`, and negation. The disposable-database integration test deterministically submits H03 and checks its saved canonical answer, accepted set and review verdict.
- These corrections change draft content, export documentation and tests only. No runtime grading, frontend, Level 1, Boss or Coin rule was changed in this correction pass.

## Scope and inspected implementation

- Prisma `Question` stores `code`, `difficulty`, `type`, `prompt`, `payload: Json`, `correctAnswer: Json`, `published` and `reviewedAt`. Attempt question snapshots store their own payload and answer. No schema change is needed.
- `LevelAttemptService` already has the required Level 2 quota: 5 EASY / 4 MEDIUM / 1 HARD. Its anti-repeat logic and snapshot creation remain in place.
- The original normal-attempt grader used JSON equality, even for fill answers. Frontend trimming/lowercasing did not handle contractions, curly apostrophes or repeated internal spaces.
- The fill input supports a string, including a phrase. Its label now says a word or phrase may be entered. The review page supports a canonical string; it now also displays explicit alternatives after completion.
- The Level 1 publisher validates a bank, adds stable codes, refuses conflicting content, preserves legacy rows and snapshots, and requires a separate apply command. Level 2 follows its content conventions, but only an offline validator/exporter was created.
- The existing Level 1 verification script writes fixtures to `todo_app` and contains pre-Coin-V1 reward assertions. It was inspected, not executed or changed. All write-enabled verification in this task used the disposable database.

## Pass A — grammar, accuracy, naturalness and age

Reviewed all 40 complete sentences with their canonical answer and each accepted alternative inserted. Assumed school-age beginners; the project did not specify an exact age band. Contexts use school, family, pets, meals, transport and routines.

| Scope | Review and outcome |
| --- | --- |
| E01–E08 | Checked -s, -es after -ch/-sh, consonant + y, vowel + y, and plural base forms. Each prompt supplies the intended verb so a different lexical verb cannot also answer the question. |
| E09–E12 | Checked I/am, singular/is, plural/are and you/are. The single-word instruction avoids subject-contraction rewrites. |
| E13–E16 | Checked have/has with both possession and meals. Explained the actual subject rather than the number of objects. |
| E17–E18 | Checked Do/Does + subject + base verb. Restricted the task to a question without negation; otherwise Don't/Doesn't could make a grammatical but unintended question. |
| E19–E20 | Checked goes and does. Replaced the vague “a short exercise” in E20 with “a spelling exercise” to give do a clear school context. |
| M01–M05 | Checked every full negative and contraction. Included both grammatical equivalents; explained why the base form follows does and why be does not take do-support. |
| M06–M10 | Checked yes/no and WH word order, subject number and base verbs after does. M10 explicitly explains that the final s in singular bus does not make it plural. |
| M11–M12 | Checked adverb position together with verb agreement. Cues specify the target position to remove the ambiguity of alternative emphatic orders. |
| M13–M16 | Checked head-noun agreement, each + singular, be inversion and who as subject. Glossed face as “hướng ra” so vocabulary does not obscure the grammar task. |
| H01–H04 | Checked both clauses separately. H01 separates one from children/others; H02 separates boy from sisters and requires does + have; H03 separates a time clause from the main WH question; H04 contrasts frequency-adverb position with an ordinary verb and be. |

All sentences use present simple. No answer depends on knowing an advanced tense, an unusual idiom, external facts, or a regional collective-noun agreement convention. `Water` in H01 is glossed as “tưới nước”. Vietnamese explanations identify the controlling subject and relevant rule rather than merely repeat the answer.

## Pass B — ambiguity, difficulty, duplicates, accepted answers and coverage

Reviewed all 40 again against the answer sets, difficulty labels, Level 1 bank and actual grading/review behavior.

| Finding | Fix or decision |
| --- | --- |
| A blank without a supplied verb permits multiple lexical answers. | Every task supplies its target verb or exact words, including the four question-building tasks. Each payload contains exactly one `___`; the prompt does not introduce a second blank. |
| M06, M08 and M15 were too close to EASY when only an auxiliary was missing. | Revised them to require an entire correctly ordered question fragment: `do your parents cook`, `does your aunt work`, and `are your two best friends`. The prompts prohibit extra words and negation. |
| Possessive have has legitimate variants such as have-got constructions. | M03 and H02 explicitly require do-support. Their accepted sets include the full and contracted do-negative. Single-word have tasks explicitly require one word. |
| Adverbs can occur in more than one grammatical position. | M11 requests the adverb before the ordinary verb; M12/H04 request it after be. Other orders are rejected because they do not follow this explicit task constraint, not because all such orders are universally ungrammatical. |
| Different negative spellings can express the same answer. | M01–M05 and H02 each list two equivalents. The other 34 questions each have one normalized form. Total: 46 explicit accepted strings. Case/space/apostrophe variants do not need duplicate entries. |
| Exact JSON equality rejected legitimate answer variants. | Added the opt-in `FILL_BLANK_EXACT_V1` policy in snapshot metadata. It normalizes NFC, case, whitespace and common apostrophes, then compares the entire string with an explicit whitelist. No spelling repair, stemming, punctuation stripping or fuzzy matching. |
| Changing the global grader could reinterpret historical results. | Only tagged normal-level fill snapshots use the new policy. Untagged historical fills and other question types retain exact comparison. Boss grading and Coin Economy logic are unchanged. |
| Hidden metadata could expose alternatives before submission. | Active API payload remains `{ sentence }`; review, accepted answers, canonical answers, explanations and metadata stay hidden. Tests cover start, get, saved answers and tampered requests. |
| The result modal recounted correct answers by comparing strings with the canonical answer. | Changed the modal and review count to use saved server `isCorrect` verdicts. An accepted contraction now counts correctly, even when it differs from the canonical full form. |
| Bank edits could change how an in-progress attempt is graded. | The policy, alternatives and explanation are part of the saved payload. An integration test changes the bank after start and confirms the original snapshot still grades and reviews correctly. |
| Repeated forms may look like duplicate questions. | No duplicate stable codes or normalized sentences within Level 2; no copied full sentences from Level 1. Repeated have/be and spelling rules are intentional practice with different subjects and structures. Reused instruction prompts are not duplicate questions. |
| Level 1 already includes complex subjects and two-clause items. | Level 2 adds written production without options, explicit negative phrases/contractions, be forms, WH/subject questions and adverb placement; 4 MEDIUM + 1 HARD occur in every attempt. This design increases the required production and rule combination. Actual perceived difficulty still needs learner feedback. |

## Stable IDs and schema compatibility

- Editorial IDs are `PS-L2-E01`–`PS-L2-E20`, `PS-L2-M01`–`PS-L2-M16`, `PS-L2-H01`–`PS-L2-H04` in `Question.code`. No database `Question.id` is assigned by this draft export.
- Canonical answers remain strings in `correctAnswer`, preserving existing review compatibility.
- `payload.acceptedAnswers` includes the canonical answer first, then any genuine alternative.
- `payload.explanation` is Vietnamese. `payload.metadata` contains `schemaVersion`, `grammarSkill`, `grammarCue` and `gradingPolicy`.
- The bank remains `published: false`, with no `reviewedAt` timestamp. The draft validator refuses `published: true` or an approved review status.

## Verification

The test bank was loaded only as synthetic fixtures under a distinct test tense in `todo_app_coin_test_20261011044851`; it was not published to the real PRESENT_SIMPLE Level 2. The runner verifies the actual connected database name before Jest, and the new integration suite separately checks the URL and `current_database()` before writing fixtures.

| Check | Result |
| --- | --- |
| Draft validation and Level 2 tests | 48 tests passed within the full suite: all 40 questions, canonical/alternative answers, normalization, wrong-answer rejection, duplicate and shape checks, sampler quotas, privacy and API snapshots, including the corrected H03 phrase. |
| Full backend regression | 21 suites / 218 tests passed with `node .local-backups/run-isolated-jest.js` from the repository root. Includes Level 1 publication fixtures, existing LevelAttempt flows, Boss and Coin Economy V1. |
| Backend build | `npm.cmd run build` passed. |
| Frontend tests | `npm.cmd test`: 6 passed, including completed-review alternatives and counting the server verdict instead of comparing canonical text. |
| Frontend production build | `npm.cmd run build` passed. Existing non-failing inline SVG resolution warning remains. |
| Prisma schema | `npx.cmd prisma validate` passed; no schema edits or migrations. |
| Local browser (original draft verification) | Previously passed with local components and test content: active answer stays hidden, a phrase saves on blur, completed review shows both accepted forms, and the result counts 10/10 with +15 Coin. No API or database requests in that browser check. Not rerun for these content-only corrections; frontend tests and build were rerun and passed. |
| Draft export | Offline validator/exporter produced the complete Markdown review and grammar coverage report from the JSON. |
| Local database preservation | Before/after read-only hashes and counts match for users, balances, ledger, claims, Level/Boss progress, Level/Boss attempts and all 90 question rows. `todo_app` content was not changed. |
| Working tree whitespace | `git diff --check` passed. |

The frontend's esbuild commands initially failed because the sandbox denied directory access. The same tests/builds passed outside that sandbox with the requested execution approval. The existing non-failing inline SVG build warning remains; there are no failing tests or builds.

Current correction-pass database evidence is retained locally in `.local-backups/level2-corrections-before.json`, `level2-corrections-after.json`, `level2-corrections-content-before.json` and `level2-corrections-content-after.json`. Counts and hashes match. The original JSON for the two-question-only comparison is `.local-backups/level2-final-corrections-original.json`. No current task command applied a migration, seeded the real database, committed, pushed or deployed anything.

No unresolved automated-check failures remain. The independent review and requested corrections are recorded above. Final publication approval and learner feedback are still pending.

## Files and review boundary

- `docs/curriculum/present-simple-level2-draft.json` — canonical 40-question draft.
- `docs/curriculum/present-simple-level2-review.md` — every question, answer set, explanation, difficulty and grammar tag in reading order.
- `docs/curriculum/present-simple-level2-coverage.md` — counts, skill mapping, comparison with Level 1, sampling, grading and schema mapping.
- `docs/curriculum/present-simple-level2-editorial.md` — this two-pass review, fixes and test results.

Export command from the backend directory: `node -r ts-node/register prisma/exportPresentSimpleLevel2Draft.ts`. It reads JSON and writes Markdown only; it has no database connection or publication operation.

Stopped for final publication approval. Publication, seeding, migrations, commits, pushes and deployment are outside this task.
