# Present Simple Level 5 — bàn giao vòng chỉnh sửa nội dung

Ngày 2026-10-17, Asia/Bangkok. **Level 5 editorial revision ready for review — chưa publish.** Nội dung mới chưa được người dùng duyệt; cơ cấu 4 EASY / 12 MEDIUM / 24 HARD vẫn là đề xuất chờ duyệt về chất lượng.

Đã sửa **25 mã**: E04, M10 và 23 câu HARD, trong đó **21 đoạn HARD viết lại**. H14 chỉ đổi tiêu đề; H23 chỉ sửa nhận định đúng câu được yêu cầu. H05 và 14 câu EASY/MEDIUM còn lại giữ nguyên toàn bộ trường câu hỏi. **Không đổi đáp án nào**, vẫn 14 TRUE / 13 FALSE / 13 NOT GIVEN; không thay key để cân bằng mẫu.

## Tài liệu để duyệt

- [Bản review hoàn chỉnh đủ 40 câu](../curriculum/present-simple-level5-review.md): đoạn, nhận định, đáp án, giải thích tiếng Việt, trích dẫn và ghi chú biên tập.
- [25 bảng trước/sau và đánh giá đủ 24 HARD](../curriculum/present-simple-level5-editorial-changes.md): đủ nội dung hai bản, trường thực sự đổi, lý do, tự giải từ bản mới, độ khó và điểm chưa chắc.
- [JSON canonical](../curriculum/present-simple-level5-draft.json), [coverage](../curriculum/present-simple-level5-coverage.md), [thiết kế cập nhật provenance](../curriculum/present-simple-level5-design.md).
- [Bản trước sửa và manifest SHA-256](../curriculum/archive/level5-before-editorial-20261017/manifest.json): giữ nguyên byte để đối chiếu.

## Nguồn nội dung và phạm vi đồng bộ

| Nguồn | Vai trò và xử lý |
|---|---|
| `docs/curriculum/present-simple-level5-draft.json` | Nguồn chính mà `loadLevel5Draft()` và QA fixture đọc. Sửa nội dung tại đây, không có bản ngân hàng mới trong seed. |
| `present-simple-level5-review.md` | Bản đọc để duyệt, đồng bộ trực tiếp từ JSON; kiểm tra riêng cả 40 câu sau khi tạo. |
| `present-simple-level5-coverage.md` | Thống kê, metadata kỹ năng và SHA hiện hành; đã đồng bộ. |
| `present-simple-level5-design.md` | Giữ nguyên luật chơi/nguồn thiết kế; cập nhật diễn biến review và trạng thái nội dung. |
| `present-simple-level5-implementation-report.md` | Báo cáo lịch sử; chỉ thêm ghi chú nổi bật xác định test/hash thuộc bản cũ. Không đổi PASS cũ thành chứng nhận cho văn bản mới. |
| `src/curriculum/presentSimpleLevel5Draft.ts` | Validator đọc JSON, không phải bản sao câu hỏi. Tái sử dụng nguyên trạng để kiểm tra offline. |
| `prisma/seed.ts`, database game/test, snapshot attempt cũ | Không phải nguồn cần đồng bộ trong vòng biên tập này. Không sửa/nạp lại; nội dung snapshot cũ giữ đúng phiên bản đã chơi. |

Review độc lập được cung cấp trong yêu cầu của người dùng: đã đối chiếu 40 câu bản cũ, chưa phát hiện key sai, yêu cầu sửa căn cứ và tăng chất lượng nhóm HARD. Không tìm thấy file independent review riêng; không tự tạo một chứng nhận review độc lập. Bản mới chỉ có **tự rà biên tập của phiên này**.

SHA-256 trước: `2cdd4ba0c711deec847d97427c44d2b00ed05dd83678e567578ec38c88947011`.

SHA-256 sau: `54c39bcf705538e5df00dcf37807c1d032a973a14099fe9ff8aef6d80368c14b`.

Bản lưu trước sửa ở **`C:\Users\AD\Documents\vibe-coding-lab\docs\curriculum\archive\level5-before-editorial-20261017\`**: JSON, review, coverage, design và implementation report, kèm manifest. Đã kiểm tra lại cả năm hash sau chỉnh sửa. Đây là bản lưu nội dung, không phải backup database; vòng này không cần khôi phục hoặc truy cập database.

Các helper trong `.local-backups` chỉ là công cụ tạo tài liệu, không phải nguồn chính: `render-level5-editorial.py` đọc archive + quyết định biên tập để tạo JSON/review/coverage/bảng đối chiếu; `validate-level5-editorial.cjs` kiểm tra offline. Helper khởi tạo cũ `author-level5.cjs` chứa nội dung trước sửa, **đã lỗi thời đối với bản hiện hành**, không được chạy để đồng bộ. `scripts/qa/level5-content-checks.cjs` hiện ghi vào thư mục evidence implementation cũ và tạo coverage bằng mẫu cũ; vòng này không chạy nó hoặc `level5-final-checks.cjs`, tránh ghi đè bằng chứng lịch sử. Không sửa các script ứng dụng/QA trong vòng chỉ sửa nội dung này.

## Xử lý review và đánh giá nội dung

E04 trích đủ giờ mở phòng và giờ lớp bắt đầu. M10 trích đủ việc Minh thường ăn ở vườn và vườn yên tĩnh. H07 trích cả xem tranh trước/đọc trang đầu sau; H16 trích phương tiện đi/về; H19 trích không quát vì lỗi và hướng dẫn bình tĩnh. H14 dùng đúng tiêu đề **Where the children do their homework**. H23 dùng đúng nhận định **Mia goes shopping with her father every Saturday of the month.**, vẫn FALSE.

H13 được viết lại. Trong bản cũ, `He does not take payments.` mới là căn cứ trực tiếp cho TRUE; việc người cô nhận tiền tự nó không loại trừ người anh/em trai. Bản mới cho biết chỉ người làm ở quầy nhận tiền, và chỉ cô/chú làm ở quầy. Hai giới hạn kết hợp loại người anh/em trai ra khỏi nhóm nhận tiền; giải thích và trích dẫn mới theo đúng hai dữ kiện đó.

Các câu ưu tiên H01/H02/H03/H04/H08/H09/H10/H13/H17/H20/H22 đều được viết lại. Nội dung mới dùng phạm vi nhóm, lịch/ngoại lệ, ánh xạ người–việc–địa điểm, trình tự và kết quả thành phần. Các câu NOT GIVEN được viết lại để có dữ kiện liên quan nhưng thiếu đúng phần quyết định kết luận; ghi chú tự giải nêu hai khả năng cùng phù hợp bài thay vì coi chi tiết lạ bị bỏ trống là HARD.

Đã tự giải từng câu thay đổi từ đoạn và nhận định, ghi kết luận/căn cứ rồi đối chiếu key trước sửa. TRUE có dữ kiện xác nhận, FALSE có mâu thuẫn hoặc phản chứng, NOT GIVEN chưa xác định được cả đúng lẫn sai. Đã đọc lại ngữ pháp Present Simple, đại từ, tần suất, phạm vi phủ định, sự tự nhiên và lời giải tiếng Việt. Quá trình này **không phải kiểm chứng ngữ nghĩa tự động hoặc một review độc lập mới**. Chi tiết theo mã nằm trong bảng trước/sau; bản ghi máy đọc được ở [editorial-decisions.json](../../test-results/level5-editorial-revision/20261017/editorial-decisions.json).

Độ khó còn chưa chắc: H05/H14/H23 có ngoại lệ khá trực tiếp; H07/H09/H12/H18/H19 sát MEDIUM/HARD. E04 sát EASY/MEDIUM; H03/H06/H11 cần xem phần tính giờ/số lượng có ảnh hưởng quá nhiều không. Trong nhóm giữ nguyên, M02/M05/M11 và M06 có thể gần EASY theo tiêu chí mới. Các điểm này được ghi rõ để người dùng duyệt, **không tự đổi tier/quota và không coi đủ 24 nhãn HARD là đủ chất lượng**. Chưa có dữ liệu hiệu chuẩn với học sinh.

## Validation và giới hạn evidence

Kết quả chi tiết: [validation.json](../../test-results/level5-editorial-revision/20261017/validation.json), [revision-summary.json](../../test-results/level5-editorial-revision/20261017/revision-summary.json), [changed-fields.json](../../test-results/level5-editorial-revision/20261017/changed-fields.json).

| Hạng mục | Kết quả | Evidence / giới hạn |
|---|---|---|
| Validator strict hiện có | **PASS** | Gọi `loadLevel5Draft()` offline; không import Prisma/config DB. |
| Mã, phân bổ, enum, passage | **PASS** | 40 mã và đoạn riêng biệt; 4/12/24; 40 enum hợp lệ; không đổi key. |
| Cờ chưa duyệt | **PASS** | `published=false`, `reviewedAt=null`, `independentApproval=false`, `DRAFT_AWAITING_USER_APPROVAL`; cơ cấu `PROPOSED_NOT_APPROVED`. |
| Review ↔ JSON | **PASS** | Đối chiếu cả 40 mục: mã/tier/title, chỉ dẫn, đoạn, nhận định, key, giải thích, trích dẫn. |
| Coverage và bảng trước/sau | **PASS** | 40 dòng metadata; 25 bảng × 7 trường khớp archive/current, không chỉ dựa vào việc cùng một helper tạo ra file. |
| Các yêu cầu E04/M10/H07/H13/H14/H16/H19/H23 | **PASS** | Trích dẫn chứa đúng dữ kiện yêu cầu; H14/H23 khớp wording; giải thích được tự rà riêng. |
| Rà ngữ nghĩa và đủ 24 HARD | **ĐÃ TỰ RÀ** | 25 câu thay đổi có kết luận và lý do; 24 HARD có đánh giá. Không gắn PASS máy cho chất lượng ngôn ngữ/độ khó. |
| Quota 1/3/6 và shuffle độc lập với mẫu key | **PASS** | Phân tích lại 5 bài completed cũ + hash sampler không đổi; chi tiết bên dưới. Không chơi thêm lượt nào. |
| Bảo toàn archive | **PASS** | Năm file lưu nguyên byte khớp manifest. |
| Bảo toàn code/schema/seed/evidence cũ | **PASS** | [833 file được đối chiếu hash](../../test-results/level5-editorial-revision/20261017/protected-files-check.json), 0 thay đổi; không có file ứng dụng/tooling mới. |
| Whitespace của diff tracked | **PASS** | `git diff --check`, exit 0; cảnh báo LF/CRLF ở thay đổi có sẵn, không phải lỗi vòng nội dung. |
| Regression đầy đủ / gameplay văn bản mới | **NOT TESTED trong vòng này** | Chỉ sửa nội dung; theo yêu cầu không chạy lại toàn bộ regression. PASS gameplay cũ gắn với hash cũ. |
| Review độc lập mới / hiệu chuẩn học sinh | **NOT TESTED** | Chờ người dùng duyệt bản mới; không suy ra từ structural validation. |
| Database / publication | **KHÔNG THỰC HIỆN** | Không mở kết nối DB, không nạp cả vào clone. Không query lại để tuyên bố có snapshot DB mới. |

**11 nhóm kiểm tra offline PASS; không có FAIL/BLOCKED kỹ thuật còn lại trong phạm vi vòng biên tập.** Chất lượng phân tầng độ khó vẫn chờ duyệt; publication chưa thực hiện theo phạm vi người dùng, không phải thao tác đang xin quyền chạy.

Lệnh kiểm tra đã chạy tại root workspace: `node .local-backups/validate-level5-editorial.cjs` và `git diff --check`. Không chạy migration, seed, publisher, backend/frontend server, bộ Jest toàn phần hoặc browser trong vòng này. Validator chỉ đọc nội dung, code và artifact sẵn có, ghi kết quả vào thư mục editorial mới.

## Xác nhận sampling từ evidence hiện có

`sampleLevelQuestions` chọn ngẫu nhiên theo từng tier, xử lý hai lượt gần nhất, sau đó gọi `shuffle(selected)` để xáo lại toàn bộ 10 câu. Hàm shuffle dùng Fisher–Yates; sampler không đọc `correctAnswer`, không có quy tắc gắn vị trí vào TRUE/FALSE/NOT GIVEN. [Source hiện hành](../../fullstack-todo-app-jwt-authentication/src/services/levelAttemptService.ts:26) có SHA `fafc7d321030b46096501b3667980315660cf7a0d099c64022f6dd04dedc9cbe`, khớp [manifest của phiên kiểm thử trước](../../test-results/level5-implementation/20261017/source-final.json).

Đã đọc năm completed response Level 5 sẵn có, ánh xạ passage+statement về **JSON cũ trong archive**, so từng review key và receipt quota/question IDs. Cả năm có 10 ID riêng, vị trí 1–10 và đúng 1/3/6. Ví dụ:

| Attempt cũ | Thứ tự mã quan sát | Thứ tự key quan sát |
|---|---|---|
| `cmvc21x0h004fwxp8haa13ctl` | H05 M11 H15 M01 H14 H04 M03 H17 E03 H07 | F F NG T F T NG F NG T |
| `cmvc22cgy0058wxp8fcrt7wfn` | M12 H22 M08 E02 H23 H08 H16 M04 H03 H24 | NG T F F F F T T NG NG |

T = TRUE, F = FALSE, NG = NOT_GIVEN. Cả năm thứ tự không theo thứ tự nguồn hoặc chu kỳ T→F→NG ở bất kỳ pha bắt đầu nào. [Sampling evidence đầy đủ](../../test-results/level5-editorial-revision/20261017/sampling-evidence.json) chứa thứ tự, mapping, hash artifact và đường dẫn gốc của cả năm bài. Đây là evidence quan sát và source review, **không phải kiểm định thống kê tính ngẫu nhiên**.

Nội dung mới giữ nguyên mã, tier và key; pool 4/12/24 vẫn đáp ứng 1/3/6. Ngay cả hai lượt trước không trùng nhau, pool còn tối thiểu 2 EASY / 6 MEDIUM / 12 HARD, đủ chọn lượt tiếp theo. Không cần bổ sung sampling run hoặc nạp fixture mới để kiểm tra thay đổi thuần nội dung này. Không coi việc đọc lại artifact là đã chơi bản mới.

## Danh sách file của vòng này

Năm file hiện có được cập nhật (có thể vốn là untracked từ phiên triển khai):

1. `docs/curriculum/present-simple-level5-draft.json`
2. `docs/curriculum/present-simple-level5-review.md`
3. `docs/curriculum/present-simple-level5-coverage.md`
4. `docs/curriculum/present-simple-level5-design.md`
5. `docs/qa/present-simple-level5-implementation-report.md` — chỉ thêm ghi chú provenance.

Tài liệu mới:

1. `docs/curriculum/present-simple-level5-editorial-changes.md`
2. `docs/qa/present-simple-level5-editorial-revision-report.md`
3. `docs/curriculum/archive/level5-before-editorial-20261017/` — năm bản sao nguyên gốc, `manifest.json`, `README.md`.

Evidence mới nằm ở `test-results/level5-editorial-revision/20261017/`: quyết định biên tập, summary, changed-fields, validation, sampling evidence, manifest bảo toàn trước/sau và trạng thái Git trước sửa. Helper cục bộ mới: `.local-backups/render-level5-editorial.py`, `.local-backups/validate-level5-editorial.cjs`; không thay script sản phẩm. [Danh mục file bàn giao và hash](../../test-results/level5-editorial-revision/20261017/handoff-files.json).

Không sửa engine/component, luật chấm, **+40 Coin lần perfect đầu**, điều kiện mở Level 5/Boss, dữ liệu Level 1–4/Boss, lịch sử, tiến độ hoặc Coin. Không thao tác bất kỳ database nào; không migration, seed tổng, commit, push hoặc deploy. Không tự ghi bản mới là đã được duyệt.

**Level 5 editorial revision ready for review — chưa publish**
