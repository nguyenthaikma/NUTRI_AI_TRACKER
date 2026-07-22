---
name: e2e-us-testcase
description: 'Thiết kế E2E Testcase Manual trong phạm vi 1 User Story. Sử dụng khi: (1) User mentions "E2E US", "testcase E2E US", "design-e2e-us", (2) User cung cấp US ID cần test E2E trong phạm vi US đó, (3) Cần test luồng chính theo AC của US, business error có side effect nghiệp vụ, hoặc UX behavior (reload/paste-url/session-expired) trong phạm vi US.'
---

# E2E Testcase — Phạm vi US

## Reference Files

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)

## 1. Overview

Thiết kế E2E Testcase Manual trong phạm vi 1 User Story, tập trung vào luồng người dùng theo Acceptance Criteria của US đó.

**Mindset**: Senior QC Manual với tư duy hành trình người dùng **trong phạm vi US**. Focus vào **điều người dùng thấy và làm được trên UI**: UI Action → UI State Change → Data hiển thị đúng. Verify kết quả hiện ra trên màn hình — **KHÔNG verify API response hay Database state** (đó là phạm vi IT Test).

### Layered testing — E2E chỉ test những gì IT chưa cover

- **IT-API** đã cover: scope enforcement theo role, filter/search/sort/pagination logic, validation, auth/authz, business rules tại API layer
- **IT-FE** đã cover: render từng component, single-action UI interactions, mock API responses, loading/error states, empty state, role-based toolbar rendering, date display logic
- **E2E-US chỉ test**: **multi-step user journey** liên tiếp mà IT không test chuỗi đó end-to-end. **Ít nhất 1 TC journey per actor trong US.**

**BẮT BUỘC đọc IT coverage trước khi thiết kế TC** để tránh duplicate:

- IT-FE: `test/testcase/IT/IT_FE/IT-{US-id}.md` — VD: `IT-US-6.7.md`
- IT-API: `test/testcase/IT/IT_API/IT-api-{tên-api-endpoint}.md` — VD: `IT-api-red-card-list.md` (tên theo API endpoint liên quan đến US, có thể có nhiều file nếu US có nhiều endpoint)
- Đọc phần **Coverage Summary** của từng file để biết những gì đã được test

**Data-first approach**: Call API 1 lần ở đầu để chuẩn bị bộ data test dùng chung cho tất cả test cases. Từng TC không tự setup data riêng — tất cả cùng thao tác trên bộ data đã chuẩn bị.

Khi tư duy E2E-US, bạn phải:

- Tư duy theo góc độ USER EXPERIENCE trong phạm vi US (không phải technical integration)
- Kiểm tra chuỗi thao tác liên tiếp từ trigger đến postcondition **theo AC của US**
- Navigation chỉ trong nội bộ US — KHÔNG test feature của US khác
- Verify cả visual elements, messages, redirects, loading states

## 2. Usage

### Phase 1: Phân tích User Story và AC

#### BẮT BUỘC đọc US Spec và Acceptance Criteria trước khi thiết kế test cases

Khi nhận US ID (ví dụ: US-3.1), đọc theo thứ tự:

1. **US Spec**: `docs/spec/US-spec/US-{id}*.md` — nguồn chính với business rules, flows, UI screens, ACs chi tiết
2. **UserStories.md**: `docs/requirements/UserStories.md` — nếu chưa có US Spec, dùng làm fallback

Khi nhận US ID, extract:

1. **Actor**: Ai thực hiện hành động trong US này?
2. **Trigger & Postconditions**: Điều gì khởi tạo luồng? Kết quả cuối cùng là gì?
3. **UI Screens trong US**: Màn hình nào người dùng sẽ tương tác (chỉ trong US này)?
4. **Happy Path AC**: AC nào mô tả luồng thành công chính?
5. **Business Error AC**: AC nào mô tả lỗi có chủ đích, ảnh hưởng flow nghiệp vụ khác (side effect)?
6. **UX Behavior AC**: AC nào liên quan đến reload, back navigation, paste URL, session handling?

##### Checklist khi phân tích

- [ ] Đã đọc Coverage Summary của IT-FE (`test/testcase/IT/IT_FE/IT-{US-id}.md`)
- [ ] Đã đọc Coverage Summary của IT-API (`test/testcase/IT/IT_API/IT-api-{endpoint}.md`) — có thể có nhiều file nếu US có nhiều endpoint
- [ ] Đã xác định đầy đủ các actor trong US và UI screens từng actor tương tác
- [ ] Đã xác định với mỗi actor: journey nào IT chưa test end-to-end (chuỗi nhiều bước liên tiếp)
- [ ] Đã phân loại từng AC: Happy Path / Business Error / UX Case / Ngoài phạm vi
- [ ] Đã xác định data cần setup trước khi test (có thể dùng API call)

### Phase 2: Thiết kế cấu trúc test

**Shared Test Dataset**: Trước khi viết test cases, xác định bộ data cần chuẩn bị 1 lần dùng chung cho tất cả TCs:

- Loại data nào cần có (records, users, states)?
- Bao nhiêu records để test đủ các AC?
- Data nào cần trạng thái đặc biệt (VD: slot đầy, trạng thái pending)?

**Data file tách biệt**: Tài khoản và nhân viên test lưu trong `test/data/data-test-common.md` — file TC chỉ reference, không lặp lại. File TC chỉ chứa seed data riêng của US (VD: bảng Red Card cần có sẵn).

**API Setup cho multi-step flow**: Khi data cần trải qua nhiều bước để đạt trạng thái mong muốn (VD: tạo RC → Director approve → BOD approve để đạt Active), viết từng API call riêng theo thứ tự, ghi chú trạng thái đạt được sau mỗi bước. Lưu `response.data.id` vào biến để dùng ở bước tiếp theo.

**Token convention**: `{{PM_TOKEN}}`, `{{TM_TOKEN}}`, `{{HR_TOKEN}}`, `{{DIRECTOR_TOKEN}}`, `{{BOD_TOKEN}}`, `{{EMPLOYEE_TOKEN}}` — dùng nhất quán trong tất cả API setup calls.

**Test data isolation**: Thêm prefix `[E2E-USX.X]` vào trường `reason` / `note` khi tạo data qua API để dễ nhận diện và cleanup sau test (VD: `"reason": "[E2E-US6.7] Vi phạm quy trình check-in"`).

**Business rule trong data design**: Khi thiết kế seed data, phải tôn trọng business rule của hệ thống. VD: nếu mỗi nhân viên chỉ có 1 RC Active/Pending tại một thời điểm → không assign 2 RC cho cùng 1 nhân viên trong bảng seed data. Dùng nhiều nhân viên khác nhau để test các trạng thái khác nhau.

#### In Scope

- Luồng chính theo AC trong US
- Navigation nội bộ US (giữa các màn hình của US này)
- Business error ảnh hưởng flow nghiệp vụ khác (side effect)
- UX behavior: reload, back navigation, paste URL, session expired redirect
- Setup data dùng chung qua API call (1 lần cho toàn bộ file)

##### Out of Scope — KHÔNG test những gì IT đã cover

- **IT-API đã cover**: filter/search/sort/pagination logic, scope enforcement theo role, validation, auth/authz, business rule tại API layer → E2E không test lại
- **IT-FE đã cover**: render component, single-action interaction (click 1 button → 1 kết quả), loading/error state, empty state, date display logic, role-based toolbar/button visibility → E2E không test lại
- Validation chi tiết (format, min/max length, required field)
- Edge case nhỏ không ảnh hưởng flow chính
- Feature ngoài phạm vi US đang test
- Navigation sang US khác trong cùng 1 test case

###### 3 loại case cần test

1. **Happy case** — Luồng AC thành công hoàn chỉnh từ trigger đến postcondition, UI cập nhật đúng
2. **Business error có chủ đích** — Lỗi trigger side effect ảnh hưởng flow nghiệp vụ khác (VD: đăng ký vượt slot → tự động vào waitlist; chuyển khoản vượt hạn mức → tự động chia nhỏ giao dịch). KHÔNG phải validation error đơn thuần.
3. **UX case** — Reload giữa luồng (verify state preserved/reset theo spec), scroll, back navigation (không trigger submit lại), paste URL trực tiếp (authenticated/unauthenticated), redirect khi session expired

### Phase 3: Viết test cases

#### See [references/examples.md](references/examples.md) for test case examples covering all 3 case types

##### See [references/design-E2EUS.md](references/design-E2EUS.md) for test design rules

**Trước khi viết Steps và Expected Results, đọc spec để lấy:**

- **Mapping items**: tên label, loại input (DatePicker/DateTimePicker/Select/...), section chứa field
- **UI Rules**: format hiển thị (DD/MM/YYYY, HH:mm DD/MM/YYYY...), trạng thái (enabled/disabled), auto-fill behavior

**Steps**: Tham chiếu UI element bằng tên chính xác từ spec — format: `Click vào {InputType} **{Label}** của section **{Section}**`. KHÔNG dùng tên ghép compound như `"Section — Label"`.

**Expected Results**: Khi verify field trên form, dùng bảng `| Section | Label | API field | Giá trị render | Format | Input type | State |` theo cấu trúc spec — KHÔNG dùng bullet list.

**Coverage**: Tổng thể file phải cover tất cả mapping item trong spec. Mỗi TC verify các item liên quan của TC đó — không cần list toàn bộ trong mỗi TC.

**Cấu trúc file output**:

````text
## Test Data Setup

**Tài khoản & nhân viên test:** xem [test/data/data-test-common.md](../../../data/data-test-common.md)

### [Tên entity] seed data

| Biến | [Nhân viên / Actor] | Trạng thái | [Các cột liên quan] | Ghi chú |
|---|---|---|---|---|
| `$ENTITY_01` | `$EMP_01` | Active | ... | ... |

### Tạo dữ liệu qua API

```http
### [SETUP-1] Mô tả ngắn
POST /api/v1/...
Authorization: Bearer {{ROLE_TOKEN}}
Content-Type: application/json

{ "field": "[E2E-USX.X] value" }
### → Lưu response.data.id → $ENTITY_01_ID
````

```http
### [SETUP-1a] Bước tiếp theo nếu cần đạt trạng thái mong muốn
PUT /api/v1/.../{{ENTITY_01_ID}}/action
Authorization: Bearer {{ROLE_TOKEN}}
```

## Coverage Summary

| TC ID       | Mô tả                              | Loại           | AC Cover | Result |
| ----------- | ---------------------------------- | -------------- | -------- | ------ |
| TC_E2EUS_01 | [mô tả ngắn 1 câu hành trình user] | Happy Path     | AC-X.X-1 |        |
| TC_E2EUS_02 | [mô tả ngắn 1 câu hành trình user] | Business Error | AC-X.X-2 |        |
| TC_E2EUS_03 | [mô tả ngắn 1 câu hành trình user] | UX             | AC-X.X-3 |        |

---

## Test Cases

### TC_E2EUS_01 — [action chính]

...

```text

**Coverage Summary columns:**
- **TC ID**: TC_E2EUS_NN — khớp với ID trong chi tiết bên dưới
- **Mô tả**: Tóm tắt ≤ 80 ký tự, mô tả hành trình user trong TC (không lặp lại title đầy đủ)
- **Loại**: Happy Path / Business Error / UX
- **AC Cover**: AC ID từ US Spec (VD: AC-6.7-1); ghi tên AC nếu không có ID
- **Result**: Để trống — QC điền khi chạy test

**Một US = một file**: Tất cả testcases của cùng 1 US ghi vào cùng file. Nếu file đã tồn tại → CẬP NHẬT file hiện có, KHÔNG tạo file mới.

**Quy ước đánh số**: TC ID dùng `TC_E2EUS_##`, reset về 01 cho mỗi US mới.

### Phase 4: Review & Validate

**See [references/checklists.md](references/checklists.md) for full review checklists.**

## 3. Tools

- Output: `test/testcase/sprint-{N}/E2E/US-{id}_e2e.md` (ví dụ: `test/testcase/sprint-1/E2E/US-3.1_e2e.md`)
- US Spec (primary): `docs/spec/US-spec/US-{id}*.md` — business rules, flows, UI screens, ACs chi tiết
- User Stories (fallback): `docs/requirements/UserStories.md`
- API Specs: `docs/api/` (tham khảo endpoint/payload để viết Preconditions setup via API — KHÔNG dùng để verify trong Expected Results)

> **Token efficiency**: Luôn dùng `Read` tool để đọc trực tiếp từ file path — KHÔNG nhận nội dung file paste sẵn trong prompt.

## 4. Output Format

Chỉ sinh E2E Testcase dưới dạng file Markdown. Ngôn ngữ: **Tiếng Việt có dấu đầy đủ** (bắt buộc). Văn phong: Chuẩn tài liệu kiểm thử.

Mỗi test case bắt buộc phải thể hiện rõ:

- Hành trình hoàn chỉnh từ trigger đến kết quả hiển thị trên UI
- Mỗi bước quan trọng được verify qua UI state (popup, màn hình, danh sách, dữ liệu hiển thị)
- Dữ liệu hiển thị trên UI đúng với những gì người dùng đã nhập / preconditions đã chuẩn bị

**Preconditions của từng TC:**
- Ghi tài khoản dùng (`$PM`, `$TM`, ...) và các biến data cần có (`$RC_01 có sẵn từ Test Data Setup`)
- KHÔNG lặp lại API calls đã có ở đầu file
- Mô tả màn hình và trạng thái UI hiện tại khi bắt đầu TC
- KHÔNG dùng ngôn ngữ mơ hồ như "nếu cần", "có thể", "nên có"

**Expected Results CHỈ chứa UI verification** — KHÔNG chứa API response code, API endpoint, HTTP status, hay Database state.

## 5. Key Principles

1. **No IT Duplication**: Đọc Coverage Summary của IT-FE và IT-API trước. Chỉ tạo TC cho những gì IT chưa test end-to-end. Nếu IT đã cover, KHÔNG tạo TC E2E tương đương.

2. **1 Journey Per Actor**: Mỗi actor/role trong US cần ít nhất 1 TC journey. Journey = chuỗi nhiều bước liên tiếp từ trigger đến postcondition — KHÔNG phải test 1 action đơn lẻ.

3. **US-Scoped Focus**: Test trong phạm vi US. Navigation chỉ giữa các màn hình của US này. KHÔNG test feature US khác.

4. **Multi-Step Journey**: Mỗi TC phải là chuỗi thao tác liên tiếp có ý nghĩa (ít nhất 3–5 bước), không phải verify 1 trạng thái UI đơn lẻ (đó là việc của IT-FE).

5. **API Preconditions**: Khi data setup phức tạp, dùng API call trong preconditions. Ghi rõ endpoint + data cần tạo.

6. **Test Independence**: Mỗi testcase phải chạy độc lập. Preconditions tự đủ, không tham chiếu testcase khác.

7. **No Hallucination**: Đánh dấu `[PENDING]` khi thông tin chưa rõ. Không tự suy diễn business logic.

## 6. Common Pitfalls

**See [references/common-pitfalls.md](references/common-pitfalls.md) for full list.**

## 7. Next Steps

After completing E2E US test cases, suggest:

1. Execute test cases trên staging environment với real data
2. Report bugs found và link back to test case ID
3. Review E2E coverage — đảm bảo tất cả Happy Path AC đều được cover
4. Verify data cleanup sau mỗi test để đảm bảo environment state consistent
```
