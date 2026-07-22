---
name: IT-FE
description: 'Design manual integration tests for frontend components focusing on User Action → State Management → API Mock Integration → UI Rendering. Use when: (1) User mentions "integration test frontend", "test tích hợp FE", "manual test cho components", (2) User provides Epic/Stories needing frontend test cases, (3) Testing User Action → API call → State trigger → UI update flow, (4) Verifying state-UI consistency and components interaction on same screen, (5) Testing API mock setup with response → state mapping → UI rendering, (6) Checking error handling: API error → Error state → Error message display.'
---

# IT-FE

## Reference Files

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)

## 1. Overview

Thiết kế Integration Test Manual cho frontend components, tập trung vào tích hợp giữa các item trên màn hình, state management, và API integration với mock data. Test cases phải rõ ràng, đầy đủ và có thể thực thi bởi QC team.

Vai trò tư duy: Senior QC Manual với kinh nghiệm kiểm thử hệ thống enterprise. Khi sử dụng skill này phải:

- Tư duy theo góc độ tích hợp giữa các components trên cùng một màn hình
- Verify tính nhất quán giữa State và UI (UI hiển thị đúng state, state update khi có user action)
- Phát hiện lỗi mapping giữa API response (mock) và State, giữa State và UI
- Kiểm tra tương tác giữa các items/components trên màn hình (button click → form update, dropdown change → list filter)
- Đảm bảo hooks hoạt động đúng: gọi API mock → update state → update UI
- Focus vào điểm tích hợp giữa components, state và UI rendering

Hiểu rõ luồng dữ liệu: **User Action → State Update → UI Update**, và cách components tương tác với nhau qua hooks và API calls.

## 2. Usage

### Phase 1: Tạo Mock Data từ API Spec

Đọc API spec tại `docs/api/${api_name}/` và tạo mock data:

1. **Extract từ spec** (OpenAPI/Swagger format):
   - Endpoint URL, HTTP Method
   - Request parameters/body schema
   - Response schema (success + error cases)
   - Status codes
   - **ALL ERROR CODES** (extract danh sách đầy đủ, ví dụ: AUTH-001 đến AUTH-015)

2. **Tạo mock data variations** cho TẤT CẢ scenarios:
   - Happy path: response với status 200/201
   - Validation errors: 400 (với TẤT CẢ error codes)
   - Authentication errors: 401
   - Authorization errors: 403
   - Conflict errors: 409
   - Rate limiting: 429 (nếu có)
   - Server errors: 500 (phân biệt các loại: database error, email error, etc.)
   - **CRITICAL**: Tạo test case riêng cho TỪNG error code (đừng gộp chung)
   - Mock data structure phải khớp 100% với spec

3. **Document mock data trong test case**:
   - Endpoint, request params/body
   - Success response schema + example
   - Error response schema + example
   - Preconditions (màn hình state, mock setup)

### Phase 1.5: BR Analysis — BẮT BUỘC trước khi thiết kế test

**Không được bỏ qua bước này.** BR bị bỏ sót ở phase này sẽ không có TC cover.

1. **Extract tất cả BRs** từ US Spec §2 "Business Rules" — liệt kê đầy đủ theo ID (BR-USX.X-1, BR-USX.X-2, …)

2. **Phân loại từng BR** theo khả năng verify từ FE:
   - `FE-testable` — BR có thể verify trực tiếp qua UI: calendar disable, button state, form validation, conditional display, field ẩn/hiện
   - `BE-only` — BR logic thuần backend không có UI enforcement: routing approval rows, quota check server-side, async notification → ghi note, không cần TC FE
   - `Mixed` — BR có cả FE enforcement lẫn BE fallback validation → cần ≥2 TC: (a) FE block trước khi submit, (b) API error response khi FE bypass

3. **Output bảng BR mapping** (bắt buộc ghi vào đầu file output hoặc phần Setup):

   ```markdown
   | BR ID       | Mô tả ngắn                          | Loại    | TC FE cần tạo                          |
   | ----------- | ----------------------------------- | ------- | -------------------------------------- |
   | BR-USX.X-1  | Chỉ employee có lịch active...      | Mixed   | TC: form ẩn + API 404 fallback         |
   | BR-USX.X-8  | Lịch không cập nhật ngay khi submit | BE-only | Không cần TC FE                        |
   | BR-USX.X-12 | Routing approval rows theo ratio    | BE-only | Không cần TC FE                        |
   | BR-USX.X-13 | TM auto-approve step1 khi submit    | Mixed   | TC: modal step1 hiển thị auto-approved |
   ```

4. **Rule bắt buộc**: Mỗi BR `FE-testable` hoặc `Mixed` phải có ≥1 TC trong Coverage Summary table với BR ID ghi rõ trong cột "AC Cover". Sau khi viết xong tất cả TC, quét lại bảng BR mapping — mọi row `FE-testable`/`Mixed` chưa có TC tương ứng phải được bổ sung hoặc đánh dấu `[PENDING]`.

### Phase 1.6: Item & Rule Extraction — BẮT BUỘC trước khi viết TC

Bước này tạo checklist nội bộ — skill dùng để đối chiếu khi gen TC, không bắt buộc output thành bảng riêng.

**1a. Extract toàn bộ rows từ §8 Item Detail Mapping** trong US Spec:

- Đọc từng section (List, Detail, Form, Modal...) của §8
- Với mỗi row: ghi nhận Screen Item + API Field + phân loại:
  - `data` — field hiển thị giá trị từ API
  - `conditional` — ẩn/hiện theo điều kiện (state/role/data)
  - `format` — cần verify format cụ thể (date, label enum, phần trăm)
  - `computed` — tính từ nhiều field (ví dụ: "Tổng: XX%", badge count)
  - `static` — label/button tĩnh không có API mapping, không cần TC riêng
- Row loại `static` không bắt buộc TC riêng; tất cả loại còn lại **bắt buộc có TC**

**1b. Extract UI Rules từ AC và Notes trong spec**:

- Đọc từng AC item, mọi "Note" trong §8, §10 UI Rules nếu có
- Phân loại:
  - `conditional` — element ẩn/hiện theo state/role/data → bắt buộc TC
  - `format` — format ngày, số, label → bắt buộc verify trong TC data mapping
  - `null-fallback` — xử lý khi field null (initials, "—", ẩn hẳn) → bắt buộc TC
  - `interaction` — hành vi click/toggle/focus → bắt buộc TC
  - `visual-style` — màu/font thuần CSS không có logic ẩn/hiện → không bắt buộc TC riêng

**1c. Kết quả**: Có trong tay 2 danh sách nội bộ:

- Danh sách items từ §8 cần cover (loại `data`/`conditional`/`format`/`computed`)
- Danh sách UI rules cần cover (loại `conditional`/`format`/`null-fallback`/`interaction`)

**1d. Checklist extraction — BẮT BUỘC xác nhận trước khi sang TC Requirements list**:

- [ ] Đã list TẤT CẢ ACs trong US spec → có TC-REQ happy path cho từng AC
- [ ] Đã list TẤT CẢ §8 items loại `data/conditional/format/computed` → có TC-REQ cho từng item (hoặc gộp có chủ đích vào TC liên quan)
- [ ] Đã list TẤT CẢ UI rules loại `conditional/null-fallback/interaction` → có TC-REQ cho từng rule
- [ ] Đã list TẤT CẢ BRs FE-testable/Mixed từ Phase 1.5 → có TC-REQ riêng nếu chưa cover qua AC
- [ ] Đã list tất cả API mock error scenarios từ Phase 1 → có TC-REQ cho từng error type
- [ ] Đã list TẤT CẢ entry points vào màn hình (menu, URL, redirect) → có TC-REQ navigation cho từng entry point
- [ ] Đã list TẤT CẢ drawer/modal triggers + close actions → có TC-REQ cho open + close
- [ ] Đã list TẤT CẢ submit/action buttons → có TC-REQ cho success flow (state update, toast, không navigate)
- [ ] Đã list TẤT CẢ validation rules từng input field trong form (required, format, min/max, pattern, cross-field) → có TC-REQ validate **từng field riêng lẻ** (không được gộp nhiều field validation vào 1 TC)
- [ ] Đã kiểm tra từng UI item có spec Figma (nếu có) hoặc UI rules → có TC-REQ verify giao diện từng item (màu badge, icon, typography, trạng thái disabled/hover) theo đúng design

#### Output bắt buộc sau Phase 1.6: TC Requirements table

Sau khi hoàn thành checklist 1d, tạo TC Requirements table dưới dạng bảng markdown. **TC ID phải được đặt sẵn ở cột đầu tiên ngay khi gen bảng — trước khi viết bất kỳ TC nào.** Phase 3 viết TC theo đúng ID đã đặt — không được tự đổi số.

```markdown
## TC Requirements — US-X.X

| TC ID            | TC-REQ    | Mô tả                                                       | Loại       |
| ---------------- | --------- | ----------------------------------------------------------- | ---------- |
| IT-FE-X.X-001    | TC-REQ-01 | AC-1: Employee xem danh sách — API data → §8 item mapping   | happy-path |
| IT-FE-X.X-002    | TC-REQ-02 | AC-2: Submit form → toast + state update                    | happy-path |
| IT-FE-X.X-002    | TC-REQ-03 | AC-6: Gói non_fixed → nút "Đăng ký lịch" ẩn (gộp vào 002)   | happy-path |
| IT-FE-X.X-003    | TC-REQ-04 | Modal header: loại gói "Quota – X ngày/tuần" (format)       | §8-item    |
| IT-FE-X.X-003    | TC-REQ-05 | Modal header: khoảng tháng "MM/YYYY" (format) (gộp vào 003) | §8-item    |
| IT-FE-X.X-004    | TC-REQ-06 | Counter cập nhật khi chọn/bỏ chọn weekday (computed)        | §8-item    |
| IT-FE-X.X-005    | TC-REQ-07 | Calendar preview hiển thị ngay khi modal mở (conditional)   | §8-item    |
| IT-FE-X.X-006    | TC-REQ-08 | Anchor Day disabled + tooltip (BR-US12.4-3)                 | ui-rule    |
| IT-FE-X.X-007    | TC-REQ-09 | Nút submit disabled khi chưa chọn ngày (interaction)        | ui-rule    |
| IT-FE-X.X-008    | TC-REQ-10 | Click trigger → modal mở, API gọi (interaction)             | navigation |
| IT-FE-X.X-009    | TC-REQ-11 | Đóng modal X/Hủy → state reset                              | navigation |
| IT-FE-X.X-010    | TC-REQ-12 | Submit thành công → toast + modal đóng + nút ẩn             | navigation |
| IT-FE-X.X-011    | TC-REQ-13 | API 403 → error message trên modal                          | error      |
| IT-FE-X.X-012    | TC-REQ-14 | API 422 → error inline                                      | error      |
| IT-FE-X.X-013    | TC-REQ-15 | API 500 → modal disabled toàn bộ                            | error      |
| [PENDING: lý do] | TC-REQ-16 | BR-USX.X-Y chưa cover qua AC                                | br         |
```

**Quy tắc cột TC ID:**

- **Đặt TC ID ngay khi gen bảng** — đánh số tuần tự từ 001, nhóm thứ tự: happy path → navigation/action → ui-rule → §8-item → error → br
- Nếu nhiều TC-REQ gộp vào 1 TC: dùng cùng TC ID, thêm `(gộp vào NNN)` vào cột Mô tả của row phụ
- Nếu TC-REQ không viết được: ghi `[PENDING: lý do]` ở cột TC ID
- Phase 3 viết TC theo đúng TC ID đã đặt trong bảng — không tự đổi số

**1:1 Enforcement (Phase 3):** Sau khi viết xong tất cả TC, quét bảng — mọi row có `TC ID = [PENDING]` là gap chưa xử lý, phải thêm TC hoặc ghi rõ lý do không thể cover.

### Phase 2: Map TC Requirements → cấu trúc TC

Lấy TC Requirements list từ Phase 1.6. Với mỗi TC-REQ:

- Xác định **Preconditions**: mock data cần setup, screen state ban đầu
- Xác định **User Actions**: chuỗi thao tác người dùng
- Xác định **Expected Results**: state trigger + UI elements phải thay đổi
- Xác định **Figma Frame URL**: tra `screen-list.md` cột Figma URL cho màn hình tương ứng. Nếu TC cover nhiều frame → lấy frame chính. Nếu không có Figma → ghi `—`.
- Sắp xếp thứ tự: happy path → navigation/action → error/validation → conditional display → edge case

Trước khi viết test case, xác định rõ phạm vi:

**IN SCOPE**: Components integration trên cùng **1 màn hình hoặc 1 modal**, state trigger (KHÔNG viết giá trị cụ thể), hooks behavior (API mock → state → UI), user action → state → UI flow, error/validation handling, API response mapping

**OUT OF SCOPE**: Component logic chi tiết (Unit Test), backend/database (API Integration Test), E2E journey, performance/security, code implementation details, giá trị state cụ thể

**Ranh giới IT vs E2E — BẮT BUỘC tuân thủ**:

- IT case phải **dừng lại trong phạm vi 1 màn hình/modal** — không được vượt qua boundary này
- Bất kỳ flow nào dẫn đến **navigation/redirect sang trang khác** là E2E candidate, KHÔNG phải IT:
  - ❌ Token expired → redirect sang trang Login
  - ❌ Unauthorized role → redirect sang 403 page hoặc Dashboard
  - ❌ Submit form thành công → navigate sang màn hình khác
- Thay vào đó, IT chỉ verify **API error response + state update + message hiển thị trên màn hình hiện tại**:
  - ✅ API trả 401 → error state trigger → toast/banner hiển thị trên cùng màn hình
  - ✅ API trả 403 → error state trigger → message hiển thị, user vẫn ở màn hình hiện tại
- Các flow cross-screen phải được ghi vào mục **E2E Candidates** trong file IT output, không được viết thành IT test case

**Test Scenarios**: Happy path (user action → API success → state → UI), error (API error → error state → error message, FE validation → validation state → error display), edge cases (empty/loading states), components integration (component A change → component B update)

**Coverage**: User actions, API mock responses (success/error/empty/loading), state trigger → UI update, error/validation handling, components interaction

**BẮT BUỘC bổ sung 3 nhóm TC sau — skill KHÔNG được bỏ qua:**

**Nhóm A — Navigation/Access flow (luồng vào màn hình):**

- Mỗi entry point vào màn hình cần 1 TC: điều hướng qua menu, breadcrumb, deep link URL, redirect sau action
- Verify: đường dẫn điều hướng đúng, API queue/load được gọi tự động khi vào màn hình, params URL truyền đúng
- Verify drawer/modal: mở đúng khi click trigger, đóng đúng khi click X/nút Hủy/click ngoài, không có API call thừa
- **BẮT BUỘC**: Tên menu/breadcrumb/nút trong Steps phải lấy chính xác từ US Spec (tìm trong §3 Main Flow hoặc §10 UI Notes). **KHÔNG được viết chung chung** như "click vào menu tương ứng" hay "chọn mục tính năng" — phải ghi rõ label cụ thể, ví dụ: `Click vào menu **Đánh giá Hybrid**, chọn **Yêu cầu Hybrid đặc biệt**`. Nếu spec chưa định nghĩa label → ghi `[TBD — chờ BA confirm tên menu]` thay vì đoán.

**Nhóm B — UI Item & Rule Coverage (từ Phase 1.6):**

- Dựa trực tiếp vào danh sách items §8 và UI rules đã extract ở Phase 1.6 — không tự suy đoán thêm
- Sinh TC cho từng item loại `data`/`conditional`/`format`/`computed`; không được gộp chung quá nhiều items vào 1 TC nếu có nguy cơ bỏ sót verify
- Mỗi TC data sử dụng bảng mapping §4.1 — đọc từ trên xuống, trái sang phải, mỗi item 1 row
- TC `conditional`/`null-fallback`: verify rõ điều kiện trigger và trạng thái ẩn/hiện của element

**Nhóm C — Badge/visual state per status:**

- Với mỗi trạng thái khác nhau (pending/approved/rejected/disabled), sinh TC verify màu badge, dot indicator, button visibility theo đúng spec màu sắc (hex code)

### Phase 3: Viết test cases

#### See [templates/quality/testcase-it-fe-tmpl.yaml](../../templates/quality/testcase-it-fe-tmpl.yaml) for test case template and complete examples

#### 1:1 Enforcement — BẮT BUỘC trước khi kết thúc file

Đối chiếu lại TC Requirements list từ Phase 1.6:

- Mỗi TC-REQ phải có TC ID tương ứng đã được viết
- TC-REQ nào chưa có TC → **viết thêm TC ngay**
- Không thể cover (spec unclear, blocked) → ghi `[PENDING: lý do]` vào cuối file output
- Không được kết thúc file khi còn TC-REQ chưa có TC tương ứng hoặc lý do `[PENDING]`

### Phase 3.5: Sinh Coverage Summary — BẮT BUỘC sau Gap Check

Sau khi viết xong tất cả TC và Gap Check pass, sinh **Coverage Summary section** vào đầu file output (ngay sau BR Mapping Table, trước TC đầu tiên). Section này BẮT BUỘC có 3 bảng:

**Bảng 1 — Tổng quan:**

```markdown
| Metric                     | Số lượng |
| :------------------------- | :------: |
| Tổng số TC                 |    N     |
| High Priority              |    N     |
| Medium Priority            |    N     |
| Low Priority               |    N     |
| Happy Path                 |    N     |
| Error Path                 |    N     |
| UI State / Navigation      |    N     |
| SCR_XXX_001 (tên màn hình) |    N     |
| SCR_XXX_002 (tên màn hình) |    N     |
```

**Bảng 2 — Danh sách TC:**

```markdown
| TC ID       | Title | AC / BR          | Priority | Result |
| :---------- | :---- | :--------------- | :------: | :----- |
| TC_IT_FE_01 | ...   | BR-USX.X-1, AC-3 |   High   | -      |
```

Liệt kê đầy đủ tất cả TC theo thứ tự. Priority được phân loại:

- `High` — happy path chính, error path blocking, validation bắt buộc, form submit thành công
- `Medium` — edge case, optional interaction, empty state, navigation phụ
- `Low` — pagination, visual-only, non-critical edge case

**Bảng 3 — Coverage theo AC / BR:**

```markdown
| Nguồn      | TC cover         | Ghi chú    |
| :--------- | :--------------- | :--------- |
| BR-USX.X-1 | TC01, TC02       | Mô tả ngắn |
| AC-3       | TC01, TC02, TC19 | -          |
```

Chỉ liệt kê AC/BR có TC cover thực tế. BR loại `BE-only` không cần row trong bảng này.

### Phase 4: Review & Validate

#### See [references/checklists.md](references/checklists.md) for full review checklists

## 3. Tools

- Output: `test/testcase/IT/IT_FE/${story_id}.md` (ví dụ: `IT_FE/IT-US-1.1.md`, `IT_FE/IT-US-2.3.md`)
- **Primary input**: US Spec tại `docs/spec/US-spec/US-{id}_spec.md` — đọc file này TRƯỚC, chứa đủ AC + business rules + flow
- API Spec: `docs/api/${api_name}.md` — đọc để lấy request/response schema cho mock data
- **Fallback (chỉ khi US Spec chưa tồn tại)**: `docs/requirements/UserStories.md` — KHÔNG đọc file này nếu US Spec đã có

> **Token efficiency**: Luôn dùng `Read` tool để đọc trực tiếp từ file path — KHÔNG nhận nội dung file paste sẵn trong prompt. Nếu caller đã truyền nội dung spec vào prompt, bỏ qua và tự đọc lại từ đường dẫn gốc.

## 4. Output Format

Chỉ sinh Manual Test Case dưới dạng file Markdown. Ngôn ngữ: **Tiếng Việt có dấu đầy đủ** (bắt buộc — không được viết tắt hoặc bỏ dấu). Văn phong: Chuẩn tài liệu kiểm thử.

Mỗi test case bắt buộc phải thể hiện rõ:

- Tích hợp giữa ít nhất 2 thành phần (User Action-State, State-UI, API Mock-State-UI, Component A-Component B)
- Flow: User action → API call → State trigger → UI update
- Expected Results: State được trigger + Màn hình hiển thị đúng
- **KHÔNG viết giá trị state cụ thể** (state = true/false, state = "value")
- **API mock configuration (từ spec hoặc thiết kế)**
- **BẮT BUỘC document rõ nguồn gốc mock data (từ spec hay tự thiết kế)**

### 4.1 Data Mapping Tables — Quy tắc sử dụng

**Chỉ dùng bảng mapping** cho các TC có mục đích verify dữ liệu từ API response hiển thị đúng trên màn hình. Các TC khác (filter interaction, error handling, role visibility, navigation, visual style) dùng bullet đơn giản — không cần bảng.

#### TC nên có bảng mapping

- Initial render TC: dữ liệu aggregate (tab counts, badge counts) từ API → UI
- Card/row field display TC: từng field trong list item map sang UI element
- Detail panel TC: từng field trong response map sang panel element
- **Sub-section của detail panel/modal** khi section đó hiển thị API-mapped data (ví dụ: section "Kết quả Director" map `approvalFlow.director.*`, section "Approval Flow" map `approvalFlow.*`, status summary section map `data.status`). Mỗi field trong sub-section cần 1 row trong bảng mapping.

##### TC KHÔNG cần bảng mapping

- Filter/search interaction TC (chỉ cần verify query param gửi đúng)
- Error state TC (chỉ cần verify message hiển thị đúng)
- Role-based visibility TC (chỉ cần verify element hiển thị/ẩn)
- Navigation/routing TC
- Visual style TC (màu sắc, layout)

###### Format bảng mapping

```markdown
| Screen item        | API field         | Mock value     | Hiển thị                 |
| ------------------ | ----------------- | -------------- | ------------------------ |
| Tên field trên UI  | `data.field.path` | `"mock_value"` | Giá trị hiển thị         |
| Field không có API | —                 | —              | Giá trị tĩnh hoặc **Ẩn** |
```

- **Screen item**: tên label/element đúng theo Figma, đọc từ trên xuống dưới, trái sang phải
- **API field**: đường dẫn đầy đủ trong response JSON (ví dụ: `data.items[0].employee.accountName`)
- **Mock value**: giá trị cụ thể từ Mock Data Reference
- **Hiển thị**: text/format thực tế render trên UI (ví dụ: `20/03/2026`, **Active**, **Ẩn** kèm lý do)

**Tách bảng theo panel** khi detail panel có nhiều section:

- `**Header:**` — badge trạng thái, tiêu đề
- `**Body:**` — các field thông tin chính
- `**[Tên section]:**` — ví dụ: Luồng phê duyệt, Status Summary Banner

**Element không có API mapping** (button, static label, icon): ghi `—` ở cột API field và Mock value; chỉ điền Hiển thị.

###### See [references/examples.md](references/examples.md) for complete test case examples

## 5. Key Principles

1. **Integration Focus**: Test tích hợp ≥2 thành phần (User Action ↔ State ↔ UI, API Mock ↔ State ↔ UI, Component A ↔ Component B)
2. **State Behavior**: Mô tả state trigger + UI change, KHÔNG viết giá trị state cụ thể (state = value)
3. **API Mock Source**: Document rõ nguồn mock data (spec file path HOẶC thiết kế dựa trên User Story)
4. **Completeness**: Cover error/loading/empty states, validation, components interaction, all spec response codes
5. **Clarity**: Test case tự giải thích, preconditions rõ ràng, expected result: state trigger + UI change
6. **No Hallucination**: Mark [PENDING] nếu thông tin chưa rõ, hỏi user để clarify

## 6. Common Pitfalls

### See [references/common-pitfalls.md](references/common-pitfalls.md) for full list including critical lessons learned

## 7. Next Steps

After completing IT test cases, suggest:

1. Execute test cases theo plan
2. Report bugs found và link back to test case ID
3. Review test coverage với team
