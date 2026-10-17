# Present Simple Level 5 — thiết kế và phạm vi phê duyệt

Ngày 2026-10-17. Người dùng cho phép triển khai và kiểm thử Level 5; **chưa duyệt nội dung mới và chưa cho publish vào database game**.

## Thiết kế được xác định từ code hiện có

| Hạng mục | Thiết kế hiện tại | Nguồn |
|---|---|---|
| Dạng bài | `TRUE_FALSE_NOT_GIVEN`; một passage và một statement/câu | [seed L5](../../fullstack-todo-app-jwt-authentication/prisma/seed.ts:80), [engine type map](../../fullstack-todo-app-jwt-authentication/src/services/levelAttemptService.ts:12), [schema](../../fullstack-todo-app-jwt-authentication/prisma/schema.prisma:18) |
| Ngân hàng ready | Ít nhất 40 câu published/reviewed, có code và đúng type; quota đủ từng tier | `reviewedBankReady` trong [engine](../../fullstack-todo-app-jwt-authentication/src/services/levelAttemptService.ts) |
| Mỗi lượt | 10 câu: **1 EASY / 3 MEDIUM / 6 HARD**; không lặp trong lượt, tránh hai lượt completed gần nhất khi pool cho phép | `LEVEL_QUOTAS[5]`, `sampleLevelQuestions` trong engine |
| Đáp án | Đúng một enum `TRUE`, `FALSE`, `NOT_GIVEN`; equality chính xác, không chấp nhận string tùy ý/array | `validAnswer`, [grader](../../fullstack-todo-app-jwt-authentication/src/services/fillBlankGrading.ts:43) |
| Shuffle | Shuffle lựa chọn câu và thứ tự câu; snapshot giữ passage, statement và key. Ba nhãn giữ thứ tự hiển thị cố định; không có option-index remapping | `sampleLevelQuestions`, `snapshotQuestion`, TFNG component |
| Điểm | Mỗi câu đúng 10 điểm, không partial credit; chỉ submit khi đủ 10 saved answers | `LevelAttemptService.submit` |
| Qua Level 5 | `score >= level.passScore`; seed và database local hiện tại là **70** | [seed](../../fullstack-todo-app-jwt-authentication/prisma/seed.ts:235), database snapshot |
| Sao Level 5 | ≥90: 3; ≥70: 2; nếu thấp hơn 70 nhưng đạt passScore tùy cấu hình: 1; còn lại 0. Với passScore hiện tại 70, không có kết quả 1 sao | `LevelAttemptService.submit` |
| Coin | Perfect 10/10 đủ điều kiện lần đầu **+40**; nonperfect/repeat/historical perfect/fallback không thưởng conquest. Claim có transaction và unique reward key | [coinRewardService](../../fullstack-todo-app-jwt-authentication/src/services/coinRewardService.ts:6) |
| Mở Level 5 | Có `passedAt` của Level 4 cùng tense | [progressionService](../../fullstack-todo-app-jwt-authentication/src/services/progressionService.ts:16) |

`levels.coinReward` mặc định seed là 50 thuộc cơ chế cũ. Normal attempt dùng `conquestAmount(...,5)=40`; không sửa giá trị legacy hoặc luật reward để triển khai này.

Các ghi chú memory-bank có phần đã cũ (legacy routes và giới hạn component). Tài liệu này đối chiếu runtime engine/schema, không coi ghi chú cũ là hợp đồng hiện hành.

## Quan hệ với BossCheckpoint

Level 5 là normal level, `isBoss=false`. **BossCheckpoint là entity/bank/attempt/progress riêng**, không phải tên khác của Level 5. Checkpoint nhóm 1 bao phủ Level 1–5; phải có đủ năm level và `passedAt` của cả năm, checkpoint đã published, thì mới mở. Không yêu cầu perfect từng level.

Boss lấy **2 câu từ mỗi source level**, tổng 10, từ bảng `boss_questions` riêng. Nội dung Boss là bản riêng, không tự nhập 40 câu mới khi Level 5 được publish. Không sửa ngân hàng Boss trong tác vụ này. Boss hiện có pass threshold 7/10; sao 7→1, 8→2, 9–10→3; conquest perfect đầu **+60 Coin**. Luật sao này khác normal level và được giữ nguyên. Nguồn: [bossService](../../fullstack-todo-app-jwt-authentication/src/services/bossService.ts), [schema BossCheckpoint/BossQuestion](../../fullstack-todo-app-jwt-authentication/prisma/schema.prisma:218).

Progression code còn có gate checkpoint trước normal order 6/11/...; không tạo Level 6/chapter mới hoặc mở rộng phạm vi này.

## Các đề xuất chờ người dùng duyệt

- **40 câu / 4 EASY + 12 MEDIUM + 24 HARD**, bằng bốn lần quota, theo cách tổ chức các level trước. Engine chỉ định minimum 40 và quota, không định nghĩa phân bổ đầy đủ của bank; vì vậy đây là đề xuất, không phải thiết kế đã duyệt.
- Soạn ngân hàng mới từ nội dung Present Simple quen thuộc, thay vì publish nguyên 10 teaching rows trong seed. Các chủ đề/độ khó/40 passage và statement đều chờ duyệt.
- Tổng nhãn dự thảo **14 TRUE / 13 FALSE / 13 NOT GIVEN** để tránh lệch nhãn lớn. Đây là lựa chọn biên tập, không thêm quota nhãn trong sampler.
- TRUE là được bài xác nhận; FALSE cần mâu thuẫn/ngoại lệ rõ; NOT GIVEN là chưa đủ thông tin. Không suy từ nghề ra nơi làm việc, từ việc dùng ra chủ sở hữu, từ thời điểm được nhắc ra phủ định thời điểm khác.
- Confirmation/draft/retry theo yêu cầu triển khai hiện tại; không thay ranh giới final submit hoặc luật chấm/reward.

## Ngân hàng hiện có và rà soát nội dung

Repository chỉ có 10 teaching questions L5 trong seed, không có draft đã duyệt. Ba nhận định seed về football Saturday, juice after lunch, reading morning bị gán FALSE chỉ vì passage nêu thời điểm/đồ uống khác; thiếu phủ định hoặc tính loại trừ nên có rủi ro phải là NOT GIVEN. Không sửa seed hoặc các teaching rows cũ; dự thảo mới M02/M04/M05 dùng phạm vi phủ định/only rõ ràng.

Trong bản trước vòng chỉnh sửa, phiên triển khai đã thêm câu phủ định trực tiếp cho H13. Review độc lập do người dùng cung cấp sau đó chưa phát hiện key sai trong 40 câu, nhưng chỉ ra giải thích H13 chưa dựa đúng câu phủ định và nhiều HARD còn trực tiếp. Kết quả này áp dụng cho [bản trước sửa được lưu nguyên byte](archive/level5-before-editorial-20261017/present-simple-level5-review.md), không phải phê duyệt bản mới.

Vòng biên tập hiện tại sửa 25 mã, gồm 21 đoạn HARD viết lại, hai trích dẫn E04/M10, tiêu đề H14 và nhận định H23. H13 mới dùng hai giới hạn `only` để kết luận về người nhận tiền; không còn dựa vào suy luận rằng người cô nhận tiền thì người anh/em trai không nhận. Giữ cả 40 key, 40 mã, cơ cấu dự thảo 4/12/24 và quota 1/3/6. Không đổi engine, chấm điểm, +40 Coin lần perfect đầu, mở khóa hoặc BossCheckpoint.

Tiêu chí biên tập: EASY nhận diện dữ kiện/mâu thuẫn/thiếu thông tin trực tiếp; MEDIUM diễn đạt lại, đại từ hoặc nối hai dữ kiện đơn giản; HARD kết hợp phạm vi, ngoại lệ, thứ tự, nguyên nhân hoặc phân biệt chủ thể/hoạt động. NOT GIVEN không tự đồng nghĩa khó. Độ khó vẫn là đề xuất; [bảng đánh giá đủ 24 HARD và các điểm còn sát MEDIUM](present-simple-level5-editorial-changes.md) ghi rõ giới hạn. Bản mới đã tự rà nội dung, **chưa có vòng review độc lập mới, chưa được người dùng duyệt và chưa hiệu chuẩn với học sinh**.

Đọc và duyệt: [40 câu cùng đáp án/giải thích](present-simple-level5-review.md). Nguồn JSON: [draft](present-simple-level5-draft.json). Kiểm tra cấu trúc và thống kê: [coverage](present-simple-level5-coverage.md). Authoring flags vẫn `published=false`, `reviewedAt=null`, `independentApproval=false`.

Nguồn chính tiếp tục là JSON; review và coverage được đồng bộ theo bản đó. [Báo cáo vòng biên tập](../qa/present-simple-level5-editorial-revision-report.md) phân biệt validation mới với evidence gameplay của bản trước. Không nạp bản sửa vào bất kỳ database nào trong vòng này.
