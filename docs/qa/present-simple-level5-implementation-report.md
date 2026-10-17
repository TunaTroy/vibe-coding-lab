# Present Simple Level 5 — implementation và bàn giao

> **Phạm vi lịch sử — ghi chú sau vòng chỉnh sửa nội dung 2026-10-17:** Các kết quả test và SHA-256 bên dưới thuộc bản trước chỉnh sửa, SHA `2cdd4ba0c711deec847d97427c44d2b00ed05dd83678e567578ec38c88947011`. [Bản nội dung đã được test](../curriculum/archive/level5-before-editorial-20261017/present-simple-level5-review.md) và [bản nguyên gốc của báo cáo này](../curriculum/archive/level5-before-editorial-20261017/present-simple-level5-implementation-report.md) đã được lưu. Các link canonical/review bên dưới hiện mở bản mới; không dùng PASS lịch sử để tuyên bố đã chơi thử văn bản mới. Review độc lập được người dùng cung cấp áp dụng cho bản cũ, không phải duyệt bản mới. Xem [báo cáo biên tập hiện tại](present-simple-level5-editorial-revision-report.md) và [bảng trước/sau](../curriculum/present-simple-level5-editorial-changes.md). Engine và luật chơi không đổi; chưa publish.

Ngày 2026-10-17, Asia/Bangkok. **Chức năng triển khai và kiểm thử PASS trong phạm vi dưới đây. Nội dung mới CHƯA ĐƯỢC DUYỆT; Level 5 CHƯA PUBLISH vào database game local.**

## Nội dung để duyệt và nguồn thiết kế

- [40 câu đọc dễ duyệt, kèm đáp án và giải thích tiếng Việt](../curriculum/present-simple-level5-review.md).
- [Thiết kế, nguồn code và các đề xuất chưa duyệt](../curriculum/present-simple-level5-design.md).
- [JSON canonical](../curriculum/present-simple-level5-draft.json) và [coverage](../curriculum/present-simple-level5-coverage.md).

Dạng bài có sẵn là **TRUE / FALSE / NOT GIVEN** (`QuestionType.TRUE_FALSE_NOT_GIVEN`), một đoạn và một nhận định. Mỗi lượt **10 câu, quota 1 EASY / 3 MEDIUM / 6 HARD** từ `LEVEL_QUOTAS[5]`. Chấm một enum chính xác; mỗi câu đúng 10 điểm. `passScore` hiện tại 70; normal level cho 2 sao ở 70–80, 3 sao ở 90–100; dưới 70 là 0 sao. Perfect đầu đủ điều kiện **+40 Coin**, lần sau +0.

Level 5 mở sau Level 4 passed. BossCheckpoint nhóm 1 là entity riêng; mở khi cả Level 1–5 passed, không yêu cầu perfect. Boss dùng bank riêng, 2 câu từ mỗi source level, +60 conquest lần perfect đầu. Các luật này không bị thay đổi.

Chỉ có 10 teaching questions trong seed, chưa có bank L5 đã duyệt. Ngân hàng **40 câu / 4–12–24** là **đề xuất** theo minimum 40 của engine và tỷ lệ quota; label tổng **14 TRUE / 13 FALSE / 13 NOT GIVEN** cũng là lựa chọn biên tập chưa được duyệt. Không thêm quota nhãn. Ba nhãn có thứ tự hiển thị cố định; shuffle áp dụng cho câu và thứ tự câu, không cần remap index của nhãn.

Tất cả source flags giữ `published=false`, `reviewedAt=null`, `independentApproval=false`. SHA-256 JSON: **`2cdd4ba0c711deec847d97427c44d2b00ed05dd83678e567578ec38c88947011`**.

## Rà soát nội dung khác với kiểm tra tự động

**Rà soát nội dung nội bộ:** đã đọc từng passage/statement/rationale; dùng Present Simple cho ngữ cảnh thói quen, trạng thái và lịch thường lệ. FALSE phải có mâu thuẫn hoặc ngoại lệ rõ; không suy FALSE chỉ vì bài nhắc thời gian khác. NOT GIVEN không suy nghề nghiệp → nơi làm, sử dụng → sở hữu, nhiệm vụ → sở thích. Đã làm rõ wording H13/H19/H22 trong lượt biên tập. Chi tiết từng câu nằm trong bản review. Đây là rà soát của phiên triển khai, **không phải independent acceptance hoặc user approval**.

**Tự động:** strict schema, 40 mã/đoạn riêng biệt, đúng tier/mã, quota, enum, evidence nằm trong passage, giải thích có tiếng Việt, flags unpublished. Unit tests kiểm tra key/snapshot/grader. Các kiểm tra này **không chứng minh** tính tự nhiên, ngữ nghĩa duy nhất hoặc độ khó phù hợp với học sinh. Chưa có learner calibration.

## Thay đổi chức năng

| File | Hành vi mới |
|---|---|
| `frontend/src/components/quiz/type/TrueFalseNotGivenQuestion.jsx` | Chọn/đổi/bỏ lựa chọn trước xác nhận; nút “Chốt đáp án”; trạng thái đang lưu, retry trực tiếp, giữ lựa chọn khi lỗi; double-confirm guard; giải thích TRUE/FALSE/NOT GIVEN và ranh giới lưu/nộp/chấm; target ≥44px, aria-pressed/live status. Boss vẫn dùng parent draft và một confirmation của Boss. |
| `frontend/src/services/matchingDrafts.js` | Thêm namespace `vibe.true-false-draft.v1:` và scalar enum draft; bind user, level, attempt, snapshot-question ID, prompt, passage, statement. TTL 24 giờ; server answer/completion ưu tiên; auth/logout cleanup bao phủ cả ba loại draft, giữ tương thích Matching/Cloze. |
| `frontend/src/pages/PlayLevelPage.jsx`, `QuestionRenderer.jsx` | Nối `trueFalseInteraction` vào snapshot flow sẵn có; không đổi endpoint/save/submit/reward. |
| `src/services/levelService.ts`, `src/controllers/levelController.ts` (backend) | Level order 5 hoặc bank chứa TFNG phải dùng normal attempts; legacy GET và POST trả 410 trước khi trả keys/chấm/cập nhật progress. Guard Cloze vẫn giữ. Malformed body có thể bị validation trả 400 trước guard. |
| `src/services/levelAttemptService.ts` | Kiểm tra passage/statement không rỗng và enum hợp lệ; TFNG snapshot giữ public text và explanation cho completed review, bỏ metadata nguồn; ACTIVE serialization chỉ trả passage/statement. |
| `src/curriculum/presentSimpleLevel5Draft.ts` | Reader/validator offline strict cho draft, không chứa publisher. |

Thêm `level5Draft.test.ts`, `level5AttemptIntegration.test.ts`, `trueFalseDrafts.test.js`, Chrome component harness và scripts QA trong `scripts/qa/level5-*`. Frontend test command bao gồm draft test mới. Không sửa schema, migration, seed, grading formula, quota, reward/progression service hoặc Boss bank. Các file publication Level 4 untracked có từ tác vụ trước được giữ nguyên, không tính vào thay đổi Level 5.

## Môi trường test và bảo toàn database

| Vai trò | Database / identity |
|---|---|
| Game source, chỉ đọc | `localhost:5432/todo_app`, schema public, address `::1/128`, OID **16388** |
| Gameplay clone mới | `todo_app_coin_test_20261017065622554`, OID **31824** |
| SQL suite DB mới, schema-only restore | `todo_app_coin_test_20261017070156565`, OID **32275** |
| Frontend / backend QA | `http://localhost:4295` / `http://localhost:4215` |
| Browser | Chrome **155.0.8059.80**, Playwright, context riêng |

Isolation được chứng minh bằng thao tác tạo clone mới từ backup trong phiên này, SQL identity/loopback/schema, **OID khác source**, và hash đủ 16 bảng sau restore khớp source baseline. Không dựa vào chữ “test” trong tên. Receipt guard được kiểm tra trước fixture, server, test suite và postflight. Suite dùng database schema-only riêng để các stable-code publication tests không đụng các bank đã clone.

Chỉ gameplay clone được thêm 40 TFNG draft fixtures có runtime published/reviewed để test. Những flags này **không phải phê duyệt nội dung**. Không gọi publisher hoặc general seed. Teaching rows cũ trong clone không đổi. QA users được đăng ký qua UI; Level 1–4 được chơi thật để mở Level 5, không sửa progress của user gốc. QA attempts/Coin được giữ trong clone làm evidence.

**PASS bảo toàn:** tất cả 16 bảng source khớp count/hash trước/sau, bao gồm Level 1–4, lịch sử, tiến độ, Coin, Boss và 9 migration records. Trong clone, mọi record có primary key thuộc source backup cũng khớp; chỉ có record mới cho fixture/QA. [Preflight](../../test-results/level5-implementation/20261017/database-preflight.json), [source postflight](../../test-results/level5-implementation/20261017/database-postflight.json), [clone original records](../../test-results/level5-implementation/20261017/clone-original-records-integrity.json).

Backup trước test: **`C:\Users\AD\Documents\vibe-coding-lab\.local-backups\todo_app_before_level5_20261017065622554.dump`**. Clone đã restore và so toàn bộ table hashes thành công. Không cần rollback source vì không ghi source. State/QA credentials nằm trong `.local-backups` được ignore; không in password/JWT trong evidence. Quét artifact text: **0 credential/JWT hits**.

## Kết quả thực thi

| Hạng mục | Trạng thái / kết quả | Evidence |
|---|---|---|
| Backend Jest toàn bộ | **PASS: 346/346**, 31 suites, SQL DB cô lập | [Log](../../test-results/level5-implementation/20261017/backend-tests.log), [DB receipt](../../test-results/level5-implementation/20261017/backend-test-environment.json) |
| Backend build | **PASS** `npm.cmd run build` | `tsc -p tsconfig.json`, exit 0 |
| Frontend unit | **PASS: 25/25** | [Log](../../test-results/level5-implementation/20261017/frontend-unit.log) |
| Frontend build | **PASS**; warning SVG data URL có sẵn | [Log](../../test-results/level5-implementation/20261017/frontend-build.log) |
| TFNG React/Chrome component | **PASS: 11 checks** | [Results](../../test-results/level5-implementation/20261017/true-false-components.json) |
| Matching / Cloze component regression | **PASS: 14 + 14** | [Matching log](../../test-results/level5-implementation/20261017/matching-component.log), [Cloze log](../../test-results/level5-implementation/20261017/cloze-component.log) |
| Real Chrome + API + SQL gameplay/privacy | **PASS: 43 recorded checks**, 0 FAIL | [Normal journey, 33 checks](../../test-results/level5-implementation/20261017/browser-20261017070651215/checks.json), [Boss/privacy, 10 checks](../../test-results/level5-implementation/20261017/boss-privacy-1792221100150/checks.json) |
| Structural content validation | **PASS**, không phải editorial approval | [Results](../../test-results/level5-implementation/20261017/content-checks.json) |
| Database integrity | **PASS**, source và mọi original clone row không đổi | Evidence ở trên |
| Git whitespace check | **PASS** | `git diff --check`; chỉ cảnh báo quy đổi LF/CRLF của Git |
| Publication game local | **BLOCKED / chờ người dùng duyệt nội dung**, không thử thực thi | Tất cả source draft flags vẫn false/null |
| Independent content review, learner calibration | **NOT TESTED / chưa nghiệm thu độc lập** | Nội dung đang chờ duyệt |
| Physical touch, screen reader, Google OAuth, production deployment | **NOT TESTED** | Không đồng nhất Chrome viewport/aria với kiểm thử thiết bị hay assistive tech thật |

Lần Jest đầu có **1 FAIL ở test harness**: test mong 410 nhưng gửi `answers: []` nên validation trả 400 trước service. Đã dùng valid legacy payload để kiểm tra đúng exploit boundary; không nới response contract hoặc sửa sản phẩm để ép test PASS. [Log ban đầu](../../test-results/level5-implementation/20261017/backend-tests-initial.log) được giữ; lần cuối toàn bộ 346 PASS. Không còn FAIL kỹ thuật chưa xử lý trong phạm vi báo cáo.

## Các hành vi đã kiểm tra bằng Chrome thật

- Fresh QA learner bị khóa Level 5. Chơi perfect Level 1/2/3/4 qua UI nhận đúng 10/15/20/30 Coin, mở Level 5. Không thay lịch sử thật.
- Mỗi lượt L5 có 10 source question ID riêng biệt, quota 1/3/6, enum snapshot khớp draft; ACTIVE payload không keys/review/explanation/metadata. SQL test còn kiểm tra tránh hai lượt gần nhất, incomplete submit, sai enum/foreign snapshot ID, ownership, forged grading fields và concurrent submit.
- Chọn sai rồi đổi đúng, bỏ chọn, refresh, đi trang khác quay lại: cùng attempt, draft vẫn editable; chưa chốt không có saved answer.
- Abort PUT trước write: giữ lựa chọn, retry rõ. Delayed PUT và double click: thông báo đang lưu, chỉ một save. PUT được server nhận nhưng response mất: reload nhận server answer, bỏ draft cũ và mở câu chưa trả lời tiếp theo.
- Nộp bài mất mạng: saved answers giữ nguyên, retry được. Response final submit mất sau khi server chấm: retry trả kết quả cũ, không thêm reward.
- 6/10 → 60 điểm, 0 sao, 0 Coin, Boss khóa; 7/10 → 70 điểm, 2 sao, 0 Coin, Boss mở; 8/10 → 2 sao, 0 Coin; 9/10 → 3 sao, 0 Coin; perfect đầu → 3 sao, +40; perfect lặp → +0. Balance QA sau L1–4 là 75, sau L5 là 115.
- Review từng câu của bài 60, 70 và các bài perfect: saved key đúng, giải thích tiếng Việt đúng nguồn; refresh review vẫn hoạt động. Không dùng source hiện tại để đổi kết quả snapshot đã hoàn thành.
- Legacy GET và valid POST trên live QA backend **teaching flag=true** trả 410 trong ACTIVE attempt. SQL regression kiểm tra cả production/test và flag true/false/unset. Không khóa lỗi chỉ bằng UI.
- Invalid session thực tế trả 401, chuyển login và cleanup draft. Account mới không thừa hưởng draft, không đọc/lưu/nộp attempt của QA account trước (404), và vẫn bị khóa Level 5 (403).
- Boss chơi đủ hai lượt perfect trên bank có sẵn: quota 2 câu/source level, TFNG sửa được trước parent confirmation, không có confirmation lồng. Reward +60 rồi +0, chỉ một claim; balance QA 115→175. Không thay nội dung Boss hoặc đánh giá lại chất lượng ngôn ngữ của bank Boss cũ.
- Desktop 1440×900, tablet 768×1024, mobile 390×844: không horizontal overflow, các control TFNG ≥44px. Mobile cần cuộn theo độ dài bài và hướng dẫn.

Ảnh: [mobile](../../test-results/level5-implementation/20261017/browser-20261017070651215/mobile.png), [save retry](../../test-results/level5-implementation/20261017/browser-20261017070651215/save-error-retry.png), [saving](../../test-results/level5-implementation/20261017/browser-20261017070651215/saving.png), [first perfect L5](../../test-results/level5-implementation/20261017/browser-20261017070651215/result-10-3.png), [Boss perfect](../../test-results/level5-implementation/20261017/boss-privacy-1792221100150/boss-perfect-0.png).

## Trạng thái bàn giao

[Execution summary](../../test-results/level5-implementation/20261017/execution-summary.json) lưu kết quả tổng; [source-final.json](../../test-results/level5-implementation/20261017/source-final.json) ghi hash 172 file cuối phiên, gồm application/curriculum/schema. Đây là final manifest, không được gọi là snapshot atomically captured trước mỗi test.

Đã dừng đúng PID của server QA 4215/4295; port QA không còn listener. Server game 4000/5173 vẫn chạy, không bị restart bởi tác vụ. [Cleanup receipt](../../test-results/level5-implementation/20261017/server-cleanup.json). Các URL QA không còn phục vụ sau bàn giao; evidence và clone được giữ.

Không commit, push, deploy, migration hoặc general seed. Không có Level 5 publication vào `todo_app`. Bước tiếp theo là người dùng duyệt 40 câu và các đề xuất phân bổ; sau đó mới chuẩn bị publication riêng với identity/preflight/backup/collision/idempotency gates.
