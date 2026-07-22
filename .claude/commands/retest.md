---
name: retest
description: "Test một bug end-to-end: tự phân tích chiến lược test (tier 1/2/3) rồi thực thi. Tích hợp test-strategy + playwright-cli. Use when: muốn test một bug cụ thể với đúng tier phù hợp."
argument-hint: "#NNN"
---

# Retest Bug

Test bug `$ARGUMENTS`.

**Nếu không có argument**: Báo lỗi:

```text
Cú pháp: /retest #NNN
Ví dụ:   /retest #670
```

## Quy trình

### 1. Load bug context

**Bước 1a — Fetch từ GitHub** (source of truth):

```bash
gh issue view $ARGUMENTS --json number,title,body,labels,state
```

Extract: `title`, `body` (mô tả, steps to reproduce, expected), `state` (open/closed).

Nếu issue không tồn tại → báo lỗi, dừng:

```text
Issue $ARGUMENTS không tồn tại trên GitHub.
```

**Bước 1b — Tìm trong sprint bug files** (để lấy `bug_id` và `sprint`):

```bash
grep -r "$ARGUMENTS\b" docs/tasks/sprint-*/sprint-*-bugs.md
```

- Tìm thấy → extract `bug_id` (BUG-X.Y-ZZZ từ cột đầu) và `sprint` từ tên file
- Không tìm thấy (chưa sync) → `bug_id = issue-{NNN}`, `sprint` = sprint hiện tại (lấy từ thư mục sprint mới nhất)

### 2. Phân tích chiến lược (gọi logic test-strategy)

Áp dụng decision tree từ skill `test-strategy` (`.claude/skills/test-strategy/SKILL.md`):

- **Q1**: Expected result quan sát được trực tiếp trên UI? → Tier 1
- **Q2**: Không thấy trên UI — nằm trong API response? → Tier 2
- **Q3**: Không thấy trên UI, không trong API — DB side-effect? → Tier 2 + Tier 3

### 3. Xuất phân tích và hỏi confirm

```text
Bug: $ARGUMENTS ({bug_id}) — <mô tả ngắn>
─────────────────────────────────────
Q1 — Verify được trên UI?   <Có/Không — lý do>
Q2 — Trong API response?    <Có/Không — field nào>
Q3 — DB side-effect?        <Có/Không — table.column>
─────────────────────────────────────
Chiến lược: Tier <N> [+ Tier <M>]
Lý do: <1 câu>

Precondition cần có: <nếu Tier 2/3>
⚠️  Tier 2/3 gọi API thật → ghi DB dev, không rollback được.
```

Hỏi confirm trước khi thực thi.

### 4. Thực thi (gọi playwright-cli)

Thực thi theo tier đã xác định, dùng skill `playwright-cli` (`.claude/skills/playwright-cli/SKILL.md`):

**Tier 1** — playwright-cli + mock API:

- Set auth từ `test/automation/.env` (không login thủ công)
- Mock API bằng `playwright-cli route`
- Interact + verify UI bằng `eval`
- Chụp screenshot sau **mỗi step** (không gộp)

**Tier 2** — playwright-cli eval fetch (API thật):

- Đọc `API_BASE_URL` từ `test/automation/.env`
- Set auth từ `test/automation/.env`
- Gọi API trực tiếp qua `playwright-cli eval fetch` với full URL: `{API_BASE_URL}/api/v1/...`
- Tìm precondition data qua API (`eval fetch GET`)
- Thực thi action thật (`eval fetch POST/PUT`)
- Verify response JSON

**Tier 3** — sau Tier 2:

- Cung cấp SQL query để user tự verify trên DB
- Không tự chạy SQL

### 5. Tạo output folder và log file

```bash
mkdir -p test/testcase/sprint-{N}/E2E/{bug_id}
```

Log file: `test/testcase/sprint-{N}/E2E/{bug_id}/{bug_id}_e2e_log_{YYYYMMDD_HHMMSS}.md`

Format log theo chuẩn của skill `playwright-cli` — bảng PASS/FAIL từng step,
ghi rõ tier nào verify điều gì, SQL queries nếu có Tier 3, phần Summary cuối.

### 6. Cập nhật GitHub Issue labels

**6a. Issue number** đã có từ argument `$ARGUMENTS` — dùng trực tiếp.

**6b. Tạo label `playwright-cli`** nếu chưa tồn tại:

```bash
gh label create "playwright-cli" --color "#0075ca" --description "Tested with playwright-cli" 2>/dev/null || true
```

**6c. Add label `playwright-cli`** lên Issue (luôn thực hiện, dù pass hay fail):

```bash
gh issue edit <NNN> --add-label "playwright-cli"
```

**6d. Add label kết quả** dựa trên Overall trong log:

- Overall = PASS → `gh issue edit <NNN> --add-label "retest:pass"`
- Overall = FAIL → `gh issue edit <NNN> --add-label "retest:fail"`

**6e. Thông báo kết quả**: xem Step 7.

### 7. Post comment kết quả lên GitHub Issue

Tổng hợp từ log file (Step 5) và post comment lên Issue:

```bash
gh issue comment <NNN> --body "<nội dung>"
```

Nội dung comment (extract từ log, không viết lại thủ công):

```markdown
## Retest Result — PASS / FAIL

**Tested:** YYYY-MM-DD HH:MM (GMT+7)
**Tier:** Tier N [+ Tier M]
**Tool:** playwright-cli

### Steps

| Status  | Step   | Ghi chú                     |
| ------- | ------ | --------------------------- |
| ✅ PASS | Step 1 | <mô tả kết quả>             |
| ❌ FAIL | Step 2 | Actual: ... / Expected: ... |

### Summary

| Metric      | Value               |
| ----------- | ------------------- |
| Total steps | N                   |
| PASS        | N                   |
| FAIL        | N                   |
| Overall     | **PASS** / **FAIL** |

> Log đầy đủ: `test/testcase/sprint-{N}/E2E/{bug_id}/{bug_id}_e2e_log_{ts}.md`
```

Thông báo kết quả cuối cùng:

```text
GitHub Issue #NNN đã được cập nhật:
  + label: playwright-cli
  + label: retest:pass (hoặc retest:fail)
  + comment: kết quả retest
```
