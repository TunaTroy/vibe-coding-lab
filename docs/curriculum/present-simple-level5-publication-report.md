# Present Simple Level 5 — local publication

**PUBLISHED** lúc **15:06:11 ngày 17/10/2026, Asia/Bangkok** (`2026-10-17T08:06:11.897Z`). Người dùng đã duyệt bộ 40 câu sau vòng chỉnh sửa và cho phép publish vào database game local. [Receipt phê duyệt và hash](present-simple-level5-approval.json) ghi nhận trạng thái hiện hành.

Vào chơi: **http://localhost:5173/play/cmtejaj3c0011wmnkk0m9e5p1**. Đăng nhập bằng tài khoản đã qua Level 4. Trang chọn level: http://localhost:5173/tenses/cmt78ayze00018jkjsjm3u4j9/levels.

## Phiên bản đã publish

Nguồn chính: [present-simple-level5-draft.json](present-simple-level5-draft.json), SHA-256:

`54c39bcf705538e5df00dcf37807c1d032a973a14099fe9ff8aef6d80368c14b`.

Đã đối chiếu hash JSON, [review đủ 40 câu](present-simple-level5-review.md) và [bảng trước/sau](present-simple-level5-editorial-changes.md) với manifest bàn giao editorial. Đúng bản **25 mã chỉnh sửa / 21 đoạn HARD viết lại**, không dùng archive có hash `2cdd4ba0…`.

- 40 mã duy nhất: `PS-L5-E01…E04`, `PS-L5-M01…M12`, `PS-L5-H01…H24`.
- Phân bổ **4 EASY / 12 MEDIUM / 24 HARD**; đáp án **14 TRUE / 13 FALSE / 13 NOT_GIVEN**.
- Nội dung, key, giải thích và metadata của cả 40 record runtime khớp nguồn đã duyệt.

Giữ nguyên byte của các tài liệu và JSON đã được duyệt để bảo toàn hash. Các chữ “dự thảo/chưa duyệt” và cờ authoring trong bản editorial là trạng thái tại thời điểm tạo tài liệu; receipt phê duyệt và báo cáo này ghi nhận quyết định mới nhất của người dùng. Runtime dùng `questions.published=true`, `reviewedAt` tại publication. Không biến quyết định duyệt của người dùng thành tuyên bố đã hiệu chuẩn độ khó với học sinh.

## Xác minh database đang phục vụ game

Đích: **`localhost:5432/todo_app`**, schema **`public`**, database OID **`16388`**, địa chỉ server **`::1/128`**.

Chuỗi bằng chứng hiện tại, không chỉ dựa vào tên database:

1. Module `src/services/api.js` do Vite **5173** thực sự trả về dùng API **`http://localhost:4000`**.
2. Listener 5173 thuộc Vite PID **8872**; listener 4000 thuộc backend PID **22996**, entry point `ts-node --files src/server.ts` trong workspace này.
3. Socket PostgreSQL của PID 22996 dùng client ports **57288, 53034, 53033, 53032, 53031**, kết nối loopback cổng 5432.
4. `pg_stat_activity` khớp các client ports đó với `todo_app`. Truy vấn trực tiếp xác nhận database/schema/address/port/OID. Publisher kiểm tra lại liên kết này trước transaction ghi.

Clone gameplay Level 5 `todo_app_coin_test_20261017065622554` có OID **31824**; database suite `todo_app_coin_test_20261017070156565` có OID **32275**. Các OID khác với đích và không thuộc socket backend 4000. Chỉ đọc danh mục `pg_database` để phân biệt; không kết nối vào hoặc ghi các clone, không tạo database mới.

Evidence: [identity.json](../../.local-backups/level5-publication-20261017/identity.json), [process-identity.json](../../.local-backups/level5-publication-20261017/process-identity.json). Không ghi credentials vào báo cáo hoặc các receipt nhận diện.

## Publication và phạm vi dữ liệu thay đổi

Dùng [adapter Level 5](../../scripts/qa/publish-level5-local.cjs) từ quy trình publication Level 4/Level 2–3 hiện có: xác minh approved bytes → identity → migration inventory chỉ đọc → dry-run/collision checks → backup → transaction khóa bảng, so baseline và ghi → exact-delta verification → chạy lại.

Tái sử dụng `captureDatabaseState`, canonical/digest, local identity safety, migration integrity, bank readiness, snapshot mapper, grader và reward service hiện có. **168 file ứng dụng/schema/seed đã kiểm thử trước vẫn cùng hash**; không sửa engine, component hoặc luật chơi.

Plan và kết quả: **40 inserts, 0 updates, 0 unpublishes**. Chỉ thêm 40 câu Level 5 đã duyệt, có stable code và timestamp reviewed. Mười teaching rows Level 5 cũ vẫn giữ nguyên và chưa publish. Mọi câu Level 1–4/Boss được giữ nguyên.

| Dữ liệu | Trước | Sau publication và cleanup QA |
|---|---:|---:|
| Câu Level 5 published/reviewed | 0 | **40** |
| EASY / MEDIUM / HARD đã publish ở Level 5 | 0 / 0 / 0 | **4 / 12 / 24** |
| Teaching rows Level 5 cũ chưa publish | 10 | 10 |
| Tổng câu trong database | 210 | **250** |
| Users / tổng Coin | 8 / 700 | 8 / 700 |
| Normal attempts / snapshot questions | 22 / 220 | 22 / 220 |
| Level progress | 18 | 18 |
| Coin transactions / conquest claims | 14 / 6 | 14 / 6 |
| Boss attempts / Boss progress | 2 / 1 | 2 / 1 |
| Migration records | 9 | 9 |

Hash của **15 bảng ngoài `questions`** khớp trước/sau. Từng record cũ trong `questions` cũng khớp; 40 record mới đúng code/nội dung/phân bổ. Không reset lịch sử, tiến độ, Coin hoặc mở khóa thủ công tài khoản chính.

Chạy lại publication thực tế trả **`ALREADY_APPLIED: exact delta verified; zero writes`**. Kiểm tra sau browser tiếp tục xác nhận đúng delta và không còn thay đổi chờ ghi. Nếu database có thay đổi ngoài plan, guard sẽ từ chối ghi để tránh đè dữ liệu; không tự chèn thêm bản trùng.

Evidence: [plan.json](../../.local-backups/level5-publication-20261017/plan.json), [result.json](../../.local-backups/level5-publication-20261017/result.json), [source preservation](../../.local-backups/level5-publication-20261017/source-preservation.json).

## Luật chơi và kiểm tra sau publication

Quota giữ **1 EASY / 3 MEDIUM / 6 HARD** mỗi lượt. Chấm đúng một enum cho mỗi nhận định, 10 điểm/câu; passScore hiện tại 70. Perfect đầu đủ điều kiện **+40 Coin**, perfect lặp **+0**. Level 5 mở sau Level 4 passed; BossCheckpoint nhóm 1 mở khi đủ Level 1–5 passed và checkpoint published. Không thay `levels.coinReward=50` legacy: API normal attempt dùng reward service hiện hành và trả **40**.

| Kiểm tra | Kết quả / evidence |
|---|---|
| Approved version, review/change tables, 40 mã/enum/phân bổ | **PASS**; hash khớp bàn giao editorial, strict validator hiện có |
| Snapshot mapping và grader trên nguồn cuối | **PASS**; key/đoạn/nhận định/giải thích giữ đúng; mỗi câu kiểm tra cả ba enum |
| Publisher guards trong bộ nhớ | **PASS**: foreign code, conflicting content, duplicate code, repeat zero writes, protected-table drift, Coin drift; [receipt](../../.local-backups/level5-publication-20261017/publisher-guards.json) |
| Idempotency thật trên database đích | **PASS**; lần apply thứ hai không ghi |
| Live API bài mới | **PASS**: 10 ID riêng, 1/3/6, `teachingFallback=false`, reward 40, SQL snapshot khớp nguồn cuối; [API smoke](../../.local-backups/level5-publication-20261017/api-smoke.json) |
| ACTIVE privacy | **PASS**: chỉ passage/statement, không key/explanation/metadata; legacy GET trả 410 |
| Local Chrome UI | **PASS**: đăng nhập, trạng thái khóa/mở, mở Level 5, đúng đoạn/nhận định và ba nhãn, refresh cùng attempt |
| Desktop/mobile | **PASS**: 1440×900 và 390×844, không tràn ngang, nút nhãn ≥44px; đã xem ảnh mobile |
| Không hoàn thành/nhận Coin | **PASS**: không lưu đáp án, không nộp bài, không completed attempt, không transaction/claim Coin; không dùng session tài khoản chính |
| Cleanup QA | **PASS**: toàn bộ 16 table fingerprints trở về chính xác baseline sau publication |
| Build/regression toàn phần, chơi perfect lại | **Không chạy lại**; không có thay đổi app/engine. Tận dụng evidence implementation và editorial hiện có |

Browser có **9 checks PASS**, [kết quả](../../.local-backups/level5-publication-20261017/browser-checks.json), [network summary](../../.local-backups/level5-publication-20261017/browser-network-summary.json), [ảnh mở khóa](../../.local-backups/level5-publication-20261017/level5-unlocked.png), [ảnh mobile](../../.local-backups/level5-publication-20261017/level5-mobile.png).

Dùng một QA user mới với Chrome context riêng, password chỉ trong bộ nhớ. Khi chưa có prerequisite: API start trả 403, không tạo attempt. Chỉ thêm prerequisite Level 4 cho **QA user này** để kiểm tra mở Level 5; Boss vẫn khóa. Sau đó tạo đúng một ACTIVE attempt và 10 snapshot để kiểm tra nội dung, không chọn/chốt đáp án hoặc submit. Cuối kiểm tra xóa đúng QA user cùng record phụ thuộc; [cleanup receipt](../../.local-backups/level5-publication-20261017/qa-owned-record.json) và đối chiếu hash xác nhận không để lại dữ liệu QA. Không tạo/sửa tiến độ của bất kỳ tài khoản có sẵn nào.

Luật +40 rồi +0 và Boss mở sau đủ năm level đã có gameplay/SQL evidence trong [implementation report](../qa/present-simple-level5-implementation-report.md), với source hash vẫn khớp. Vòng này xác nhận API reward 40 và các trạng thái khóa cần thiết; **không tuyên bố đã chơi perfect hoặc kiểm tra claim lặp trên game local**. Không có blocker kỹ thuật còn lại trong phạm vi publication.

## Backup và rollback

Thư mục: **`C:\Users\AD\Documents\vibe-coding-lab\.local-backups\level5-publication-20261017\`**, được Git ignore.

- [Full PostgreSQL backup](../../.local-backups/level5-publication-20261017/todo_app-before-level5.dump): **108.799 bytes**, tạo trước mọi write.
- SHA-256 dump: `39cbf2ffe1a4e3cc52e01714aa53903c44756b9e1e11f6456f26943c12370ba5`.
- [Backup receipt](../../.local-backups/level5-publication-20261017/backup.json): 95 archive entries; listing và giải mã toàn bộ SQL thành công, có đủ 16 bảng; baseline không đổi trong thời gian backup.
- [Hướng dẫn rollback](../../.local-backups/level5-publication-20261017/ROLLBACK.md), cùng plan/result lưu đúng record trước/sau.

Rollback có phạm vi rõ, chạy từ root workspace khi cần:

```powershell
node scripts/qa/publish-level5-local.cjs rollback
```

Rollback pin đúng database/OID và đối chiếu từng row publication với receipt trước khi ghi trong một transaction. Chỉ xóa câu mới do publication tạo **nếu chưa có attempt tham chiếu**. Câu đã được dùng trong attempt được giữ lại và chuyển `published=false`, để bảo toàn lịch sử/snapshot. Chỉ phục hồi flags/timestamp của các row có trong plan; không thay Coin, progress, attempt hoặc Boss. Mọi bảng ngoài `questions` phải giữ nguyên hash so với thời điểm ngay trước rollback, nếu không transaction bị hủy.

**Chưa chạy rollback và chưa diễn tập restore vào database khác.** Backup đã kiểm tra listing/giải mã đầy đủ; không ghi clone để diễn tập. Không restore toàn bộ dump đè lên game đang chơi vì có thể mất tiến độ phát sinh sau backup; dùng rollback có phạm vi ở trên.

## File bổ sung và giới hạn tác vụ

Thêm `scripts/qa/publish-level5-local.cjs`, `level5-publication-preflight.cjs`, `level5-publication-process.ps1`, `level5-publication-guards.cjs`, `level5-publication-browser.cjs`; thêm approval receipt và báo cáo này. Artifact/backup ở thư mục private nêu trên. Các file nội dung đã duyệt giữ nguyên hash.

Không chạy seed tổng, migration, commit, push hoặc deploy. Không ghi database khác. Backend/frontend game đang chạy được giữ nguyên, không restart. Link vào chơi ở đầu báo cáo đã sẵn sàng cho tài khoản đủ điều kiện.
