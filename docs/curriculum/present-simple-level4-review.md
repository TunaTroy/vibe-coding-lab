# Present Simple Level 4 — complete editorial review

Date: 2026-10-13. **FINAL EDITORIAL CORRECTIONS COMPLETE. LEVEL 4 NOT PUBLISHED. Publication approval pending.**

Canonical source: [present-simple-level4-draft.json](present-simple-level4-draft.json). SHA-256: `bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7`.

Exactly 40 CLOZE questions: 8 EASY / 16 MEDIUM / 16 HARD. Each attempt: 2 EASY / 4 MEDIUM / 4 HARD, ten passages and 32 blanks. All questions retain `published: false`, `reviewedAt: null`, and `independentApproval: false`.

Read each complete gapped passage and its completed version below. Bank indices are zero-based source indices; blank labels are one-based and follow passage order. The engine shuffles the bank and remaps indices when creating an attempt. Explanations refer to blank order and English content, never mutable bank positions.

Each bank token may be used once. A token may contain several words. Extra tokens remain unused. The printed cues constrain the verb, question polarity, and any required adverb position; they are learner-visible. These are guided grammar cloze tasks. Base-form cues sometimes equal the correct base-form answer; that intentional scaffold is not a hidden answer key. Every blank must have exactly one valid choice under its printed cue, even before eliminating used tokens.

**Independent review:** the user reported 38 questions approved as written and two minor wording corrections (M08/M11), now applied. All 40 passages were reread for grammar, coherence and unique answers under the printed cues. Automated exact-grader uniqueness is not proof of linguistic uniqueness. Separate publication approval and learner calibration remain pending. JSON draft/review flags remain the original authoring metadata; they are preserved to keep the other 38 question records unchanged.

## PS-L4-E01 — EASY — Packing for school

**Topic:** SCHOOL. **Skills:** SUBJECT_VERB_AGREEMENT, THIRD_PERSON_S, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) pack; (2) walk.

**Đoạn văn đầy đủ với mọi ô trống:**

> Linh [1] ___ her school bag after breakfast. She [2] ___ to school with her brother every morning.

**Ngân hàng thẻ — chỉ số nguồn:** `0: walk` · `1: packs` · `2: pack` · `3: walks`

**Đáp án theo thứ tự ô:** Ô 1: **packs** (bank[1]); Ô 2: **walks** (bank[3]).

**correctAnswer:** `[1,3]`.

**Đoạn văn đã điền đầy đủ:**

> Linh packs her school bag after breakfast. She walks to school with her brother every morning.

**Giải thích tiếng Việt:**

- Ô 1: packs. Linh là một người nên pack thêm -s: packs.
- Ô 2: walks. She chỉ Linh; chủ ngữ ngôi thứ ba số ít dùng walks.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | pack | packs | pack | Linh là một người nên pack thêm -s: packs. |
| 2 | walk | walks | walk | She chỉ Linh; chủ ngữ ngôi thứ ba số ít dùng walks. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Hai ô trong đoạn ngắn; chủ ngữ rõ ràng, tập trung dạng động từ cơ bản.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-E02 — EASY — Drawing and reading

**Topic:** HOBBIES. **Skills:** SUBJECT_VERB_AGREEMENT, BASE_VERB, THIRD_PERSON_S.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) read; (2) draw.

**Đoạn văn đầy đủ với mọi ô trống:**

> I [1] ___ comics after school. My sister [2] ___ pictures of the funny animals in my books.

**Ngân hàng thẻ — chỉ số nguồn:** `0: draw` · `1: draws` · `2: read` · `3: reads`

**Đáp án theo thứ tự ô:** Ô 1: **read** (bank[2]); Ô 2: **draws** (bank[1]).

**correctAnswer:** `[2,1]`.

**Đoạn văn đã điền đầy đủ:**

> I read comics after school. My sister draws pictures of the funny animals in my books.

**Giải thích tiếng Việt:**

- Ô 1: read. I đi với read nguyên mẫu, không thêm -s.
- Ô 2: draws. My sister là một người nên dùng draws; pictures không phải chủ ngữ.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | read | read | reads | I đi với read nguyên mẫu, không thêm -s. |
| 2 | draw | draws | draw | My sister là một người nên dùng draws; pictures không phải chủ ngữ. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Hai ô trong đoạn ngắn; chủ ngữ rõ ràng, tập trung dạng động từ cơ bản.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-E03 — EASY — After breakfast

**Topic:** FAMILY. **Skills:** SUBJECT_VERB_AGREEMENT, THIRD_PERSON_ES, THIRD_PERSON_IES, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) wash; (2) dry.

**Đoạn văn đầy đủ với mọi ô trống:**

> My mother [1] ___ the cups after breakfast. My father [2] ___ them with a clean towel.

**Ngân hàng thẻ — chỉ số nguồn:** `0: washes` · `1: dry` · `2: wash` · `3: dries`

**Đáp án theo thứ tự ô:** Ô 1: **washes** (bank[0]); Ô 2: **dries** (bank[3]).

**correctAnswer:** `[0,3]`.

**Đoạn văn đã điền đầy đủ:**

> My mother washes the cups after breakfast. My father dries them with a clean towel.

**Giải thích tiếng Việt:**

- Ô 1: washes. My mother là ngôi thứ ba số ít; wash tận cùng -sh nên thêm -es.
- Ô 2: dries. My father là số ít; dry có phụ âm trước y nên đổi y thành -ies. Them chỉ những chiếc cốc.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | wash | washes | wash | My mother là ngôi thứ ba số ít; wash tận cùng -sh nên thêm -es. |
| 2 | dry | dries | dry | My father là số ít; dry có phụ âm trước y nên đổi y thành -ies. Them chỉ những chiếc cốc. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Hai ô trong đoạn ngắn; chủ ngữ rõ ràng, tập trung dạng động từ cơ bản.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-E04 — EASY — English songs

**Topic:** HOBBIES. **Skills:** SUBJECT_VERB_AGREEMENT, THIRD_PERSON_IES, VOWEL_Y, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) study; (2) enjoy.

**Đoạn văn đầy đủ với mọi ô trống:**

> Nam [1] ___ English after dinner. He [2] ___ simple English songs, so he listens to one every evening.

**Ngân hàng thẻ — chỉ số nguồn:** `0: enjoy` · `1: studies` · `2: enjoys` · `3: study`

**Đáp án theo thứ tự ô:** Ô 1: **studies** (bank[1]); Ô 2: **enjoys** (bank[2]).

**correctAnswer:** `[1,2]`.

**Đoạn văn đã điền đầy đủ:**

> Nam studies English after dinner. He enjoys simple English songs, so he listens to one every evening.

**Giải thích tiếng Việt:**

- Ô 1: studies. Nam là số ít; study có phụ âm trước y nên dùng studies.
- Ô 2: enjoys. He chỉ Nam. Enjoy có nguyên âm trước y nên giữ y và thêm -s: enjoys.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | study | studies | study | Nam là số ít; study có phụ âm trước y nên dùng studies. |
| 2 | enjoy | enjoys | enjoy | He chỉ Nam. Enjoy có nguyên âm trước y nên giữ y và thêm -s: enjoys. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Hai ô trong đoạn ngắn; chủ ngữ rõ ràng, tập trung dạng động từ cơ bản.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-E05 — EASY — Our art club

**Topic:** SCHOOL. **Skills:** BE_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) be; (2) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> I [1] ___ in the school art club. My two best friends [2] ___ in the club too. We paint together on Fridays.

**Ngân hàng thẻ — chỉ số nguồn:** `0: be` · `1: is` · `2: am` · `3: are`

**Đáp án theo thứ tự ô:** Ô 1: **am** (bank[2]); Ô 2: **are** (bank[3]).

**correctAnswer:** `[2,3]`.

**Đoạn văn đã điền đầy đủ:**

> I am in the school art club. My two best friends are in the club too. We paint together on Fridays.

**Giải thích tiếng Việt:**

- Ô 1: am. Với I, dạng hiện tại đơn của be là am.
- Ô 2: are. My two best friends là số nhiều nên dùng are, không dùng be nguyên mẫu trong câu này.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | be | am | is | Với I, dạng hiện tại đơn của be là am. |
| 2 | be | are | be | My two best friends là số nhiều nên dùng are, không dùng be nguyên mẫu trong câu này. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Hai ô trong đoạn ngắn; chủ ngữ rõ ràng, tập trung dạng động từ cơ bản.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-E06 — EASY — Outdoor toys

**Topic:** FAMILY. **Skills:** HAVE_HAS, BASE_VERB, SUBJECT_VERB_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) have; (2) ride.

**Đoạn văn đầy đủ với mọi ô trống:**

> My sister [1] ___ a red kite. My cousins [2] ___ their small bikes. We all play in the park on Sundays.

**Ngân hàng thẻ — chỉ số nguồn:** `0: have` · `1: rides` · `2: ride` · `3: has`

**Đáp án theo thứ tự ô:** Ô 1: **has** (bank[3]); Ô 2: **ride** (bank[2]).

**correctAnswer:** `[3,2]`.

**Đoạn văn đã điền đầy đủ:**

> My sister has a red kite. My cousins ride their small bikes. We all play in the park on Sundays.

**Giải thích tiếng Việt:**

- Ô 1: has. My sister là một người nên dùng has.
- Ô 2: ride. My cousins là số nhiều nên dùng ride nguyên mẫu.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | have | has | have | My sister là một người nên dùng has. |
| 2 | ride | ride | rides | My cousins là số nhiều nên dùng ride nguyên mẫu. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Hai ô trong đoạn ngắn; chủ ngữ rõ ràng, tập trung dạng động từ cơ bản.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-E07 — EASY — Helping Dad

**Topic:** DAILY_ROUTINES. **Skills:** LEXICAL_DO, BASE_VERB, SUBJECT_VERB_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) do; (2) help.

**Đoạn văn đầy đủ với mọi ô trống:**

> Dad [1] ___ the dishes after dinner. I [2] ___ him by putting the clean plates on the shelf.

**Ngân hàng thẻ — chỉ số nguồn:** `0: helps` · `1: do` · `2: help` · `3: does`

**Đáp án theo thứ tự ô:** Ô 1: **does** (bank[3]); Ô 2: **help** (bank[2]).

**correctAnswer:** `[3,2]`.

**Đoạn văn đã điền đầy đủ:**

> Dad does the dishes after dinner. I help him by putting the clean plates on the shelf.

**Giải thích tiếng Việt:**

- Ô 1: does. Dad là ngôi thứ ba số ít nên dùng does trong cụm do the dishes.
- Ô 2: help. Với I, dùng help nguyên mẫu. Him chỉ Dad.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | do | does | do | Dad là ngôi thứ ba số ít nên dùng does trong cụm do the dishes. |
| 2 | help | help | helps | Với I, dùng help nguyên mẫu. Him chỉ Dad. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Hai ô trong đoạn ngắn; chủ ngữ rõ ràng, tập trung dạng động từ cơ bản.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-E08 — EASY — A walk in the park

**Topic:** DAILY_LIFE. **Skills:** BASE_VERB, THIRD_PERSON_S, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) go; (2) run.

**Đoạn văn đầy đủ với mọi ô trống:**

> We [1] ___ to the park every afternoon. Our dog comes with us. It [2] ___ beside us on the path.

**Ngân hàng thẻ — chỉ số nguồn:** `0: goes` · `1: runs` · `2: go` · `3: run`

**Đáp án theo thứ tự ô:** Ô 1: **go** (bank[2]); Ô 2: **runs** (bank[1]).

**correctAnswer:** `[2,1]`.

**Đoạn văn đã điền đầy đủ:**

> We go to the park every afternoon. Our dog comes with us. It runs beside us on the path.

**Giải thích tiếng Việt:**

- Ô 1: go. We đi với go nguyên mẫu.
- Ô 2: runs. It chỉ con chó; ngôi thứ ba số ít dùng runs.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | go | go | goes | We đi với go nguyên mẫu. |
| 2 | run | runs | run | It chỉ con chó; ngôi thứ ba số ít dùng runs. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Hai ô trong đoạn ngắn; chủ ngữ rõ ràng, tập trung dạng động từ cơ bản.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M01 — MEDIUM — A lunch without meat

**Topic:** DAILY_LIFE. **Skills:** DO_DOES_NEGATIVE, HAVE_HAS, BASE_VERB.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) do not; (2) have; (3) bring.

**Đoạn văn đầy đủ với mọi ô trống:**

> Minh [1] ___ eat meat at lunch. His lunch box [2] ___ rice and beans instead. His friends [3] ___ fruit to share with him.

**Ngân hàng thẻ — chỉ số nguồn:** `0: don't` · `1: have` · `2: bring` · `3: brings` · `4: doesn't` · `5: has`

**Đáp án theo thứ tự ô:** Ô 1: **doesn't** (bank[4]); Ô 2: **has** (bank[5]); Ô 3: **bring** (bank[2]).

**correctAnswer:** `[4,5,2]`.

**Đoạn văn đã điền đầy đủ:**

> Minh doesn't eat meat at lunch. His lunch box has rice and beans instead. His friends bring fruit to share with him.

**Giải thích tiếng Việt:**

- Ô 1: doesn't. Minh là số ít nên dùng doesn't trước eat nguyên mẫu.
- Ô 2: has. His lunch box là số ít nên dùng has.
- Ô 3: bring. His friends là số nhiều nên dùng bring. Him chỉ Minh.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | do not | doesn't | don't | Minh là số ít nên dùng doesn't trước eat nguyên mẫu. |
| 2 | have | has | have | His lunch box là số ít nên dùng has. |
| 3 | bring | bring | brings | His friends là số nhiều nên dùng bring. Him chỉ Minh. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M02 — MEDIUM — Our evening jobs

**Topic:** FAMILY. **Skills:** DO_DOES_NEGATIVE, SUBJECT_VERB_AGREEMENT, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) do not; (2) cook; (3) wash.

**Đoạn văn đầy đủ với mọi ô trống:**

> My brother and I [1] ___ watch TV before dinner. Dad [2] ___ the meal, and we help him. After dinner, we [3] ___ the dishes together.

**Ngân hàng thẻ — chỉ số nguồn:** `0: don't` · `1: cooks` · `2: cook` · `3: wash` · `4: washes` · `5: doesn't`

**Đáp án theo thứ tự ô:** Ô 1: **don't** (bank[0]); Ô 2: **cooks** (bank[1]); Ô 3: **wash** (bank[3]).

**correctAnswer:** `[0,1,3]`.

**Đoạn văn đã điền đầy đủ:**

> My brother and I don't watch TV before dinner. Dad cooks the meal, and we help him. After dinner, we wash the dishes together.

**Giải thích tiếng Việt:**

- Ô 1: don't. My brother and I tương đương we nên dùng don't trước watch.
- Ô 2: cooks. Dad là ngôi thứ ba số ít nên dùng cooks.
- Ô 3: wash. We chỉ người kể và người anh/em trai, nên dùng wash nguyên mẫu.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | do not | don't | doesn't | My brother and I tương đương we nên dùng don't trước watch. |
| 2 | cook | cooks | cook | Dad là ngôi thứ ba số ít nên dùng cooks. |
| 3 | wash | wash | washes | We chỉ người kể và người anh/em trai, nên dùng wash nguyên mẫu. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M03 — MEDIUM — Ready for class

**Topic:** SCHOOL. **Skills:** BE_NEGATIVE, BE_AGREEMENT, THIRD_PERSON_S.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) be not; (2) arrive; (3) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> Mai [1] ___ late for school. She [2] ___ ten minutes before the bell every day. Her friends [3] ___ ready to read when she joins them.

**Ngân hàng thẻ — chỉ số nguồn:** `0: are` · `1: isn't` · `2: aren't` · `3: arrives` · `4: is` · `5: arrive`

**Đáp án theo thứ tự ô:** Ô 1: **isn't** (bank[1]); Ô 2: **arrives** (bank[3]); Ô 3: **are** (bank[0]).

**correctAnswer:** `[1,3,0]`.

**Đoạn văn đã điền đầy đủ:**

> Mai isn't late for school. She arrives ten minutes before the bell every day. Her friends are ready to read when she joins them.

**Giải thích tiếng Việt:**

- Ô 1: isn't. Mai là số ít nên dùng isn't để nói Mai không đi học muộn.
- Ô 2: arrives. She chỉ Mai nên arrive thêm -s.
- Ô 3: are. Her friends là chủ ngữ số nhiều nên dùng are trước ready.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | be not | isn't | aren't | Mai là số ít nên dùng isn't để nói Mai không đi học muộn. |
| 2 | arrive | arrives | arrive | She chỉ Mai nên arrive thêm -s. |
| 3 | be | are | is | Her friends là chủ ngữ số nhiều nên dùng are trước ready. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M04 — MEDIUM — The chess club

**Topic:** HOBBIES. **Skills:** DO_DOES_QUESTIONS, SUBJECT_VERB_AGREEMENT, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) trợ động từ do trong câu hỏi khẳng định; (2) meet; (3) practise.

**Đoạn văn đầy đủ với mọi ô trống:**

> [1] ___ Leo play chess after school? He [2] ___ his friends in the library on Tuesdays. They [3] ___ together for an hour.

**Ngân hàng thẻ — chỉ số nguồn:** `0: meet` · `1: practise` · `2: meets` · `3: Do` · `4: Does` · `5: practises`

**Đáp án theo thứ tự ô:** Ô 1: **Does** (bank[4]); Ô 2: **meets** (bank[2]); Ô 3: **practise** (bank[1]).

**correctAnswer:** `[4,2,1]`.

**Đoạn văn đã điền đầy đủ:**

> Does Leo play chess after school? He meets his friends in the library on Tuesdays. They practise together for an hour.

**Giải thích tiếng Việt:**

- Ô 1: Does. Leo là một người nên câu hỏi dùng Does; play giữ nguyên mẫu.
- Ô 2: meets. He chỉ Leo nên dùng meets.
- Ô 3: practise. They chỉ Leo và các bạn nên dùng practise nguyên mẫu.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | trợ động từ do trong câu hỏi khẳng định | Does | Do | Leo là một người nên câu hỏi dùng Does; play giữ nguyên mẫu. |
| 2 | meet | meets | meet | He chỉ Leo nên dùng meets. |
| 3 | practise | practise | practises | They chỉ Leo và các bạn nên dùng practise nguyên mẫu. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M05 — MEDIUM — Walking to school

**Topic:** SCHOOL. **Skills:** DO_DOES_QUESTIONS, THIRD_PERSON_IES, BE_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) trợ động từ do trong câu hỏi khẳng định; (2) carry; (3) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> [1] ___ the girls walk to school together? Lily [2] ___ a bright school bag, and her friends walk beside her. Their school [3] ___ near the park.

**Ngân hàng thẻ — chỉ số nguồn:** `0: are` · `1: carry` · `2: is` · `3: carries` · `4: Does` · `5: Do`

**Đáp án theo thứ tự ô:** Ô 1: **Do** (bank[5]); Ô 2: **carries** (bank[3]); Ô 3: **is** (bank[2]).

**correctAnswer:** `[5,3,2]`.

**Đoạn văn đã điền đầy đủ:**

> Do the girls walk to school together? Lily carries a bright school bag, and her friends walk beside her. Their school is near the park.

**Giải thích tiếng Việt:**

- Ô 1: Do. The girls là số nhiều nên câu hỏi dùng Do trước walk nguyên mẫu.
- Ô 2: carries. Lily là số ít; carry có phụ âm trước y nên dùng carries.
- Ô 3: is. Their school là số ít nên dùng is; their không làm school thành số nhiều.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | trợ động từ do trong câu hỏi khẳng định | Do | Does | The girls là số nhiều nên câu hỏi dùng Do trước walk nguyên mẫu. |
| 2 | carry | carries | carry | Lily là số ít; carry có phụ âm trước y nên dùng carries. |
| 3 | be | is | are | Their school là số ít nên dùng is; their không làm school thành số nhiều. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M06 — MEDIUM — A place for books

**Topic:** DAILY_LIFE. **Skills:** WH_QUESTIONS, DO_DOES_QUESTIONS, BE_AGREEMENT, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) trợ động từ do trong câu hỏi khẳng định; (2) put; (3) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> Where [1] ___ An keep her library books? She [2] ___ them on two shelves beside her bed. The shelves [3] ___ low, so she can reach every book.

**Ngân hàng thẻ — chỉ số nguồn:** `0: do` · `1: are` · `2: does` · `3: is` · `4: puts` · `5: put`

**Đáp án theo thứ tự ô:** Ô 1: **does** (bank[2]); Ô 2: **puts** (bank[4]); Ô 3: **are** (bank[1]).

**correctAnswer:** `[2,4,1]`.

**Đoạn văn đã điền đầy đủ:**

> Where does An keep her library books? She puts them on two shelves beside her bed. The shelves are low, so she can reach every book.

**Giải thích tiếng Việt:**

- Ô 1: does. Where hỏi nơi chốn; An là số ít nên dùng does trước An và keep nguyên mẫu.
- Ô 2: puts. She chỉ An nên dùng puts. Them chỉ những quyển sách.
- Ô 3: are. The shelves là số nhiều nên dùng are.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | trợ động từ do trong câu hỏi khẳng định | does | do | Where hỏi nơi chốn; An là số ít nên dùng does trước An và keep nguyên mẫu. |
| 2 | put | puts | put | She chỉ An nên dùng puts. Them chỉ những quyển sách. |
| 3 | be | are | is | The shelves là số nhiều nên dùng are. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M07 — MEDIUM — Making toy cars

**Topic:** HOBBIES. **Skills:** WH_QUESTIONS, DO_DOES_QUESTIONS, HAVE_HAS, EACH.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) trợ động từ do trong câu hỏi khẳng định; (2) build; (3) have.

**Đoạn văn đầy đủ với mọi ô trống:**

> What [1] ___ the two brothers make at their art club? They [2] ___ toy cars from small boxes. Each car [3] ___ four wheels made from bottle tops.

**Ngân hàng thẻ — chỉ số nguồn:** `0: do` · `1: has` · `2: does` · `3: builds` · `4: build` · `5: have`

**Đáp án theo thứ tự ô:** Ô 1: **do** (bank[0]); Ô 2: **build** (bank[4]); Ô 3: **has** (bank[1]).

**correctAnswer:** `[0,4,1]`.

**Đoạn văn đã điền đầy đủ:**

> What do the two brothers make at their art club? They build toy cars from small boxes. Each car has four wheels made from bottle tops.

**Giải thích tiếng Việt:**

- Ô 1: do. The two brothers là số nhiều nên dùng do trong câu hỏi What.
- Ô 2: build. They chỉ hai anh em nên dùng build nguyên mẫu.
- Ô 3: has. Each car nói về từng chiếc xe riêng lẻ, nên dùng has.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | trợ động từ do trong câu hỏi khẳng định | do | does | The two brothers là số nhiều nên dùng do trong câu hỏi What. |
| 2 | build | build | builds | They chỉ hai anh em nên dùng build nguyên mẫu. |
| 3 | have | has | have | Each car nói về từng chiếc xe riêng lẻ, nên dùng has. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M08 — MEDIUM — The school bus

**Topic:** DAILY_ROUTINES. **Skills:** WH_QUESTIONS, DO_DOES_QUESTIONS, SUBJECT_VERB_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) trợ động từ do trong câu hỏi khẳng định; (2) stop; (3) wait.

**Đoạn văn đầy đủ với mọi ô trống:**

> What time [1] ___ the school bus arrive on our street? It [2] ___ outside the bakery at seven. The children [3] ___ there with their school bags each morning.

**Ngân hàng thẻ — chỉ số nguồn:** `0: do` · `1: does` · `2: wait` · `3: waits` · `4: stop` · `5: stops`

**Đáp án theo thứ tự ô:** Ô 1: **does** (bank[1]); Ô 2: **stops** (bank[5]); Ô 3: **wait** (bank[2]).

**correctAnswer:** `[1,5,2]`.

**Đoạn văn đã điền đầy đủ:**

> What time does the school bus arrive on our street? It stops outside the bakery at seven. The children wait there with their school bags each morning.

**Giải thích tiếng Việt:**

- Ô 1: does. The school bus là số ít nên dùng does; arrive sau trợ động từ giữ nguyên mẫu.
- Ô 2: stops. It chỉ xe buýt nên dùng stops.
- Ô 3: wait. The children là số nhiều nên dùng wait.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | trợ động từ do trong câu hỏi khẳng định | does | do | The school bus là số ít nên dùng does; arrive sau trợ động từ giữ nguyên mẫu. |
| 2 | stop | stops | stop | It chỉ xe buýt nên dùng stops. |
| 3 | wait | wait | waits | The children là số nhiều nên dùng wait. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review requested the wording correction above; correction applied and revalidated. Separate publication approval pending.

## PS-L4-M09 — MEDIUM — A quiet reading corner

**Topic:** HOBBIES. **Skills:** FREQUENCY_ADVERBS, FREQUENCY_BEFORE_VERB, FREQUENCY_AFTER_BE, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) usually + read; đặt trạng từ trước động từ; (2) be + always; đặt trạng từ sau be; (3) keep.

**Đoạn văn đầy đủ với mọi ô trống:**

> Ana [1] ___ after dinner. Her room [2] ___ quiet at that time because everyone else stays downstairs. She [3] ___ a small lamp beside her book.

**Ngân hàng thẻ — chỉ số nguồn:** `0: is always` · `1: keeps` · `2: usually reads` · `3: keep` · `4: reads usually` · `5: always is`

**Đáp án theo thứ tự ô:** Ô 1: **usually reads** (bank[2]); Ô 2: **is always** (bank[0]); Ô 3: **keeps** (bank[1]).

**correctAnswer:** `[2,0,1]`.

**Đoạn văn đã điền đầy đủ:**

> Ana usually reads after dinner. Her room is always quiet at that time because everyone else stays downstairs. She keeps a small lamp beside her book.

**Giải thích tiếng Việt:**

- Ô 1: usually reads. Theo vị trí được yêu cầu, usually đứng trước read; Ana là số ít nên dùng usually reads.
- Ô 2: is always. Her room là số ít nên dùng is; always đứng sau be theo yêu cầu: is always.
- Ô 3: keeps. She chỉ Ana nên keep thêm -s: keeps.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | usually + read; đặt trạng từ trước động từ | usually reads | reads usually | Theo vị trí được yêu cầu, usually đứng trước read; Ana là số ít nên dùng usually reads. |
| 2 | be + always; đặt trạng từ sau be | is always | always is | Her room là số ít nên dùng is; always đứng sau be theo yêu cầu: is always. |
| 3 | keep | keeps | keep | She chỉ Ana nên keep thêm -s: keeps. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M10 — MEDIUM — A quiet garden

**Topic:** DAILY_LIFE. **Skills:** FREQUENCY_ADVERBS, FREQUENCY_BEFORE_VERB, FREQUENCY_AFTER_BE, SUBJECT_VERB_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) never + play; đặt trạng từ trước động từ; (2) work; (3) be + often; đặt trạng từ sau be.

**Đoạn văn đầy đủ với mọi ô trống:**

> We [1] ___ loud music in our garden. Our neighbour [2] ___ at night, so he sleeps during the day. He [3] ___ tired when he comes home in the morning.

**Ngân hàng thẻ — chỉ số nguồn:** `0: never play` · `1: play never` · `2: work` · `3: is often` · `4: works` · `5: often is`

**Đáp án theo thứ tự ô:** Ô 1: **never play** (bank[0]); Ô 2: **works** (bank[4]); Ô 3: **is often** (bank[3]).

**correctAnswer:** `[0,4,3]`.

**Đoạn văn đã điền đầy đủ:**

> We never play loud music in our garden. Our neighbour works at night, so he sleeps during the day. He is often tired when he comes home in the morning.

**Giải thích tiếng Việt:**

- Ô 1: never play. We dùng play nguyên mẫu; never đứng trước động từ theo yêu cầu. Never đã mang nghĩa phủ định.
- Ô 2: works. Our neighbour là một người nên dùng works.
- Ô 3: is often. He chỉ người hàng xóm; dùng is và đặt often sau be theo yêu cầu.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | never + play; đặt trạng từ trước động từ | never play | play never | We dùng play nguyên mẫu; never đứng trước động từ theo yêu cầu. Never đã mang nghĩa phủ định. |
| 2 | work | works | work | Our neighbour là một người nên dùng works. |
| 3 | be + often; đặt trạng từ sau be | is often | often is | He chỉ người hàng xóm; dùng is và đặt often sau be theo yêu cầu. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M11 — MEDIUM — Sharing drawing tools

**Topic:** FAMILY. **Skills:** DO_DOES_QUESTIONS, DO_DOES_NEGATIVE, BASE_AFTER_AUXILIARY, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) trợ động từ do trong câu hỏi khẳng định; (2) do not; (3) share.

**Đoạn văn đầy đủ với mọi ô trống:**

> [1] ___ Hoa have her own crayons? She borrows her sister's crayons instead, so she [2] ___ need a new box. Her sister [3] ___ them with her after school.

**Ngân hàng thẻ — chỉ số nguồn:** `0: don't` · `1: Do` · `2: share` · `3: doesn't` · `4: shares` · `5: Does`

**Đáp án theo thứ tự ô:** Ô 1: **Does** (bank[5]); Ô 2: **doesn't** (bank[3]); Ô 3: **shares** (bank[4]).

**correctAnswer:** `[5,3,4]`.

**Đoạn văn đã điền đầy đủ:**

> Does Hoa have her own crayons? She borrows her sister's crayons instead, so she doesn't need a new box. Her sister shares them with her after school.

**Giải thích tiếng Việt:**

- Ô 1: Does. Hoa là số ít nên câu hỏi dùng Does với have nguyên mẫu, không dùng has sau Does.
- Ô 2: doesn't. She chỉ Hoa nên dùng doesn't trước need nguyên mẫu. Hoa mượn bút màu của chị/em gái nên không cần một hộp bút mới.
- Ô 3: shares. Her sister là số ít nên dùng shares. Them chỉ những cây bút màu; her chỉ Hoa.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | trợ động từ do trong câu hỏi khẳng định | Does | Do | Hoa là số ít nên câu hỏi dùng Does với have nguyên mẫu, không dùng has sau Does. |
| 2 | do not | doesn't | don't | She chỉ Hoa nên dùng doesn't trước need nguyên mẫu. Hoa mượn bút màu của chị/em gái nên không cần một hộp bút mới. |
| 3 | share | shares | share | Her sister là số ít nên dùng shares. Them chỉ những cây bút màu; her chỉ Hoa. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review requested the wording correction above; correction applied and revalidated. Separate publication approval pending.

## PS-L4-M12 — MEDIUM — My school bag

**Topic:** SCHOOL. **Skills:** BE_QUESTIONS, HAVE_HAS, BASE_VERB.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) be trong câu hỏi khẳng định; (2) have; (3) carry.

**Đoạn văn đầy đủ với mọi ô trống:**

> [1] ___ my school bag heavy? It [2] ___ only two thin books and a pencil case inside. I [3] ___ it easily on the short walk to school.

**Ngân hàng thẻ — chỉ số nguồn:** `0: has` · `1: carries` · `2: carry` · `3: have` · `4: Are` · `5: Is`

**Đáp án theo thứ tự ô:** Ô 1: **Is** (bank[5]); Ô 2: **has** (bank[0]); Ô 3: **carry** (bank[2]).

**correctAnswer:** `[5,0,2]`.

**Đoạn văn đã điền đầy đủ:**

> Is my school bag heavy? It has only two thin books and a pencil case inside. I carry it easily on the short walk to school.

**Giải thích tiếng Việt:**

- Ô 1: Is. My school bag là số ít; câu hỏi với be bắt đầu bằng Is.
- Ô 2: has. It chỉ chiếc cặp nên dùng has.
- Ô 3: carry. I dùng carry nguyên mẫu, không đổi thành carries.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | be trong câu hỏi khẳng định | Is | Are | My school bag là số ít; câu hỏi với be bắt đầu bằng Is. |
| 2 | have | has | have | It chỉ chiếc cặp nên dùng has. |
| 3 | carry | carry | carries | I dùng carry nguyên mẫu, không đổi thành carries. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M13 — MEDIUM — Fresh air in class

**Topic:** SCHOOL. **Skills:** WH_QUESTIONS, BE_QUESTIONS, SUBJECT_VERB_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) be trong câu hỏi khẳng định; (2) feel; (3) open.

**Đoạn văn đầy đủ với mọi ô trống:**

> Why [1] ___ the classroom windows open every morning? The room [2] ___ hot after the sun comes up. Our teacher [3] ___ the windows to let in fresh air.

**Ngân hàng thẻ — chỉ số nguồn:** `0: open` · `1: opens` · `2: is` · `3: feels` · `4: are` · `5: feel`

**Đáp án theo thứ tự ô:** Ô 1: **are** (bank[4]); Ô 2: **feels** (bank[3]); Ô 3: **opens** (bank[1]).

**correctAnswer:** `[4,3,1]`.

**Đoạn văn đã điền đầy đủ:**

> Why are the classroom windows open every morning? The room feels hot after the sun comes up. Our teacher opens the windows to let in fresh air.

**Giải thích tiếng Việt:**

- Ô 1: are. The classroom windows là số nhiều nên câu hỏi Why dùng are.
- Ô 2: feels. The room là số ít nên dùng feels.
- Ô 3: opens. Our teacher là một người nên dùng opens.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | be trong câu hỏi khẳng định | are | is | The classroom windows là số nhiều nên câu hỏi Why dùng are. |
| 2 | feel | feels | feel | The room là số ít nên dùng feels. |
| 3 | open | opens | open | Our teacher là một người nên dùng opens. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M14 — MEDIUM — Getting to music lessons

**Topic:** DAILY_ROUTINES. **Skills:** DO_DOES_NEGATIVE, SUBJECT_VERB_AGREEMENT, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) do not; (2) drive; (3) take.

**Đoạn văn đầy đủ với mọi ô trống:**

> Mia [1] ___ walk to her music lesson because it is far from home. Her parents [2] ___ her there on Saturdays. She [3] ___ her violin with her every week.

**Ngân hàng thẻ — chỉ số nguồn:** `0: don't` · `1: takes` · `2: doesn't` · `3: drive` · `4: take` · `5: drives`

**Đáp án theo thứ tự ô:** Ô 1: **doesn't** (bank[2]); Ô 2: **drive** (bank[3]); Ô 3: **takes** (bank[1]).

**correctAnswer:** `[2,3,1]`.

**Đoạn văn đã điền đầy đủ:**

> Mia doesn't walk to her music lesson because it is far from home. Her parents drive her there on Saturdays. She takes her violin with her every week.

**Giải thích tiếng Việt:**

- Ô 1: doesn't. Mia là số ít nên dùng doesn't trước walk nguyên mẫu.
- Ô 2: drive. Her parents là số nhiều nên dùng drive.
- Ô 3: takes. She chỉ Mia, không chỉ her parents, nên dùng takes.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | do not | doesn't | don't | Mia là số ít nên dùng doesn't trước walk nguyên mẫu. |
| 2 | drive | drive | drives | Her parents là số nhiều nên dùng drive. |
| 3 | take | takes | take | She chỉ Mia, không chỉ her parents, nên dùng takes. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M15 — MEDIUM — Looking after teeth

**Topic:** DAILY_ROUTINES. **Skills:** FREQUENCY_ADVERBS, THIRD_PERSON_ES, DO_DOES_NEGATIVE, BE_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) brush; (2) do not; chọn cụm đầy đủ; (3) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> Ben always [1] ___ his teeth before bed. He [2] ___ eat sweets after that. His teeth [3] ___ clean when he goes to sleep.

**Ngân hàng thẻ — chỉ số nguồn:** `0: do not` · `1: does not` · `2: brushes` · `3: brush` · `4: are` · `5: is`

**Đáp án theo thứ tự ô:** Ô 1: **brushes** (bank[2]); Ô 2: **does not** (bank[1]); Ô 3: **are** (bank[4]).

**correctAnswer:** `[2,1,4]`.

**Đoạn văn đã điền đầy đủ:**

> Ben always brushes his teeth before bed. He does not eat sweets after that. His teeth are clean when he goes to sleep.

**Giải thích tiếng Việt:**

- Ô 1: brushes. Ben là ngôi thứ ba số ít; brush thêm -es. Always đứng trước động từ chính.
- Ô 2: does not. He chỉ Ben nên dùng does not với eat nguyên mẫu.
- Ô 3: are. His teeth là số nhiều nên dùng are. His không làm teeth thành số ít.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | brush | brushes | brush | Ben là ngôi thứ ba số ít; brush thêm -es. Always đứng trước động từ chính. |
| 2 | do not; chọn cụm đầy đủ | does not | do not | He chỉ Ben nên dùng does not với eat nguyên mẫu. |
| 3 | be | are | is | His teeth là số nhiều nên dùng are. His không làm teeth thành số ít. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-M16 — MEDIUM — The library list

**Topic:** SCHOOL. **Skills:** WHO_SUBJECT_QUESTION, THIRD_PERSON_S, BE_AGREEMENT, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) check; Who là chủ ngữ, hỏi về một người; (2) write; (3) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> One pupil looks after our class library list. Who [1] ___ it every Friday? Ella does. She [2] ___ the names of new books on it. The list [3] ___ beside the bookcase.

**Ngân hàng thẻ — chỉ số nguồn:** `0: check` · `1: is` · `2: are` · `3: checks` · `4: writes` · `5: write`

**Đáp án theo thứ tự ô:** Ô 1: **checks** (bank[3]); Ô 2: **writes** (bank[4]); Ô 3: **is** (bank[1]).

**correctAnswer:** `[3,4,1]`.

**Đoạn văn đã điền đầy đủ:**

> One pupil looks after our class library list. Who checks it every Friday? Ella does. She writes the names of new books on it. The list is beside the bookcase.

**Giải thích tiếng Việt:**

- Ô 1: checks. Đoạn văn nói one pupil nên Who hỏi một người làm chủ ngữ; dùng checks, không đảo do/does.
- Ô 2: writes. She chỉ Ella nên dùng writes. It chỉ danh sách.
- Ô 3: is. The list là số ít nên dùng is; names và books không phải chủ ngữ của câu này.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | check; Who là chủ ngữ, hỏi về một người | checks | check | Đoạn văn nói one pupil nên Who hỏi một người làm chủ ngữ; dùng checks, không đảo do/does. |
| 2 | write | writes | write | She chỉ Ella nên dùng writes. It chỉ danh sách. |
| 3 | be | is | are | The list là số ít nên dùng is; names và books không phải chủ ngữ của câu này. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Ba ô nối các câu cùng chủ đề; phối hợp câu hỏi, phủ định, be/have hoặc vị trí trạng từ.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H01 — HARD — Classroom fish

**Topic:** SCHOOL. **Skills:** ONE_OF, SUBJECT_TRACKING, DO_DOES_QUESTIONS, BE_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) feed; (2) clean; (3) trợ động từ do trong câu hỏi khẳng định; (4) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> One of the boys [1] ___ our classroom fish every morning. The other boys [2] ___ the glass of the tank on Fridays. [3] ___ the boy who brings the food have a special job? The teacher calls him our fish helper, and he [4] ___ very careful.

**Ngân hàng thẻ — chỉ số nguồn:** `0: are` · `1: Do` · `2: cleans` · `3: is` · `4: feed` · `5: feeds` · `6: Does` · `7: clean`

**Đáp án theo thứ tự ô:** Ô 1: **feeds** (bank[5]); Ô 2: **clean** (bank[7]); Ô 3: **Does** (bank[6]); Ô 4: **is** (bank[3]).

**correctAnswer:** `[5,7,6,3]`.

**Đoạn văn đã điền đầy đủ:**

> One of the boys feeds our classroom fish every morning. The other boys clean the glass of the tank on Fridays. Does the boy who brings the food have a special job? The teacher calls him our fish helper, and he is very careful.

**Giải thích tiếng Việt:**

- Ô 1: feeds. One of the boys có từ chính one, chỉ một bạn, nên dùng feeds.
- Ô 2: clean. The other boys là số nhiều nên dùng clean; không lấy one ở câu trước làm chủ ngữ.
- Ô 3: Does. Chủ ngữ chính là the boy nên dùng Does; who brings the food chỉ bổ nghĩa cho boy. Have sau Does giữ nguyên mẫu.
- Ô 4: is. He chỉ bạn phụ trách cho cá ăn nên dùng is trước very careful.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | feed | feeds | feed | One of the boys có từ chính one, chỉ một bạn, nên dùng feeds. |
| 2 | clean | clean | cleans | The other boys là số nhiều nên dùng clean; không lấy one ở câu trước làm chủ ngữ. |
| 3 | trợ động từ do trong câu hỏi khẳng định | Does | Do | Chủ ngữ chính là the boy nên dùng Does; who brings the food chỉ bổ nghĩa cho boy. Have sau Does giữ nguyên mẫu. |
| 4 | be | is | are | He chỉ bạn phụ trách cho cá ăn nên dùng is trước very careful. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H02 — HARD — Bags on the rack

**Topic:** SCHOOL. **Skills:** EACH, HAVE_HAS, BE_AGREEMENT, DO_DOES_NEGATIVE, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) have; (2) be; (3) do not; (4) check.

**Đoạn văn đầy đủ với mọi ô trống:**

> Each girl in our dance club [1] ___ a small bag. The bags [2] ___ on a rack during practice. The girls [3] ___ leave them in the doorway. Their teacher [4] ___ the rack before everyone goes home.

**Ngân hàng thẻ — chỉ số nguồn:** `0: doesn't` · `1: checks` · `2: check` · `3: have` · `4: is` · `5: are` · `6: has` · `7: don't`

**Đáp án theo thứ tự ô:** Ô 1: **has** (bank[6]); Ô 2: **are** (bank[5]); Ô 3: **don't** (bank[7]); Ô 4: **checks** (bank[1]).

**correctAnswer:** `[6,5,7,1]`.

**Đoạn văn đã điền đầy đủ:**

> Each girl in our dance club has a small bag. The bags are on a rack during practice. The girls don't leave them in the doorway. Their teacher checks the rack before everyone goes home.

**Giải thích tiếng Việt:**

- Ô 1: has. Each girl là số ít nên dùng has, dù câu nói về cả câu lạc bộ.
- Ô 2: are. The bags là số nhiều nên dùng are.
- Ô 3: don't. The girls là số nhiều nên dùng don't trước leave. Them chỉ những chiếc túi.
- Ô 4: checks. Their teacher là một người nên dùng checks.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | have | has | have | Each girl là số ít nên dùng has, dù câu nói về cả câu lạc bộ. |
| 2 | be | are | is | The bags là số nhiều nên dùng are. |
| 3 | do not | don't | doesn't | The girls là số nhiều nên dùng don't trước leave. Them chỉ những chiếc túi. |
| 4 | check | checks | check | Their teacher là một người nên dùng checks. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H03 — HARD — Art supplies

**Topic:** SCHOOL. **Skills:** HEAD_NOUN, BE_AGREEMENT, DO_DOES_NEGATIVE, WH_QUESTIONS, DO_DOES_QUESTIONS.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) belong; (2) be; (3) do not; (4) trợ động từ do trong câu hỏi khẳng định.

**Đoạn văn đầy đủ với mọi ô trống:**

> The box of coloured pencils [1] ___ to our art teacher. The pencils [2] ___ for classroom use. She [3] ___ lend them to pupils overnight. Where [4] ___ our teacher keep spare paper? In a cupboard beside the box.

**Ngân hàng thẻ — chỉ số nguồn:** `0: is` · `1: don't` · `2: belongs` · `3: doesn't` · `4: does` · `5: belong` · `6: do` · `7: are`

**Đáp án theo thứ tự ô:** Ô 1: **belongs** (bank[2]); Ô 2: **are** (bank[7]); Ô 3: **doesn't** (bank[3]); Ô 4: **does** (bank[4]).

**correctAnswer:** `[2,7,3,4]`.

**Đoạn văn đã điền đầy đủ:**

> The box of coloured pencils belongs to our art teacher. The pencils are for classroom use. She doesn't lend them to pupils overnight. Where does our teacher keep spare paper? In a cupboard beside the box.

**Giải thích tiếng Việt:**

- Ô 1: belongs. Chủ ngữ là the box, không phải pencils sau of, nên dùng belongs.
- Ô 2: are. Ở câu này the pencils mới là chủ ngữ; số nhiều dùng are.
- Ô 3: doesn't. She chỉ cô giáo nên dùng doesn't với lend nguyên mẫu.
- Ô 4: does. Our teacher là số ít nên câu hỏi Where dùng does với keep nguyên mẫu.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | belong | belongs | belong | Chủ ngữ là the box, không phải pencils sau of, nên dùng belongs. |
| 2 | be | are | is | Ở câu này the pencils mới là chủ ngữ; số nhiều dùng are. |
| 3 | do not | doesn't | don't | She chỉ cô giáo nên dùng doesn't với lend nguyên mẫu. |
| 4 | trợ động từ do trong câu hỏi khẳng định | does | do | Our teacher là số ít nên câu hỏi Where dùng does với keep nguyên mẫu. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H04 — HARD — A small family garden

**Topic:** FAMILY. **Skills:** COMPOUND_SUBJECT, EACH, FREQUENCY_ADVERBS, FREQUENCY_BEFORE_VERB, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) share; (2) grow; (3) usually + visit; đặt trạng từ trước động từ; (4) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> My brother and sister [1] ___ a small garden behind our house. Each of them [2] ___ a different vegetable. Our mother [3] ___ the garden after work. The two children [4] ___ proud when she looks at their plants.

**Ngân hàng thẻ — chỉ số nguồn:** `0: shares` · `1: grows` · `2: is` · `3: share` · `4: grow` · `5: visits usually` · `6: usually visits` · `7: are`

**Đáp án theo thứ tự ô:** Ô 1: **share** (bank[3]); Ô 2: **grows** (bank[1]); Ô 3: **usually visits** (bank[6]); Ô 4: **are** (bank[7]).

**correctAnswer:** `[3,1,6,7]`.

**Đoạn văn đã điền đầy đủ:**

> My brother and sister share a small garden behind our house. Each of them grows a different vegetable. Our mother usually visits the garden after work. The two children are proud when she looks at their plants.

**Giải thích tiếng Việt:**

- Ô 1: share. My brother and sister là hai người nên dùng share.
- Ô 2: grows. Each of them nói về từng người riêng lẻ nên dùng grows.
- Ô 3: usually visits. Our mother là số ít nên dùng visits; đặt usually trước động từ theo yêu cầu.
- Ô 4: are. The two children chỉ anh/em trai và chị/em gái, là số nhiều nên dùng are.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | share | share | shares | My brother and sister là hai người nên dùng share. |
| 2 | grow | grows | grow | Each of them nói về từng người riêng lẻ nên dùng grows. |
| 3 | usually + visit; đặt trạng từ trước động từ | usually visits | visits usually | Our mother là số ít nên dùng visits; đặt usually trước động từ theo yêu cầu. |
| 4 | be | are | is | The two children chỉ anh/em trai và chị/em gái, là số nhiều nên dùng are. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H05 — HARD — Watching tennis

**Topic:** HOBBIES. **Skills:** HEAD_NOUN, SUBJECT_TRACKING, WH_QUESTIONS, DO_DOES_QUESTIONS, DO_DOES_NEGATIVE.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) play; (2) watch; (3) trợ động từ do trong câu hỏi khẳng định; (4) do not.

**Đoạn văn đầy đủ với mọi ô trống:**

> My brother's friends [1] ___ tennis on Saturdays. My brother [2] ___ them from a bench near the court. Why [3] ___ he stay on the bench? He likes watching, but he [4] ___ enjoy playing tennis himself.

**Ngân hàng thẻ — chỉ số nguồn:** `0: doesn't` · `1: plays` · `2: does` · `3: play` · `4: don't` · `5: watch` · `6: watches` · `7: do`

**Đáp án theo thứ tự ô:** Ô 1: **play** (bank[3]); Ô 2: **watches** (bank[6]); Ô 3: **does** (bank[2]); Ô 4: **doesn't** (bank[0]).

**correctAnswer:** `[3,6,2,0]`.

**Đoạn văn đã điền đầy đủ:**

> My brother's friends play tennis on Saturdays. My brother watches them from a bench near the court. Why does he stay on the bench? He likes watching, but he doesn't enjoy playing tennis himself.

**Giải thích tiếng Việt:**

- Ô 1: play. Từ chính của chủ ngữ là friends số nhiều; my brother's chỉ người có những người bạn đó. Dùng play.
- Ô 2: watches. My brother là một người; watch thêm -es thành watches.
- Ô 3: does. He chỉ my brother, không chỉ friends, nên dùng does trong câu hỏi Why.
- Ô 4: doesn't. He vẫn chỉ người anh/em trai nên dùng doesn't với enjoy nguyên mẫu.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | play | play | plays | Từ chính của chủ ngữ là friends số nhiều; my brother's chỉ người có những người bạn đó. Dùng play. |
| 2 | watch | watches | watch | My brother là một người; watch thêm -es thành watches. |
| 3 | trợ động từ do trong câu hỏi khẳng định | does | do | He chỉ my brother, không chỉ friends, nên dùng does trong câu hỏi Why. |
| 4 | do not | doesn't | don't | He vẫn chỉ người anh/em trai nên dùng doesn't với enjoy nguyên mẫu. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H06 — HARD — A bakery near home

**Topic:** DAILY_LIFE. **Skills:** HAVE_HAS, BASE_VERB, FREQUENCY_ADVERBS, FREQUENCY_AFTER_BE, DO_DOES_NEGATIVE.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) have; (2) buy; (3) be + always; đặt trạng từ sau be; (4) do not.

**Đoạn văn đầy đủ với mọi ô trống:**

> My aunt [1] ___ a little bakery near our home. Many people [2] ___ bread there before work. The shop [3] ___ busy on weekday mornings. My aunt [4] ___ open it on Sundays, so she rests at home that day.

**Ngân hàng thẻ — chỉ số nguồn:** `0: is always` · `1: have` · `2: don't` · `3: doesn't` · `4: has` · `5: buys` · `6: always is` · `7: buy`

**Đáp án theo thứ tự ô:** Ô 1: **has** (bank[4]); Ô 2: **buy** (bank[7]); Ô 3: **is always** (bank[0]); Ô 4: **doesn't** (bank[3]).

**correctAnswer:** `[4,7,0,3]`.

**Đoạn văn đã điền đầy đủ:**

> My aunt has a little bakery near our home. Many people buy bread there before work. The shop is always busy on weekday mornings. My aunt doesn't open it on Sundays, so she rests at home that day.

**Giải thích tiếng Việt:**

- Ô 1: has. My aunt là một người nên dùng has.
- Ô 2: buy. Many people là số nhiều nên dùng buy.
- Ô 3: is always. The shop là số ít nên dùng is; always đứng sau be theo vị trí yêu cầu.
- Ô 4: doesn't. My aunt là số ít nên dùng doesn't trước open nguyên mẫu. It chỉ cửa hàng.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | have | has | have | My aunt là một người nên dùng has. |
| 2 | buy | buy | buys | Many people là số nhiều nên dùng buy. |
| 3 | be + always; đặt trạng từ sau be | is always | always is | The shop là số ít nên dùng is; always đứng sau be theo vị trí yêu cầu. |
| 4 | do not | doesn't | don't | My aunt là số ít nên dùng doesn't trước open nguyên mẫu. It chỉ cửa hàng. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H07 — HARD — Choosing library books

**Topic:** SCHOOL. **Skills:** WH_QUESTIONS, DO_DOES_QUESTIONS, EACH, SUBJECT_TRACKING, BE_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) trợ động từ do trong câu hỏi khẳng định; (2) choose; (3) help; (4) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> When [1] ___ the children visit the school library? They go there after lunch on Wednesdays. Each child [2] ___ one book to take home. The librarian [3] ___ them find books they like. The low shelves [4] ___ easy for everyone to reach.

**Ngân hàng thẻ — chỉ số nguồn:** `0: helps` · `1: chooses` · `2: is` · `3: help` · `4: do` · `5: choose` · `6: does` · `7: are`

**Đáp án theo thứ tự ô:** Ô 1: **do** (bank[4]); Ô 2: **chooses** (bank[1]); Ô 3: **helps** (bank[0]); Ô 4: **are** (bank[7]).

**correctAnswer:** `[4,1,0,7]`.

**Đoạn văn đã điền đầy đủ:**

> When do the children visit the school library? They go there after lunch on Wednesdays. Each child chooses one book to take home. The librarian helps them find books they like. The low shelves are easy for everyone to reach.

**Giải thích tiếng Việt:**

- Ô 1: do. The children là số nhiều nên câu hỏi When dùng do với visit.
- Ô 2: chooses. Each child nói về từng em nên dùng chooses.
- Ô 3: helps. The librarian là một người nên dùng helps; them chỉ các em nhỏ.
- Ô 4: are. The low shelves là số nhiều nên dùng are.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | trợ động từ do trong câu hỏi khẳng định | do | does | The children là số nhiều nên câu hỏi When dùng do với visit. |
| 2 | choose | chooses | choose | Each child nói về từng em nên dùng chooses. |
| 3 | help | helps | help | The librarian là một người nên dùng helps; them chỉ các em nhỏ. |
| 4 | be | are | is | The low shelves là số nhiều nên dùng are. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H08 — HARD — Different keys

**Topic:** DAILY_LIFE. **Skills:** WH_QUESTIONS, BE_QUESTIONS, SUBJECT_TRACKING, DO_DOES_NEGATIVE.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) be trong câu hỏi khẳng định; (2) hang; (3) do not; (4) keep.

**Đoạn văn đầy đủ với mọi ô trống:**

> Where [1] ___ the key to Dad's bike lock? The house keys [2] ___ beside the front door, but Dad [3] ___ use those for his bike. He always [4] ___ the bike key in a small pocket in his work bag.

**Ngân hàng thẻ — chỉ số nguồn:** `0: don't` · `1: hang` · `2: keep` · `3: are` · `4: keeps` · `5: hangs` · `6: doesn't` · `7: is`

**Đáp án theo thứ tự ô:** Ô 1: **is** (bank[7]); Ô 2: **hang** (bank[1]); Ô 3: **doesn't** (bank[6]); Ô 4: **keeps** (bank[4]).

**correctAnswer:** `[7,1,6,4]`.

**Đoạn văn đã điền đầy đủ:**

> Where is the key to Dad's bike lock? The house keys hang beside the front door, but Dad doesn't use those for his bike. He always keeps the bike key in a small pocket in his work bag.

**Giải thích tiếng Việt:**

- Ô 1: is. Chủ ngữ the key là số ít nên câu hỏi Where dùng is. Dad's bike lock chỉ bổ nghĩa cho key.
- Ô 2: hang. The house keys là số nhiều nên dùng hang.
- Ô 3: doesn't. Dad là số ít nên dùng doesn't với use; those chỉ chìa khóa nhà.
- Ô 4: keeps. He chỉ Dad nên dùng keeps. Always đứng trước động từ chính.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | be trong câu hỏi khẳng định | is | are | Chủ ngữ the key là số ít nên câu hỏi Where dùng is. Dad's bike lock chỉ bổ nghĩa cho key. |
| 2 | hang | hang | hangs | The house keys là số nhiều nên dùng hang. |
| 3 | do not | doesn't | don't | Dad là số ít nên dùng doesn't với use; those chỉ chìa khóa nhà. |
| 4 | keep | keeps | keep | He chỉ Dad nên dùng keeps. Always đứng trước động từ chính. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H09 — HARD — Before the first lesson

**Topic:** DAILY_ROUTINES. **Skills:** CLAUSE_SUBJECT_TRACKING, FREQUENCY_ADVERBS, FREQUENCY_BEFORE_VERB, FREQUENCY_AFTER_BE, DO_DOES_NEGATIVE.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) usually + check; đặt trạng từ trước động từ; (2) be + always; đặt trạng từ sau be; (3) do not; (4) bring.

**Đoạn văn đầy đủ với mọi ô trống:**

> Before the first lesson starts, Ruby [1] ___ her pencil case. Her pencils [2] ___ sharp because she sharpens them at home. She [3] ___ borrow pencils from other pupils. Her friends [4] ___ their own pencil cases too.

**Ngân hàng thẻ — chỉ số nguồn:** `0: don't` · `1: checks usually` · `2: bring` · `3: always are` · `4: doesn't` · `5: are always` · `6: brings` · `7: usually checks`

**Đáp án theo thứ tự ô:** Ô 1: **usually checks** (bank[7]); Ô 2: **are always** (bank[5]); Ô 3: **doesn't** (bank[4]); Ô 4: **bring** (bank[2]).

**correctAnswer:** `[7,5,4,2]`.

**Đoạn văn đã điền đầy đủ:**

> Before the first lesson starts, Ruby usually checks her pencil case. Her pencils are always sharp because she sharpens them at home. She doesn't borrow pencils from other pupils. Her friends bring their own pencil cases too.

**Giải thích tiếng Việt:**

- Ô 1: usually checks. Ruby là chủ ngữ của mệnh đề chính, nên dùng checks; usually đứng trước động từ theo yêu cầu.
- Ô 2: are always. Her pencils là số nhiều nên dùng are; always đứng sau be theo yêu cầu.
- Ô 3: doesn't. She chỉ Ruby nên dùng doesn't với borrow nguyên mẫu.
- Ô 4: bring. Her friends là số nhiều nên dùng bring, dù Ruby ở câu trước là số ít.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | usually + check; đặt trạng từ trước động từ | usually checks | checks usually | Ruby là chủ ngữ của mệnh đề chính, nên dùng checks; usually đứng trước động từ theo yêu cầu. |
| 2 | be + always; đặt trạng từ sau be | are always | always are | Her pencils là số nhiều nên dùng are; always đứng sau be theo yêu cầu. |
| 3 | do not | doesn't | don't | She chỉ Ruby nên dùng doesn't với borrow nguyên mẫu. |
| 4 | bring | bring | brings | Her friends là số nhiều nên dùng bring, dù Ruby ở câu trước là số ít. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H10 — HARD — Getting to the sports centre

**Topic:** FAMILY. **Skills:** HAVE_HAS, ONE_OF, SUBJECT_TRACKING, DO_DOES_NEGATIVE, WH_QUESTIONS.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) have; (2) do not; (3) walk; (4) trợ động từ do trong câu hỏi khẳng định.

**Đoạn văn đầy đủ với mọi ô trống:**

> My cousins, Ben and Ava, [1] ___ bikes. One of them, Ben, [2] ___ ride to the sports centre. He [3] ___ there because it is close to his home. Why [4] ___ Ava take her bike? She lives farther away.

**Ngân hàng thẻ — chỉ số nguồn:** `0: doesn't` · `1: walk` · `2: have` · `3: does` · `4: do` · `5: don't` · `6: has` · `7: walks`

**Đáp án theo thứ tự ô:** Ô 1: **have** (bank[2]); Ô 2: **doesn't** (bank[0]); Ô 3: **walks** (bank[7]); Ô 4: **does** (bank[3]).

**correctAnswer:** `[2,0,7,3]`.

**Đoạn văn đã điền đầy đủ:**

> My cousins, Ben and Ava, have bikes. One of them, Ben, doesn't ride to the sports centre. He walks there because it is close to his home. Why does Ava take her bike? She lives farther away.

**Giải thích tiếng Việt:**

- Ô 1: have. My cousins gồm Ben và Ava, là số nhiều nên dùng have.
- Ô 2: doesn't. One of them chỉ một người, được nêu rõ là Ben, nên dùng doesn't trước ride.
- Ô 3: walks. He chỉ Ben nên dùng walks; không lấy cousins số nhiều làm chủ ngữ.
- Ô 4: does. Ava là một người nên câu hỏi Why dùng does với take nguyên mẫu.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | have | have | has | My cousins gồm Ben và Ava, là số nhiều nên dùng have. |
| 2 | do not | doesn't | don't | One of them chỉ một người, được nêu rõ là Ben, nên dùng doesn't trước ride. |
| 3 | walk | walks | walk | He chỉ Ben nên dùng walks; không lấy cousins số nhiều làm chủ ngữ. |
| 4 | trợ động từ do trong câu hỏi khẳng định | does | do | Ava là một người nên câu hỏi Why dùng does với take nguyên mẫu. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H11 — HARD — Homework in a busy house

**Topic:** FAMILY. **Skills:** HEAD_NOUN, LEXICAL_DO, BASE_VERB, BE_AGREEMENT, DO_DOES_NEGATIVE.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) do; (2) play; (3) be; (4) do not.

**Đoạn văn đầy đủ với mọi ô trống:**

> The girl with two younger brothers [1] ___ her homework at the kitchen table. Her brothers [2] ___ with their toy cars on the floor. She [3] ___ busy with her maths, so they [4] ___ interrupt her until she finishes.

**Ngân hàng thẻ — chỉ số nguồn:** `0: play` · `1: doesn't` · `2: do` · `3: don't` · `4: does` · `5: is` · `6: are` · `7: plays`

**Đáp án theo thứ tự ô:** Ô 1: **does** (bank[4]); Ô 2: **play** (bank[0]); Ô 3: **is** (bank[5]); Ô 4: **don't** (bank[3]).

**correctAnswer:** `[4,0,5,3]`.

**Đoạn văn đã điền đầy đủ:**

> The girl with two younger brothers does her homework at the kitchen table. Her brothers play with their toy cars on the floor. She is busy with her maths, so they don't interrupt her until she finishes.

**Giải thích tiếng Việt:**

- Ô 1: does. Chủ ngữ chính là the girl, không phải two younger brothers sau with; dùng does trong do her homework.
- Ô 2: play. Her brothers là số nhiều nên dùng play.
- Ô 3: is. She chỉ cô bé nên dùng is trước busy.
- Ô 4: don't. They chỉ hai em trai nên dùng don't với interrupt nguyên mẫu.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | do | does | do | Chủ ngữ chính là the girl, không phải two younger brothers sau with; dùng does trong do her homework. |
| 2 | play | play | plays | Her brothers là số nhiều nên dùng play. |
| 3 | be | is | are | She chỉ cô bé nên dùng is trước busy. |
| 4 | do not | don't | doesn't | They chỉ hai em trai nên dùng don't với interrupt nguyên mẫu. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H12 — HARD — Water bottles for a walk

**Topic:** DAILY_LIFE. **Skills:** EACH, DO_DOES_QUESTIONS, HAVE_HAS, DO_DOES_NEGATIVE, SUBJECT_TRACKING.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) trợ động từ do trong câu hỏi khẳng định; (2) have; (3) do not; (4) check.

**Đoạn văn đầy đủ với mọi ô trống:**

> [1] ___ each child bring a water bottle on the weekly nature walk? The children [2] ___ small bags for their bottles. Their teacher [3] ___ carry all the water herself. She [4] ___ that everyone brings a drink before they leave.

**Ngân hàng thẻ — chỉ số nguồn:** `0: checks` · `1: doesn't` · `2: check` · `3: has` · `4: have` · `5: Does` · `6: don't` · `7: Do`

**Đáp án theo thứ tự ô:** Ô 1: **Does** (bank[5]); Ô 2: **have** (bank[4]); Ô 3: **doesn't** (bank[1]); Ô 4: **checks** (bank[0]).

**correctAnswer:** `[5,4,1,0]`.

**Đoạn văn đã điền đầy đủ:**

> Does each child bring a water bottle on the weekly nature walk? The children have small bags for their bottles. Their teacher doesn't carry all the water herself. She checks that everyone brings a drink before they leave.

**Giải thích tiếng Việt:**

- Ô 1: Does. Each child là số ít nên câu hỏi dùng Does với bring nguyên mẫu.
- Ô 2: have. The children là số nhiều nên dùng have.
- Ô 3: doesn't. Their teacher là một người nên dùng doesn't trước carry.
- Ô 4: checks. She chỉ cô giáo nên dùng checks. Everyone thuộc mệnh đề sau that, không phải chủ ngữ của checks.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | trợ động từ do trong câu hỏi khẳng định | Does | Do | Each child là số ít nên câu hỏi dùng Does với bring nguyên mẫu. |
| 2 | have | have | has | The children là số nhiều nên dùng have. |
| 3 | do not | doesn't | don't | Their teacher là một người nên dùng doesn't trước carry. |
| 4 | check | checks | check | She chỉ cô giáo nên dùng checks. Everyone thuộc mệnh đề sau that, không phải chủ ngữ của checks. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H13 — HARD — Lunchtime games

**Topic:** SCHOOL. **Skills:** WHO_SUBJECT_QUESTION, WHO_OBJECT_QUESTION, DO_DOES_QUESTIONS, SUBJECT_TRACKING, BE_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) lead; Who là chủ ngữ, hỏi về một người; (2) know; (3) trợ động từ do trong câu hỏi khẳng định; Who là tân ngữ; (4) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> One pupil is in charge of our lunchtime games. Who [1] ___ the group? Sara is the leader. She [2] ___ many fun games. Who [3] ___ she invite to join in? Her classmates [4] ___ always welcome.

**Ngân hàng thẻ — chỉ số nguồn:** `0: know` · `1: do` · `2: does` · `3: leads` · `4: knows` · `5: lead` · `6: are` · `7: be`

**Đáp án theo thứ tự ô:** Ô 1: **leads** (bank[3]); Ô 2: **knows** (bank[4]); Ô 3: **does** (bank[2]); Ô 4: **are** (bank[6]).

**correctAnswer:** `[3,4,2,6]`.

**Đoạn văn đã điền đầy đủ:**

> One pupil is in charge of our lunchtime games. Who leads the group? Sara is the leader. She knows many fun games. Who does she invite to join in? Her classmates are always welcome.

**Giải thích tiếng Việt:**

- Ô 1: leads. One pupil xác định một người. Who làm chủ ngữ nên dùng leads, không đảo do/does.
- Ô 2: knows. She chỉ Sara nên dùng knows.
- Ô 3: does. Ở câu này she là chủ ngữ, Who hỏi người được mời. Dùng Who does she invite với invite nguyên mẫu.
- Ô 4: are. Her classmates là số nhiều nên dùng are. Always đứng sau be.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | lead; Who là chủ ngữ, hỏi về một người | leads | lead | One pupil xác định một người. Who làm chủ ngữ nên dùng leads, không đảo do/does. |
| 2 | know | knows | know | She chỉ Sara nên dùng knows. |
| 3 | trợ động từ do trong câu hỏi khẳng định; Who là tân ngữ | does | do | Ở câu này she là chủ ngữ, Who hỏi người được mời. Dùng Who does she invite với invite nguyên mẫu. |
| 4 | be | are | be | Her classmates là số nhiều nên dùng are. Always đứng sau be. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H14 — HARD — Saturday jobs

**Topic:** DAILY_ROUTINES. **Skills:** CLAUSE_SUBJECT_TRACKING, BE_AGREEMENT, DO_DOES_NEGATIVE, LEXICAL_DO.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) be; (2) cook; (3) do not; (4) do.

**Đoạn văn đầy đủ với mọi ô trống:**

> When my parents [1] ___ at home on Saturdays, Dad [2] ___ lunch. Mum [3] ___ wash the dishes because she works in the garden after lunch. I [4] ___ that job while she looks after the plants.

**Ngân hàng thẻ — chỉ số nguồn:** `0: cooks` · `1: is` · `2: doesn't` · `3: cook` · `4: are` · `5: don't` · `6: do` · `7: does`

**Đáp án theo thứ tự ô:** Ô 1: **are** (bank[4]); Ô 2: **cooks** (bank[0]); Ô 3: **doesn't** (bank[2]); Ô 4: **do** (bank[6]).

**correctAnswer:** `[4,0,2,6]`.

**Đoạn văn đã điền đầy đủ:**

> When my parents are at home on Saturdays, Dad cooks lunch. Mum doesn't wash the dishes because she works in the garden after lunch. I do that job while she looks after the plants.

**Giải thích tiếng Việt:**

- Ô 1: are. Trong mệnh đề When, my parents là số nhiều nên dùng are.
- Ô 2: cooks. Chủ ngữ mệnh đề chính là Dad nên dùng cooks, không theo parents ở mệnh đề trước.
- Ô 3: doesn't. Mum là một người nên dùng doesn't trước wash nguyên mẫu.
- Ô 4: do. I đi với do nguyên mẫu. That job chỉ việc rửa bát, không chỉ việc làm vườn.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | be | are | is | Trong mệnh đề When, my parents là số nhiều nên dùng are. |
| 2 | cook | cooks | cook | Chủ ngữ mệnh đề chính là Dad nên dùng cooks, không theo parents ở mệnh đề trước. |
| 3 | do not | doesn't | don't | Mum là một người nên dùng doesn't trước wash nguyên mẫu. |
| 4 | do | do | does | I đi với do nguyên mẫu. That job chỉ việc rửa bát, không chỉ việc làm vườn. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H15 — HARD — A friendly football team

**Topic:** HOBBIES. **Skills:** FREQUENCY_ADVERBS, FREQUENCY_BEFORE_VERB, FREQUENCY_AFTER_BE, HEAD_NOUN, SUBJECT_TRACKING, DO_DOES_NEGATIVE.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) never + shout; đặt trạng từ trước động từ; (2) be + often; đặt trạng từ sau be; (3) help; (4) do not.

**Đoạn văn đầy đủ với mọi ô trống:**

> Our football coach [1] ___ at us when we make mistakes. The players [2] ___ tired after practice. Their captain, Lan, [3] ___ them put away the balls. She [4] ___ blame anyone for a missed goal.

**Ngân hàng thẻ — chỉ số nguồn:** `0: doesn't` · `1: helps` · `2: help` · `3: shouts never` · `4: are often` · `5: don't` · `6: often are` · `7: never shouts`

**Đáp án theo thứ tự ô:** Ô 1: **never shouts** (bank[7]); Ô 2: **are often** (bank[4]); Ô 3: **helps** (bank[1]); Ô 4: **doesn't** (bank[0]).

**correctAnswer:** `[7,4,1,0]`.

**Đoạn văn đã điền đầy đủ:**

> Our football coach never shouts at us when we make mistakes. The players are often tired after practice. Their captain, Lan, helps them put away the balls. She doesn't blame anyone for a missed goal.

**Giải thích tiếng Việt:**

- Ô 1: never shouts. Our football coach là số ít nên dùng shouts; never đứng trước động từ theo yêu cầu và đã mang nghĩa phủ định.
- Ô 2: are often. The players là số nhiều nên dùng are; often đứng sau be theo yêu cầu.
- Ô 3: helps. Their captain, Lan, chỉ một người nên dùng helps; them chỉ các cầu thủ.
- Ô 4: doesn't. She chỉ Lan ở câu ngay trước nên dùng doesn't với blame nguyên mẫu.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | never + shout; đặt trạng từ trước động từ | never shouts | shouts never | Our football coach là số ít nên dùng shouts; never đứng trước động từ theo yêu cầu và đã mang nghĩa phủ định. |
| 2 | be + often; đặt trạng từ sau be | are often | often are | The players là số nhiều nên dùng are; often đứng sau be theo yêu cầu. |
| 3 | help | helps | help | Their captain, Lan, chỉ một người nên dùng helps; them chỉ các cầu thủ. |
| 4 | do not | doesn't | don't | She chỉ Lan ở câu ngay trước nên dùng doesn't với blame nguyên mẫu. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

## PS-L4-H16 — HARD — Music at our cousins' house

**Topic:** HOBBIES. **Skills:** EACH, HAVE_HAS, SUBJECT_TRACKING, WH_QUESTIONS, DO_DOES_QUESTIONS, BE_AGREEMENT.

**Đề:** Chọn thẻ để hoàn thành đoạn văn ở hiện tại đơn theo gợi ý. Mỗi thẻ dùng tối đa một lần; có thẻ dư. Một thẻ có thể gồm nhiều từ. Gợi ý theo thứ tự ô: (1) have; (2) practise; (3) trợ động từ do trong câu hỏi khẳng định; (4) be.

**Đoạn văn đầy đủ với mọi ô trống:**

> Each of my cousins [1] ___ a musical instrument. They [2] ___ together after school twice a week. Where [3] ___ my cousin Nina keep her violin? Her violin case [4] ___ under her bed during the school day.

**Ngân hàng thẻ — chỉ số nguồn:** `0: practises` · `1: does` · `2: are` · `3: has` · `4: practise` · `5: do` · `6: is` · `7: have`

**Đáp án theo thứ tự ô:** Ô 1: **has** (bank[3]); Ô 2: **practise** (bank[4]); Ô 3: **does** (bank[1]); Ô 4: **is** (bank[6]).

**correctAnswer:** `[3,4,1,6]`.

**Đoạn văn đã điền đầy đủ:**

> Each of my cousins has a musical instrument. They practise together after school twice a week. Where does my cousin Nina keep her violin? Her violin case is under her bed during the school day.

**Giải thích tiếng Việt:**

- Ô 1: has. Each of my cousins nói về từng người riêng lẻ nên dùng has, không theo cousins số nhiều.
- Ô 2: practise. They chỉ những người anh/chị/em họ nên dùng practise nguyên mẫu.
- Ô 3: does. My cousin Nina chỉ một người nên câu hỏi Where dùng does với keep nguyên mẫu.
- Ô 4: is. Her violin case là số ít nên dùng is. Her chỉ Nina, không làm case thành số nhiều.

**Kiểm tra từng ô:**

| Ô | Gợi ý hiển thị | Thẻ đúng duy nhất | Thẻ đối chiếu | Căn cứ |
|---|---|---|---|---|
| 1 | have | has | have | Each of my cousins nói về từng người riêng lẻ nên dùng has, không theo cousins số nhiều. |
| 2 | practise | practise | practises | They chỉ những người anh/chị/em họ nên dùng practise nguyên mẫu. |
| 3 | trợ động từ do trong câu hỏi khẳng định | does | do | My cousin Nina chỉ một người nên câu hỏi Where dùng does với keep nguyên mẫu. |
| 4 | be | is | are | Her violin case là số ít nên dùng is. Her chỉ Nina, không làm case thành số nhiều. |

Other bank tokens were considered against the same cue and sentence syntax, including tokens intended for other blanks. Adverb alternatives may be grammatical in other contexts but fail the explicitly requested position. Correct forms are not repeated in the fixed passage text. No answer depends solely on capitalization, a bank index, or eliminating the final unused token.

**Difficulty rationale:** Bốn ô trong đoạn liên kết; theo dõi chủ ngữ giữa các mệnh đề/câu và phối hợp nhiều quy tắc.

**Internal verdict:** grammar PASS; connected meaning PASS; constrained answer uniqueness PASS; answer-leakage audit PASS within the normal attempt contract. Independent review: approved as written, as reported by the user. Separate publication approval pending.

