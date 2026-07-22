---
name: us-dependencies
description: Sinh phần "Development Order" vào `docs/requirements/UserStories.md` — xây dựng Dependency Map tree thể hiện thứ tự phát triển US dựa trên data dependency. Các nhánh cùng cấp có thể phát triển song song; thứ tự trong nhánh là topological (upstream trước).
---

# Us Dependencies

## Reference Files

Read these before executing the workflow:

- `docs/requirements/UserStories.md`
- `docs/requirements/DataFlows.md`
- `docs/requirements/PRD.md`

## Metadata

- **Output**: `docs/requirements/UserStories.md`

## SKILL GOAL

Đọc `UserStories.md` (US list + priorities) và `DataFlows.md` (data dependency) để xây dựng dependency graph giữa các Epic/US → tạo Dependency Map tree dạng `|_` → append section "Development Order" vào `UserStories.md`.

---

## WORKFLOW

### Phase 1 — Đọc Input

1. **`docs/requirements/UserStories.md`**: Đọc toàn bộ US list — lấy US ID, story title, MoSCoW priority, epic grouping
2. **`docs/requirements/DataFlows.md`** (PRIMARY): Đọc để xác định với mỗi Epic/US:
   - Epic này **produces** data gì (tạo ra entity/table nào)
   - Epic này **requires** data gì (cần entity/table nào đã tồn tại trước)
3. **Fallback nếu DataFlows.md chưa có**: Suy luận từ `PRD.md` dựa trên Epic order và business context. Mark tất cả là `[INFERRED — review khi có DataFlows.md]`

### Phase 2 — Build Dependency Graph

**Step 1 — Epic→Epic dependency**:

- Epic-B depends on Epic-A nếu: Epic-B requires data mà Epic-A produces
- Xác định root node (Epic không phụ thuộc Epic nào)
- Xác định các nhánh parallel (cùng cha, không phụ thuộc nhau)
- Xác định node có nhiều cha (multiple dependencies)

**Step 2 — Assign US order trong mỗi Epic**:

- Trong mỗi Epic: topological sort theo data dependency
- Must Have US ưu tiên trước trong cùng Epic

**Step 3 — Xử lý multi-parent nodes**:

- Node phụ thuộc nhiều Epic → đặt vào nhánh chính, dùng `*(cần Epic X)*` để ghi nhận dep thứ hai
- Node đã xuất hiện ở nhánh khác → dùng `(→ Epic N)` thay vì vẽ lại

### Phase 3 — Confirm với User

**Trình bày draft tree** và hỏi:

- Có dependency nào cần điều chỉnh không?
- Có Epic nào thiếu không?

Chỉ ghi file sau khi user xác nhận.

### Phase 4 — Ghi Output

Thêm/update section `## Development Order` vào `docs/requirements/UserStories.md` — đặt **sau US list và trước Change Log**.

---

## OUTPUT FORMAT

````markdown
## Development Order

> Thứ tự phát triển User Stories dựa trên data dependency (DataFlows.md) và MoSCoW priority.
> Các nhánh cùng cấp có thể phát triển **song song** bởi các team khác nhau; thứ tự mũi tên `→` trong mỗi nhánh là thứ tự **topological** (upstream trước, downstream sau).

### Dependency Map

> `|_` = phụ thuộc vào node cha ngay trên. `*(cần X)*` = node có nhiều cha — ngoài cha trực tiếp trong cây, còn cần Epic X hoàn thành. `(→ Epic N)` = con trỏ tới node đã xuất hiện ở nhánh khác (tránh vẽ lại). `[Deferred]` = không phát triển trong scope hiện tại.

\```
<Root Epic>: US-X.Y → US-X.Z
|_ <Child Epic A>: US-A.1 → US-A.2
| |_ <Grandchild Epic> _(cần <Other Epic>)_: US-B.1 → US-B.2
|_ <Child Epic B>: US-C.1
| |_ (→ <Grandchild Epic>)
|\_ [Deferred]: US-X.X, US-Y.Y
\```
````

---

## KEY PRINCIPLES

- **Dependency tree = development order** — không phải sprint; không phải wave
- **DataFlows.md là source of truth** — nếu chưa có: fallback + mark [INFERRED], không block
- **Topological order trong nhánh** — Epic/US upstream (produces data) đứng trước downstream (requires data)
- **Parallel = cùng cấp trong tree** — các nhánh cùng cấp có thể phát triển song song
- **Multi-parent → `*(cần X)*`** — khi Epic phụ thuộc nhiều hơn 1 Epic khác
- **Cross-reference → `(→ Epic N)`** — tránh vẽ lại node đã xuất hiện ở nhánh khác
- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
