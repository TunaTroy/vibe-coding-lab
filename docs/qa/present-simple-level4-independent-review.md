# Present Simple Level 4 — independent review

Ngày: 2026-10-13 (Asia/Bangkok). Reviewer: Codex Terminal 2.

**Trạng thái: đã chuẩn bị checklist; chưa nhận thông báo bản sửa hoàn tất. Kết luận hiện tại: NO-GO cho publication vì chưa có nghiệm thu độc lập trên bản sửa ổn định.** Đây không phải kết luận bản sửa cuối cùng có lỗi. Acceptance review đang **BLOCKED** chờ bàn giao; các ca thực thi bản sửa dưới đây là **NOT TESTED**. Không kế thừa PASS từ báo cáo của phiên triển khai.

## 1. Phạm vi và tài liệu đã đọc

- [Technical readiness/security audit Level 4](present-simple-level4-technical-readiness.md): hai đường rò rỉ legacy, tự khóa ô cuối, mất draft, hướng dẫn chấm điểm và save/retry/mobile.
- [Editorial audit Level 4](../curriculum/present-simple-level4-editorial.md): schema, 40 câu/128 ô, tính duy nhất của đáp án, hạn chế kỹ thuật và hai correction đã duyệt.
- [Level 3 UX fix report](present-simple-level3-ux-fix-report.md): hợp đồng confirmation, draft/auth lifecycle và các component dùng chung cần kiểm tra hồi quy. Kết quả do phiên triển khai báo cáo chỉ dùng để lập ca kiểm tra, không làm bằng chứng độc lập cho Level 4.

Đã đọc code liên quan tại thời điểm chuẩn bị. Code đang được sửa: trong các lần đọc đã thấy `LegacyClozeUnavailableError` chặn Level 4/CLOZE ở service GET/POST, draft namespace Cloze và prop `clozeInteraction` được thêm vào luồng dùng chung. Đây chỉ là quan sát WIP, không chứng minh middleware, response, UI hay cleanup đã hoạt động đúng. Không chụp trạng thái đang thay đổi rồi gắn PASS cho bản sửa cuối.

Reviewer chỉ tạo báo cáo này và thư mục [evidence độc lập](level4-independent-review-artifacts/). Không sửa application code, curriculum, tests của phiên triển khai hoặc technical-readiness report. Không chạy ứng dụng/server, browser acceptance, database test, migration, seed, publication, commit, push hay deploy trong bước chuẩn bị.

## 2. Revision, baseline và bằng chứng độc lập hiện có

HEAD khi chuẩn bị: `a9e36739ad7631ff29dff9ac2eb7076ebc8acfaa`. Working tree có thay đổi chưa commit của các phiên khác; **HEAD không đại diện đầy đủ cho code sẽ nghiệm thu**.

- [Capture script](level4-independent-review-artifacts/capture-preparation.cjs): chỉ đọc file/Git, không import application, không đọc `.env`, không kết nối HTTP/DB; chỉ ghi manifest mới trong thư mục riêng bằng exclusive create.
- [Preparation manifest](level4-independent-review-artifacts/preparation-20261012T212921742Z.json): SHA-256 của 156 file source/config/schema/tài liệu, Git status, danh sách 40 code và kiểm tra cấu trúc curriculum. Timestamp UTC tương ứng ngày 2026-10-13 tại Bangkok. Không thấy hash drift trong hai lượt đọc của lần capture; **không phải snapshot nguyên tử hay bằng chứng code đã ổn định sau capture**.
- Draft SHA-256: `bddf5582599f147efcbed120d7fff0b0adffb7e7203ac44dcf5e364eb93357a7`, trùng bản đã duyệt. Kiểm tra chỉ đọc: **PASS riêng cho cấu trúc draft** — 40 câu, EASY 8 / MEDIUM 16 / HARD 16, 128 ô, 40 code riêng biệt, các answer index đủ số ô/không trùng/trong bank, quota JSON 2/4/4. Không thực hiện lại editorial tiếng Anh và không thay đổi metadata phê duyệt.

**Revision cuối được review: CHƯA CÓ.** **Diff cuối được review: CHƯA CÓ.** **Hash trước/sau acceptance run: CHƯA CÓ.** Không dùng manifest chuẩn bị làm dấu xác nhận final diff.

Khi nhận bàn giao:

1. Ghi thời gian, danh sách file hoàn tất và revision/hash do phiên triển khai cung cấp; tự đọc lại diff và tự tính SHA-256, gồm cả file untracked và dependency/config liên quan. Không yêu cầu commit để có mốc kiểm tra.
2. Phân biệt diff Level 4 với thay đổi Level 3 đã có; ghi cả hash baseline, hash bàn giao và các hunk thực sự review. Không coi toàn bộ `git diff HEAD` là thay đổi của một phiên.
3. Tạo thư mục run mới trong evidence độc lập; ghi source manifest trước và sau test, câu lệnh, thời gian, exit code, fixture/môi trường và kết quả từng ca. Không chạy lại harness cũ nếu nó ghi đè artifact technical-readiness hoặc Level 3.
4. Nếu file liên quan đổi trong lúc test, đánh dấu run bị ảnh hưởng **BLOCKED**, lấy mốc mới rồi review/test lại phần phụ thuộc. Chỉ kết luận cho đúng các byte đã review/test.

## 3. Bản đồ code cần đối chiếu ở bản bàn giao

| Vùng | File / symbol chính | Mục đích review |
|---|---|---|
| Legacy boundary | [levelRoutes.ts](../../fullstack-todo-app-jwt-authentication/src/routes/levelRoutes.ts), `teachingOnly`; [levelController.ts](../../fullstack-todo-app-jwt-authentication/src/controllers/levelController.ts); [levelService.ts](../../fullstack-todo-app-jwt-authentication/src/services/levelService.ts), `getLevelQuestions`, `submitLevel`, `requireLegacyNonCloze` | Cả GET và POST bị chặn trước khi trả khóa/ghi progress; kiểm tra malformed body và lỗi. |
| Authentication/repository | [requireAuth.ts](../../fullstack-todo-app-jwt-authentication/src/middleware/requireAuth.ts); [levelRepository.ts](../../fullstack-todo-app-jwt-authentication/src/repositories/levelRepository.ts); [authValidators.ts](../../fullstack-todo-app-jwt-authentication/src/validators/authValidators.ts) | STUDENT thật trong fixture, kiểm tra owner/unlock, query publication và validation boundary. |
| Attempt engine | [levelAttemptController.ts](../../fullstack-todo-app-jwt-authentication/src/controllers/levelAttemptController.ts); [levelAttemptService.ts](../../fullstack-todo-app-jwt-authentication/src/services/levelAttemptService.ts) | `LEVEL_QUOTAS`, `snapshotQuestion`, `publicPayload`, `serialize`, start/get/save/submit; không lộ khóa trước completion. |
| Cloze UI | [ClozeQuestion.jsx](../../frontend/src/components/quiz/type/ClozeQuestion.jsx); [QuestionRenderer.jsx](../../frontend/src/components/quiz/QuestionRenderer.jsx); [PlayLevelPage.jsx](../../frontend/src/pages/PlayLevelPage.jsx) | Ô cuối vẫn sửa được; confirmation chủ động; save và grade là hai ranh giới riêng; pending/retry. |
| Draft/auth dùng chung | [matchingDrafts.js](../../frontend/src/services/matchingDrafts.js); [useAuth.jsx](../../frontend/src/hooks/useAuth.jsx); [authService.js](../../frontend/src/services/authService.js) | Binding, validation, namespace, server precedence, logout/account switch/cross-tab và lỗi mạng. |
| Review/layout | [AnswerReviewQuestion.jsx](../../frontend/src/components/quiz/AnswerReviewQuestion.jsx); [LevelAttemptReviewPage.jsx](../../frontend/src/pages/LevelAttemptReviewPage.jsx); [AuthenticatedLayout.jsx](../../frontend/src/components/layout/AuthenticatedLayout.jsx) | Saved bank/index, explanation sau nộp, review cũ không xóa draft mới, responsive thực tế. |
| Grade/reward/progression | [fillBlankGrading.ts](../../fullstack-todo-app-jwt-authentication/src/services/fillBlankGrading.ts); [coinRewardService.ts](../../fullstack-todo-app-jwt-authentication/src/services/coinRewardService.ts); [progressionService.ts](../../fullstack-todo-app-jwt-authentication/src/services/progressionService.ts); [schema.prisma](../../fullstack-todo-app-jwt-authentication/prisma/schema.prisma) | Exact array grading, quota, +30 first eligible perfect Level 4, idempotency và transaction, không đổi quy tắc. |
| Regression | [MatchingQuestion.jsx](../../frontend/src/components/quiz/type/MatchingQuestion.jsx); [BattleQuestion.jsx](../../frontend/src/components/boss/BattleQuestion.jsx) | Matching opt-in không bị thay đổi ngầm; Cloze Boss `draftMode` giữ boundary riêng. |

## 4. Môi trường thực thi và tiêu chuẩn evidence

**DB execution: BLOCKED cho tới khi tự xác minh database test cô lập.** Chưa có database nào được truy cập trong review này. Tên DB có chữ “test” hoặc báo cáo của phiên triển khai không đủ làm chứng cứ cô lập.

Trước mọi test có thể ghi DB: đọc setup/import để biết connection thực dùng, kiểm tra target host/port/database/schema và xác minh identity bằng kết nối chỉ đọc vào target test đã xác định. Phải chứng minh target là disposable test DB, không phải `todo_app`, không trỏ alias/proxy đến DB thật, không dùng learner thật; credential có phạm vi test phù hợp. Ghi identity đã khử thông tin nhạy cảm và cơ sở xác nhận cô lập. Không log URL chứa password, JWT, cookie hoặc session token. Nếu không xác minh được thì không chạy suite. Không dùng migration/seed để chuẩn bị môi trường trong nhiệm vụ này.

Có thể dùng fixture in-memory/mock transport với fail-closed guard ngăn nạp config Prisma thật; ghi rõ giới hạn. HTTP qua route/auth thật + database fake kiểm tra được boundary response, nhưng không chứng minh PostgreSQL rollback/race. Chrome dùng component thật + API mock chứng minh tương tác, không chứng minh full-stack auth. Không gọi các ca này là end-to-end trên DB thật.

Browser dùng profile/output riêng và API fixture hoặc server test được xác minh; không đổi/restart server dùng chung. Viewport yêu cầu: Chrome desktop **1440×900**, tablet **768×1024**, mobile **390×844**. Ghi browser version, device emulation, font/network limits và console errors. Chỉ tắt process/profile do reviewer khởi tạo.

Đọc các test hiện có trước khi quyết định chạy: `levelIntegration.test.ts`, `levelAttemptIntegration.test.ts`, `levelAttemptSampling.test.ts`, `level3AttemptIntegration.test.ts`, Coin tests, `matchingDrafts.test.js`, `authDraftLifecycle.test.js`, cùng test Cloze mới nếu có. Không chạy `npm test` tổng quát khi chưa kiểm tra DB target và output paths. Report của implementer chỉ là đầu vào để tìm test, không thay thế lần chạy độc lập.

## 5. Checklist security — legacy GET và POST

Tất cả ca S-* dưới đây: **NOT TESTED trên bản sửa cuối**. Dùng synthetic unlocked `STUDENT` có ACTIVE normal attempt và cả reviewed/unpublished Cloze fixture. Kiểm tra response recursively, header/redirect/error và side effects; không chỉ tìm field `correctAnswer` ở top-level. Các từ trong bank là public hợp lệ; dùng sentinel explanation/metadata/key và kiểm tra projection để tránh báo nhầm chính bank là leak.

| ID | Ca thực thi | Kết quả bắt buộc / evidence |
|---|---|---|
| S01 | GET `/api/levels/:id/questions`, POST `/api/levels/:id/submit`; nonproduction; flag `true`, `false`, unset, giá trị khác `true` | Với Level 4/CLOZE, learner không nhận question dump/key và POST không ghi progress/coins. Theo hướng chặn đang thấy: authenticated valid request trả 410; lưu status/body cho **mỗi method × flag**. |
| S02 | Hai method; `NODE_ENV=production`, flag true/false/unset | Gate vẫn chặn; không mặc định production an toàn chỉ vì source có điều kiện. |
| S03 | Không cookie, token sai/hết hạn, STUDENT chưa unlock/đã unlock; admin làm control nếu có policy khác | 401 với request không được xác thực; không account nào được lách Cloze boundary ngoài policy được review. Locked learner có thể nhận 403/410 tùy thứ tự gate, tuyệt đối không lộ dữ liệu. |
| S04 | Level order 4 nhưng thiếu/mislabeled question; CLOZE ở order khác/mixed-type level; ID không tồn tại | Chặn cả đường theo order và type; unknown ID/error không lộ khóa/stack/private payload. Không phá legacy Matching hợp lệ. |
| S05 | POST gồm tất cả source question ID với `answer: []`, sau đó wrong/valid arrays; body malformed, thiếu/thừa/trùng/foreign IDs, giả `userId`/`correctAnswer` | Exploit POST cũ không trả `correctAnswers`, explanation hay metadata, không tạo correctness oracle; 400/410 phù hợp đường validation, không side effects. |
| S06 | Tái hiện chuỗi cũ: mở normal ACTIVE → legacy GET → legacy POST → GET lại attempt | Không lấy được khóa bằng lời giải hoặc response grading song song; attempt còn ACTIVE, answer/progress/balance/claim/ledger không đổi bởi legacy requests. |
| S07 | Bơm sentinel vào explanation, metadata.blankRationales, nested keys và unpublished teaching rows | Không sentinel/private field trong mọi response thành công/lỗi trước completion; ghi fixture source riêng và response đã khử credentials. |
| S08 | Normal POST start, GET resume, PUT save, POST submit thiếu đáp án, completed-history; learner khác đoán attempt ID | Active chỉ public segments/bank + own submitted choices; không review/key/explanation/metadata; owner protection; save không báo đúng/sai; incomplete submit không tiết lộ khóa. |
| S09 | Teaching fallback normal attempt bật/tắt, bank chưa ready | Phân biệt legacy bị chặn với normal fallback contract: off trả readiness error; nếu fallback được giữ thì payload vẫn sạch, flag rõ, không Coin; không nhầm fallback với quota reviewed 2/4/4. |
| S10 | Normal completion và completed-review ownership; frontend play/review route, client API helpers, bundle/static imports | Chỉ completed attempt của chính learner được review saved key/explanation. Draft JSON chứa keys không lọt bundle công khai. Ẩn nút/frontend helper không được coi là authorization. |

Nếu learner có thể thu khóa trước normal completion qua legacy hoặc active response: **FAIL / CRITICAL, chặn publication**, dù production flag hiện tắt. Phân biệt request khai thác được trên fixture với deployment chưa test; không khẳng định server đang chạy bị lộ khi chưa kiểm chứng.

## 6. Checklist interaction, scoring instructions và save/retry

Tất cả ca I-* là **NOT TESTED**. Dùng ít nhất passage 2, 3, 4 ô và multiword tokens; thu request log có thứ tự cùng trạng thái UI.

| ID | Thao tác | Tiêu chí đạt |
|---|---|---|
| I01 | Chọn token→ô và ô→token; thay token; xóa một ô | Mỗi ô tối đa một index; token cũ được trả lại; hướng dẫn tiếng Việt nói rõ cách thay/xóa. |
| I02 | Chọn token đã dùng; click/tap nhanh liên tiếp, Enter/Space | Không duplicate âm thầm; used state rõ. Nếu reassignment được thiết kế, phải clear ô cũ và thông báo; nếu disable, không thể tái dùng. Backend từ chối duplicate index. |
| I03 | Điền ô cuối, rồi thay và xóa chính ô cuối | Vẫn sửa được; **không PUT save / POST grade** chỉ vì đủ ô. State hoàn chỉnh có thể lưu draft cục bộ, chưa phải server-confirmed answer. |
| I04 | Bấm “Chốt đáp án” khi thiếu/đủ ô, double-click | Thiếu ô không save. Đủ ô chỉ gửi một PUT với snapshot bank indices; pending rõ, sau success mới khóa/chuyển Next. Chốt không chấm, thưởng hay kết thúc attempt. |
| I05 | Pending save chậm; 500/offline trước write; retry không sửa choices | Đủ lựa chọn được giữ, có “Đang lưu”/lỗi và thao tác thử lại trực tiếp; không phải xóa/điền lại ô; draft chỉ cleanup sau save thành công. |
| I06 | Server đã save nhưng response bị mất; reload/retry; response cũ về sau navigation/account switch | Server answer thắng draft khi resume; không mất câu/ghi nhầm user hoặc question; response muộn không khóa câu mới/khôi phục draft đã xóa. |
| I07 | Next nhanh hai lần; final “Nộp bài” khi thiếu/chưa chốt, đủ/chốt hết; submit double-click, lỗi/mất response/retry | Chỉ submit cuối mới grade/reward; thiếu saved answers bị chặn, không khóa sai; retry không nhân đôi Coin/claim/ledger; UI và server kết quả nhất quán. |
| I08 | Trước lần chọn đầu tiên; xem trên mobile | Có quy tắc “đúng toàn bộ ô mới được tính đúng 1 câu”, không partial credit; 10 đoạn/32 ô ở attempt reviewed này (16 ô HARD), token dùng tối đa một lần và có thẻ dư; không áp số 32 cho fallback khác cấu trúc. |
| I09 | Sau submit mở review, refresh, đi qua từng câu | Saved bank và mapping đúng; hiển thị chosen/correct token, verdict và lời giải Việt theo số ô. Review cũ không xóa draft attempt đang làm. |

## 7. Checklist draft persistence và auth lifecycle

Tất cả ca D-* là **NOT TESTED**. Kiểm tra storage thực tế và DOM, không chỉ gọi helper rồi suy ra player đã kết nối đúng.

| ID | Ca kiểm tra | Tiêu chí đạt |
|---|---|---|
| D01 | Một vài ô; đủ ô nhưng chưa chốt → refresh; Levels→back; browser back/forward | Khôi phục đúng picks sau server xác nhận ACTIVE snapshot, vẫn editable; chưa chốt không thành saved answer. Local draft chỉ bảo đảm cùng browser, không hứa cross-device. |
| D02 | Đổi từng binding: user, level, attempt, snapshot-question ID, type, segments, bank order/text/length | Không kế thừa draft khác binding; đúng source ID nhưng khác snapshot ID cũng phải từ chối. Dùng saved bank order, không remap bằng source bank. |
| D03 | Draft thiếu field/version, JSON hỏng, nulls, duplicate/out-of-range/float/string indices, timestamp hết hạn/tương lai | Chỉ nhận partial array đúng shape gồm null hoặc valid distinct integers; malformed/stale draft cleanup an toàn. |
| D04 | Local draft xung đột server answer; server COMPLETED; câu/attempt không còn hợp lệ | Server answer/status luôn thắng; không gửi lại draft lên save; cleanup đúng phạm vi. |
| D05 | Logout thành công/thất bại mạng; account A→B→A; hai tab; 401 ở restore/save/submit | Không thấy/gửi draft của user khác; xác thực mất hiệu lực không để stale UI tiếp tục thao tác; kiểm chứng cả hai namespace Matching/Cloze. Ghi rõ hành vi logout thất bại, không suy ra từ success case. |
| D06 | `/auth/me` timeout/5xx rồi revalidate cùng account; storage owner thay đổi lúc request pending | Lỗi mạng tạm không xóa draft hợp lệ như 401; chỉ restore sau identity được xác minh, stale tab không tái tạo draft user cũ. |
| D07 | Confirmation success/failure; completion; attempt mới cùng level; review attempt cũ; Level 3↔4 | Cleanup sau success/invalid binding; không xóa draft mới khi xem history hoặc xóa nhầm namespace/level khác. Failure không mất draft. |
| D08 | localStorage denied/quota exceeded; corrupted entry; refresh sau warning | Không crash/auth failure; warning dễ hiểu về giới hạn lưu nháp; chốt server vẫn dùng được; không báo đã lưu khi storage thất bại. |
| D09 | Inspect storage sau từng lifecycle | Chỉ picks và public snapshot binding; không correctAnswer/explanation/private metadata/JWT/session credentials. Không cleanup toàn bộ localStorage ngoài namespace được phép. |

## 8. Checklist sampling, grading, reward và regression

Tất cả ca G-*/R-* là **NOT TESTED trên bản sửa cuối**. Các con số dưới đây là contract cần xác minh, không phải kết quả chạy mới.

| ID | Kiểm tra | Tiêu chí đạt |
|---|---|---|
| G01 | Synthetic reviewed bank từ 40 câu; nhiều normal starts; tier shortage | Mỗi attempt 10 source IDs riêng: 2 EASY/4 MEDIUM/4 HARD, 32 ô. Không nới quota khi tránh câu gần đây; thiếu tier phải lỗi rõ. |
| G02 | Bank shuffle độc lập mỗi passage; nhiều permutations; start/get/resume | Với từng blank, token của remapped key bằng token source key; segments giữ nguyên. Saved bank/key cùng snapshot, resume không reshuffle. Không đòi mỗi lần shuffle phải khác vì ngẫu nhiên có thể trùng. |
| G03 | Một blank HARD sai, 31/32 blank còn lại đúng; tất cả đúng/sai; injected malformed arrays | Trường hợp đầu = 9/10 passage, score 90; mỗi passage một boolean, không partial credit. Backend từ chối incomplete/duplicate/out-of-range answer. |
| G04 | Thay source fixture sau start, sau đó save/submit/review | Grading và review theo snapshot lúc tạo; source chỉnh sửa không đổi bank/key/explanation lịch sử. |
| G05 | First eligible perfect, replay perfect, nonperfect, historical perfect, fallback; concurrent/repeated submit | Level 4 +30 duy nhất theo luật hiện có; replay/nonperfect/historical already-perfect/fallback không thưởng mới. Kiểm tra balance + claim + ledger + result. Real DB race/rollback chỉ PASS nếu thực thi trên DB test đã xác minh. |
| G06 | Level 3 chưa/đã passedAt; Level 4 pass/fail và submit chưa đủ | Unlock/passScore/stars theo contract hiện có; save/legacy denied không đổi progress; không đổi Coin economy. |
| R01 | Matching Level 3 bốn cặp, sửa cặp cuối, dùng lại option, clear, chốt, Next, Nộp bài | Giữ deliberate confirmation, move/clear feedback và all-or-nothing; không bị Cloze index/length rules áp nhầm. |
| R02 | Matching shuffled left/right draft, reload/nav, server precedence, lỗi/retry và account switch | Hai namespace không xung đột; không suy rằng helper unit test đủ chứng minh integration. |
| R03 | Dispatcher/player/review/layout dùng chung; MCQ/FILL smoke; Boss Cloze/Matching draftMode | Opt-in đúng level/type; không thêm confirmation kép, không gửi partial vào normal save, không đổi Boss shuffle/feedback contract. Không sửa Boss khi review. |
| R04 | Diff packages, curriculum, grader, sampler, Coin, migration/schema, Level 3 ngoài scope | Liệt kê thay đổi bất ngờ để implementer giải thích/sửa; reviewer không revert hoặc sửa file của phiên khác. Approved curriculum vẫn khớp hash. |

## 9. Checklist mobile và trạng thái UI

Tất cả ca M-* là **NOT TESTED**; chưa chạy Chrome trong review này.

| ID | Phạm vi | Tiêu chí / evidence |
|---|---|---|
| M01 | Chrome 1440×900, 768×1024, 390×844; 40 passages và review | Không overflow ngang, chữ/token không bị cắt; passage dài, 4 ô, multiword bank wrap; lưu geometry và screenshot đại diện, không coi screenshot đơn lẻ là coverage cả bank. |
| M02 | Mobile scroll tới bank/confirmation/retry/Next/Submit; tap thực qua browser emulation | Không che/mất control; selected/used/empty/locked rõ; blank/bank/clear/confirm/navigation theo mục tiêu dự án tối thiểu 44px. Đây không phải chứng nhận WCAG. |
| M03 | Keyboard Tab/Enter/Space, focus, selected token và filled blank accessible names | Feedback có tên ô/token và state, không chỉ màu; announcement cho clear/change/save/error. Screen reader/physical device nếu chưa chạy ghi NOT TESTED riêng. |
| M04 | Initial loading, load error/retry, save pending/failure/retry, submit pending/failure, denied storage | Tiếng Việt rõ, không layout jump làm bấm nhầm; error không làm mất choices; không có runtime console error. |
| M05 | Zoom/large text/orientation nếu môi trường cho phép | Ghi chính xác phép đo/giới hạn; desktop viewport giả mobile không tương đương thiết bị vật lý. Font bị chặn/phải fallback phải nêu trong kết luận. |

## 10. Cách ghi lỗi và điều kiện kết luận

Mỗi lỗi mới phải có: ID/severity; revision và SHA-256 liên quan; fixture/môi trường/flags; bước tái hiện tối thiểu; expected/actual; status/body đã khử credentials hoặc screenshot/request trace; file + symbol + line của **revision đã test**; ảnh hưởng Level 3/shared components; đề nghị sửa tối thiểu. Đưa lỗi cho phiên triển khai qua bàn giao của người dùng, không tự sửa code. Không gán lỗi WIP chưa hoàn tất thành regression của final patch.

| Gate | Trạng thái hiện tại | Điều kiện đóng |
|---|---|---|
| Bàn giao revision ổn định + final diff | BLOCKED | Nhận thông báo hoàn tất và tự kiểm chứng source hashes; review cả untracked files liên quan. |
| Hai đường legacy và active privacy | NOT TESTED | S01–S10 có evidence độc lập; không còn đường lấy khóa trước submission. |
| Confirmation, persistence, retry, scoring instructions | NOT TESTED | I01–I09, D01–D09 đạt trên code bàn giao. |
| Contract/reward/regression | NOT TESTED | G01–G06, R01–R04 được kiểm chứng; giới hạn mock/DB tách rõ. |
| Responsive UI | NOT TESTED | M01–M05 ghi đúng phạm vi, kết quả và phần chưa xác minh. |
| DB test cô lập | BLOCKED | Tự xác minh trước bất cứ test nào ghi DB; nếu không có môi trường, giữ transactional/concurrency tests NOT TESTED. |
| Curriculum structure/preservation tại preparation capture | PASS, chỉ phạm vi file | 40/8/16/16, 128, key indices hợp lệ và hash bằng bản approved; không đại diện trạng thái DB. |

**NO-GO cho publication tại thời điểm chuẩn bị.** Chưa đủ evidence để tuyên bố các blocker cũ đã được sửa; không có kết luận PASS cho implementation đang thay đổi. Phiên triển khai tiếp tục phần đã được giao; reviewer chờ thông báo hoàn tất để bắt đầu acceptance trên bản bàn giao. Sau đó GO/NO-GO phải ghi phạm vi đã chạy, evidence và từng mục chưa xác minh; GO technical cũng không phải quyền publication.

Level 4 chưa được publish bởi reviewer. `todo_app` không được truy cập hoặc thay đổi bởi review này. Application code, curriculum và artifact của phiên khác không bị reviewer sửa. Các xác nhận này mô tả hành động của reviewer, không khẳng định phiên song song không thay đổi workspace.
