---
name: log-bug
description: "Tạo bug entry mới trong sprint bug file + tạo GitHub Issue tự động. Use when QC phát hiện bug trong quá trình IT/E2E testing hoặc khi fix CR tasks."
argument-hint: '[US-X.X|CR-NNN-TASK] [TC-ID|-] "[description]" [severity?]'
---

# Log Bug

Tạo bug entry cho `$ARGUMENTS`.

**Nếu không đủ argument**: Báo lỗi với hướng dẫn:

```text
Bug thuộc US (IT testing):
  Cú pháp: /log-bug US-X.X TC_IT_05 "mô tả bug" [High|Medium|Low]
  Ví dụ:   /log-bug US-2.1 TC_IT_05 "Login button không response" High
  Exploratory: /log-bug US-2.1 - "Dropdown ẩn khi scroll nhanh" Medium

Bug thuộc CR (phát sinh khi fix CR task):
  Cú pháp: /log-bug CR-NNN-TASK - "mô tả bug" [High|Medium|Low]
  Ví dụ:   /log-bug CR-005-BE - "account_name bị null sau migration" High
```

## Quy trình

### 1. Parse arguments & phân loại

- `source-id` = argument 1
  - Dạng `US-X.X` → **US bug** (flow cũ)
  - Dạng `CR-NNN-TASK` (VD: `CR-005-BE`, `CR-007-FE`) → **CR bug** (flow mới)
- `TC-ID` = argument 2 (VD: `TC_IT_05`, hoặc `-`)
- `description` = argument trong dấu nháy kép
- `severity` = `High` / `Medium` / `Low`, mặc định `Medium`
- `type` = `FE` / `BE` / `Be&Fe` — phân loại tự động theo mô tả:
  - **`FE`**: điều hướng sai, giao diện sai, nội dung thông báo lỗi sai câu chữ, layout vỡ
  - **`BE`**: tính toán sai, dữ liệu không lưu, logic nghiệp vụ sai
  - **Hỏi QC** khi không rõ

---

## Flow A — US Bug (source-id = US-X.X)

### 2A. Derive context từ US-ID

- Tìm file `docs/tasks/sprint-*/us-tasks/US-{US-ID}.md` → xác định `sprint`
- `parent-task` = `{US-ID}-IT`

**Nếu không tìm được** → báo lỗi: `Không tìm thấy US-{US-ID}. Kiểm tra lại US-ID.`

### 3A. Xác định bug file

`docs/tasks/{sprint}/{sprint}-bugs.md`

### 4A. Tạo Bug ID

- Đọc file bug → đếm số bugs hiện có của US-ID đó
- Format: `BUG-{US-ID}-{NNN}` (VD: `BUG-5.2-001`)

### 5A. Ghi vào bug file

**Nếu file chưa tồn tại** — tạo với header:

```markdown
# Sprint {N} — Bug Tracking

> Sprint: {sprint-name} | Created: {ngày hôm nay}
> Cách dùng: `/log-bug TC_IT_## "mô tả"`, `/approve BUG-ID`, `/reject BUG-ID`

---
```

**Nếu section `### {US-ID}` chưa có** — append:

```markdown
### {US-ID}: {US title từ tracking file}

| Bug ID | Parent Task | TC-ID | Type | Mô tả | Steps to Reproduce | Expected | Severity | Status | Fix time | Logged | Fixed | Retest | Issue |
| ------ | ----------- | ----- | ---- | ----- | ------------------ | -------- | -------- | ------ | -------- | ------ | ----- | ------ | ----- |
```

**Append bug row:**

```text
| {BUG-ID} | {parent-task} | {TC-ID} | {type} | {description} | - | - | {severity} | 🆕 new | - | {ngày hôm nay} | - | - | - |
```

---

## Flow B — CR Bug (source-id = CR-NNN-TASK)

### 2B. Derive context từ CR task

- Parse `CR-NNN` từ source-id (VD: `CR-005-BE` → `CR-NNN = CR-005`)
- `parent-task` = source-id nguyên vẹn (VD: `CR-005-BE`)
- Đọc `docs/tasks/changes/cr-list.md` → tìm row có `CR-NNN` → lấy cột `Sprint` và `Title`
- `sprint` = giá trị cột Sprint (VD: `sprint-4`)

**Nếu CR chưa được assign sprint** → báo lỗi:

```text
CR-{NNN} chưa được assign vào sprint nào.
Chạy /cr-assign CR-{NNN} sprint-N trước khi log bug.
```

### 3B. Xác định bug file

`docs/tasks/{sprint}/{sprint}-bugs.md`

### 4B. Tạo Bug ID

- Đọc file bug → đếm số bugs hiện có của CR-NNN đó
- Format: `BUG-CR{NNN}-{SEQ}` (VD: `BUG-CR005-001`, `BUG-CR005-002`)

### 5B. Ghi vào bug file

**Nếu file chưa tồn tại** — tạo với header (giống Flow A).

**Nếu section `### CR-NNN` chưa có** — append:

```markdown
### CR-{NNN}: {CR title từ cr-list.md}

| Bug ID | Parent Task | TC-ID | Type | Mô tả | Steps to Reproduce | Expected | Severity | Status | Fix time | Logged | Fixed | Retest | Issue |
| ------ | ----------- | ----- | ---- | ----- | ------------------ | -------- | -------- | ------ | -------- | ------ | ----- | ------ | ----- |
```

**Append bug row:**

```text
| {BUG-ID} | {parent-task} | {TC-ID} | {type} | {description} | - | - | {severity} | 🆕 new | - | {ngày hôm nay} | - | - | - |
```

---

### 5.5. Cập nhật Result trong TC file

**Nếu TC-ID = `-`** hoặc **CR bug** → **bỏ qua bước này** hoàn toàn.

#### Nếu TC-ID có giá trị thực (US bug only)

- TC file path: `test/testcase/{sprint}/IT/US-{US-ID}_it.md`
- Tìm row có `TC_ID` = {TC-ID} trong Coverage Summary table
- Cập nhật cột `Result` → `❌ Fail`

##### Quy ước cột Retest

- `-` — chưa fix xong, chưa retest
- `⏳ pending` — dev đã fix (Issue closed), chờ QC retest
- `✅ YYYY-MM-DD` — QC retest pass ngày đó → Status chuyển `✔️ done`
- `❌ YYYY-MM-DD` — QC retest fail ngày đó → Status chuyển `🔄 reopen`

### 6. Tạo GitHub Issue

Chạy lệnh sau để tạo GitHub Issue:

**US bug** — dùng `US` field:

```bash
gh issue create \
  --title "[{BUG-ID}][{type}] {description}" \
  --body "$(cat <<'EOF'
## Bug Report

| Field | Value |
|-------|-------|
| Bug ID | {BUG-ID} |
| Sprint | {sprint} |
| US | {US-ID} |
| Parent Task | {parent-task} |
| TC-ID | {TC-ID} |
| Severity | {severity} |
| Logged | {ngày hôm nay} |

## Mô tả
{description}

## Steps to Reproduce
_(QC bổ sung nếu cần)_

## Expected vs Actual
- **Expected**:
- **Actual**:

---
_Logged by /log-bug | Retest: /approve {BUG-ID} (pass) or /reject {BUG-ID} (fail)_
EOF
)" \
  --label "bug" \
  --label "severity:{severity_lower}" \
  --milestone "Sprint-{N}"
```

**CR bug** — dùng `CR` field thay `US`:

```bash
gh issue create \
  --title "[{BUG-ID}][{type}] {description}" \
  --body "$(cat <<'EOF'
## Bug Report

| Field | Value |
|-------|-------|
| Bug ID | {BUG-ID} |
| Sprint | {sprint} |
| CR | {CR-NNN} |
| Parent Task | {parent-task} |
| TC-ID | - |
| Severity | {severity} |
| Logged | {ngày hôm nay} |

## Mô tả
{description}

## Steps to Reproduce
_(bổ sung nếu cần)_

## Expected vs Actual
- **Expected**:
- **Actual**:

---
_Logged by /log-bug | Retest: /approve {BUG-ID} (pass) or /reject {BUG-ID} (fail)_
EOF
)" \
  --label "bug" \
  --label "cr" \
  --label "severity:{severity_lower}" \
  --milestone "Sprint-{N}"
```

- `{severity_lower}` = lowercase của severity (VD: `high`, `medium`, `low`)
- `{N}` = số sprint (VD: `2` cho `sprint-2`)
- Milestone format: `Sprint-{N}` (VD: `Sprint-1`, `Sprint-2`)

### Xử lý lỗi

- Nếu label `severity:{severity_lower}` chưa tồn tại → bỏ qua label đó, vẫn tạo Issue
- Nếu milestone `Sprint-{N}` chưa tồn tại → báo user tạo milestone trước:

  ```text
  ⚠️  Milestone "Sprint-{N}" chưa tồn tại trên GitHub.
  Tạo bằng: gh api repos/{owner}/{repo}/milestones --method POST --field title="Sprint-{N}"
  Sau đó chạy lại /log-bug hoặc gán milestone thủ công trên GitHub.
  ```

  → Vẫn tạo Issue nhưng không gắn milestone.

**Parse Issue number** từ output của lệnh `gh issue create` (URL dạng `https://github.com/.../issues/123` → Issue = `#123`).

### 6.5. Hỏi QC bổ sung thông tin (optional)

Hỏi QC **1 lần duy nhất** (2 field trong cùng 1 câu hỏi):

```text
📝 Bổ sung thông tin cho Issue #{N} (Enter để bỏ qua):

Steps to Reproduce:
>

Expected vs Actual:
>
```

- Nếu QC điền → chạy `gh issue edit {N} --body "..."` với nội dung đã cập nhật
- Nếu QC bỏ qua (Enter) → giữ nguyên, không cần edit Issue

### 7. Cập nhật Issue link vào bug file

Sau khi có Issue number, cập nhật cột `Issue` trong bug row vừa tạo:

```text
| {BUG-ID} | {parent-task} | {TC-ID} | {description} | {severity} | 🆕 new | - | {ngày hôm nay} | - | - | [#{N}]({issue_url}) |
```

### 8. Thông báo

```text
🐛 Bug logged: {BUG-ID}
   US: {US-ID} | Parent: {parent-task} | TC: {TC-ID} | Severity: {severity}
   Mô tả: {description}
   GitHub Issue: #{N} ({issue_url})
   Status: 🆕 new

→ Dev fix: tạo PR với "Closes #{N}" → Issue tự close khi merge
→ QC sync status: /sync-bugs {sprint}
```
