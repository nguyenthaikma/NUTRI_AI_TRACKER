---
name: sync-est
description: "Sync Est (h) — Traditional từ breakdown sang tracking. Use when PM đã điền Est thủ công trong breakdown và muốn cập nhật sang tracking file."
---

# Sync Est

## Reference Files

Read these before executing the workflow:

- `docs/tasks/sprint-{N}/sprint-{N}-planning.md`
- `docs/tasks/basic-design/basic-design-planning.md`
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint

## Metadata

- **Argument hint**: `[sprint-number | design]`
- **Output**: `docs/tasks/sprint-{N}/sprint-{N}-tracking.md`, `docs/tasks/basic-design/basic-design-tracking.md`

Sync cột `Est (h) — Traditional` từ breakdown file sang tracking file cho `$ARGUMENTS`.

## Quy trình

### 1. Xác định mode

| Argument            | Breakdown file                          | Tracking file                           | Target table                  |
| ------------------- | --------------------------------------- | --------------------------------------- | ----------------------------- |
| Số (VD: `1`, `2.1`) | `sprint-{N}/sprint-{N}-planning.md`     | `sprint-{N}/sprint-{N}-tracking.md`     | AI Productivity > By Task     |
| `design`            | `basic-design/basic-design-planning.md` | `basic-design/basic-design-tracking.md` | AI Productivity > By Artifact |
| _(không có)_        | Sprint mới nhất                         | Sprint tracking mới nhất                | AI Productivity > By Task     |

### 2. Đọc breakdown file

- Đọc file breakdown tương ứng theo mode
- **Sprint mode**: Tìm tất cả task rows trong bảng Tasks của mỗi US → lấy cột `Est (h) — Traditional`
- **Design mode**: Tìm tất cả artifact rows trong bảng Artifacts → lấy cột `Est (h) — Traditional`
- Bỏ qua các row có giá trị `-` (chưa điền)

### 3. Update tracking file

- Đọc file tracking tương ứng theo mode
- Tìm bảng target table theo mode
- Với mỗi task/artifact ID có Est value → update cột `Est (h) — Traditional` tương ứng
- Tự động tính lại `Saving %` nếu `Actual (h) — With AI` đã có giá trị:
  - `Saving % = (Est - Actual) / Est × 100` (làm tròn 1 chữ số thập phân)
- **Cập nhật Summary section** (tính lại toàn bộ sau khi sync):
  - `Total Est (h) — Traditional` = tổng Est của tất cả rows có giá trị số
  - `Total Actual (h) — With AI` = tổng Actual của tất cả rows có giá trị số (giữ nguyên nếu không thay đổi)
  - `Total Saving %` = `(Total Est - Total Actual) / Total Est × 100` — chỉ tính khi cả hai Total đều có giá trị
  - `Tasks with data` / `Artifacts with data` = số rows có cả Est và Actual

### 4. Báo cáo kết quả

#### Sprint mode

```text
✅ Synced Est (h) — Traditional: Sprint {N}

Updated {X} tasks:
| Task ID       | Est (h) — Traditional |
|---------------|----------------------|
| US-x.x-SPEC  | 2                    |
...

Skipped {Y} tasks (Est = '-', chưa điền):
- US-x.x-BE, US-x.x-FE, ...
```

##### Design mode

```text
✅ Synced Est (h) — Traditional: Sprint Design

Updated {X} artifacts:
| Artifact ID | Est (h) — Traditional |
|-------------|----------------------|
| DP-PRD      | 4                    |
| DP-ARCH     | 3                    |
...

Skipped {Y} artifacts (Est = '-', chưa điền):
- DP-UIUX, ...
```

## Lưu ý

- **Chỉ sync Est → tracking**, không thay đổi Actual hoặc status
- **Không override** nếu tracking đã có Est từ nguồn khác (hỏi confirm)
- **Saving %** chỉ tính khi cả Est và Actual đều có giá trị số
