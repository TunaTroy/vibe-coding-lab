# Sun Academy — triển khai production

**Link chia sẻ:** https://sun-academy.vercel.app — giao diện, API và đăng nhập cùng origin HTTPS; người học không cần tài khoản Vercel.

## Tài nguyên và chi phí

- Vercel project `sun-academy`, scope `nghiemtuandat1309-2239`, đã xác minh **Hobby**; function vùng `sin1`.
- Neon project `shy-cell-40068846` / `sun-academy`, organization `Đạt` (`org-young-mode-59741352`), đã xác minh **Free**; branch `main`, database `neondb`, PostgreSQL 17, Singapore, compute 0.25 CU.
- Không dùng Render, domain riêng, thẻ thanh toán, trial hoặc dịch vụ trả phí. Người dùng xác nhận sử dụng cá nhân/phi thương mại ngày 2026-10-24.
- Hạn mức hiện hành đã kiểm tra: Vercel Hobby 4 CPU-giờ, 1 triệu function invocations và 100 GB Fast Data Transfer/tháng; Neon Free 1 GB/project, 100 CU-giờ/project/tháng, 5 GB public transfer/tháng. Free có thể dừng phục vụ khi hết hạn mức; không tự nâng cấp. Theo dõi Usage trong hai dashboard.
- Nguồn chính thức: [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Neon pricing](https://neon.com/pricing). Trang pricing Neon hiện ghi 1 GB, thay cho tài liệu cũ còn ghi 0.5 GB.

## Phiên bản và cấu hình

Remote đúng `https://github.com/TunaTroy/vibe-coding-lab.git`, branch `master`, HEAD ban đầu `0c7fe42`; triển khai trực tiếp checkout local bao gồm UI/logo mặt trời chưa commit. GitHub connector xác thực `TunaTroy`, có quyền admin repo. Vercel chưa được cấp quyền kết nối repo này qua dashboard, vì vậy cập nhật bằng CLI; không tạo fork hoặc đổi chủ repo. Không commit/push trong tác vụ này.

`vercel.json` build Vite ra static output và Express thành Node function qua `api/index.js`; routes API có cả slash cuối được ưu tiên trước SPA fallback. `/todos` phân biệt JSON API bằng Accept header với trang SPA. Không dùng express.static. Prisma Client được generate mỗi build, đóng gói engine Linux cho Vercel; runtime dùng kết nối Neon pooled giới hạn một connection mỗi instance. Migrations/publisher dùng direct connection được xác minh riêng.

DATABASE_URL và JWT_SECRET production được lưu dạng Secret trên Vercel; JWT mới độc lập local. Teaching fallback tắt, cookie HttpOnly/Secure/SameSite=Lax, chặn request trình duyệt khác origin trong production; STUDENT không truy cập được admin. File .env và credentials CLI không được upload hoặc commit. API bundle production không chứa URL API localhost/IP nội bộ.

9 migrations đã áp dụng bằng `migrate deploy`; schema được đối chiếu không drift. Publisher chỉ dùng 200 câu Level 1–5 có SHA-256 được pin theo hồ sơ duyệt và 20 câu checkpoint Boss hiện có trong repo. Chạy lại publisher đã kiểm tra không tạo trùng. Không chạy seed tổng, không đưa tài khoản/password/lịch sử local lên Neon. Chỉ Present Simple có nguồn đã duyệt; các thì khác không được tự tạo nội dung mẫu.

## Kiểm tra

- Backend: **350/350 tests**, 32 suites, trên database local tạm riêng đúng guard của repo. Frontend: **25/25 tests**. Backend/Vite build và generate Prisma trên Vercel thành công.
- Online bằng tài khoản STUDENT mới: đăng ký/đăng nhập UI, logout/đăng nhập lại, cookie HTTPS; quyền admin và chặn cross-origin; tải nội dung thật, khóa/mở Level/Boss; chọn đáp án/lưu/reload và nộp Level 1 qua UI; hoàn thành Level 1–5/Boss và review qua API; Matching draft sau reload.
- Coin lần perfect đầu: 10/15/20/30/40 và Boss 60 = **175**; submit lặp, chơi lại Level/Boss không tăng balance; đúng 6 claim và 6 ledger entries. Chỉ tài khoản QA bị tác động, không tác động tài khoản chính.
- Đã kiểm tra direct refresh home/journey/play/result/review/Boss, desktop 1440px/mobile 390px, drawer, logo và favicon trong browser context sạch. Ảnh và kết quả máy đọc được: [deployment-evidence](deployment-evidence/acceptance.json).
- **PASS qua deployment tiếp theo**: sau khi alias chuyển từ bản `dpl_53kgkzaHSS9JNx9ZG1qzMNJZDDZw` sang `dpl_Ajovoibea96DH9Tm4AAKUQbiMvAp`, đăng nhập lại vẫn đúng user, 5 Level/Boss đã hoàn thành, bài làm cũ xem lại được và balance vẫn 175 Coin. Kết quả cuối trong acceptance.json là PASS, không có lỗi JavaScript.

## Cập nhật và rollback

Từ root checkout đã liên kết, kiểm tra diff/secrets và chạy các test phù hợp rồi:

```powershell
npm.cmd exec --yes --package=vercel -- vercel deploy --prod --yes --scope nghiemtuandat1309-2239
```

Lệnh deploy gồm build, không cần push để đưa thay đổi local lên. Sau deploy kiểm tra `/health`, đăng nhập và một bài học. Dữ liệu Neon tách khỏi deployment nên giữ nguyên. Không chạy lại `configure` thường xuyên vì lệnh đó tạo JWT secret mới.

Khi có migration/content được duyệt mới: kiểm tra `scripts/deploy/database.cjs` và đích Neon; dùng `node scripts/deploy/neon-vercel.cjs inspect`, rồi `migrate`/`publish` khi phạm vi đã được xác minh. Script hiện pin đúng bộ nội dung đã duyệt, từ chối nội dung xung đột hoặc migration history bất thường; không reset database.

Rollback code về bản tốt đã kiểm tra (cùng cấu hình Neon/JWT):

```powershell
npm.cmd exec --yes --package=vercel -- vercel rollback sun-academy-fx058lokk-nghiemtuandat1309-2239.vercel.app --yes --scope nghiemtuandat1309-2239
```

Rollback deployment không rollback dữ liệu học viên. Không restore/reset database để sửa lỗi giao diện; migration rollback hoặc khôi phục dữ liệu cần quy trình riêng để tránh mất tiến độ mới.

## Giới hạn xác minh

Ngày 2026-10-25 đã đặt `GOOGLE_CLIENT_ID` và `VITE_GOOGLE_CLIENT_ID` trên Vercel Production bằng cùng Web client `336905097010-71snddkhdn6fdrr3i059fpc7m2b7dmsh.apps.googleusercontent.com`, qua `node scripts/deploy/neon-vercel.cjs configure-google`. Đã deploy thành công bản `dpl_4uUpgWwph29FrGjDuF75FvBgJ6EH` và alias về `https://sun-academy.vercel.app`. Giữ nguyên Neon/JWT, không chạy migration hoặc seed. Frontend build thành công; bundle online chứa đúng Client ID; `/health` trả 200 và `/auth/google` từ chối token sai với 401, xác nhận backend đã bật cấu hình Google.

**Google Login còn chờ cấu hình origin phía Google:** Chrome sạch tải được GSI script nhưng `https://accounts.google.com/gsi/button` trả 403, console báo `[GSI_LOGGER]: The given origin is not allowed for the given client ID.` Chủ ứng dụng cần kiểm tra Google Cloud Console → APIs & Services → Credentials → đúng Web OAuth client ở trên → **Authorized JavaScript origins**, thêm chính xác `https://sun-academy.vercel.app` → Save; nếu đã lưu thì chờ Google cập nhật và kiểm tra lại. Luồng hiện tại dùng Google Identity Services ID token, không có callback redirect cần khai báo. Chưa xác minh cửa sổ chọn tài khoản, đăng nhập Google thật hoặc giữ phiên Google sau reload; không coi Google Login là đã hoạt động hoàn chỉnh.

Kiểm tra hồi quy online bằng tài khoản QA mới: đăng nhập email/mật khẩu qua UI, giữ phiên sau reload, cookie HttpOnly/Secure/SameSite=Lax và logout đều PASS. Kết quả riêng cho lần bật Google: [google-auth.json](deployment-evidence/google-auth.json); ảnh trang đăng nhập: [google-login-production.png](deployment-evidence/google-login-production.png). Hồ sơ acceptance cũ ở trên thuộc các deployment trước.

Chưa kiểm tra thiết bị vật lý, tải lớn hoặc favicon trên thanh tab có giao diện (Chrome headless). Favicon đã tải và render trong context sạch. Không thử rollback thật lên dữ liệu đang dùng; chỉ xác minh lệnh CLI.
