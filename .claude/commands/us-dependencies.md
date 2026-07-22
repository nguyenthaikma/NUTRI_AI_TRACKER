---
name: us-dependencies
description: 'Sinh phần "Development Order" vào UserStories.md — xây dựng Dependency Map tree thể hiện thứ tự phát triển US dựa trên data dependency và MoSCoW priority. Use when: user says "us-dependencies", "dependency map", "thứ tự phát triển US", "tạo dependency map", "us dependency".'
---

# Us Dependencies

Sinh Development Order cho `docs/requirements/UserStories.md`.

---

## Workflow

### Step 0 – Load Agent

Read and adopt the business-analyst persona from `.claude/agents/business-analyst.md`.

### Step 1 – Read Reference Documents

| Document     | Path                               | Purpose                                             |
| ------------ | ---------------------------------- | --------------------------------------------------- |
| User Stories | `docs/requirements/UserStories.md` | US list, priorities, epic grouping                  |
| DataFlows    | `docs/requirements/DataFlows.md`   | Data dependency — US produces/requires which tables |
| PRD          | `docs/requirements/PRD.md`         | Fallback context nếu DataFlows.md chưa có           |

### Step 2 – Execute Skill

Execute skill us-dependencies `.claude/skills/us-dependencies/SKILL.md`

Lưu ý khi execute:

- Đọc đầy đủ `DataFlows.md` trước khi build dependency graph
- Nếu `DataFlows.md` chưa tồn tại → fallback suy luận từ PRD + mark `[INFERRED]`
- Confirm Dependency Map với user trước khi ghi file
- Append/update section `## Development Order` trong `UserStories.md` (sau US list, trước Change Log)

### Step 3 – Review & Iterate

Sau khi draft xong:

1. Trình bày draft Dependency Map tree (dạng có thể copy)
2. Tóm tắt: số nhánh độc lập, tổng US
3. Hỏi user: "Bạn muốn điều chỉnh dependency nào không?"
4. Iterate cho đến khi user xác nhận

---

## Notes

- **Output file**: `docs/requirements/UserStories.md` (update in-place)
- **DataFlows.md là source of truth** — nếu chưa có, chạy `/data-flow` trước để sinh file này
- **Không dùng Wave numbering** — chỉ thể hiện dependency bằng tree structure
