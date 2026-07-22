---
name: data-flow
description: Sinh Data Creation Flow Document (`docs/requirements/DataFlows.md`) — thứ tự khởi tạo dữ liệu theo FK dependency layers để tránh lỗi khi setup hệ thống, import data, hoặc phát triển/test. Input chính là DB schema; PRD và BusinessFlows là context bổ sung.
---

# Data Flow

## Reference Files

Read these before executing the workflow:

- `docs/database/`
- `docs/requirements/PRD.md`
- `docs/requirements/BusinessFlows.md`

## Metadata

- **Output**: `docs/requirements/DataFlows.md`

## SKILL GOAL

Đọc DB schema để extract entities và FK constraints → build dependency graph → phân loại data theo creation phase → sinh `docs/requirements/DataFlows.md` với Mermaid dependency diagrams, phase-by-phase creation steps, validation checklists, và gotchas table.

---

## WORKFLOW

### Phase 1 — Schema Analysis (PRIMARY INPUT)

1. **Đọc tất cả files trong `docs/database/`** (schema files, migration files, entity definitions):
   - Extract: tên table, columns (NOT NULL, UNIQUE, DEFAULT), FK constraints (ON DELETE rule), ENUM types
   - Build dependency map: "table A depends on table B" = A có FK → B
   - Identify: root tables (no FKs), leaf tables (many FKs)

2. **Fallback nếu `docs/database/` trống hoặc chưa có**:
   - Đọc `docs/requirements/PRD.md` Section entities/data model
   - Mark tất cả FK inferences là `[INFERRED — verify with schema]`

### Phase 2 — Business Context

Đọc bổ sung để xác định:

- **`docs/requirements/PRD.md`**: ai tạo data nào, khi nào (human import / system auto / Celery / user action), data lifecycle, retention rules
- **`docs/requirements/BusinessFlows.md`**: map data creation vào flow steps (BF-01 creates what?)

Từ đó phân loại từng entity:

- **Master data (pre-seed)**: tồn tại trước go-live, tạo bởi admin hoặc import
- **Data auto (Celery)**: tạo tự động theo lịch
- **Operational runtime**: tạo bởi user actions hoặc system events

### Phase 3 — Xác Nhận

Trình bày với user:

- Entity list + layer assignment (L0 root → L6 operational)
- Bất kỳ entity nào `[INFERRED]` hoặc không rõ creator/trigger

Hỏi user confirm trước khi viết file.

### Phase 4 — Sinh Output

Viết `docs/requirements/DataFlows.md` theo format bên dưới. Nếu file đã tồn tại, update và bump version.

---

## OUTPUT FORMAT

```markdown
# Thứ Tự Khởi Tạo Dữ Liệu — [System Name]

> Tránh lỗi FK dependency khi setup hệ thống, import data, hoặc dev/test.

## 1. Tổng Quan

| Entity     | Phase   | Layer | Tạo bởi                           | Phụ thuộc vào |
| ---------- | ------- | ----- | --------------------------------- | ------------- |
| table_name | Phase N | LN    | Pre-seed / Import / Celery / User | dep1, dep2    |

## 2. Quick Reference

\`\`\`
PHASE 1: root → users → assignments
PHASE 2: monthly_cycles → eligibility
PHASE 3: operational (runtime)
\`\`\`

## Change Log

| Version | Date | Author | Changes |
```

---

## KEY PRINCIPLES

- **Schema là source of truth** — suy luận từ PRD chỉ khi schema chưa có; luôn mark `[INFERRED]`
- **FK constraint = hard dependency** — table có FK phải được tạo SAU table mà nó reference
- **Phân biệt rõ**: pre-seed (manual/import) / auto (Celery/trigger) / runtime (user action) — không gộp chung
- **Gotchas từ constraints**: NOT NULL + no default = required field; UNIQUE = import validation needed; self-referencing FK = import order matters
- **Không tạo thủ công**: data do system auto-gen (audit logs, notifications) phải được note rõ "do NOT pre-create"
- Output sinh ra tuyệt đối tuân thủ Output template, không được tự ý thêm hoặc bớt nội dung
- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
