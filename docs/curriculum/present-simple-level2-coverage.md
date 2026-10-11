# Present Simple Level 2 — coverage and integration report

Status: draft awaiting editorial approval. This export does not publish questions.

| Difficulty | Bank | Per attempt | Share of bank |
| --- | ---: | ---: | ---: |
| EASY | 20 | 5 | 50% |
| MEDIUM | 16 | 4 | 40% |
| HARD | 4 | 1 | 10% |

| Grammar skill | Count | Stable codes |
| --- | ---: | --- |
| THIRD_PERSON_S | 1 | PS-L2-E01 |
| THIRD_PERSON_ES | 2 | PS-L2-E02, PS-L2-E05 |
| THIRD_PERSON_IES | 2 | PS-L2-E03, PS-L2-E06 |
| THIRD_PERSON_VOWEL_Y | 1 | PS-L2-E04 |
| BASE_FORM_PLURAL | 2 | PS-L2-E07, PS-L2-E08 |
| BE_AM | 1 | PS-L2-E09 |
| BE_IS | 1 | PS-L2-E10 |
| BE_ARE | 2 | PS-L2-E11, PS-L2-E12 |
| HAVE_HAS | 2 | PS-L2-E13, PS-L2-E15 |
| HAVE_BASE | 2 | PS-L2-E14, PS-L2-E16 |
| YES_NO_DO | 1 | PS-L2-E17 |
| YES_NO_DOES | 1 | PS-L2-E18 |
| THIRD_PERSON_GO_DO | 2 | PS-L2-E19, PS-L2-E20 |
| NEGATIVE_DOES_BASE | 1 | PS-L2-M01 |
| NEGATIVE_DO_BASE | 1 | PS-L2-M02 |
| NEGATIVE_HAVE | 1 | PS-L2-M03 |
| NEGATIVE_BE | 2 | PS-L2-M04, PS-L2-M05 |
| QUESTION_PLURAL_SUBJECT | 1 | PS-L2-M06 |
| BASE_AFTER_DOES | 1 | PS-L2-M07 |
| WH_DOES | 1 | PS-L2-M08 |
| WH_BASE_AFTER_DOES | 1 | PS-L2-M09 |
| WH_FREQUENCY | 1 | PS-L2-M10 |
| FREQUENCY_BEFORE_LEXICAL_VERB | 1 | PS-L2-M11 |
| FREQUENCY_AFTER_BE | 1 | PS-L2-M12 |
| HEAD_NOUN_PLURAL | 1 | PS-L2-M13 |
| EACH_SINGULAR | 1 | PS-L2-M14 |
| BE_QUESTION_PLURAL | 1 | PS-L2-M15 |
| WHO_SUBJECT_QUESTION | 1 | PS-L2-M16 |
| TWO_CLAUSE_ONE_OF | 1 | PS-L2-H01 |
| TWO_CLAUSE_HEAD_NOUN_NEGATIVE | 1 | PS-L2-H02 |
| TWO_CLAUSE_WH_SUBJECT | 1 | PS-L2-H03 |
| TWO_CLAUSE_BE_FREQUENCY | 1 | PS-L2-H04 |

## Difficulty progression

- EASY: produce the verb form without answer options: -s/-es/-ies, vowel + y, base forms, be, have, routines and basic Do/Does.
- MEDIUM: construct full negatives, distinguish do-support from be, return to the base verb after does, form WH and subject questions, place a frequency adverb with a correctly inflected verb, and identify the head of a subject.
- HARD: apply those rules across two clauses, separating the relevant subject from nearby plural or singular nouns. H01 combines one-of agreement and contrasting clauses; H02 combines a modified singular subject, do-support and have; H03 separates a time clause from the main WH question and requires the complete auxiliary + plural subject + base verb fragment (do the children put); H04 contrasts adverb placement with a lexical verb and be.
- Final editorial corrections: M16 explicitly asks about one person, preserving singular opens and WHO_SUBJECT_QUESTION. H03 now requires the full question fragment, preserving TWO_CLAUSE_WH_SUBJECT. All difficulty counts, skill tags and quotas remain unchanged.
- Compared with Level 1, all answers must be produced rather than selected from four options; 5 of each 10 questions are MEDIUM/HARD. Level 1 already includes some complex subjects and clauses, so complexity alone is not a new skill. Level 2 adds written production, negative phrases/contractions, be forms, WH/subject-question structure and adverb positioning. Learner testing is still needed to confirm the experienced difficulty.

## Sampling and snapshots

- Existing LEVEL_QUOTAS[2] already equals 5 EASY / 4 MEDIUM / 1 HARD; no sampler change is needed.
- Existing sampler excludes the two most recent completed attempts when possible, then relaxes the older exclusion before the newest. Every tier has four complete draws available, so the 20/16/4 bank can avoid both recent draws.
- Sentence, accepted answers, policy version, grammar tag, cue and Vietnamese explanation live in payload JSON and are copied into attempt snapshots. Bank edits after start cannot alter those saved values.
- Active responses whitelist only payload.sentence for FILL_BLANK. Completed review exposes the saved answer set and explanation.

## Prisma and publication mapping

- Question.code = stable editorial code; Question.id remains the generated database identity at a future approved publication.
- Question.type = FILL_BLANK; difficulty = EASY/MEDIUM/HARD; correctAnswer remains a JSON string for existing review compatibility.
- payload = { sentence, acceptedAnswers, explanation, metadata: { schemaVersion: 1, grammarSkill, grammarCue, gradingPolicy: FILL_BLANK_EXACT_V1 } }.
- Draft has published=false and no reviewedAt timestamp. A future publication must follow the Level 1 additive, conflict-refusing pattern, map code within Level 2, and require explicit approval. No Level 2 publisher or seed hook was added.
- No Prisma schema change or migration is required. Historical untagged fill answers, Level 1, Boss grading and Coin Economy rules keep their existing behavior.

## Answer policy

- Normalize Unicode NFC, trim surrounding whitespace, collapse internal whitespace, lowercase, and map curly/modifier/fullwidth apostrophes to ASCII apostrophe.
- Match the entire normalized answer against the explicit saved acceptedAnswers list. Never remove punctuation, repair spelling, infer contractions, stem verbs, or accept extra words.
- Full and contracted negatives are explicitly listed. Have-negatives request do-support, excluding have-got constructions. Frequency tasks specify adverb position, excluding otherwise possible emphatic orders. Single-word tasks exclude emphatic do/does and have-got paraphrases.
- Review uses saved isCorrect and displays alternatives after completion. New grading policy is versioned so old snapshots are not silently reinterpreted.

