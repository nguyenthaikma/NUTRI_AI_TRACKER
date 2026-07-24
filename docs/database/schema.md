# NutriAITracker Database Schema

**Phiên bản**: 1.0
**Ngày**: 2026-07-24
**Input**: `docs/requirements/PRD.md` (v1.1) §8 Data Model Overview, `docs/requirements/UserStories.md` (Epic 1–4, Epic 6), `docs/infra/system-architecture.md` (SAD v1.0, đã approved) §3 (ADR-003, ADR-008), §8
**Reviewer**: Architect

> **Lưu ý quan trọng về DBMS**: Tài liệu này **KHÔNG** dùng PostgreSQL. `.claude/skills/design-db/references/db-schema-rule.md` có bảng "Project Overrides" ghi `DBMS = PostgreSQL 15+ (ADR-003)` — đây là **boilerplate cũ, sai, kế thừa từ một project tham chiếu khác**, không áp dụng cho NutriAITracker. ADR-003 thật (`docs/infra/system-architecture.md` §3) ghi rõ: _"Lưu dữ liệu local bằng `expo-sqlite` + Local File Storage cho ảnh"_. Đây là một phần của khoảng lệch tooling đã biết giữa bộ `.claude/` (giả định Python/FastAPI + PostgreSQL) và stack thực tế (React Native/Expo, client-only MVP, không backend) — xem PRD §10 Open Item #2 và SAD §10.1 #2.
>
> Do đó, schema dưới đây **không** dùng `BIGSERIAL`/`TIMESTAMPTZ`/`JSONB`/PostgreSQL native `ENUM`. Thay vào đó, thiết kế theo đúng storage class của SQLite (`INTEGER`, `REAL`, `TEXT`, `NUMERIC`) và idiom chuẩn của SQLite:
>
> - Không có kiểu `BOOLEAN` native → dùng `INTEGER` với giá trị `0`/`1` (bảng hiện tại chưa có cột boolean nào, ghi chú lại cho tương lai).
> - Không có kiểu `DATETIME` native → dùng `TEXT` định dạng ISO-8601 UTC (ví dụ `2026-07-24T08:30:00.000Z`).
> - Không có `ENUM` native → dùng `TEXT` kèm `CHECK` constraint liệt kê giá trị hợp lệ.
> - Primary key dùng `INTEGER PRIMARY KEY` (rowid alias trong SQLite, tương đương auto-increment), không phải `BIGSERIAL`.

## 1. ER Diagram

```mermaid
erDiagram
    MEALS {
        integer id PK
        text logged_at
        text meal_type
        text food_name
        text image_uri
        real calories
        real protein
        real fat
        real carbs
        text ai_feedback
    }
    DAILY_GOALS {
        integer id PK
        real calories
        real protein
        real fat
        real carbs
        text created_at
        text updated_at
    }
```

> **Không có quan hệ (relationship) nào được vẽ giữa `MEALS` và `DAILY_GOALS`** — đây là chủ đích thiết kế, không phải thiếu sót. Xem mục 3 (Relationships) để biết lý do.
>
> `UserProfile` (PRD §8, SAD §8) là entity **post-MVP / out of scope** — dùng để tự động tính `DailyGoal` từ tuổi/cân nặng/chiều cao ở phase sau (FR-MVP-04, ngoài phạm vi MVP). Không có bảng thật cho entity này trong schema hiện tại; chỉ ghi chú lại để tham chiếu tương lai.

## 2. Table Definitions

### `meals`

**Mô tả**: Lưu một bữa ăn đã được người dùng ghi nhận (qua ảnh/voice/text) và AI đã bóc tách xong dữ liệu dinh dưỡng (FR2, FR4). Mỗi dòng là một bữa ăn đã lưu thành công — bữa ăn chỉ được ghi vào bảng này **sau khi** AI xử lý xong (US-2.1 AC-1); nếu AI lỗi/không có mạng, không có dòng nào được tạo (US-2.1 AC-2). Không có `user_id` vì MVP không có đăng nhập/đa người dùng — toàn bộ dữ liệu gắn với một thiết bị duy nhất (ADR-008, NFR6, BR4.3).

| Column | Type | Constraints | Description |
| - | - | - | - |
| `id` | INTEGER | PK, `AUTOINCREMENT` | Primary key (SQLite rowid alias — tương đương auto-increment) |
| `logged_at` | TEXT | Not Null | Thời điểm ghi nhận bữa ăn, ISO-8601 UTC (ví dụ `2026-07-24T08:30:00.000Z`) — trường `timestamp` trong PRD §8/SAD §8 |
| `meal_type` | TEXT | Not Null, `CHECK (meal_type IN ('breakfast','lunch','dinner','snack'))` | Bối cảnh bữa ăn — sáng/trưa/tối/ăn vặt (BR7.1); enum giả lập bằng `TEXT` + `CHECK` (idiom SQLite) |
| `food_name` | TEXT | Not Null | Tên món ăn do AI bóc tách trả về (BR2.1) |
| `image_uri` | TEXT | Nullable | Đường dẫn ảnh local (`expo-file-system`); `NULL` cho bữa ăn log bằng voice/text không kèm ảnh |
| `calories` | REAL | Not Null, `CHECK (calories >= 0)` | Calories do AI bóc tách trả về (BR2.1) |
| `protein` | REAL | Not Null, `CHECK (protein >= 0)` | Protein (g) do AI bóc tách trả về |
| `fat` | REAL | Not Null, `CHECK (fat >= 0)` | Fat (g) do AI bóc tách trả về |
| `carbs` | REAL | Not Null, `CHECK (carbs >= 0)` | Carbs (g) do AI bóc tách trả về |
| `ai_feedback` | TEXT | Not Null | Nhận xét ngắn do AI trả về kèm theo JSON macro (BR2.1 — AI luôn trả về feedback này) |

**Index:**

- `idx_meals_logged_at` on `logged_at` — bắt buộc cho truy vấn theo khoảng ngày (US-3.1 danh sách theo ngày, US-4.1 Dashboard theo ngày/tuần/tháng)
- `idx_meals_meal_type` on `meal_type` — hỗ trợ Dashboard phân bổ theo bối cảnh bữa ăn sáng/trưa/tối/snack (BR7.1)

**Các quyết định lệch khỏi default của rule file (có lý do rõ ràng):**

- **Không có `updated_at`**: Bữa ăn **bất biến (immutable)** sau khi lưu. FR3/BR3.1/BR3.2 (re-prompt) chỉ xảy ra ở giai đoạn draft **trước khi lưu** (Processing Screen, US-2.2 AC-1) — một khi bữa ăn đã ghi vào bảng `meals`, MVP không có thao tác sửa tay/ghi đè lại giá trị đã lưu (US-3.2 AC-2 xác nhận rõ: sửa chỉ qua re-prompt ở giai đoạn xử lý, không có form sửa tay sau khi đã log). Vì không có `UPDATE` nào xảy ra trên dòng đã lưu, cột `updated_at` không có ý nghĩa thực tế — thêm vào sẽ là dữ liệu chết, luôn trùng giá trị với `logged_at`.
- **Không có `deleted_at` (soft delete)**: BR5.1 và FR6/BR6.2 xác nhận MVP **chưa hỗ trợ xóa bữa ăn** dưới bất kỳ hình thức nào (không xóa cứng, không xóa mềm). Rule file mặc định yêu cầu soft-delete cho mọi bảng, nhưng nguyên tắc đó tồn tại để hỗ trợ một thao tác xóa có thật; ở đây không có thao tác xóa nào để hỗ trợ, nên thêm `deleted_at` sẽ là một cột không bao giờ được set — vi phạm nguyên tắc không thêm cột chết. Nếu MVP sau này bổ sung tính năng xóa, `deleted_at` sẽ được thêm lại qua migration tại thời điểm đó.
- **Không có `created_at` riêng biệt**: `logged_at` đã đóng vai trò vừa là thời điểm nghiệp vụ (khi nào ăn) vừa là thời điểm bản ghi được tạo, vì MVP không có tính năng "log bữa ăn cho một thời điểm trong quá khác" (không có date/time picker lùi ngày trong AC nào của Epic 1/2) — bữa ăn luôn được lưu ngay tại thời điểm AI xử lý xong. Thêm một cột `created_at` riêng sẽ luôn trùng giá trị với `logged_at`, là dữ liệu trùng lặp không có lý do nghiệp vụ. Nếu tương lai bổ sung khả năng chọn giờ ăn khác với giờ log, sẽ tách `created_at` ra qua migration.

### `daily_goals`

**Mô tả**: Cấu hình mục tiêu dinh dưỡng hằng ngày do người dùng tự nhập tay qua màn hình Settings (FR10, BR10.1), dùng để Dashboard so sánh tiến độ (FR7, BR7.2). Đây là bảng **singleton** — chỉ tồn tại **tối đa một dòng** cho toàn bộ thiết bị (không có lịch sử goal theo thời gian; giá trị mới ghi đè giá trị cũ — BR10.2: "có thể chỉnh sửa bất kỳ lúc nào", áp dụng từ thời điểm cập nhật).

| Column | Type | Constraints | Description |
| - | - | - | - |
| `id` | INTEGER | PK, `CHECK (id = 1)` | Ép buộc singleton — chỉ duy nhất một dòng với `id = 1` được phép tồn tại |
| `calories` | REAL | Not Null, `CHECK (calories >= 0)` | Mục tiêu Calories/ngày do người dùng nhập tay (BR10.1) |
| `protein` | REAL | Not Null, `CHECK (protein >= 0)` | Mục tiêu Protein (g)/ngày |
| `fat` | REAL | Not Null, `CHECK (fat >= 0)` | Mục tiêu Fat (g)/ngày |
| `carbs` | REAL | Not Null, `CHECK (carbs >= 0)` | Mục tiêu Carbs (g)/ngày |
| `created_at` | TEXT | Not Null | Thời điểm thiết lập DailyGoal lần đầu, ISO-8601 UTC (US-6.2 AC-1) |
| `updated_at` | TEXT | Not Null | Thời điểm chỉnh sửa gần nhất, ISO-8601 UTC (US-6.2 AC-2, BR10.2) |

**Index:**

- Không cần index bổ sung ngoài `PRIMARY KEY` — bảng chỉ có tối đa 1 dòng nên mọi truy vấn đều là lookup theo PK.

**Các quyết định thiết kế:**

- **Singleton bằng `id INTEGER PRIMARY KEY CHECK (id = 1)`**: Thay vì thêm một cơ chế ứng dụng để "chỉ cho phép 1 dòng" (dễ vỡ nếu có bug ở tầng Repository), ràng buộc `CHECK (id = 1)` ép buộc ở tầng DB — bất kỳ `INSERT` nào với `id != 1` sẽ bị SQLite từ chối ngay lập tức. Kết hợp với thao tác `UPSERT` (`INSERT ... ON CONFLICT(id) DO UPDATE ...`) ở Repository layer, việc "tạo lần đầu" (US-6.2 AC-1) và "cập nhật" (US-6.2 AC-2) dùng chung một câu lệnh, đơn giản hóa `GoalRepository` (SAD §5.3).
- **`created_at` + `updated_at` đầy đủ (khác với `meals`)**: Không giống `meals` (bất biến), `daily_goals` có ngữ nghĩa update-in-place thật sự (BR10.2) nên cả hai cột đều có ý nghĩa: `created_at` cho biết lần đầu thiết lập, `updated_at` cho biết lần chỉnh sửa gần nhất — không có cột nào là dữ liệu chết.
- **`CHECK (... >= 0)` trên cả 4 cột macro**: US-6.2 AC-3 yêu cầu tường minh "ngăn lưu nếu giá trị âm hoặc không phải số". Ứng dụng (React Native form) đã validate ở tầng UI, nhưng theo `.claude/rules/security.md` (defense-in-depth cho input validation), constraint `CHECK` ở tầng DB đảm bảo dữ liệu không bao giờ ở trạng thái không hợp lệ ngay cả khi có lỗi ở tầng ứng dụng hoặc thao tác ghi trực tiếp trong quá trình debug.

## 3. Relationships

**`meals` và `daily_goals` không có Foreign Key nào giữa hai bảng — đây là chủ đích thiết kế, không phải thiếu sót.**

- `docs/infra/system-architecture.md` §8 xác nhận rõ: _"`DailyGoal` là một bản ghi cấu hình duy nhất do người dùng nhập tay qua Settings (FR10), không có quan hệ khóa ngoại trực tiếp tới từng `Meal` — Dashboard so sánh hai tập dữ liệu này ở tầng ứng dụng (runtime), không phải join CSDL."_
- Lý do nghiệp vụ: `daily_goals` là một cấu hình toàn cục (singleton, xem mục 2) áp dụng cho **mọi** bữa ăn tại một thời điểm, không phải một thuộc tính gắn với từng `Meal` cụ thể — không có ngữ nghĩa "meal này thuộc về goal kia" để biểu diễn bằng FK. Việc so sánh tiến độ (tổng macro của các `meals` trong ngày/tuần/tháng so với `daily_goals` hiện tại) là một phép tính tổng hợp (aggregation) thực hiện tại tầng Dashboard/Service, không phải một ràng buộc quan hệ dữ liệu.
- Vì không có FK, không có `ON DELETE` strategy nào cần quyết định giữa hai bảng này, và không cần index FK theo rule file (rule về FK index chỉ áp dụng khi có FK thật).

Ngoài ra, không có bảng junction (n:n) nào trong schema này — MVP chỉ có 2 bảng độc lập, không có quan hệ nhiều-nhiều nào giữa các entity.

## 4. Self-check (theo `db-schema-rule.md`)

| # | Câu hỏi self-check | Kết quả |
| - | ------------------- | -------- |
| 1 | PK check: có `id` làm primary key? | `meals.id` = `INTEGER PRIMARY KEY AUTOINCREMENT`; `daily_goals.id` = `INTEGER PRIMARY KEY CHECK (id = 1)` — cả hai đều dùng idiom SQLite thay vì `BIGSERIAL` (Postgres), theo Project Override đã sửa ở đầu tài liệu |
| 2 | FK check: FK có index? | Không có FK nào trong schema (xem mục 3) — không áp dụng |
| 3 | Timestamp check: có `created_at`? Có `updated_at` nếu bảng có UPDATE? | `meals`: không có `created_at`/`updated_at` riêng — lý do đã nêu rõ ở mục 2 (bất biến, không có UPDATE). `daily_goals`: có cả hai vì có UPDATE thật (BR10.2) |
| 4 | Soft delete check | Không bảng nào có `deleted_at` — cả hai bảng đều không có thao tác xóa nào trong MVP (BR5.1, FR6/BR6.2); lý do nêu rõ ở mục 2 |
| 5 | Naming check: không có `data`/`info`/`value`/`extra` | Đạt — tất cả cột đều mô tả rõ ý nghĩa (`meal_type`, `food_name`, `ai_feedback`...) |
| 6 | Data type check: còn `[PENDING]` nào không? | Không — toàn bộ field đã được PRD §8/SAD §8/UserStories xác nhận đầy đủ kiểu dữ liệu và ràng buộc, không có trường nào cần hỏi lại reviewer |
| 7 | Unique constraint sync | Không có `UNIQUE` constraint nào trong schema này (ngoài PK) — không áp dụng |

## Changelog

| Ngày | Thay đổi |
| --- | --- |
| 2026-07-24 | Tạo `schema.md` v1.0 từ PRD v1.1 §8, UserStories v1.0, SAD v1.0, task DP-DB — thiết kế cho SQLite (`expo-sqlite`) thay vì PostgreSQL mặc định của rule file; 2 bảng active (`meals`, `daily_goals`), không có FK giữa chúng, `UserProfile` ghi nhận là post-MVP/deferred |
