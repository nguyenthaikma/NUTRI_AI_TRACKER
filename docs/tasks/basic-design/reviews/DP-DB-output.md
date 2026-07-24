# DP-DB — Output & AI Confidence Report

> Task: `DP-DB` — Database Schema
> Skill: `design-db` · Agent: `system-architect`
> Executed: 2026-07-24 · Reviewer: Architect

## Output

| Item | Value |
| - | - |
| Output file | `docs/database/schema.md` (v1.0) |
| Trạng thái | `👀 review` — chờ Architect duyệt |
| Nguồn input | `docs/requirements/PRD.md` (v1.1) §8, `docs/requirements/UserStories.md` (Epic 1–4, Epic 6), `docs/infra/system-architecture.md` (SAD v1.0, đã approved) §3, §8 |
| Markdownlint | 0 issues (pass `markdownlint-cli2`) |

Lưu ý: Schema được thiết kế cho **SQLite** (`expo-sqlite`), _không_ dùng PostgreSQL mặc định được ghi trong "Project Overrides" của `.claude/skills/design-db/references/db-schema-rule.md` — bảng override đó là boilerplate cũ sai (kế thừa từ project tham chiếu khác), không khớp ADR-003 thật của dự án này. Điều này đã được ghi chú tường minh ngay đầu `schema.md` để tránh gây nhầm lẫn cho người đọc sau.

## Nội dung đã tạo

| # | Nội dung | Ghi chú |
| - | - | - |
| 1 | ER Diagram (Mermaid) | 2 entity active: `MEALS`, `DAILY_GOALS` — không vẽ quan hệ nối giữa chúng (chủ đích, xem mục Relationships); `UserProfile` chỉ ghi chú text, không có entity/table thật |
| 2 | Table Definitions | `meals` (10 cột) và `daily_goals` (7 cột, singleton) — đầy đủ Column/Type/Constraints/Description theo kiểu dữ liệu SQLite thật (`INTEGER`, `TEXT`, `REAL`) |
| 3 | Index | `idx_meals_logged_at`, `idx_meals_meal_type` cho `meals`; `daily_goals` không cần index ngoài PK (bảng 1 dòng) |
| 4 | Relationships | Giải thích rõ lý do KHÔNG có FK giữa `meals` và `daily_goals` — so sánh tiến độ là aggregation ở tầng ứng dụng, không phải join CSDL |
| 5 | Self-check | 7 câu hỏi self-check theo `db-schema-rule.md`, không còn `[PENDING]` nào |

## Key Design Decisions

| # | Quyết định | Lý do |
| - | - | - |
| 1 | DBMS = SQLite (`expo-sqlite`), không phải PostgreSQL | Rule file override boilerplate sai; ADR-003 thật trong SAD xác nhận `expo-sqlite` + Local File Storage |
| 2 | `meals.id` = `INTEGER PRIMARY KEY AUTOINCREMENT`; `daily_goals.id` = `INTEGER PRIMARY KEY CHECK (id = 1)` | SQLite rowid idiom thay cho `BIGSERIAL`; `CHECK (id = 1)` ép buộc singleton ở tầng DB cho `daily_goals` (BR10.2 — goal có thể sửa bất kỳ lúc, không có lịch sử) |
| 3 | `meal_type` = `TEXT` + `CHECK (... IN (...))` | SQLite không có ENUM native; enum giả lập theo idiom chuẩn (BR7.1: breakfast/lunch/dinner/snack) |
| 4 | `meals` KHÔNG có `updated_at` | Bữa ăn bất biến sau khi lưu — re-prompt (FR3) chỉ xảy ra ở giai đoạn draft trước khi lưu (US-2.2), không có UPDATE nào trên dòng đã lưu (US-3.2 AC-2) |
| 5 | `meals` KHÔNG có `deleted_at` (soft delete) | MVP chưa hỗ trợ xóa bữa ăn dưới bất kỳ hình thức nào (BR5.1, FR6/BR6.2) — thêm cột soft-delete sẽ là dữ liệu chết không bao giờ được set |
| 6 | `meals` KHÔNG có `created_at` riêng, chỉ có `logged_at` | Không có tính năng log lùi ngày trong MVP nên `created_at` sẽ luôn trùng `logged_at` — dữ liệu trùng lặp không có lý do nghiệp vụ |
| 7 | `daily_goals` CÓ đầy đủ `created_at` + `updated_at` | Khác `meals`, `daily_goals` có update-in-place thật (BR10.2) — cả hai cột đều có ý nghĩa |
| 8 | `CHECK (... >= 0)` trên các cột macro của cả 2 bảng | US-6.2 AC-3 yêu cầu ngăn giá trị âm; áp dụng defense-in-depth ở tầng DB theo `.claude/rules/security.md`, dù app đã validate ở tầng UI |
| 9 | Không có FK giữa `meals` và `daily_goals` | SAD §8 xác nhận tường minh: so sánh tiến độ là runtime aggregation ở Dashboard, không phải quan hệ dữ liệu — `daily_goals` là config toàn cục (singleton), không gắn với từng `Meal` cụ thể |
| 10 | `UserProfile` không có bảng thật | Post-MVP/out-of-scope (FR-MVP-04, PRD §5) — chỉ ghi chú text để tham chiếu tương lai, không tạo entity/table giả trong ER diagram |

## Giả định & Judgment Calls cần Reviewer xác nhận

- **`idx_meals_meal_type`** là suy luận hợp lý dựa trên BR7.1 (Dashboard phân bổ theo bối cảnh bữa ăn) nhưng PRD/US không nói rõ pattern truy vấn cụ thể — có thể thừa nếu volume dữ liệu (device-local, 1 user) quá nhỏ để index này có giá trị thực tế. Không gây hại nếu giữ lại.
- **Không dùng composite index** (`logged_at` + `meal_type`) dù Dashboard có thể query theo cả hai — quyết định giữ đơn giản (2 index đơn cột) vì quy mô dữ liệu local/single-device nhỏ, chưa có lý do performance cụ thể để justify composite index (theo nguyên tắc "denormalize/optimize chỉ khi có lý do rõ ràng" của rule file).
- **`logged_at` đóng vai trò kép** (business time + audit time) là một đơn giản hóa có chủ đích — nếu tương lai MVP bổ sung khả năng "log bữa ăn cho một giờ khác với giờ hiện tại", sẽ cần tách `created_at` ra qua migration (đã ghi chú trong schema.md).
- **CHECK constraints trên macro của `meals`** (>= 0) là bổ sung chủ động của AI (không có AC nào trong US yêu cầu tường minh cho `meals`, chỉ có US-6.2 AC-3 yêu cầu cho `DailyGoal`) — áp dụng nhất quán như một biện pháp defense-in-depth, không phải yêu cầu nghiệp vụ trực tiếp.

## AI Confidence Report

| Field | Value |
| - | - |
| AI Confidence | **78%** |
| Cơ sở tin cậy | Toàn bộ cột/kiểu dữ liệu bám sát trực tiếp PRD §8 Data Model Overview và AC của US-2.1/US-2.2/US-3.2/US-4.1/US-6.2; deviation SQLite-vs-rule-file được xác nhận chéo với ADR-003 trong SAD đã approved (không phải suy đoán); toàn bộ self-check pass, không còn `[PENDING]` |
| Rủi ro / hạn chế | (a) index `idx_meals_meal_type` và quyết định không dùng composite index là suy luận về performance chưa được đo thực tế; (b) `logged_at` gộp vai trò business-time + audit-time là một đơn giản hóa hợp lý nhưng cần Reviewer xác nhận không có nhu cầu "log lùi ngày" trong roadmap gần; (c) CHECK constraint non-negative trên macro của `meals` là bổ sung chủ động ngoài AC gốc, cần Reviewer xác nhận không xung đột với cách AI provider có thể trả về giá trị (ví dụ 0 cho món chỉ có nước, hợp lệ) |

## Checklist review cho Architect

- [ ] DBMS SQLite (`expo-sqlite`) đúng theo ADR-003 thật, không phải Postgres override sai trong rule file
- [ ] Không có FK giữa `meals` và `daily_goals` — đúng chủ đích theo SAD §8, không phải thiếu sót
- [ ] Không có `deleted_at`/`updated_at` trên `meals` — lý do (immutable, không có delete) hợp lý
- [ ] `daily_goals` singleton qua `CHECK (id = 1)` — cơ chế đủ để hỗ trợ UPSERT ở Repository layer (BR10.2)
- [ ] Index đề xuất (`idx_meals_logged_at`, `idx_meals_meal_type`) đủ cho query pattern của US-3.1/US-4.1, hay cần điều chỉnh
- [ ] `UserProfile` đúng là chỉ ghi chú tham chiếu, không tạo bảng thật (post-MVP)
- [ ] CHECK constraints non-negative trên macro của `meals` — accept hay bỏ (ngoài AC gốc, chỉ là đề xuất defense-in-depth)

Khi review xong: `approve DP-DB` hoặc `reject DP-DB "lý do"`.
