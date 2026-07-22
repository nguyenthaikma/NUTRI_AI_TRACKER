---
name: self-review-spec
description: Self-review US spec and all related API specs after completing an API task to detect inconsistencies. Use when finishing an API spec task or when user says "self-review", "review spec", "kiểm tra đồng bộ spec".
argument-hint: "[US-X.Y]"
---

# Self-Review Spec

Review spec cho story `$ARGUMENTS`.

**If no story-id provided**: Ask "Which User Story do you want to review? (e.g., US-3.4)"

Active business-analyst Agent to analyze and review the spec.

---

## Workflow

### Step 0 – Load Agent

Read and adopt the business-analyst persona from `.claude/agents/business-analyst.md`. Load and use ALL skills defined in that agent's frontmatter.

### Step 1 – Execute Skill

Execute skill self-review-spec `.claude/skills/self-review-spec/skill.md` with `$ARGUMENTS` as the US ID.

---

## Notes

- **Output language**: Vietnamese
- **No auto-fix**: Không tự sửa file khi chưa được user xác nhận scope fix
