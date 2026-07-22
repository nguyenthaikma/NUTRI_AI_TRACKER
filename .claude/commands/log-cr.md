---
name: log-cr
description: "Tạo CR mới: AI tạo file CR-NNN.md từ template + update cr-list. Use when BA phát hiện cần thay đổi spec/code của US đã done."
argument-hint: '"mô tả thay đổi" "triggered-by" "US-X.X, US-Y.Y"'
---

# Log Cr

Tạo Change Request mới từ `$ARGUMENTS`.

**Nếu không có argument**: Báo lỗi với hướng dẫn:

```text
Cú pháp: /log-cr "mô tả thay đổi" "triggered-by" "US-X.X, US-Y.Y"
Ví dụ:   /log-cr "Thêm field account_name vào users table" "BA requirement" "US-1.1, US-2.2"
```

## Quy trình

### 1. Parse arguments

- `description` = argument đầu tiên trong dấu nháy kép — mô tả ngắn gọn thay đổi (what + why)
- `triggered_by` = argument thứ hai — nguồn phát sinh (VD: `BA requirement`, `US-3.2-SPEC review`, `Human Review`)
- `affected_us` = argument thứ ba — danh sách US bị ảnh hưởng (VD: `US-1.1, US-2.2`)

**Nếu thiếu argument** → hỏi BA **1 lần duy nhất** (tất cả trong cùng 1 message):

```text
Cần thêm thông tin để tạo CR:
1. Mô tả thay đổi (what + why):
2. Triggered by (VD: BA requirement, US-X.X-review, Human Review):
3. Affected US (VD: US-1.1, US-2.2):
```

### 2. Xác định CR number

- Đọc `docs/tasks/changes/cr-list.md`
- Tìm CR ID lớn nhất hiện có (scan cả folder `docs/tasks/changes/CR-tasks/` để không bỏ sót)
- CR number tiếp theo = max + 1, format 3 chữ số (VD: `024`)
- `CR_ID` = `CR-{NNN}`

### 3. Phân tích impact → đề xuất task list

AI phân tích `description` và `affected_us` để suy luận tasks nào cần thiết, dựa trên heuristics:

| Dấu hiệu trong description                      | Tasks likely cần              |
| ----------------------------------------------- | ----------------------------- |
| Thêm/sửa/xóa field trong response, endpoint mới | BE, FE, TC                    |
| Sửa business logic, calculation, batch job      | BE, TC (FE nếu có hiển thị)   |
| Sửa UI layout, label, màu sắc, flow màn hình    | FE, TC (không cần BE)         |
| Sửa DB schema, thêm/bỏ column                   | BE, TC (FE nếu hiển thị data) |
| Chỉ sửa spec/doc, không đổi code                | Chỉ TC (BE/FE = N/A)          |
| Refactor internal (rename, restructure)         | BE hoặc FE tùy layer          |

> **Lưu ý**: CR không bao giờ sinh task API-spec. API spec được cập nhật inline trong CR-SPEC hoặc CR-BE — không tạo task riêng.

Sau khi phân tích, hiển thị đề xuất và hỏi BA confirm **1 lần**:

```text
Phân tích CR-{NNN}: "{description}"

Đề xuất task list:
  ✅ CR-{NNN}-BE   — {lý do cần hoặc N/A}
  ✅ CR-{NNN}-FE   — {lý do cần hoặc N/A}
  ✅ CR-{NNN}-TC   — {lý do cần hoặc N/A}

Xác nhận? (Enter = đồng ý, hoặc gõ tasks cần điều chỉnh VD: "FE=N/A")
```

### 4. Tạo file CR-NNN.md

Tạo `docs/tasks/changes/CR-tasks/CR-{NNN}.md` từ template, điền:

```markdown
# CR-{NNN} — {description}

> **CR ID**: CR-{NNN}
> **Date**: {ngày hôm nay}
> **Triggered by**: {triggered_by}
> **Affected US**: {affected_us}
> **Status**: 🆕 new

---

## 1. Mô tả tổng quan

{description}

---

## 2. Task Breakdown

> Tasks không áp dụng → Status = `N/A`. Tasks phụ thuộc CR-{NNN}-SPEC được unblock sau khi SPEC approved.

| ID            | Task                 | Type | Mode | Status      | Reviewer | AI Confidence % | Review Result | Est(h) | Actual(h) | Saving% | Started | Completed | Notes     |
| ------------- | -------------------- | ---- | ---- | ----------- | -------- | --------------- | ------------- | ------ | --------- | ------- | ------- | --------- | --------- |
| CR-{NNN}-SPEC | CR Analysis & Impact | SPEC | AI   | 🆕 new      | BA       | -               | -             | -      | -         | -       | -       | -         | -         |
| CR-{NNN}-BE   | Backend changes      | BE   | AI   | {BE_status} | TechLead | -               | -             | -      | -         | -       | -       | -         | {BE_note} |
| CR-{NNN}-FE   | Frontend changes     | FE   | AI   | {FE_status} | TechLead | -               | -             | -      | -         | -       | -       | -         | {FE_note} |
| CR-{NNN}-TC   | Testcase design      | TC   | AI   | {TC_status} | BA       | -               | -             | -      | -         | -       | -       | -         | {TC_note} |
```

### Rules cho status từng task

- Task được chọn N/A → Status = `N/A`, Notes = `N/A`
- Task active (không N/A) → Status = `🚫 blocked`, Notes = `Blocked by CR-{NNN}-SPEC`
- SPEC luôn = `🆕 new` (không bị block)

### 5. Update cr-list.md

Thêm row vào cuối bảng trong `docs/tasks/changes/cr-list.md`:

```text
| CR-{NNN} | {description} | {triggered_by} | {ngày hôm nay} | {affected_us} | 🆕 new | [CR-{NNN}.md](CR-tasks/CR-{NNN}.md) |
```

### 6. Thông báo

```text
✅ CR-{NNN} tạo thành công
   File: docs/tasks/changes/CR-tasks/CR-{NNN}.md
   Affected US: {affected_us}
   Tasks: SPEC + {danh sách tasks active} | N/A: {danh sách N/A hoặc "none"}

→ Tiếp theo: /execute CR-{NNN}-SPEC
```
