# Present Simple Level 3 — full Matching draft review

Draft metadata: **DRAFT_AWAITING_EDITORIAL_APPROVAL**. LEVEL 3 NOT PUBLISHED. Independent review reported by the user: **39 APPROVED; PS-L3-H07 required one correction, now applied**. H07 now reads “___ one of your sisters have a pet? Yes, she ___.” Final publication approval is pending.

All question rows still have published=false and reviewedAt=null. The per-question metadata lines below report the preserved draft flags, including independentApproval=false; they do not supersede the independent review result above. The other 39 question records and review sections are unchanged.

40 sets / 160 pairs: **12 EASY, 20 MEDIUM, 8 HARD**. Attempt quota: **3/5/2**, ten questions. Each set earns one whole question credit only when all four mappings are correct.

Draft SHA-256: `1b84fc6675c69d934a8c2d7a20bcae8cc848b6dc80ec0526b3cc9ecd05dd96b6`.

The source schema is left:string[], right:string[], correctAnswer:number[]. L1–L4 and R1–R4 below are editorial, one-based positions, not runtime pair IDs. JSON keys use zero-based positions. The server independently shuffles both columns and saves the remapped answer; these source labels are never sent as pairing hints. Slash-separated option parts fill blanks left to right. Parentheses supply the required verb, subject or polarity; they do not supply its inflected answer.

Every row was checked against all four options under the printed instructions. Each row and each column has exactly one valid mapping: 160 valid and 480 rejected combinations across 40 four-by-four audits. This is an internal linguistic judgment; numerical permutation tests separately verify key integrity.

## PS-L3-E01 — EASY

Grammar skill: **BASE_AND_S_AGREEMENT**. Tags: BASE_VERB, THIRD_PERSON_S, DAILY_ROUTINES.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** I ___ my school bag after dinner. (pack)
2. **L2:** Linh ___ her lunch box every morning. (pack)
3. **L3:** We ___ our desks on Fridays. (clean)
4. **L4:** Ben ___ his bike on Sundays. (clean)

**All right-side options (source order)**

1. **R1:** clean
2. **R2:** pack
3. **R3:** cleans
4. **R4:** packs

**Explicit correct mappings** — JSON: `[1,3,0,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | pack | I pack my school bag after dinner. | I dùng động từ nguyên mẫu pack. |
| L2 → R4 | packs | Linh packs her lunch box every morning. | Linh là một người: pack thêm -s. |
| L3 → R1 | clean | We clean our desks on Fridays. | We dùng clean, không thêm -s. |
| L4 → R3 | cleans | Ben cleans his bike on Sundays. | Ben là ngôi thứ ba số ít: cleans. |

**Matching audit:** PASS — Pack/clean is explicitly supplied; I/We require the base form and Linh/Ben require -s. No row needs elimination.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | YES | No | No | No |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E02 — EASY

Grammar skill: **ES_ENDINGS**. Tags: THIRD_PERSON_ES, BASE_VERB, DAILY_ROUTINES.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** My aunt ___ a cartoon with me on Saturdays. (watch)
2. **L2:** You ___ the birds from this window. (watch)
3. **L3:** The boys ___ their hands before lunch. (wash)
4. **L4:** My brother ___ his face every morning. (wash)

**All right-side options (source order)**

1. **R1:** watch
2. **R2:** washes
3. **R3:** watches
4. **R4:** wash

**Explicit correct mappings** — JSON: `[2,0,3,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R3 | watches | My aunt watches a cartoon with me on Saturdays. | Watch tận cùng -ch; my aunt số ít nên dùng watches. |
| L2 → R1 | watch | You watch the birds from this window. | You đi với watch nguyên mẫu. |
| L3 → R4 | wash | The boys wash their hands before lunch. | The boys số nhiều nên dùng wash. |
| L4 → R2 | washes | My brother washes his face every morning. | Wash tận cùng -sh; my brother số ít nên thêm -es. |

**Matching audit:** PASS — Watch/wash cues prevent semantic overlap. Singular subjects require -es; you and the boys require the base form.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | YES | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E03 — EASY

Grammar skill: **CONSONANT_Y_IES**. Tags: THIRD_PERSON_IES, BASE_VERB.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** Mai ___ her books in a backpack. (carry)
2. **L2:** They ___ water bottles to school. (carry)
3. **L3:** We ___ English after lunch. (study)
4. **L4:** My cousin ___ art on Tuesdays. (study)

**All right-side options (source order)**

1. **R1:** studies
2. **R2:** study
3. **R3:** carry
4. **R4:** carries

**Explicit correct mappings** — JSON: `[3,2,1,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | carries | Mai carries her books in a backpack. | Carry có phụ âm trước y; Mai số ít nên đổi y thành ies. |
| L2 → R3 | carry | They carry water bottles to school. | They dùng carry; không đổi y. |
| L3 → R2 | study | We study English after lunch. | We dùng study nguyên mẫu. |
| L4 → R1 | studies | My cousin studies art on Tuesdays. | Study có phụ âm trước y; my cousin số ít nên dùng studies. |

**Matching audit:** PASS — Carry/study cues separate the two verbs; number selects base versus -ies, not the spelling of the subject.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | No | YES | No | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E04 — EASY

Grammar skill: **VOWEL_Y_S**. Tags: THIRD_PERSON_S, VOWEL_Y, BASE_VERB.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** You ___ chess at lunchtime. (play)
2. **L2:** Nora ___ the piano every evening. (play)
3. **L3:** My friends ___ our music lessons. (enjoy)
4. **L4:** Leo ___ drawing animals. (enjoy)

**All right-side options (source order)**

1. **R1:** enjoy
2. **R2:** enjoys
3. **R3:** plays
4. **R4:** play

**Explicit correct mappings** — JSON: `[3,2,0,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | play | You play chess at lunchtime. | You dùng play nguyên mẫu. |
| L2 → R3 | plays | Nora plays the piano every evening. | Trước y trong play là nguyên âm a: thêm -s, không đổi y. |
| L3 → R1 | enjoy | My friends enjoy our music lessons. | My friends số nhiều nên dùng enjoy. |
| L4 → R2 | enjoys | Leo enjoys drawing animals. | Trước y trong enjoy là nguyên âm o: Leo enjoys. |

**Matching audit:** PASS — Play/enjoy retain y after a vowel. Each base form competes with its -s form; no -ies form is taught.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | YES | No | No | No |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E05 — EASY

Grammar skill: **BE_AM_IS_ARE**. Tags: BE_AGREEMENT.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** I ___ ready for school, and my bag ___ here. (be / be)
2. **L2:** I ___ in the kitchen, and my shoes ___ by the door. (be / be)
3. **L3:** Kim ___ at home, and her bike ___ outside. (be / be)
4. **L4:** We ___ in class, and our books ___ on the desks. (be / be)

**All right-side options (source order)**

1. **R1:** am / are
2. **R2:** am / is
3. **R3:** are / are
4. **R4:** is / is

**Explicit correct mappings** — JSON: `[1,0,3,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | am / is | I am ready for school, and my bag is here. | I am; my bag là số ít nên dùng is. |
| L2 → R1 | am / are | I am in the kitchen, and my shoes are by the door. | I am; my shoes số nhiều nên dùng are. |
| L3 → R4 | is / is | Kim is at home, and her bike is outside. | Kim và her bike đều số ít; mỗi chỗ dùng is. |
| L4 → R3 | are / are | We are in class, and our books are on the desks. | We và our books đều dùng are. |

**Matching audit:** PASS — Both be slots matter: am/is versus am/are checks the second subject, and is/is versus are/are checks both. Every clause has an explicit subject.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E06 — EASY

Grammar skill: **HAVE_AND_MAIN_DO**. Tags: HAVE_HAS, MAIN_VERB_DO, BASE_VERB.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** My sister ___ a red lunch box. (have)
2. **L2:** We ___ two short breaks each morning. (have)
3. **L3:** I ___ my homework before dinner. (do)
4. **L4:** Tom ___ a puzzle after school. (do)

**All right-side options (source order)**

1. **R1:** does
2. **R2:** has
3. **R3:** do
4. **R4:** have

**Explicit correct mappings** — JSON: `[1,3,2,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | has | My sister has a red lunch box. | Have đổi thành has với my sister số ít. |
| L2 → R4 | have | We have two short breaks each morning. | We đi với have. |
| L3 → R3 | do | I do my homework before dinner. | Do là động từ chính; I dùng do. |
| L4 → R1 | does | Tom does a puzzle after school. | Do là động từ chính; Tom số ít dùng does. |

**Matching audit:** PASS — Have/has and lexical do/does each have an agreement competitor. A pet or chore is not matched from world knowledge.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | No | No | YES | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E07 — EASY

Grammar skill: **GO_AND_READ_ROUTINES**. Tags: THIRD_PERSON_ES, THIRD_PERSON_S, BASE_VERB, DAILY_ROUTINES.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** Our teacher ___ to school by bus. (go)
2. **L2:** You ___ to the library on Mondays. (go)
3. **L3:** I ___ a comic before bed. (read)
4. **L4:** My dad ___ a story to me every night. (read)

**All right-side options (source order)**

1. **R1:** read
2. **R2:** goes
3. **R3:** reads
4. **R4:** go

**Explicit correct mappings** — JSON: `[1,3,0,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | goes | Our teacher goes to school by bus. | Our teacher số ít: go đổi thành goes. |
| L2 → R4 | go | You go to the library on Mondays. | You dùng go nguyên mẫu. |
| L3 → R1 | read | I read a comic before bed. | I dùng read, không thêm -s. |
| L4 → R3 | reads | My dad reads a story to me every night. | My dad số ít nên dùng reads. |

**Matching audit:** PASS — Go/read cues plus subject number uniquely select go/goes/read/reads. The daily time expressions do not identify the answer.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | YES | No | No | No |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E08 — EASY

Grammar skill: **NOUN_NUMBER_BASIC**. Tags: NOUN_NUMBER, THIRD_PERSON_S, BASE_VERB.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** The rabbits ___ carrots at lunchtime. (eat)
2. **L2:** The rabbit ___ a carrot after its nap. (eat)
3. **L3:** A little dog ___ near our gate. (sleep)
4. **L4:** Two little dogs ___ in the garden. (sleep)

**All right-side options (source order)**

1. **R1:** eats
2. **R2:** sleep
3. **R3:** eat
4. **R4:** sleeps

**Explicit correct mappings** — JSON: `[2,0,3,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R3 | eat | The rabbits eat carrots at lunchtime. | The rabbits số nhiều nên dùng eat. |
| L2 → R1 | eats | The rabbit eats a carrot after its nap. | The rabbit số ít nên dùng eats. |
| L3 → R4 | sleeps | A little dog sleeps near our gate. | A little dog số ít nên dùng sleeps. |
| L4 → R2 | sleep | Two little dogs sleep in the garden. | Two little dogs số nhiều nên dùng sleep. |

**Matching audit:** PASS — Rabbit/rabbits and dog/dogs are controlled number contrasts; eat/sleep cues rule out alternative meanings.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | YES | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E09 — EASY

Grammar skill: **SPELLING_FIX_TRY**. Tags: THIRD_PERSON_ES, THIRD_PERSON_IES, BASE_VERB.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** My uncle ___ old clocks. (fix)
2. **L2:** We ___ our toy cars together. (fix)
3. **L3:** I ___ a new puzzle each week. (try)
4. **L4:** Ana ___ a new game every Friday. (try)

**All right-side options (source order)**

1. **R1:** tries
2. **R2:** try
3. **R3:** fix
4. **R4:** fixes

**Explicit correct mappings** — JSON: `[3,2,1,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | fixes | My uncle fixes old clocks. | Fix tận cùng -x; my uncle số ít nên thêm -es. |
| L2 → R3 | fix | We fix our toy cars together. | We dùng fix nguyên mẫu. |
| L3 → R2 | try | I try a new puzzle each week. | I dùng try nguyên mẫu. |
| L4 → R1 | tries | Ana tries a new game every Friday. | Try có phụ âm trước y; Ana số ít nên đổi y thành ies. |

**Matching audit:** PASS — Fix versus try is supplied; the learner must distinguish -es, -ies and the unchanged base forms.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | No | YES | No | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E10 — EASY

Grammar skill: **PRONOUN_AND_HAVE_AGREEMENT**. Tags: HAVE_HAS, THIRD_PERSON_S, BASE_VERB.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** You ___ an English lesson on Thursday. (have)
2. **L2:** My friend ___ a small kite. (have)
3. **L3:** They ___ near the school. (live)
4. **L4:** Her grandmother ___ next door. (live)

**All right-side options (source order)**

1. **R1:** live
2. **R2:** lives
3. **R3:** has
4. **R4:** have

**Explicit correct mappings** — JSON: `[3,2,0,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | have | You have an English lesson on Thursday. | You dùng have, không dùng has. |
| L2 → R3 | has | My friend has a small kite. | My friend là một người nên dùng has. |
| L3 → R1 | live | They live near the school. | They dùng live nguyên mẫu. |
| L4 → R2 | lives | Her grandmother lives next door. | Her grandmother số ít nên dùng lives. |

**Matching audit:** PASS — Have/live cues fix meaning. You/they are contrasted with two singular noun phrases; no interchangeable subject-only rows.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | YES | No | No | No |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E11 — EASY

Grammar skill: **BE_AND_ROUTINE_VERB**. Tags: BE_AGREEMENT, THIRD_PERSON_S, BASE_VERB.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** I ___ a student, and I ___ to school. (be / walk)
2. **L2:** She ___ a student, and she ___ to school. (be / walk)
3. **L3:** We ___ students, and we ___ to school. (be / walk)
4. **L4:** You ___ a student, and your brother ___ to school. (be / walk)

**All right-side options (source order)**

1. **R1:** is / walks
2. **R2:** am / walk
3. **R3:** are / walks
4. **R4:** are / walk

**Explicit correct mappings** — JSON: `[1,0,3,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | am / walk | I am a student, and I walk to school. | I am; động từ thường với I là walk. |
| L2 → R1 | is / walks | She is a student, and she walks to school. | She is; walk thêm -s với she. |
| L3 → R4 | are / walk | We are students, and we walk to school. | We are; walk không thêm -s với we. |
| L4 → R3 | are / walks | You are a student, and your brother walks to school. | You are; chủ ngữ của walk là your brother số ít nên dùng walks. |

**Matching audit:** PASS — I am, she is and we/you are are combined with walk/walks. The last row changes subject to your brother and cannot reuse are/walk.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-E12 — EASY

Grammar skill: **MIXED_ROUTINE_SPELLING**. Tags: THIRD_PERSON_ES, THIRD_PERSON_IES, BASE_VERB, DAILY_ROUTINES.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** The children ___ their teeth after breakfast. (brush)
2. **L2:** My little sister ___ her teeth before bed. (brush)
3. **L3:** You ___ the art shelf after class. (tidy)
4. **L4:** Our teacher ___ the reading corner each Friday. (tidy)

**All right-side options (source order)**

1. **R1:** tidies
2. **R2:** brush
3. **R3:** tidy
4. **R4:** brushes

**Explicit correct mappings** — JSON: `[1,3,2,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | brush | The children brush their teeth after breakfast. | The children số nhiều nên dùng brush. |
| L2 → R4 | brushes | My little sister brushes her teeth before bed. | My little sister số ít; brush tận cùng -sh nên thêm -es. |
| L3 → R3 | tidy | You tidy the art shelf after class. | You dùng tidy nguyên mẫu. |
| L4 → R1 | tidies | Our teacher tidies the reading corner each Friday. | Tidy có phụ âm trước y; our teacher số ít nên dùng tidies. |

**Matching audit:** PASS — Brush/tidy cues leave a number decision in both lexical families. Children is a plural subject; singular -es and -ies must be distinguished.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | No | No | YES | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M01 — MEDIUM

Grammar skill: **POSITIVE_NEGATIVE_LIKE**. Tags: POSITIVE_NEGATIVE, DO_DOES_NEGATIVE, BASE_AFTER_AUXILIARY.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** My sister ___ pears. (like; khẳng định)
2. **L2:** My sister ___ olives. (like; phủ định)
3. **L3:** My cousins ___ oranges. (like; khẳng định)
4. **L4:** My cousins ___ lemons. (like; phủ định)

**All right-side options (source order)**

1. **R1:** like
2. **R2:** likes
3. **R3:** do not like
4. **R4:** does not like

**Explicit correct mappings** — JSON: `[1,3,0,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | likes | My sister likes pears. | Khẳng định với my sister số ít: likes. |
| L2 → R4 | does not like | My sister does not like olives. | Phủ định với số ít dùng does not + like nguyên mẫu. |
| L3 → R1 | like | My cousins like oranges. | My cousins số nhiều: like. |
| L4 → R3 | do not like | My cousins do not like lemons. | My cousins số nhiều: do not + like. |

**Matching audit:** PASS — All four choices use like. Explicit affirmative/negative instructions plus singular/plural subjects create four unique outcomes.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | YES | No | No | No |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M02 — MEDIUM

Grammar skill: **NEGATIVE_HAVE_DO**. Tags: DO_DOES_NEGATIVE, HAVE_HAS, MAIN_VERB_DO, BASE_AFTER_AUXILIARY.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** Zoe ___ a pet. (have; phủ định)
2. **L2:** We ___ a garden. (have; phủ định)
3. **L3:** My brother ___ homework on Sundays. (do; phủ định)
4. **L4:** The twins ___ puzzles before breakfast. (do; phủ định)

**All right-side options (source order)**

1. **R1:** do not have
2. **R2:** do not do
3. **R3:** does not have
4. **R4:** does not do

**Explicit correct mappings** — JSON: `[2,0,3,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R3 | does not have | Zoe does not have a pet. | Zoe số ít: does not have; không dùng does not has. |
| L2 → R1 | do not have | We do not have a garden. | We dùng do not have. |
| L3 → R4 | does not do | My brother does not do homework on Sundays. | Does là trợ động từ; do thứ hai là động từ chính nguyên mẫu. |
| L4 → R2 | do not do | The twins do not do puzzles before breakfast. | The twins số nhiều: do not + do nguyên mẫu. |

**Matching audit:** PASS — Have/do cues distinguish the main verb, but each still competes with do not/does not. Has and does cannot follow a negative auxiliary.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | YES | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M03 — MEDIUM

Grammar skill: **BE_VERSUS_LEXICAL_NEGATIVE**. Tags: BE_NEGATIVE, DO_DOES_NEGATIVE, BASE_AFTER_AUXILIARY.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** The classroom ___ noisy during reading time. (be; phủ định)
2. **L2:** The children ___ late for art class. (be; phủ định)
3. **L3:** Our bus ___ near the zoo. (stop; phủ định)
4. **L4:** These buses ___ outside our house. (stop; phủ định)

**All right-side options (source order)**

1. **R1:** do not stop
2. **R2:** does not stop
3. **R3:** are not
4. **R4:** is not

**Explicit correct mappings** — JSON: `[3,2,1,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | is not | The classroom is not noisy during reading time. | The classroom số ít; phủ định của be là is not, không thêm do. |
| L2 → R3 | are not | The children are not late for art class. | The children số nhiều dùng are not. |
| L3 → R2 | does not stop | Our bus does not stop near the zoo. | Our bus số ít; phủ định động từ thường dùng does not stop. |
| L4 → R1 | do not stop | These buses do not stop outside our house. | These buses số nhiều dùng do not stop. |

**Matching audit:** PASS — Adjectives noisy/late require be; stop requires do-support. Number separately distinguishes is/are and does/do.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | No | YES | No | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M04 — MEDIUM

Grammar skill: **YES_NO_ORDINARY_VERBS**. Tags: YES_NO_QUESTIONS, DO_DOES_QUESTIONS, BASE_AFTER_AUXILIARY.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** ___ your brother ___ rice for lunch? (eat)
2. **L2:** ___ your parents ___ lunch at home? (eat)
3. **L3:** ___ this shop ___ at nine? (open)
4. **L4:** ___ the school gates ___ at eight? (open)

**All right-side options (source order)**

1. **R1:** Does / open
2. **R2:** Do / open
3. **R3:** Do / eat
4. **R4:** Does / eat

**Explicit correct mappings** — JSON: `[3,2,0,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | Does / eat | Does your brother eat rice for lunch? | Your brother số ít: Does + chủ ngữ + eat nguyên mẫu. |
| L2 → R3 | Do / eat | Do your parents eat lunch at home? | Your parents số nhiều: Do + chủ ngữ + eat. |
| L3 → R1 | Does / open | Does this shop open at nine? | This shop số ít nên dùng Does; open giữ nguyên. |
| L4 → R2 | Do / open | Do the school gates open at eight? | The school gates số nhiều nên dùng Do; open giữ nguyên. |

**Matching audit:** PASS — Eat/open are given. The first slot tests Do/Does; the second must remain a base verb in both question types.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | YES | No | No | No |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M05 — MEDIUM

Grammar skill: **YES_NO_BE_OR_DO**. Tags: YES_NO_QUESTIONS, BE_QUESTIONS, DO_DOES_QUESTIONS.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** ___ your cousin good at chess?
2. **L2:** ___ your cousins good at chess?
3. **L3:** ___ your cousin play chess after lunch?
4. **L4:** ___ your cousins play chess after lunch?

**All right-side options (source order)**

1. **R1:** Are
2. **R2:** Is
3. **R3:** Do
4. **R4:** Does

**Explicit correct mappings** — JSON: `[1,0,3,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | Is | Is your cousin good at chess? | Good là tính từ; your cousin số ít nên đảo Is lên đầu. |
| L2 → R1 | Are | Are your cousins good at chess? | Good là tính từ; your cousins số nhiều nên dùng Are. |
| L3 → R4 | Does | Does your cousin play chess after lunch? | Có động từ play; your cousin số ít nên dùng Does. |
| L4 → R3 | Do | Do your cousins play chess after lunch? | Có động từ play; your cousins số nhiều nên dùng Do. |

**Matching audit:** PASS — The near-identical subjects compete across adjective predicates and play: Is/Are versus Does/Do. Number alone does not solve the set.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M06 — MEDIUM

Grammar skill: **WH_WHERE_LIVE_KEEP**. Tags: WH_OBJECT_QUESTIONS, DO_DOES_QUESTIONS, BASE_AFTER_AUXILIARY.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** Where ___ your aunt ___? (live)
2. **L2:** Where ___ your grandparents ___? (live)
3. **L3:** Where ___ Sam ___ his crayons? (keep)
4. **L4:** Where ___ the children ___ their coats? (keep)

**All right-side options (source order)**

1. **R1:** do / keep
2. **R2:** does / live
3. **R3:** does / keep
4. **R4:** do / live

**Explicit correct mappings** — JSON: `[1,3,2,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | does / live | Where does your aunt live? | Sau Where dùng does vì your aunt số ít; live nguyên mẫu. |
| L2 → R4 | do / live | Where do your grandparents live? | Your grandparents số nhiều: Where do ... live? |
| L3 → R3 | does / keep | Where does Sam keep his crayons? | Sam số ít: Where does Sam keep ...? |
| L4 → R1 | do / keep | Where do the children keep their coats? | The children số nhiều: Where do ... keep ...? |

**Matching audit:** PASS — Live/keep cues fix the lexical verb; aunt/Sam versus grandparents/children determine does/do after Where.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | No | No | YES | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M07 — MEDIUM

Grammar skill: **WH_WHEN_DAILY_ROUTINES**. Tags: WH_OBJECT_QUESTIONS, DO_DOES_QUESTIONS, DAILY_ROUTINES.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** When ___ your music lesson ___? (start)
2. **L2:** When ___ the afternoon lessons ___? (start)
3. **L3:** What time ___ your dad ___ home? (leave)
4. **L4:** What time ___ you ___ home? (leave)

**All right-side options (source order)**

1. **R1:** does / leave
2. **R2:** does / start
3. **R3:** do / leave
4. **R4:** do / start

**Explicit correct mappings** — JSON: `[1,3,0,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | does / start | When does your music lesson start? | Your music lesson số ít nên dùng does; start nguyên mẫu. |
| L2 → R4 | do / start | When do the afternoon lessons start? | The afternoon lessons số nhiều nên dùng do. |
| L3 → R1 | does / leave | What time does your dad leave home? | Your dad số ít: does ... leave. |
| L4 → R3 | do / leave | What time do you leave home? | You dùng do; leave nguyên mẫu. |

**Matching audit:** PASS — Singular lesson/dad versus plural lessons/you govern the auxiliary; start/leave remain base verbs after When/What time.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | YES | No | No | No |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M08 — MEDIUM

Grammar skill: **FREQUENCY_ORDINARY_AND_BE**. Tags: FREQUENCY_ADVERBS, BE_AGREEMENT, THIRD_PERSON_S.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự. Dùng vị trí thông thường của trạng từ tần suất trong câu kể trung tính.

**All left-side items**

1. **L1:** My neighbour ___ the flowers before breakfast. (usually / water)
2. **L2:** My neighbours ___ the flowers before breakfast. (usually / water)
3. **L3:** Our dog ___ hungry at six. (usually / be)
4. **L4:** Our dogs ___ hungry at six. (usually / be)

**All right-side options (source order)**

1. **R1:** usually water
2. **R2:** are usually
3. **R3:** usually waters
4. **R4:** is usually

**Explicit correct mappings** — JSON: `[2,0,3,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R3 | usually waters | My neighbour usually waters the flowers before breakfast. | Trạng từ usually đứng trước động từ thường waters; my neighbour số ít. |
| L2 → R1 | usually water | My neighbours usually water the flowers before breakfast. | Usually đứng trước water; my neighbours số nhiều nên không thêm -s. |
| L3 → R4 | is usually | Our dog is usually hungry at six. | Với be, usually đứng sau is; our dog số ít. |
| L4 → R2 | are usually | Our dogs are usually hungry at six. | Với be, usually đứng sau are; our dogs số nhiều. |

**Matching audit:** PASS — Usually + ordinary verb competes with be + usually. Singular/plural agreement also matters. Neutral adverb position is explicitly requested.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | YES | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M09 — MEDIUM

Grammar skill: **NEVER_WITHOUT_EXTRA_NEGATIVE**. Tags: FREQUENCY_ADVERBS, NEVER, BE_AGREEMENT.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự. Dùng vị trí thông thường của never; không thêm do not hoặc does not.

**All left-side items**

1. **L1:** Tuan ___ his lunch box. (never / forget)
2. **L2:** The twins ___ their lunch boxes. (never / forget)
3. **L3:** Our teacher ___ unkind. (never / be)
4. **L4:** Our teachers ___ unkind. (never / be)

**All right-side options (source order)**

1. **R1:** are never
2. **R2:** is never
3. **R3:** never forget
4. **R4:** never forgets

**Explicit correct mappings** — JSON: `[3,2,1,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | never forgets | Tuan never forgets his lunch box. | Never đã mang nghĩa không bao giờ; Tuan số ít dùng forgets. |
| L2 → R3 | never forget | The twins never forget their lunch boxes. | The twins số nhiều dùng forget; never đứng trước động từ thường. |
| L3 → R2 | is never | Our teacher is never unkind. | Never đứng sau is; our teacher số ít. |
| L4 → R1 | are never | Our teachers are never unkind. | Never đứng sau are; our teachers số nhiều. |

**Matching audit:** PASS — Never is already negative; no added not. Its placement differs with forget and be, and each family contrasts number.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | No | YES | No | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M10 — MEDIUM

Grammar skill: **NOUN_PHRASE_NUMBER**. Tags: NOUN_NUMBER, DO_DOES_NEGATIVE, THIRD_PERSON_S.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** The new art teacher ___ us on Mondays. (help; khẳng định)
2. **L2:** The two art teachers ___ us on Fridays. (help; khẳng định)
3. **L3:** My best friend ___ in our street. (live; phủ định)
4. **L4:** My three best friends ___ in our street. (live; phủ định)

**All right-side options (source order)**

1. **R1:** does not live
2. **R2:** do not live
3. **R3:** help
4. **R4:** helps

**Explicit correct mappings** — JSON: `[3,2,0,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | helps | The new art teacher helps us on Mondays. | Từ chính teacher số ít; new và art không đổi số của chủ ngữ. |
| L2 → R3 | help | The two art teachers help us on Fridays. | Two teachers số nhiều nên dùng help. |
| L3 → R1 | does not live | My best friend does not live in our street. | Friend số ít nên dùng does not live. |
| L4 → R2 | do not live | My three best friends do not live in our street. | Three friends số nhiều nên dùng do not live. |

**Matching audit:** PASS — Adjectives new, art and best do not control agreement. Teacher/friend versus teachers/friends and explicit polarity select one option.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | YES | No | No | No |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M11 — MEDIUM

Grammar skill: **MAIN_DO_POSITIVE_NEGATIVE**. Tags: MAIN_VERB_DO, DO_DOES_NEGATIVE, POSITIVE_NEGATIVE.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** Luca ___ the washing-up after dinner. (do; khẳng định)
2. **L2:** Luca ___ the washing-up before school. (do; phủ định)
3. **L3:** We ___ the washing-up together. (do; khẳng định)
4. **L4:** We ___ the washing-up during lessons. (do; phủ định)

**All right-side options (source order)**

1. **R1:** does not do
2. **R2:** does
3. **R3:** do not do
4. **R4:** do

**Explicit correct mappings** — JSON: `[1,0,3,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | does | Luca does the washing-up after dinner. | Do là động từ chính; Luca số ít nên dùng does. |
| L2 → R1 | does not do | Luca does not do the washing-up before school. | Does là trợ động từ phủ định; do là động từ chính nguyên mẫu. |
| L3 → R4 | do | We do the washing-up together. | We dùng động từ chính do. |
| L4 → R3 | do not do | We do not do the washing-up during lessons. | We dùng trợ động từ do not rồi động từ chính do. |

**Matching audit:** PASS — All options contain do. Affirmative lexical do/does is distinguished from auxiliary + not + lexical do using explicit polarity and number.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M12 — MEDIUM

Grammar skill: **SHORT_ANSWERS_AGREEMENT**. Tags: SHORT_ANSWERS, DO_DOES_QUESTIONS, PRONOUN_REFERENCE.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** Does Eva play tennis? Yes, she ___.
2. **L2:** Does your brother like soup? No, he ___.
3. **L3:** Do your friends draw comics? Yes, they ___.
4. **L4:** Do you and Mai walk to school? No, we ___.

**All right-side options (source order)**

1. **R1:** do not
2. **R2:** does
3. **R3:** do
4. **R4:** does not

**Explicit correct mappings** — JSON: `[1,3,2,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | does | Does Eva play tennis? Yes, she does. | Câu hỏi dùng Does; câu trả lời ngắn với she là Yes, she does. |
| L2 → R4 | does not | Does your brother like soup? No, he does not. | No yêu cầu phủ định; he dùng does not. |
| L3 → R3 | do | Do your friends draw comics? Yes, they do. | They số nhiều; trả lời Yes, they do. |
| L4 → R1 | do not | Do you and Mai walk to school? No, we do not. | You and Mai được trả lời bằng we; No, we do not. |

**Matching audit:** PASS — Question auxiliary, reply pronoun and Yes/No jointly select does, does not, do or do not. No extra real-world answer must be guessed.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | No | No | YES | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M13 — MEDIUM

Grammar skill: **HOW_OFTEN_BE_OR_DO**. Tags: WH_OBJECT_QUESTIONS, BE_QUESTIONS, DO_DOES_QUESTIONS.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** How often ___ your sister visit the library?
2. **L2:** How often ___ you visit the library?
3. **L3:** Why ___ the library quiet in the morning?
4. **L4:** Why ___ the reading rooms quiet in the morning?

**All right-side options (source order)**

1. **R1:** is
2. **R2:** does
3. **R3:** are
4. **R4:** do

**Explicit correct mappings** — JSON: `[1,3,0,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | does | How often does your sister visit the library? | Visit là động từ thường; your sister số ít nên dùng does. |
| L2 → R4 | do | How often do you visit the library? | Visit là động từ thường; you dùng do. |
| L3 → R1 | is | Why is the library quiet in the morning? | Quiet là tính từ; the library số ít nên dùng is. |
| L4 → R3 | are | Why are the reading rooms quiet in the morning? | Quiet là tính từ; the reading rooms số nhiều nên dùng are. |

**Matching audit:** PASS — Visit needs do-support; quiet needs be. Number differentiates each pair even though all four sentences are WH questions.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | YES | No | No | No |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M14 — MEDIUM

Grammar skill: **TWO_CLAUSES_POSITIVE_NEGATIVE**. Tags: CLAUSE_SUBJECT_TRACKING, POSITIVE_NEGATIVE, DO_DOES_NEGATIVE.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** My sister ___ chess, but I ___. (like; khẳng định / like; phủ định)
2. **L2:** I ___ chess, but my sister ___. (like; khẳng định / like; phủ định)
3. **L3:** My brothers ___ chess, but my cousins ___. (like; khẳng định / like; phủ định)
4. **L4:** My dad ___ chess, but my mum ___. (like; khẳng định / like; phủ định)

**All right-side options (source order)**

1. **R1:** like / does not like it
2. **R2:** likes / does not like it
3. **R3:** likes / do not like it
4. **R4:** like / do not like it

**Explicit correct mappings** — JSON: `[2,0,3,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R3 | likes / do not like it | My sister likes chess, but I do not like it. | My sister likes; I dùng do not like it. It thay cho chess. |
| L2 → R1 | like / does not like it | I like chess, but my sister does not like it. | I like; chủ ngữ sau but là my sister nên dùng does not like it. |
| L3 → R4 | like / do not like it | My brothers like chess, but my cousins do not like it. | Cả my brothers và my cousins số nhiều; like rồi do not like it. |
| L4 → R2 | likes / does not like it | My dad likes chess, but my mum does not like it. | Hai mệnh đề có chủ ngữ số ít riêng; likes rồi does not like it. |

**Matching audit:** PASS — All four choices fit two slots and the same lexical verb; both clause subjects must be tracked. It explicitly refers to chess.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | YES | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M15 — MEDIUM

Grammar skill: **NEGATIVE_FREQUENCY**. Tags: DO_DOES_NEGATIVE, FREQUENCY_ADVERBS, BASE_AFTER_AUXILIARY.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự. Dùng phủ định not usually; đặt usually ngay sau not.

**All left-side items**

1. **L1:** Nina ___ breakfast at seven. (not / usually / eat)
2. **L2:** We ___ breakfast at seven. (not / usually / eat)
3. **L3:** The school bus ___ late. (not / usually / be)
4. **L4:** The school buses ___ late. (not / usually / be)

**All right-side options (source order)**

1. **R1:** are not usually
2. **R2:** is not usually
3. **R3:** do not usually eat
4. **R4:** does not usually eat

**Explicit correct mappings** — JSON: `[3,2,1,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | does not usually eat | Nina does not usually eat breakfast at seven. | Nina số ít; thứ tự does not + usually + eat nguyên mẫu. |
| L2 → R3 | do not usually eat | We do not usually eat breakfast at seven. | We dùng do not + usually + eat. |
| L3 → R2 | is not usually | The school bus is not usually late. | The school bus số ít; be phủ định là is not rồi usually. |
| L4 → R1 | are not usually | The school buses are not usually late. | The school buses số nhiều; are not rồi usually. |

**Matching audit:** PASS — Not usually is explicit, avoiding a scope paraphrase. Lexical eat versus be and singular/plural subjects distinguish all four options.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | No | YES | No | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M16 — MEDIUM

Grammar skill: **QUESTION_AND_STATEMENT_ORDER**. Tags: DO_DOES_QUESTIONS, THIRD_PERSON_S, BASE_AFTER_AUXILIARY.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** ___ your uncle ___ in a school? (work; câu hỏi)
2. **L2:** Your uncle ___ in a school. (work; khẳng định)
3. **L3:** ___ your uncles ___ in a school? (work; câu hỏi)
4. **L4:** Your uncles ___ in a school. (work; khẳng định)

**All right-side options (source order)**

1. **R1:** Do / work
2. **R2:** work
3. **R3:** works
4. **R4:** Does / work

**Explicit correct mappings** — JSON: `[3,2,0,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | Does / work | Does your uncle work in a school? | Câu hỏi với your uncle số ít: Does ... work, không dùng works sau Does. |
| L2 → R3 | works | Your uncle works in a school. | Câu khẳng định không có trợ động từ; your uncle works. |
| L3 → R1 | Do / work | Do your uncles work in a school? | Your uncles số nhiều: Do ... work. |
| L4 → R2 | work | Your uncles work in a school. | Your uncles số nhiều dùng work nguyên mẫu. |

**Matching audit:** PASS — Question versus statement determines an auxiliary or an inflected verb. Singular/plural decides within each structure; the item cannot be solved by slot count alone.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | YES | No | No | No |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M17 — MEDIUM

Grammar skill: **IRREGULAR_PLURAL_SUBJECTS**. Tags: IRREGULAR_PLURAL, DO_DOES_NEGATIVE, THIRD_PERSON_S.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** The child ___ a picture each Friday. (draw; khẳng định)
2. **L2:** The children ___ pictures each Friday. (draw; khẳng định)
3. **L3:** The woman ___ a car. (have; phủ định)
4. **L4:** The women ___ cars. (have; phủ định)

**All right-side options (source order)**

1. **R1:** draw
2. **R2:** draws
3. **R3:** do not have
4. **R4:** does not have

**Explicit correct mappings** — JSON: `[1,0,3,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | draws | The child draws a picture each Friday. | The child số ít nên draw thêm -s. |
| L2 → R1 | draw | The children draw pictures each Friday. | Children là số nhiều bất quy tắc của child; dùng draw. |
| L3 → R4 | does not have | The woman does not have a car. | The woman số ít: does not have. |
| L4 → R3 | do not have | The women do not have cars. | Women là số nhiều của woman: do not have. |

**Matching audit:** PASS — Child/children and woman/women require irregular number recognition. Draw/have and explicit polarity remove semantic guessing.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M18 — MEDIUM

Grammar skill: **WH_QUESTION_FRAGMENTS**. Tags: WH_OBJECT_QUESTIONS, WORD_ORDER, BASE_AFTER_AUXILIARY.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự. Dùng đúng chủ ngữ và động từ trong ngoặc, không đổi chúng.

**All left-side items**

1. **L1:** Which book ___ before bed? (your sister / read)
2. **L2:** Which books ___ before bed? (your sisters / read)
3. **L3:** What ___ in the art box? (Max / keep)
4. **L4:** What ___ in the art box? (you / keep)

**All right-side options (source order)**

1. **R1:** do you keep
2. **R2:** does your sister read
3. **R3:** does Max keep
4. **R4:** do your sisters read

**Explicit correct mappings** — JSON: `[1,3,2,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | does your sister read | Which book does your sister read before bed? | Which book là tân ngữ; does đứng trước your sister; read nguyên mẫu. |
| L2 → R4 | do your sisters read | Which books do your sisters read before bed? | Chủ ngữ your sisters số nhiều: do your sisters read. |
| L3 → R3 | does Max keep | What does Max keep in the art box? | What là tân ngữ; Max số ít: does Max keep. |
| L4 → R1 | do you keep | What do you keep in the art box? | What là tân ngữ; you dùng do you keep. |

**Matching audit:** PASS — The supplied subject must remain unchanged. Object WH questions require auxiliary + subject + base verb; read/keep cues and number distinguish the fragments.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | No | No | YES | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M19 — MEDIUM

Grammar skill: **BE_SHORT_ANSWERS**. Tags: BE_QUESTIONS, SHORT_ANSWERS, PRONOUN_REFERENCE.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** Are you ready, Nam? Yes, I ___.
2. **L2:** Is the art room open? Yes, it ___.
3. **L3:** Are these your pencils? Yes, they ___.
4. **L4:** Is your sister in the choir? No, she ___.

**All right-side options (source order)**

1. **R1:** are
2. **R2:** am
3. **R3:** is not
4. **R4:** is

**Explicit correct mappings** — JSON: `[1,3,0,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | am | Are you ready, Nam? Yes, I am. | Nam trả lời về mình bằng I; I am. |
| L2 → R4 | is | Is the art room open? Yes, it is. | The art room được thay bằng it; Yes, it is. |
| L3 → R1 | are | Are these your pencils? Yes, they are. | These pencils số nhiều được thay bằng they; they are. |
| L4 → R3 | is not | Is your sister in the choir? No, she is not. | No yêu cầu phủ định; she is not. |

**Matching audit:** PASS — The speaker uses I am, room becomes it is, pencils becomes they are, and No requires she is not. Pronoun reference and reply polarity are explicit.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | YES | No | No | No |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-M20 — MEDIUM

Grammar skill: **TWO_ROUTINES_DIFFERENT_SUBJECTS**. Tags: CLAUSE_SUBJECT_TRACKING, THIRD_PERSON_IES, THIRD_PERSON_ES.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** Lan ___ English, and her brother ___ cartoons. (study / watch)
2. **L2:** Lan ___ English, and her brothers ___ cartoons. (study / watch)
3. **L3:** We ___ English, and our teacher ___ cartoons. (study / watch)
4. **L4:** We ___ English, and our teachers ___ cartoons. (study / watch)

**All right-side options (source order)**

1. **R1:** studies / watch
2. **R2:** study / watch
3. **R3:** studies / watches
4. **R4:** study / watches

**Explicit correct mappings** — JSON: `[2,0,3,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R3 | studies / watches | Lan studies English, and her brother watches cartoons. | Lan và her brother đều số ít: studies và watches. |
| L2 → R1 | studies / watch | Lan studies English, and her brothers watch cartoons. | Lan số ít dùng studies; her brothers số nhiều dùng watch. |
| L3 → R4 | study / watches | We study English, and our teacher watches cartoons. | We dùng study; our teacher số ít dùng watches. |
| L4 → R2 | study / watch | We study English, and our teachers watch cartoons. | We và our teachers đều số nhiều: study và watch. |

**Matching audit:** PASS — All four options use study/watch in two clauses. Both subjects independently vary in number, forcing two agreement decisions.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | YES | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-H01 — HARD

Grammar skill: **HEAD_NOUN_INTERVENING_PHRASE**. Tags: HEAD_NOUN, INTERVENING_PHRASE, BE_AGREEMENT, THIRD_PERSON_S.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** The box of crayons ___ on the shelf, and its lid ___ tightly. (be / close)
2. **L2:** The boxes of chalk ___ on the shelf, and their lids ___ tightly. (be / close)
3. **L3:** The girl with two brothers ___ at this school, and her brothers ___ nearby. (be / live)
4. **L4:** The boys with a little sister ___ at this school, and their sister ___ nearby. (be / live)

**All right-side options (source order)**

1. **R1:** are / lives
2. **R2:** is / live
3. **R3:** are / close
4. **R4:** is / closes

**Explicit correct mappings** — JSON: `[3,2,1,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | is / closes | The box of crayons is on the shelf, and its lid closes tightly. | Từ chính box số ít; of crayons không quyết định be: is. Its lid số ít nên closes. |
| L2 → R3 | are / close | The boxes of chalk are on the shelf, and their lids close tightly. | Từ chính boxes số nhiều, không phải chalk: are. Their lids số nhiều nên close. |
| L3 → R2 | is / live | The girl with two brothers is at this school, and her brothers live nearby. | Từ chính girl số ít nên is; mệnh đề sau có chủ ngữ brothers số nhiều nên live. |
| L4 → R1 | are / lives | The boys with a little sister are at this school, and their sister lives nearby. | Từ chính boys số nhiều nên are; their sister số ít nên lives. |

**Matching audit:** PASS — Of/with phrases contain a noun of the opposite number. Each head noun controls its own verb; the second clause has a separate explicit subject and lexical cue.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | No | YES | No | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-H02 — HARD

Grammar skill: **ONE_EACH_COMPOUND**. Tags: ONE_OF, EACH, COMPOUND_SUBJECT, CLAUSE_SUBJECT_TRACKING.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** One of the twins ___ chess, and both twins ___ music. (like / enjoy)
2. **L2:** Each of the children ___ chess, and their teacher ___ music. (like / enjoy)
3. **L3:** Mia and Ben ___ chess, and their sister ___ music. (like / enjoy)
4. **L4:** My brothers and I ___ chess, and our friends ___ music. (like / enjoy)

**All right-side options (source order)**

1. **R1:** like / enjoys
2. **R2:** like / enjoy
3. **R3:** likes / enjoys
4. **R4:** likes / enjoy

**Explicit correct mappings** — JSON: `[3,2,0,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | likes / enjoy | One of the twins likes chess, and both twins enjoy music. | One là từ chính số ít nên likes; both twins số nhiều nên enjoy. |
| L2 → R3 | likes / enjoys | Each of the children likes chess, and their teacher enjoys music. | Each là số ít nên likes; their teacher số ít nên enjoys. |
| L3 → R1 | like / enjoys | Mia and Ben like chess, and their sister enjoys music. | Mia and Ben là hai người nên like; their sister số ít nên enjoys. |
| L4 → R2 | like / enjoy | My brothers and I like chess, and our friends enjoy music. | My brothers and I và our friends đều là chủ ngữ số nhiều: like và enjoy. |

**Matching audit:** PASS — One of and each of are singular; two named people and my brothers and I are plural. The second enjoy clause independently varies in number.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | YES | No | No | No |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-H03 — HARD

Grammar skill: **WHEN_CLAUSE_SUBJECT_TRACKING**. Tags: CLAUSE_SUBJECT_TRACKING, WHEN_CLAUSE, DO_DOES_NEGATIVE.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự. Mệnh đề When là khẳng định; chỉ mệnh đề sau dấu phẩy là phủ định. Đây là thói quen trong giờ học.

**All left-side items**

1. **L1:** When the bell ___, our teacher ___ the room. (ring / leave; phủ định)
2. **L2:** When the bells ___, our teacher ___ the room. (ring / leave; phủ định)
3. **L3:** When the bell ___, the children ___ the room. (ring / leave; phủ định)
4. **L4:** When the bells ___, the children ___ the room. (ring / leave; phủ định)

**All right-side options (source order)**

1. **R1:** ring / does not leave
2. **R2:** rings / does not leave
3. **R3:** ring / do not leave
4. **R4:** rings / do not leave

**Explicit correct mappings** — JSON: `[1,0,3,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | rings / does not leave | When the bell rings, our teacher does not leave the room. | The bell số ít dùng rings; our teacher số ít dùng does not leave. |
| L2 → R1 | ring / does not leave | When the bells ring, our teacher does not leave the room. | The bells số nhiều dùng ring; our teacher vẫn số ít nên does not leave. |
| L3 → R4 | rings / do not leave | When the bell rings, the children do not leave the room. | The bell số ít dùng rings; the children số nhiều dùng do not leave. |
| L4 → R3 | ring / do not leave | When the bells ring, the children do not leave the room. | The bells và the children đều số nhiều: ring và do not leave. |

**Matching audit:** PASS — Bell/bells and teacher/children vary independently across habitual When and main clauses. Only the main clause is explicitly negative.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-H04 — HARD

Grammar skill: **AUXILIARY_VERSUS_MAIN_DO**. Tags: AUXILIARY_MAIN_DO, DO_DOES_QUESTIONS, DO_DOES_NEGATIVE, HEAD_NOUN.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** What ___ the boy with two sisters ___ after school? (do / do)
2. **L2:** What ___ the boys with a little sister ___ after school? (do / do)
3. **L3:** The girl beside the windows ___ her homework here. (do; phủ định)
4. **L4:** The girls beside the window ___ their homework here. (do; phủ định)

**All right-side options (source order)**

1. **R1:** do not do
2. **R2:** does / do
3. **R3:** does not do
4. **R4:** do / do

**Explicit correct mappings** — JSON: `[1,3,2,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | does / do | What does the boy with two sisters do after school? | Từ chính boy số ít nên trợ động từ là does; do sau chủ ngữ là động từ chính nguyên mẫu. |
| L2 → R4 | do / do | What do the boys with a little sister do after school? | Từ chính boys số nhiều nên trợ động từ do; động từ chính cũng là do. |
| L3 → R3 | does not do | The girl beside the windows does not do her homework here. | Từ chính girl số ít; does not là trợ động từ phủ định, do là động từ chính. |
| L4 → R1 | do not do | The girls beside the window do not do their homework here. | Từ chính girls số nhiều; do not rồi động từ chính do. |

**Matching audit:** PASS — Boy/boys and girl/girls must be identified across with/beside phrases. Question auxiliary do/does and negative do-support are separated from main do.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | No | No | YES | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-H05 — HARD

Grammar skill: **WH_SUBJECT_VERSUS_OBJECT**. Tags: WH_SUBJECT_QUESTIONS, WH_OBJECT_QUESTIONS, BASE_AFTER_AUXILIARY.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự. Ở câu Who hỏi người thực hiện, hãy hỏi về một người chưa biết; dùng câu hỏi trung tính, không nhấn mạnh.

**All left-side items**

1. **L1:** Who ___ the younger children every Friday? (help; hỏi người thực hiện)
2. **L2:** Who ___ every Friday? (the younger children / help; hỏi người được giúp)
3. **L3:** Which pupil ___ the door each morning? (open; hỏi người thực hiện)
4. **L4:** Which door ___ each morning? (the pupil / open; hỏi cửa được mở)

**All right-side options (source order)**

1. **R1:** opens
2. **R2:** helps
3. **R3:** does the pupil open
4. **R4:** do the younger children help

**Explicit correct mappings** — JSON: `[1,3,0,2]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R2 | helps | Who helps the younger children every Friday? | Who là chủ ngữ hỏi một người: dùng helps trực tiếp, không đảo trợ động từ. |
| L2 → R4 | do the younger children help | Who do the younger children help every Friday? | Who là tân ngữ; chủ ngữ the younger children số nhiều nên dùng do ... help. |
| L3 → R1 | opens | Which pupil opens the door each morning? | Which pupil là chủ ngữ số ít; dùng opens trực tiếp. |
| L4 → R3 | does the pupil open | Which door does the pupil open each morning? | Which door là tân ngữ; the pupil số ít nên dùng does the pupil open. |

**Matching audit:** PASS — Agent/object roles are stated. Who asks for one unknown person in a neutral question; helps/opens contrast with do/does + explicit subject + base verb.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | YES | No | No |
| L2 | No | No | No | YES |
| L3 | YES | No | No | No |
| L4 | No | No | YES | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-H06 — HARD

Grammar skill: **NEGATIVE_FREQUENCY_HEAD_NOUN**. Tags: HEAD_NOUN, DO_DOES_NEGATIVE, FREQUENCY_ADVERBS, BE_NEGATIVE.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự. Dùng phủ định not usually; đặt usually ngay sau not.

**All left-side items**

1. **L1:** The owner of the toy shops ___ on Sundays. (not / usually / work)
2. **L2:** The owners of the toy shop ___ on Sundays. (not / usually / work)
3. **L3:** The bag with the blue stars ___ heavy. (not / usually / be)
4. **L4:** The bags with the blue star ___ heavy. (not / usually / be)

**All right-side options (source order)**

1. **R1:** do not usually work
2. **R2:** are not usually
3. **R3:** does not usually work
4. **R4:** is not usually

**Explicit correct mappings** — JSON: `[2,0,3,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R3 | does not usually work | The owner of the toy shops does not usually work on Sundays. | Từ chính owner số ít; does not + usually + work nguyên mẫu, dù shops số nhiều. |
| L2 → R1 | do not usually work | The owners of the toy shop do not usually work on Sundays. | Từ chính owners số nhiều; do not + usually + work, dù shop số ít. |
| L3 → R4 | is not usually | The bag with the blue stars is not usually heavy. | Từ chính bag số ít nên is not; usually đứng sau not. |
| L4 → R2 | are not usually | The bags with the blue star are not usually heavy. | Từ chính bags số nhiều nên are not; star trong cụm with không quyết định động từ. |

**Matching audit:** PASS — Nearest-noun attraction is deliberately tempting: owner/owners versus shops/shop, bag/bags versus stars/star. Not usually plus lexical work/be requires several rules.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | YES | No |
| L2 | YES | No | No | No |
| L3 | No | No | No | YES |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-H07 — HARD

Grammar skill: **SUBJECT_TRACKING_WITH_SHORT_ANSWER**. Tags: ONE_OF, EACH, INDEFINITE_PRONOUN, COMPOUND_SUBJECT, CLAUSE_SUBJECT_TRACKING, SHORT_ANSWERS, BE_QUESTIONS.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự.

**All left-side items**

1. **L1:** ___ one of your sisters have a pet? Yes, she ___.
2. **L2:** ___ Mai and her brother have pets? Yes, they ___.
3. **L3:** ___ each child ready? Yes, everyone ___.
4. **L4:** ___ your cousins ready? Yes, they ___.

**All right-side options (source order)**

1. **R1:** Are / are
2. **R2:** Is / is
3. **R3:** Do / do
4. **R4:** Does / does

**Explicit correct mappings** — JSON: `[3,2,1,0]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | Does / does | Does one of your sisters have a pet? Yes, she does. | One of your sisters chỉ một người chị/em gái nên dùng Does; have giữ nguyên mẫu. She chỉ người chị/em gái đó nên câu trả lời dùng does. |
| L2 → R3 | Do / do | Do Mai and her brother have pets? Yes, they do. | Mai and her brother là hai người nên Do; they do. |
| L3 → R2 | Is / is | Is each child ready? Yes, everyone is. | Each child và everyone đều số ít; ready là tính từ nên dùng Is và is, không dùng do. |
| L4 → R1 | Are / are | Are your cousins ready? Yes, they are. | Your cousins số nhiều; ready là tính từ nên dùng Are và are. |

**Matching audit:** PASS — One of/each/everyone are singular; compound subjects/cousins are plural. Have uses do-support but ready uses be; both the question and short answer must agree.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | No | YES | No | No |
| L4 | YES | No | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

## PS-L3-H08 — HARD

Grammar skill: **INTEGRATED_SUBJECT_FREQUENCY_NEGATIVE**. Tags: EACH, COMPOUND_SUBJECT, HEAD_NOUN, FREQUENCY_ADVERBS, DO_DOES_NEGATIVE, CLAUSE_SUBJECT_TRACKING.

Publication: false. Reviewed at: null. English pass: INTERNAL_COMPLETE. Matching pass: INTERNAL_COMPLETE. Independent editorial approval: pending.

**Exact learner prompt**

Nối mỗi câu với lựa chọn hoàn thành câu ở hiện tại đơn. Mỗi lựa chọn dùng một lần. Dùng động từ và yêu cầu trong ngoặc. Dấu / tách các phần điền vào các ô ___ theo thứ tự. Đặt always ngay trước động từ thường; chỉ mệnh đề sau but là phủ định.

**All left-side items**

1. **L1:** Each of the girls ___ her books, but her brother ___ his. (always / pack; khẳng định / pack; phủ định)
2. **L2:** The girl with two brothers ___ her books, but her brothers ___ theirs. (always / pack; khẳng định / pack; phủ định)
3. **L3:** Mia and Ben ___ their books, but their sister ___ hers. (always / pack; khẳng định / pack; phủ định)
4. **L4:** The boys with a little sister ___ their books, but their cousins ___ theirs. (always / pack; khẳng định / pack; phủ định)

**All right-side options (source order)**

1. **R1:** always pack / does not pack
2. **R2:** always pack / do not pack
3. **R3:** always packs / do not pack
4. **R4:** always packs / does not pack

**Explicit correct mappings** — JSON: `[3,2,0,1]`

| Mapping | Selected option | Complete English | Vietnamese explanation |
|---|---|---|---|
| L1 → R4 | always packs / does not pack | Each of the girls always packs her books, but her brother does not pack his. | Each là số ít: always packs. Her brother số ít: does not pack. His thay cho his books. |
| L2 → R3 | always packs / do not pack | The girl with two brothers always packs her books, but her brothers do not pack theirs. | Từ chính girl số ít: always packs; chủ ngữ sau but là brothers số nhiều: do not pack. Theirs thay cho their books. |
| L3 → R1 | always pack / does not pack | Mia and Ben always pack their books, but their sister does not pack hers. | Mia and Ben là hai người: always pack; their sister số ít: does not pack. Hers thay cho her books. |
| L4 → R2 | always pack / do not pack | The boys with a little sister always pack their books, but their cousins do not pack theirs. | Từ chính boys số nhiều: always pack; their cousins số nhiều: do not pack. Theirs thay cho their books. |

**Matching audit:** PASS — Each of, with-phrases and compound subjects control always pack(s); a new subject controls do/does not pack. His/hers/theirs are explicitly explained in Vietnamese.

| Valid under the printed instructions | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| L1 | No | No | No | YES |
| L2 | No | No | YES | No |
| L3 | YES | No | No | No |
| L4 | No | YES | No | No |

Each row is independently answerable; no alternative valid pairing was found. Vocabulary, naturalness, Present Simple scope and the Vietnamese rationale passed the internal review.

