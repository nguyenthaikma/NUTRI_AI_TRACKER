# Common Mistakes to Avoid — Backend (ExpressJS / Prisma / Zod)

Single source of truth cho backend mistake patterns. Frontend mistakes: `.claude/skills/frontend-feature/references/common-mistakes-frontend.md`

> Backend là Phase 4 (deferred) — file này chuẩn bị convention trước khi có code thật. Không có mục Auth/RBAC hay background job (Celery/Redis) vì stack đó CHƯA được quyết định cho Phase 4 (xem `docs/requirements/PRD.md` §7.4). Thêm mục mới khi quyết định thực tế được chốt.

---

## Architecture & Patterns

- **Business logic trong controller** — thuộc về service layer
- **Controller gọi Prisma trực tiếp** — controller CHỈ được gọi service. Nếu thấy `prisma.xxx.findMany()` trong file `controllers/` → refactor ngay, chuyển vào `services/`
- **Zod schema định nghĩa inline trong route/controller** — MỌI Zod schema PHẢI sống trong `schemas/`
- **Validate thủ công trong controller thay vì middleware `validate()`** — dùng middleware `validate({ body/query/params: schema })` ở route layer, không gọi `schema.parse()` rải rác trong controller
- **try/catch thủ công quanh mọi controller async** — Express 5 tự propagate lỗi throw ra `errorHandler` middleware. Chỉ try/catch khi cần xử lý đặc biệt tại chỗ (vd. rollback side-effect ngoài DB), không phải để "an toàn"
- **Tạo `new PrismaClient()` nhiều lần** — dùng đúng 1 singleton từ `lib/prisma.ts`. Nhiều instance = leak connection pool
- **Hardcode error code hoặc message string** — TOÀN BỘ error code import từ `errors/error-codes.ts`, message từ `errors/error-messages.ts`. KHÔNG viết `new AppError("BIZ_009", ...)` trực tiếp trong service — nếu code/message mới cần thiết, thêm vào file trung tâm trước, sau đó import
- **Duplicate constants across services** — hằng số dùng chung (regex, threshold, timezone, file extension...) PHẢI sống trong `src/config/constants.ts`. Nếu 1 hằng số dùng ở 2+ file → chuyển vào file chung
- **Import enum trực tiếp cần định nghĩa lại thay vì từ `@prisma/client`** — enum PHẢI import từ `@prisma/client` (nguồn duy nhất do Prisma sinh ra từ `schema.prisma`). KHÔNG tự viết lại enum string rời rạc trong `schemas/`

## Prisma & Database

- **Sửa migration file đã chạy (đã có trong `prisma/migrations/` và đã áp dụng ở bất kỳ môi trường nào)** — migration đã apply là BẤT BIẾN. Prisma Migrate track theo tên thư mục migration — sửa file cũ KHÔNG có tác dụng (migration không tự chạy lại). Muốn đổi schema sau khi đã apply → tạo migration MỚI (`prisma migrate dev --name ...`)
- **Thiếu migration cho thay đổi `schema.prisma`** — mọi thay đổi model/field/enum trong `schema.prisma` PHẢI có migration tương ứng trong `prisma/migrations/`. Chỉnh `schema.prisma` rồi chạy `prisma generate` KHÔNG tạo bảng/cột trong DB — phải chạy `prisma migrate dev`
- **Tạo migration thủ công bằng tay** — KHÔNG tự viết file SQL migration. Luôn dùng `prisma migrate dev --name description` để Prisma tự sinh migration khớp diff giữa `schema.prisma` và DB state hiện tại
- **Thiếu `@map`/`@@map`** — mọi model/field Prisma PHẢI map về đúng tên bảng/cột `snake_case` đã định trong `docs/database/schema.md`. Thiếu `@map` khiến Prisma tự dùng tên field camelCase làm tên cột luôn — lệch với schema doc
- **Thiếu `@db.Timestamptz`** — field `DateTime` không khai báo `@db.Timestamptz` sẽ dùng `timestamp` (without timezone) mặc định trên PostgreSQL. Luôn khai báo tường minh cho cột thời gian cần lưu UTC
- **Thiếu `onDelete` cho relation FK** — mọi `@relation` PHẢI khai báo rõ `onDelete: Restrict | Cascade | SetNull` (xem `.claude/skills/design-db/references/db-schema-rule.md` cho quyết định theo từng bảng) — không để Prisma dùng default ngầm định
- **Thiếu Unique constraint từ schema doc** — khi `docs/database/schema.md` khai báo `UNIQUE (col_a, col_b)`, Prisma model PHẢI có `@@unique([colA, colB])` tương ứng. `@@index` KHÔNG thay thế được unique constraint
- **Application-level upsert (SELECT rồi INSERT/UPDATE thủ công)** — có race condition risk khi concurrent request. Dùng `prisma.xxx.upsert({ where, create, update })` — atomic ở DB level
- **Nullable mismatch với schema doc** — field Prisma không có `?` nghĩa là `NOT NULL`. Cross-check TỪNG cột với `docs/database/schema.md`, không chỉ FK

## Code Quality (TypeScript)

- **`any` type khi biết rõ type cụ thể** — chỉ dùng `any`/`unknown` khi type thật sự không xác định được (vd. output JSON.parse trước khi validate bằng Zod)
- **Type alias làm backward-compat shim** — không tạo `type UpdateTeamNoteInput = UpdateTeamInput`. Sửa hết chỗ dùng để reference tên gốc trực tiếp
- **Import trong function thay vì đầu file** — mọi import PHẢI ở đầu file. Nếu có circular import, refactor lại dependency thay vì import động
- **Dead code / no-op assignment** — biến gán rồi ghi đè ngay dòng sau mà không đọc ở giữa — dấu hiệu code sót lại từ refactor, xoá đi
- **Bare generic type** (`object`, `Array` không type param) — luôn khai báo type param cụ thể: `Record<string, unknown>`, `number[]`
- **Unsorted imports** — thứ tự: builtin (`node:*`) → external (`express`, `zod`, `@prisma/client`) → internal (`../services/...`)
- **Sync operation cho I/O** — mọi thao tác DB/external API PHẢI `async/await`, không dùng callback-style hoặc sync method

## Business Logic & Spec Compliance

- **List endpoint chỉ trả 1 mode khi entity có nhiều mode** — khi entity có nhiều mode (vd. `specific_date` + `repeating`), list method PHẢI query và gộp kết quả từ TẤT CẢ mode. Kiểm tra spec cho mọi mode hợp lệ và đảm bảo mỗi mode có query tương ứng trong thao tác list
- **Thiếu scope enforcement trên list endpoint cho mọi role** — khi spec nói "PM chỉ configure được project mình quản lý", scope check PHẢI áp dụng cho TẤT CẢ operation bao gồm GET (list). List endpoint không có scope check = data leak. Với mỗi role trong spec, verify: add → check, update → check, delete → check, VÀ list → check
- **Temporal split chỉ update record cũ mà không tạo record mới** — khi spec mô tả temporal split (đóng record cũ + tạo record mới), code PHẢI làm CẢ HAI: (1) update `end_month` record cũ, VÀ (2) tạo record mới với start/end mới. Chỉ làm bước 1 = implement nửa spec
- **Bỏ qua temporal validation cho 1 mode nhưng áp dụng cho mode khác** — khi spec nói "note edit: reject nếu anchor đã hoàn toàn ở quá khứ", áp dụng cho MỌI mode anchor (specific VÀ repeating). Không skip validation cho 1 mode chỉ vì check dùng field khác

## Cross-Layer Consistency (Spec ↔ API ↔ BE ↔ FE)

- **Spec → API → BE → FE pipeline phải đồng bộ** — khi US spec (Section 10 UI Rules) mô tả data hiển thị trên screen, TẤT CẢ artifact downstream phải khớp:
  1. **API spec** (`docs/api/`) response table + read mapping phải liệt kê mọi field UI cần
  2. **BE response schema** (`schemas/`) phải khai báo field đó
  3. **BE service** phải trả field đó trong result
  4. **BE controller** phải pass qua đúng response
  5. **FE types** (`types.ts`) phải khớp BE schema chính xác (cùng field, cùng nullability)
     Trước khi hoàn thành 1 layer, cross-check với layer phía trên. Nếu doc upstream thiếu, update trước
- **Screen data requirement chưa trace được sang API field** — khi spec nói "summary card hiển thị: tên + mã NV + email", verify: API response có `employeeName`, `employeeCode`, `email` chưa? Nếu chưa → update API spec → update BE → update FE types
- **FE type thêm nullability khi API không bao giờ trả null** — nếu BE schema có `field: string` (non-optional), FE type PHẢI là `string` (không phải `string | null`). Chỉ thêm `| null` khi BE khai báo rõ field nullable

## Security & Input Validation

- **Validate chỉ ở FE, không validate lại ở API boundary** — MỌI input từ client PHẢI qua Zod schema tại middleware `validate()` trước khi vào controller — không tin tưởng FE đã validate đủ
- **Rate limiting thiếu trên endpoint nhạy cảm** — endpoint có khả năng bị abuse (login, OTP, import hàng loạt — nếu/khi có) PHẢI có rate limiting (vd. `express-rate-limit`). Chưa quyết định auth cho Phase 4 — áp dụng khi endpoint đó được thiết kế
- **File size check chỉ dựa vào header `Content-Length`** — header này client có thể bỏ qua hoặc giả mạo. Luôn kiểm tra kích thước thực tế của buffer sau khi đọc xong, không chỉ tin header

## Infrastructure

- **Thiếu CORS middleware** — `app.ts` PHẢI dùng `cors()` với whitelist origin từ `env.CORS_ORIGINS`. Thiếu → browser chặn cross-origin request
- **Config setting mới thiếu `.env.example`** — mọi field mới trong `config/env.ts` cần entry tương ứng trong `.env.example`
- **`errorHandler` không phải middleware cuối cùng** — phải `app.use(errorHandler)` SAU tất cả route đăng ký, nếu không lỗi sẽ không được bắt đúng
- **Response field trả `undefined` thay vì `null` cho giá trị DB rỗng** — khi DB field là `NULL`, Prisma trả `null` — giữ nguyên `null` trong response, không convert thành `undefined` (JSON.stringify sẽ xoá mất field `undefined`, khiến FE không phân biệt được "field không tồn tại" và "field là null")

---

## Historical Bug Timeline (Backend)

> Chưa có bug nào được log cho NutriAITracker tại thời điểm retool skill này (2026-07-25) — Phase 4 (backend) chưa bắt đầu triển khai, MVP hiện tại (Sprint 1) là client-only. Mục này sẽ được cập nhật dần qua `/log-bug` khi phát hiện bug thật trong quá trình phát triển Phase 4, để các rule ở trên có context "tại sao" cụ thể cho dự án này thay vì chỉ là nguyên tắc chung.
