---
name: "task-tracking"
description: "Monitor task progress, manage AI-Human handoff workflow, and generate status reports. Use when checking task status, reviewing AI output, or tracking sprint progress."
---

# Task Tracking

## Reference Files

Read these before executing the workflow:

- `docs/tasks/sprint-*-tracking.md`

## Metadata

- **Agent**: `.claude/agents/project-manager.md`
- **Output**: `docs/tasks/task-status.md`, `docs/tasks/sprint-report.md`
- **Templates**: `.claude/templates/management/task-tracking-tmp.yaml`

## SKILL GOAL

Quản lý AI-Human handoff workflow: track task status, coordinate review, generate progress reports.

---

## AI-HUMAN WORKFLOW

### Status Lifecycle

```text
blocked → new → in_progress → review → done
                                 ↓ (reject)
                              in_progress (rework)
```

| Status      | Symbol           | Actor  | Next Action                      |
| ----------- | ---------------- | ------ | -------------------------------- |
| Blocked     | `🚫 blocked`     | System | Chờ dependency done              |
| New         | `🆕 new`         | System | AI/Dev bắt đầu                   |
| In Progress | `🔄 in_progress` | AI/Dev | Hoàn thành → submit review       |
| Review      | `👀 review`      | Human  | Approve → done / Reject → rework |
| Done        | `✔️ done`        | Human  | Unblock downstream tasks         |

### Handoff Rules

- AI completes task → status `👀 review`, notify reviewer (Slack)
- Human approves → status `✔️ done`, unblock downstream tasks
- Human rejects → status `🔄 in_progress` with feedback, AI reworks
- Rework > 3 cycles → escalate to Tech Lead

---

## AI CONFIDENCE SIGNAL

AI **bắt buộc** báo cáo confidence khi submit task để Human biết cần review kỹ ở đâu.

| Level  | Symbol | % Range | Khi nào                                | Review Guidance            |
| ------ | ------ | ------- | -------------------------------------- | -------------------------- |
| High   | 🟢     | 75–100% | Clear requirements, familiar pattern   | Quick check (5–15 min)     |
| Medium | 🟡     | 40–74%  | Một số phần ambiguous, pattern mới     | Focus vào flagged areas    |
| Low    | 🔴     | 0–39%   | Conflicting requirements, missing info | Deep review, clarify trước |

### Confidence Report (bắt buộc khi submit)

- Confidence level (🟢/🟡/🔴) + **AI Confidence %** (ví dụ: 82%) + lý do cụ thể
- Uncertain areas (reviewer cần focus)
- Questions for reviewer (nếu có)

> AI Confidence % dùng để so sánh với Pass Rate thực tế → **Calibration Gap** theo task type.
> Ghi vào cột `AI Confidence %` trong bảng AI Confidence Accuracy của tracking file.

#### Review priority matrix

| Confidence | Complexity | Review Depth               |
| ---------- | ---------- | -------------------------- |
| 🟢 High    | S          | Spot-check (5 min)         |
| 🟢 High    | M/L        | Quick review (15–30 min)   |
| 🟡 Medium  | Any        | Focus on uncertain areas   |
| 🔴 Low     | Any        | Deep review, clarify trước |

---

## FEEDBACK TRACKING

### Feedback Categories

| Category           | Code | Action                      |
| ------------------ | ---- | --------------------------- |
| None               | -    | First-pass approved ✅      |
| Minor fix          | MF   | Note, move on               |
| Missing validation | MV   | Add to pre-submit checklist |
| Missing edge case  | ME   | Update spec template        |
| Logic error        | LE   | Review requirements thêm    |
| Security issue     | SI   | Add security checklist      |
| Style/convention   | SC   | Update code guidelines      |

### Pattern Recognition

Feedback category xuất hiện **>= 3 lần** → tạo Pattern → thêm vào Pre-Submit Checklist để AI tự check trước khi submit.

### Trust Evolution

| Phase      | Condition     | Action                                            |
| ---------- | ------------- | ------------------------------------------------- |
| Sprint 1–2 | Learning      | Full review tất cả tasks                          |
| Sprint 3–4 | Pattern-based | Apply learnings, reduce rework                    |
| Sprint 5+  | Graduated     | Task type với 90%+ approval → reduce review depth |

---

## SPRINT TRACKING

### Sprint Boundaries

| Event              | Action                                        |
| ------------------ | --------------------------------------------- |
| Sprint Start       | Load tasks từ breakdown, reset daily counters |
| Mid-Sprint (Day 5) | Review progress vs plan, identify risks       |
| Sprint End         | Close sprint, handle carry-over               |

### Carry-over Rules

| Status cuối sprint | Action                            | Priority next sprint    |
| ------------------ | --------------------------------- | ----------------------- |
| `new` (chưa start) | Move to backlog hoặc next sprint  | Re-prioritize           |
| `in_progress`      | Continue next sprint              | High (đã invest effort) |
| `review`           | Prioritize review đầu sprint mới  | Highest (gần done)      |
| `blocked`          | Analyze blocker, decide keep/drop | Depends                 |
| `done`             | Close, count velocity             | -                       |

---

## WORKFLOW PHASES

### Phase 0: Adopt Agent Persona

Đọc `.claude/agents/project-manager.md` → adopt Project Manager persona.

### Phase 1: AI Picks Task

- Query tasks có status `🆕 new` (dependencies đã done)
- Ưu tiên: critical path > US priority cao > US đang in-progress > SPEC > API > CODE > TEST
- Change status: `new` → `in_progress`

### Phase 2: AI Executes

- Thực hiện task theo skill tương ứng (us-spec, api-spec, task-planning, etc.)
- Ghi nhận uncertain areas trong quá trình làm

### Phase 3: AI Submits for Review

- Tạo output file tại `docs/tasks/sprint-{N}/reviews/{task-id}-output.md`
  → Format: `review_output` trong template
- Viết AI Confidence Report bên trong output file:
  → Level (🟢/🟡/🔴) + **AI Confidence %** + lý do
  → Format: `review_output.sections.AI Confidence Report` trong template
- Ghi AI Confidence % vào cột `AI Confidence %` trong bảng **AI Confidence Accuracy** của tracking file
- Change status: `in_progress` → `review`
- Notify reviewer

### Phase 4: Human Reviews

- Review output + Confidence Report
- **Approve** (`pass_first` hoặc chấp nhận minor): status → `done`, unblock downstream tasks
  → Ghi `Review Result = pass_first` vào bảng **AI Confidence Accuracy**
- **Reject** (`rework_minor` / `rework_major`): status → `in_progress` với feedback cụ thể
  → Ghi `Review Result = rework_minor/rework_major` vào bảng **AI Confidence Accuracy**
  → AI append Rework Log vào cuối output file
  → Format: `rework_log.entry_template` trong template

---

## OUTPUT

Báo cáo theo template: `.claude/templates/management/task-tracking-tmp.yaml`

- Daily status: `docs/tasks/task-status.md`
- Sprint report: `docs/tasks/sprint-report.md`

---

## COMMANDS REFERENCE

| Command                  | Actor | Action                           |
| ------------------------ | ----- | -------------------------------- |
| `next-task`              | AI    | Lấy task tiếp theo (status: new) |
| `status`                 | Human | Xem sprint progress              |
| `review-queue`           | Human | Xem tasks đang chờ review        |
| `approve [id]`           | Human | Approve → done                   |
| `reject [id] [feedback]` | Human | Reject → in_progress             |
| `daily-report`           | Any   | Generate daily status            |
| `sprint-report`          | Any   | Generate sprint summary          |

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
