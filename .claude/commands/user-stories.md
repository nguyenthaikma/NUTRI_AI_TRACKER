---
name: user-stories
description: 'Generate User Stories list following BA/CBAP standards with Acceptance Criteria in Gherkin format. Use when: user says "user stories", "generate stories", "viết user story", "tạo US", "sinh user story", "tạo user stories", or needs to convert PRD/business needs into structured story backlog with Epics, Stories, and ACs.'
argument-hint: "[scope]"
---

# User Stories

Generate User Stories cho `$ARGUMENTS`.

**Nếu không có argument**: Generate toàn bộ User Stories từ PRD.
**Nếu có argument** (vd: "Epic 3", "FR5", "authentication"): Chỉ generate cho scope đó.

---

## Workflow

### Step 0 – Load Agent

Read and adopt the business-analyst persona from `.claude/agents/business-analyst.md`. Load and use ALL skills defined in that agent's frontmatter.

### Step 1 – Read Reference Documents

| Document         | Path                                            | Purpose                                              |
| ---------------- | ----------------------------------------------- | ---------------------------------------------------- |
| PRD              | `docs/requirements/PRD.md`                      | Business requirements, FRs, BRs                      |
| Business Flows   | `docs/requirements/BusinessFlows.md`            | Process flows, actors, happy/exception paths         |
| Story template   | `.claude/templates/requirement/story-tmpl.yaml` | Output structure — follow exactly                    |
| AC Rules         | `.claude/skills/us-spec/references/ac-rule.md`  | Acceptance Criteria rules                            |
| Existing stories | `docs/requirements/UserStories.md`              | Existing stories (if file exists, avoid duplication) |

### Step 2 – Determine Scope

- **Có `$ARGUMENTS`**: Chỉ analyze và generate stories cho scope được chỉ định (Epic cụ thể, FR, hoặc tên tính năng). Bỏ qua các phần không liên quan.
- **Không có `$ARGUMENTS`**: Generate toàn bộ User Stories từ PRD — bao gồm tất cả các Epics.

### Step 3 – Execute Skill

Execute skill user-stories `.claude/skills/user-stories/SKILL.md`

Lưu ý khi execute:

- Tuân thủ nghiêm ngặt template từ `story-tmpl.yaml`
- Thực hiện đầy đủ Phase 2 (Analyze & Elicit) trước khi generate — không bỏ qua elicitation
- Áp dụng toàn bộ AC Rules từ `ac-rule.md`
- Output vào `docs/requirements/UserStories.md`

### Step 4 – Review & Iterate

Sau khi draft xong:

1. Trình bày kết quả Markdown (dạng có thể copy)
2. Tóm tắt: số Epic, số Story, số AC
3. Hỏi user: "Bạn muốn điều chỉnh, tách story, hoặc bổ sung gì không?"
4. Iterate cho đến khi user xác nhận

### Step 5 – Export xlsx (Tùy chọn)

Sau khi user approve Markdown draft, hỏi:

> "Bạn có muốn export ra file xlsx không?"

Nếu có, generate file Excel với các cột:

| Cột                 | Nguồn                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| No                  | Số thứ tự tuần tự                                                                               |
| Epic                | Tên Epic từ heading `# Epic`                                                                    |
| Story ID            | Identifier từ heading `## Story` (merge cells cho cùng Epic)                                    |
| Priority            | Giá trị từ field `**Priority**` trong story (Must Have / Should Have / Could Have / Won't Have) |
| User Story          | xác định từ heading `**Story**` Nội dung "As a... I want... so that..."                         |
| Acceptance Criteria | Tất cả ACs trong 1 cell, đánh số. Không bao gồm Change Log                                      |
| Note                | Ghi chú bổ sung (để trống ban đầu)                                                              |
| Implement by        | Người thực hiện (để trống ban đầu)                                                              |

---

## Notes

- **Output language**: Tiếng Việt
- **Template compliance**: Bắt buộc tuân theo `story-tmpl.yaml` — không tự ý thay đổi cấu trúc
- **Elicit first**: Không generate khi còn câu hỏi chưa được giải đáp
- **INVEST principle**: Mỗi story phải đáp ứng Independent, Negotiable, Valuable, Estimable, Small, Testable
