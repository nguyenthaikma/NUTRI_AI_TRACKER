---
name: fix-bug
description: AI-assisted bug fix workflow. Reads GitHub Issue + trace-index to identify root cause, presents fix plan for human confirmation, then delegates implementation to the appropriate sub-agent. Use when executing BUG-* tasks.
---

# fix-bug

## Mục tiêu

Fix bug đúng và đủ: đọc issue → locate code → phân tích root cause → confirm với user → fix → submit review.

**Nguyên tắc cốt lõi**:

- **Confirm trước fix** — AI không tự động sửa code mà không có human verify root cause
- **Trace-index là bản đồ** — dùng để locate files nhanh thay vì grep mù
- **Fix chỉ bug đó** — không refactor, không "cleanup" xung quanh

---

## Phase 1 — Load Bug Context

Skill nhận `source` và `bug_data` từ execute command. Xử lý theo 3 case:

### Case A — source = `local` hoặc `local+github`

Dữ liệu local đã có từ sprint bug file. Extract:

- `BUG-ID`, `type` (FE / BE / Be&Fe), `severity`
- `mô tả`, `steps_to_reproduce`, `expected`
- `issue_number` từ cột `Issue` (VD: `#426` → `426`)
- `parent_task` (VD: `US-3.2-IT` hoặc `CR-005-BE`) → xác định `us_id` hoặc `cr_id`

Nếu `source = local+github` (có cả local lẫn issue number) → đọc thêm GitHub Issue để lấy chi tiết bổ sung QC đã cập nhật:

`gh issue view {issue_number} --json title,body,labels,comments`

### Case B — source = `github-only`

Không có local bug entry. Đọc GitHub Issue là nguồn duy nhất:

`gh issue view {issue_number} --json title,body,labels,comments,milestone`

Extract từ Issue body (theo format `/log-bug` đã tạo):

- `BUG-ID` từ field `Bug ID` trong bảng Issue body
- `us_id` từ field `US` trong bảng Issue body
- `parent_task` từ field `Parent Task`
- `type` từ labels (`FE` / `BE` / `Be&Fe`)
- `severity` từ label `severity:*`
- `mô tả` từ section `## Mô tả`
- `steps_to_reproduce` từ section `## Steps to Reproduce`
- `expected` từ section `## Expected vs Actual`

**Nếu Issue body không đúng format** (tạo thủ công, không qua `/log-bug`) → dùng title và body trực tiếp làm mô tả, hỏi user xác nhận `us_id` trước khi tiếp tục:

```text
⚠️  Issue #{N} không theo format chuẩn — không tìm được US-ID tự động.
Bug thuộc User Story nào? (VD: US-3.2)
```

---

## Phase 2 — Locate Affected Code

### 2.1 Xác định US/CR để đọc trace-index

- `parent_task` = `US-X.X-*` → `us_id = US-X.X`
- `parent_task` = `CR-NNN-*` → đọc `docs/tasks/changes/CR-tasks/CR-NNN.md` lấy `affected_us`

Đọc `docs/trace-req/trace-index/{us_id}.md` cho từng US liên quan.

### 2.2 Extract candidate files theo bug type

**FE bug** → từ trace-index lấy:

- Frontend Code Trace: Pages/Routes, Components, State/Hooks, Schemas
- UI Trace: Screen IDs liên quan

**BE bug** → từ trace-index lấy:

- Backend Trace: Controller, Service/Domain Logic, Repository/Data Access
- Database Trace: Tables nếu bug liên quan data

**Be&Fe bug** → lấy cả hai.

### 2.3 Đọc code tại candidate files

Đọc chỉ phần liên quan đến bug:

- Grep từ khóa từ bug description trong candidate files
- Đọc function/component xử lý flow mô tả trong steps_to_reproduce
- Đọc business rule liên quan trong US-spec (chỉ section BR/AC liên quan — không đọc toàn file)

---

## Phase 3 — Phân tích Root Cause

Từ code đã đọc + bug description, xác định:

| Câu hỏi                    | Trả lời                                                |
| -------------------------- | ------------------------------------------------------ |
| Code hiện tại đang làm gì? | [mô tả ngắn hành vi thực tế]                           |
| Spec/BR yêu cầu làm gì?    | [BR-ID + nội dung]                                     |
| Điểm sai là ở đâu?         | [file:line — mô tả cụ thể]                             |
| Tại sao sai?               | [thiếu điều kiện / sai logic / thiếu null check / ...] |

---

## Phase 4 — Confirm Root Cause + Fix Plan

**DỪNG và trình bày với user** — không proceed Phase 5 cho đến khi có xác nhận.

```text
🔍 Root Cause Analysis: {BUG-ID}

📌 Root Cause:
  {mô tả 1–3 dòng: code đang làm gì, sai ở đâu}

🔗 BR liên quan: {BR-ID} — {tóm tắt BR}

📋 Fix Plan:
  File 1: {path/to/file} ({layer})
    → {thay đổi cụ thể: thêm condition / sửa logic / ...}

  File 2: {path/to/file} ({layer}) — nếu có
    → {thay đổi cụ thể}

⚠️  Ngoài scope (sẽ KHÔNG touch):
  - {files khác không liên quan}

❓ Xác nhận fix theo plan này? (yes / điều chỉnh)
```

**Xử lý response**:

- User reply `yes` / `ok` / `đúng rồi` → post comment lên GitHub Issue (bước dưới) → tiến hành Phase 5
- User điều chỉnh plan → cập nhật fix plan → trình bày lại → chờ confirm
- User reply `no` / hủy → dừng, cập nhật bug status về `new`

### 4.1 Post comment lên GitHub Issue (sau khi user confirm)

**Chỉ thực hiện khi có `issue_number`** (source = `local+github` hoặc `github-only`).

```bash
gh issue comment {issue_number} --body "$(cat <<'EOF'
## 🔍 Root Cause Analysis

**Root Cause**: {mô tả root cause 1–3 dòng}

**BR liên quan**: {BR-ID} — {tóm tắt BR}

## 📋 Fix Plan

| File | Layer | Thay đổi |
|------|-------|---------|
| `{file 1}` | {layer} | {thay đổi cụ thể} |
| `{file 2}` | {layer} | {thay đổi cụ thể} |

_Analyzed by Claude Code — fix in progress_
EOF
)"
```

**Nếu `gh` không available** → bỏ qua bước này, tiếp tục Phase 5 bình thường (không block fix).

---

## Phase 5 — Implement Fix

### 5.1 Auto-detect sub-agent

| Bug type | Sub-agent                                                        |
| -------- | ---------------------------------------------------------------- |
| `FE`     | `frontend-developer`                                             |
| `BE`     | `backend-developer`                                              |
| `Be&Fe`  | `backend-developer` trước, `frontend-developer` sau (sequential) |

> Không dùng `fullstack-implementer` — tách để review từng layer độc lập.

### 5.2 Construct agent prompt

Truyền cho sub-agent **chỉ những gì cần thiết**:

```text
Fix bug {BUG-ID}.

## Root Cause
{root cause từ Phase 3}

## Fix Plan (hard constraint — chỉ sửa theo plan này)
{fix plan đã confirm ở Phase 4}

## BR Reference
{BR-ID}: {nội dung BR liên quan}

## Constraints
- Chỉ sửa files trong fix plan
- KHÔNG refactor code xung quanh
- KHÔNG thêm feature mới
- Sau khi fix: chạy test liên quan để verify không regression

## Test verification
{nếu có IT test file từ trace-index → paste path để agent chạy}
```

### 5.3 Verify fix

Sau khi sub-agent xong:

- Nếu có IT test file → verify test GREEN (chạy `pytest` hoặc `vitest`)
- Nếu không có test file → ghi nhận "no automated test coverage" trong output

---

## Phase 6 — Submit Review

### 6.1 Tạo output file

Tạo `docs/tasks/sprint-{N}/reviews/{BUG-ID}-output.md`:

```markdown
# {BUG-ID} Fix Output

> **Bug**: {BUG-ID} | **GitHub Issue**: #{issue_number} | **Date**: {ngày hôm nay}

## Root Cause

{root cause đã confirm}

## Fix Applied

| File   | Layer   | Change         |
| ------ | ------- | -------------- |
| {file} | {layer} | {1 dòng mô tả} |

## Test Result

- Test file: {path hoặc "N/A"}
- Result: {N passed / "no automated test coverage"}

## AI Confidence: {X}%

{lý do confidence — ví dụ: logic đơn giản 95% / edge case chưa cover 80%}

## Gaps / Cần reviewer confirm

{nếu có điểm không chắc — ghi rõ để reviewer chú ý}
_(Bỏ nếu không có gap)_
```

### 6.2 Cập nhật bug file

Trong `docs/tasks/sprint-{N}/sprint-{N}-bugs.md`, cập nhật bug row:

- `Status` → `👀 review`
- `Fixed` → ngày hôm nay
- `Fix time` → ước tính thời gian fix (nếu biết)

### 6.3 Gợi ý tạo PR

```text
✅ {BUG-ID} fix hoàn thành — đã submit review

Root cause: {1 dòng}
Files changed: {danh sách}
→ Output: docs/tasks/sprint-{N}/reviews/{BUG-ID}-output.md

📤 Tạo PR để close Issue #{issue_number}:
  git checkout -b fix/bug-{issue_number}-{slug}
  git add {files changed}
  git commit -m "fix: {bug description ngắn} (closes #{issue_number})"
  gh pr create --title "fix({US-ID}): {bug description}" \
    --body "Closes #{issue_number}"

→ Sau khi PR merge: /sync-bugs {sprint} để cập nhật status
```

`{slug}` = 2–4 từ từ bug description, kebab-case (VD: `deadline-check-missing`).
