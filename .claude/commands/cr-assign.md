---
name: cr-assign
description: "Gán CR vào sprint hiện tại để tracking. Use when CR cần xử lý trong sprint đang chạy."
argument-hint: "CR-NNN sprint-N"
---

# CR Assign

Gán CR `$ARGUMENTS` vào sprint tương ứng.

**Nếu không đủ argument** → báo lỗi:

```text
Cú pháp: /cr-assign CR-NNN sprint-N
Ví dụ:   /cr-assign CR-005 sprint-4
```

## Quy trình

### 1. Parse arguments

- `CR_ID` = argument 1 (VD: `CR-005`)
- `SPRINT` = argument 2 (VD: `sprint-4`)

### 2. Validate

- Kiểm tra file `docs/tasks/changes/CR-tasks/{CR_ID}.md` tồn tại
- Nếu không tồn tại → báo lỗi: `CR-{NNN} không tồn tại. Kiểm tra lại CR ID.`
- Kiểm tra sprint folder `docs/tasks/{SPRINT}/` tồn tại
- Nếu không tồn tại → báo lỗi: `Sprint {SPRINT} không tồn tại. Kiểm tra lại sprint name.`

### 3. Cập nhật CR-NNN.md

Thêm dòng `> **Sprint**: {SPRINT}` vào header của `docs/tasks/changes/CR-tasks/{CR_ID}.md`, ngay sau dòng `**Affected US**`:

```markdown
> **CR ID**: CR-NNN
> **Date**: YYYY-MM-DD
> **Triggered by**: ...
> **Affected US**: ...
> **Sprint**: sprint-N ← thêm dòng này
> **Status**: ...
```

**Nếu dòng Sprint đã tồn tại** → cập nhật giá trị (cho phép reassign sang sprint khác).

### 4. Cập nhật cr-list.md

Trong file `docs/tasks/changes/cr-list.md`, tìm row có CR ID = `{CR_ID}` và cập nhật cột `Sprint` từ `-` thành `{SPRINT}`.

### 5. Thông báo

```text
✅ CR-{NNN} đã được gán vào {SPRINT}
   File: docs/tasks/changes/CR-tasks/CR-{NNN}.md
   Sprint tracking: /tracking {SPRINT} để xem CR tasks

→ Log bug cho CR: /log-bug CR-{NNN}-BE "mô tả bug"
→ Xem sprint progress: /tracking {SPRINT}
```
