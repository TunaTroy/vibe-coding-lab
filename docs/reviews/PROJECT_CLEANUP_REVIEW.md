# PROJECT CLEANUP & REVIEW — vibe-coding-lab (Sun Academy)

- Ngày review: 2026-12-26
- Branch gốc: `feature/shop-catalog-refresh` (HEAD `e4bc949`)
- Branch cleanup: `chore/project-cleanup` (tạo từ HEAD, **chưa commit, chưa push**)
- Phương pháp: agent chính tự đọc code và chạy kiểm tra. 3 subagent chỉ đọc, phân tích song song frontend, backend/DB/auth và docs/config. Agent chính đã tự kiểm chứng lại các phát hiện quan trọng trước khi đưa vào báo cáo.

---

## 1. TỔNG QUAN DỰ ÁN

### Kiến trúc hiện tại

```
frontend/  (React 18 + Vite 5 + Tailwind 3, JS/JSX, react-router-dom 7)
   │  fetch, credentials: include, cookie httpOnly "token"
   ▼
fullstack-todo-app-jwt-authentication/  (Express 4 + TypeScript strict + Prisma 5 + PostgreSQL)
   routes → controllers → services → repositories → Prisma
   middleware: requireAuth (JWT cookie), requireRole / requireCurrentRole (đọc lại role từ DB), errorHandler
   │
   ▼
PostgreSQL (13 migrations, 23 model: User, Todo, Tense, Level, Question, LevelAttempt,
            CoinTransaction, Boss*, Streak*, Shop* …)
```

- Triển khai:
  - **Vercel**: `vercel.json`, `api/index.js`, `scripts/deploy/build.cjs`. Function `api/index.js` require `backend/dist/app`.
  - **Docker VPS**: `docker-compose.yml`, hai Dockerfile, `frontend/nginx.conf`. CI/CD qua `.github/workflows/ci-cd.yml`, deploy SSH khi chạy `workflow_dispatch`.
- Nghiệp vụ chính:
  - Học tiếng Anh theo Thì (Tense) → Level → Question (5 loại câu hỏi), làm bài theo attempt.
  - Coin ledger (CoinTransaction), Boss checkpoint, Streak/Dashboard, Leaderboard.
  - Shop đổi quà (yêu cầu, hoàn tiền, kiểm duyệt).
  - Giáo viên soạn câu hỏi, admin duyệt.
  - Todo (tính năng gốc của dự án).
- Auth: email/password (bcrypt), Google Sign-In (`google-auth-library`, kiểm tra audience). JWT 8 giờ lưu trong cookie httpOnly. Có 3 role: STUDENT, TEACHER, ADMIN.

### Các module chính
| Module | Vai trò |
|---|---|
| `frontend/src/pages`, `components`, `services`, `hooks` | UI, gọi API, AuthContext (`useAuth.jsx`) |
| `backend/src/{routes,controllers,services,repositories,middleware,validators,curriculum}` | API, nghiệp vụ, truy cập DB |
| `backend/prisma` | schema, migrations, seed, script publish curriculum |
| `validators/` (gốc) | Bài tập JS độc lập (email/password/registration) và Jest test |
| `scripts/{admin,deploy,qa}` | Công cụ admin, deploy, QA một lần |
| `docs/`, `memory-bank/`, `test-results/` | Tài liệu, bằng chứng QA, ghi chú tiến độ |

### Phạm vi đã review
Toàn bộ repo trừ `node_modules/`, `.git/`, `sun-academy-pr5/` (bản clone riêng, chưa được Git theo dõi) và `.local-backups/` (bị ignore). Hai thư mục này chỉ được kiểm kê ở mức thư mục.

Đã đọc AGENTS.md, memory-bank/*, docs/*.md, `.github/*`, toàn bộ package.json, cấu hình build/deploy, git status và log. Không có `CLAUDE.md` và `README.md` ở gốc.

---

## 2. THỐNG KÊ CLEANUP

Phạm vi: các file **được Git theo dõi** trong working tree, loại trừ `node_modules/` và `.git/`. Dòng code tính trên các file `.js .jsx .ts .tsx .css .cjs .mjs` được theo dõi, trừ `docs/` và `test-results/`. Dung lượng đo bằng `stat` trên working tree.

| Hạng mục | Trước | Sau | Chênh lệch |
|----------|-------|-----|------------|
| Tổng số file (tracked) | 2.070 | 2.056 | −14 |
| Dung lượng (tracked) | 206.885.992 B | 206.817.650 B | −68.342 B (~67 KB) |
| Dung lượng file ignore đã xóa (`coverage/` gốc và backend) | 588.938 B | 0 | −588.938 B (~575 KB) |
| Dependencies (gốc 0+3, frontend 3+7, backend 11+13) | 37 | 37 | 0 |
| Dòng code | 26.302 | 25.444 | −858 |
| Git diff tổng | — | — | 22 file, +3 / −1.242 dòng |

**Tổng dung lượng giải phóng trên đĩa: khoảng 642 KB.** Con số nhỏ vì phần nặng nhất của repo chưa được xóa. Đó là `test-results/` (~102 MB), `docs/qa` (~79 MB) và `sun-academy-pr5/` (~664 MB), đều thuộc nhóm B và cần bạn quyết định (xem mục 5).

---

## 3. DANH SÁCH ĐÃ XÓA

Mọi file tracked được xóa bằng `git rm` (staged), nên khôi phục được bằng `git restore --staged --worktree <path>`.

| STT | File/Folder | Lý do xóa | Bằng chứng | Ảnh hưởng |
|-----|-------------|-----------|------------|-----------|
| 1 | `logfile` (gốc, 19,6 KB) | Log server PostgreSQL bị commit nhầm | Dòng 1: "starting PostgreSQL 18.4 on x86_64-windows". `git grep logfile` không thấy code nào tham chiếu, chỉ có `.vercelignore` và các ghi chú. | Không ảnh hưởng. Đã thêm `logfile` vào `.gitignore`. |
| 2 | `fullstack-todo-app-jwt-authentication/logfile` (12,4 KB) | Như trên, ngày 2026-08-05. Có cả STATEMENT/ERROR của DB local. | Như trên. `memory-bank/progress.md:48-53` đã ghi quyết định xóa từ 2026-08-27 nhưng chưa từng commit. | Không ảnh hưởng |
| 3 | `fullstack-todo-app-jwt-authentication/validators/` (6 file) | Bản sao 100% của `validators/` ở gốc | `diff -rq validators fullstack-…/validators` không ra khác biệt. Backend `jest.config.js` có `roots: ['<rootDir>/src']` nên không bao giờ chạy chúng. Không có import nào. | Không ảnh hưởng. **`validators/` gốc giữ nguyên** (35/35 test pass). |
| 4 | `fullstack-todo-app-jwt-authentication/CREATE_FEATURE_GUIDE.md` | Trùng với bản ở gốc | `cmp` cho thấy giống hệt | Không |
| 5 | `fullstack-todo-app-jwt-authentication/PROMPTS.md` | Bản cũ, bị cắt ngắn của `PROMPTS.md` gốc | `cmp`: EOF sau byte 2435. Bản backend là tiền tố của bản gốc; bản gốc có thêm mục 9 và MCP tips. | Không mất nội dung |
| 6 | `frontend/src/components/home/BattleModeCard.jsx` (50 dòng) | Component không được import ở đâu | `grep -rn BattleModeCard src scripts index.html vite.config.js ../scripts` chỉ thấy chính file đó (và MIGRATION.md, là tài liệu lịch sử) | Không. Bundle JS giữ nguyên 376,62 kB. |
| 7 | `frontend/src/components/home/EventBanner.jsx` (69 dòng) | Như trên | Như trên | Không |
| 8 | `frontend/src/components/layout/SideMenu.jsx` (83 dòng) | Như trên. Đã được thay bằng `SidebarNav.jsx`. | Như trên | Không |
| 9 | `frontend/src/data/levels.js` (19 dòng, mock `RANKING_SEED`, `DAILY_TASKS_SEED`) | Mock data đã được thay bằng API thật (progress [12]) | `grep -rn "data/levels\|RANKING_SEED\|DAILY_TASKS_SEED"` chỉ thấy chính file đó | Không |
| 10 | `coverage/` ở gốc (ignored, 102 KB) | Report coverage cũ, sinh lại được | `.gitignore` có `coverage/`. Nội dung là lcov của `validators/*.js`, ngày 2026-08-04. | Không. Chạy `jest --coverage` để tạo lại. |
| 11 | `fullstack-todo-app-jwt-authentication/coverage/` (ignored, 486 KB) | Như trên | Như trên | Không. Chạy `npm run test:cov` để tạo lại. |
| 12 | Thư mục rỗng `TroyLaTui-shop-ui/`, `TroyLaTui-shop-ui-clean/`, `troylatui-vibe-coding-lab/`, `frontend/src/styles/`, `frontend/src/data/` | Thư mục rỗng, không có mục đích. Ba thư mục đầu là vết của các lần clone ngày 30/11. | Có 0 file (`find -type f` = 0). Xóa bằng `rmdir`, lệnh này chỉ xóa được thư mục rỗng. | Không |

---

## 4. DANH SÁCH ĐÃ CHỈNH SỬA

| STT | File | Nội dung trước | Nội dung sau | Lý do |
|-----|------|----------------|--------------|-------|
| 1 | `.gitignore` | Dòng 1 và dòng 70 là fence markdown "```" sót lại | Bỏ 2 dòng fence. Thêm `logfile` dưới `*.log`. | Dọn cấu hình, chặn commit lại log PostgreSQL |
| 2 | `frontend/src/services/authService.js` | Dòng 76-161: 86 dòng comment chứa code One Tap cũ (`loadGsiScript`, `loginWithGoogle`) | Đã xóa | Dead code bị comment, đã được thay bằng `GoogleLoginButton.jsx` (renderButton) |
| 3 | `frontend/src/academy.css` | Có `.training-hero__lead`, `.training-hero__caption` (4 rule) | Đã xóa | Không có JSX hay HTML nào dùng class này (grep = 0) |
| 4 | `frontend/src/components/boss/boss.css` | Có `.battle-question__crest` và `… svg` (4 rule) | Đã xóa | Như trên |
| 5 | `frontend/package.json` (`test`) | Không chạy `src/components/home/journeyPresentation.test.js` | Thêm file test này vào danh sách | Test có sẵn và pass (3/3) nhưng bị bỏ sót. Số test frontend tăng từ 70 lên 73. |
| 6 | `backend/src/controllers/authController.ts:5` | `import { Role } from '@prisma/client';` | Đã xóa | Unused import (`tsc --noUnusedLocals`, TS6133) |
| 7 | `backend/src/tests/routes.test.ts:120` | `const res = await request(app)…` | `await request(app)…` | Biến không dùng, không có side effect. Assertion `.expect(401)` giữ nguyên. |
| 8 | `backend/src/validators/authValidators.ts:30-38` | `submitLevelSchema` cũ bị comment | Đã xóa. Giữ dòng giải thích và schema đang dùng. | Code comment không còn giá trị |

Không đổi API contract, UI, nghiệp vụ, schema hay version package. Không đụng `.env*`, credentials, migrations, seed hay database.

---

## 5. DANH SÁCH NGHI NGỜ DƯ THỪA (giữ nguyên, cần bạn quyết định)

| STT | File/Folder | Nhận định | Rủi ro khi xóa | Đề xuất |
|-----|-------------|-----------|----------------|---------|
| 1 | `sun-academy-pr5/` (664 MB, untracked, **không bị ignore**) | Bản clone riêng của repo, đang ở branch `feat/shop-backend` (đã merge ở PR #5), working tree sạch | Thấp nếu không còn branch hay stash chưa push. Tôi chưa kiểm tra stash và reflog bên trong. | Bạn tự kiểm tra rồi xóa, hoặc chuyển ra ngoài repo. Nó làm `npx jest` ở gốc chạy nhầm 110 test của nó. |
| 2 | `test-results/` (613 file tracked, ~102 MB) | Bằng chứng QA (Playwright trace, ảnh, JSON) được docs/qa tham chiếu | Mất evidence nếu xóa hẳn | Chuyển sang Git LFS hoặc lưu trữ ngoài, `git rm --cached` và thêm vào `.gitignore` |
| 3 | **Chrome profile bị commit**: `test-results/level5-implementation/20261017/matching/profile/` (158 file) và `docs/qa/level4-technical-readiness-artifacts/chrome-profile/` (225 file), tổng ~17 MB | Profile đầy đủ, có `Login Data`, `Network/Cookies`, `History`, `Web Data` | Có thể là evidence QA. Nếu giữ thì có nguy cơ lộ session. | **P0**, xem vấn đề S1 |
| 4 | `docs/qa` (876 file, ~79 MB), `docs/design` (157 file, ~9,7 MB) | Ảnh và evidence QA | Mất lịch sử QA | Giữ, có thể chuyển sang LFS |
| 5 | `fullstack-todo-app-jwt-authentication/.github/copilot-instructions.md` | GitHub chỉ đọc `.github` ở gốc. Bản backend dài 72 dòng, có quy tắc riêng (IDOR, JWT, Module 12). | Mất các quy tắc riêng đó | Gộp vào bản ở gốc rồi xóa |
| 6 | `frontend/src/components/home/LeaderboardWidget.jsx` | Không component nào import | Script `scripts/qa/academy-pitch/audit.cjs:13` đọc file này theo đường dẫn | Xóa cùng lúc với việc sửa audit script |
| 7 | Route `/todos`, `/profile`, `/war-mode` (`App.jsx:93-99`) | Không còn link nào từ UI đang dùng (chỉ các component đã xóa link tới). `/profile` và `/war-mode` là placeholder "Sắp ra mắt" gần giống nhau. | Mất Todo, tính năng gốc của dự án | Quyết định giữ Todo hay không. Gộp 2 placeholder thành `ComingSoonPage`. |
| 8 | `levelService.js:23-41`: `fetchLevelsByTense`, `fetchLevelQuestions`, `submitLevel` | Không có nơi gọi. Hai hàm sau được đánh dấu "Legacy". | Endpoint backend vẫn còn (trả 410 ở production) | Xóa cả wrapper lẫn endpoint `teachingOnly` khi bỏ chế độ teaching |
| 9 | Endpoint `GET /api/levels/first`, `GET /api/admin/test` | Frontend không gọi. `/api/admin/test` chỉ có test dùng. | Có thể có client ngoài đang dùng | Xóa hoặc giữ làm health check cho role |
| 10 | `prisma/seed.ts:100` `L6_REVIEW`, `:126-155` `buildMixedQuestions` | Không dùng. Comment nói "retained for reference". | Mất nội dung tham khảo | Chuyển sang docs/curriculum rồi xóa |
| 11 | `prisma/publish*`, `export*`, `verify*` (5 script) | Công cụ publish curriculum chạy một lần, không nằm trong npm scripts | Cần dùng lại khi publish lại | Chuyển vào `prisma/tools/` và ghi tài liệu |
| 12 | `scripts/qa/**` (~40 file), `scripts/deploy/online.cjs`, `verify-local.cjs`, `scripts/admin/seed-shop-showcase.cjs` | Một số script phụ thuộc `.local-backups` và đường dẫn Chrome trên Windows. `seed-shop-showcase.cjs` có lẽ là seed catalogue Hà Nội mới. | Mất công cụ QA và tái hiện | Ghi tài liệu, hoặc chuyển vào `scripts/archive/` |
| 13 | `frontend/MIGRATION.md` | Lỗi thời: nói Router 6.28, HomePage, SideMenu, One Tap, submitLevel | Mất ghi chú lịch sử. `PlayLevelPage.jsx:190` có comment trỏ tới file này. | Đánh dấu là tài liệu lịch sử, hoặc gộp vào memory-bank |
| 14 | Cột `User.streakFreezeCount` (`schema.prisma:60`) | Không được đọc. Dữ liệu đã chuyển sang `StreakState.freezeBalance`. | Cần migration | Drop trong một migration riêng |
| 15 | `Level.isBoss` | Boss cũ đã được thay bằng BossCheckpoint, nhưng `levelService.ts` vẫn đọc trường này | Ảnh hưởng nghiệp vụ | Review rồi mới bỏ |
| 16 | `GEMINI_API_KEY` trong `.env` ở gốc, cùng `VITE_*` ở gốc | Không có code nào đọc | Không | Bạn tự dọn file `.env` của mình |
| 17 | Root `package.json` có jest, ts-jest, @types/jest | Chỉ phục vụ `validators/` (JS thuần). Script `test` là placeholder. | Thấp | Xem vấn đề T3 |
| 18 | Database test tạm `todo_app_coin_test_1001` trên PostgreSQL local | Do tôi tạo để chạy backend test (giống CI) | Không ảnh hưởng dữ liệu thật | Nếu muốn, xóa bằng `DROP DATABASE todo_app_coin_test_1001;` |

---

## 6. DANH SÁCH VẤN ĐỀ VÀ ĐỀ XUẤT

**Mức ưu tiên:**
- **P0**: nghiêm trọng
- **P1**: quan trọng
- **P2**: cần cải thiện
- **P3**: tùy chọn

Các mục được đánh dấu ✔ là đã kiểm chứng trực tiếp. Các mục còn lại là kết quả review tĩnh, có dẫn file và dòng.

| ID | Module | Vấn đề | Ảnh hưởng | Đề xuất | Ưu tiên |
|----|--------|--------|-----------|---------|---------|
| S1 | Repo/Bảo mật | Hai Chrome profile đầy đủ được commit (`Login Data`, `Cookies`, `History`) ✔ | Có thể lộ cookie hoặc session của phiên QA, và nằm vĩnh viễn trong lịch sử Git | `git rm --cached`, thêm vào `.gitignore`, cân nhắc rewrite history (`git filter-repo`), đăng xuất hoặc thu hồi các session liên quan | **P0** |
| B1 | Backend/Auth | Đăng nhập sai mật khẩu, đăng ký email trùng và todo không tồn tại đều trả **500** ✔. `authService.ts:52,69,73,79` throw `Error` thường, `authController.ts` chỉ xử lý ZodError, còn `errorHandler.ts:12` trả 500 cho mọi lỗi khác. | UX sai (frontend hiện "lỗi hệ thống"), log nhiễu, khó phân biệt lỗi thật | Tạo lớp `HttpError` (401/404/409) và map trong `errorHandler`. Thêm test HTTP cho các trường hợp này. | **P0** |
| B2 | Backend/Auth | Không có rate limit cho `/auth/login`, `/auth/register`, `/auth/google` ✔ (`app.ts` không có limiter) | Brute force, credential stuffing | Dùng `express-rate-limit` hoặc giới hạn ở tầng proxy | **P0** |
| S2 | Config/Bảo mật | `.vscode/mcp.json` được track ✔. File chứa connection string PostgreSQL có mật khẩu (user `mcp_readonly`). `.gitignore` có `.vscode/` nhưng file đã bị track từ trước. | Lộ credential trong history | Đổi mật khẩu user này, chuyển sang biến môi trường hoặc `inputs`, `git rm --cached` | P1 |
| B3 | Backend/Auth | Google login tự động liên kết với tài khoản password có cùng email (`authService.ts:120-124`) | Rủi ro chiếm tài khoản trước (pre-hijacking) | Yêu cầu xác nhận mật khẩu khi liên kết, hoặc vô hiệu password cũ | P1 |
| B4 | Backend/Auth | JWT giữ role trong 8 giờ. Logout chỉ xóa cookie, không thu hồi phía server. `/api/admin/test` dùng `requireRole` đọc role từ token. | Role bị hạ vẫn còn hiệu lực trên route đó | Dùng `requireCurrentRole` ở mọi nơi. Cân nhắc `tokenVersion`. | P1 |
| B5 | Prisma seed | `prisma/seed.ts:235-237` lỗi TS2339 (`def.passScore`, `coinReward`, `isBoss` không có trong union `LEVELS`) ✔. Lỗi tái hiện bằng `tsc --strict`. | `npm run seed` (ts-node có type-check) có khả năng fail. Tôi chưa chạy seed để tránh ghi DB. | Thêm field tùy chọn vào kiểu, hoặc kiểm tra bằng `'passScore' in def` | P1 |
| F1 | Frontend/Deploy | Dev proxy (`vite.config.js:12`) và nginx (`nginx.conf:7`) đẩy `/todos` sang backend ✔. Reload trang SPA `/todos` vì vậy nhận JSON 401 thay vì `index.html`. Vercel đã xử lý bằng header `accept`. | Deep link `/todos` hỏng trên Docker và dev | Lọc theo header `Accept` trong nginx (giống vercel.json), hoặc đổi prefix API | P1 |
| F2 | Frontend | Không có xử lý 401 tập trung. Chỉ `LeaderboardPage.jsx:29-32` logout khi gặp 401. | Hết phiên giữa chừng thì `user` vẫn còn, các trang chỉ báo lỗi | `apiFetch` phát sự kiện unauthorized, AuthProvider nghe và chuyển về /login | P1 |
| D1 | Docs | `memory-bank/architecture.md` lỗi thời: chỉ mô tả 3 controller và 4 route (thực tế có 10 và 11), thiếu role TEACHER, Shop và Boss. `progress.md` vẫn ghi Phase 4/5 là "chưa bắt đầu" và mục [11] xóa bản sao chưa từng được commit. | Agent và dev mới đọc sai hiện trạng | Cập nhật memory-bank theo code hiện tại | P1 |
| B6 | Backend | Response lỗi không thống nhất: `{message}` và `{code,message}`, trộn tiếng Anh với tiếng Việt, map lỗi bằng so sánh chuỗi (`levelController.ts:27,60,63`) | Frontend phải xử lý nhiều kiểu | Chuẩn hóa `{code,message}` theo mẫu ShopError/BossError | P2 |
| B7 | Backend | `@types/express` 5 đi với `express` 4.22 | Phải viết workaround `Array.isArray(req.params.id)` | Pin `@types/express@^4` (cần bạn đồng ý vì đổi phiên bản) | P2 |
| DB1 | Database | Thiếu index cho `Todo.userId` (`schema.prisma` model Todo không có `@@index`) và `CoinTransaction.userId` | Query chậm khi dữ liệu lớn (PostgreSQL không tự index FK) | Thêm `@@index([userId])` qua migration | P2 |
| DB2 | Database | `leaderboardRepository.ts:39-56` tải toàn bộ học sinh kèm mọi `levelProgress`, không phân trang. `leaderboardService.ts:24,35` lộ phần trước @ của email. | Hiệu năng và PII | Aggregate bằng SQL, `take`, dùng displayName | P2 |
| DB3 | Database | `onDelete` lẫn lộn: Restrict trên ShopRedemption và Question.createdBy, Cascade ở chỗ khác | Xóa user có redemption sẽ lỗi | Ghi rõ chính sách (soft delete hoặc audit) | P2 |
| B8 | Backend | Cookie options lặp lại 3 lần (`authController.ts`) và đọc `process.env.NODE_ENV` trực tiếp. Schema todo và level nằm trong `authValidators.ts`. Có 2 phong cách controller (class và function). | Khó bảo trì | Tạo `cookieOptions()`, tách `todoValidators.ts` và `levelValidators.ts` | P2 |
| F3 | Frontend | `TopBar.jsx:28-35` gọi cả leaderboard mỗi lần đổi route chỉ để lấy coin. Wallet bị phân mảnh (dashboard, shop, TopBar, `user.coinBalance=0`). | Request thừa, state không nhất quán | Trả `coinBalance` từ `/auth/me` và giữ trong AuthContext | P2 |
| F4 | Frontend | Logic fetch, loading và error lặp lại ở khoảng 10 trang. Hook `useShopResource` đã đủ tổng quát. | Code trùng | Đổi tên thành `useResource` và dùng lại | P2 |
| F5 | Frontend | Comment ở `vite.config.js:8-9` sai (proxy đã bật). `VITE_API_URL` bị bỏ qua ở production (`api.js:12`). | Gây nhầm lẫn khi cấu hình | Sửa comment, ghi rõ "dev-only" | P2 |
| T1 | Testing | Thiếu test HTTP cho: sai mật khẩu, email trùng, IDOR todo giữa hai user, guard cross-origin production (`app.ts:11-21`), `requireCurrentRole` | Regression auth không bị phát hiện | Bổ sung vào `routes.test.ts` | P2 |
| T2 | Testing | Chạy backend test ở local cần đúng DB `todo_app_coin_test_<số>` và `JWT_SECRET` export sẵn, nhưng không có tài liệu hay script nào nói điều này. Thiếu `JWT_SECRET` làm 5 suite fail ✔. | Dev mới không chạy được test | Thêm script `test:local` và hướng dẫn trong AGENTS.md | P2 |
| T3 | Testing | `npx jest` ở gốc không có `roots`, nên quét cả backend, frontend, `sun-academy-pr5`, `.local-backups` (246 file) ✔ | Chạy nhầm test, ra kết quả fail giả | Thêm `"roots":["<rootDir>/validators"]` và `"test":"jest"`, bỏ preset ts-jest | P2 |
| C1 | CI/CD | Deploy dùng SSH bằng mật khẩu và `StrictHostKeyChecking=accept-new`. `docker-deployment.md:32-35` mô tả CI và CD sai so với workflow. Secret `DEPLOY_KNOWN_HOSTS` được ghi trong tài liệu nhưng workflow không dùng. | Rủi ro MITM, tài liệu sai | Dùng SSH key và known_hosts cố định. Sửa tài liệu. | P2 |
| C2 | Config | `.env.example` của backend thiếu `ADMIN_EMAIL` và `ADMIN_PASSWORD` (dùng ở `prisma/seed.ts:199-200`) | Seed admin thiếu hướng dẫn | Bổ sung tên biến (không kèm giá trị) | P2 |
| R1 | Repo | Dung lượng Git: pack ~145 MiB, chủ yếu là `test-results` và `docs/qa` | Clone chậm | LFS hoặc lưu trữ ngoài | P2 |
| F6 | Frontend | Không code-split: một bundle 376 kB chứa cả màn admin, teacher và boss. Ảnh PNG 1,6 MB và 0,7 MB. nginx không bật gzip và cache cho `/assets`. | Tải chậm | `React.lazy`, WebP, cấu hình nginx | P3 |
| F7 | Frontend | `tsconfig.json` và `@types/react*` không được dùng (không có file TS, `checkJs:false`). `esbuild` được import trực tiếp trong test nhưng không khai báo. | Phụ thuộc ngầm | Đổi thành `jsconfig.json`, khai báo `esbuild` | P3 |
| B9 | Backend | `jwt.sign` và `jwt.verify` không pin `algorithms: ['HS256']`. bcrypt cost là 10. Có 19 chỗ dùng `any`. | Hardening | Pin thuật toán, tăng cost lên 12 | P3 |
| D2 | Docs | `AGENTS.md:19` lấy `HomePage.jsx` làm ví dụ (file không còn). `DEPLOYMENT.md` ghi "9 migrations, 350 tests" (thực tế có 13 migration và 493 test). | Lệch thông tin | Cập nhật | P3 |

**Điểm tốt đã xác nhận:**
- Cookie httpOnly, `sameSite=lax`, `secure` khi chạy production.
- Helmet, `trust proxy`, guard same-origin ở production.
- Google `verifyIdToken` có kiểm tra audience.
- Ownership được lọc ngay trong query (todo, attempt, boss).
- Dùng `$transaction` và `FOR UPDATE` cho phần thưởng.
- Guard env bắt buộc (`config/env.ts`).
- Test integration có guard chỉ chạy trên DB test riêng.
- Route guard frontend theo role (`ProtectedRoute`, `ShopAccess`, `QuestionAccess`).
- Không có `console.log` debug trong `src`.
- Mọi asset trong `public/` đều được dùng.
- Mọi dependency runtime đều được dùng.

---

## 7. KẾT QUẢ KIỂM THỬ

Backend test chạy trên PostgreSQL local, database tạm `todo_app_coin_test_1001`, sau khi chạy `prisma migrate deploy` với `JWT_SECRET` ngẫu nhiên, giống cách CI làm. Không chạm database phát triển.

| Hạng mục | Trước cleanup | Sau cleanup | Kết luận |
|----------|---------------|-------------|----------|
| Frontend `node scripts/check-syntax.mjs` (CI) | OK, 109 file | OK, 105 file | PASS |
| Frontend `npm test` | 70/70 pass | 73/73 pass (thêm journeyPresentation) | PASS |
| Frontend `npm run build` | OK, JS 376,62 kB, CSS 114,25 kB | OK, JS 376,62 kB, CSS 110,38 kB | PASS. CSS nhỏ hơn vì bớt class Tailwind và rule chết. |
| Backend `npm run build` (tsc strict) | OK | OK | PASS |
| Backend `tsc --noEmit --noUnusedLocals` | 2 lỗi (Role, res) | 0 lỗi | PASS |
| Backend `npm test` (Jest, 47 suite) | 493/493 pass | 493/493 pass | PASS |
| Root `validators/` (`npx jest --roots ./validators`) | 35/35 pass | 35/35 pass | PASS |
| Lint | Chưa được cấu hình | Chưa được cấu hình | Không kiểm được |
| Prisma migrate deploy (DB test) | 13 migration áp dụng thành công | Không cần chạy lại (không đổi schema) | OK |
| `npm run seed` | Không chạy (để tránh ghi DB) | Không chạy | Chưa kiểm thử, xem B5 |
| Kiểm tra trên trình duyệt (`vite preview`) | — | Trang `/login` render đúng | PASS một phần. Backend không chạy nên `/auth/me` trả 500 qua proxy (do thiếu môi trường). Chưa kiểm tra các luồng sau khi đăng nhập. |
| Missing imports / broken references | — | Build và test của hai app đều qua. Grep không còn tham chiếu tới file đã xóa trong code (chỉ còn trong MIGRATION.md và các ghi chú lịch sử). | PASS |
| Dependency / lockfile | — | Không đổi package.json deps hay lockfile | Không đổi |

**Ghi chú về lần chạy đầu không hợp lệ:** lần chạy backend test đầu tiên của tôi bị sai môi trường. Script tạo URL không tìm thấy `dotenv`, nên `DATABASE_URL` rỗng; lần thứ hai thì thiếu `JWT_SECRET`. Kết quả là 24 suite và sau đó 5 suite fail. Đây là **lỗi do thiếu môi trường, không phải lỗi code**. Các guard đã chặn mọi kết nối, nên không database nào bị chạm. Kết quả baseline hợp lệ là lần thứ ba (493/493).

**Lỗi đã có từ trước, không phải do cleanup:** B1 (500 khi đăng nhập sai) và B5 (seed type error). Cleanup không gây ra lỗi mới nào.

---

## 8. ĐỀ XUẤT KẾ HOẠCH PHÁT TRIỂN TIẾP THEO

**Nên THÊM**
- Rate limit cho auth (B2) và `HttpError` kèm map 401/404/409 (B1).
- Test HTTP cho các nhánh lỗi auth và IDOR (T1).
- Script `test:local` và hướng dẫn tạo DB test (T2).
- Xử lý 401 tập trung ở frontend (F2). `coinBalance` trong `/auth/me` (F3).
- Index `Todo.userId`, `CoinTransaction.userId` (DB1).
- Lint (ESLint) cho cả hai app, rồi thêm vào CI.
- `README.md` ở gốc cho người mới (chạy local, test, deploy).

**Nên SỬA**
- Gỡ Chrome profile khỏi Git và thu hồi session (S1). Đổi mật khẩu MCP, gỡ `.vscode/mcp.json` khỏi Git (S2).
- Seed type error (B5). Proxy `/todos` trên nginx và Vite (F1).
- Google account linking (B3). Dùng `requireCurrentRole` thống nhất (B4).
- Cập nhật memory-bank, AGENTS.md, DEPLOYMENT.md, docker-deployment.md (D1, D2, C1).
- Root jest config (T3). `.env.example` (C2). `@types/express@^4` (B7).

**Nên XÓA (sau khi bạn đồng ý)**
- `sun-academy-pr5/`, sau khi xác nhận không còn công việc chưa push.
- Chuyển `test-results/` và evidence nặng sang LFS hoặc lưu trữ ngoài.
- Wrapper và endpoint legacy teaching, `/api/admin/test`, `L6_REVIEW`, `buildMixedQuestions`, `LeaderboardWidget.jsx` (cùng audit script).
- Cột `User.streakFreezeCount` (bằng migration).
- Bản `.github` trong thư mục backend (sau khi gộp quy tắc).

**Nên GIỮ NGUYÊN**
- `validators/` gốc, `docs/curriculum` (đầu vào đang được dùng), migrations, seed.
- `scripts/deploy/{build,database,neon-vercel}.cjs`, `scripts/admin/*`, kiến trúc routes → services → repositories, các guard DB trong test.

**Thứ tự ưu tiên**
1. S1, S2: bảo mật repo.
2. B1, B2, cùng với T1.
3. B5, F1, F2.
4. D1: tài liệu khớp với code.
5. B3, B4.
6. Dọn nhóm B (repo nhẹ hơn).
7. P2 và P3 còn lại.

---

### Cách khôi phục thay đổi của lần cleanup này
Mọi thay đổi nằm trên branch `chore/project-cleanup` và **chưa commit**. Lệnh khôi phục toàn bộ file tracked:

```
git restore --staged --worktree -- .
```

Hai thư mục `coverage/` là dữ liệu sinh ra, tạo lại bằng `npm run test:cov`. Các thư mục rỗng không chứa dữ liệu.
