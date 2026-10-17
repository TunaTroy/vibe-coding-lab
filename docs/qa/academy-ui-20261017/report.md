# Báo cáo triển khai giao diện học viện

## A. Cơ sở và phạm vi

- Branch thực tế: `master`; không chuyển branch.
- Commit cơ sở: `6a05cbe5f4dff0b4cdc150c175825998f64978f6`.
- Working tree ban đầu sạch. Đã đọc `AGENTS.md`, cấu trúc mã, package/lockfile frontend, package backend và ghi chú `frontend/MIGRATION.md`. Một số ghi chú migration cũ không còn phản ánh code; việc triển khai dựa trên code hiện tại.
- Thay đổi frontend, bộ QA độc lập và tài liệu/ảnh mới trong thư mục này. Không commit, push, merge, deploy; không kết nối database, chạy backend, migration hoặc seed. Không cài/nâng cấp package, không sửa lockfile.
- Tài liệu, curriculum, dữ liệu và bằng chứng kiểm thử trước tác vụ được giữ nguyên trong diff cuối. Các script component cũ vốn ghi đè đường dẫn lịch sử; đầu ra mới đã được giữ riêng, nội dung lịch sử được phục hồi từ commit sạch ban đầu. Wrapper mới chuyển đầu ra vào `.local-backups/academy-ui-components`.

## B. Thay đổi theo màn hình

| Khu vực | Thay đổi | File chính |
|---|---|---|
| Quy chuẩn chung | Nền sáng ấm, chữ tối, thương hiệu đỏ/tối, chọn xanh lam, đúng xanh lá, lỗi đỏ; input 16px, nút chính 48px; focus rõ; giảm glow và chuyển động | [index.css](../../../frontend/src/index.css), [tailwind.config.js](../../../frontend/tailwind.config.js), [Button](../../../frontend/src/components/ui/Button.jsx), [Card](../../../frontend/src/components/ui/Card.jsx), [Input](../../../frontend/src/components/ui/Input.jsx) |
| Điều hướng | Giữ khung tối, active rõ, chữ phụ tăng tương phản, top bar gọn hơn; route/menu và lifecycle drawer không đổi | [AuthenticatedLayout](../../../frontend/src/components/layout/AuthenticatedLayout.jsx), [SidebarNav](../../../frontend/src/components/layout/SidebarNav.jsx), [TopBar](../../../frontend/src/components/layout/TopBar.jsx) |
| Trang chủ | Hero nhỏ hơn; “Tiếp tục học” → “Vào học”, vẫn đến `/tenses`; thành tích dùng dữ liệu cũ; bảng xếp hạng tiếp tục đứng sau học tập | [HomePage](../../../frontend/src/pages/HomePage.jsx), [StudyModeCard](../../../frontend/src/components/home/StudyModeCard.jsx), [LearningProgress](../../../frontend/src/components/home/LearningProgress.jsx), [LeaderboardWidget](../../../frontend/src/components/home/LeaderboardWidget.jsx) |
| Chọn thì/level | Card dễ đọc, sao và trạng thái khóa rõ; thẻ chưa triển khai nhỏ, viền nét đứt; giữ thứ tự node Boss và lịch sử; tăng vùng bấm lịch sử | [TenseSelectPage](../../../frontend/src/pages/TenseSelectPage.jsx), [LevelSelectPage](../../../frontend/src/pages/LevelSelectPage.jsx), [BossJourneyNode](../../../frontend/src/components/boss/BossJourneyNode.jsx) |
| Làm bài | Tiến độ gọn, yêu cầu dễ đọc, bề mặt sáng; lựa chọn có màu riêng và nhãn; thông báo đang lưu/đã lưu theo phase hiện có | [PlayLevelPage](../../../frontend/src/pages/PlayLevelPage.jsx), [MultipleChoice](../../../frontend/src/components/quiz/type/MultipleChoiceQuestion.jsx), [FillBlank](../../../frontend/src/components/quiz/type/FillBlankQuestion.jsx) |
| Matching/Cloze/TFNG | Matching hai cột trên mobile, thông tin cặp hiện tại rõ; Cloze wrap và khoảng cách gọn; TFNG ba lựa chọn cùng hàng, đoạn đọc 18px căn trái, không in nghiêng; giữ toàn bộ hướng dẫn chấm điểm | [Matching](../../../frontend/src/components/quiz/type/MatchingQuestion.jsx), [Cloze](../../../frontend/src/components/quiz/type/ClozeQuestion.jsx), [TFNG](../../../frontend/src/components/quiz/type/TrueFalseNotGivenQuestion.jsx) |
| Boss | Thu nhỏ sân trang trí, giữ HUD/HP/tiến độ thực; mascot tiết chế ở giới thiệu/kết quả; câu hỏi dùng cùng hệ thống đọc; phản hồi sai nói “Chưa chính xác” | [boss.css](../../../frontend/src/components/boss/boss.css), [BattleQuestion](../../../frontend/src/components/boss/BattleQuestion.jsx), [BossIntro](../../../frontend/src/components/boss/BossIntro.jsx), [BossResult](../../../frontend/src/components/boss/BossResult.jsx) |
| Kết quả/xem lại | Ưu tiên điểm và câu đúng; phân cấp nút; nhãn đã chọn/đáp án đúng/giải thích; modal có tên truy cập, initial focus, Tab containment và trả focus khi phần tử cũ còn tồn tại | [ResultModal](../../../frontend/src/components/ui/ResultModal.jsx), [LevelAttemptReviewPage](../../../frontend/src/pages/LevelAttemptReviewPage.jsx), [AnswerReviewQuestion](../../../frontend/src/components/quiz/AnswerReviewQuestion.jsx) |
| Auth/trang phụ | Label, lỗi, placeholder rõ; vùng bấm hiện mật khẩu 44px; tên dài và số lớn wrap; placeholder vẫn chưa triển khai | [LoginPage](../../../frontend/src/pages/LoginPage.jsx), [RegisterPage](../../../frontend/src/pages/RegisterPage.jsx), [LeaderboardPage](../../../frontend/src/pages/LeaderboardPage.jsx), [RankingPanel](../../../frontend/src/components/home/RankingPanel.jsx), [Profile](../../../frontend/src/pages/ProfilePage.jsx), [Shop](../../../frontend/src/pages/ShopPage.jsx), [WarMode](../../../frontend/src/pages/WarModePage.jsx), [Todo](../../../frontend/src/pages/TodoPage.jsx), [NotFound](../../../frontend/src/pages/NotFoundPage.jsx) |

Tên hiển thị tiền thưởng thống nhất theo **Coin chinh phục**, lấy từ `services/coinReason.js` và màn kết quả hiện có. Chỉ đổi nhãn bảng xếp hạng “Đô la Đạt”; service, giá trị và cách sắp xếp không đổi.

## C. Screenshot mới

[Mở gallery 125 ảnh mới](gallery.html). [Manifest](after/screenshots.json) ghi viewport, route, trạng thái từng ảnh. [Build metadata](after/build.json) ghi phiên bản Chrome, thời điểm chụp và SHA-256 của assets. Ảnh `baseline/` chỉ dùng đối chiếu; `after/` là bằng chứng bản mới.

| Route/trạng thái | 1440×900 | 768×900 | 390×844 |
|---|---|---|---|
| `/home`, thành tích và tên dài | [Ảnh](after/1440-home.png) | [Ảnh](after/768-home.png) | [Ảnh](after/390-home.png) |
| `/tenses`, mở/khóa/sắp ra mắt | [Ảnh](after/1440-tenses.png) | [Ảnh](after/768-tenses.png) | [Ảnh](after/390-tenses.png) |
| `/tenses/t1/levels`, level/Boss/lịch sử | [Ảnh](after/1440-levels.png) | [Ảnh](after/768-levels.png) | [Ảnh](after/390-levels.png) |
| `/play/l1`, Multiple Choice | [Ảnh](after/1440-type-1.png) | [Ảnh](after/768-type-1.png) | [Ảnh](after/390-type-1.png) |
| `/play/l2`, Fill Blank | [Ảnh](after/1440-type-2.png) | [Ảnh](after/768-type-2.png) | [Ảnh](after/390-type-2.png) |
| `/play/l3`, Matching | [Ảnh](after/1440-type-3.png) | [Ảnh](after/768-type-3.png) | [Ảnh](after/390-type-3.png) |
| `/play/l4`, Cloze | [Ảnh](after/1440-type-4.png) | [Ảnh](after/768-type-4.png) | [Ảnh](after/390-type-4.png) |
| `/play/l5`, TFNG | [Ảnh](after/1440-type-5.png) | [Ảnh](after/768-type-5.png) | [Ảnh](after/390-type-5.png) |
| `/bosses/b1`, Boss đang làm | [Ảnh](after/1440-boss-type-1.png) | [Ảnh](after/768-boss-type-1.png) | [Ảnh](after/390-boss-type-1.png) |
| `/play/l1?completed=a1`, kết quả chưa đạt | [Ảnh](after/1440-result-not-passed.png) | [Ảnh](after/768-result-not-passed.png) | [Ảnh](after/390-result-not-passed.png) |
| `/play/l5/review/a5`, xem lại | [Ảnh](after/1440-review-type-5.png) | [Ảnh](after/768-review-type-5.png) | [Ảnh](after/390-review-type-5.png) |
| `/login`, lỗi nhập liệu | [Ảnh](after/1440-login-errors.png) | [Ảnh](after/768-login-errors.png) | [Ảnh](after/390-login-errors.png) |

Gallery còn có đăng ký, leaderboard, trang phụ, Boss đủ 5 dạng, loading/empty/error, lỗi lưu/nộp, kết quả đạt, input focus và drawer. Đã xem trực tiếp các ảnh đại diện của từng nhóm trên cả ba kích thước; kiểm tra bounds tự động chạy trên mọi ảnh.

## D. Kiểm thử

| Kiểm tra | Kết quả | Bằng chứng/giới hạn |
|---|---|---|
| Test frontend có sẵn, trước/sau | **PASS** 25/25 | `npm.cmd test`; [log cuối](frontend-tests.log). Có test draft, session, review và Coin rendering |
| Test component Chrome có sẵn, trước/sau | **PASS** 39 checks | Matching 14, Cloze 14, TFNG 11; [log](component-tests.log), [wrapper bảo vệ artifact cũ](../../../scripts/qa/academy-ui/component-tests.cjs) |
| Production build, trước/sau | **PASS** | [log](frontend-build.log); không có script lint được cấu hình |
| Hồi quy browser fixture mới | **PASS** | [checks](after/checks.json), [test](../../../scripts/qa/academy-ui/browser.cjs); cả 5 level × 10 câu và Boss × 10 câu |
| Responsive và tên/đoạn/số dài | **PASS trong fixture** | [issues.json](after/issues.json) rỗng: không tràn ngang/bounds vượt viewport ở ảnh đã chụp; không thay thế kiểm tra mọi dữ liệu thật |
| Vùng bấm | **PASS trong mẫu đo** | [targets.json](after/targets.json) rỗng sau tăng vùng bấm liên kết auth/lịch sử; nút chính 48px |
| Bàn phím và focus | **PASS phần đã chạy** | Drawer initial focus, Shift+Tab, Escape, trả focus; modal initial focus/Tab; Fill resize giữ cùng node/input/focus, không phát sinh lưu |
| Tương phản chữ | **PASS trong mẫu đo** | [summary](contrast-summary.json), [chi tiết](after/contrast.json); không tuyên bố WCAG toàn ứng dụng |
| Runtime browser | **PASS** | [page-errors.json](after/page-errors.json) rỗng |
| Kiểm tra tĩnh logic và diff | **PASS** | [invariants.json](invariants.json); 38 JSX và 132 file được bảo vệ; `git diff --check` sạch |
| Chạy đầu trong sandbox | **FAIL môi trường, đã xử lý** | PowerShell chặn `npm.ps1`; dùng `npm.cmd`. Esbuild bị chặn quyền đọc, 3 test/build lỗi; chạy ngoài sandbox đã pass. Bản cơ sở có cảnh báo URL noise SVG sai, phần trang trí này đã bỏ |
| Wrapper test mới lần đầu | **FAIL harness, đã sửa** | Thiếu thư mục đầu ra Cloze; [log ban đầu](component-wrapper-initial.log). Đã tạo thư mục và chạy lại pass, không phải lỗi ứng dụng |
| Database/backend chấm điểm và mở khóa end-to-end | **CHƯA KIỂM CHỨNG** | Không khởi động backend, không đọc/ghi database; chỉ xác nhận frontend nhận/hiển thị cùng response fixture và code liên quan không đổi |
| OAuth, cookie/session với server thật | **CHƯA KIỂM CHỨNG** | API/Google/network ngoài app bị chặn trong test; không thêm mock vào sản phẩm |
| Điện thoại thật, bàn phím ảo, Safari/Firefox, screen reader | **CHƯA KIỂM CHỨNG** | Chrome headless giả lập viewport; không giả nhận đây là thiết bị thật |

Đã lấy 2.914 mẫu chữ (46 cặp màu duy nhất), gồm 36 mẫu placeholder; không có mẫu dưới ngưỡng trong phạm vi đo. Một số cặp đo thực tế (tỷ lệ tương phản):

| Chữ / nền | Tỷ lệ |
|---|---:|
| Nội dung `#282524` / `#fffdf8` | 14.97:1 |
| Chữ phụ và placeholder `#625b55` / `#fffdf8` | 6.56:1 |
| Đang chọn `#244e8a` / `#edf3fc` | 7.44:1 |
| Đúng `#216147` / `#edf8f1` | 6.73:1 |
| Lỗi `#a32135` / `#fff0f0` | 6.71:1 |
| CTA `#ffffff` / `#c8102e` | 5.88:1 |
| Disabled `#625b55` / `#e4dfd7` | 5.03:1 |

Đo bằng computed style và alpha compositing nền tổ tiên. Loại trừ background image/gradient, tổ tiên có opacity; chưa đánh giá toàn bộ SVG, hover/focus và tình huống ngoài fixture. Các ngưỡng dùng 4.5:1 cho chữ thường, 3:1 cho chữ lớn.

## E. Bảo toàn luồng

Các bất biến được xác định trước sửa: key/component câu hỏi, input và handlers; chọn/chốt/khóa; thời điểm hint/đáp án/giải thích; chuyển câu/nộp/xem lại/làm lại; khôi phục attempt/draft; payload và kết quả backend.

- [76 request ghi của bản cơ sở](baseline/behavior.json) và [76 request bản mới](after/behavior.json) khớp tuyệt đối về method, path, payload, thứ tự. Gồm các lỗi cố ý và retry; không phải 76 lần ghi database.
- MC lưu khi chọn. Fill chỉ nhập chưa lưu; Enter gây blur và lưu chuỗi chuẩn hóa như trước. Test resize 390→768→390 giữ đúng node input và focus.
- Matching/Cloze/TFNG vẫn nháp và chỉnh được trước chốt; reload khôi phục lựa chọn; lỗi lưu giữ lựa chọn; sau thành công khóa. Test component có sẵn kiểm tra sửa/xóa/bỏ chọn, chuyển cặp, token trùng, double click và snapshot binding.
- Sau save, reload đến câu chưa trả lời; hoàn thành 10 câu, nộp lỗi rồi retry, mở kết quả, xem lại câu 10 và reload query, làm lại trở về câu 1.
- Boss vẫn chọn nháp rồi xác nhận, không hiện lời giải trước xác nhận; giữ retry và resume; không tự chuyển câu. `BossBattlePage.jsx` và các timer không đổi.
- Test bổ sung double-click trong cùng lượt xử lý: chỉ một request lưu và một request nộp; khi đang lưu không hiện “Đã lưu”.
- Kết quả fixture `100 điểm / 3 sao / 40 Coin` và Boss `10/10 / 3 sao / 60 Coin` hiển thị đúng response; màn chưa đạt cũng chụp. Đây **không** là kiểm chứng thuật toán chấm điểm/Coin/mở khóa của server thật.
- Kiểm tra AST so sánh logic ngoài JSX, callback, key, giá trị input, locked/disabled, route và bảo toàn các điều kiện hiển thị JSX cũ. Ngoại lệ được phép: classes của Button và effect quản lý focus/scroll trong ResultModal. Các kiểm tra này bổ trợ browser, không chứng minh mọi hành vi bằng phân tích tĩnh.

## F. Backlog chức năng ngoài phạm vi

1. **Level 2 lưu khi blur/Enter**, kể cả khi chuyển focus khỏi input. Giữ nguyên; chưa có nút Chốt và chưa có draft local trước khi lưu. Cần quyết định sản phẩm và kiểm thử nghiệp vụ riêng nếu muốn thay đổi.
2. **Thanh tiến độ level tăng trong phase `saving`** theo công thức hiện tại, trước khi server xác nhận. Không đổi công thức; nhãn đang lưu/đã lưu phản ánh riêng trạng thái thật.
3. **Google sign-in phụ thuộc script bên ngoài**; đường lỗi tải script chưa có fallback hiển thị đầy đủ trong component hiện tại. Không thay lifecycle/auth trong đợt UI này. Cần kiểm tra với cấu hình OAuth thật và mạng lỗi.
4. Nội dung Shop/War/Profile vẫn là placeholder; không biến thành CTA chức năng mới. Các khả năng resume mới, đổi thời điểm hint hoặc thay cơ chế chốt nằm ngoài phạm vi.

## G. Trước deploy

- Chạy cùng chuỗi đáp án trên backend + database test tách biệt đã được xác minh an toàn để kiểm tra chấm điểm, Coin, mở khóa, idempotency và mất response thật.
- Smoke test đăng nhập/đăng ký/Google/session bằng tài khoản test; kiểm tra loading/error của GSI.
- Kiểm tra trên điện thoại thật (iOS/Android), bàn phím ảo, Safari/Firefox, zoom và screen reader; thử với nội dung đã được duyệt và học sinh đại diện 10–15 tuổi.
- Review và quyết định backlog Level 2 trong một thay đổi nghiệp vụ riêng nếu cần.

Chưa tuyên bố sẵn sàng deploy vì các kiểm tra tích hợp và thiết bị thật ở trên còn thiếu. Không commit/push/deploy trong tác vụ này.

Chạy lại các kiểm tra độc lập từ root:

```powershell
cd frontend
npm.cmd test
npm.cmd run build
cd ..
node scripts/qa/academy-ui/component-tests.cjs
node scripts/qa/academy-ui/invariants.cjs
node scripts/qa/academy-ui/browser.cjs after
node scripts/qa/academy-ui/gallery.cjs
```

Browser harness dùng Chrome đã cài và Playwright có sẵn ở `.local-backups/level3-uat-tools/node_modules/playwright-core`; có thể chỉ định `PLAYWRIGHT_MODULE`/`CHROME_PATH`. Không tự cài dependency. Bản build cơ sở giữ ở `.local-backups/academy-ui-baseline/dist`; fixture và mocks chỉ nằm trong test script, không trong runtime ứng dụng.
