---
name: it-testcase
description: "Thiết kế IT test case (UI-focused) cho màn hình, không quan tâm tới API call hay response. Sử dụng khi: (1) User yêu cầu test case cho màn hình / component UI, (2) Chỉ cần kiểm tra các bước người dùng và trạng thái giao diện, (3) Cần cover happy path + business error trên màn hình, (4) Không phụ thuộc vào API response/DB state."
---

# IT Testcase

## Reference Files

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)

## 1. Overview

Thiết kế TC manual cho **toàn bộ US Spec** — chạy thủ công trên môi trường vận hành. TC file cover đủ 3 tầng từ behavior đơn giản đến luồng phức tạp:

| Tầng          | Scope                              | Dấu hiệu nhận biết                               |
| ------------- | ---------------------------------- | ------------------------------------------------ |
| **UT-level**  | 1 action → 1 response ngay lập tức | Submit field sai → lỗi hiện ngay, không navigate |
| **IT-level**  | Multi-step flow trong 1 US         | Nhập → submit → navigate → hiển thị lại data     |
| **E2E-level** | Flow span nhiều US                 | US-A tạo → US-B phê duyệt → US-C hiển thị        |

> **Quan trọng:** UT/IT/E2E là phân loại theo **scope của behavior**, không phải theo section của US Spec. Cùng 1 section (Business Rules) có thể sinh ra cả UT-level TC lẫn IT-level TC tùy behavior đang test.

**Mindset**: Senior QC Manual với tư duy UI-first. Focus vào **điều người dùng thấy và thao tác được trên giao diện**: UI Action → UI State Change → Dữ liệu hiển thị đúng. Không verify API response code, HTTP status, hay database state trực tiếp.

## 2. Usage

### Phase 0: Đọc tài liệu nền bắt buộc

**NGÔN NGỮ OUTPUT: Tiếng Việt có đầy đủ dấu.** KHÔNG viết không dấu dù chỉ 1 từ. Áp dụng cho toàn bộ nội dung file TC: tiêu đề, preconditions, steps, expected results, ghi chú.

- ❌ `Cau hinh`, `Nhan vien`, `Hien thi`, `Xac nhan`, `Tu choi`
- ✅ `Cấu hình`, `Nhân viên`, `Hiển thị`, `Xác nhận`, `Từ chối`

---

**TRƯỚC KHI làm bất cứ điều gì**, đọc 4 file sau theo thứ tự:

1. **`docs/common/ui-conventions.md`** — convention UI chung của project (giá trị rỗng, nút ẩn vs disabled, truncation, redirect, cancel behavior…). Mọi TC expected phải nhất quán với file này.
2. **`docs/spec/screen/screen-list.md`** — danh sách tất cả màn hình với SCR code (VD: SCR_SCHED_001). **Bắt buộc dùng SCR code khi mô tả navigation trong TC** — không dùng tên bảng DB, không tự đặt tên màn hình.
3. **`docs/common/error-catalog.md`** — toàn bộ error codes và message chính xác của hệ thống. **Bắt buộc copy nguyên văn message từ file này** khi viết Expected Results — không paraphrase, không tự gen message lỗi.
4. **`references/anti-patterns.md`** — danh sách lỗi thực tế đã bị reject trong project. Đọc để tránh lặp lại.

---

### Phase 1: Phân tích User Stories và AC

#### BẮT BUỘC đọc US Spec trước khi thiết kế test cases

Khi nhận US ID (ví dụ: US-1.1), đọc theo thứ tự:

1. **US Spec**: `docs/spec/us-{id}-*.md` — nguồn chính
2. **UserStories.md**: `docs/requirements/UserStories.md` — fallback nếu chưa có US Spec

Từ US Spec, extract đủ 6 nguồn sinh TC:

| Nguồn                   | Nội dung cần extract                                     |
| ----------------------- | -------------------------------------------------------- |
| **Actors**              | Danh sách roles, scope dữ liệu mỗi role                  |
| **Data Elements**       | Fields bắt buộc, format, constraint, giá trị mặc định    |
| **Acceptance Criteria** | Happy path flows, error conditions                       |
| **Business Rules**      | Logic tính toán, filter/scope rules, validation phức tạp |
| **Error Cases**         | Danh sách error scenarios được define rõ                 |
| **UI Rules / UX**       | Back navigation, cancel behavior, reload, redirect       |

##### Checklist khi phân tích

- [ ] Đã xác định đầy đủ Actors và scope dữ liệu mỗi role
- [ ] Đã đọc hết Data Elements — biết field nào required, format gì, constraint gì
- [ ] Đã phân loại từng AC: Happy Path / Error Case
- [ ] Đã đọc hết Business Rules — biết rule nào là filter/scope, rule nào là validation
- [ ] Đã xác định UI state transitions quan trọng cần verify
- [ ] Đã document preconditions và postconditions cho từng luồng

###### BẮT BUỘC: Sinh BR Mapping Table trước khi viết TC

Sau khi đọc xong US Spec, liệt kê TỪNG Business Rule vào bảng sau. **Không được bắt đầu Phase 3 khi còn BR chưa có TC ID hoặc chưa được ghi vào Known Gaps.**

```text
| BR ID | Mô tả hành vi cần test | TC sẽ gen | Ghi chú |
|-------|----------------------|----------|---------|
| BR-001 | ... | TC_IT_XX | validate / happy / edge |
| BR-002 | ... | TC_IT_XX | nếu chưa rõ → [TBD] |
```

> **Quy tắc**: Nếu một BR không thể test qua UI → ghi "Out of scope (không verify được trên UI)" vào cột Ghi chú và đưa vào Known Gaps. Không được im lặng bỏ qua.

###### Rule bắt buộc — Spec Ambiguity

> Nếu expected behavior **không tìm thấy rõ ràng trong US Spec** → ghi `[TBD — cần confirm với QC/BA: {câu hỏi cụ thể}]` vào Expected Results. **KHÔNG tự suy diễn, không đoán.**
>
> Áp dụng cho: behavior khi vượt limit, redirect khi unauthorized, truncation format, behavior button ẩn vs disabled, UI state chưa được define trong spec.

### Phase 1.5: Phân loại test level cho từng behavior

Trước khi thiết kế test cases, duyệt qua danh sách behaviors đã extract ở Phase 1 và phân loại:

| Level             | Dấu hiệu                                                                                              | Hành động                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **UT-level**      | 1 action → 1 response ngay lập tức, không navigate                                                    | Thiết kế TC trong file IT                                     |
| **IT-level**      | Multi-step, có navigate, có data flow giữa các bước                                                   | Thiết kế TC trong file IT                                     |
| **E2E candidate** | Span nhiều US — cần user từ US khác đã thực hiện hành động trước đó (tạo data, đăng ký, phê duyệt...) | Ghi vào Known Gaps + append vào `docs/tasks/E2E_testcases.md` |

> **Phân biệt IT vs E2E**: Nếu precondition chỉ cần "có sẵn record trong DB" → IT. Nếu precondition yêu cầu user từ US khác thực hiện hành động trước → E2E.

**Output**: Ghi bảng phân loại vào TC output review file (Phase 4) — mỗi behavior 1 dòng với Level và ghi chú.

---

### Phase 2: Thiết kế cấu trúc test

**In Scope:** Mọi behavior có thể verify trên UI của hệ thống đang chạy — từ field validation đơn giản đến flow phức tạp nhiều bước.

**Out of Scope:** Performance/load testing, security penetration testing, API response code/HTTP status trực tiếp, database state trực tiếp.

---

#### Bước bắt buộc trước khi thiết kế TC: Xây dựng Role Matrix

**Với mỗi US có nhiều roles**, bắt buộc lập bảng Role Matrix trước khi viết bất kỳ TC nào:

| Role     | Có quyền truy cập? | Thấy tính năng? | TC cần gen                                  |
| -------- | ------------------ | --------------- | ------------------------------------------- |
| HR Admin | ✅ Có              | ✅ Hiển thị     | Happy path TC                               |
| Manager  | ❌ Không           | ❌ Ẩn           | Negative TC (không thấy UI) + URL direct TC |
| Employee | ❌ Không           | ❌ Ẩn           | Negative TC (không thấy UI) + URL direct TC |

> Nguồn dữ liệu: Actors / Access Control trong US Spec. **Không bỏ sót role nào.**

Sau khi có Role Matrix → mỗi role sinh TC như sau:

- **Role CÓ quyền**: 1 happy path TC verify thao tác thành công + dữ liệu scope đúng
- **Role KHÔNG có quyền**: 2 TC bắt buộc:
  1. TC xác nhận tính năng/nút không hiển thị trên UI
  2. TC xác nhận gõ URL thẳng → bị chặn (redirect về trang thích hợp)

---

#### Framework: Derive TC từ US Spec (6 nguồn bắt buộc)

Với mỗi US, duyệt qua đủ 6 nguồn sau và sinh TC tương ứng:

```text
US Spec
├── Actors (roles)
│   ├── Role CÓ quyền       → 1 happy path TC per role                        [IT-level]
│   │                          (verify: thao tác thành công, data scope đúng)
│   └── Role KHÔNG có quyền → 2 TC per role (KHÔNG ĐƯỢC BỎ QUA)              [IT-level]
│                              TC-1: tính năng/nút ẩn trên UI
│                              TC-2: gõ URL trực tiếp → bị redirect/403
│
├── Data Elements            → 1 TC per field constraint hiển thị trên UI
│                              - Required field: submit rỗng → lỗi hiện ngay  [UT-level]
│                              - Format: nhập sai format → lỗi hiện ngay       [UT-level]
│                              - Default value: form mở → giá trị mặc định đúng [UT-level]
│
├── Acceptance Criteria      → 1 happy TC per AC                               [IT-level]
│                              + N error TC (1 TC per error condition)          [UT/IT-level]
│                              ⚠️ Happy TC PHẢI verify cả 2:
│                                 (1) UI state change (toast, popup đóng, redirect)
│                                 (2) Data accuracy: data nhập = data hiển thị lại
│                                     trên màn hình kết quả (list/detail/summary)
│
├── Business Rules           → Tùy loại rule:
│   ├── Validate rule        → 1 happy TC + N error TC (1 per vi phạm)         [UT/IT-level]
│   │                          ⚠️ Happy TC: data hợp lệ được lưu và hiển thị đúng
│   └── Filter/scope rule    → 1 TC verify scope đúng                          [IT-level]
│                              ⚠️ Verify: không thừa record ngoài scope,
│                                         không thiếu record trong scope
│
├── Error Cases / Edge Cases → 1 TC per error case được define trong spec      [UT/IT-level]
│
└── UI Rules / UX            → 1 TC per UX behavior (back, cancel, reload)     [IT-level]
```

##### Nguyên tắc phân loại tầng test

- **UT-level**: 1 action → 1 response ngay lập tức, không navigate sang màn hình khác
- **IT-level**: Multi-step, có navigate, có data flow giữa các bước
- **E2E-level**: Span nhiều US → thiết kế riêng ở E2E file

**Nguyên tắc đếm error TC:** Mỗi **điều kiện lỗi độc lập** = 1 TC riêng. Không gộp nhiều lỗi vào 1 TC vì không biết UI hiện lỗi nào trước.

###### Phân biệt lỗi pre-operation vs post-operation

- **Pre-operation** (lỗi xảy ra TRƯỚC khi tạo record): UI hiện lỗi ngay, không có record nào được tạo → verify bằng cách mở lại list, record không xuất hiện
- **Post-operation** (lỗi xảy ra SAU khi bước đầu thành công): record có thể đã tồn tại (partial state) → verify UI hiện lỗi đúng bước nào, và dữ liệu ở trạng thái nào

**Nguyên tắc data accuracy:** Happy TC (IT-level) không được dừng lại ở "toast success" — phải tiếp tục verify data hiển thị đúng ở màn hình kết quả.

---

#### Chuyển thể Validation Rules thành TC UI

Bảng Validation Rules trong US Spec thường chứa các rule kỹ thuật (regex, DB constraint, length limit…). **Không bỏ qua** — mỗi rule phải được chuyển thành thao tác UI người dùng có thể thực hiện:

| Validation Rule (kỹ thuật)                | TC UI tương ứng                                                |
| ----------------------------------------- | -------------------------------------------------------------- |
| Email phải match regex `@your-company.com` | Nhập `user@gmail.com` → Expected: hiển thị message lỗi BIZ_XXX |
| VARCHAR(255)                              | Nhập 255 ký tự → pass; nhập 256 ký tự → Expected: hiển thị lỗi |
| UNIQUE constraint trên email              | Nhập email đã tồn tại → Expected: hiển thị message lỗi BIZ_XXX |
| NOT NULL                                  | Bỏ trống field → Expected: hiển thị validation error           |

##### Quy tắc

- Duyệt qua **toàn bộ** bảng Validation Rules — không được bỏ sót dù rule có vẻ "backend chỉ"
- Mỗi rule = ít nhất 1 TC (happy case + error case nếu có)
- Expected phải dùng nguyên văn message từ `docs/common/error-catalog.md`

---

#### Áp dụng kỹ thuật thiết kế test

Với mỗi US, xem xét và áp dụng các kỹ thuật sau. Chọn kỹ thuật phù hợp — không cần áp dụng tất cả.

##### Phân vùng tương đương (Equivalence Partitioning)

- Chia input thành nhóm hợp lệ / không hợp lệ; 1 TC đại diện per nhóm
- VD: field tuổi 18–60 → nhóm hợp lệ (30), nhóm dưới min (17), nhóm trên max (61)

###### Test biên (Boundary Value Analysis)

- Test tại biên và sát biên: min-1, min, min+1, max-1, max, max+1
- Áp dụng cho: số ký tự, số lượng, ngày tháng, số trang, giá trị số
- VD: max 255 ký tự → TC: 254 (pass), 255 (pass), 256 (fail)
- Test Vietnamese characters, emojis, Unicode trong string fields

###### Bảng quyết định (Decision Table Testing)

- Áp dụng khi nhiều điều kiện kết hợp ảnh hưởng kết quả
- Liệt kê tổ hợp điều kiện True/False → gen TC cho từng tổ hợp
- VD: role + trạng thái nhân viên + ngày anchor → kết quả hiển thị khác nhau

###### Đoán lỗi (Error Guessing)

- Đoán input/thao tác dễ gây lỗi dựa trên kinh nghiệm:
  - Ký tự đặc biệt: `<script>`, `'`, `"`, `%`, `\n`, emoji
  - Khoảng trắng đầu/cuối, chuỗi rỗng, chỉ có space
  - Số âm, số 0, số thập phân khi field yêu cầu số nguyên
  - Submit form 2 lần liên tiếp (double submit)
  - Same-value validation: nhập giá trị mới = giá trị hiện tại (VD: newPassword = currentPassword)
  - Rate limiting: gửi request liên tục (submit nhanh nhiều lần) → hệ thống hiện thông báo giới hạn
  - **System fully blocks feature**: quota = 0, tất cả slot đã đầy, không còn option nào available → UI hiển thị gì khi user không thể thực hiện tính năng do cấu hình hệ thống? (form ẩn? message? button disabled?) — nếu spec không nói rõ → `[TBD]`
  - **Concurrent config change**: Admin thay đổi cấu hình hệ thống trong khi user đang điền form → Submit sau khi config thay đổi → UI hiển thị lỗi hay cho phép? Áp dụng khi US có admin-configurable rules ảnh hưởng đến user action
  - **Deadline boundary race condition**: User bắt đầu thao tác TRƯỚC deadline, submit SAU khi deadline đã qua (ví dụ: mở form lúc 23:59, submit lúc 00:01) → Hệ thống phải từ chối. Áp dụng cho mọi tính năng có time-based constraint (deadline đăng ký, lock date, cutoff)

###### Chuyển đổi trạng thái (State Transition Testing)

- Áp dụng khi entity có lifecycle (active/inactive, pending/approved/rejected…)
- Gen TC cho: mỗi transition hợp lệ, mỗi transition không hợp lệ
- Đảm bảo cover: trạng thái ban đầu, mỗi transition, trạng thái cuối

---

#### Xử lý IT-API case: Chuyển sang IT-UI

IT-API (test bằng Postman) **không được dùng** trong project này. Mọi IT-API case phải chuyển sang IT-UI theo nguyên tắc:

> _"Nếu API enforce sai, user sẽ thấy gì trên UI?"_

| IT-API case                          | Chuyển thành IT-UI                                                      |
| ------------------------------------ | ----------------------------------------------------------------------- |
| Role A gọi endpoint của role B → 403 | Role A gõ thẳng URL của role B vào browser → UI redirect/hiện forbidden |
| Request thiếu field → 400            | User submit form thiếu field → UI hiện validation error                 |
| Token hết hạn → 401                  | User đang dùng, session expire → UI redirect về login                   |
| Duplicate data → 409                 | User tạo record trùng → UI hiện error message                           |

---

##### Test Scenarios

- Tất cả Happy paths (mọi luồng thành công được mô tả trong AC) — per role nếu có nhiều actor
- Tất cả Business error / Failure cases — N TC per error condition, không gộp
- UX cases (reload giữ state, back navigation, multiple tabs, network interruption)
- Authorization boundary (role sai gõ URL thẳng → bị chặn)

### Phase 3: Viết test cases

#### See [templates/quality/testcase-it-ui-tmpl.yaml](../../templates/quality/testcase-it-ui-tmpl.yaml) for test case template and complete examples

##### Test Scenario Classification

- **Positive Tests (Happy Path)**: main flow success, alternate valid flows, valid boundary values
- **Negative Tests**: invalid input, missing required fields, unauthorized access, system errors/timeout
- **Edge Cases**: boundary conditions (min, max, empty, null), special characters, large data volumes

###### Test Case Design Techniques

| Technique                | When to Use                                                              |
| ------------------------ | ------------------------------------------------------------------------ |
| Equivalence Partitioning | Input có nhiều giá trị tương đương — chỉ test đại diện mỗi nhóm          |
| Boundary Value Analysis  | Numeric fields, date ranges — test giá trị biên (min, max, min-1, max+1) |
| Decision Table           | Nhiều điều kiện kết hợp → business rules phức tạp                        |
| State Transition         | Workflow có nhiều trạng thái (new → in_progress → done)                  |
| Error Guessing           | Dựa trên kinh nghiệm để đoán các lỗi thường gặp                          |

**Một US = một file**: Tất cả testcases của cùng 1 US ghi vào cùng file. Nếu file đã tồn tại → CẬP NHẬT file hiện có, KHÔNG tạo file mới.

**Quy ước đánh số**: TC ID (`TC_IT_##`) và No. field đều reset về 01/1 cho mỗi US mới.

**Cấu trúc file IT bắt buộc** — theo thứ tự:

```markdown
# US-{id} — IT Test Cases

## E2E Candidates

| ID      | Tên luồng | US liên quan    | Dependent US chưa có TC |
| ------- | --------- | --------------- | ----------------------- |
| E2E-C01 | ...       | US-{id}, US-X.Y | US-X.Y                  |

_(Để trống nếu không có E2E candidate)_

---

## Test Cases

[Các TC theo format template]
```

### Cancel Flow Rules

- Mọi hành động "Hủy" (Cancel/Quay lại) đều phải có verify trong Expected Results
- Sau cancel: popup đóng lại, màn hình giữ nguyên, **KHÔNG có thay đổi nào được lưu**
- Dữ liệu và danh sách phải hoàn toàn giống trạng thái trước khi mở form

#### Preconditions Rules

- Mô tả đầy đủ: màn hình đang ở đâu, popup/form nào đang mở, dữ liệu gì đã có sẵn
- KHÔNG dùng ngôn ngữ mơ hồ: "nếu cần", "có thể", "nên có" — precondition là điều kiện BẮT BUỘC
- Mỗi TC phải tự đủ — KHÔNG phụ thuộc vào kết quả của TC khác
- Test data dùng unique identifiers để tránh conflict giữa các TC

**Detailed Examples**: See [references/examples.md](references/examples.md) for complete test case examples covering:

1. Happy Path — Luồng thành công hoàn chỉnh
2. Business Error — Lỗi có chủ đích trigger logic phức tạp
3. UX Case — Reload, back navigation, multiple tabs

### Phase 4: Tạo TC Output Review File

Sau khi hoàn thành viết test cases, tạo file output review tại:
`docs/tasks/sprint-{N}/reviews/US-{id}-TC-output.md`

File này dùng để human review trước khi approve task TC.

```markdown
# US-{id}-TC — Review Output

> **Task**: US-{id}-TC | **Type**: TC | **Date**: YYYY-MM-DD
> **Output file**: `test/testcase/sprint-{N}/IT/US-{id}_it.md`
> **Status**: ⏳ Pending Review

---

## TC Summary

| Metric                        | Value |
| ----------------------------- | ----- |
| Tổng số TC                    | N     |
| Happy Path (IT-level)         | N     |
| Validation / Error (UT-level) | N     |
| Scope Enforcement             | N     |
| UX / Cancel Flow              | N     |

## Coverage Summary

| TC ID    | Title | Level | Source       | Priority | Result |
| -------- | ----- | ----- | ------------ | -------- | ------ |
| TC_IT_01 | ...   | IT    | Actor.X, AC1 | High     |        |
| TC_IT_02 | ...   | UT    | Data.field   | High     |        |

## Coverage Check

| Nguồn               | Đã cover | Ghi chú |
| ------------------- | -------- | ------- |
| Actors              | ✅ / ❌  |         |
| Data Elements       | ✅ / ❌  |         |
| Acceptance Criteria | ✅ / ❌  |         |
| Business Rules      | ✅ / ❌  |         |
| Error Cases         | ✅ / ❌  |         |
| UI Rules / UX       | ✅ / ❌  |         |

## Known Gaps

- (liệt kê các case chưa cover nếu có, lý do tại sao)

---

**Generated By:** AI (Claude Code)
**Status:** ⏳ Ready for QA Review
```

### Phase 4.5: Ghi E2E Candidates vào Known Gaps

> **KHÔNG cập nhật `docs/tasks/E2E_testcases.md`** trong quá trình design-it. E2E sẽ được gen riêng sau khi toàn bộ design-it hoàn thành.

Nếu có E2E candidates từ Phase 1.5 → chỉ ghi vào phần **Known Gaps** của output review file:

```text
## E2E Candidates (chưa cover trong IT)

| ID | Tên luồng | US liên quan | Lý do là E2E |
|----|-----------|--------------|-------------|
| E2E-C01 | ... | US-X.X, US-Y.Y | Cần US-Y.Y thực hiện trước |
```

> Nếu không có E2E candidate nào → bỏ qua phase này.

### Phase 3.5: Cross-check Preconditions ↔ Expected Results

**Bắt buộc thực hiện sau khi viết xong tất cả TC**, trước khi chuyển sang Phase 4.

Với **từng TC**, scan lại:

1. **TC name khớp với behavior?** — Đọc tên TC → đọc steps → đọc expected. Nếu tên nói "Từ chối X" nhưng test lại là "UI chỉ cho chọn từ dropdown" → đổi tên cho đúng. Format tên: `[Đối tượng/Role] [action/trạng thái] [kết quả]`.

2. **TC có trùng với TC đã có?** — Scan toàn bộ TC trong file — nếu có TC khác có cùng precondition + cùng behavior đang test → KHÔNG gen TC mới. Thêm check point còn thiếu vào Expected của TC cũ thay vì tạo TC mới.

3. **Preconditions dùng ngôn ngữ UI/business?** — Tìm tên cột DB (IS NULL, IS NOT NULL, tên*cột = value), tên bảng (m*\_, t\_\_) → chuyển sang mô tả trạng thái bằng ngôn ngữ nghiệp vụ.

4. **"hoặc" / "Hoặc:" xuất hiện trong Expected?** — Scan toàn bộ Expected của tất cả TC tìm từ "hoặc"/"Hoặc"/"hoac". Mỗi lần gặp → chọn 1 behavior cụ thể (nếu spec có) hoặc thay bằng `[TBD — cần confirm: ...]`.

5. **Data trong Expected có nguồn gốc?** — Mọi tên, ngày, giá trị xuất hiện trong Expected phải được setup trong Preconditions hoặc nhập vào trong Steps. Nếu không → sửa Preconditions hoặc xóa Expected đó.

6. **Expected dùng convention đúng?** — Đối chiếu với `docs/common/ui-conventions.md`:
   - Giá trị rỗng → `-` (không phải "để trống hoặc `-`")
   - Nút ẩn vs disabled → chỉ 1 trạng thái, không "hoặc"
   - Cancel flow → chỉ cần "form đóng và reset về trạng thái ban đầu"

7. **Expected có suy diễn từ spec không rõ?** — Nếu có → thay bằng `[TBD — cần confirm: {câu hỏi}]`.

8. **Happy path TC có verify list sau redirect?** — Với mọi TC save/action thành công → redirect về list: phải có expected verify item trong list hiển thị đúng trạng thái/thông tin mới.

9. **Toàn bộ TC viết tiếng Việt có dấu?** — Scan toàn bộ file tìm từ không dấu (ví dụ: "Cau hinh", "Nhan vien", "Hien thi"…). Nếu phát hiện → sửa NGAY trước khi tiếp tục. KHÔNG submit file có từ không dấu.

---

### Phase 5: Review & Validate

**See [references/checklist-coverage.md](references/checklist-coverage.md)** — coverage checklist: đã gen đủ loại TC chưa? (Happy Path, Validation, Business Rules, State/Navigation, Loading/Async, Cache Invalidation, Pagination, Permission/Role)

**See [references/checklist-quality.md](references/checklist-quality.md)** — quality checklist: từng TC viết đúng chất lượng chưa? (Create/Edit/Delete/Cancel/Search flow, UI state, Data integrity)

**See [references/anti-patterns.md](references/anti-patterns.md)** — đối chiếu từng TC với 10 anti-patterns thực tế đã bị reject.

## 3. Tools

- Output: `test/testcase/sprint-{N}/IT/US-{id}_it.md` (ví dụ: `test/testcase/sprint-1/IT/US-3.1_it.md`)
  > **Xác định sprint N**: Đọc path của US task file đã load — `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`. Sprint N = số trong path đó. Ví dụ: file ở `docs/tasks/sprint-1/us-tasks/US-5.2.md` → N=1 → output tại `test/testcase/sprint-1/IT/US-5.2_it.md`.
- US Spec (primary): `docs/spec/us-{id}-*.md` — business rules, flows, UI screens, ACs chi tiết
- User Stories (fallback): `docs/requirements/UserStories.md`
- API Specs: `docs/api/` (tham khảo cấu trúc dữ liệu để viết Preconditions — KHÔNG dùng để verify trong Expected Results)
- Screen Specs: `docs/spec/screen/` (tham khảo UI screens, navigation, states)

## 4. Output Format

Chỉ sinh IT Testcase (UI-focused) dưới dạng file Markdown. Ngôn ngữ: **Tiếng Việt có đầy đủ dấu** (không được viết không dấu). Văn phong: Chuẩn tài liệu kiểm thử.

> **QUAN TRỌNG**: Toàn bộ nội dung file TC phải viết tiếng Việt có dấu đầy đủ. Ví dụ: "Nhân viên", "Xác nhận", "Từ chối", "Hiển thị", "Thông báo" — KHÔNG phải "Nhan vien", "Xac nhan", "Tu choi", "Hien thi", "Thong bao".

Mỗi test case bắt buộc phải thể hiện rõ:

- Hành trình hoàn chỉnh từ trigger đến kết quả hiển thị trên UI
- Mỗi bước quan trọng được verify qua UI state (popup, màn hình, danh sách, dữ liệu hiển thị)
- Dữ liệu hiển thị trên UI đúng với những gì người dùng đã nhập / preconditions đã chuẩn bị

**Preconditions phải rõ ràng và chính xác** — KHÔNG dùng ngôn ngữ mơ hồ như "nếu cần", "có thể", "nên có". Mỗi precondition là điều kiện BẮT BUỘC phải thoả mãn trước khi chạy test, mô tả cụ thể: tên dữ liệu, số lượng, trạng thái.

**Preconditions phải dùng ngôn ngữ UI/business** — KHÔNG dùng tên cột DB, tên bảng, hay technical detail:

- ❌ `deleted_at IS NULL` → ✅ `đang active`
- ❌ `dang active trong m_positions` → ✅ `position đang hoạt động trong hệ thống`
- ❌ `contract_start_date = "2025-06-15"` → ✅ `Ngày bắt đầu hợp đồng = 15/06/2025`

**Navigation phải dùng SCR code** — Khi mô tả chuyển màn hình trong Steps hoặc Expected, luôn dùng SCR code từ `docs/spec/screen/screen-list.md` (VD: "màn hình SCR_SCHED_001", "redirect về SCR_ADMIN_001"). Không dùng tên bảng DB, không tự đặt tên màn hình.

**Error message phải copy nguyên văn từ error-catalog.md** — Không paraphrase, không tự gen. Nếu error code không có trong catalog → ghi `[TBD — cần thêm vào error-catalog: mã lỗi cho trường hợp X]`.

**Expected Results CHỈ chứa UI verification.** Không bao gồm:

- API response code / HTTP status (200, 201, 400, 403…)
- API endpoint / method (POST /api/..., GET /api/...)
- Database state (record count, column values in DB)
- Implementation details (framework, library names)
- Raw API response JSON / field names

> **Rule**: Nếu người dùng thực tế không thấy/làm được điều đó trên màn hình → KHÔNG đưa vào Expected Results.

**Expected Results phải gắn với bước cụ thể** — ghi "Sau bước N:" cho mỗi verification quan trọng. Không viết Expected Results chung chung ở cuối.

**NEVER put "Verify:" hay "Kiểm tra:" trong Steps** — di chuyển tất cả verification sang Expected Results.

### See [references/examples.md](references/examples.md) for complete test case examples

## 5. Rules

- Mỗi US có một file test case riêng (`test/testcase/sprint-{N}/IT/US-{id}_it.md`). File này phải cover đủ 6 nguồn:
  - **Actors**:
    - Role CÓ quyền: 1 happy path TC per role (verify thao tác thành công + data scope đúng)
    - Role KHÔNG có quyền: 2 TC bắt buộc per role — (1) UI không hiển thị tính năng, (2) gõ URL thẳng → bị chặn
  - **Data Elements**: 1 TC per field constraint (required, format, default value)
  - **AC**: 1 happy TC + N error TC per AC (1 TC per error condition độc lập)
  - **Business Rules**: 1 TC per validate rule + 1 TC per scope rule
  - **Error Cases**: 1 TC per error case
  - **UX**: 1 TC per UX behavior (back, cancel, reload)
- **Không có IT-API** — mọi case phải test được qua UI, xem Phase 2 để biết cách chuyển đổi

### Common Pitfalls — Tránh các lỗi sau khi viết TC

#### Scope

❌ Testing API response schema hay HTTP status code trong Expected Results
❌ Testing individual UI component trong isolation (scope quá hẹp)
❌ Testing business logic tính toán thuần túy (không có UI interaction)

##### Structure

❌ Đưa verification vào Steps thay vì Expected Results
❌ Expected Results không gắn với bước cụ thể ("Sau bước N:")
❌ Chỉ verify kết quả cuối, bỏ qua intermediate states
❌ Preconditions mơ hồ ("nếu cần", "có thể", "nên có") — phải là điều kiện BẮT BUỘC
❌ TC phụ thuộc vào kết quả của TC khác (không tự đủ)

###### UI Verification

❌ Không verify trạng thái UI sau mỗi hành động (popup đóng chưa, màn hình chuyển chưa)
❌ Không verify dữ liệu hiển thị trên UI khớp với data nhập vào
❌ Không verify giá trị mặc định khi tạo mới (ví dụ: số từ = 0, tiến độ = 0%)
❌ Không verify form edit được pre-filled đúng dữ liệu hiện tại
❌ Không verify thứ tự sắp xếp danh sách đúng theo spec
❌ Không verify các items khác trong danh sách không bị ảnh hưởng sau create/edit/delete
❌ Không verify cancel không tạo ra bất kỳ thay đổi nào

###### Coverage

❌ Bỏ sót Validation Rules trong spec — không chuyển thành TC UI
❌ Bỏ sót role nào trong danh sách Actors — không gen TC cho role đó

## 6. Next Steps

After completing IT test cases, suggest:

1. Execute test cases trên staging environment với real data
2. Report bugs found và link back to test case ID
3. Review IT coverage với team — đảm bảo tất cả Happy Path AC đều được cover
4. Verify data cleanup sau mỗi test để đảm bảo environment state consistent
