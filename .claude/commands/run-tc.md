---
name: run-tc
description: "Thực thi một E2E test case đơn lẻ theo TC_ID. TC_ID theo format TC_E2E_USX.X_NN — tự động tìm file E2E tương ứng từ US-ID trong TC_ID. Use when: muốn chạy 1 TC cụ thể mà không chạy toàn bộ US."
argument-hint: "TC_E2E_USX.X_NN"
---

# Run Single E2E Test Case

Thực thi test case `$ARGUMENTS`.

**Nếu không có argument**, báo lỗi:

```text
Cú pháp: /run-tc TC_E2E_USX.X_NN
Ví dụ:   /run-tc TC_E2E_US12.1_01
Ví dụ:   /run-tc TC_E2E_US12.2_04
```

## Quy trình

### 1. Parse TC_ID

Extract từ `$ARGUMENTS` (format `TC_E2E_US{X.X}_{NN}`):

- `us_id` — phần `X.X` từ `USX.X` (ví dụ: `TC_E2E_US12.1_01` → `us_id = US-12.1`)
- `tc_id` — toàn bộ `$ARGUMENTS` (ví dụ: `TC_E2E_US12.1_01`)

Nếu format không khớp → báo lỗi:

```text
TC_ID không đúng format. Yêu cầu: TC_E2E_USX.X_NN
Ví dụ: TC_E2E_US12.1_01
```

### 2. Tìm file E2E

```bash
find test/testcase -name "US-{X.X}_e2e.md" | sort -r | head -1
```

Nếu không tìm thấy → báo lỗi:

```text
Không tìm thấy file E2E cho {us_id}.
Expected: test/testcase/sprint-{N}/E2E/US-{X.X}_e2e.md
```

Extract từ file:

- `sprint` — từ đường dẫn file
- TC có `tc_id` chỉ định: `TC_ID`, `title`, `actor`, `precondition`, danh sách `steps`

Nếu TC_ID không tồn tại trong file → báo lỗi:

```text
{tc_id} không tồn tại trong test/testcase/sprint-{N}/E2E/US-{X.X}_e2e.md
Các TC hiện có: TC_E2E_US{X.X}_01, TC_E2E_US{X.X}_02, ...
```

### 3. Setup môi trường

Tạo output folder:

```bash
mkdir -p test/testcase/sprint-{N}/E2E/evidence
```

Đọc từ `test/automation/.env`:

- `BASE_URL` — URL frontend (browser navigation)
- `API_BASE_URL` — URL backend API (dùng cho `eval fetch` Tier 2)
- Auth token theo `actor` của TC: `TOKEN_EMPLOYEE`, `TOKEN_PM`, `TOKEN_HR_ADMIN`, `TOKEN_TEAM_MANAGER`...

Mở browser và set auth, dùng skill `playwright-cli` (`.claude/skills/playwright-cli/SKILL.md`):

```bash
playwright-cli open <BASE_URL>
playwright-cli localstorage-set auth-store '<TOKEN_JSON>'
playwright-cli goto <BASE_URL>/dashboard
```

### 4. Thực thi TC

Thực thi toàn bộ steps theo skill `playwright-cli` (`.claude/skills/playwright-cli/SKILL.md`):

#### 4a. Thông báo bắt đầu

```text
▶ Đang chạy {tc_id} — {title}
  Actor: {actor}
  File: test/testcase/sprint-{N}/E2E/US-{X.X}_e2e.md
```

#### 4b. Precondition check

Nếu TC có precondition cần data thật:

- Dùng `playwright-cli eval fetch GET` với full URL: `{API_BASE_URL}/api/v1/...`
- Nếu không có data → báo thiếu precondition, dừng:

  ```text
  ⚠️  Precondition chưa đủ: {mô tả}
  Cần chuẩn bị data trước khi chạy TC này.
  ```

#### 4c. Thực thi từng step

Với mỗi step trong TC:

- Thực thi action bằng `playwright-cli` (goto / click / fill / eval...)
- Chụp screenshot ngay sau mỗi step:

```bash
playwright-cli screenshot --filename={tc_id}_step{N}_{YYYYMMDD_HHMMSS}.png
mv .playwright-cli/{filename}.png test/testcase/sprint-{N}/E2E/evidence/
```

- Verify expected result bằng `playwright-cli eval` hoặc `snapshot`
- Ghi nhận PASS / FAIL

#### 4d. Xử lý FAIL

Khi step FAIL:

- Ghi mô tả lỗi chi tiết (actual vs expected)
- Chụp screenshot lỗi
- Tiếp tục các step còn lại (không dừng, trừ khi lỗi blocking)

### 5. Tạo log file

Log file: `test/testcase/sprint-{N}/E2E/{tc_id}_log_{YYYYMMDD_HHMMSS}.md`

Format log theo chuẩn skill `playwright-cli`:

```text
# E2E Test Log — {tc_id}: {title}

**Executed:** YYYY-MM-DD HH:MM:SS
**Environment:** <BASE_URL>
**Tester:** Claude Code (automated via playwright-cli)

---

## {tc_id} — {title}

**Actor:** {actor}
**Precondition:** met / skipped — lý do

| Status | Step | Mô tả và kết quả quan sát | Screenshot |
| ------ | ---- | ------------------------- | ---------- |
| [PASS] | Step 1 | ... | [xem](evidence/{file}.png) |
| [FAIL] | Step 2 | Actual: ... Expected: ... | [xem](evidence/{file}.png) |

---

## Summary

| Metric | Value |
| ------ | ----- |
| TC ID | {tc_id} |
| Total steps | N |
| PASS | N |
| FAIL | N |
| Overall | PASS / FAIL |
```

### 6. Kết thúc

```bash
playwright-cli close
```

Hiển thị summary:

```text
{tc_id} hoàn thành: {PASS / FAIL}
Steps: N/N PASS | N FAIL
Log: test/testcase/sprint-{N}/E2E/{tc_id}_log_{timestamp}.md
```
