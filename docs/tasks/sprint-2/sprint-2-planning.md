# Task Breakdown: NutriAITracker - Sprint 2

> Generated: 2026-07-27

## Sprint Goal

Đóng vòng lặp cốt lõi của MVP: **log → AI bóc tách → lưu → xem lại → xem tiến độ**. Sprint 1 đã xong 3 phương thức nhập liệu nhưng chưa có gì được xử lý hay lưu lại; Sprint 2 nối phần còn thiếu của luồng.

## ⚠️ Stack & Chain Adaptation Note

Kế thừa điều chỉnh từ Sprint 1 (`docs/tasks/sprint-1/sprint-1-planning.md`) — dự án là **mobile client-only** (React Native/Expo), không có backend thuộc phạm vi MVP (ADR-002), không có automated test infra (ADR-009). Không có task `API`/`BE` trong sprint này.

Bổ sung cho Sprint 2 — **chain rút gọn `SPEC → FE`** (quyết định PM 2026-07-27):

- Sprint 1 đã plan 10 task `TC`/`IT` và bỏ toàn bộ (`⏭️ skipped`). Sprint 2 **không sinh task `TC`/`IT`** để tránh lặp lại chi phí plan cho công việc không ai chạy.
- ⚠️ **Hệ quả phải ghi nhận**: cộng dồn với Sprint 1, sẽ có 9 US không có bất kỳ verification nào — không AC nào được verify trên thiết bị thật, không automated test (ADR-009). Rủi ro này tập trung nhất ở `US-2.1` (US đầu tiên gọi AI provider thật và ghi dữ liệu xuống SQLite): một lỗi ở tầng persistence sẽ lan sang cả `US-3.1` và `US-4.1` mà không có lưới nào chặn.
- Khuyến nghị bù đắp (không phải task trong sprint): reviewer của `US-2.1-FE` chạy tay tối thiểu 2 luồng trên simulator — AI trả kết quả thành công có lưu được row, và mất mạng thì **không** lưu row — rồi ghi kết quả vào review output.

## Sprint Summary

| Sprint | User Stories in Sprint | Total Tasks | Foundation Tasks | Ready to Start |
| ------ | ---------------------- | ----------- | ---------------- | -------------- |
| 2      | 4                      | 8           | 0                | 3              |

## US Complexity Breakdown

| Complexity | Count | Chain                   | Avg Tasks/US |
| ---------- | ----- | ----------------------- | ------------ |
| Simple (S) | 1     | E rút gọn (`SPEC → FE`) | 2            |
| Medium (M) | 2     | E rút gọn (`SPEC → FE`) | 2            |
| Large (L)  | 1     | E rút gọn (`SPEC → FE`) | 2            |

## Task Status Legend

| Status      | Symbol | Meaning              | Next Action                   |
| ----------- | ------ | -------------------- | ----------------------------- |
| new         | 🆕     | Task mới khởi tạo    | Agent/Dev bắt đầu làm         |
| blocked     | 🚫     | Dependency chưa done | Chờ dependency hoàn thành     |
| in_progress | 🔄     | Agent/Dev đang làm   | Agent/Dev hoàn thành          |
| review      | 👀     | Chờ human review     | Human reviewer approve/reject |
| done        | ✔️     | Human đã approve     | Unblock downstream            |

---

## Epic 2: Xử Lý AI & Sửa Kết Quả

### US-2.1: Xem kết quả AI bóc tách bữa ăn

**Complexity: L** | **Chain: E rút gọn (`SPEC → FE`)**

> As a Người dùng cuối, I want xem kết quả bóc tách dinh dưỡng do AI trả về ngay sau khi gửi ảnh, giọng nói, hoặc text, so that tôi biết được các chỉ số dinh dưỡng của bữa ăn mà không cần tự tra cứu database món ăn.

#### Complexity Assessment US-2.1

- Screens: 3 (`SCR_AI_001` MealProcessing, `SCR_AI_001_Error`, `SCR_AI_002` MealResult) → M
- Business rules: Many — loading state, gộp 3 loại input (ảnh/voice/text) về một pipeline, chỉ persist khi AI trả kết quả thành công, không persist khi lỗi mạng/AI im lặng → L
- External integrations: 1 **lần đầu chạy thật** — AI provider (`AIServiceClient` hiện mới là skeleton từ `FOUND-RN-SETUP`) → M
- Tầng dữ liệu: **lần đầu ghi thật xuống SQLite** — `MealRepository` + bảng `meals` chưa từng được dùng ở Sprint 1
- **Result: Large → Chain E rút gọn.** Đây là US nặng nhất sprint: nó dựng 2 tầng hạ tầng (AI client thật + persistence thật) mà 3 US còn lại đều dùng lại.

### US-2.2: Sửa kết quả AI qua re-prompt

**Complexity: M** | **Chain: E rút gọn (`SPEC → FE`)**

> As a Người dùng cuối, I want mô tả lại bữa ăn bằng chữ hoặc giọng nói khi AI bóc tách sai, so that tôi nhận được kết quả dinh dưỡng chính xác hơn mà không cần tự sửa từng chỉ số.

#### Complexity Assessment US-2.2

- Screens: 2 (`SCR_AI_002` MealResult — dùng chung với US-2.1, `SCR_AI_003` RepromptInput) → M
- Business rules: Some — gửi mô tả bổ sung kèm ngữ cảnh kết quả cũ, thay thế kết quả hiển thị, tường minh **không** cho sửa tay từng chỉ số (AC-2) → M
- External integrations: 1 nhưng **dùng lại** `AIServiceClient` do US-2.1 dựng → S
- Input voice dùng lại hạ tầng ghi âm của US-1.2 (đã done)
- **Result: Medium → Chain E rút gọn**

---

## Epic 3: Lịch Sử Bữa Ăn

### US-3.1: Xem danh sách bữa ăn theo ngày

**Complexity: S** | **Chain: E rút gọn (`SPEC → FE`)**

> As a Người dùng cuối, I want xem danh sách các bữa ăn đã ghi nhận, nhóm theo từng ngày, so that tôi theo dõi được mình đã ăn những gì trong ngày.

#### Complexity Assessment US-3.1

- Screens: 1 màn hình + 1 empty state (`SCR_HIST_001` MealList, `SCR_HIST_001_Empty`) → S
- Business rules: Some nhưng đơn giản — nhóm theo ngày từ `logged_at`, sắp xếp giảm dần; index `idx_meals_logged_at` đã có sẵn trong schema → S
- External integrations: 0 → S
- Read-only, không có thao tác sửa/xóa (BR5.1 — MVP không có xóa)
- **Result: Simple → Chain E rút gọn**

---

## Epic 4: Dashboard Phân Tích Dài Hạn

### US-4.1: Xem dashboard tiến độ dinh dưỡng

**Complexity: M** | **Chain: E rút gọn (`SPEC → FE`)**

> As a Người dùng cuối, I want xem dashboard tổng hợp lượng Calories và Macros đã nạp theo ngày, tuần, và tháng so với mục tiêu của tôi, so that tôi hiểu được thói quen ăn uống dài hạn của mình thay vì chỉ nhìn từng bữa riêng lẻ.

#### Complexity Assessment US-4.1

- Screens: 1 màn hình + 1 empty state (`SCR_DASH_001` Dashboard, `SCR_DASH_001_Empty`) → S
- Business rules: Many — aggregate 4 macro theo 3 khung thời gian (ngày/tuần/tháng), so sánh với `daily_goals` **ở tầng ứng dụng** (không có FK — `schema.md` §3), phân bổ theo `meal_type`, empty state riêng khi chưa cấu hình DailyGoal → L
- External integrations: 0, nhưng **cần chọn thư viện chart lần đầu** cho dự án → M
- **Result: Medium → Chain E rút gọn.** Logic aggregation nhiều nhưng đều là tính toán cục bộ trên dữ liệu đã có; `daily_goals` đã sẵn sàng từ US-6.2 (done).

---

## User Story Tasks

| ID          | Task                                     | Type | Mode | Output                                                                    | Status     | Depends On             | Reviewer | AI Est (h) | Est (h) |
| ----------- | ---------------------------------------- | ---- | ---- | ------------------------------------------------------------------------- | ---------- | ---------------------- | -------- | ---------- | ------- |
| US-2.1-SPEC | US Specification (AI pipeline + persist) | Spec | AI   | `docs/spec/US-spec/US-2.1_spec.md` + sửa `docs/database/schema.md` (OI-1) | 🆕 new     | -                      | -        | 4.5        | 8       |
| US-2.1-FE   | Frontend implementation (RN)             | Code | AI   | `frontend/src/features/meals/` + AIServiceClient thật                     | 🚫 blocked | US-2.1-SPEC            | -        | 8          | 16      |
| US-2.2-SPEC | US Specification (re-prompt)             | Spec | AI   | `docs/spec/US-spec/US-2.2_spec.md`                                        | 🚫 blocked | US-2.1-SPEC            | -        | 2          | 4       |
| US-2.2-FE   | Frontend implementation (RN)             | Code | AI   | `frontend/src/features/meals/` (RepromptInput)                            | 🚫 blocked | US-2.2-SPEC, US-2.1-FE | -        | 4          | 8       |
| US-3.1-SPEC | US Specification (meal list)             | Spec | AI   | `docs/spec/US-spec/US-3.1_spec.md`                                        | 🆕 new     | -                      | -        | 0.5        | 2       |
| US-3.1-FE   | Frontend implementation (RN)             | Code | AI   | `frontend/src/features/history/`                                          | 🚫 blocked | US-3.1-SPEC, US-2.1-FE | -        | 2          | 4       |
| US-4.1-SPEC | US Specification (dashboard aggregation) | Spec | AI   | `docs/spec/US-spec/US-4.1_spec.md`                                        | 🆕 new     | -                      | -        | 2          | 4       |
| US-4.1-FE   | Frontend implementation (RN + chart lib) | Code | AI   | `frontend/src/features/dashboard/`                                        | 🚫 blocked | US-4.1-SPEC, US-2.1-FE | -        | 4          | 8       |

> `Est (h)` do PM điền 2026-07-27, đã sync sang tracking + `us-tasks/` bằng `/sync-est 2`.
> Tổng `AI Est` = **27h** (`US-2.1-SPEC` +0.5h so với bảng chuẩn Large: gánh thêm việc sửa `schema.md` theo OI-1).
> Tổng `Est (h) — Traditional` = **54h** (SPEC 18h + FE 36h).

---

## Dependency Diagram

```text
  Tầng 1 (🆕 new)        Tầng 2                  Tầng 3
  ─────────────────      ──────────────────      ──────────────────

  US-2.1-SPEC ─────────► US-2.1-FE ────────────┬─► US-2.2-FE ◄── US-2.2-SPEC
       │                  (nút thắt)           │
       └───────────────► US-2.2-SPEC ──────────┼─► US-3.1-FE ◄── US-3.1-SPEC
                                               │
  US-3.1-SPEC ─────────────────────────────────┼─► US-4.1-FE ◄── US-4.1-SPEC
                                               │
  US-4.1-SPEC ─────────────────────────────────┘
```

Đọc theo tầng:

- **Tầng 1** — 3 task `SPEC` không phụ thuộc gì, chạy được ngay ngày 1.
- **Tầng 2** — `US-2.1-FE` (chờ `US-2.1-SPEC`) và `US-2.2-SPEC` (chờ `US-2.1-SPEC`).
- **Tầng 3** — cả 3 task `FE` còn lại, mỗi task chờ **2 thứ**: `SPEC` của chính nó **và** `US-2.1-FE`.

`US-2.1-FE` là điểm hội tụ duy nhất — mọi thứ ở tầng 3 đều đi qua nó.

## Critical Path

`US-2.1-SPEC → US-2.1-FE → {US-2.2-FE, US-3.1-FE, US-4.1-FE}` — **US-2.1 là nút thắt của toàn Sprint 2**.

Lý do: `US-2.1-FE` là task duy nhất dựng `AIServiceClient` thật và `MealRepository` ghi xuống bảng `meals`. Không có row nào trong `meals` thì `US-3.1` không có gì để list và `US-4.1` không có gì để aggregate; không có `AIServiceClient` thì `US-2.2` không gửi được re-prompt.

Về effort, chuỗi `US-2.1` (12h AI Est) dài gấp đôi chuỗi dài thứ hai (`US-2.2`, 6h) — và nó nằm ở đầu, nên mọi chậm trễ của `US-2.1` đẩy thẳng vào ngày kết thúc sprint.

## Ready to Start Now

| ID          | Task                                     | Type |
| ----------- | ---------------------------------------- | ---- |
| US-2.1-SPEC | US Specification (AI pipeline + persist) | Spec |
| US-3.1-SPEC | US Specification (meal list)             | Spec |
| US-4.1-SPEC | US Specification (dashboard aggregation) | Spec |

> `US-2.2-SPEC` **không** nằm trong nhóm này dù là task Spec: nó mô tả cùng màn hình `SCR_AI_002` (MealResult) với `US-2.1-SPEC`. Viết song song hai spec cho cùng một màn hình chính là dạng lỗi CR-001 Gap 2 đã gặp (hai màn hình do AI viết với cùng bộ rules vẫn lệch nhau) — nên `US-2.2-SPEC` chờ `US-2.1-SPEC` done rồi viết tiếp lên nền đã chốt.

## US Dependency Map

### Business Flow Diagram

```text
[Sprint 1 — done]
US-1.1 (ảnh) ─┐
US-1.2 (voice)─┼─► US-2.1 (AI bóc tách + lưu Meal) ─┬─► US-2.2 (re-prompt sửa kết quả)
US-1.3 (text) ─┘              │                     │
                              │                     ├─► US-3.1 (danh sách theo ngày)
                              │                     │
US-6.2 (DailyGoal — done) ────┴─────────────────────┴─► US-4.1 (Dashboard tiến độ)

[Ngoài Sprint 2]
US-3.2 (chi tiết bữa ăn) ── 🚫 blocked, chờ US-3.1 + US-2.2
US-5.1 (AI Coach)        ── 🚫 blocked, chờ US-4.1
```

### Data Flow Analysis

| US     | Tạo Data                                                                                 | Consume Data từ                                 | Domain        |
| ------ | ---------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------- |
| US-2.1 | `meals` row (`food_name`, 4 macro, `ai_feedback`, `meal_type`, `logged_at`, `image_uri`) | Input ảnh/voice/text từ US-1.1/1.2/1.3 (done)   | AI Processing |
| US-2.2 | `meals` row đã cập nhật ở giai đoạn draft (xem OI-1)                                     | Kết quả bóc tách của US-2.1                     | AI Processing |
| US-3.1 | -                                                                                        | `meals` (US-2.1)                                | Meal History  |
| US-4.1 | -                                                                                        | `meals` (US-2.1) + `daily_goals` (US-6.2, done) | Analytics     |

### US Priority & Dependency Table

| US     | Priority | Depends On (US) | Reason                                                                        | Parallel?  |
| ------ | -------- | --------------- | ----------------------------------------------------------------------------- | ---------- |
| US-2.1 | P0       | -               | Dependency US-1.1/1.2/1.3 đã done; tạo `meals` row — nguồn data của cả sprint | ✅ Yes     |
| US-2.2 | P1       | US-2.1          | Dùng chung màn MealResult + `AIServiceClient` của US-2.1                      | ⚠️ Partial |
| US-3.1 | P1       | US-2.1          | Không có `meals` row thì không có gì để list                                  | ⚠️ Partial |
| US-4.1 | P1       | US-2.1          | Aggregate trên `meals`; `daily_goals` đã sẵn từ US-6.2                        | ⚠️ Partial |

> ⚠️ Partial = task `SPEC` chạy song song được, task `FE` phải chờ `US-2.1-FE`.

## Cross-US Task Dependencies

| Task        | Depends on (other US) | Reason                                                                                                      |
| ----------- | --------------------- | ----------------------------------------------------------------------------------------------------------- |
| US-2.2-SPEC | US-2.1-SPEC           | Cùng mô tả màn `SCR_AI_002` (MealResult) — tránh hai spec lệch nhau cho cùng một màn (bài học CR-001 Gap 2) |
| US-2.2-FE   | US-2.1-FE             | Dùng lại `AIServiceClient` và màn MealResult do US-2.1-FE dựng                                              |
| US-3.1-FE   | US-2.1-FE             | Dùng lại `MealRepository`; nếu tự dựng repository riêng sẽ có hai đường ghi/đọc `meals` song song           |
| US-4.1-FE   | US-2.1-FE             | Aggregate qua `MealRepository`; `meal_type` do `US-2.1-FE` suy từ `logged_at` lúc persist (OI-2)            |

---

## Open Items — đã chốt (PM, 2026-07-27)

Ba mâu thuẫn/thiếu sót **có thật** giữa các tài liệu nền, phát hiện khi làm breakdown và đã được PM quyết ngay trong buổi planning. `US-2.1-SPEC` có nhiệm vụ **ghi các quyết định này thành spec**, không phải mở lại tranh luận.

| ID   | Vấn đề                                       | Quyết định                                                                                     | Thực thi ở                        |
| ---- | -------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------- |
| OI-1 | Bữa ăn được lưu **trước hay sau** re-prompt? | **Prompt đầu tiên tạo record; mỗi lần re-prompt `UPDATE` lại record đó.**                      | `US-2.1-SPEC` (+ sửa `schema.md`) |
| OI-2 | `meal_type` lấy từ đâu?                      | **Hệ thống tự suy từ `logged_at` theo khung giờ.** Người dùng không nhập gì, không có UI chọn. | `US-2.1-SPEC`                     |
| OI-3 | Ngưỡng độ chính xác AI                       | **MVP không đặt ngưỡng.** Đóng open item, không để `[PENDING]` treo tiếp.                      | `US-2.1-SPEC`                     |

### OI-1 — Hệ quả và việc phải làm

Quyết định này khớp US-2.1 AC-2 (lỗi mạng → không tạo record) và **gỡ luôn** mâu thuẫn ở US-3.2 AC-2 ("sửa bữa ăn đã log chỉ qua re-prompt") — AC đó vô nghĩa nếu `meals` bất biến, nay chạy được.

Nhưng nó phủ định trực tiếp lý do thiết kế đang ghi trong `schema.md` §2: _"Bữa ăn bất biến (immutable) sau khi lưu… re-prompt chỉ xảy ra ở giai đoạn draft trước khi lưu"_. Vậy `US-2.1-SPEC` phải sửa `schema.md`:

1. Thêm cột `updated_at` (TEXT, Not Null, ISO-8601 UTC) vào bảng `meals`.
2. Xoá đoạn rationale "Không có `updated_at`" ở §2, thay bằng lý do mới.
3. Cập nhật self-check #3 ở §4 (`meals` nay **có** UPDATE).

Không mở CR. Theo Foundation Iteration Rules (`.claude/skills/task-planning/SKILL.md`), đây là additive + minor fix trên foundation doc → owner US đang làm tự sửa. Cơ chế CR dành cho việc sửa spec/code của US **đã done**; `US-2.1-SPEC` chưa từng chạy nên không có spec nào cần CR addendum.

Nhánh còn lại `US-2.1-SPEC` phải chốt: **re-prompt thất bại thì sao?** Đề xuất giữ nguyên giá trị cũ + báo lỗi, cùng nguyên tắc với AC-2.

### OI-2 — Vì sao suy từ giờ thay vì bỏ hẳn

Ba lựa chọn còn lại đều đắt hơn: "để rỗng" vi phạm `NOT NULL`; "người dùng update sau" mâu thuẫn US-3.2 AC-2 (không có sửa tay) và cần màn hình mới; "bỏ hẳn cột" tốn 3 thay đổi tài liệu (schema + US-4.1 AC-1 + BR7.1) và mất tính năng phân bổ trên dashboard.

Suy từ `logged_at` không cần thay đổi tài liệu nào: schema giữ nguyên, US-4.1 AC-1 vẫn đúng, US-3.2 AC-2 vẫn đúng, và người dùng không phải thao tác thêm — khớp PRD §1 ("tốc độ và sự đơn giản là kim chỉ nam").

`US-2.1-SPEC` chốt khung giờ cụ thể. Gợi ý khởi điểm (BR mới, đặt tên trong spec):

| Khung giờ (local) | `meal_type` |
| ----------------- | ----------- |
| 04:00 – 10:30     | `breakfast` |
| 10:30 – 14:30     | `lunch`     |
| 14:30 – 21:00     | `dinner`    |
| còn lại           | `snack`     |

⚠️ Dùng giờ **địa phương của thiết bị** để phân loại, dù `logged_at` lưu UTC — nếu phân loại theo UTC thì người dùng ở GMT+7 sẽ thấy bữa tối bị xếp thành bữa sáng. Đây là lỗi dễ mắc và không có test nào bắt được (không có task IT).

Giới hạn đã chấp nhận: ăn lệch giờ sẽ bị phân loại sai. Chấp nhận được vì phân bổ này chỉ là biểu đồ tham khảo trên dashboard, không ảnh hưởng tổng macro so với DailyGoal.

### OI-3 — Vì sao đóng thay vì tìm số

PRD §10 mục 1 xếp đây là **success metric** (owner User/BA), không phải requirement kỹ thuật — nó không đổi một dòng code nào. Dự án không có test infra (ADR-009) nên không có cách đo, và PRD §1 đã tự định vị MVP cho người dùng phổ thông "ưu tiên tốc độ hơn độ chính xác tuyệt đối" — đặt ngưỡng sẽ mâu thuẫn với chính định vị đó.

`US-2.1-SPEC` ghi rõ "MVP không đặt ngưỡng chính xác AI" và gỡ nhãn "cần làm rõ trước khi viết US Spec cho US-2.1" ở `UserStories.md` §2, để nó không nổi lên như blocker giả ở lần đọc sau.

---

## Sprint Notes & Recommendations

1. **Parallel US**: Chỉ 3 task `SPEC` (US-2.1, US-3.1, US-4.1) chạy song song được ngay từ ngày 1. Sprint này **tuần tự hơn Sprint 1 rất nhiều** — Sprint 1 có 5 US độc lập hoàn toàn, Sprint 2 có 3/4 US treo vào một task duy nhất.
2. **Sequential US**: `US-2.2`, `US-3.1`, `US-4.1` đều chờ `US-2.1-FE`. Nếu `US-2.1-FE` (8h AI Est, task lớn nhất từ trước tới nay của dự án) trượt, cả ba trượt theo.
3. **Carry-over risk — cao hơn Sprint 1**: Ứng viên cắt đầu tiên là **US-4.1** (Should Have, priority thấp nhất, và là US duy nhất không nằm trên core loop log → xem → sửa). Cắt US-4.1 không làm hỏng US nào khác trong sprint; nó chỉ tiếp tục chặn US-5.1 vốn đã blocked.
4. **Không có Foundation task**: `frontend/` đã scaffold xong ở Sprint 1 (`FOUND-RN-SETUP` done), gồm cả skeleton `AIServiceClient`, `SqliteMealDataSource`, `ImageFileDataSource`. `US-2.1-FE` là task biến các skeleton này thành code chạy thật, không phải dựng lại.
5. **Chọn thư viện chart (US-4.1)**: Dự án chưa có chart library. Theo `.claude/rules/security.md`, phải kiểm tra package còn được maintain, >1000 downloads/tuần, và chạy `pnpm audit` trước khi commit. Nếu `US-4.1-SPEC` chốt được là dashboard chỉ cần progress bar / stacked bar đơn giản thì cân nhắc tự vẽ bằng component có sẵn, tránh thêm dependency.
6. **One module, one source**: `US-2.1-FE` dựng `AIServiceClient` mà 2 US khác dùng lại — đúng dạng tình huống mà `CLAUDE.md` §"One module, one source" cảnh báo. Nếu review phát hiện `US-2.2-FE` tự gọi AI theo đường khác, thêm entry vào `no-restricted-imports` trong `frontend/eslint.config.js` **trước**, rồi mới ghi vào bảng convention.
7. **Verification gap (nhắc lại)**: Không có task `TC`/`IT` trong sprint. Reviewer là lớp kiểm soát duy nhất — xem khuyến nghị bù đắp ở phần Stack & Chain Adaptation Note.

---

## Change Log

| Date       | Version | Description                                                                                                                                                                                                                                                                                                                                                                                |
| ---------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-07-27 | 1.0     | Khởi tạo Sprint 2 planning — 4 US (US-2.1 L, US-2.2 M, US-3.1 S, US-4.1 M), chain E rút gọn `SPEC → FE` (bỏ TC/IT theo quyết định PM), 8 task, ghi nhận 3 Open Item                                                                                                                                                                                                                        |
| 2026-07-27 | 1.1     | **PM chốt cả 3 Open Item**: OI-1 = prompt đầu tạo record / re-prompt UPDATE (kéo theo `US-2.1-SPEC` phải sửa `schema.md` thêm `updated_at`, không mở CR — Foundation Iteration Rules); OI-2 = suy `meal_type` từ `logged_at` theo khung giờ **local**, không có UI chọn; OI-3 = MVP không đặt ngưỡng chính xác AI, đóng open item. `US-2.1-SPEC` AI Est 4h → 4.5h; tổng sprint 26.5h → 27h |
