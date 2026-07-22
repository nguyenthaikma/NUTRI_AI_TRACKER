---
name: "moscow-priority"
description: "Đánh giá và gán MoSCoW Priority (Must Have / Should Have / Could Have / Won't Have) cho tất cả User Stories dựa trên business context và tiêu chí đã định nghĩa. Use when: (1) Cần assign priority cho stories mới, (2) Review và cân chỉnh lại priority hiện tại, (3) Chuẩn bị backlog trước Sprint Planning."
---

# Moscow Priority

## Reference Files

Read these before executing the workflow:

- `docs/requirements/UserStories.md`
- `docs/requirements/PRD.md`

## Metadata

- **Output**: `docs/requirements/UserStories.md`
- **Templates**: `.claude/templates/requirement/story-tmpl.yaml`

## SKILL GOAL

Đảm bảo mỗi User Story có **Priority** field chính xác phản ánh giá trị business và phạm vi release, làm nền tảng cho Sprint Planning. Mỗi quyết định priority phải có lý do rõ ràng và traceable theo tiêu chí trong `.claude/skills/moscow-priority/references/moscow-rule.md`.

---

## WORKFLOW

### Phase 1: Đọc References

Đọc các file sau trước khi bắt đầu đánh giá:

1. `docs/requirements/UserStories.md` — nắm toàn bộ Epics và Stories hiện tại
2. `docs/requirements/PRD.md` — hiểu release scope, target users, business goals
3. `.claude/skills/moscow-priority/references/moscow-rule.md` — tiêu chí đánh giá MoSCoW và self-check questions

### Phase 2: Elicitation (nếu context chưa đủ)

Nếu thông tin sau chưa rõ từ PRD hoặc context user cung cấp, hỏi trước khi đánh giá:

| #   | Câu hỏi                                                                                                 | Mục đích                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 1   | Release scope là gì? (MVP / Phase 1 / Phase 2?)                                                         | Xác định boundary Won't Have                                                             |
| 2   | Timeline dự kiến? (Số sprints, ngày go-live?)                                                           | Xác định what fits trong release                                                         |
| 3   | User roles nào active trong release này?                                                                | Tránh Must Have cho roles chưa có                                                        |
| 4   | Epic nào là core business flow không thể thiếu?                                                         | Anchor Must Have                                                                         |
| 5   | Có yêu cầu compliance / pháp lý nào bắt buộc không?                                                     | Compliance = Must Have tự động                                                           |
| 6   | Master data (dự án, team, phòng ban...) có thể hardcode / pre-populate vào DB cho initial launch không? | Nếu **Có** → Admin UI CRUD = Could Have; Nếu **Cần thay đổi thường xuyên** → Should Have |
| 7   | Với từng import/sync story: các stories import **data khác nhau** hay cùng data type?                   | Nếu khác nhau → đánh giá độc lập, KHÔNG downgrade story này vì story kia đã Must Have    |

> **Skip elicitation** nếu: user đã cung cấp context rõ ràng, hoặc PRD đã define release scope.

### Phase 3: Evaluate và Draft

Duyệt theo từng **Epic** (không phải story riêng lẻ) để đảm bảo coherent priority trong cùng Epic:

1. Xác định Epic type theo bảng mặc định trong `moscow-rule.md`
2. Áp dụng self-check 4 câu hỏi cho từng story
3. Ghi nhận lý do ngắn gọn (≤ 10 từ) cho mỗi assignment

**Output nội bộ Phase 3** (chưa trình bày user): Draft bảng với Story ID, Title, Priority đề xuất, Lý do.

### Phase 4: Review với User

Trình bày bảng đề xuất để user review trước khi ghi file:

```text
| Story ID | Tên Story | Priority đề xuất | Lý do |
|----------|-----------|-----------------|-------|
| US-1.1   | Đăng nhập Google OAuth | Must Have | Core auth — gate cho toàn hệ thống |
| US-2.1   | ...       | Should Have     | High value, workaround manual khả thi |
...
```

Sau bảng, hỏi:

> _"Bạn có muốn điều chỉnh priority của story nào không trước khi tôi cập nhật file?"_

- Nếu user yêu cầu thay đổi → cập nhật draft và trình bày lại phần thay đổi
- Nếu user confirm → chuyển sang Phase 5

### Phase 5: Cập nhật UserStories.md

Sau khi user confirm:

1. Ghi `**Priority**: <value>` vào field Priority của mỗi story trong `UserStories.md`
   - Nếu story đã có Priority field → overwrite giá trị cũ
   - Nếu story chưa có Priority field → thêm ngay sau `**Status**: ...`
2. Cập nhật Summary Table nếu có cột Priority (thêm số lượng theo mức MoSCoW)
3. Thêm Change Log entry:

   ```text
   | <date> | <version+1> | MoSCoW Priority: gán priority cho X stories (Must Have: Y, Should Have: Z, Could Have: W) | <author> |
   ```

---

## KEY PRINCIPLES

1. **Epic-first thinking** — Đánh giá theo Epic để tránh inconsistency giữa các stories cùng nhóm
2. **Business-driven** — Priority phản ánh business value và release constraint, không phải technical complexity
3. **Confirm trước khi ghi** — KHÔNG tự động update file mà không có user approval rõ ràng
4. **Lý do rõ ràng** — Mỗi assignment phải có lý do ngắn gọn, traceable theo tiêu chí trong `moscow-rule.md`
5. **Tránh Must Have inflation** — Nếu tất cả stories là Must Have → chưa prioritize, hãy review lại

---

## EVALUATION RULES

Xem đầy đủ tiêu chí tại `.claude/skills/moscow-priority/references/moscow-rule.md`.

---

## OUTPUT FORMAT

### Bảng đề xuất (Phase 4)

```markdown
## MoSCoW Priority — Đề xuất

| Story ID | Tên Story               | Priority    | Lý do                                     |
| -------- | ----------------------- | ----------- | ----------------------------------------- |
| US-1.1   | Đăng nhập Google OAuth  | Must Have   | Core auth — gate cho toàn hệ thống        |
| US-1.2   | Đăng xuất               | Must Have   | Security — phải có session termination    |
| US-2.1   | Xem danh sách nhân viên | Should Have | HR cần, workaround manual report tạm thời |
| US-7.4   | Shift Work quốc tế      | Could Have  | Edge case — ít user, defer được           |

...

**Tổng kết:** Must Have: X | Should Have: Y | Could Have: Z | Won't Have: W | Tổng: N
```

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
