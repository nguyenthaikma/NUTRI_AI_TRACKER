---
name: sprint-plan
description: 'Sprint planning - breakdown User Stories thành tasks cho sprint mới. Use when user says "plan sprint", "sprint planning", "breakdown tasks cho sprint".'

# Agent
agentFile: ".claude/agents/project-manager.md"
---

# Sprint Plan

Thực hiện Sprint Planning cho sprint mới.

**Adopt Agent Persona**: Đọc `.claude/agents/project-manager.md` → adopt persona Project Manager trước khi thực hiện.

## Input

- Đọc `docs/tasks/product-backlog.md` để lấy US có status `🆕 ready`
- Đọc `WORKFLOW.md` để hiểu quy trình
- Nếu có sprint trước, đọc `docs/tasks/sprint-{N-1}/sprint-{N-1}-tracking.md` để check carry-over

## Quy trình

1. Hiển thị danh sách US status `🆕 ready` từ backlog → hỏi PM chọn US nào đưa vào sprint
2. Đánh giá complexity mỗi US (S/M/L) theo skill `task-planning`
3. Generate task breakdown theo chain phù hợp (A/B/C)
4. Xác định dependency map giữa các US
5. Tạo file `docs/tasks/sprint-{N}/sprint-{N}-planning.md`
6. Tạo file `docs/tasks/sprint-{N}/sprint-{N}-tracking.md` theo **`sprint_tracking_init.markdown_template`** trong `task-tracking-tmp.yaml`:
   - Thay thế tất cả biến `[N]`, `[DATE]`, `[TOTAL]`, `[AI_TASKS]`, `[MANUAL]`, `[NEW]`, `[BLOCKED]`, v.v. với giá trị thực tế tính từ US list đã chọn
   - Điền đầy đủ **By User Story** progress bars (1 dòng mỗi US)
   - Điền đầy đủ **All Tasks Status** links (1 dòng mỗi US)
   - Xem `sprint_tracking_init.variables` để biết cách tính từng biến
   - Xem `sprint_tracking_init.rules` để biết cách gắn ⚠️ Critical Path và tính count theo task type
7. **Tạo us-tasks files**: Với mỗi US trong sprint, tạo `docs/tasks/sprint-{N}/us-tasks/US-X.X.md` chứa task table theo format:

   ```text
   # US-X.X: [Title] — [S/M/L]
   > Sprint: Sprint N | Epic: [Epic Name]
   | ID | Task | Type | Mode | Status | Reviewer | AI Confidence % | Review Result | Est(h) | Actual(h) | Saving% | Started | Completed | Notes |
   ```

   - Mỗi row = 1 task trong chain (SPEC/API/BE/FE/TC/IT/E2E)
   - Status khởi tạo: `🆕 new` (nếu không có dependency) hoặc `🚫 blocked` (nếu có dependency chưa done)
   - IT/E2E mặc định `Mode = Manual`
   - Est(h), Actual(h), Saving%, AI Confidence %, Review Result = `-` khi khởi tạo

8. **Auto-update backlog**: Với mỗi US được đưa vào sprint, cập nhật `docs/tasks/product-backlog.md`:
   - Status: `📋 not started` / `🆕 ready` → `🔄 in-sprint`
   - Sprint column: → `Sprint N`

## Output

- `docs/tasks/sprint-{N}/sprint-{N}-planning.md`
- `docs/tasks/sprint-{N}/sprint-{N}-tracking.md`
- `docs/tasks/sprint-{N}/us-tasks/US-X.X.md` (1 file per US)
- `docs/tasks/product-backlog.md` (updated)

## Skill tham chiếu

- `.claude/skills/task-planning/SKILL.md`
- `.claude/templates/management/task-breakdown-tmp.yaml`
- `.claude/templates/management/task-tracking-tmp.yaml`
