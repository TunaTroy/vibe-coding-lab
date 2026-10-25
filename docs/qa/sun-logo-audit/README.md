# Rà soát logo còn sót

## Đã sửa

| File | Thay đổi |
| --- | --- |
| `frontend/src/components/boss/BattleQuestion.jsx` | Thay SVG khiên học viện ở đầu khung câu hỏi Boss bằng `BrandLogo` 32 × 32, dùng nguyên asset mặt trời đã duyệt. |
| `frontend/src/components/boss/BossArena.jsx` | Thay SVG khiên học viện thứ hai trong trang trí sân đấu bằng `BrandLogo`. Phần này vẫn được ẩn theo layout hiện có, đã kiểm tra nguồn và DOM. |
| `frontend/src/components/boss/boss.css` | Bỏ CSS dành cho crest câu hỏi; đổi selector trang trí để giữ nguyên trạng thái ẩn. |
| `frontend/index.html` | Đổi tham chiếu favicon thành `/favicon.svg?v=sun-20261024`, tách khỏi URL từng chứa khiên cũ trong cache. Giữ nguyên title có sẵn trong working tree. |
| `scripts/qa/sun-logo-audit.cjs` | Thêm kiểm tra giao diện bản build, route và trạng thái dữ liệu bằng HTTP fixture trong browser context sạch. |
| `docs/qa/sun-logo-audit/` | Ảnh trước/sau, kết quả máy đọc được và báo cáo này. |

Không sửa `sun-logo.svg`, `favicon.svg` hoặc thiết kế logo đã duyệt trong lần rà soát này. Không có fallback ảnh logo cũ trong nguồn. Không thay đổi logic trò chơi, đăng nhập, điều hướng, backend, database, lịch sử, tiến độ hoặc Coin. Không commit, push hoặc deploy.

## Phạm vi tìm kiếm và kết quả

Đã đọc AGENTS.md và kiểm tra git status trước sửa; các thay đổi có sẵn được giữ lại. Rà nguồn frontend, public, cấu hình Vite, route table, SVG inline, các thẻ ảnh, CSS URL, data URI/base64, handler lỗi ảnh, metadata, manifest và đăng ký service worker. Tìm cả tên Crest/shield/emblem và đặc điểm hình học/path của ba SVG khiên thương hiệu, đồng thời rà file SVG/ICO/ảnh trong ứng dụng. Tìm rộng trong backend, scripts, docs, memory-bank và cấu hình dự án để phân biệt code chạy với tài liệu lưu trữ; không sửa các bản backup/build lịch sử.

- Trong `frontend/src`, `frontend/public`, `frontend/index.html` và bản build mới: **0 tham chiếu** tới component `Crest`, ba SVG khiên thương hiệu cũ hoặc hai selector `battle-question__crest`, `battle-stage__shield` đã bỏ.
- `guardian-crest` trong `BossCharacter.jsx` được giữ: đây là huy hiệu trên nhân vật Boss, không phải logo dùng nhận diện/điều hướng ứng dụng. Cúp, sao kết quả, hiệu ứng bảo vệ và icon khiên của mục Chế độ Chiến được giữ đúng chức năng. Emoji khiên trong `EventBanner.jsx` là nút vật phẩm/sự kiện, không phải logo thương hiệu.
- `docs/design/academy-dna-20261017/specimen.html` và `docs/qa/level4-technical-readiness-artifacts/offline-cloze.html` còn SVG khiên cũ: mẫu thiết kế và bản kiểm thử offline lịch sử, không được import/serve bởi ứng dụng Vite. Giữ nguyên, cùng ảnh và báo cáo lịch sử, theo yêu cầu không sửa lịch sử.
- Các ghi chú thiết kế và script tạo báo cáo QA cũ còn nhắc crest/favicon cũ bằng chữ: giữ để bảo toàn ngữ cảnh lịch sử.
- Ứng dụng không có apple-touch-icon, web manifest/PWA, service worker hoặc metadata ảnh chia sẻ cần thay. Không có cấu hình cache ứng dụng riêng. Context sạch xác nhận service worker = 0, Cache Storage rỗng. Việc đổi URL favicon xử lý khả năng trình duyệt giữ icon cũ; không xóa storage hoặc đăng ký worker của người dùng.
- Source chỉ có một theme hiện hành, không có dark theme chuyển đổi riêng; đã thử cả tùy chọn màu sáng và tối của trình duyệt. Sidebar desktop không có rail thu gọn; mobile dùng drawer đóng/mở.

## Xác minh

- `npm.cmd run build`: PASS, tạo lại frontend/dist từ nguồn, không sửa thủ công bundle.
- `npm.cmd test` trong frontend: PASS, 25/25.
- `node scripts/qa/sun-logo-audit.cjs after`: PASS cho **31 trạng thái giao diện bằng fixture HTTP**, không lỗi JavaScript hoặc tràn ngang; logo có tỷ lệ vuông và tải được.
- Route đã mở ở 1440px và 390px: login, register, home, tenses, hành trình Level, màn chơi, kết quả Level, xem lại bài làm, Boss active/kết quả/locked/error/loading và 404. Đã mở/đóng drawer mobile và thử Boss với tùy chọn màu tối. Kết quả từng trạng thái nằm ở [after/checks.json](after/checks.json).
- Favicon: kiểm tra trong browser context mới, URL phiên bản mới trả HTTP 200 và đúng nguyên SVG mặt trời tối giản; đã xem render 16/32px. Không dùng hard refresh để coi là hoàn thành cache fix.
- Đã trực tiếp xem ảnh Boss trước/sau desktop/mobile, tùy chọn màu tối, kết quả Boss và favicon. Không thay đổi kích thước hay khoảng cách đầu khung câu hỏi.

## Ảnh

| Vị trí | Trước | Sau |
| --- | --- | --- |
| Boss desktop | [Khiên cũ](before/1440-boss-normal.png) | [Mặt trời](after/1440-boss-normal.png) |
| Boss mobile | [Khiên cũ](before/390-boss-normal.png) | [Mặt trời](after/390-boss-normal.png) |
| Tùy chọn màu tối | — | [Boss mobile](after/390-boss-dark-preference.png) |
| Favicon context sạch | [URL cũ](before/favicon-clean-context.png) | [URL phiên bản mới](after/favicon-clean-context.png) |

Các ảnh route khác nằm trong `before/` và `after/`. Phần trang trí sân đấu ẩn không được báo là đã nhìn thấy trên giao diện; đã kiểm tra DOM dùng đúng asset mặt trời.

## Chưa xác minh

- **Phiên đăng nhập và trạng thái dữ liệu backend thật chưa được xác minh.** Các màn bảo vệ bởi đăng nhập, Boss và kết quả chỉ được kiểm tra bằng HTTP fixture cô lập; không báo PASS cho tài khoản/dữ liệu thật. Fixture không gửi yêu cầu tới backend hoặc database.
- **Chưa quan sát favicon ngay trên thanh tab Chrome có giao diện** vì dùng Chrome headless. Ảnh favicon là render trong trang với context sạch, không phải ảnh thanh tab.
- Chưa kiểm tra trên thiết bị mobile vật lý hoặc trình duyệt khác Chrome. Các bản triển khai/cache CDN hiện hữu không được truy cập hoặc thay đổi vì không deploy.
