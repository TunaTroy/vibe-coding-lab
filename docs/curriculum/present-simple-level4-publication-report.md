# Present Simple Level 4 — local publication

**PUBLISHED**, 2026-10-17 12:21:15 Asia/Bangkok. Authorization: yêu cầu của người dùng trong phiên này, cho phép publish đúng bộ 40 câu đã duyệt vào database local đang phục vụ frontend 5173.

Vào chơi: **http://localhost:5173/play/cmtejaj37000pwmnk7m2wxvux**. Đăng nhập bằng tài khoản đã qua Level 3. Trang chọn level: http://localhost:5173/tenses/cmt78ayze00018jkjsjm3u4j9/levels.

## Xác minh database thực tế

Database đích: **`localhost:5432/todo_app`, schema `public`, PostgreSQL database OID `16388`, server address `::1/128`**.

Không chọn database dựa vào tên. Bằng chứng được đối chiếu theo chuỗi:

1. Module `src/services/api.js` do Vite **5173** thực sự trả về dùng API `http://localhost:4000`.
2. Listener 5173 thuộc Vite PID **16428**; listener 4000 thuộc backend `ts-node --files src/server.ts`, PID **4288**, trong workspace này.
3. Các socket PostgreSQL thuộc PID 4288 có local client ports **59579, 59585, 59586, 59623, 59624**, kết nối `::1:5432`.
4. `pg_stat_activity` khớp các client ports đó với **`datname=todo_app`**. Truy vấn SQL trực tiếp xác nhận schema, địa chỉ, port và OID ở trên. Publisher kiểm tra lại liên kết socket/database trước transaction ghi.

Hai database clone được fix report nhắc đến (`todo_app_coin_test_20261012213207975` và `todo_app_coin_test_20261012213421882`) là môi trường QA cũ. Không kết nối trực tiếp hoặc ghi vào các clone này trong publication hiện tại. Không tạo database mới.

Bằng chứng: [identity.json](../../.local-backups/level4-publication-20261017/identity.json), [process-identity.json](../../.local-backups/level4-publication-20261017/process-identity.json).

## Hồ sơ duyệt và trạng thái fix

Đã đọc editorial review/coverage, technical-readiness audit, [fix report](../qa/present-simple-level4-fix-report.md), [independent review](../qa/present-simple-level4-independent-review.md) và evidence liên quan. Không tìm thấy file handoff riêng; fix report là hồ sơ bàn giao implementation được sử dụng.

Independent review ngày 13/10 **chỉ là checklist chuẩn bị, BLOCKED chờ bàn giao**, chưa có kết luận nghiệm thu độc lập trên bản sửa cuối. Đây là giới hạn của hồ sơ cũ, không được đổi thành independent PASS. Phiên publication này tự kiểm tra lại source và các gate dưới đây; không phát hiện blocker kỹ thuật tái hiện trong phạm vi đó. Không tuyên bố đã thực thi toàn bộ checklist independent review.

Các fix còn hiện diện và được kiểm tra: legacy Cloze GET/POST đóng trước khi trả keys/ghi progress; confirmation chủ động; draft gắn snapshot; server answer ưu tiên; thông báo chấm cả đoạn; pending/retry; touch target tối thiểu 44px. Source fingerprints của **167 file** application/curriculum/schema/publication cũ không đổi trong quá trình thực hiện.

Draft SHA-256 giữ nguyên **`bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7`**. Nội dung, đáp án, metadata và authoring flags trong các file curriculum không thay đổi. Runtime publication dùng `questions.published=true` và `reviewed_at` mới; metadata authoring cũ trong payload được giữ nguyên theo provenance.

## Publication và bảo toàn dữ liệu

Dùng adapter [publish-level4-local.cjs](../../scripts/qa/publish-level4-local.cjs) theo quy trình Level 2/3 sẵn có: strict approved-byte validation → identity/migration inventory → dry-run/collision checks → backup → transaction khóa bảng và so baseline → exact-delta verification → chạy lại read-only.

Không có publisher Level 4 sẵn trong repository, nên adapter tái sử dụng `captureDatabaseState`, canonical/digest, local publication safety, migration integrity, sampler, snapshot mapper và grader hiện có. Không sửa application rules, schema hay migration.

Dry-run: **40 inserts, 0 updates, 0 unpublishes**. Transaction chỉ thêm bộ câu `PS-L4-E01…E08`, `PS-L4-M01…M16`, `PS-L4-H01…H16`. Mọi câu cũ giữ nguyên byte dữ liệu.

| Dữ liệu | Trước | Sau |
|---|---:|---:|
| Câu Level 4 đã publish/review | 0 | **40** |
| EASY / MEDIUM / HARD đã publish | 0 / 0 / 0 | **8 / 16 / 16** |
| Câu Level 4 cũ chưa publish | 10 | 10 |
| Tổng câu trong database | 170 | 210 |
| Users | 8 | 8 |
| Tổng số dư Coin | 700 | 700 |
| Coin transactions / conquest claims | 14 / 6 | 14 / 6 |
| Normal attempts / snapshot questions | 18 / 180 | 18 / 180 |
| Level progress | 17 | 17 |
| Boss attempts / Boss progress | 2 / 1 | 2 / 1 |
| Migration records | 9 | 9 |

Hash **15 bảng ngoài `questions`** khớp trước/sau; từng câu cũ trong `questions` cũng khớp. Bao gồm Level 1/2/3, Boss, lịch sử, tiến độ, Coin và unlock configuration. Giá trị legacy `levels.coin_reward` không bị sửa; API normal attempt dùng reward service hiện hành, đã xác nhận **30 Coin** cho Level 4.

Chạy lại publisher đã trả **`ALREADY_APPLIED: exact delta verified; zero writes`**. Stable-code collision, khác nội dung, trùng code và drift ở bảng được bảo vệ đều được kiểm tra bằng fixture trong bộ nhớ. Một lần kiểm tra lặp sau browser gặp socket pool đã hết hạn; thao tác bị từ chối trước mọi write. Nhánh no-op được chuyển lên trước bước kiểm tra socket tạm thời, vẫn kiểm tra identity, backup và toàn bộ exact delta; chạy lại sau điều chỉnh PASS, không ghi thêm dữ liệu.

## Kiểm tra hiện tại

| Kiểm tra | Kết quả |
|---|---|
| Backend build | PASS |
| Backend unit: level service, sampling, Coin reward | **47/47 PASS**, 3 suites, không ghi database |
| Frontend unit | **22/22 PASS** |
| Frontend build | PASS; warning SVG data-URL có sẵn, không chặn build |
| Chrome Cloze component | **14/14 PASS**, fixture trong bộ nhớ |
| Approved bank/grading | 40 câu, 128 ô; đáp án đúng được nhận, mọi biến thể sai một ô bị chấm sai cả đoạn |
| Mapping/sampling offline | **1.000** snapshot shuffle mappings và **100** lần lấy quota PASS |
| API legacy đang chạy | GET/POST **410**, chỉ message; unauthenticated **401** |
| API normal thật sau publication | **10 câu riêng biệt**, **2/4/4**, **32 ô**, `teachingFallback=false`, reward **30** |
| SQL snapshot thực tế | Đáp án theo bank đã shuffle khớp nội dung đã duyệt; ACTIVE API không lộ keys/explanation/metadata |
| Chrome UI thật 5173 | Login, journey unlock, mở Level 4, draft sau refresh, ô cuối vẫn editable đều PASS |
| Desktop/tablet/mobile | 1440×900, 768×1024, 390×844; không horizontal overflow, target ≥44px |
| Bảo toàn sau cleanup | Cả **16 table fingerprints** khớp chính xác baseline ngay sau publication |

Browser: Chrome **155.0.8059.80**, profile/context riêng. Dùng một QA user mới với password chỉ tồn tại trong bộ nhớ; trước prerequisite nhận 403 và không tạo attempt. Sau đó chỉ tạo prerequisite Level 3 cho QA user để kiểm tra điều kiện mở khóa hiện có. Không sửa progress của tài khoản cũ. UI tạo đúng một ACTIVE QA attempt; chỉ thao tác local draft, không chốt/save đáp án, không nộp bài, không có completed attempt/Coin claim. Sau kiểm tra xóa đúng QA user và các record mới phụ thuộc, xác nhận toàn bộ hash trở về baseline. Không sử dụng session tài khoản chính.

Không chạy lại SQL integration suite/race reward bằng database clone vì authorization cấm chỉnh database khác. Kết quả SQL regression cũ trong fix report vẫn là evidence lịch sử, không được trình bày thành lần chạy hiện tại. Full independent acceptance, physical touch/screen reader và Google OAuth không được kiểm tra lại.

Evidence: [browser checks](../../.local-backups/level4-publication-20261017/browser-checks.json), [API smoke](../../.local-backups/level4-publication-20261017/api-smoke.json), [QA cleanup](../../.local-backups/level4-publication-20261017/qa-owned-record.json), [mobile screenshot](../../.local-backups/level4-publication-20261017/level4-mobile.png), [source fingerprints](../../.local-backups/level4-publication-20261017/source-before.json).

## Backup và rollback

Thư mục: **`C:\Users\AD\Documents\vibe-coding-lab\.local-backups\level4-publication-20261017\`** (được Git ignore).

- [Full PostgreSQL backup](../../.local-backups/level4-publication-20261017/todo_app-before-level4.dump), tạo trước mọi write, **89.367 bytes**.
- SHA-256: `caeb284be338a8cbbc97d5fc308254d83dff70c39215908aa5871abb1da088a4`.
- [Backup receipt](../../.local-backups/level4-publication-20261017/backup.json): 95 archive entries; TOC và giải mã toàn bộ archive sang SQL PASS; source baseline không đổi trong lúc backup.
- [Plan/before snapshot](../../.local-backups/level4-publication-20261017/plan.json), [publication result](../../.local-backups/level4-publication-20261017/result.json), [rollback instructions](../../.local-backups/level4-publication-20261017/ROLLBACK.md).

Rollback đã chuẩn bị trước publication, **chưa thực thi**: từ repository root chạy `node scripts/qa/publish-level4-local.cjs rollback`. Guard chốt database/OID và content; chỉ xóa câu do publication tạo nếu chưa có attempt tham chiếu. Câu đã được dùng trong lịch sử sẽ được unpublish và giữ lại. Mọi bảng khác được kiểm tra hash trong transaction. Không restore toàn bộ dump đè lên game đang chạy vì sẽ làm mất gameplay phát sinh sau backup.

**Chưa diễn tập restore**: không tạo/ghi database khác theo yêu cầu. Backup được kiểm tra archive và giải mã, không gọi đó là restore-tested.

Không deploy, push, commit, migration, general seed, đổi `.env`, sửa unlock rule hoặc dừng/restart các server dùng chung. Chỉ database đích đã xác minh nhận publication và dữ liệu QA tạm đã cleanup.
