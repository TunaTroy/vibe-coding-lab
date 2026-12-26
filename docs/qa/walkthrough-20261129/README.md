# QA walkthrough ngày 29/11/2026

- Repo `TroyLaTui/vibe-coding-lab`, nền `master` tại `4deaa0f524f9a7bade049e58be0b216684703ba1`. SHA này đã gồm PR #1 (Phase 4), #2 (backend authoring) và #3 (UI authoring).
- PostgreSQL 17.12 trong container tạm, chỉ mở trên loopback. Backend cổng 4000, Vite 5.4.21 cổng 5173, Chromium 156. Ảnh chụp full-page ở viewport 1440 × 1024 và 390 × 844. Một số PNG chứa nhiều màn hình cùng chiều rộng, ngăn bằng dải màu.
- **Thật** là kết quả thao tác trực tiếp qua UI/API local. **Demo** là trạng thái cần fixture hoặc cần mô phỏng lỗi. Mọi tài khoản, lượt chơi, giao dịch và dữ liệu demo đều ở PostgreSQL tạm. Ba tài khoản QA sử dụng địa chỉ `example.test`.

## Lệnh và kết quả dựng môi trường

| Bước | Lệnh chính | Kết quả |
| --- | --- | --- |
| Nền | `git fetch --no-tags origin master` rồi `git switch -c docs/qa-walkthrough-20261129 origin/master` | Nền `4deaa0f524f9a7bade049e58be0b216684703ba1`. |
| DB local | `docker run --rm --name qa-walkthrough-pg -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=todo_app_coin_test_2026112912 --network host -d postgres:17-alpine -c listen_addresses=127.0.0.1` | PostgreSQL 17.12. Dùng `DATABASE_URL` của DB loopback, kiểm tra tên DB và schema trước khi ghi. |
| Backend | `npm ci --cache /workspace/work/npm-cache`, `npx --no-install prisma generate`, `npx --no-install prisma migrate deploy` | Cài dependency, tạo Prisma Client và áp đủ 12 migration. |
| Seed | `npm run seed` | Exit 1, ba lỗi `TS2339` ở `prisma/seed.ts:235–237`. |
| Seed tiếp tục | `TS_NODE_TRANSPILE_ONLY=true npm run seed` | Exit 0, tạo cấu trúc Present Simple và các câu placeholder chưa publish. |
| Publisher | `node /tmp/qa-walkthrough-publish.cjs` từ gốc repo | Trình bao cục bộ gọi exports `banks()` và `publish(db, approved)` của `scripts/deploy/database.cjs`. Mỗi Level có 40 câu đã duyệt đủ quota, Boss có 20 câu. |
| Backend chạy | `ENABLE_PRESENT_SIMPLE_TEACHING_FALLBACK=false PORT=4000 npm run dev` rồi `curl -fsS http://127.0.0.1:4000/health` | `{"status":"ok"}`. Các lượt Level kiểm tra có `teachingFallback=false`. |
| Frontend | `npm ci --cache /workspace/work/npm-cache`, `VITE_API_URL='' npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` | Vite 5.4.21 lắng nghe tại 5173. |
| Tài khoản | Đăng ký qua UI. `node scripts/admin/set-role.cjs giaovien@example.test TEACHER` và `node scripts/admin/set-role.cjs quantri@example.test ADMIN`. Đăng xuất rồi đăng nhập lại qua UI. | Xác nhận `/auth/me` trả đúng `STUDENT`, `TEACHER`, `ADMIN`. |
| Chromium | `node /tmp/walkthrough.cjs` với `DATABASE_URL` của DB tạm | Chạy UI trên Chromium, kích thước và trạng thái chi tiết bên dưới. |

Script publish dùng các bản review và SHA-256 đã pin trong repo. Phần cốt lõi của trình bao chạy trên DB tạm sau khi đối chiếu host, tên DB và schema:

```js
const { banks, publish } = require("./scripts/deploy/database.cjs");
const approved = banks();
await publish(db, approved);
```

Seed mặc định, seed tiếp tục và trình bao publish được thực thi trên cùng loại DB local. Code ứng dụng, schema, migration và CI giữ nguyên theo SHA nền. Không có thao tác lên Neon, production hoặc repo upstream.

## Mục lục ảnh

Các phần trong cùng một ảnh được liệt kê theo thứ tự từ trên xuống. Các ảnh dashboard lịch sử số 06–07 có bảng tuần theo XP. Các ảnh số 10–11 cho thấy ba tổ hợp còn lại.

| STT | Tệp | Màn hình | Tài khoản | Trạng thái | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| 01 | [01-auth-1440.png](01-auth-1440.png) | Đăng ký → Đăng nhập | Học sinh | Thật | Trang đăng ký trước khi nhập thông tin. Trang đăng nhập sau thao tác đăng xuất. |
| 02 | [02-dashboard-zero-1440.png](02-dashboard-zero-1440.png) | Dashboard mới, streak 0, không đủ Coin mua Freeze | Học sinh | Thật | Tài khoản mới, điểm danh chưa thực hiện. Nút Mua bị vô hiệu hóa và có dòng Chưa đủ Đô la Đạt. |
| 03 | [03-dashboard-zero-390.png](03-dashboard-zero-390.png) | Dashboard mới, streak 0, không đủ Coin mua Freeze | Học sinh | Thật | Tài khoản mới, điểm danh chưa thực hiện. Nút Mua bị vô hiệu hóa và có dòng Chưa đủ Đô la Đạt. |
| 04 | [04-dashboard-checkin-1440.png](04-dashboard-checkin-1440.png) | Dashboard sau điểm danh | Học sinh | Thật | Điểm danh qua UI. Nhận +10 Đô la Đạt và chuỗi tăng lên 1. |
| 05 | [05-dashboard-checkin-390.png](05-dashboard-checkin-390.png) | Dashboard sau điểm danh | Học sinh | Thật | Điểm danh qua UI. Nhận +10 Đô la Đạt và chuỗi tăng lên 1. |
| 06 | [06-dashboard-history-1440.png](06-dashboard-history-1440.png) | Heatmap 90 ngày, chi tiết ngày, mốc sẵn sàng và BXH tuần XP | Học sinh | Demo | Lịch, XP, streak và hai bạn trên BXH là fixture. Ngày có hoạt động được chọn thật. |
| 07 | [07-dashboard-history-390.png](07-dashboard-history-390.png) | Heatmap 90 ngày, chi tiết ngày, mốc sẵn sàng và BXH tuần XP | Học sinh | Demo | Lịch, XP, streak và hai bạn trên BXH là fixture. Ngày có hoạt động được chọn thật. |
| 08 | [08-freeze-1440.png](08-freeze-1440.png) | Hộp xác nhận mua Freeze đủ Coin → Đã mua một lượt Freeze | Học sinh | Demo | Coin fixture cho phép mở và xác nhận mua. Mua qua UI nên số lượt và giao dịch phát sinh thật trên DB tạm. |
| 09 | [09-milestones-1440.png](09-milestones-1440.png) | Mốc thưởng đã nhận và các mốc còn khóa | Học sinh | Demo | Trạng thái chuỗi dùng dữ liệu demo. Điểm nhận mốc và Coin ghi bởi API thật. |
| 10 | [10-leaderboards-1440.png](10-leaderboards-1440.png) | Bảng xếp hạng tuần theo thời gian học → Bảng xếp hạng tháng theo XP → Bảng xếp hạng tháng theo thời gian học | Học sinh | Demo | Hai học sinh giả trên bảng xếp hạng. Lọc qua UI và đợi dữ liệu trả về. Cả bốn tổ hợp tuần/tháng và XP/thời gian được kiểm tra. Ảnh tuần XP có ở dashboard lịch sử. |
| 11 | [11-leaderboards-390.png](11-leaderboards-390.png) | Bảng xếp hạng tuần theo thời gian học → Bảng xếp hạng tháng theo XP → Bảng xếp hạng tháng theo thời gian học | Học sinh | Demo | Hai học sinh giả trên bảng xếp hạng. Lọc qua UI và đợi dữ liệu trả về. Cả bốn tổ hợp tuần/tháng và XP/thời gian được kiểm tra. Ảnh tuần XP có ở dashboard lịch sử. |
| 12 | [12-journey-1440.png](12-journey-1440.png) | Lộ trình Present Simple | Học sinh | Thật | Level 1 mở và Level sau khóa theo thứ tự. |
| 13 | [13-level-1-active-and-review-1440.png](13-level-1-active-and-review-1440.png) | Level 1 Trắc Nghiệm đang làm → Xem lại Level 1 Trắc Nghiệm | Học sinh | Thật | Câu thật từ publisher đã pin, teaching fallback tắt. Đáp án và giải thích chỉ hiện trên review sau nộp. |
| 14 | [14-level-1-playthrough-390.png](14-level-1-playthrough-390.png) | Level 1 Trắc Nghiệm đang làm → Kết quả Level 1 → Xem lại Level 1 Trắc Nghiệm | Học sinh | Thật | Câu thật từ publisher đã pin, teaching fallback tắt. Nộp 10 câu qua UI. Backend chấm 100 điểm. Đáp án và giải thích chỉ hiện trên review sau nộp. |
| 15 | [15-level-1-result-1440.png](15-level-1-result-1440.png) | Kết quả Level 1 | Học sinh | Thật | Nộp 10 câu qua UI. Backend chấm 100 điểm. |
| 16 | [16-level-2-fill-blank-1440.png](16-level-2-fill-blank-1440.png) | Level 2 Điền Từ đang làm → Xem lại Level 2 Điền Từ | Học sinh | Thật | Câu thật từ publisher đã pin, teaching fallback tắt. Đáp án và giải thích chỉ hiện trên review sau nộp. |
| 17 | [17-level-3-matching-1440.png](17-level-3-matching-1440.png) | Level 3 Nối Câu đang làm → Xem lại Level 3 Nối Câu | Học sinh | Thật | Câu thật từ publisher đã pin, teaching fallback tắt. Đáp án và giải thích chỉ hiện trên review sau nộp. |
| 18 | [18-level-4-cloze-1440.png](18-level-4-cloze-1440.png) | Level 4 Điền Đoạn Văn đang làm → Xem lại Level 4 Điền Đoạn Văn | Học sinh | Thật | Câu thật từ publisher đã pin, teaching fallback tắt. Đáp án và giải thích chỉ hiện trên review sau nộp. |
| 19 | [19-level-5-tfng-1440.png](19-level-5-tfng-1440.png) | Level 5 Đúng / Sai / Không Đề Cập đang làm → Xem lại Level 5 Đúng / Sai / Không Đề Cập | Học sinh | Thật | Câu thật từ publisher đã pin, teaching fallback tắt. Đáp án và giải thích chỉ hiện trên review sau nộp. |
| 20 | [20-boss-battle-1440.png](20-boss-battle-1440.png) | Boss Battle trước khi vào trận → Một câu trong trận Boss → Kết quả Boss Battle | Học sinh | Thật | Mở sau khi học sinh hoàn thành năm Level. Câu Boss lấy từ bộ checkpoint đã publish. Thắng Boss. Backend ghi 10/10 câu. |
| 21 | [21-shop-and-profile-1440.png](21-shop-and-profile-1440.png) | Cửa Hàng sắp mở → Hồ sơ nhân vật sắp ra mắt | Học sinh | Thật |  |
| 22 | [22-teacher-dashboard-1440.png](22-teacher-dashboard-1440.png) | Dashboard giáo viên và sidebar desktop | Giáo viên | Thật | Thanh trên cùng ghi “Sảnh học tập”. Sidebar có mục “Câu hỏi” và nhãn “Giáo viên”. |
| 23 | [23-teacher-drawer-390.png](23-teacher-drawer-390.png) | Mục Câu hỏi ở drawer mobile | Giáo viên | Thật |  |
| 24 | [24-teacher-list-and-pagination-1440.png](24-teacher-list-and-pagination-1440.png) | Ngân hàng câu hỏi trống → Danh sách có dữ liệu và bộ lọc Level/trạng thái → Bộ lọc giữ nguyên ở trang 2 | Giáo viên | Thật / Demo | Tài khoản chưa tạo câu nào. 21 bản nháp API để thử cursor thật. Cursor đưa đến trang cuối có một bản nháp. |
| 25 | [25-teacher-editor-multiple-choice-1440.png](25-teacher-editor-multiple-choice-1440.png) | Editor Level 1 Trắc Nghiệm | Giáo viên | Thật | Có khung Học sinh sẽ thấy. |
| 26 | [26-teacher-editor-fill-blank-1440.png](26-teacher-editor-fill-blank-1440.png) | Editor Level 2 Điền Từ | Giáo viên | Thật | Có khung Học sinh sẽ thấy. |
| 27 | [27-teacher-editor-matching-1440.png](27-teacher-editor-matching-1440.png) | Editor Level 3 Nối Câu | Giáo viên | Thật | Có khung Học sinh sẽ thấy. |
| 28 | [28-teacher-editor-cloze-1440.png](28-teacher-editor-cloze-1440.png) | Editor Level 4 Điền Đoạn Văn | Giáo viên | Thật | Có khung Học sinh sẽ thấy. |
| 29 | [29-teacher-editor-tfng-1440.png](29-teacher-editor-tfng-1440.png) | Editor Level 5 Đúng / Sai / Không Đề Cập | Giáo viên | Thật | Có khung Học sinh sẽ thấy. |
| 30 | [30-teacher-validation-1440.png](30-teacher-validation-1440.png) | Lỗi form và giới hạn nhập | Giáo viên | Thật | Lựa chọn trùng, thiếu đáp án và giới hạn 500 ký tự được kiểm thử. |
| 31 | [31-teacher-submit-1440.png](31-teacher-submit-1440.png) | Hộp xác nhận gửi duyệt → Câu hỏi đang chờ duyệt | Giáo viên | Thật |  |
| 32 | [32-teacher-rejected-1440.png](32-teacher-rejected-1440.png) | Bản nháp bị trả về có lý do | Giáo viên | Thật |  |
| 33 | [33-teacher-rejected-390.png](33-teacher-rejected-390.png) | Bản nháp bị trả về có lý do | Giáo viên | Thật |  |
| 34 | [34-teacher-conflict-and-network-1440.png](34-teacher-conflict-and-network-1440.png) | Xung đột 409 giữa hai tab → Lỗi mạng khi lưu bản nháp | Giáo viên | Thật / Demo | Đã tải bản máy chủ và giữ nội dung đang nhập để người dùng quyết định. Chromium ngắt PUT có chủ đích. Nội dung form được giữ lại. |
| 35 | [35-admin-queue-1440.png](35-admin-queue-1440.png) | Hàng đợi Admin có câu IN_REVIEW | Quản trị | Thật |  |
| 36 | [36-admin-review-and-publish-1440.png](36-admin-review-and-publish-1440.png) | Admin preview, Xuất bản và Trả về → Trả về yêu cầu lý do → Admin đã xuất bản câu hỏi | Quản trị | Thật | Nội dung chấm điểm nằm ngoài khung xem trước của học sinh. Xác nhận bị vô hiệu hóa khi chưa có lý do. |
| 37 | [37-admin-archive-1440.png](37-admin-archive-1440.png) | Lưu trữ bị chặn vì ngân hàng thiếu câu → Lưu trữ thành công | Quản trị | Demo / Thật | Tạm ẩn 1 câu pin trong DB tạm để thử ngưỡng. Admin thao tác thật, API chặn 409. Đã phục hồi câu pin. Lưu trữ câu mới ở Level 2, giữ nguyên đủ ngân hàng. |
| 38 | [38-question-revision-1440.png](38-question-revision-1440.png) | Tạo bản sửa từ câu đã xuất bản → Admin xuất bản bản sửa thay thế | Giáo viên / Quản trị | Thật | Bản nháp mới có supersedesId là ID của câu PUBLISHED. DB tạm xác nhận bản mới PUBLISHED và bản cũ ARCHIVED. |
| 39 | [39-student-authored-question-1440.png](39-student-authored-question-1440.png) | Câu giáo viên viết xuất hiện khi học sinh đang chơi | Học sinh | Thật | Gặp sau 1 lượt lấy mẫu, ở vị trí 7. Đối chiếu ID với snapshot trong DB tạm. Cả POST mở và GET lượt ACTIVE không có trường đáp án hoặc nội bộ. |
| 40 | [40-seed-error-1440.png](40-seed-error-1440.png) | Lỗi TypeScript của seed mặc định | Môi trường local | Thật | Chromium hiển thị trích stderr gốc. Các lỗi TS2339 xảy ra ở prisma/seed.ts:235–237. |

40 PNG, tổng 6.13 MB. 40/40 dưới 300 KB. Ảnh lớn nhất là [10-leaderboards-1440.png](10-leaderboards-1440.png) (298.1 KB).

## Kết quả đối chiếu

- **Dashboard học sinh:** tài khoản mới có chuỗi 0 và thiếu Coin mua Freeze. Điểm danh tăng chuỗi lên 1 và cộng 10 Đô la Đạt. Kiểm tra 90 ô lịch và mở ngày có 4 lượt. Dùng fixture lịch, chuỗi, số dư và hai học sinh giả để thấy cả mốc nhận được, đã nhận và chưa đạt. Mua Freeze và nhận mốc qua UI làm thay đổi DB tạm.
- **Lộ trình:** Level 1–5 được hoàn thành qua UI, mỗi Level 100 điểm. Boss thắng 10/10 qua UI. Đọc khóa đáp án trong snapshot của DB tạm để nhập vào giao diện và mở lần lượt các Level. Đáp án ở màn xem lại sau khi nộp là hành vi hiện có.
- **Phân quyền:** mở trực tiếp `/teacher/questions` và `/teacher/questions/review` bằng tài khoản STUDENT đều chuyển về `/home`. Sidebar của học sinh không có mục “Câu hỏi”. Hai chuyển hướng được xác minh bằng URL. Đích đến đã có trong nhóm ảnh dashboard.
- **Giáo viên:** tạo đủ năm dạng và mở preview. Form chặn lựa chọn trùng, thiếu đáp án và giới hạn nội dung 500 ký tự. Hai tab thực tạo xung đột khi lưu. Lỗi mạng được mô phỏng bằng ngắt đúng request lưu và nội dung form còn nguyên. Danh sách lọc Level 1 + DRAFT có 20 câu ở trang đầu và 1 câu ở trang 2.
- **Quản trị:** gửi duyệt, yêu cầu lý do khi trả về, nhận lại bản đã gửi và xuất bản. Lưu trữ thành công ở Level 2. Khi tạm ẩn một câu trong bộ đã pin để ngân hàng không đủ, thử lưu trữ câu giáo viên soạn ở Level 1 thì UI báo lỗi và giữ trạng thái PUBLISHED. Đã phục hồi câu pin và chạy lại publisher để xác minh cả năm bộ gốc vẫn đủ 40 câu và Boss đủ 20 câu.
- **Câu do giáo viên soạn trong lượt học:** Admin xuất bản bản sửa. DB tạm xác nhận bản cũ ARCHIVED và bản sửa PUBLISHED. Bản sửa xuất hiện ở vị trí 7 của lượt lấy mẫu đầu tiên sau khi xuất bản. ID câu khớp snapshot của lượt. POST mở lượt và GET lượt ACTIVE đều không có các trường `correctAnswer`, `acceptedAnswers`, `createdById`, `reviewNote`, `status` và `explanation` trên từng câu. Ảnh 39 chụp trước khi chọn đáp án và trước khi nộp.
- **Kích thước:** các màn có dấu sao đều chụp ở 390 và 1440 px. Các ảnh 390 px có chiều rộng tài liệu bằng chiều rộng viewport ở trạng thái đã chụp. Các cảnh lặp được xếp chung trong một số PNG hoặc bỏ bản trùng.

## Lỗi và điểm lạ

| Màn hình | Cách tái hiện | Mong đợi | Thực tế | Mức độ | Ảnh |
| --- | --- | --- | --- | --- | --- |
| Seed backend | Dựng DB tạm, áp 12 migration, chạy `npm run seed` | Seed mặc định chạy đến hết | Exit 1. TypeScript báo `TS2339` với `passScore`, `coinReward`, `isBoss` tại `prisma/seed.ts:235–237`. Tiếp tục walkthrough bằng `TS_NODE_TRANSPILE_ONLY=true npm run seed`. | Chặn | [40-seed-error-1440.png](40-seed-error-1440.png) |
| Thanh trên cùng của Dashboard giáo viên | Đăng nhập TEACHER, mở `/home`, đối chiếu thanh trên và sidebar | Nếu giao diện hiển thị nhãn vai trò thì nhãn phải là “Giáo viên” | Thanh trên cùng ghi “Sảnh học tập” và hiển thị tên tài khoản. Sidebar hiển thị “Giáo viên”. | Thẩm mỹ, ghi nhận | [22-teacher-dashboard-1440.png](22-teacher-dashboard-1440.png) |

Các trạng thái lỗi do kiểm tra chủ đích gồm lỗi nhập liệu, xung đột 409, ngắt mạng và chặn lưu trữ do thiếu ngân hàng. Ảnh 30, 34, 36 và 37 ghi nhận các trạng thái này.
