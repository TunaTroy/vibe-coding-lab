# Giao diện Cửa hàng

Cửa hàng học sinh có tiêu đề dễ nhận ra, bốn mức quà, ảnh minh họa riêng, giá Đô la Đạt và tiến độ đến món quà. Bố cục lấy cảm hứng từ cách Parroto phân cấp tiêu đề và trình bày thẻ. Ảnh sản phẩm được tạo riêng để minh họa danh mục demo.

## Xem ảnh

- [Quà tuần trên desktop](01-week-1440.webp) và [quà tuần trên mobile](01-week-390.webp)
- [Quà tháng](02-month-1440.webp)
- [Quà quý](03-quarter-1440.webp)
- [Quà năm](04-year-1440.webp)

## Danh mục demo

| Mức | Món quà | Đô la Đạt ở tỷ giá demo |
| --- | --- | --- |
| Tuần | Bộ sticker bóng đá, yo-yo dây cuốn, khối xoay 3×3 | 10, 35, 65 |
| Tháng | Bóng đá size 4, tranh ghép hồ Gươm 200 mảnh, bộ cầu lông thiếu nhi | 159, 249, 499 |
| Quý | Bộ lắp đường bi tay quay, kính hiển vi học sinh, kính thiên văn để bàn | 1.099, 1.490, 1.950 |
| Năm | Xe đạp thiếu nhi 20 inch, đàn phím điện tử 61 phím, máy tính bảng học tập 10 inch | 3.199, 3.790, 4.290 |

Giá demo dùng tỷ giá 1 Đô la mỗi 1.000 VND. Phụ huynh có thể chỉnh lại giá theo món họ chọn.

## Nạp vào máy local

Từ gốc repo, dùng terminal có `DATABASE_URL` trỏ đến PostgreSQL loopback và database demo đã áp migration 13, đã đặt chính sách Shop:

```powershell
node scripts/admin/seed-shop-showcase.cjs
```

Lần đầu lệnh tạo 12 món ở trạng thái đang bán. Lần sau bỏ qua các mã demo đã có. Các món trước đó giữ nguyên. Chạy lại frontend từ checkout đang chứa giao diện mới, giữ backend local và mở `/shop` bằng tài khoản học sinh.

## Kiểm thử

- Frontend 70/70 test và build thành công.
- PostgreSQL 17 tạm áp đủ 13 migration. Nạp lần đầu tạo 12 món, chạy lại bỏ qua đúng 12. Script từ chối host ngoài loopback và tên DB hệ thống.
- Chromium tải được ảnh của cả 12 món qua API thật. Đã kiểm tra desktop và mobile. Học sinh xin rồi hủy bộ sticker, số dư đi từ 10 xuống 0 rồi về 10. ADMIN tải được đủ 12 món.
