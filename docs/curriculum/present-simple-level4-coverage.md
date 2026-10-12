# Present Simple Level 4 — coverage and contract

Date: 2026-10-13. Unpublished draft. Independent review: 38 approved as written; M08/M11 wording corrections applied and validated. Separate publication approval pending. JSON SHA-256: `bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7`.

| Difficulty | Codes | Questions | Blanks each | Bank tokens each | Bank blanks | Per attempt | Attempt blanks | Completed words |
|---|---|---:|---:|---:|---:|---:|---:|---|
| EASY | PS-L4-E01–E08 | 8 | 2 | 4 | 16 | 2 | 4 | 15–21 |
| MEDIUM | PS-L4-M01–M16 | 16 | 3 | 6 | 48 | 4 | 12 | 21–30 |
| HARD | PS-L4-H01–H16 | 16 | 4 | 8 | 64 | 4 | 16 | 34–44 |
| Total | 40 unique stable codes | 40 | — | — | 128 | 10 | 32 | — |

Word counts use whitespace-separated tokens in completed passages, excluding prompts and explanations. There are 256 source bank tokens, including 128 answers and 128 distractor tokens.

## Final editorial corrections

- PS-L4-M08 now asks “What time does the school bus arrive on our street?” The remaining passage, bank and key `[1,5,2]` (does; stops; wait) are unchanged. The Vietnamese explanation names arrive as the base verb after does.
- PS-L4-M11 now says “She borrows her sister's crayons instead, so she ...”. The bank and key `[5,3,4]` (Does; doesn't; shares) are unchanged. The Vietnamese explanation connects borrowing the crayons to not needing a new box.
- Only those two question objects changed, at six JSON field paths. The other 38 complete question records, all 40 codes, every bank, key, difficulty, cue, prompt and publication flag are preserved.
- Coverage is unchanged: 40 questions, 128 blanks, 8/16/16 tiers and 2/4/4 per attempt. Completed-passage word ranges remain 15–21 / 21–30 / 34–44. Original JSON approval flags are preserved authoring metadata; they do not override the independent review reported above or authorize publication.

## Topic coverage

| Topic | EASY | MEDIUM | HARD | Total |
|---|---:|---:|---:|---:|
| SCHOOL | 2 | 5 | 5 | 12 |
| HOBBIES | 2 | 3 | 3 | 8 |
| FAMILY | 2 | 2 | 3 | 7 |
| DAILY_ROUTINES | 1 | 3 | 2 | 6 |
| DAILY_LIFE | 1 | 3 | 3 | 7 |

## Question inventory

| Code | Difficulty | Passage | Primary focus | Answers in blank order |
|---|---|---|---|---|
| PS-L4-E01 | EASY | Packing for school | SUBJECT_VERB_AGREEMENT | packs; walks |
| PS-L4-E02 | EASY | Drawing and reading | SUBJECT_VERB_AGREEMENT | read; draws |
| PS-L4-E03 | EASY | After breakfast | SUBJECT_VERB_AGREEMENT | washes; dries |
| PS-L4-E04 | EASY | English songs | SUBJECT_VERB_AGREEMENT | studies; enjoys |
| PS-L4-E05 | EASY | Our art club | BE_AGREEMENT | am; are |
| PS-L4-E06 | EASY | Outdoor toys | HAVE_HAS | has; ride |
| PS-L4-E07 | EASY | Helping Dad | LEXICAL_DO | does; help |
| PS-L4-E08 | EASY | A walk in the park | BASE_VERB | go; runs |
| PS-L4-M01 | MEDIUM | A lunch without meat | DO_DOES_NEGATIVE | doesn't; has; bring |
| PS-L4-M02 | MEDIUM | Our evening jobs | DO_DOES_NEGATIVE | don't; cooks; wash |
| PS-L4-M03 | MEDIUM | Ready for class | BE_NEGATIVE | isn't; arrives; are |
| PS-L4-M04 | MEDIUM | The chess club | DO_DOES_QUESTIONS | Does; meets; practise |
| PS-L4-M05 | MEDIUM | Walking to school | DO_DOES_QUESTIONS | Do; carries; is |
| PS-L4-M06 | MEDIUM | A place for books | WH_QUESTIONS | does; puts; are |
| PS-L4-M07 | MEDIUM | Making toy cars | WH_QUESTIONS | do; build; has |
| PS-L4-M08 | MEDIUM | The school bus | WH_QUESTIONS | does; stops; wait |
| PS-L4-M09 | MEDIUM | A quiet reading corner | FREQUENCY_ADVERBS | usually reads; is always; keeps |
| PS-L4-M10 | MEDIUM | A quiet garden | FREQUENCY_ADVERBS | never play; works; is often |
| PS-L4-M11 | MEDIUM | Sharing drawing tools | DO_DOES_QUESTIONS | Does; doesn't; shares |
| PS-L4-M12 | MEDIUM | My school bag | BE_QUESTIONS | Is; has; carry |
| PS-L4-M13 | MEDIUM | Fresh air in class | WH_QUESTIONS | are; feels; opens |
| PS-L4-M14 | MEDIUM | Getting to music lessons | DO_DOES_NEGATIVE | doesn't; drive; takes |
| PS-L4-M15 | MEDIUM | Looking after teeth | FREQUENCY_ADVERBS | brushes; does not; are |
| PS-L4-M16 | MEDIUM | The library list | WHO_SUBJECT_QUESTION | checks; writes; is |
| PS-L4-H01 | HARD | Classroom fish | ONE_OF | feeds; clean; Does; is |
| PS-L4-H02 | HARD | Bags on the rack | EACH | has; are; don't; checks |
| PS-L4-H03 | HARD | Art supplies | HEAD_NOUN | belongs; are; doesn't; does |
| PS-L4-H04 | HARD | A small family garden | COMPOUND_SUBJECT | share; grows; usually visits; are |
| PS-L4-H05 | HARD | Watching tennis | HEAD_NOUN | play; watches; does; doesn't |
| PS-L4-H06 | HARD | A bakery near home | HAVE_HAS | has; buy; is always; doesn't |
| PS-L4-H07 | HARD | Choosing library books | WH_QUESTIONS | do; chooses; helps; are |
| PS-L4-H08 | HARD | Different keys | WH_QUESTIONS | is; hang; doesn't; keeps |
| PS-L4-H09 | HARD | Before the first lesson | CLAUSE_SUBJECT_TRACKING | usually checks; are always; doesn't; bring |
| PS-L4-H10 | HARD | Getting to the sports centre | HAVE_HAS | have; doesn't; walks; does |
| PS-L4-H11 | HARD | Homework in a busy house | HEAD_NOUN | does; play; is; don't |
| PS-L4-H12 | HARD | Water bottles for a walk | EACH | Does; have; doesn't; checks |
| PS-L4-H13 | HARD | Lunchtime games | WHO_SUBJECT_QUESTION | leads; knows; does; are |
| PS-L4-H14 | HARD | Saturday jobs | CLAUSE_SUBJECT_TRACKING | are; cooks; doesn't; do |
| PS-L4-H15 | HARD | A friendly football team | FREQUENCY_ADVERBS | never shouts; are often; helps; doesn't |
| PS-L4-H16 | HARD | Music at our cousins' house | EACH | has; practise; does; is |

## Targeted grammar coverage

Tags identify targeted skills, not every grammar feature in incidental fixed text. Tags overlap; totals must not be summed as question counts. Every passage contains multiple connected Present Simple sentences. Agreement appears throughout; explicit tags distinguish its forms and more complex subject structures.

| Skill | EASY | MEDIUM | HARD | Total | Codes |
|---|---:|---:|---:|---:|---|
| BASE_AFTER_AUXILIARY | 0 | 1 | 0 | 1 | PS-L4-M11 |
| BASE_VERB | 4 | 2 | 2 | 8 | PS-L4-E02, PS-L4-E06, PS-L4-E07, PS-L4-E08, PS-L4-M01, PS-L4-M12, PS-L4-H06, PS-L4-H11 |
| BE_AGREEMENT | 1 | 5 | 8 | 14 | PS-L4-E05, PS-L4-M03, PS-L4-M05, PS-L4-M06, PS-L4-M15, PS-L4-M16, PS-L4-H01, PS-L4-H02, PS-L4-H03, PS-L4-H07, PS-L4-H11, PS-L4-H13, PS-L4-H14, PS-L4-H16 |
| BE_NEGATIVE | 0 | 1 | 0 | 1 | PS-L4-M03 |
| BE_QUESTIONS | 0 | 2 | 1 | 3 | PS-L4-M12, PS-L4-M13, PS-L4-H08 |
| CLAUSE_SUBJECT_TRACKING | 0 | 0 | 2 | 2 | PS-L4-H09, PS-L4-H14 |
| COMPOUND_SUBJECT | 0 | 0 | 1 | 1 | PS-L4-H04 |
| DO_DOES_NEGATIVE | 0 | 5 | 11 | 16 | PS-L4-M01, PS-L4-M02, PS-L4-M11, PS-L4-M14, PS-L4-M15, PS-L4-H02, PS-L4-H03, PS-L4-H05, PS-L4-H06, PS-L4-H08, PS-L4-H09, PS-L4-H10, PS-L4-H11, PS-L4-H12, PS-L4-H14, PS-L4-H15 |
| DO_DOES_QUESTIONS | 0 | 6 | 7 | 13 | PS-L4-M04, PS-L4-M05, PS-L4-M06, PS-L4-M07, PS-L4-M08, PS-L4-M11, PS-L4-H01, PS-L4-H03, PS-L4-H05, PS-L4-H07, PS-L4-H12, PS-L4-H13, PS-L4-H16 |
| EACH | 0 | 1 | 5 | 6 | PS-L4-M07, PS-L4-H02, PS-L4-H04, PS-L4-H07, PS-L4-H12, PS-L4-H16 |
| FREQUENCY_ADVERBS | 0 | 3 | 4 | 7 | PS-L4-M09, PS-L4-M10, PS-L4-M15, PS-L4-H04, PS-L4-H06, PS-L4-H09, PS-L4-H15 |
| FREQUENCY_AFTER_BE | 0 | 2 | 3 | 5 | PS-L4-M09, PS-L4-M10, PS-L4-H06, PS-L4-H09, PS-L4-H15 |
| FREQUENCY_BEFORE_VERB | 0 | 2 | 3 | 5 | PS-L4-M09, PS-L4-M10, PS-L4-H04, PS-L4-H09, PS-L4-H15 |
| HAVE_HAS | 1 | 3 | 5 | 9 | PS-L4-E06, PS-L4-M01, PS-L4-M07, PS-L4-M12, PS-L4-H02, PS-L4-H06, PS-L4-H10, PS-L4-H12, PS-L4-H16 |
| HEAD_NOUN | 0 | 0 | 4 | 4 | PS-L4-H03, PS-L4-H05, PS-L4-H11, PS-L4-H15 |
| LEXICAL_DO | 1 | 0 | 2 | 3 | PS-L4-E07, PS-L4-H11, PS-L4-H14 |
| ONE_OF | 0 | 0 | 2 | 2 | PS-L4-H01, PS-L4-H10 |
| SUBJECT_TRACKING | 4 | 7 | 11 | 22 | PS-L4-E01, PS-L4-E03, PS-L4-E04, PS-L4-E08, PS-L4-M02, PS-L4-M04, PS-L4-M06, PS-L4-M09, PS-L4-M11, PS-L4-M14, PS-L4-M16, PS-L4-H01, PS-L4-H02, PS-L4-H04, PS-L4-H05, PS-L4-H07, PS-L4-H08, PS-L4-H10, PS-L4-H12, PS-L4-H13, PS-L4-H15, PS-L4-H16 |
| SUBJECT_VERB_AGREEMENT | 6 | 6 | 0 | 12 | PS-L4-E01, PS-L4-E02, PS-L4-E03, PS-L4-E04, PS-L4-E06, PS-L4-E07, PS-L4-M02, PS-L4-M04, PS-L4-M08, PS-L4-M10, PS-L4-M13, PS-L4-M14 |
| THIRD_PERSON_ES | 1 | 1 | 0 | 2 | PS-L4-E03, PS-L4-M15 |
| THIRD_PERSON_IES | 2 | 1 | 0 | 3 | PS-L4-E03, PS-L4-E04, PS-L4-M05 |
| THIRD_PERSON_S | 3 | 2 | 0 | 5 | PS-L4-E01, PS-L4-E02, PS-L4-E08, PS-L4-M03, PS-L4-M16 |
| VOWEL_Y | 1 | 0 | 0 | 1 | PS-L4-E04 |
| WHO_OBJECT_QUESTION | 0 | 0 | 1 | 1 | PS-L4-H13 |
| WHO_SUBJECT_QUESTION | 0 | 1 | 1 | 2 | PS-L4-M16, PS-L4-H13 |
| WH_QUESTIONS | 0 | 4 | 6 | 10 | PS-L4-M06, PS-L4-M07, PS-L4-M08, PS-L4-M13, PS-L4-H03, PS-L4-H05, PS-L4-H07, PS-L4-H08, PS-L4-H10, PS-L4-H16 |

WH coverage includes Where (M06, H03, H08, H16), What (M07), What time (M08), Why (M13, H05, H10), When (H07), and subject/object Who (M16, H13). H10 also tests do-support through its WH question. Frequency is both contextual (e.g. M15, H08) and directly assessed as whole ordered phrases (M09, M10, H04, H06, H09, H15). Have/has is tested affirmatively and appears after Does in M11/H01. Negatives distinguish lexical do-support from be (M03); forms are selected from tokens rather than typed.

## Difficulty and progression from approved Levels 1–3

- Level 1 uses four-option sentence completion. Level 2 requires typed forms or complete fragments with explicit lexical, polarity and word-order constraints. Level 3 matches complete contexts to forms/fragments and includes subject tracking. Level 4 reuses those approved grammar conventions inside coherent passages and a shared single-use bank.
- EASY uses two local form decisions with familiar subjects and short routines. MEDIUM adds three linked decisions, question/negative/be contrasts, WH structures or controlled adverb placement. HARD combines four decisions with each/one-of, modified subject heads, pronoun reference, subordinate clauses, or mixed question and negative structures.
- Hardness is an editorial classification, not a measured learner result. Four blanks alone do not establish HARD; each HARD passage combines multiple rules across connected sentences. Selection with lemma cues can be easier than Level 2 written production, so Level 4 is not claimed to be harder on every dimension.
- Near-pattern families are deliberate: E05/M03/M12/H08 contrast be statements, negatives and questions; M04/M06/M07/M08/H07/H13 vary subjects and question roles; M09/M10/H04/H06/H09/H15 contrast frequency with lexical verbs and be; H01/H02/H04/H07/H10/H12/H16 revisit quantifiers with different contexts. Complete passages differ; no exact completed sentence collision was found against the inspected Level 1–3 sources.
- One shared bank creates elimination shortcuts. Twice as many tokens as blanks leaves distractors even after all correct choices. Every blank remains independently constrained by its printed cue and syntax. The draft avoids cross-blank answer dependencies and repeated identical answer tokens.

## Actual schema mapping

- `Question.code`: stable PS-L4-* editorial identity; no database IDs allocated. A later approved importer must supply the actual Level 4 `levelId` and `order`, preserving unrelated and historical rows.
- `Question.type = CLOZE`; `difficulty = EASY | MEDIUM | HARD`; `prompt` carries Vietnamese instructions and cues.
- Runtime `payload.segments: string[]` contains all fixed English in order. The UI inserts one blank between adjacent segments; blank count is `segments.length - 1`. Literal blank markers and a legacy `blanks` object are not stored.
- Runtime `payload.bank: string[]` contains single-word or multiword tokens. `correctAnswer: number[]` stores one zero-based bank index for each blank in passage order. Every correct index is distinct.
- `payload.explanation` is one Vietnamese string with an answer and rationale per blank, separated by newlines. This is the existing review field.
- `payload.metadata` contains editorial title/topic/skills, difficulty rationale, cues, contrast tokens and per-blank rationales. This follows the existing JSON metadata convention, adds no runtime format, and is not interpreted by Cloze grading. There is no new accepted-answer format, policy or schema migration.
- All publication flags remain false and all reviewedAt values null. Metadata is an authoring record, not publication authorization.

## Grading, snapshots and UI

The existing non-FILL_BLANK grader compares serialized answer arrays exactly. A different index sequence is wrong; there is no token-text equivalence, alternative key set or partial credit. One wrong blank loses the whole passage's ten points. The score remains ten questions times ten points; no pass score or reward settings were changed or read from a database.

`snapshotQuestion` validates Cloze shape, unique answer indices and index range; shuffles the bank; remaps the key; and retains segments plus explanation. Segment order never changes. Only segments/bank are returned in active normal-attempt payloads. Review exposes the saved key and explanation on completion. Editorial metadata is dropped from Cloze snapshots, so rationales needed by learners are fully included in explanation. A saved attempt uses its saved bank positions rather than source draft positions.

The UI selects a token then a blank, or a blank then a token. Used tokens become unavailable. A filled blank can be cleared before the passage is complete. Normal play saves the complete array on the final fill and locks the question; partial Cloze choices are only component state. The inspected Level 3 partial-draft persistence is Matching-specific. Refresh may lose incomplete Cloze choices. The review shows numbered blanks, the saved bank, and textual submitted/correct answers; it does not render an inline filled correction.

## Sampling

Existing `LEVEL_QUOTAS[4]` is exactly `{ EASY: 2, MEDIUM: 4, HARD: 4 }`. No sampling change is required. A valid reviewed bank needs at least 40 published, reviewed, coded CLOZE rows and enough rows for each tier. This draft intentionally fails that publication gate.

The sampler selects without replacement within each attempt and prefers questions absent from the two latest completed attempts, then relaxes the older exclusion before the newest. Each tier has four complete draws worth of content. Even if both recent draws are disjoint, two draws worth remain unseen: 4 EASY / 8 MEDIUM / 8 HARD. It can therefore avoid both recent attempts with this intact bank. This does not guarantee every item is seen before any repeat, and does not guarantee a topic/skill mix within one attempt. Final question order is shuffled rather than EASY-to-HARD.

## Publication boundary

Core Cloze rendering, grading, snapshots and the 2/4/4 sampler support this draft without engine changes. The requested independent-review corrections are complete. Before publication, obtain separate publication approval, confirm the live Level 4 target and current engine, and address or explicitly exclude the legacy teaching-path explanation exposure documented in the editorial file. No publisher, migration, seed, API request or database connection was created or run.

