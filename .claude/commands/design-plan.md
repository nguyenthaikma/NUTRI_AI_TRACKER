---
name: design-plan
description: 'Khởi tạo Sprint Design — tạo breakdown và tracking cho 6 basic design artifacts (PRD/ARCH/DB/US/UIUX/BF). Use when user says "design plan", "khởi tạo sprint design", "tạo sprint design".'

# Agent
agentFile: ".claude/agents/project-manager.md"
---

# Design Plan

Khởi tạo Sprint Design cho dự án.

**Adopt Agent Persona**: Đọc `.claude/agents/project-manager.md` → adopt persona Project Manager trước khi thực hiện.

## Kiểm tra trước

- Nếu `docs/tasks/basic-design/basic-design-planning.md` đã tồn tại → hỏi confirm trước khi overwrite
- Nếu `docs/tasks/basic-design/basic-design-tracking.md` đã có data → cảnh báo và hỏi confirm

## Quy trình

### 1. Hỏi reviewer assignment

Hỏi PM gán reviewer cho từng artifact (hiển thị default, PM có thể giữ nguyên hoặc đổi):

| ID      | Artifact                       | Reviewer (default) |
| ------- | ------------------------------ | ------------------ |
| DP-PRD  | Product Requirements Document  | PO / PM            |
| DP-ARCH | System Architecture Document   | Architect          |
| DP-DB   | Database Schema                | Architect          |
| DP-US   | User Stories (full backlog)    | BA / PO            |
| DP-UIUX | UI/UX Screen List & Wireframes | BA / UX            |
| DP-BF   | Business Flow                  | BA / PM            |

### 2. Tạo basic-design-planning.md

- Tạo `docs/tasks/basic-design/basic-design-planning.md` theo section `design_breakdown` trong `.claude/templates/management/task-breakdown-tmp.yaml` (6 artifacts)
- Gán Reviewer theo input từ bước 1
- AI tự ước tính và điền cột **AI Est (h) — Traditional** cho từng artifact dựa trên:
  - PRD: dựa trên số epics / user stories ước tính
  - ARCH: complexity tech stack
  - DB: số entities ước tính
  - US: số epics × avg stories/epic
  - UIUX: số screens ước tính
  - BF: số business processes / actor flows ước tính
- Để cột **Est (h) — Traditional** = `-` (PM điền thủ công sau)

### 3. Tạo / Reset basic-design-tracking.md

- Tạo hoặc reset `docs/tasks/basic-design/basic-design-tracking.md` theo section `basic_design_tracking` trong `.claude/templates/management/task-tracking-tmp.yaml`
- Init 6 artifacts với status `📋 not started`
- Gán Reviewer theo input từ bước 1

### 4. Thông báo

Hiển thị summary và hướng dẫn bước tiếp theo:

```text
✅ Sprint Design initialized

Artifacts (5):
| ID       | Artifact                          | Reviewer     | AI Est (h) |
|----------|----------------------------------|--------------|------------|
| DP-PRD   | Product Requirements Document    | [reviewer]   | [N]h       |
| DP-ARCH  | System Architecture Document     | [reviewer]   | [N]h       |
| DP-DB    | Database Schema                  | [reviewer]   | [N]h       |
| DP-US    | User Stories (full backlog)      | [reviewer]   | [N]h       |
| DP-UIUX  | UI/UX Screen List & Wireframes   | [reviewer]   | [N]h       |
| DP-BF    | Business Flow                    | [reviewer]   | [N]h       |

📁 Files created:
- docs/tasks/basic-design/basic-design-planning.md
- docs/tasks/basic-design/basic-design-tracking.md

⏭️ Next steps:
1. PM điền Est (h) — Traditional trong basic-design-planning.md
2. Chạy `sync-est design` để sync Est sang basic-design-tracking.md
3. Chạy `execute DP-PRD` (hoặc bất kỳ artifact nào) để bắt đầu
   → Tất cả 5 artifacts có thể thực hiện song song
```

## Output

- `docs/tasks/basic-design/basic-design-planning.md`
- `docs/tasks/basic-design/basic-design-tracking.md`

## Skill tham chiếu

- `.claude/templates/management/task-breakdown-tmp.yaml` (section: `design_breakdown`)
- `.claude/templates/management/task-tracking-tmp.yaml` (section: `basic_design_tracking`)
