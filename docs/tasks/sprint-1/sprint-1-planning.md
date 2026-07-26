# Task Breakdown: NutriAITracker - Sprint 1

> Generated: 2026-07-24

## ⚠️ Stack Adaptation Note

Bộ template/skill mặc định của repo (`task-breakdown-tmp.yaml`, chain A/B/C) giả định kiến trúc có Backend riêng (FastAPI) + Frontend web (Vite). NutriAITracker thực tế là **mobile client-only** (React Native/Expo, MVP Phase 1→3) — không có backend thuộc dự án, không có automated test infra (ADR-002, ADR-009, xem `docs/infra/system-architecture.md`).

Breakdown dưới đây áp dụng điều chỉnh sau cho toàn bộ Sprint 1:

- **Chain E (UI-Only): `SPEC → FE → TC → IT`** dùng cho TẤT CẢ 5 US, bất kể complexity S/M — không có task API/BE vì không có backend trong MVP.
- **IT = Manual**: MVP không có automated test infra (ADR-009) — `IT` là thực thi test case thủ công trên thiết bị/simulator, không phải code test tự động.
- **Foundation task mới `FOUND-RN-SETUP`**: chưa có source code project (chưa `npx create-expo-app`). Skill `setup` hiện tại giả định FastAPI + Vite nên **không dùng được** cho task này — dev tự khởi tạo project theo tech stack tại `system-architecture.md` §4. Đây là **blocker thực tế** cho toàn bộ `FE` tasks trong sprint (xem Critical Path).

## Sprint Summary

| Sprint | User Stories in Sprint | Total Tasks | Foundation Tasks | Ready to Start |
| ------ | ----------------------- | ------------ | ------------------ | ---------------- |
| 1      | 5                        | 21           | 1                   | 6                 |

## US Complexity Breakdown

| Complexity  | Count | Chain        | Avg Tasks/US |
| ----------- | ----- | ------------ | ------------- |
| Simple (S)  | 3     | E (UI-Only)  | 4             |
| Medium (M)  | 2     | E (UI-Only)  | 4             |

## Task Status Legend

| Status      | Symbol | Meaning                | Next Action                  |
| ----------- | ------ | ----------------------- | ------------------------------ |
| new         | 🆕     | Task mới khởi tạo       | Agent/Dev bắt đầu làm         |
| blocked     | 🚫     | Dependency chưa done    | Chờ dependency hoàn thành     |
| in_progress | 🔄     | Agent/Dev đang làm      | Agent/Dev hoàn thành          |
| review      | 👀     | Chờ human review        | Human reviewer approve/reject |
| done        | ✔️     | Human đã approve        | -                              |

---

## Foundation Task

| ID              | Task                                                 | Type       | Mode   | Output                                     | Status  | Depends On | Reviewer | AI Est (h) | Est (h) |
| --------------- | ----------------------------------------------------- | ---------- | ------ | -------------------------------------------- | ------- | ----------- | -------- | ----------- | ------- |
| FOUND-RN-SETUP  | Khởi tạo Expo (React Native) project scaffold          | Foundation | Manual | Source tree RN + config (Expo Router, TS)   | ✔️ done (2026-07-26)  | -           | -        | -           | 4       |

> **Note**: Skill `setup` đã được re-tool để hỗ trợ đúng stack RN/Expo (monorepo `frontend/`+`backend/`) — chạy qua `/setup`, không còn assumption FastAPI + Vite như ghi chú ban đầu. Đã scaffold xong `frontend/` (Expo Router, TS strict, NativeWind, React Native Paper, TanStack Query, i18n vi/en, data source skeletons); `pnpm typecheck`/`lint`/`format:check` pass, Metro bundler khởi động không lỗi. Mọi task `*-FE` bên dưới đã unblocked.

---

## Epic 1: Ghi Nhận Bữa Ăn

### US-1.1: Log bữa ăn bằng ảnh

**Complexity: M** | **Chain: E (UI-Only)**

> As a Người dùng cuối, I want chụp ảnh món ăn hoặc chọn ảnh có sẵn từ thư viện để ghi nhận một bữa ăn, so that tôi không phải tự nhập thủ công thông tin dinh dưỡng của bữa ăn đó.

#### Complexity Assessment US-1.1

- Screens: 1 (Meal Capture) → S
- API endpoints: 0 (client-only, không tính chain vì không có backend project)
- Business rules: Some (nén ảnh trước khi gửi xử lý, hủy thao tác không tạo bữa ăn) → M
- External integration: 0 ở mức US này (nén ảnh là local lib; gọi AI provider thuộc US-2.1) → S
- **Result: Medium → Chain E** (device integration camera + gallery + compression)

### US-1.2: Log bữa ăn bằng giọng nói

**Complexity: M** | **Chain: E (UI-Only)**

> As a Người dùng cuối, I want mô tả bữa ăn của mình bằng giọng nói, so that tôi ghi nhận được bữa ăn nhanh chóng mà không cần gõ chữ hoặc chụp ảnh.

#### Complexity Assessment US-1.2

- Screens: 1 (Meal Voice Capture) → S
- Business rules: Some (thu âm, hủy giữa chừng) → M
- External integration: 0 ở mức US này (ghi âm local; transcribe/hiểu thuộc US-2.1) → S
- **Result: Medium → Chain E** (device integration ghi âm + trạng thái recording/cancel)

### US-1.3: Log bữa ăn bằng nhập text

**Complexity: S** | **Chain: E (UI-Only)**

> As a Người dùng cuối, I want gõ mô tả bữa ăn bằng chữ, so that tôi vẫn ghi nhận được bữa ăn khi việc chụp ảnh hoặc dùng giọng nói không phù hợp.

#### Complexity Assessment US-1.3

- Screens: 1 (Meal Text Capture) → S
- Business rules: None đáng kể (chỉ validate rỗng) → S
- **Result: Simple → Chain E**

---

## Epic 6: Settings

### US-6.1: Chuyển đổi ngôn ngữ ứng dụng

**Complexity: S** | **Chain: E (UI-Only)**

> As a Người dùng cuối, I want chuyển đổi ngôn ngữ hiển thị giữa tiếng Việt và tiếng Anh, so that tôi sử dụng ứng dụng bằng ngôn ngữ tôi thấy thoải mái nhất.

#### Complexity Assessment US-6.1

- Screens: 1 (Settings — đã có trong screen-list) → S
- Business rules: None đáng kể (persist + apply toàn app) → S
- **Result: Simple → Chain E** (bao gồm setup i18n infra lần đầu trong task FE, vì đây là US đầu tiên chạm i18n)

### US-6.2: Thiết lập DailyGoal thủ công

**Complexity: S** | **Chain: E (UI-Only)**

> As a Người dùng cuối, I want tự nhập và chỉnh sửa mục tiêu Calories, Protein, Fat, Carbs hằng ngày của mình, so that tôi có một mốc để dashboard so sánh tiến độ ăn uống của tôi.

#### Complexity Assessment US-6.2

- Screens: 1 (Settings — form DailyGoal) → S
- Business rules: Some (tạo mới vs cập nhật, reject giá trị âm/không phải số) → M (borderline)
- **Result: Simple → Chain E** (1 màn hình, validation field-level, không có multi-step flow)

---

## User Story Tasks

| ID          | Task                                | Type | Mode   | Output                                                       | Status      | Depends On                         | Reviewer | AI Est (h) | Est (h) |
| ----------- | ------------------------------------ | ---- | ------ | --------------------------------------------------------------- | ------------ | ------------------------------------ | -------- | ----------- | ------- |
| US-1.1-SPEC | US Specification                     | Spec | AI     | `docs/spec/US-spec/US-1.1_spec.md`                              | ✔️ done      | -                                     | -        | 2           | 2       |
| US-1.1-FE   | Frontend implementation (RN)         | Code | AI     | RN screen module (path xác định sau FOUND-RN-SETUP)             | 🚫 blocked   | US-1.1-SPEC, FOUND-RN-SETUP          | -        | 4           | 4       |
| US-1.1-TC   | Testcase design (design-it)          | Test | AI     | `test/testcase/sprint-1/IT/US-1.1_it.md`                        | 🚫 blocked   | US-1.1-FE                            | -        | 2           | 2       |
| US-1.1-IT   | Integration test execution (manual)  | Test | Manual | Kết quả thực thi ghi vào `sprint-1-tracking.md`                  | 🚫 blocked   | US-1.1-TC                            | -        | 2           | 2       |
| US-1.2-SPEC | US Specification                     | Spec | AI     | `docs/spec/US-spec/US-1.2_spec.md`                              | ✔️ done      | -                                     | -        | 2           | 2       |
| US-1.2-FE   | Frontend implementation (RN)         | Code | AI     | RN screen module (path xác định sau FOUND-RN-SETUP)             | 🚫 blocked   | US-1.2-SPEC, FOUND-RN-SETUP          | -        | 4           | 4       |
| US-1.2-TC   | Testcase design (design-it)          | Test | AI     | `test/testcase/sprint-1/IT/US-1.2_it.md`                        | 🚫 blocked   | US-1.2-FE                            | -        | 2           | 2       |
| US-1.2-IT   | Integration test execution (manual)  | Test | Manual | Kết quả thực thi ghi vào `sprint-1-tracking.md`                  | 🚫 blocked   | US-1.2-TC                            | -        | 2           | 2       |
| US-1.3-SPEC | US Specification                     | Spec | AI     | `docs/spec/US-spec/US-1.3_spec.md`                              | ✔️ done      | -                                     | -        | 0.5         | 0.5     |
| US-1.3-FE   | Frontend implementation (RN)         | Code | AI     | RN screen module (path xác định sau FOUND-RN-SETUP)             | 🚫 blocked   | US-1.3-SPEC, FOUND-RN-SETUP          | -        | 2           | 2       |
| US-1.3-TC   | Testcase design (design-it)          | Test | AI     | `test/testcase/sprint-1/IT/US-1.3_it.md`                        | 🚫 blocked   | US-1.3-FE                            | -        | 0.5         | 0.5     |
| US-1.3-IT   | Integration test execution (manual)  | Test | Manual | Kết quả thực thi ghi vào `sprint-1-tracking.md`                  | 🚫 blocked   | US-1.3-TC                            | -        | -           | 1       |
| US-6.1-SPEC | US Specification                     | Spec | AI     | `docs/spec/US-spec/US-6.1_spec.md`                              | ✔️ done      | -                                     | -        | 0.5         | 0.5     |
| US-6.1-FE   | Frontend implementation (RN, i18n)   | Code | AI     | RN screen module + i18n infra (path xác định sau FOUND-RN-SETUP)| 🚫 blocked   | US-6.1-SPEC, FOUND-RN-SETUP          | -        | 2           | 3       |
| US-6.1-TC   | Testcase design (design-it)          | Test | AI     | `test/testcase/sprint-1/IT/US-6.1_it.md`                        | 🚫 blocked   | US-6.1-FE                            | -        | 0.5         | 0.5     |
| US-6.1-IT   | Integration test execution (manual)  | Test | Manual | Kết quả thực thi ghi vào `sprint-1-tracking.md`                  | 🚫 blocked   | US-6.1-TC                            | -        | -           | 1       |
| US-6.2-SPEC | US Specification                     | Spec | AI     | `docs/spec/US-spec/US-6.2_spec.md`                              | ✔️ done      | -                                     | -        | 0.5         | 0.5     |
| US-6.2-FE   | Frontend implementation (RN)         | Code | AI     | RN screen module (path xác định sau FOUND-RN-SETUP)             | 🚫 blocked   | US-6.2-SPEC, FOUND-RN-SETUP          | -        | 2           | 2       |
| US-6.2-TC   | Testcase design (design-it)          | Test | AI     | `test/testcase/sprint-1/IT/US-6.2_it.md`                        | 🚫 blocked   | US-6.2-FE                            | -        | 0.5         | 0.5     |
| US-6.2-IT   | Integration test execution (manual)  | Test | Manual | Kết quả thực thi ghi vào `sprint-1-tracking.md`                  | 🚫 blocked   | US-6.2-TC                            | -        | -           | 1       |

---

## Dependency Diagram

```text
FOUND-RN-SETUP ──────────────────────────────┐
                                              │
US-1.1-SPEC ──┐                              ├──► US-1.1-FE ──► US-1.1-TC ──► US-1.1-IT
US-1.2-SPEC ──┤                              ├──► US-1.2-FE ──► US-1.2-TC ──► US-1.2-IT
US-1.3-SPEC ──┼── (mỗi FE cần cả SPEC riêng  ├──► US-1.3-FE ──► US-1.3-TC ──► US-1.3-IT
US-6.1-SPEC ──┤    của US đó + setup chung) ─┤──► US-6.1-FE ──► US-6.1-TC ──► US-6.1-IT
US-6.2-SPEC ──┘                              └──► US-6.2-FE ──► US-6.2-TC ──► US-6.2-IT
```

## Critical Path

`FOUND-RN-SETUP → US-x.x-FE → US-x.x-TC → US-x.x-IT` — **FOUND-RN-SETUP là nút thắt của toàn sprint**: cho tới khi project scaffold tồn tại, không có `FE` task nào chạy được dù `SPEC` đã done. Trong 5 chuỗi US, `US-1.1`/`US-1.2` (Medium) có tổng AI Est dài nhất (10h) nên là critical path về mặt effort.

## Ready to Start Now

| ID              | Task                          | Type       |
| --------------- | ------------------------------ | ---------- |
| FOUND-RN-SETUP  | Khởi tạo Expo project scaffold | Foundation |
| US-1.1-SPEC     | US Specification                | Spec       |
| US-1.2-SPEC     | US Specification                | Spec       |
| US-1.3-SPEC     | US Specification                | Spec       |
| US-6.1-SPEC     | US Specification                | Spec       |
| US-6.2-SPEC     | US Specification                | Spec       |

## US Dependency Map

### Business Flow Diagram

```text
US-1.1 (Log ảnh)  ─┐
US-1.2 (Log voice) ─┼─► [Sprint sau] US-2.1 (AI Processing — hiện 🚫 blocked, chưa vào sprint)
US-1.3 (Log text) ─┘

US-6.1 (Ngôn ngữ)   — độc lập, không liên quan Epic 1
US-6.2 (DailyGoal)  — độc lập, chuẩn bị data cho US-4.1 Dashboard (sprint sau)
```

### Data Flow Analysis

| US     | Tạo Data                                    | Consume Data từ | Domain        |
| ------ | --------------------------------------------- | ------------------ | ------------- |
| US-1.1 | Ảnh input đã nén (chưa persist Meal)          | -                   | Meal Logging  |
| US-1.2 | Bản ghi âm input (chưa persist Meal)          | -                   | Meal Logging  |
| US-1.3 | Text input (chưa persist Meal)                | -                   | Meal Logging  |
| US-6.1 | App locale setting (local storage)            | -                   | Settings      |
| US-6.2 | `DailyGoal` entity                            | -                   | Settings      |

### US Priority & Dependency Table

| US     | Priority | Depends On (US) | Reason                                            | Parallel? |
| ------ | -------- | ----------------- | ---------------------------------------------------- | --------- |
| US-1.1 | P0       | -                  | Input method độc lập, không cần entity từ US khác   | ✅ Yes    |
| US-1.2 | P0       | -                  | Input method độc lập                                | ✅ Yes    |
| US-1.3 | P0       | -                  | Input method độc lập                                | ✅ Yes    |
| US-6.1 | P0       | -                  | Domain Settings, độc lập với Epic 1                 | ✅ Yes    |
| US-6.2 | P0       | -                  | Domain Settings, độc lập với Epic 1 và US-6.1        | ✅ Yes    |

## Cross-US Task Dependencies

| Task          | Depends on (other US)      | Reason                                                                                 |
| ------------- | ----------------------------- | ------------------------------------------------------------------------------------- |
| US-2.1-* (Sprint sau, ngoài phạm vi Sprint 1) | US-1.1-FE / US-1.2-FE / US-1.3-FE (any one) | US-2.1 (AI Processing) cần output đầu vào từ ít nhất 1 trong 3 input method — hiện `🚫 blocked` trong backlog, chưa đưa vào sprint nào |

> Không có cross-US task dependency nào **trong nội bộ Sprint 1** — 5 US hoàn toàn độc lập với nhau.

## Sprint Notes & Recommendations

1. **Parallel US**: Cả 5 US có thể chạy song song hoàn toàn — khác domain (Meal Logging vs Settings), không share entity trong phạm vi sprint này.
2. **Sequential US**: Không có — chỉ ràng buộc nội bộ mỗi chuỗi `SPEC → FE → TC → IT`.
3. **Parallel Code**: Không áp dụng BE ‖ FE (không có BE trong MVP). Trong mỗi US, `FE` là owner duy nhất của phần code.
4. **Carry-over risk**:
   - `FOUND-RN-SETUP` chưa có ETA — nếu chậm, toàn bộ 5 `FE` task carry-over sang Sprint 2.
   - `US-1.1`/`US-1.2`/`US-1.3` output (ảnh/voice/text đã capture) chưa thể test full round-trip (chưa có AI xử lý thật vì US-2.1 ngoài sprint) — `TC`/`IT` của 3 US này chỉ verify được UI capture/cancel flow, KHÔNG verify được kết quả AI. Ghi rõ giới hạn này trong từng file `test/testcase/sprint-1/IT/US-1.x_it.md`.
5. **Foundation reuse**: PRD, System Architecture, DB Schema, Screen List, Business Flows đã hoàn thành ở Basic Design — không cần thêm foundation doc task, chỉ cần `FOUND-RN-SETUP` (code scaffold, khác loại với basic-design docs).
6. **Complexity notes**: US-6.2 đánh giá Simple dù có validation nhiều field — re-assess thành Medium nếu SPEC phát hiện thêm business logic (ví dụ: liên kết ngay với Dashboard).
7. **Toolchain gap (quan trọng)**: Khi thực thi các task `FE` bên dưới, KHÔNG dùng agent `frontend-developer`/`fullstack-implementer` hay skill `frontend-feature`/`setup` ở dạng mặc định — các skill này giả định React + Vite (web), không phải React Native/Expo. Cần re-tooling trước khi giao AI thực thi code thật; nếu chưa re-tool, giữ các task `FE` ở trạng thái chờ và chỉ chạy `SPEC`/`TC` (thuần document, không đụng code) trước.

---

## Change Log

| Date       | Version | Description                                                                 |
| ---------- | ------- | ---------------------------------------------------------------------------- |
| 2026-07-24 | 1.0     | Khởi tạo Sprint 1 planning — 5 US (US-1.1, US-1.2, US-1.3, US-6.1, US-6.2), Chain E cho toàn bộ, thêm Foundation task FOUND-RN-SETUP |
