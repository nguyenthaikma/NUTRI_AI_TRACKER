---
name: cr-spec
description: Phân tích CR và sinh CR-SPEC Output ngắn gọn — chỉ mô tả delta thay đổi ở mức spec và impact tới các layers, không viết lại spec cũ và không phân tích code. Sau khi xong thì append CR addendum vào từng US-spec liên quan.
---

# CR Spec

## Mục tiêu

Phân tích Change Request để xác định **chính xác những gì thay đổi** so với spec hiện tại, sau đó:

1. Cập nhật **Section 3.1 và 3.2** trong CR file (high-level only)
2. Append **CR Addendum** vào cuối từng US-spec bị ảnh hưởng
3. Tạo **CR-SPEC output file** chứa chi tiết delta

**Nguyên tắc cốt lõi**:

- Chỉ viết delta — không sao chép lại nội dung spec cũ, không paraphrase những gì không thay đổi
- Phạm vi phân tích chỉ ở mức **spec documents** (US-spec, API spec) — không phân tích code
- CR file chỉ lưu high-level (3.1 + 3.2) — chi tiết delta ở CR-SPEC output file

---

## Phase 1 — Đọc CR file

Đọc `docs/tasks/changes/CR-tasks/CR-{NNN}.md`:

- Section 1: Mô tả tổng quan → hiểu what + why
- Section 2: Affected US list + verify task `CR-{NNN}-SPEC` chưa ở status `✔️ done`
- Nếu đã done → thông báo và dừng

---

## Phase 2 — Đọc Trace Index để phân tích ảnh hưởng

### Bước 2.1 — Tìm trace index từ traceability overview

1. Đọc `docs/trace-req/rtm/traceability-overview.md` — tìm row của từng US trong Affected US
2. Với mỗi US có trace index (`docs/trace-req/trace-index/US-X.X.md`): đọc file trace index đó
3. Từ trace index, xác định:
   - **Screens bị ảnh hưởng**: tên screen + component (SCR_XXX) liên quan đến CR
   - **APIs bị ảnh hưởng**: API-ID + endpoint
   - **BR-IDs và AC-IDs**: danh sách để biết cần đọc phần nào trong US-spec
   - **DB tables**: bảng liên quan nếu có schema change

**Token-efficient**: trace index là bản tóm tắt — thường đủ để xác định impact scope mà không cần đọc full US-spec.

### Bước 2.2 — Đọc US-spec khi trace index chưa đủ

Chỉ đọc US-spec khi cần thêm chi tiết về nội dung BR/AC cụ thể (ví dụ: để viết delta "Before → After"):

1. Grep section heading cần thiết trong `docs/spec/US-spec/US-X.X_spec.md`
2. Chỉ Read phần liên quan (Business Rules, Validation, AC) — không đọc toàn bộ file
3. Ghi chú (internal): BR/AC/validation nào bị ảnh hưởng, nội dung cũ là gì để viết delta

---

## Phase 3 — Phân tích delta

Với mỗi điểm thay đổi trong CR description, xác định:

| Câu hỏi                           | Trả lời cụ thể                                |
| --------------------------------- | --------------------------------------------- |
| BR/AC nào bị thay đổi?            | BR-ID cụ thể + phân loại: sửa / thêm mới / bỏ |
| Thay đổi như thế nào?             | Before → After (1–2 dòng)                     |
| Spec files nào bị ảnh hưởng?      | US-spec, API spec docs                        |
| Layers nào cần implement sau này? | DB / API / BE / FE / TC (chỉ đánh dấu)        |

---

## Phase 4 — Tạo CR-SPEC delta doc

Tạo `docs/tasks/changes/CR-spec/CR-{NNN}-SPEC.md` — file delta spec có cấu trúc giống US-spec nhưng **chỉ viết section có thay đổi**.

```markdown
# CR-{NNN}-SPEC — {tên CR ngắn}

> **CR**: CR-{NNN} | **Date**: {ngày} | **Affected US**: {danh sách}

## Files cần sửa

| File                               | Loại | Thay đổi cụ thể               |
| ---------------------------------- | ---- | ----------------------------- |
| `docs/spec/US-spec/US-X.X_spec.md` | SPEC | BR-US-X.X-Y: [1 dòng tóm tắt] |
| `docs/api/api-{feature}.md`        | API  | Endpoint X: [1 dòng tóm tắt]  |

Chỉ liệt kê spec documents — không liệt kê file code (BE/FE).

## Impacted Layers

- [ ] DB Schema
- [ ] API Spec
- [ ] BE Code
- [ ] FE Code
- [ ] Test Cases

## 1. Overview

_(Bỏ nếu không thay đổi)_
[Mô tả ngắn thay đổi về phạm vi/scope, 1–3 dòng]

## 2. Business Rules

Chỉ liệt kê BR bị thay đổi, đánh dấu loại:

- **BR-US-X.X-Y** _(CR-NNN-Update)_: [nội dung mới]
  _Thay đổi_: [1 dòng mô tả điểm khác so với cũ]
- **BR-US-X.X-Z** _(CR-NNN-New)_: [nội dung BR mới]

## 3. Actor & Participant

_(Bỏ nếu không thay đổi)_

## 4. Preconditions

_(Bỏ nếu không thay đổi)_

## 5. Sequence Diagram

_(Bỏ nếu không thay đổi)_

## 6. Main Flow (Happy Path)

_(Bỏ nếu không thay đổi)_

## 7. Error Paths

_(Bỏ nếu không thay đổi)_
[Chỉ liệt kê error conditions bị sửa/thêm/bỏ]

## 8. Technical Implementation Notes

_(Bỏ nếu không thay đổi — chỉ viết sub-section có thay đổi)_

### API Endpoint

_(Bỏ nếu không có endpoint thay đổi)_

Liệt kê endpoint bị ảnh hưởng dạng bảng:

| API-ID | Method   | Path      | Thay đổi                                                       |
| ------ | -------- | --------- | -------------------------------------------------------------- |
| {ID}   | {METHOD} | `{/path}` | Xóa/thêm fields: `fieldA`, `fieldB`; xóa/sửa BR-X (mô tả ngắn) |

**Khi nào cần ghi**: mọi trường hợp CR làm thay đổi request/response shape, validation rules, hoặc business rules trong API spec — kể cả khi CR-NNN-API task đang là N/A (ghi kèm note "Pending BA confirm" nếu chưa confirmed).

**Nguồn để tra cứu endpoint**: grep `docs/api/` theo API-ID hoặc path từ trace index / US-spec §8.1.

### Database Table

_(Bỏ nếu không có schema thay đổi)_

### Services

_(Bỏ nếu không có service thay đổi)_

### Item Detail Mapping

_(Bỏ nếu không có mapping thay đổi)_
[Chỉ liệt kê row bị thay đổi]

## 9. Validation Rules

_(Bỏ nếu không thay đổi)_
[Chỉ liệt kê validation rules bị sửa/thêm/bỏ]

## 10. UI Rules

_(Bỏ nếu không thay đổi)_

## 11. Acceptance Criteria (BDD)

_(Bỏ nếu không thay đổi)_
[Với mỗi AC bị ảnh hưởng: viết lại đầy đủ Given/When/Then theo spec mới, đánh dấu _(CR-NNN-Update)_. AC bị xóa: không liệt kê ở đây.]

## 12. API Spec Changes

**Bắt buộc gen nếu §8 API Endpoint table có nội dung** — kể cả khi CR-NNN-API task là N/A.

_(Bỏ nếu không có API spec thay đổi)_

Với mỗi endpoint bị ảnh hưởng, chỉ liệt kê section có thay đổi:

### {API-ID} — {Method} {Path}

#### Request

_(Bỏ nếu không thay đổi)_

| Field                         | Thay đổi              |
| ----------------------------- | --------------------- |
| `fieldName` _(CR-NNN-Update)_ | [constraint cũ → mới] |
| `newField` _(CR-NNN-New)_     | [mô tả field mới]     |

#### Validation Rules

_(Bỏ nếu không thay đổi)_

| Rule cũ        | Rule mới                          |
| -------------- | --------------------------------- |
| [condition cũ] | [condition mới] _(CR-NNN-Update)_ |

#### Error Responses

_(Bỏ nếu không thay đổi)_

| Error Code  | Condition cũ | Condition mới           |
| ----------- | ------------ | ----------------------- |
| BIZ_XXX_XXX | [cũ]         | [mới] _(CR-NNN-Update)_ |

#### Side Effects

_(Bỏ nếu không có side effect mới)_
[Mô tả side effect thêm/thay đổi]
```

Quy tắc chung:

- Section nào không có thay đổi → bỏ hoàn toàn (không viết heading trống)
- BR Update: ghi nội dung mới + 1 dòng `_Thay đổi_:` mô tả điểm khác
- BR New: ghi đầy đủ nội dung BR mới
- Field API Update: ghi tên field + thay đổi ngắn gọn — không copy lại row cũ
- Không copy lại nội dung US-spec hoặc API spec vào đây

Quy tắc viết §11 Acceptance Criteria:

- Với AC bị ảnh hưởng: viết lại đầy đủ Given/When/Then theo spec mới, đánh dấu `_(CR-NNN-Update)_`
- `Then` phản ánh hành vi mới — không giải thích AC cũ thay đổi gì
- AC bị xóa hoàn toàn: không liệt kê trong CR-SPEC (đã xóa khỏi US-spec là đủ)
- AC thêm mới: đánh dấu `_(CR-NNN-New)_`

---

## Phase 5 — Cập nhật inline vào US-spec

Với **mỗi BR/AC/section** cần thay đổi trong từng US-spec, edit trực tiếp vào spec gốc:

**Format đánh dấu**:

- BR được sửa: thêm `_(CR-NNN-Update)_` ngay sau BR-ID
- BR thêm mới: thêm `_(CR-NNN-New)_` ngay sau BR-ID
- AC/section khác được sửa: thêm `_(CR-NNN-Update)_` vào heading hoặc inline

Ví dụ:

```markdown
- **BR-US-X.X-Y** _(CR-NNN-Update)_: [nội dung mới]

- **BR-US-X.X-Z** _(CR-NNN-New)_: [nội dung mới]
```

**Quy tắc**:

- Thay nội dung trực tiếp — không lưu history, không append section riêng
- Chỉ sửa những BR/AC thực sự thay đổi — không động vào phần còn lại
- Error table: cập nhật điều kiện inline, thêm `_(CR-NNN-Update)_` vào ô Condition

---

## Phase 5.5 — Cập nhật inline vào API spec (nếu có thay đổi)

Nếu Section 12 của `CR-{NNN}-SPEC.md` có nội dung, với mỗi endpoint:

1. Grep `docs/api/` để locate file chứa endpoint (API-ID hoặc method + path)
2. Edit trực tiếp vào API spec file — chỉ sửa field/row thực sự thay đổi

**Format đánh dấu**:

- Field được sửa: cập nhật ô Description/constraint, thêm `_(CR-NNN-Update)_`
- Field thêm mới: thêm row mới với `_(CR-NNN-New)_` trong ô Description
- Error condition sửa: cập nhật ô Condition, thêm `_(CR-NNN-Update)_`
- Cập nhật Version và Date trong header API spec file

Ví dụ:

```markdown
| `specificDate` | `string` | Conditional | Bắt buộc khi `mode=specific`; Mon–Fri; `> today` _(CR-NNN-Update)_ |
```

**Quy tắc**: thay nội dung trực tiếp — không append section riêng, không lưu history.
