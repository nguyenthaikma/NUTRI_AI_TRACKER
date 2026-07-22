---
name: screen-list
description: 'Generate Screen List document mapping User Stories and requirements to UI screens. Use when: user says "screen list", "danh sách màn hình", "gen screen list", "tạo screen list", "màn hình hệ thống", or needs to identify all screens from User Stories/PRD.'
argument-hint: "[scope]"
---

# Screen List

Generate Screen List cho `$ARGUMENTS`.

**Nếu không có argument**: Generate toàn bộ Screen List từ tất cả User Stories.
**Nếu có argument** (vd: "Epic 3", "module Auth", "check-in flow"): Chỉ generate cho scope đó.

---

## Workflow

### Step 0 – Load Agent

Read and adopt the business-analyst persona from `.claude/agents/business-analyst.md`. Load and use ALL skills defined in that agent's frontmatter.

### Step 1 – Read Reference Documents

| Document             | Path                                 | Purpose                                    |
| -------------------- | ------------------------------------ | ------------------------------------------ |
| User Stories         | `docs/requirements/UserStories.md`   | Primary input — flows, actors, ACs         |
| PRD                  | `docs/requirements/PRD.md`           | FRs, UI design goals (Section 6)           |
| Business Flows       | `docs/requirements/BusinessFlows.md` | Process flows, touchpoints                 |
| Existing Screen List | `docs/spec/screen/screen-list.md`    | Existing screens (nếu có, tránh trùng lặp) |

### Step 2 – Determine Scope

- **Có `$ARGUMENTS`**: Chỉ analyze và generate screens cho scope được chỉ định. Bỏ qua các Epic/module không liên quan.
- **Không có `$ARGUMENTS`**: Generate toàn bộ Screen List từ tất cả User Stories — bao gồm tất cả modules.

### Step 3 – Execute Skill

Execute skill screen-list `.claude/skills/screen-list/SKILL.md`

Lưu ý khi execute:

- Tuân thủ nghiêm ngặt cấu trúc output từ skill (ID format, module grouping, state screens)
- Không bỏ sót Empty State, Error State, Success State screens
- Mỗi màn hình phải liên kết được với ít nhất một User Story hoặc AC
- Output vào `docs/spec/screen/screen-list.md`

### Step 4 – Review & Iterate

Sau khi draft xong:

1. Trình bày kết quả Markdown (dạng có thể copy)
2. Tóm tắt: số module, số screen, số state screen
3. Hỏi user: "Bạn muốn điều chỉnh, thêm màn hình, hoặc tách module gì không?"
4. Iterate cho đến khi user xác nhận

---

## Notes

- **Output language**: Tiếng Việt cho Function/mô tả; PascalCase English cho Screen name
- **Output file**: `docs/spec/screen/screen-list.md`
- **ID format**: `SCR_[MODULE]_XXX` (ví dụ: `SCR_AUTH_001`, `SCR_CHECKIN_003`)
- **State screens bắt buộc**: Empty State, Error State cho các màn hình danh sách và form
- **No inference**: Chỉ generate screens có thể trace về User Story hoặc AC cụ thể
