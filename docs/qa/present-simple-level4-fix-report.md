# Level 4 Cloze — sửa blocker và regression

Ngày: 2026-10-13 (Asia/Bangkok). **GO về các blocker bảo mật/UX đã được giao sửa và kiểm chứng. Level 4 CHƯA PUBLISH trên todo_app.**

Các blocker của hai audit đã được xử lý: đóng hai đường legacy Cloze, chốt đáp án có chủ ý, lưu nháp theo snapshot, ưu tiên đáp án server, hướng dẫn chấm cả đoạn, trạng thái lưu/thử lại và touch target tối thiểu 44px. Không đổi nội dung 40 câu, quota, grading, progression hay reward rules.

Việc publish thật vẫn là một bước riêng cần được cho phép và chạy preflight/dry-run/backup/collision/integrity checks. Báo cáo này không thay thế các gate đó và không xác nhận đã publish. Không có migration, seed, commit, push hoặc deploy.

## 1. Đối chiếu hai audit và việc ghi đè

Hai lần audit đã dùng cùng `docs/qa/present-simple-level4-technical-readiness.md`. Nội dung hiện tại là **Audit B**, đã thay nội dung báo cáo của **Audit A** trong lượt trước. File chưa được commit nên không có bản Markdown A nguyên gốc để khôi phục từ Git; không dựng lại một văn bản rồi gọi đó là bản gốc.

| Nguồn | Evidence còn nguyên | Phạm vi và kết quả |
|---|---|---|
| Audit A | [`test-results/level4-technical-readiness/20261013`](../../test-results/level4-technical-readiness/20261013) | Chrome dùng production React pages với API/auth fixture: 14 PASS, 5 FAIL. HTTP/auth thật với Prisma giả trong bộ nhớ: xác nhận legacy GET; legacy POST chỉ đọc source, chưa thực thi. Không có SQL/live login/Coin transactions. |
| Audit B | [`docs/qa/level4-technical-readiness-artifacts`](level4-technical-readiness-artifacts/) | Chrome với component/page/CSS thật và API fixture: 10 PASS, 3 FAIL trong JSON. Backend fixture thực thi thêm legacy POST trả keys khi normal attempt ACTIVE. Không kiểm chứng race/rollback bằng SQL thật. Các vấn đề touch target, saving feedback và a11y cũng được ghi nhận trong báo cáo. |
| Bản lưu trước khi sửa | [`audit-b-report-before-fixes.md`](../../test-results/level4-fix-regression/20261013/audit-b-report-before-fixes.md) | Sao chép nguyên byte báo cáo B trước implementation; báo cáo audit hiện tại không bị sửa bởi tác vụ này. |
| Regression này | [`test-results/level4-fix-regression/20261013`](../../test-results/level4-fix-regression/20261013) | App React/Vite thật + Express thật + PostgreSQL clone thật, đăng ký/đăng nhập QA qua UI. Không dùng fixture API cho các lượt gameplay. |

[Audit provenance và hash](../../test-results/level4-fix-regression/20261013/audit-provenance.json) giữ rõ nguồn. Khác biệt touch target không được gộp thành một kết quả: A kiểm tra ngưỡng 44px ở mobile; B đo blank desktop/tablet chỉ 40px. Regression hiện tại đo cả ba viewport, đều đạt ≥44px.

## 2. Thay đổi production và nguyên nhân

| File | Thay đổi và mục đích |
|---|---|
| `fullstack-todo-app-jwt-authentication/src/services/levelService.ts` | Thêm guard đóng legacy Cloze: Level 4 hoặc bank có câu CLOZE phải dùng normal attempts. Guard chạy trước xử lý chấm/cập nhật progress. Chặn cả GET raw payload lẫn POST dùng arrays rỗng để lấy source keys. |
| `fullstack-todo-app-jwt-authentication/src/controllers/levelController.ts` | Chuyển lỗi legacy Cloze sang HTTP 410 chỉ có `message` cho GET/POST. Authentication và teaching flag gate vẫn giữ nguyên. |
| `frontend/src/components/quiz/type/ClozeQuestion.jsx` | Ô cuối chỉ làm đáp án sẵn sàng. Thêm “Chốt đáp án”, thông báo đang lưu, “Thử lưu lại”, giữ lựa chọn khi lỗi; clear/replace, guard click nhanh/double-confirm; hướng dẫn cả đoạn; min 44px; aria-pressed, tên blank có token đã chọn, thông báo live. |
| `frontend/src/services/matchingDrafts.js` | Tái sử dụng owner/cleanup/lifecycle của Matching, thêm namespace `vibe.cloze-draft.v1:` và fingerprint riêng gồm type/segments/bank. Giữ namespace cũ của Matching và API tương thích. |
| `frontend/src/pages/PlayLevelPage.jsx` | Truyền Cloze draft interaction sau khi nhận snapshot server; trả trạng thái thành công/thất bại của save cho component. Dùng nguyên save/submit endpoints và final grading boundary. |
| `frontend/src/components/quiz/QuestionRenderer.jsx` | Truyền thêm `clozeInteraction`; không đổi dispatcher/type hoặc contract các level khác. |

File test/config thêm hoặc cập nhật:

- `frontend/src/services/clozeDrafts.test.js` — binding, server priority, namespace, cleanup và storage lỗi.
- `frontend/scripts/test-cloze-interaction.cjs` — 14 kiểm tra React component thật trong Chrome, gồm Boss draft mode.
- `frontend/package.json` — đưa test draft Cloze vào `npm test`.
- `fullstack-todo-app-jwt-authentication/src/tests/level4AttemptIntegration.test.ts` — ba test SQL/HTTP về privacy/legacy, scoring/quota/reward/race và validation/ownership.
- `scripts/qa/level4-fix-environment.cjs` — backup/restore/identity guard, nạp 40 bản sao chỉ vào clone, server QA, test DB riêng, integrity checks.
- `scripts/qa/level4-fix-browser.cjs` — real Chrome UAT có thể chạy lại theo pha.
- `scripts/qa/level4-fix-checks.cjs`, `scripts/qa/level4-fix-report.cjs`, `scripts/qa/sanitize-level4-fix-traces.py` — log/build, provenance/tổng hợp, loại session material khỏi trace.
- Báo cáo này và evidence mới trong `test-results/level4-fix-regression/20261013/`.

Workspace đã có thay đổi Level 3 từ trước. Không reset/revert/ghi đè các thay đổi đó. Các file Matching renderer, auth hook, review, Boss service, Coin service, schema và historical migrations không được sửa thêm trong tác vụ này. Diff Git tổng thể có cả phần công việc trước, không được dùng để nhận hết chúng là thay đổi Level 4.

## 3. Hành vi bảo mật sau sửa

**Quyết định:** bỏ đường legacy cho Cloze, thay vì chỉ lọc GET nhưng để POST tiếp tục đóng vai trò lấy keys. Learner xem bài làm đã hoàn thành qua normal snapshot review. Legacy Cloze trả 410 cả sau completion; không có ngoại lệ trả source keys qua route cũ.

| Bề mặt | Kết quả đã thực thi |
|---|---|
| Legacy GET, teaching flag true/false | **PASS:** HTTP 410, chỉ có message, không có câu unpublished, explanation, hint, metadata hay keys. |
| Legacy POST với answer arrays rỗng, flag true/false | **PASS:** HTTP 410; normal attempt vẫn ACTIVE; không làm thay đổi progress/Coin. SQL test còn chạy trước attempt và sau completion. |
| Production mode + teaching flag true | **PASS — HTTP/SQL integration test:** gate 410 vẫn giữ nguyên. Không phải một deployment production thật. |
| Không có session | **PASS:** legacy/normal endpoints tiếp tục 401. |
| Normal ACTIVE attempt | **PASS:** payload chỉ có `segments`, `bank`; không review/key/explanation/metadata. Các lựa chọn của chính learner đã lưu vẫn được trả về đúng contract. |
| Learner khác | **PASS:** không đọc/lưu/nộp được attempt của người khác; 404. Browser dùng tài khoản QA thứ hai thực sự. |
| Normal COMPLETED attempt | **PASS:** review dùng correct indexes của snapshot cùng bank đã shuffle; không dùng thứ tự nguồn hiện tại. Editing bị 409; submit lại trả kết quả cũ. |

Live backends 4204 và 4205 chạy cùng code/clone, lần lượt bật/tắt teaching flag. [Legacy live evidence](../../test-results/level4-fix-regression/20261013/legacy-interaction.json), [active legacy retest cuối](../../test-results/level4-fix-regression/20261013/legacy-final-smoke.json), [SQL regression log](../../test-results/level4-fix-regression/20261013/backend-tests.log).

Không suy diễn rằng mọi lỗi bảo mật khác của toàn bộ ứng dụng đã được audit/sửa. Thay đổi này xử lý hai đường lấy đáp án Cloze đã được xác nhận.

## 4. UX và draft lifecycle

- **Chọn đủ ô:** trạng thái “Sẵn sàng”; vẫn clear/replace được bất kỳ ô nào. Chưa gửi PUT, chưa chấm điểm.
- **Chốt đáp án:** lưu một answer array hoàn chỉnh vào snapshot. Trong khi chờ có “Đang lưu đáp án...”; khóa tạm và guard ref ngăn double-confirm. Save thành công mới khóa đáp án câu đó.
- **Nộp bài:** vẫn là ranh giới server chấm mười đoạn và xử lý progression/Coin. Không thêm partial credit hay chấm từng blank.
- **Lỗi mạng:** giữ lựa chọn và draft, có nút “Thử lưu lại” trực tiếp. Đã kiểm thử abort trước khi backend nhận và trường hợp backend nhận PUT thành công nhưng response bị mất.
- **Server ưu tiên:** nếu response save bị mất, reload lấy answer server, xóa draft cũ, sang đoạn chưa trả lời trong cùng attempt. Không tạo attempt mới hoặc ghi đè đáp án server bằng draft.
- **Binding:** user ID, attempt ID, snapshot question ID, level ID và fingerprint chính xác của `segments`/`bank`. Index luôn thuộc bank trong snapshot server; không match bằng text để chấm điểm.
- **Cleanup:** hoàn thành câu/attempt, replacement, logout, đổi account và 401 xóa/vô hiệu draft tương ứng. Tạm mất mạng khi khôi phục auth không bị coi là logout: gameplay được ẩn, draft được giữ đến khi session được xác minh lại.
- **Dữ liệu local:** chỉ learner choices và public snapshot binding. Không lưu key, explanation, metadata riêng, JWT, password hoặc cookie. TTL 24 giờ như cơ chế Matching hiện có. Storage bị từ chối thì không crash và hiển thị cảnh báo lưu nháp.
- **Boss:** vẫn dùng `draftMode`, parent-owned draft và confirmation của Boss; không thêm confirmation thứ hai vào Boss. Bộ test component và SQL Boss regression đều pass.

## 5. Môi trường và an toàn database

| Mục | Giá trị / bằng chứng |
|---|---|
| Source đọc-only | `localhost:5432/todo_app`, schema `public`, địa chỉ server xác minh `::1/128` |
| Backup mới | `C:\Users\AD\Documents\vibe-coding-lab\.local-backups\todo_app_before_level4_fixes_20261012213207975.dump` |
| Restore gameplay | `todo_app_coin_test_20261012213207975`; đủ 16 bảng, counts/hashes sau restore trùng source baseline |
| SQL suite database | `todo_app_coin_test_20261012213421882`; schema-only restore riêng cho fixture tests có stable-code publication guards |
| Frontend Chrome | `http://localhost:4283` |
| Backend flag bật / tắt | `http://localhost:4204` / `http://localhost:4205` |
| Chrome | 154.0.8037.98; desktop 1440×900, tablet 768×1024, mobile 390×844; có touch emulation |
| Shared 5173 | Chỉ smoke unauthenticated → login; không đăng nhập/chơi/ghi dữ liệu vào todo_app |

[Preflight/restore](../../test-results/level4-fix-regression/20261013/database-preflight.json) · [Postflight todo_app](../../test-results/level4-fix-regression/20261013/database-postflight.json) · [Tất cả bản ghi gốc trong clone](../../test-results/level4-fix-regression/20261013/clone-original-records-integrity.json) · [40 fixture đúng nguyên nội dung](../../test-results/level4-fix-regression/20261013/isolated-bank-integrity.json).

**PASS:** counts/hash của cả 16 bảng source không đổi, bao gồm users, progress, attempts/snapshots, Coin balances/ledger/claims, Boss, các question bank và 9 bản ghi migration history. Trong clone, mọi bản ghi có primary key tồn tại từ backup cũng không đổi. Chỉ thêm QA users/attempts/rewards và 40 fixture Level 4 mới; các teaching rows cũ được giữ nguyên.

40 bản sao Level 4 được đánh dấu usable **chỉ trong clone có guard**, đúng sự cho phép nạp dữ liệu test. Không gọi general seed hoặc publisher trên todo_app. [Hash cả bốn file curriculum](../../test-results/level4-fix-regression/20261013/curriculum-integrity.json) trùng audit baseline; SHA-256 draft vẫn là `bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7`.

Sau kiểm thử đã dừng đúng các process QA sở hữu port 4204/4205/4283 và xác minh không còn listener. Server dùng chung không bị dừng. [Cleanup evidence](../../test-results/level4-fix-regression/20261013/server-cleanup.json). Backup, clone và evidence được giữ để độc lập kiểm tra lại.

## 6. Kết quả test/build

| Kiểm tra | Kết quả | Evidence / phạm vi |
|---|---|---|
| Backend Jest | **PASS: 339/339, 29 suites** | [Log](../../test-results/level4-fix-regression/20261013/backend-tests.log); có Level 1/2/3, Boss, Coin, migration integrity, publication safety và Level 4 SQL mới |
| Frontend unit | **PASS: 22/22** | [Log](../../test-results/level4-fix-regression/20261013/frontend-tests.log) |
| Cloze React/Chrome component | **PASS: 14/14** | [Log](../../test-results/level4-fix-regression/20261013/cloze-components.log), [case details](../../test-results/level4-fix-regression/20261013/cloze-component-tests.json) |
| Existing Matching React/Chrome | **PASS: 14/14** | `npm run test:matching`; bao gồm shared draft, confirmation, Boss legacy behavior và review |
| Backend build | **PASS** | `npm run build` → `tsc -p tsconfig.json`, exit 0 |
| Frontend build | **PASS** | [Log](../../test-results/level4-fix-regression/20261013/frontend-build.log); warning background noise SVG URL có từ trước vẫn còn |
| Prisma validation | **PASS** | `npx prisma validate`, schema valid; không chạy migration |
| Diff check | **PASS** | `git diff --check`; chỉ các cảnh báo CRLF conversion đã tồn tại |
| Real Chrome + SQL gameplay | **PASS: 46 lần kiểm tra, 0 FAIL, 0 BLOCKED** | [Tổng hợp](../../test-results/level4-fix-regression/20261013/execution-summary.json), [matrix đầy đủ](../../test-results/level4-fix-regression/20261013/browser-matrix.md). 45 ID duy nhất; `legacy-interaction` được kiểm tra hai lần ở ACTIVE và COMPLETED. |

Các lần lỗi được giữ rõ nguồn, không lẫn với lỗi production:

1. Lần backend đầu trên clone đầy đủ: 327 PASS, 12 FAIL trong ba publication suites vì stable code đã tồn tại ở bank thật được clone. Không bỏ guard. Chuyển suite sang DB riêng schema-only; toàn bộ 339 pass. [Log lần đầu](../../test-results/level4-fix-regression/20261013/backend-tests-initial-clone.log).
2. Sandbox chặn esbuild đọc dependency; frontend test/build/server QA được chạy lại với quyền thích hợp, không cài dependency mới.
3. Privacy browser harness ban đầu chờ form login sau khi session hợp lệ đã tự khôi phục vào home. Sửa harness nhận biết hai trạng thái rồi rerun pass; không sửa gameplay để làm test pass. [Lỗi harness được lưu](../../test-results/level4-fix-regression/20261013/privacy-initial-harness-failure.json).
4. Integrity helper ban đầu giả định mọi bảng có cột `id`; thay bằng tra cứu primary key thực tế, bao gồm bảng dùng key khác. Chỉ là truy vấn đọc; đối chiếu cuối pass.

### Các đường quan trọng đã chạy thật trong Chrome

| Scenario | Kết quả |
|---|---|
| Đăng ký/đăng nhập QA; Level 4 khóa trước prerequisite | PASS |
| Chơi Level 1, Level 2, Level 3 bằng UI | PASS: mỗi level 10/10, reward hiện có +10/+15/+20 |
| Chọn đủ bốn ô, sửa ô cuối/ô đầu, clear/replace, click nhanh, ngăn dùng lại token | PASS |
| Refresh sau một và ba lựa chọn; navigation, Back/Forward | PASS: cùng attempt, cùng shuffled bank, cùng draft |
| Incomplete confirmation, pending save, abort request và retry | PASS |
| Backend đã lưu nhưng response mất | PASS: server answer thắng draft khi reload |
| Lỗi auth tạm thời, logout/account switch, 401, cross-user attempt | PASS |
| Desktop/tablet/mobile touch targets | PASS: mọi button trong component được đo ≥44×44; không horizontal document overflow |
| Quota và answer privacy trước nộp | PASS: 10 passages, 2/4/4, 32 blanks, public payload whitelist |
| 31/32 blanks đúng | PASS: 9/10 passages, 90 điểm, +0 Coin; không partial credit |
| 7/10 và 8/10 | PASS: +0 Coin |
| Perfect đầu / perfect lặp | PASS: +30 / +0 Coin |
| Double-click submit, API duplicate submit, refresh kết quả | PASS: không thưởng thêm, result nhất quán |
| Completed review đúng/sai sau shuffle | PASS: 20 passages được duyệt đầy đủ qua UI ở hai lượt; saved index → token và giải thích đúng |
| Completed answer editing | PASS: HTTP 409 |
| Legacy GET/POST với flag bật/tắt | PASS: không trả đáp án trước hoặc sau nộp |

Năm lượt Level 4 hoàn thành có điểm **90, 70, 80, 100, 100**. QA chính từ **45 → 75 Coin**, đúng một claim/transaction mới cho Level 4. QA thứ hai có 0 Coin. Có một attempt Level 4 ACTIVE dùng cho privacy/server-priority tests; không có final grading/reward cho lượt đó. [Snapshot QA cuối](../../test-results/level4-fix-regression/20261013/qa-final.json).

## 7. Screenshots, trace và diagnostics

- [Desktop](../../test-results/level4-fix-regression/20261013/cloze-desktop.png), [tablet](../../test-results/level4-fix-regression/20261013/cloze-tablet.png), [mobile](../../test-results/level4-fix-regression/20261013/cloze-mobile.png).
- [Đủ bốn ô vẫn sửa được](../../test-results/level4-fix-regression/20261013/four-filled-still-editable.png), [draft sau refresh](../../test-results/level4-fix-regression/20261013/one-selection-after-refresh.png).
- [Lỗi mạng và retry](../../test-results/level4-fix-regression/20261013/network-save-error-retry.png), [đang lưu](../../test-results/level4-fix-regression/20261013/saving-visible.png), [server-authoritative resume](../../test-results/level4-fix-regression/20261013/final-server-authoritative-resume.png).
- [9/10](../../test-results/level4-fix-regression/20261013/nine-correct-result.png), [first perfect](../../test-results/level4-fix-regression/20261013/first-perfect-result.png), [repeat perfect](../../test-results/level4-fix-regression/20261013/repeat-perfect-result.png).
- Trace đã loại session material: [interaction](../../test-results/level4-fix-regression/20261013/level4-fix-interaction-sanitized-trace.zip), [rewards](../../test-results/level4-fix-regression/20261013/level4-fix-rewards-sanitized-trace.zip), [privacy](../../test-results/level4-fix-regression/20261013/level4-fix-privacy-sanitized-trace.zip), [final smoke](../../test-results/level4-fix-regression/20261013/level4-fix-final-smoke-sanitized-trace.zip).

Không có React/page exception hoặc backend HTTP 5xx trong các pha cuối. Các 401/403/404/409/410 là tình huống âm được chủ động kiểm tra. Network abort là fault injection có chủ ý. Có external failure ở Google GSI button; password login vẫn hoạt động. **Google OAuth NOT TESTED**, không tính là PASS.

Backup và password QA nằm trong `.local-backups` được Git ignore. Trace gốc đã được xóa ngày 17/10/2026 sau khi đối chiếu với bản sanitized giữ lại; xem [báo cáo dọn file](present-simple-level3-5-cleanup-report.md). Trace chia sẻ đã loại cookie/auth/token/password; quét password/JWT trên toàn bộ artifact và ZIP không có hit. [Sanitization](../../test-results/level4-fix-regression/20261013/trace-sanitization.json), [privacy scan](../../test-results/level4-fix-regression/20261013/artifact-privacy-scan.json). Giữ một frame thật mỗi giây/trang, vẫn giữ các action/DOM/network events. Không dựng hoặc sửa ảnh để tạo kết quả pass.

## 8. Giới hạn và kết luận

- Không có blocker bảo mật/UX đã giao sửa còn thất bại trong phạm vi kiểm thử trên.
- Mobile vẫn cần cuộn với prompt và passage dài; nội dung 40 câu được giữ nguyên. Không có clipping/horizontal overflow trong màn hình gameplay được đo.
- **NOT TESTED:** thiết bị cảm ứng vật lý/screen reader; full Boss browser journey. Boss đã có SQL regression và Chrome component regression, không được ghi thành full browser journey PASS. Không bắt đầu Level 5 để mở Boss.
- Publication tooling/preflight thật chưa chạy vì tác vụ này chỉ cho phép sửa và test. Cần tiếp tục dùng strict validation của draft, không chỉ dựa vào `reviewedBankReady`; cần xử lý approval manifest/review timestamps trong bước publish riêng, không sửa ngầm authoring flags của draft.
- Chưa deploy hoặc kiểm thử môi trường production thật. Hai server backend có flag khác nhau là server QA cô lập.

**Kết luận: các blocker đã được sửa và kiểm chứng; GO để chuyển sang bước chuẩn bị/phê duyệt publication riêng. Không tự publish trong tác vụ này. `todo_app` và lịch sử thật không đổi; Level 4 chỉ được nạp làm fixture vào database test có guard.**
