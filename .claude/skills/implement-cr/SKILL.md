---
name: implement-cr
description: Implement a Change Request (BE/FE/TC) using delta-first approach. Reads CR-SPEC + trace-index to build a precise implementation checklist before delegating to sub-agents. Prevents under/over-implementation by constraining scope to checklist only.
---

# implement-cr

## Mục tiêu

Implement CR task (BE / FE / TC) **đúng scope — không thiếu, không thừa, không sai** so với CR-SPEC.

Nguyên tắc cốt lõi:

- **Checklist trước, code sau** — Phase 3 tạo checklist từ CR-SPEC + trace-index, Phase 4 mới delegate
- **Delta only** — sub-agent chỉ nhận delta section liên quan, không nhận full spec
- **Checklist là hard constraint** — agent không được touch file ngoài checklist

---

## Phase 1 — Load CR Context

Đọc các files sau, theo thứ tự:

### 1.1 CR task file

Đọc `docs/tasks/changes/CR-tasks/CR-{NNN}.md`:

- Section 1: Overview — what + why của CR
- Section 2: Task Breakdown — xác định task đang execute (`CR-{NNN}-BE` / `CR-{NNN}-FE` / `CR-{NNN}-TC`)
- Ghi nhớ: `affected_us` list (danh sách US bị ảnh hưởng)

### 1.2 CR-SPEC delta doc

Đọc `docs/tasks/changes/CR-spec/CR-{NNN}-SPEC.md`:

- Ghi chú toàn bộ sections có nội dung (bỏ qua sections ghi `_(Bỏ nếu không thay đổi)_`)
- Xác định loại thay đổi theo task type đang execute:
  - **BE task**: Section 2 (BRs), Section 7 (Error Paths), Section 8 (Technical Notes), Section 9 (Validation), Section 12 (API Spec Changes)
  - **FE task**: Section 2 (BRs), Section 9 (Validation), Section 10 (UI Rules), Section 11 (ACs), Section 12 (API Spec Changes)
  - **TC task**: Tất cả sections có nội dung — để xác định test cases cần update

**Nếu CR-SPEC chưa tồn tại hoặc status SPEC task ≠ `✔️ done`** → STOP, báo:

```text
⛔ Blocked: CR-{NNN}-SPEC chưa approved.
→ Chạy /execute CR-{NNN}-SPEC trước, sau đó quay lại task này.
```

---

## Phase 2 — Load Trace Index

Với mỗi US trong `affected_us`:

1. Đọc `docs/trace-req/trace-index/US-X.X.md`
2. Extract theo task type:

### BE task — extract từ trace index

- **Backend Trace**: Controller files, Service/Domain Logic, Repository/Data Access
- **Database Trace**: Tables, fields bị ảnh hưởng (nếu có schema change)
- **Test Trace**: BE Unit Tests paths hiện có

### FE task — extract từ trace index

- **Frontend Code Trace**: Pages/Routes, Components, FE Services/API Clients, State/Hooks, Schemas
- **UI Trace**: Screen IDs bị ảnh hưởng
- **Test Trace**: FE Unit Tests paths hiện có

### TC task — extract từ trace index

- **Test Trace**: Tất cả test paths (FE Unit, BE Unit, API Integration, UI Integration, E2E)
- **Frontend Code Trace** + **Backend Trace**: để biết test files liên quan

---

## Phase 3 — Build Implementation Checklist

Tạo file `docs/tasks/changes/CR-impl/CR-{NNN}-{TYPE}-checklist.md`:

```markdown
# CR-{NNN}-{TYPE} Implementation Checklist

> **CR**: CR-{NNN} | **Task**: CR-{NNN}-{TYPE} | **Date**: {ngày hôm nay}
> **CR-SPEC**: `docs/tasks/changes/CR-spec/CR-{NNN}-SPEC.md`
> **Scope constraint**: Chỉ implement các items trong checklist này. KHÔNG touch files không có trong danh sách.

## Checklist

| #   | File                  | Layer      | Change Type | Delta Reference                         | Status     |
| --- | --------------------- | ---------- | ----------- | --------------------------------------- | ---------- |
| 1   | `path/to/file.service.ts` | BE Service | Update | BR-US-X.X-Y: [1 dòng tóm tắt delta]     | ⬜ pending |
| 2   | `path/to/file.schema.ts`  | BE Schema  | Update | Validation: [field] constraint thay đổi | ⬜ pending |
| 3   | `path/to/file.test.ts`    | TC         | Update | New test case: [tên scenario]           | ⬜ pending |
| ... |                       |            |             |                                         |            |

## Change Type Legend

- **Update**: Sửa logic/code hiện có
- **Add**: Thêm code mới vào file đã tồn tại
- **New**: Tạo file mới
- **Delete**: Xóa code/file

## Scope Guard

Files sau KHÔNG nằm trong scope CR này — đừng touch:
{liệt kê files từ trace index KHÔNG liên quan đến delta hiện tại}

## Completion Criteria

- [ ] Tất cả items trạng thái `✅ done` hoặc `❌ skipped (reason)`
- [ ] Không có file ngoài checklist bị modify
- [ ] Compliance Gate passed (BE/FE only)
```

### Quy tắc xây dựng checklist

**Mapping từ CR-SPEC → checklist items**:

- Mỗi BR bị Update → 1 item tại file service/logic xử lý BR đó (từ trace index)
- Mỗi Validation Rule thay đổi → 1 item tại file schema/validator
- Mỗi Error Path thay đổi → 1 item tại service + 1 item tại error handler nếu có
- Mỗi UI Rule thay đổi (FE) → 1 item tại component + 1 item tại schema Zod nếu có validation
- Mỗi AC thay đổi (TC) → 1 item tại test file tương ứng
- DB schema change → 1 item tại migration file + 1 item tại entity/model

**Token-efficient**: Delta Reference chỉ cần 1 dòng tóm tắt — không copy nội dung BR đầy đủ vào checklist.

---

## Phase 4 — Detect Agents + Delegate

### 4.1 Auto-detect agents cần dùng

Dựa vào task type và checklist:

| Task Type   | Primary Agent        | Secondary Agent (nếu cần)      |
| ----------- | -------------------- | ------------------------------ |
| `CR-NNN-BE` | `backend-developer`  | `qa` nếu checklist có TC items |
| `CR-NNN-FE` | `frontend-developer` | `qa` nếu checklist có TC items |
| `CR-NNN-TC` | `qa`                 | —                              |

> **Không dùng `fullstack-implementer`** cho CR tasks — phải tách BE và FE để review độc lập.

### 4.2 Construct agent prompt

Khi spawn sub-agent, truyền **chỉ những gì agent cần**, bao gồm:

1. **Checklist path**: `docs/tasks/changes/CR-impl/CR-{NNN}-{TYPE}-checklist.md`
2. **Relevant delta sections** từ `CR-{NNN}-SPEC.md` (chỉ sections liên quan đến layer đó)
3. **Trace index paths** cho US bị ảnh hưởng
4. **Constraint**: "Chỉ implement các items trong checklist. KHÔNG refactor, KHÔNG thêm features ngoài scope."
5. **Skill reference** (để agent follow đúng pattern):
   - BE: `.claude/skills/api-layer/SKILL.md` (chỉ các phases liên quan đến update, không phải create-from-scratch)
   - FE: `.claude/skills/frontend-feature/SKILL.md` (tương tự)

#### Template prompt cho BE agent

```text
Implement CR-{NNN} BE changes.

## Checklist (hard constraint — chỉ implement các items này)
[đọc file: docs/tasks/changes/CR-impl/CR-{NNN}-BE-checklist.md]

## Delta từ CR-SPEC (chỉ phần BE relevant)
[paste nội dung sections 2, 7, 8, 9 từ CR-{NNN}-SPEC.md nếu có nội dung]

## Trace Index
[paste danh sách files Backend Trace từ trace-index]

## Constraints
- Update code hiện có, KHÔNG tạo mới architecture hoặc refactor ngoài scope
- Sau mỗi item xong: cập nhật Status trong checklist file từ ⬜ pending → ✅ done
- Nếu quyết định skip 1 item: cập nhật → ❌ skipped (reason)
- Follow patterns trong .claude/skills/api-layer/references/

## DB Migration (bắt buộc nếu checklist có migration item)
- NEVER tạo file migration thủ công
- LUÔN dùng: `pnpm prisma migrate dev --name short_description` để Prisma sinh migration
- Sau khi file được sinh: review SQL, chỉnh sửa thủ công nếu autogenerate không đủ (xem `.claude/skills/database/SKILL.md` Phase 3.5–3.7)
- Verify: `pnpm prisma migrate status` phải báo "up to date" sau khi tạo migration

## Compliance Gate
Sau khi xong: chạy Phase 8 compliance check từ .claude/skills/api-layer/SKILL.md
```

#### Template prompt cho FE agent

```text
Implement CR-{NNN} FE changes.

## Checklist (hard constraint — chỉ implement các items này)
[đọc file: docs/tasks/changes/CR-impl/CR-{NNN}-FE-checklist.md]

## Delta từ CR-SPEC (chỉ phần FE relevant)
[paste nội dung sections 2, 9, 10, 11, 12 từ CR-{NNN}-SPEC.md nếu có nội dung]

## Trace Index
[paste danh sách files Frontend Code Trace từ trace-index]

## Constraints
- Update code hiện có, KHÔNG tạo mới components ngoài scope
- Sau mỗi item xong: cập nhật Status trong checklist file từ ⬜ pending → ✅ done
- Nếu quyết định skip 1 item: cập nhật → ❌ skipped (reason)
- Follow patterns trong .claude/skills/frontend-feature/references/

## Compliance Gate
Sau khi xong: chạy Phase 9 compliance check từ .claude/skills/frontend-feature/SKILL.md
```

#### Template prompt cho TC agent

```text
Update test cases cho CR-{NNN}.

## Checklist (hard constraint — chỉ update các items này)
[đọc file: docs/tasks/changes/CR-impl/CR-{NNN}-TC-checklist.md]

## Delta từ CR-SPEC (tất cả sections có nội dung)
[paste toàn bộ CR-{NNN}-SPEC.md]

## Trace Index (để biết test files hiện có)
[paste Test Trace từ trace-index]

## Constraints
- Chỉ update test cases cho BRs/ACs bị thay đổi theo CR
- KHÔNG xóa test cases cho BRs không thay đổi
- Sau mỗi item xong: cập nhật Status trong checklist file
- Đánh dấu _(CR-{NNN}-Update)_ hoặc _(CR-{NNN}-New)_ trên test case đã sửa/thêm
```

---

## Phase 3.5 — Caller Scan (BE task, trước khi build checklist)

> **Bắt buộc khi CR thay đổi return type hoặc signature của bất kỳ method/function nào.**

Với mỗi method bị thay đổi return type hoặc signature trong CR-SPEC:

```bash
grep -rn "method_name" backend/src --include="*.ts"
```

Tất cả callers tìm được **phải có trong checklist** — không được bỏ sót dù caller không được liệt kê trong trace index.

---

## Phase 5 — Verify Checklist Completeness

Sau khi sub-agent(s) hoàn thành, đọc lại `CR-{NNN}-{TYPE}-checklist.md`:

1. **Count**: Bao nhiêu `✅ done` / `❌ skipped` / `⬜ pending`
2. **Validate skipped items**: Mỗi `❌ skipped` phải có lý do hợp lệ — nếu lý do không rõ ràng → yêu cầu agent giải thích
3. **Detect orphaned pending**: Nếu có item `⬜ pending` sau khi agent xong → **flag as blocker**, không submit review

```text
⚠️ Incomplete: {N} items vẫn còn ⬜ pending trong checklist.
Items chưa xử lý:
  - #3: path/to/file.service.ts (BE Service)
  - #5: path/to/file.test.ts (TC)
→ Yêu cầu agent xử lý các items này trước khi submit.
```

1. **Scope check**: Grep diff/changed files, verify không có file nào bị modify ngoài checklist
2. **Manual/Integration verify**: Chưa có automated test suite được quyết định cho BE (Phase 4 — PRD §7.3) lẫn FE (ADR-009) — verify thủ công theo case bị ảnh hưởng bởi CR (BE: gọi API qua Postman/curl theo `api-layer` Phase 7; FE: thao tác qua UI theo `frontend-feature` Phase 8), không chỉ case trong checklist mà cả case liên quan có thể bị regression.

---

## Phase 6 — Compliance Gate (BE/FE only)

Áp dụng cho `CR-{NNN}-BE` và `CR-{NNN}-FE` tasks.

### BE Compliance

Verify sub-agent đã chạy Phase 8 của `api-layer` skill:

- Output file phải có section `## Compliance Gate Results`
- Phải có grep output paste (không được viết "No violations" mà không có evidence)
- Tất cả BRs bị thay đổi theo CR phải được verify

### FE Compliance

Verify sub-agent đã chạy Phase 9 của `frontend-feature` skill:

- Output file phải có section `## Compliance Gate Results`
- **Component reachability check**: Nếu CR thay đổi component visibility/behavior → verify consumer page vẫn import đúng
- **Scope-specific**: Chỉ check components có trong checklist — không cần check toàn bộ feature

**Nếu Compliance Gate chưa có evidence** → yêu cầu agent bổ sung trước khi tiếp tục.

---

## Phase 7 — Submit Review

### 7.1 Cập nhật checklist file

Thêm Summary section vào cuối `CR-{NNN}-{TYPE}-checklist.md`:

```markdown
## Implementation Summary

- **Completed**: {N} items ✅
- **Skipped**: {N} items ❌ (reasons documented above)
- **Compliance Gate**: ✅ Passed / ❌ Failed (details in output file)
- **Completed date**: {ngày hôm nay}
```

### 7.2 Tạo output file

Tạo `docs/tasks/changes/reviews/CR-{NNN}-{TYPE}-output.md`:

```markdown
# CR-{NNN}-{TYPE} Output

> **Task**: CR-{NNN}-{TYPE}
> **Date**: {ngày hôm nay}
> **Checklist**: `docs/tasks/changes/CR-impl/CR-{NNN}-{TYPE}-checklist.md`

## AI Confidence

| Change Group          | Confidence | Lý do                                     |
| --------------------- | ---------- | ----------------------------------------- |
| {BR-ID hoặc tên nhóm} | {X}%       | {ngắn gọn: tại sao tự tin / không tự tin} |

## Compliance Gate Results

{paste kết quả từ Phase 6 — bao gồm grep output}

## Gaps / Cần reviewer confirm

### Gap 1 — {tiêu đề}

{Điểm chưa rõ hoặc decision cần human confirm}

_(Bỏ section này nếu không có gap)_

## Files Changed

{Danh sách files đã modify — lấy từ checklist ✅ done items}
```

### 7.3 Cập nhật CR task file

Trong `docs/tasks/changes/CR-tasks/CR-{NNN}.md` Section 2, cập nhật task row:

- Status → `👀 review`
- AI Confidence %: lấy average từ output file
- Completed: ngày hôm nay

Trong Section 4 Change Log, thêm row:

```markdown
| {ngày hôm nay} | CR-{NNN}-{TYPE} submitted for review | AI |
```

### 7.4 Thông báo kết quả

```text
✅ CR-{NNN}-{TYPE} hoàn thành — đã submit review

Checklist: {N} done, {N} skipped
→ docs/tasks/changes/CR-impl/CR-{NNN}-{TYPE}-checklist.md

Output + AI Confidence:
→ docs/tasks/changes/reviews/CR-{NNN}-{TYPE}-output.md

Files đã thay đổi:
  - {file 1}
  - {file 2}
  - ...

{Nếu có gaps}: ⚠️ {N} gaps cần reviewer confirm — xem Output file.
```
