# Học viện bóng đá — nâng cấp sảnh và lộ trình

Ngày kiểm tra: 17/10/2026. Branch thực tế: `master`. Commit cơ sở: `6a05cbe5f4dff0b4cdc150c175825998f64978f6`.

Working tree đã có 41 file frontend được sửa và các tài liệu/test UI chưa commit trước vòng này. Đã đọc AGENTS.md, package/lockfile, routing, layout, services, báo cáo/gallery QA trước; lưu snapshot working tree tại `.local-backups/academy-pitch-before`. Ảnh “trước” dùng snapshot này, không dùng giao diện cũ từ HEAD. Không reset, stash, commit, push hoặc deploy.

## Mở xem

- **Bản xem thử UI:** http://127.0.0.1:4352/home — có banner thông báo dữ liệu mô phỏng. Mọi API được xử lý trong bộ nhớ của tiến trình fixture; không kết nối backend/database. Lộ trình: http://127.0.0.1:4352/tenses/t1/levels.
- **Vite chạy source hiện tại:** http://127.0.0.1:5173/ — backend không được khởi động trong đợt này; muốn xem ngay Home/Level hãy dùng bản fixture trên.
- **[Gallery trước/sau](gallery.html)**: desktop 1440×900, tablet 768×900, mobile 390×844 và 320×844. Mỗi ảnh có route, viewport và trạng thái. [Metadata ảnh sau](after/screenshots.json).

Khởi động lại khi cần: `node scripts/qa/academy-pitch/preview.cjs`; Vite: chạy `npm.cmd run dev -- --host 127.0.0.1 --port 5173` trong `frontend`.

## Những gì đã thay đổi

| Phạm vi | Thay đổi và file |
|---|---|
| Tokens và component | Nền sáng, card trắng bo 20px/viền 2px/bóng dưới 4px; CTA xanh cao tối thiểu 48px; vàng Coin/Boss, selected vẫn xanh lam. `frontend/src/index.css`, `academy.css`, `tailwind.config.js`, `components/ui/Button.jsx`, `AcademyIcon.jsx`. |
| Shell | Sidebar trắng, active xanh có vạch bên; top bar gọn, Coin thật hoặc dấu “—” khi chưa tải được; giữ drawer, focus trap và Escape. `AuthenticatedLayout.jsx`, `SidebarNav.jsx`, `TopBar.jsx`, `PageShell.jsx`. |
| Home | Đưa bài tiếp theo và CTA “Vào lộ trình” lên đầu; kế đến sao và nội dung đang có, rồi bảng xếp hạng. Đội trưởng riêng, tên dài xuống dòng; Coin nằm dưới tên trong bảng xếp hạng mobile. `pages/HomePage.jsx`, `home/StudyModeCard.jsx`, `LearningProgress.jsx`, `LeaderboardWidget.jsx`, `journeyPresentation.js`. |
| Lộ trình | Lưới tối đa 3 cột; mỗi bài có số, dạng bài, sao và trạng thái bằng chữ/icon. Bài tiếp theo nổi bật, bài đã vượt có “Luyện lại”; bài khóa ghi điều kiện. Boss giữ đúng vị trí server, tách một hàng riêng. Lịch sử giữ nguyên. `pages/LevelSelectPage.jsx`, `home/LessonIllustration.jsx`, `LevelRewardNote.jsx`, `boss/BossJourneyNode.jsx`, `boss.css`. |
| Minh họa | Hai ảnh đội trưởng cùng trang phục: chào đón và hướng dẫn. `frontend/public/images/academy-captain-welcome.png`, `academy-captain-coach.png`. |

So với snapshot trước vòng này, 15 file tracked được sửa; các file mới chỉ phục vụ trình bày, minh họa và QA. Chi tiết trong [audit.json](audit.json). Không sửa package.json, lockfile hoặc thêm dependency. Phiên bản đã xác minh: React 18.3.1, Vite 5.4.21, Tailwind 3.4.19.

## Nguồn dữ liệu và bảo toàn hành vi

- Home đọc `fetchJourney` của các thì đang mở, theo thứ tự; chọn node đầu tiên có `unlocked === true` và `passed === false`. Không suy diễn từ số sao. Boss có thể là bài tiếp theo. CTA dẫn vào lộ trình hiện có, không tạo attempt hoặc thêm cơ chế resume.
- `/auth/me` hiện không trả số dư Coin; dùng `isCurrentUser.coins` từ API leaderboard có sẵn. Nếu thiếu dữ liệu/lỗi, không hiển thị số 0 giả. Đây là thêm GET đọc dữ liệu để trình bày, không đổi API contract.
- Lịch sử danh sách không có trạng thái nhận thưởng. Với lượt perfect tìm thấy, đọc chi tiết completed attempt và hiển thị `coinReason/coinAwarded`; không hardcode mức thưởng. Không có bằng chứng thì chỉ mời kiểm tra kết quả. Không hứa Coin cho mỗi lần luyện lại.
- **142 file được bảo vệ không đổi byte so với working tree trước vòng này**, gồm backend/Prisma, services/hooks, quiz, routing, Play/Boss/review và package/lockfile. AST cũng xác nhận callback/key/ref của shell, Level và các component liên quan không đổi; effect tải/retry/lịch sử Level giữ nguyên.
- Cùng fixture, cùng thao tác: **65 request answers/submit trước và sau giống hệt về thứ tự, method, path và payload**. Chọn, chốt, khóa, khôi phục, lỗi lưu/nộp, retry, kết quả, xem lại và luyện lại đều được chạy trong Chrome.
- Đây là bằng chứng frontend với fixture, không phải chứng nhận grading/reward trên PostgreSQL. Không hoàn thành bài/claim Coin trên tài khoản thật.

## Kiểm thử

| Kiểm tra | Kết quả | Bằng chứng/giới hạn |
|---|---|---|
| Baseline trước chỉnh | PASS | Build, 25 test hiện có và luồng 5 dạng bài bằng fixture; ảnh mới trong `before/`. |
| Build bản cuối | PASS | `npm.cmd run build`: 101 module; không đổi dependency. |
| Test frontend có sẵn | PASS | `npm.cmd test`: 25/25. |
| Test tương tác có sẵn | PASS | Matching 14, Cloze 14, TFNG 11; chạy bằng wrapper `scripts/qa/academy-pitch/component-tests.cjs`, lưu output riêng trong `.local-backups/academy-pitch-components`. |
| Test mới cho gợi ý bài tiếp theo | PASS | `node --test src/components/home/journeyPresentation.test.js`: 3/3; kiểm tra thứ tự Boss, trạng thái server, không dùng sao để đoán. |
| Responsive | PASS | Home, Level, chọn thì, 5 dạng bài, Boss intro/TFNG ở 1440/768/390/320px; không phát hiện tràn ngang trong các ảnh đã chụp. |
| Trạng thái/điều hướng | PASS | Loading, empty, error, tên dài, Coin lớn; next/locked/completed/Boss; lịch sử; hover/pressed/focus; drawer Tab/Escape. [Checks](after/checks.json). |
| Gameplay hồi quy | PASS | Draft reload Level 3–5; Level 2 gõ/resize giữ input và focus, không lưu sớm; lỗi lưu/nộp, retry, modal containment, review/replay. [Request trước](before/behavior.json), [sau](after/behavior.json). |
| Tương phản và vùng bấm | PASS trong mẫu đo | 2.380 mẫu text/background, không mẫu dưới ngưỡng 4.5:1 thông thường hoặc 3:1 chữ lớn; có placeholder. Không thấy target tương tác dưới 44px trong mẫu. Không suy rộng thành chứng nhận WCAG toàn app. [Chi tiết](after/contrast.json). |
| Preview với font mạng | PASS | Home/Level ở 4 kích thước, Inter tải được, nút ≥48px; pressed có dịch 2px/bỏ bóng. Kiểm tra thêm bundle dev qua Vite, API được chặn và trả fixture, không lỗi console. Không gọi API thật. Bộ ảnh fixture chính dùng fallback khi chặn mạng; preview kiểm thêm Inter. [Smoke](preview-smoke.json). |
| Lint/diff | PASS / không có lint script | `git diff --check` không lỗi whitespace; repository không cấu hình lint. |
| Database, OAuth, thiết bị thật/bàn phím ảo | CHƯA KIỂM CHỨNG | Không khởi động backend, migration/seed hay truy cập database. Chưa test bàn phím ảo hoặc Safari thật. |

Test browser đầu tiên dừng vì assertion chạy trước khi dữ liệu lộ trình tải xong; đã sửa thời điểm chờ trong test và chạy lại PASS. Smoke Vite ban đầu bị CORS của fixture vì khác origin; đã chỉnh header trong harness và chạy lại PASS. `after/failure.png` giữ lại bằng chứng lần dừng assertion, không thuộc gallery bản kiểm tra cuối. Không còn lỗi runtime/overflow ghi nhận trong lượt cuối.

## Tham khảo và minh họa

Đã xem trực tiếp [Parroto games](https://parroto.app/vi/games) bằng Chrome 1363×900: đo tiêu đề 24px/600, Inter; quan sát card/nút có bóng dưới và minh họa theo hoạt động. Thông số tên game 16px/600 dùng theo quan sát người dùng cung cấp. [Ảnh tham khảo](parroto-reference.png), [computed styles](reference.json). Chỉ áp dụng nguyên tắc hình thức, không lấy tài sản Parroto.

Hai asset PNG nền trong suốt được tạo bằng skill **imagegen**, chế độ công cụ dựng ảnh tích hợp. Bộ prompt dùng: (1) đội trưởng bóng đá thiếu niên Việt Nam, áo xanh `#177245`, quần kem, băng đội trưởng vàng, tóc đen, đứng chào với bóng, hình nguyên bản không logo/chữ, nét minh họa có khối nhẹ, không chibi; (2) dùng chính ảnh đầu làm tham chiếu để giữ nhân vật, trang phục và bảng màu, đổi sang cầm bảng chiến thuật và chỉ dẫn. Đây là tóm tắt prompt, không phải trích nguyên văn. Ảnh được dùng ở kích thước vừa phải; icon dạng bài là SVG tự tạo bằng code.

## Ngoài phạm vi và trước deploy

- Level 2 vẫn lưu khi blur trong mode hiện tại; không thêm nút Chốt hay đổi thời điểm lưu. Nếu muốn đổi cần vòng xử lý nghiệp vụ riêng.
- API chưa có trạng thái active attempt trong journey; do đó dùng “Bắt đầu”/“Vào lộ trình”, không tuyên bố khôi phục bài đang làm trên thẻ.
- Có thêm GET leaderboard ở top bar và GET chi tiết các lượt perfect. Nếu cần tối ưu số request/endpoint số dư, xử lý riêng với API/cache, không sửa contract trong vòng UI này.
- Trước deploy: kiểm thử staging bằng tài khoản test cô lập với backend thật, OAuth và cập nhật Coin sau kết quả; kiểm tra Safari/thiết bị có bàn phím ảo. Hai PNG khoảng 2,3 MB tổng cộng có thể tối ưu định dạng trong pipeline asset nếu cần. Chưa tuyên bố sẵn sàng deploy.
