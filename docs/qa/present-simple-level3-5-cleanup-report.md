# Present Simple Levels 3–5 — cleanup 17/10/2026

Đã xóa **17 trace gốc**, tổng kích thước **1.435.236.392 bytes (1,337 GiB)**. Đây là tổng byte file đã xóa, không phải số đo free-space ổ đĩa; các manifest và báo cáo mới chiếm thêm một lượng nhỏ. Không sửa câu hỏi, ứng dụng hoặc database.

## Publication

Đã đọc publication reports: Level 3 đã publish 40 câu (12/20/8), Level 4 đã publish 40 câu (8/16/16), Level 5 đã publish 40 câu (4/12/24).

Riêng Level 5 đã đối chiếu lại 40 record published trong receipt với nguồn hiện hành theo code, type, difficulty, prompt, toàn bộ payload và correctAnswer: **PASS**, 40 mã duy nhất, 4 EASY / 12 MEDIUM / 24 HARD, 14 TRUE / 13 FALSE / 13 NOT_GIVEN. SHA-256 nguồn: `54c39bcf705538e5df00dcf37807c1d032a973a14099fe9ff8aef6d80368c14b`.

Receipt ghi publication lúc `2026-10-17T08:06:11.897Z`, database game `localhost:5432/todo_app`, public, OID 16388. Báo cáo publication giữ chuỗi chứng cứ frontend 5173 → backend 4000 → socket PostgreSQL, phân biệt clone. Xác nhận này dựa trên evidence publication đã đủ; **không truy vấn lại trạng thái live** trong vòng dọn file, không chạy publisher.

- [Publication Level 3](../curriculum/present-simple-level3-publication-report.md)
- [Publication Level 4](../curriculum/present-simple-level4-publication-report.md)
- [Publication Level 5](../curriculum/present-simple-level5-publication-report.md)
- [Đối chiếu lại Level 5](../../test-results/level3-5-cleanup/20261017/publication-confirmation.json)

## Căn cứ xóa

17 file là đầu ra tạm của browser harness Level 3 UAT/UX và Level 4 fix, mỗi file có bản sanitized được báo cáo nghiệm thu dẫn chiếu. Trước xóa đã kiểm tra CRC bản ZIP giữ lại; đối chiếu danh mục mọi entry ngoài screencast, số lượng và thứ tự/identity/timestamp của mọi event không phải frame trong trace.trace và trace.network: **17/17 PASS**.

Bản sanitized giữ action, DOM, network và frame thật lấy mẫu, đã loại session secrets. Chúng không giống byte với bản gốc. Xóa raw trace làm mất các frame giữa mẫu và dữ liệu session riêng tư; evidence nghiệm thu đã công bố vẫn giữ nguyên.

[Danh sách đầy đủ trước xóa](../../test-results/level3-5-cleanup/20261017/deletion-plan.json) ghi từng đường dẫn, bytes, SHA-256 và bản sanitized tương ứng. [Receipt xóa](../../test-results/level3-5-cleanup/20261017/deletion-result.json) ghi 17 file đã xóa. Tất cả đường dẫn được resolve, kiểm tra nằm trong `.local-backups` thuộc workspace, kiểm tra hash rồi xóa từng file, không xóa thư mục đệ quy.

## Giữ lại và dependency

- Nguồn chuẩn `docs/curriculum/present-simple-level{3,4,5}-draft.json`: reader/validator, fixture và publisher còn sử dụng. Tên draft không phải lý do xóa. Giữ review, coverage, editorial, approval, design và archive trước sửa Level 5 để đối chiếu 25 mã/21 đoạn HARD.
- Giữ backend `src/curriculum`, Prisma publisher Level 3, `scripts/qa/publish-level4-local.cjs`, `publish-level5-local.cjs` cùng các helper. Không sửa seed, package scripts hoặc build inputs. Giữ `.local-backups/level3-uat-tools` vì các browser script import Playwright từ đó.
- Đã rà imports/readers, seed/publication, package scripts, build và tài liệu liên quan. Không tìm thấy file Docker/Compose/CI YAML/deploy trong danh sách repository đã tìm cả hidden, loại `.git`, node_modules và artifact riêng. Không có runtime/build/deploy input nào trong danh sách xóa.
- Raw trace chỉ do browser harness tạo và ba sanitizer đọc: `sanitize-level3-traces.py`, `sanitize-level3-ux-traces.py`, `sanitize-level4-fix-traces.py`. Giữ nguyên scripts. Muốn tạo evidence mới phải chạy browser harness trên clone cô lập để tạo raw mới trước; **không chạy sanitizer riêng trên thư mục raw rỗng**, tránh ghi đè manifest cũ. Raw trace không cần cho build/deploy/publication. Không thể tái tạo từng byte phiên browser lịch sử; bản sanitized lịch sử vẫn còn.
- Giữ toàn bộ evidence nghiệm thu trong test-results, screenshot, sanitized trace, check JSON, log và báo cáo fix. Báo cáo trước fix còn thông tin lỗi/xử lý riêng, chưa chứng minh trùng hoàn toàn nên giữ.
- Giữ backup Level 3 `.local-backups/todo_app_pre_level3_20261012193647346.dump` và publication receipts. Giữ nguyên `.local-backups/level4-publication-20261017/` và `.local-backups/level5-publication-20261017/`, gồm dump, plan/result, backup receipt và `ROLLBACK.md`. SQL decode nhỏ cũng được giữ làm evidence kiểm tra archive.
- Giữ Chrome profiles, QA credentials/state, authoring helpers, `level3-h07-before`, archive và các backup khác vì còn dependency, nội dung riêng hoặc chưa chứng minh an toàn để xóa. Không xóa file cá nhân hay dữ liệu Level 1–2/Boss.

## Validation và file thay đổi

Baseline git được lưu trước xóa; các thay đổi ứng dụng có sẵn không bị sửa. Chụp hash 228 file nguồn/curriculum/scripts/package để kiểm tra bảo toàn. Cập nhật ba báo cáo `present-simple-level3-browser-uat.md`, `present-simple-level3-ux-fix-report.md`, `present-simple-level4-fix-report.md` để bỏ tuyên bố raw trace vẫn được giữ. Các manifest lịch sử không sửa; hash cũ mô tả artifact ở thời điểm nghiệm thu.

Thêm báo cáo này và thư mục audit `test-results/level3-5-cleanup/20261017/`. [Validation cuối](../../test-results/level3-5-cleanup/20261017/validation.json) ghi hash preservation, đường dẫn evidence và kiểm tra liên kết. Không chạy lại build/gameplay vì không thay code hoặc input build. Không migration, seed, commit, push, deploy hay ghi database.

## Deleted files

| File under .local-backups | Bytes |
|---|---:|
| `level3-uat-extras-private-trace.zip` | 16857035 |
| `level3-uat-matching-private-trace.zip` | 92058773 |
| `level3-uat-responsive-private-trace.zip` | 97164639 |
| `level3-uat-review-private-trace.zip` | 18857645 |
| `level3-uat-rewards-private-trace.zip` | 347969121 |
| `level3-uat-unlock-private-trace.zip` | 46158247 |
| `level3-ux-durability-private-trace.zip` | 69035676 |
| `level3-ux-fixes-private-trace.zip` | 84424772 |
| `level3-ux-privacy-logout-private-trace.zip` | 8394594 |
| `level3-ux-privacy-other-private-trace.zip` | 2116855 |
| `level3-ux-privacy-private-trace.zip` | 72315306 |
| `level3-ux-rewards-private-trace.zip` | 260034064 |
| `level3-ux-unlock-private-trace.zip` | 43230890 |
| `level4-fix-final-smoke-raw-trace.zip` | 7173120 |
| `level4-fix-interaction-raw-trace.zip` | 43720633 |
| `level4-fix-privacy-raw-trace.zip` | 8865778 |
| `level4-fix-rewards-raw-trace.zip` | 216859244 |

[Retained group sizes, before/after](../../test-results/level3-5-cleanup/20261017/retained-inventory.json).
