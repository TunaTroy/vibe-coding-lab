# A. Tổng quan phong cách

**Quyết định thiết kế: Academy Matchbook — Sổ tay thi đấu.** Một bìa học viện có gáy đỏ, tiêu đề đậm và số Level như số áo; bên trong là trang luyện tập sáng, phẳng, dễ đọc. Tạo nhận diện bằng cấu trúc và typography, không bằng việc tăng trang trí trong bài.

Tài liệu ngày 17/10/2026. Đây là **design specification**, chưa áp dụng vào ứng dụng. Mã minh họa chỉ nằm trong thư mục tài liệu này. Tin nhắn đầu vào kết thúc giữa yêu cầu B ở “- Ph”; C–H được chủ động tổ chức thành typography, layout, component, motion, accessibility và Implementation Pack, không giả định đã nhận được phần yêu cầu bị thiếu.

## HIỆN TẠI — phiên bản và bằng chứng

- Branch thực tế `master`; HEAD `6a05cbe5f4dff0b4cdc150c175825998f64978f6`. **41 file frontend đã sửa nhưng chưa commit** từ đợt UI trước; các thư mục QA trước cũng chưa commit. Đã đọc chính working tree này, không reset/stash/checkout.
- React **18.3.1**, Vite **5.4.21**, Tailwind **3.4.19**, React Router **7.18.2**, xác minh cả package-lock và package đã cài. `package.json` ghi range, không phải phiên bản đã resolve.
- Đã đọc root AGENTS, package/lockfile, routing, shared layout/component, CSS, năm renderer, Boss và kết quả. Không tìm thấy README root/frontend hay AGENTS con trong frontend. Root AGENTS nói chưa có frontend test script, nhưng package hiện tại **đã có**; ưu tiên code thực tế.
- Đã đọc [báo cáo QA](../../qa/academy-ui-20261017/report.md) và [gallery trước](../../qa/academy-ui-20261017/gallery.html); không dùng chúng thay cho bản chạy mới.
- Rebuild working tree thành công; bundle vẫn là `index-Dm1R0rLk.css` và `index-g9GQXFMa.js`. URL **thực sự dùng để quan sát**: `http://127.0.0.1:4350`, server static phục vụ build mới trong harness. Đây không phải địa chỉ deploy. Vite không cấu hình port riêng; API source mặc định `http://localhost:4000`, nhưng mọi request API trong lượt quan sát được fixture chặn/đáp ứng, không tới backend/database.
- Chrome headless: Home, chọn thì/Level, đủ năm dạng, Boss đủ năm dạng, kết quả đạt/chưa đạt, review năm dạng, login/register, leaderboard, placeholder; **1440×900, 768×900, 390×844**. Có default, hover, keyboard focus, selected/draft, disabled/locked, loading, save error/retry, submit error/retry và success. [130 ảnh mới](gallery.html), [manifest](observed/screenshots.json), [số đo computed styles + platform fonts](observed/measurements.json), [build metadata](observed/build.json).
- Tự động chụp/đo toàn bộ các trạng thái trên; đã xem trực tiếp ảnh đại diện của từng nhóm, không khẳng định đã đánh giá thủ công từng pixel của 130 ảnh. Không phát hiện overflow trong fixture, không có runtime page error. Bài thử 76 request ghi khớp chuỗi QA cơ sở; chúng là request được mock, không phải ghi DB.
- [Đối chiếu SHA-256](source-unchanged.json): **75 file source/config/package frontend không đổi trong tác vụ này**. Không commit, push hoặc deploy.

**DNA hiện tại:** khung học viện tối đỏ bao quanh vùng luyện tập sáng ấm; nhấn thành tích bằng vàng; thao tác bằng đỏ; chọn đáp án xanh lam, đúng xanh lá. Bề mặt mềm với card bo tròn, đường viền nhẹ. Cảm quan là một ứng dụng học tập an toàn, rõ ràng, gắn bóng đá bằng crest, từ ngữ “vào sân”, sao và nhân vật Boss.

**Nên giữ:** canvas `#F5F2EC`, reading surface `#FFFDF8`, văn bản `#282524`; input 16px, nội dung đọc 18px/1.65; CTA tối thiểu 48px; selected khác success; tên dài wrap; thứ tự học tập trước bảng xếp hạng; crest/SVG Boss hiện có; modal/drawer quản lý focus; reduced motion. Khoảng trống dưới câu MC ngắn là hợp lý, không cần lấp bằng trang trí.

## Năm nguyên nhân cụ thể khiến giao diện chưa có điểm nhấn

1. **Một hình dạng đang gánh quá nhiều nhiệm vụ.** Level, auth, bài tập, thống kê đều gần như cùng card nền kem, viền xám, radius 20px. Ở [Level 768px](observed/768-levels.png), nhiều nút đỏ có cùng trọng lượng; số Level nhỏ 14px ở góc, trong khi emoji 24px thu hút mắt hơn. Cần phân biệt bìa chương, tờ luyện tập và hàng thống kê, không thêm nhiều loại hiệu ứng.
2. **Nhận diện chưa xuyên suốt.** Login dùng “Old Trafford Academy”, sidebar “Football Academy”, hero “VIBE ENGLISH LAB”; icon menu SVG nét 1.8 nhưng Level dùng emoji bóng/cúp/huy chương/mục tiêu. Đã thấy trong [login](observed/390-login-errors.png), [Home](observed/1440-home.png) và [Level](observed/768-levels.png). Đây là phân mảnh hình thức/tên hiển thị, không phải đề nghị đổi sản phẩm.
3. **Diện tích lớn chưa tạo thêm thông tin hay nhịp điệu.** Hero đo được **1112×402.39px** tại 1440px, heading 44px/55px; góc phải chủ yếu là vòng tròn/đường sân. Mobile có 10 placeholder lặp sau hai thì fixture, tạo [trang chọn thì rất dài](observed/390-tenses.png). Không nên chữa bằng thêm widget; cần nén phần phụ và dùng trục căn rõ.
4. **Các hộp lồng nhau làm nội dung dài trông nặng.** TFNG 390px: quy tắc 14px/22.4px chiếm **211.13px**, đoạn đọc có thêm padding 16px trong card padding 16px; lựa chọn bắt đầu ở **y≈893.69px**. [Review](observed/390-review-type-5.png) lại dùng nhiều hộp cho lựa chọn/câu trả lời/đáp án/giải thích. Giữ đầy đủ nội dung và thời điểm hiện; giảm lớp viền, khoảng đệm, không giấu quy tắc để ép vừa màn hình.
5. **Tokens chưa diễn tả đủ vai trò và ngữ cảnh.** Card radius 20px nhưng hero 16px, achievement 24px; màu shell còn hardcode; chưa có focus riêng cho nền tối. Đã đo CTA focus xanh `#1D5BB5` trên hero `#321B22`: **2.44:1** với nền phẳng tại vùng CTA, thấp hơn mục tiêu 3:1 cho indicator. Hover MC hiện cũng dùng nền xanh như selected; selected khác nhờ viền/nhãn nhưng mức tách có thể rõ hơn. [Focus thực tế](observed/1440-home-cta-keyboard-focus.png), [hover](observed/1440-mc-hover.png).

## ĐỀ XUẤT — so sánh ba hướng

| Hướng | Ý tưởng thị giác | Phù hợp 10–15 tuổi và bài học | Ưu điểm / rủi ro |
|---|---|---|---|
| **Academy Matchbook** | Bìa sổ thi đấu, gáy đỏ, số áo, đường kẻ biên tập, trang giấy ấm | Rõ cho học sinh nhỏ; không dùng nét vẽ trẻ con với học sinh lớn | Dùng tài nguyên sẵn có, học lâu ít mỏi; phải giữ tương phản số/tiêu đề để tránh giống biểu mẫu |
| Stadium Broadcast | Header như đồ họa truyền hình bóng đá, nhịp ngang, khối số đậm | Hợp cảm xúc Boss/kết quả; dễ làm bài đọc mang cảm giác gấp gáp | Có lực thị giác; nguy cơ giống bảng tỷ số/live, tốn chiều cao mobile |
| Tactical Lab | Kẻ sân, đường chiến thuật, điểm nối, nét bút huấn luyện viên | Gắn luyện tập và chiến lược; bài Matching dễ bị hiểu thành sơ đồ mới | Dễ nhận bóng đá; nguy cơ trang trí trùng ý nghĩa với ghép đáp án và tiến độ |

**Chọn Academy Matchbook.** Sự khác nhau giữa “bìa chương” và “trang luyện” cho phép Home giàu biểu cảm nhưng bài tập yên tĩnh. Số Level thật trở thành điểm nhận diện; không cần giả lập trận đấu hay phát minh số liệu. Nhận định phù hợp độ tuổi là **đánh giá thiết kế**, chưa được kiểm chứng bằng nghiên cứu học sinh.

Năm chi tiết nhận diện lặp lại:

1. **Gáy đỏ 6px trên bìa**, 3px ở nhãn mục; chỉ một gáy chính trong một vùng nhìn. Không đặt trên mọi đáp án hoặc trạng thái lỗi.
2. **Số áo từ dữ liệu thật**: `level.order`, thứ tự thì hoặc câu hiện tại. Số lớn ở chọn bài; số nhỏ ở bài tập. Không tạo số trận, thứ hạng hay badge mới.
3. **Đường kẻ 1px và trục căn trái** như sổ thi đấu; dùng divider thay vì bao mỗi nhóm trong một card.
4. **Crest hiện có, hình phẳng**: giữ silhouette/màu, bỏ shadow mạnh ở lockup. Boss giữ SVG hiện tại, chỉ biểu cảm ở intro/kết quả.
5. **Bảng kết quả có nhịp số rõ**: điểm lớn, số đúng ngay dưới, sao/Coin nhỏ hơn; vàng chỉ ở thành tích thật.

| Do | Don't |
|---|---|
| Một trọng tâm trên mỗi màn; typography và khoảng cách thể hiện ưu tiên | Tất cả card/CTA cùng cường độ hoặc thêm dashboard widget để lấp chỗ trống |
| Home/chọn bài biểu cảm; bài tập chỉ giữ dấu hiệu nhỏ | Đặt họa tiết sân, mascot, glare sau đoạn văn/đáp án |
| SVG hiện có, icon nét đồng nhất 20–24px | Trộn emoji màu, icon nét và sticker cho cùng một vai trò |
| Hiển thị số liệu và lời giải theo state hiện có | Vẽ %/thời gian/streak/thu nhập dự đoán hoặc gợi ý đúng trước khi được phép |
| Nội dung dài tự tăng chiều cao | Clamp câu hỏi, giấu quy tắc, cố đưa tất cả CTA lên một màn bằng giảm font |

**Giới hạn/thiếu dữ liệu:** chưa quan sát dữ liệu và account thật; Google Fonts/GSI bị chặn trong fixture; chưa đo thiết bị thật, keyboard ảo, screen reader, mức thoải mái qua buổi học dài. `font-family` khai báo Inter nhưng CDP xác nhận ảnh lần này render **Segoe UI / Segoe UI Black**, emoji bằng Segoe UI Emoji. Cần kiểm tra lại khi Inter tải được. Chưa có quyết định tên thương hiệu canonical; đề xuất lockup “Vibe English Lab / Football Academy”, giữ các tên cũ như nội dung hiện hữu tới khi chốt naming, không đưa đổi tên vào code pack.

**Ngoài phạm vi nghiệp vụ:** Level 2 hiện lưu khi blur/Enter; tiến độ Play tăng ngay trong `saving`; Google sign-in chưa có fallback đầy đủ khi script tải lỗi. Giữ nguyên cả ba; không đưa sửa hành vi vào Implementation Pack. Các trang Shop/War/Profile vẫn sắp ra mắt.

# B. Color system

**HIỆN TẠI:** palette chủ đạo đã tốt; vấn đề chính là vai trò chưa đủ tách, không phải thiếu màu. Nguồn: `frontend/src/index.css`, `tailwind.config.js`, `TopBar.jsx`, `boss.css` và computed styles.

**ĐỀ XUẤT:** giữ crimson, nền ấm và màu phản hồi; thống nhất shell, thêm màu text phụ, control border, warning/info và focus nền tối. Tên dưới đây là suffix của `--dna-*`; CSS lưu RGB channels để Tailwind 3 hỗ trợ `/alpha`.

| Token | Giá trị | Vai trò / nơi dùng |
|---|---|---|
| `canvas` | `#F5F2EC` | Nền toàn ứng dụng |
| `shell` | `#21171B` | Sidebar/topbar/bìa chương, màu đặc để ổn định tương phản |
| `shell-raised` | `#352129` | Active nav, HUD/Boss checkpoint |
| `surface` | `#FFFDF8` | Thẻ chọn bài, form |
| `elevated` | `#FFFFFF` | Modal/drawer surface sáng khi cần tách lớp |
| `reading` | `#FFFDF8` | Vùng câu hỏi/đoạn đọc; token riêng dù cùng giá trị surface |
| `subtle` | `#EEEAE2` | Placeholder, nhóm thông tin phụ |
| `ink` | `#282524` | Nội dung chính, đáp án mặc định |
| `secondary` | `#514942` | Mô tả/hướng dẫn phụ có ý nghĩa |
| `muted` | `#625B55` | Metadata, placeholder input; không dùng opacity để làm mờ |
| `inverse` | `#F4E9CE` | Nội dung trên shell |
| `inverse-muted` | `#CFC5BD` | Metadata trên shell |
| `border` / `divider` | `#D6CFC4` / `#E6E0D6` | Khung trang trí / phân nhóm, không là dấu hiệu duy nhất của control |
| `control-border` | `#8A8076` | Viền input, lựa chọn mặc định cần nhận diện rõ |
| `brand` / `brand-hover` / `brand-active` | `#C8102E` / `#9C2337` / `#7D1D2C` | CTA chính, gáy chương; label CTA trắng |
| `accent` | `#F0C040` | Sao/Coin, chi tiết crest, nhấn trên shell |
| `accent-ink` / `accent-soft` | `#6B4B00` / `#FFF2C7` | Chữ thành tích trên nền vàng sáng |
| `selected` / `selected-soft` | `#244E8A` / `#EDF3FC` | Lựa chọn/ghép đang hoạt động; không báo đúng |
| `success` / `success-soft` | `#216147` / `#EDF8F1` | Kết quả đúng/đạt từ feedback hiện có |
| `warning` / `warning-soft` | `#825300` / `#FFF4D8` | Cảnh báo đã có; không tạo cảnh báo mới |
| `error` / `error-soft` | `#A32135` / `#FFF0F0` | Lỗi lưu/validation hoặc đáp án sai đã được phép hiện |
| `info` / `info-soft` | `#28566A` / `#EDF6FA` | Giải thích/trợ giúp đã được phép hiện |
| `disabled` / `disabled-ink` | `#E4DFD7` / `#625B55` | Action chưa khả dụng; không áp lên đáp án đã lưu đang selected |
| `focus` / `focus-inverse` | `#1D5BB5` / `#FFD766` | Ring trên nền sáng / nền shell tối |
| `overlay` + `overlay-alpha` | `#120C0C` + `0.72` | Backdrop modal; card và chữ không giảm opacity |

Phân bổ **định hướng, không phải phép đo diện tích hiện tại**: phần lớn canvas/reading trung tính; shell là khung; đỏ dành cho action/brand; vàng chỉ là điểm nhỏ. Trong bài làm không có gradient. Họa tiết bìa chỉ dùng đường đơn sắc opacity 0.12 ngoài vùng đọc; không cần glow/glass.

Các cặp đã **tính bằng luminance sRGB**, không phải ước lượng: [22 cặp đầy đủ](contrast-proposed.json).

| Cặp chữ / nền | Ratio |
|---|---:|
| ink / reading | 14.97:1 |
| secondary / surface | 8.67:1 |
| muted, gồm placeholder / surface | 6.56:1 |
| inverse / shell | 14.46:1 |
| inverse-muted / shell | 10.29:1 |
| trắng / CTA default, hover, active | 5.88 / 7.75 / 10.08:1 |
| selected / selected-soft | 7.44:1 |
| success / success-soft | 6.73:1 |
| error / error-soft | 6.71:1 |
| warning / warning-soft | 6.02:1 |
| info / info-soft | 7.29:1 |
| disabled-ink / disabled | 5.03:1 |
| accent-ink / accent-soft | 7.14:1 |

Control border trên reading **3.80:1**; focus trên surface **6.42:1**; focus-inverse trên shell **12.60:1**. Mục tiêu chữ thường ≥4.5, chữ lớn ≥3, indicator/boundary thiết yếu ≥3. Không dùng vàng sáng làm chữ nhỏ trên kem. Các cặp này không chứng nhận toàn ứng dụng WCAG: cần đo lại compositing, trạng thái thực, SVG và focus sau triển khai.

# C. Typography và ngôn ngữ hình thức

**HIỆN TẠI đo được:** body 16px/25.6px; hero 44px/55px tại 1440, 28px/35px ở 768 và 390; weight 900, tracking −0.04em. Prompt 18–22px/1.5; passage 18px/29.7px; quy tắc 14px/22.4px; button 16px/22.4px. Heading/body cùng stack `Inter, system-ui, sans-serif`; font render thực như mục A.

**ĐỀ XUẤT: dùng tiếp Inter, không thêm font/dependency.** Cá tính đến từ sự đối lập số áo đậm và văn bản đọc bình thường. Không dùng condensed, italic hoặc all-caps cho tiếng Việt dài. Khi không tải được Inter, system-ui phải giữ layout dùng được.

| Vai trò | Desktop ≥1280 | Tablet 768 | Mobile 390 | Weight / tracking |
|---|---|---|---|---|
| Tiêu đề bìa Home | 44 / 50.6px | 32 / 36.8px | 28 / 32.2px | 900 / −0.025em |
| Tiêu đề trang | 32 / 40px | 28 / 35px | 26 / 32.5px | 800 / −0.02em |
| Tiêu đề phần | 24 / 31.2px | 24 / 31.2px | 22 / 28.6px | 800 / −0.015em |
| Tên bài / prompt | 22 / 33px | 20 / 30px | 20 / 30px | 700 / 0 |
| Đoạn đọc, câu học thuật | 18 / 29.7px | như desktop | như desktop | 400–500 / 0 |
| Đáp án, input | 16 / 25.6px | như desktop | như desktop | 500–600 / 0 |
| Quy tắc, label, status | 14 / 22.4px | như desktop | như desktop | 400–600 / 0 |
| Nút chính | 16 / 22.4px | như desktop | như desktop | 700 / 0 |
| Metadata không phải nội dung bài | 12–14 / 18–22px | như desktop | tối thiểu 12px | 500 / 0–0.02em |
| Số Level trên màn chọn bài | 64 / 70.4px | 48 / 52.8px | 40 / 44px | 900 / −0.04em |
| Điểm kết quả | 48 / 57.6px | 48 / 57.6px | 40 / 48px | 900 / −0.03em |

Các kích thước là **spec**, không phải kết quả của prototype đã gắn vào app. Heading hero dùng breakpoint để tablet đạt 32px, không chỉ clamp theo viewport vốn cho ra 28px tại 768. Số dùng `font-variant-numeric: tabular-nums`; luôn có nhãn “Level”, “điểm”, “câu đúng” bên cạnh, không dùng số lớn như badge trạng thái mới.

Đoạn đọc căn trái, tối đa 68ch, không justify. Title cho phép nhiều dòng; không line-clamp học thuật/tên Level. Email/tên dài dùng `overflow-wrap:anywhere` tại vùng cần wrap, tránh `word-break:break-all` cho toàn bài. Tên nav có thể tiếp tục truncate như hiện tại; không dùng tên làm tiêu đề 44px. Không khen sai thành đúng; giữ các câu “Chưa đạt”, “Chưa chính xác”, “Lựa chọn vẫn được giữ” theo state.

# D. Bố cục, spacing và responsive

**HIỆN TẠI:** sidebar 256px ở ≥1280; topbar min-height 68px; content padding 36/24/16px ở 1440/768/390; Play max-width 768px. Những breakpoint này gắn với drawer; giữ nguyên hành vi và điểm chuyển drawer.

**ĐỀ XUẤT:** spacing 4/8/12/16/24/32/48px. 4px cho chi tiết icon; 8–12 trong control; 16 giữa nội dung liên quan; 24 giữa nhóm; 32 giữa phần; 48 chỉ ở cover desktop. Không buộc tất cả thành bội số 8 khi icon cần 4px.

| Quy tắc | 1440 | 768 | 390 |
|---|---|---|---|
| Shell | Sidebar 256px + topbar 68px | Drawer hiện tại + topbar | Drawer hiện tại + topbar |
| Lề nội dung | 32px | 24px | 16px |
| Nội dung khám phá | max 1200px, co theo vùng còn lại | 100% | 100% |
| Khung bài tập | max 800px | 100% | 100%; không có cuộn ngang |
| Grid thì/Level | 3 cột | 2 cột | 1 cột; Boss theo vị trí node hiện có |
| Gap grid | 24px | 16px | 12px |
| Padding tờ bài | 24px | 24px | 16px |
| Matching | 2 cột minmax(0,1fr), gap16 | như desktop | 2 cột gap8; text wrap, không đổi thứ tự |
| MC | 2 cột từ 640px | 2 cột | 1 cột |
| TFNG | 3 lựa chọn cùng hàng | như desktop | giữ 3 cột, nhãn 14px wrap, không cuộn ngang |

Giữ breakpoint Tailwind v3 hiện có: sm640/md768/lg1024/xl1280; không thêm JS media-query remount bài. Grid auto-placement đi theo DOM, không `order`, `grid-auto-flow:dense` hay kéo Boss lên trước để cân hình.

**Ba hình dạng đủ dùng:** panel 16px; tờ bài 12px; control10px; pill chỉ cho trạng thái ngắn/avatar. Border panel1px; option2px **ở cả default và selected** để chọn không làm đổi kích thước. Shadow chỉ dùng elevated/modal; tờ bài và danh sách không cần đổ bóng. Các nút tối thiểu48px; link/icon44px; cỡ rộng tăng theo nội dung, không fixed-height làm cắt chữ.

**Home:** giữ thứ tự greeting → hero → thành tích → leaderboard → sắp ra mắt. Hero có gáy đỏ, heading hai dòng, một CTA hiện có; bỏ lặp các nhãn trang trí “Sân học tập/Sẵn sàng vào sân” nếu cần, không bỏ dữ liệu thành tích. Bỏ fixed min-height để nội dung quyết định chiều cao. Vòng sân nằm góc trống desktop; mobile không cần vòng lớn. Thành tích trình bày như dải thống kê có divider, không thêm biểu đồ. **ƯỚC LƯỢNG** hero khoảng 280–330px desktop, 260–320px mobile với nội dung ngắn; tên dài/loading/font thực có thể tăng chiều cao, không cắt để đạt số này.

**Chọn thì:** thẻ có nội dung giống bìa chương với số thứ tự và tên rõ. Các placeholder vẫn đủ số lượng/thứ tự trong DOM, nhưng chuyển từ card sâu thành hàng nhẹ: padding12, không shadow, icon16, metadata gọn; tên “Sắp ra mắt” và mô tả vẫn hiện. Không gộp vào accordion, không tạo CTA giả hoặc thay điều kiện khóa.

**Chọn Level:** số Level làm điểm neo; tên bài giữ vị trí đọc rõ. Card hoàn thành dùng nút outline, sao thật; card mở chưa có sao có CTA đỏ; mọi CTA vẫn giữ handler. Không suy ra “bài tiếp theo được đề xuất” bằng logic mới. History giữ `details/summary` và thứ tự Tab. Boss vẫn span hàng như hiện tại, ở nguyên node.

**Bài tập:** progress hiện có → prompt/hướng dẫn → nội dung → tương tác → hành động/phản hồi theo thứ tự DOM hiện tại. Giữ quy tắc trước đoạn đọc nếu component hiện đang như vậy. Đoạn đọc trong card không cần một card nữa: bỏ border/padding lồng, giữ 18px/1.65. Không sticky CTA/token bank vì có thể che nội dung, thay focus/scroll; đây không phải nhiệm vụ thêm tương tác.

# E. Component và màn hình

Mọi mục dưới là **ĐỀ XUẤT trình bày**, chỉ lấy dữ liệu/state hiện hữu. Không tạo primitive mới để thay component câu hỏi đang giữ draft; ưu tiên đổi class tại node cũ.

| Component/màn hình | Quy tắc trình bày | Điều phải giữ |
|---|---|---|
| Sidebar/TopBar | Màu shell đặc; crest phẳng; active dùng nền shell-raised + vạch đỏ3px; icon20px một bộ nét | Route, label nghiệp vụ, menu/drawer keyboard/focus và breakpoint1280 |
| Button | 48px, radius10; đỏ chính, outline phụ, text cho thao tác ít ưu tiên; hover đổi màu, không phóng to | `type`, handler, disabled/submitting, thứ tự Tab |
| Input/auth | Label14 rõ, input16/48, control border; lỗi icon/chữ ngay dưới; form448px max; crest và gáy tạo nhận diện | Auth/session, autocomplete, password toggle, field/server errors, Google callback |
| Loading/empty/error | Dải phẳng với nhãn có sẵn; tối thiểu48px cho status có slot; retry giữ vị trí | Không báo “Đã lưu” khi pending, không tạo retry khi chưa có |
| Home | Một bìa + dải thành tích + danh sách xếp hạng; giảm card lồng | “Vào học” vẫn `/tenses`; giữ công thức/dữ liệu tiến độ |
| Thì/Level | Folio thật, tên bài, mô tả, sao/trạng thái, CTA; màu muted cho locked/coming soon | Thứ tự node, khóa, handler, history |
| Multiple Choice | Chữ16/1.6; label A/B nhỏ; default nền giấy, hover chỉ viền, selected xanh + nhãn; giữ slot nhãn tránh nhảy | Chọn lưu ngay theo handler hiện tại; không thêm nút Chốt; không show correct sớm |
| Fill Blank | Câu18px; input rộng theo khung max384px; không thêm icon/nút cạnh input; hint cùng vị trí | **Blur/Enter hiện tại**, cùng node/ref/value; không thêm autoFocus/remount, không mô tả “gõ là đã lưu” |
| Matching | Hai nhóm rõ; câu active xanh, trạng thái cặp bằng nhãn hiện có; typography đáp án500–600; khoảng cách8 mobile | Ghép/bỏ ghép/xóa/reset/chốt, khóa, draft; không kéo-thả hoặc vẽ đường nối có tương tác |
| Cloze | Dòng18px, line-height khoảng2.6 do blank44px; bank chip44px, gap8, wrap; số chỗ đã điền giữ | Cả hai thứ tự chọn token/blank; bấm ô để xóa, token trùng, reset, chốt, draft |
| TFNG | Rules14px/1.6 đầy đủ; passage không nested frame; nhận định dùng ink thay xanh khi chưa chọn; option3cột | TRUE/FALSE/NOT GIVEN và nghĩa/chấm điểm giữ nguyên; không collapse quy tắc |
| Boss | Header/HUD như dải bảng trận; nền học sáng; crest nhỏ trong header câu; intro/result dùng mascot hiện có | HP/progress thật, confirm/feedback/next/timer logic; không thêm đếm ngược, mạng chơi |
| ResultModal | Điểm48/40, số đúng16, sao32–40, Coin16–20; giảm khung thống kê lồng và lặp bằng typography | Passed/result thật, coinReasonText đầy đủ, callbacks/thứ tự CTA, focus containment/return |
| Review | Một tờ; “Bạn chọn”, “Đáp án đúng”, “Giải thích” thành nhóm có divider; current question ring xanh và kết quả ✓/× | Academic text, thứ tự/q query, kết quả đúng/sai, điều kiện hiện và navigation |
| Leaderboard | Hàng có divider, rank cột48, tên minmax(0,1fr), số tabular-nums; mobile số xuống dòng | Xếp theo Coin đang có, rank hiện có, nhận diện “Bạn”; không podium/số hạng mới |
| Placeholder | Nền subtle, lock nhỏ và “Sắp ra mắt”; không nút chính mới | Giữ trạng thái chưa triển khai và các route hiện hữu |

**State contract của lớp hiển thị:**

| State có sẵn | Hình thức đề xuất | Không được hiểu thành |
|---|---|---|
| Default | Nền giấy, viền control, chữ ink | Đã chọn |
| Hover | Viền selected; nền vẫn giấy | Đã lưu hay đáp án đúng |
| Focus-visible | Ring3px offset3; đổi ring theo nền | Chọn đáp án bằng focus |
| Selected/draft | Nền xanh nhạt, viền xanh2px; nhãn đang chọn/đã chọn hiện có | Success |
| Saving | Nhãn “Đang lưu…” từ state, giữ lựa chọn | Đã lưu |
| Saved/locked | Giữ hình thức selected, nhãn lưu/khóa theo state | Đúng; không áp disabled xám làm mất lựa chọn |
| Disabled action | Nền disabled, chữ readable; bỏ hover | Điều kiện disable mới |
| Error lưu | Error soft + chữ; lựa chọn vẫn hiển thị, retry hiện có | Xóa draft |
| Correct/incorrect | Xanh lá/đỏ + nhãn/✓/× sau feedback được phép | Tự chấm ở UI |

CSS hover không thắng verdict hoặc selected. Focus ring luôn nằm ngoài, không thay border/layout. Nhãn trạng thái hỗ trợ màu; không đổi `aria-pressed`, `aria-current`, role hoặc live-region bằng các ví dụ trang trí.

# F. Icon, hình ảnh và motion

**HIỆN TẠI:** NavIcon SVG24 viewBox, stroke1.8, render20px; crest/SVG Guardian có sẵn; Level/auth/leaderboard còn emoji. Boss active stage đang ẩn trang trí; reduced motion đã có. Chạy audit với reduced motion bật nên **chưa đánh giá cảm giác animation ở chế độ bình thường**.

**ĐỀ XUẤT:** tái dùng bộ SVG nét tròn, stroke1.8–2, khung20/24px; decorative `aria-hidden`. Thay emoji thuần trang trí bằng SVG tương ứng hoặc bỏ khi text đã đủ; không thay ý nghĩa biểu tượng correct/incorrect. Không thêm package icon, ảnh ngoài hoặc mascot mới. Crest32px ở shell,48px auth; Boss intro/result tối đa160px mobile,240px desktop. Không đặt mascot vào từng câu. Chỉ đường vòng sân mảnh trên cover, không texture nhiễu.

| Tình huống | Motion đề xuất | Giới hạn |
|---|---|---|
| Hover button/card có thể bấm | Color/border120ms ease-out | Không lift/scale/shine; touch không phụ thuộc hover |
| Selected/verdict đã có | Color180ms cubic-bezier(.2,0,0,1) | Không delay phản hồi, không dùng animationend kích hoạt nghiệp vụ |
| Progress/HP | Width180ms từ giá trị hiện có | Không thay giá trị/thời điểm cập nhật; không chờ motion trước next |
| Modal kết quả | Fade opacity120ms khi mở | Nội dung/focus có ngay; không stagger điểm→sao→Coin |
| Drawer | Giữ lifecycle hiện tại; chỉ transition đang có | Không trì hoãn mount/unmount/return focus |
| Khi đọc/làm bài | Không animation nền/mascot | Không confetti, shake đáp án sai, nhấp nháy, âm thanh |

Reduced motion: transition/animation trang trí `none`; progress và phản hồi đổi ngay. Không sửa timer trong BossBattlePage; giảm motion chỉ thuộc CSS, không ảnh hưởng lúc chốt/lưu/hiện giải thích.

# G. Accessibility và tiêu chí nghiệm thu

**HIỆN TẠI có bằng chứng:** nút chính48px, label form, lựa chọn state riêng, modal/drawer keyboard trong fixture, zero overflow ở các ảnh kiểm tra. Focus trên hero tối còn yếu như mục A; đây là lý do cần token focus-inverse. Không tuyên bố đạt toàn bộ WCAG từ màu hoặc vài lần Tab.

**ĐỀ XUẤT kiểm tra khi triển khai:**

1. Tại1440/768/390 và zoom200%, không overflow/cắt học thuật/CTA; nội dung dài được cuộn dọc. Test thêm viewport320 cho reflow; không giả vờ đã chạy.
2. Main actions≥48px, icon/link≥44px; option có thể cao hơn để chứa toàn bộ text. Các blank Cloze không chồng dòng, bank vẫn wrap.
3. Đo tất cả cặp text/placeholder ở default/hover/focus/disabled và nền composited; indicator focus≥3:1 với vùng kế cận. Giữ outline ở edge/overflow; sidebar inverse ring, form light ring.
4. Trạng thái đúng/sai có nhãn/✓/×; selected không dùng tick mang nghĩa correct. Review current question vừa có current state vừa giữ thông tin kết quả, không chỉ màu.
5. Tab qua drawer, input, password toggle, retry, result; không có phần tử trang trí focusable. Modal không được submit lại do Enter; giữ initial focus/trap/return như hiện tại. Không thêm Escape-close vào modal nếu chưa có.
6. Với Fill: type → resize390→768→390 vẫn cùng `input` và activeElement; không request trước blur; Enter/blur đúng một save. Giữ thứ tự focus quanh input, không portal hoặc responsive branch tạo input mới.
7. Matching/Cloze/TFNG: nháp, thay/xóa/reset/chốt, lỗi giữ lựa chọn, reload khôi phục như trước. Khóa vẫn đúng lúc, không auto-next. Boss vẫn parent draft + confirm như code, không áp cơ chế Level thường vào Boss.
8. Kiểm tra cùng response fixture cho điểm/sao/Coin/unlock; diff request trước/sau, không duplicate save/submit. Sau đó chạy integration với database test riêng nếu được cấp; không dùng DB thật để review.
9. Kiểm tra reduced motion, Inter tải được và fallback, Safari/iOS/Android keyboard, screen reader với tên/nhãn dài. Hiện chưa có bằng chứng cho các môi trường này.

| Việc đã chạy trong tác vụ tài liệu | Kết quả / phạm vi |
|---|---|
| `npm.cmd run build` | PASS, source working tree mới nhất |
| Chrome fixture cả hành trình | PASS: năm Level, Boss, retry/draft/review; chuỗi76 request khớp QA cơ sở |
| Responsive fixture | PASS130 ảnh mới, overflow/page-errors rỗng |
| Đo typography/font/hover/focus | PASS thu thập; kết luận font fallback và focus nền tối từ số đo thực |
| Tính palette đề xuất | PASS22 cặp kiểm tra; không phải chứng nhận app |
| Ví dụ code/styleboard | PASS cú pháp JSX/ESM/CSS; Tailwind3.4.19 compile biến RGB và alpha; styleboard1440/768/390 không overflow, button≥48px; [validation](validation.json) |
| Test node/component trước đây | Báo cáo QA ghi25/39 PASS; **không gọi là chạy lại trong tác vụ này** |
| Backend/auth thật, học sinh dùng thử, thiết bị thật | CHƯA KIỂM CHỨNG |

# H. Implementation Pack

Toàn bộ phần này là **ĐỀ XUẤT**, chưa merge vào source. Các file example chỉ minh họa hình thức; không phải app mới hay bộ state thay thế.

| Artifact | Mục đích |
|---|---|
| [tokens.example.css](tokens.example.css) | Palette role-based, spacing, typography, radius, shadow, focus, CSS button/option/input, reduced motion |
| [tailwind.example.js](tailwind.example.js) | `theme.extend` cho đúng Tailwind3.4.19, CSS variables RGB + alpha; không dùng `@theme` của v4 |
| [components.example.jsx](components.example.jsx) | Excerpt đổi class trên Button/Level/input/TFNG hiện có; không thêm state/handler |
| [specimen.html](specimen.html) | Styleboard độc lập để xem tinh thần Matchbook; ghi rõ đề xuất, không phải app hay bằng chứng flow |
| [1440px](proposal-1440.png), [768px](proposal-768.png), [390px](proposal-390.png) | Ảnh styleboard **ĐỀ XUẤT**, không nhầm với screenshot ứng dụng hiện tại |
| [gallery.html](gallery.html) | Ảnh **HIỆN TẠI** mới để đối chiếu; khác rõ styleboard |
| [observed/measurements.json](observed/measurements.json) | Computed style, bounds, platform fonts, route, viewport, state |
| [contrast-proposed.json](contrast-proposed.json) | Phép tính màu đề xuất và focus hiện tại |
| [audit.cjs](audit.cjs) / [assemble.cjs](assemble.cjs) | Tái lập audit bằng fixture có sẵn, xuất riêng; không ghi lại QA cũ |

Ví dụ tích hợp Tailwind3:

```js
// Merge các key vào theme.extend hiện có; giữ content/plugins và màu chưa migrate.
colors: {
  'dna-shell': 'rgb(var(--dna-shell) / <alpha-value>)',
  'dna-reading': 'rgb(var(--dna-reading) / <alpha-value>)',
  'dna-selected': 'rgb(var(--dna-selected) / <alpha-value>)',
}
// JSX literal classes: bg-dna-shell/95 text-dna-selected
```

Ví dụ áp dụng an toàn cho input Level2:

```jsx
// CHỈ thay giá trị className trên input ĐANG TỒN TẠI.
className="quiz-fill dna-input w-full font-semibold"
// Giữ nguyên id/ref/value/disabled/onChange/onBlur/onKeyDown/autocomplete.
// Không bọc responsive conditional, đổi key hay thêm nút cạnh input.
```

Ví dụ state option từ thuộc tính đã có:

```css
.dna-scope .dna-option[aria-pressed="true"] {
  border-color: rgb(var(--dna-selected));
  background: rgb(var(--dna-selected-soft));
  color: rgb(var(--dna-selected));
}
.dna-scope .dna-option[data-answer-result="correct"] {
  border-color: rgb(var(--dna-success));
  background: rgb(var(--dna-success-soft));
  color: rgb(var(--dna-success));
}
/* Thuộc tính verdict chỉ đến từ feedback đã được phép hiển thị. */
```

**Cách triển khai nhất quán:** đặt scope trên root DOM đang tồn tại, không thêm wrapper quanh question/input. Khi migrate một primitive, sửa định nghĩa/class của nó tại chỗ và bỏ các declaration cũ tương ứng; không paste file example cuối index.css để tạo lớp override. Giữ component `Button`, `Card`, các renderer, keys và condition branches; không tạo bản desktop/mobile riêng. Deep-merge từng key `colors/fontFamily/fontSize` của theme, không spread shallow làm mất tokens cũ. Màu brand cũ chỉ xóa sau khi hết tham chiếu.

**Thứ tự triển khai và file đích — chưa thực hiện:**

1. Tokens/primitives: `frontend/src/index.css`, `frontend/tailwind.config.js`, `components/ui/{Button,Card,Input}.jsx`. Chốt22 cặp màu, trạng thái/control border/focus, bỏ duplicate overrides.
2. Nhận diện khám phá: `components/layout/{SidebarNav,TopBar}.jsx`, `home/{StudyModeCard,LearningProgress,LeaderboardWidget}.jsx`, `pages/{Home,TenseSelect,LevelSelect}Page.jsx`; chỉ đổi trình bày, giữ routes và dữ liệu hiện có. Chuyển Level number sang folio, placeholder sang hàng nhẹ, history nguyên vẹn.
3. Tờ luyện tập: `pages/PlayLevelPage.jsx`, `components/quiz/type/*.jsx`, `components/boss/{BattleQuestion,boss.css}`. Ưu tiên TFNG/Matching/Cloze mobile; nội dung học thuật, draft/confirm và lời giải giữ nguyên. Không chỉnh hooks/services/BossBattlePage.
4. Hoàn thiện: `ui/ResultModal.jsx`, `quiz/AnswerReviewQuestion.jsx`, `pages/LevelAttemptReviewPage.jsx`, `boss/{BossIntro,BossResult}.jsx`, auth/leaderboard/placeholder pages. Giữ lifecycle modal và callbacks.
5. Rebuild/test hiện có; chạy fixture so sánh requests/DOM identity; ảnh ba viewport và tất cả state; diff cuối không có backend/schema/curriculum/package-lock. Chỉ nghiệm thu trình bày khi các hàng mục G được kiểm tra tương ứng.

**ƯỚC LƯỢNG công sức:** khoảng3–5 ngày frontend gồm polish và hồi quy trên fixture; cộng1–2 ngày QA thiết bị/font/accessibility nếu có thiết bị/tài khoản test. Đây là ước lượng chưa xác minh theo năng lực đội/ngày làm, không phải cam kết. User test với học sinh và integration DB test là đầu việc riêng. Bản tài liệu này không tuyên bố ứng dụng hay thiết kế đã sẵn sàng deploy.
