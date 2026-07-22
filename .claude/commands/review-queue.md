---
name: review-queue
description: 'Hiển thị tasks đang chờ human review. Use when user says "review queue", "tasks cần review", "đang chờ review gì".'
---

# Review Queue

Hiển thị danh sách tasks đang chờ human review.

## Quy trình

### 1. Đọc tracking

- Review Queue list: đọc từ `docs/tasks/sprint-*/sprint-*-tracking.md` (file mới nhất)
- Task status chi tiết: đọc từ `docs/tasks/sprint-*/us-tasks/*.md`

### 2. Hiển thị Review Queue

Với mỗi task đang ở status `review`:

| Task | Type | AI Confidence | Reviewer | Waiting Since | Priority | Output Link |

### 3. Review guidance

Dựa trên AI Confidence + US Complexity, gợi ý:

- 🟢 High + Simple → Quick review (5 min)
- 🟢 High + Medium → Standard review (15 min)
- 🟡 Medium → Focus on uncertain areas trong output file
- 🔴 Low → Deep review, có thể cần meeting clarify

### 4. Link output files

Với mỗi task, link tới file output tại `docs/tasks/sprint-{N}/reviews/{task-id}-output.md`
