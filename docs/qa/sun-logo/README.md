# Thay logo mặt trời

Logo SVG vector thật dùng viewBox vuông 128 × 128, nền cyan phủ kín, 12 tia tam giác xen kẽ dài/ngắn, mắt trái mở và mắt phải nháy theo phía người nhìn. Các hình/path chỉnh sửa được; không bitmap, chữ, gradient hoặc bóng đổ. Bo góc được áp dụng trong component hiển thị.

## Asset và tích hợp

- `frontend/public/sun-logo.svg`: logo đầy đủ.
- `frontend/public/favicon.svg`: favicon tối giản, bỏ má hồng, lông mày và điểm sáng, tăng nét mặt cho kích thước nhỏ.
- `frontend/src/components/ui/BrandLogo.jsx`: component dùng chung, asset cùng nguồn, giữ tỷ lệ và bo góc bằng CSS.
- `frontend/src/components/layout/SidebarNav.jsx`: sidebar desktop và drawer mobile, logo 48 × 48.
- `frontend/src/components/layout/TopBar.jsx`: logo 36 × 36 trên header tablet theo breakpoint có sẵn.
- `frontend/src/pages/LoginPage.jsx` và `RegisterPage.jsx`: logo 48 × 48.
- `frontend/src/components/layout/PageShell.jsx`: gỡ SVG khiên inline sau khi chuyển hết nơi sử dụng sang BrandLogo; không còn tham chiếu Crest trong frontend.
- `frontend/index.html` đã trỏ `/favicon.svg`, không cần sửa. Không có manifest trong ứng dụng.
- `scripts/qa/sun-logo.cjs`: chụp và kiểm tra bản build với API fixture cô lập.

Tên thương hiệu có sẵn trong working tree và hành vi điều hướng được giữ nguyên. Logo cũ không có liên kết hoặc handler khi bấm. Không sửa icon khiên của chế độ Chiến, huy hiệu thành tích, Boss, gameplay, backend hoặc database. Không commit, push hay deploy. Các thay đổi có sẵn trước tác vụ được giữ lại.

## Kết quả kiểm tra

- `npm.cmd run build`: PASS (Vite, 102 modules).
- `npm.cmd test` trong frontend: PASS, 25/25.
- `node scripts/qa/sun-logo.cjs before` / `after`: PASS, mỗi lần 9 trang (login/register/home ở 1440/768/390px), 2 drawer, không tràn ngang, không lỗi JavaScript. Logo hiển thị có tỷ lệ vuông và asset tải thành công.
- Đã xem trực tiếp ảnh desktop, header tablet, login mobile, drawer mobile và bảng kích thước nhỏ trên nền sáng/tối. Tia không bị cắt, logo cân giữa và không làm vỡ layout.
- Sidebar không có chế độ thu gọn dạng rail; ở tablet/mobile dùng drawer. Đã kiểm tra cả trạng thái đóng và mở, đóng bằng Escape.
- Favicon tham chiếu đúng SVG, trả HTTP 200 và đã xem bản render 16/32px trong `after/small-sizes.png`.
- Build và test cần chạy ngoài sandbox vì esbuild bị chặn đọc thư mục cha trong sandbox Windows.

## Ảnh bàn giao

| Giao diện | Trước | Sau |
| --- | --- | --- |
| Desktop | [1440-home](before/1440-home.png) | [1440-home](after/1440-home.png) |
| Header tablet | [768-home](before/768-home.png) | [768-home](after/768-home.png) |
| Đăng nhập mobile | [390-login](before/390-login.png) | [390-login](after/390-login.png) |
| Drawer mobile | [390-sidebar-open](before/390-sidebar-open.png) | [390-sidebar-open](after/390-sidebar-open.png) |

[Logo 16/24/32/48/128px, favicon 16/32px, nền sáng/tối](after/small-sizes.png). Toàn bộ ảnh đăng ký và các kích thước khác nằm trong `before/` và `after/`; kết quả máy đọc được nằm trong `checks.json`.

## Chưa kiểm tra được

- Biểu tượng favicon ngay trên thanh tab trình duyệt có giao diện: môi trường kiểm tra dùng Chrome headless, không có thanh tab để quan sát. Đã kiểm tra đường dẫn, phản hồi SVG và render kích thước thực.
- Không kiểm tra trên thiết bị di động vật lý hoặc phiên đăng nhập backend thật; dùng Chrome với viewport mobile và fixture HTTP, không truy cập hoặc thay đổi database.
