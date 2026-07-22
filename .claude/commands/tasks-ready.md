---
name: tasks-ready
description: 'Hiển thị danh sách tasks sẵn sàng trong sprint. Use when user says "tasks ready", "task nào ready", "task tiếp theo", "next task", "làm gì tiếp".'
argument-hint: "[reviewer-name] (optional)"
---

# Tasks Ready

Tìm task ready tiếp theo trong sprint và đề xuất cho user.

Hỗ trợ filter:

- `tasks ready` → Hiển thị tất cả tasks ready (cho PM overview)
- `tasks ready Code-1` → Chỉ tasks có Reviewer = Code-1
- `tasks ready BA` → Chỉ tasks có Reviewer role = BA (task type SPEC)

## Quy trình

### 1. Đọc tracking

- Scan `docs/tasks/sprint-*/us-tasks/*.md` (tất cả US files trong sprint mới nhất) để lấy task status

### 2. Tìm tasks ready

- Liệt kê tất cả tasks có status = `new`
- Verify dependencies đã done (không phải blocked ẩn)

### 3. Xếp ưu tiên

Thứ tự ưu tiên:

1. Tasks trên critical path (unblock nhiều tasks downstream nhất)
2. Tasks thuộc US có priority cao hơn (P0 > P1 > P2)
3. Tasks thuộc US đang in-progress (hoàn thành US trước khi bắt đầu US mới)
4. Foundation tasks trước Spec trước Code trước Test

### 4. Hiển thị kết quả

Hiển thị 1 bảng duy nhất gồm tất cả tasks ready, xếp theo ưu tiên:

| #   | Task | Type | US  | Reviewer | Lý do ưu tiên |
| --- | ---- | ---- | --- | -------- | ------------- |

- Nếu có argument filter:
  - Match theo Reviewer name (exact match)
  - Hoặc match theo role → filter task type (BA→SPEC, Dev→BE/FE/CODE, QC→TC/IT/E2E, Arch→API)
- Hỏi user muốn execute task nào
