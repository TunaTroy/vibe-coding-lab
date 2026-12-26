# QA Cửa hàng Đô la Đạt

Nền kiểm thử là `master` của `TroyLaTui/vibe-coding-lab` tại `a384b3f0a4ab5287cc699954f47ff2622e146418`, đã gồm PR-S1. Chromium chạy với Vite và Express local trên PostgreSQL 17.12 tạm. Cả 13 migration được áp bằng `prisma migrate deploy`. Script `set-shop-policy.cjs` đặt tỷ giá 1 Đô la / 1.000 VND và hạn mức 1 cho mỗi mức. Script `seed-shop-sample.cjs` tạo 12 quà mẫu. Mọi tài khoản, quà và giao dịch dưới đây thuộc DB tạm.

Ảnh full-page ở viewport 1440 × 1024 và 390 × 844. Các màn hình chính có đủ hai chiều rộng. Các màn ở bảng không tràn ngang tại viewport đã kiểm tra.

| Màn hình | Desktop | Mobile | Kết quả quan sát |
| --- | --- | --- | --- |
| Chưa cấu hình | [1440](01-not-configured-1440.png) | [390](01-not-configured-390.png) | API thật trả `503 SHOP_NOT_CONFIGURED` trước khi đặt chính sách. |
| Lỗi nhập liệu ADMIN | [1440](02-admin-validation-1440.png) | | Cần tên, mô tả, giá và hình minh họa hợp lệ. |
| Form sửa quà | [1440](03-admin-edit-1440.png) | [390](03-admin-edit-390.png) | Giá VND và khoảng giá theo mức trong form quản trị. |
| Danh mục ADMIN | [1440](04-admin-catalog-1440.png) | [390](04-admin-catalog-390.png) | Tạo, sửa, bật và ngừng bán qua UI. Hiển thị hai đơn vị giá và tỷ giá. |
| Danh mục STUDENT | [1440](05-student-catalog-1440.png) | [390](05-student-catalog-390.png) | Bốn tab, tiến độ, quà đủ hoặc thiếu Đô la và hạn mức kỳ. |
| Xin quà, bước 1 | [1440](06-student-confirm-first-1440.png) | [390](06-student-confirm-first-390.png) | Học sinh xem tên và giá. Chưa gửi request. |
| Xin quà, bước 2 | [1440](06-student-confirm-second-1440.png) | [390](06-student-confirm-second-390.png) | Hiển thị số Đô la sẽ trừ và số dư sau khi gửi. |
| Thử lại khi mất mạng | [1440](07-student-retry-1440.png) | | Ngắt POST lần đầu có chủ đích. Lần thử lại gửi cùng UUID. |
| Xác nhận hủy | [1440](08-student-cancel-1440.png) | [390](08-student-cancel-390.png) | Sau khi hủy, lịch sử ghi Đã hủy và thanh trên trở về 10 Đô la Đạt. |
| Yêu cầu chờ duyệt | [1440](09-admin-queue-1440.png) | [390](09-admin-queue-390.png) | ADMIN thấy một yêu cầu, giá VND của snapshot và số chờ duyệt. |
| Drawer ADMIN | | [390](10-admin-drawer-390.png) | Mục quản lý và huy hiệu 1. Chế độ Chiến vẫn là sắp ra mắt. |
| Từ chối yêu cầu | [1440](11-admin-reject-1440.png) | [390](11-admin-reject-390.png) | Nút xác nhận bị khóa đến khi nhập lý do. Học sinh được hoàn 10 Đô la. |
| Xác nhận đã trao | [1440](12-admin-fulfill-1440.png) | [390](12-admin-fulfill-390.png) | Thao tác xuất hiện sau khi đã duyệt. |
| Đã trao và cam kết | [1440](13-admin-fulfilled-1440.png) | [390](13-admin-fulfilled-390.png) | Bộ lọc Đã trao có yêu cầu đã trao. Tổng cam kết tuần là 10.000 VND. |
| Lịch sử STUDENT | [1440](14-student-history-1440.png) | [390](14-student-history-390.png) | Đã hủy, Đã từ chối, Đã trao. Số dư 0, không hiện giá VND hoặc lý do nội bộ. |

## Kiểm thử và đối soát

- Frontend `npm ci`, `npm test`, `npm run build` và `node scripts/check-syntax.mjs` đều exit 0. Tổng **67/67 test**, gồm 15 test Shop mới.
- Node test coverage ghi 90,65% branch cho các file được runner thống kê. `shopModel.js` đạt 100% branch. Báo cáo này gồm test Node và render tĩnh. Luồng trình duyệt được kiểm tra riêng.
- Trong Chromium, TEACHER mở cả hai vùng Shop và được chuyển về `/home`. STUDENT mở URL quản trị cũng về `/home`. Phím mũi tên chuyển tab, nút Xin quà bị khóa khi thiếu Đô la, hai submit đồng thời trên form chỉ tạo một POST.
- Đối chiếu trên DB tạm của một học sinh xuyên suốt ba yêu cầu: `CANCELLED`, `REJECTED`, `FULFILLED`. Ledger gồm 1 `CHECK_IN +10`, 3 `SHOP` tổng `-30`, 2 `SHOP_REFUND` tổng `+20`. Số dư cuối 0. Tổng VND cam kết chỉ tính yêu cầu đã trao, 10.000 VND.

## Lỗi và trường hợp kiểm tra

| Trường hợp | Quan sát | Kết quả | Ảnh |
| --- | --- | --- | --- |
| Shop chưa cấu hình | HTTP 503 thực tế trước khi chạy script chính sách. | Hiện “Cửa hàng đang được chuẩn bị” và nút Thử lại. Sau khi cấu hình, danh mục tải được. | [01](01-not-configured-1440.png) |
| Lỗi kết nối khi gửi | Chromium ngắt request đầu có chủ đích. | Hộp thoại giữ nguyên. Thử lại cùng UUID. Hai submit cùng lúc chỉ gửi một request mới. | [07](07-student-retry-1440.png) |
| Form ADMIN bỏ trống | Lưu quà khi chưa nhập các trường cần thiết. | Lỗi xuất hiện cạnh trường. Chưa gửi yêu cầu tạo. | [02](02-admin-validation-1440.png) |
| Nhãn bộ lọc quản trị | Bộ lọc ban đầu bọc cả select trong label, khiến kiểm tra theo tên chính xác thất bại. | Đã chuyển sang label liên kết theo ID. Ca lọc Chờ duyệt, Đã duyệt và Đã trao đã chạy lại thành công. | [13](13-admin-fulfilled-1440.png) |

Không phát hiện endpoint bị thiếu hoặc lỗi backend trong các luồng đã kiểm tra.
