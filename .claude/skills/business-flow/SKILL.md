---
name: business-flow
description: Sinh Business Flow Document (`docs/requirements/BusinessFlows.md`) — mô tả các luồng nghiệp vụ chính của hệ thống với Mermaid flowchart diagrams, actor table, summary table, và changelog. Invoke khi cần tạo mới hoặc cập nhật business flow documentation từ PRD và User Stories.
---

# Business Flow

## Reference Files

Read these before executing the workflow:

- `docs/requirements/PRD.md`
- `docs/requirements/UserStories.md`

## Metadata

- **Output**: `docs/requirements/BusinessFlows.md`

## SKILL GOAL

Phân tích PRD và User Stories để xác định các major business processes, sau đó sinh `docs/requirements/BusinessFlows.md` với Mermaid `flowchart TD` diagrams cho từng flow, actors table, summary table, và changelog.

---

## WORKFLOW

### Phase 1 — Đọc References

Đọc toàn bộ:

1. `docs/requirements/PRD.md` — xác định: actors/roles, functional requirements (FR), business rules, major processes
2. `docs/requirements/UserStories.md` — nhóm stories theo Epic → map ra business processes tương ứng

Từ đó xác định:

- Danh sách **actors** (human + system) với vai trò
- Danh sách **business flows** cần vẽ (1 flow per major process/Epic, không phải per story)
- FR IDs và US IDs liên quan cho từng flow

### Phase 2 — Gap Analysis

Nếu có process không đủ rõ để vẽ flow (missing triggers, missing decision points, unclear actors):

- Hỏi user trực tiếp về phần còn thiếu
- Hoặc invoke skill `elicitation` nếu cần nhiều info hơn:

  ```text
  Execute skill elicitation `.claude/skills/elicitation/SKILL.md` Detail Mode for [process name]
  ```

### Phase 3 — Xác Nhận Trước Khi Viết

Trình bày với user:

- Danh sách BF IDs dự kiến + tên + mô tả ngắn
- Actors table
- Hỏi: có flow nào cần thêm, bỏ, hoặc gộp không?

Chỉ tiến hành Phase 4 sau khi user xác nhận.

### Phase 4 — Sinh Output

Viết `docs/requirements/BusinessFlows.md` theo format bên dưới. Nếu file đã tồn tại, update các flows bị thay đổi và bump version trong changelog.

---

## OUTPUT FORMAT

```markdown
# Business Flows — [System Name]

> **Version**: X.Y | **Date**: YYYY-MM-DD | **Status**: Draft
> **Nguồn**: PRD vX.Y + UserStories vX.Y
> **Notation**: Mermaid flowchart (TD = top-down)

---

## Actors & System

| Actor         | Ký hiệu | Vai trò                  |
| ------------- | ------- | ------------------------ |
| Employee      | EMP     | ...                      |
| ...           | ...     | ...                      |
| System/Celery | SYS     | Auto-triggered processes |

---

## BF-01: [Tên Flow]

**Nguồn**: FR1, FR2 | **US**: US-1.1, US-1.2
**Mô tả**: [1–2 câu mô tả mục đích của flow]

\`\`\`mermaid
flowchart TD
A([Trigger]) --> B[Action]
B --> C{Decision?}
C -- Yes --> D[Happy path]
C -- No --> E[Exception path]
\`\`\`

---

## Summary

| ID    | Flow | Actors   | Triggers | Kết quả |
| ----- | ---- | -------- | -------- | ------- |
| BF-01 | ...  | EMP, SYS | ...      | ...     |

---

## Change Log

| Version | Date       | Author | Changes |
| ------- | ---------- | ------ | ------- |
| 1.0     | YYYY-MM-DD | BA     | Initial |
```

---

## KEY PRINCIPLES

- **1 flow = 1 major process** — không vẽ flow per story; gộp stories liên quan vào cùng 1 flow
- **Actors phải là người/role có trong hệ thống** — không dùng "User" chung chung; dùng "Employee", "HR Admin", v.v.
- **Flowchart TD chỉ mô tả business logic** — không có API calls, HTTP codes, hoặc DB operations
- **Mỗi flow phải có trigger và kết quả rõ ràng** — không vẽ flow không có điểm bắt đầu/kết thúc
- **Quyết định (decision diamonds) phải phản ánh business rules** — không phải technical conditions
- Tuyệt đối tuân thủ theo cấu trúc OUTPUT FORMAT, không được tự ý thêm hoặc bớt nội dung
- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
