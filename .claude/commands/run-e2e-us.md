---
name: run-e2e-us
description: "Thực thi E2E test case của một US bằng playwright-cli. Đọc file TC từ test/testcase/sprint-{N}/E2E/US-X.X_e2e.md, thực thi từng step, chụp screenshot, ghi log. Use when: muốn chạy E2E test manual-designed cho một US."
argument-hint: "US-X.X [TC_ID] [--env=local|dev|staging]"
---

# Execute E2E Test

Thực thi E2E test cho `$ARGUMENTS`.

**Nếu không có argument**, báo lỗi:

```text
Cú pháp: /run-e2e-us US-X.X [TC_ID] [--env=local|dev|staging]
Ví dụ:   /run-e2e-us US-3.3
Ví dụ:   /run-e2e-us US-3.3 TC_E2E_US3.3_01
Ví dụ:   /run-e2e-us US-3.3 --env=local
Ví dụ:   /run-e2e-us US-3.3 TC_E2E_US3.3_01 --env=staging
Mặc định: --env=dev
```

## Quy trình

### 1. Parse argument

- Extract `US-ID` (bắt buộc) từ `$ARGUMENTS`
- Extract `TC_ID` (tùy chọn) — nếu có → chỉ chạy TC đó; không có → chạy **tất cả**
- Extract `--env` (tùy chọn, default = `dev`): giá trị hợp lệ là `local`, `dev`, `staging`

### 2. Load TC file

Tìm file E2E test case:

```bash
find test/testcase -name "US-X.X_e2e.md" | sort -r | head -1
```

Nếu không tìm thấy, báo lỗi:

```text
Không tìm thấy file E2E cho US-X.X.
Expected: test/testcase/sprint-{N}/E2E/US-X.X_e2e.md
Chạy /execute US-X.X-TC để tạo file TC trước.
```

Extract từ file:

- `sprint` — từ đường dẫn file
- Danh sách TC cần chạy (toàn bộ hoặc TC_ID chỉ định)
- Với mỗi TC: `TC_ID`, `title`, `actor`, `precondition`, danh sách `steps`

### 3. Setup môi trường

Tạo output folder:

```bash
mkdir -p test/testcase/sprint-{N}/E2E/evidence
```

#### 3a. Chọn file env theo `--env`

| `--env`   | File đọc                       | Fallback               |
| --------- | ------------------------------ | ---------------------- |
| `local`   | `test/automation/.env.local`   | `test/automation/.env` |
| `dev`     | `test/automation/.env.dev`     | `test/automation/.env` |
| `staging` | `test/automation/.env.staging` | `test/automation/.env` |

Quy tắc load: nếu file `.env.{env}` tồn tại → dùng nó; không tồn tại → fallback về `.env` và cảnh báo:

```text
⚠️  Không tìm thấy test/automation/.env.{env} — dùng .env mặc định (dev).
```

Thông báo môi trường đang chạy:

```text
🌐 Environment: {env} → {BASE_URL}
```

#### 3b. Đọc config từ env file

- `BASE_URL` — URL frontend (browser navigation)
- `API_BASE_URL` — URL backend API (dùng cho `eval fetch` Tier 2)
- Auth token theo `actor` của TC: `TOKEN_EMPLOYEE`, `TOKEN_PM`, `TOKEN_HR_ADMIN`, `TOKEN_TEAM_MANAGER`...

Khi gọi API trực tiếp (eval fetch), dùng `{API_BASE_URL}/...` (không thêm `/api/v1` nếu đã có trong `API_BASE_URL`).

Mở browser và set auth:

```bash
playwright-cli open <BASE_URL>
playwright-cli localstorage-set auth-store '<TOKEN_JSON>'
playwright-cli goto <BASE_URL>/dashboard
```

### 4. Thực thi từng TC

Với mỗi TC cần chạy:

#### 4a. Thông báo bắt đầu

```text
▶ Đang chạy <TC_ID> — <title>
  Actor: <actor>
```

#### 4b. Precondition check

Nếu TC có precondition cần data thật:

- Dùng `playwright-cli eval fetch GET` để verify data tồn tại
- Nếu không có data → báo thiếu precondition, skip TC này, tiếp tục TC khác

#### 4c. Thực thi từng step

Với mỗi step trong TC:

- Thực thi action bằng `playwright-cli` (goto / click / fill / eval...)
- Chụp screenshot ngay sau step:

```bash
playwright-cli screenshot --filename=<TC_ID>_step<N>_<YYYYMMDD_HHMMSS>.png
mv .playwright-cli/<filename>.png test/testcase/sprint-{N}/E2E/evidence/
```

- Verify expected result bằng `playwright-cli eval` hoặc `snapshot`
- Ghi nhận PASS / FAIL

#### 4d. Xử lý FAIL

Khi step FAIL:

- Ghi mô tả lỗi chi tiết (actual vs expected)
- Chụp screenshot lỗi
- Tiếp tục các step còn lại trong TC (không dừng, trừ khi lỗi blocking)
- Tiếp tục TC tiếp theo nếu có nhiều TC

### 5. Tạo log file

Log file: `test/testcase/sprint-{N}/E2E/US-X.X_e2e_log_<YYYYMMDD_HHMMSS>.md`

Format log:

```text
# E2E Test Log — US-X.X: <tên US>

**Executed:** YYYY-MM-DD HH:MM:SS
**Environment:** <env> — <BASE_URL>
**Tester:** Claude Code (automated via playwright-cli)
**TC Range:** <all | TC_ID>

---

## <TC_ID> — <title>

**Actor:** <actor>
**Precondition:** <met / skipped — lý do>

| Status | Step | Mô tả và kết quả quan sát | Screenshot |
| ------ | ---- | ------------------------- | ---------- |
| [PASS] | Step 1 | ... | [xem](evidence/<file>.png) |
| [FAIL] | Step 2 | Actual: ... Expected: ... | [xem](evidence/<file>.png) |

---

## Summary

| TC ID | Title | Actor | Result |
| ----- | ----- | ----- | ------ |
| TC_E2E_US3.3_01 | ... | Employee | PASS |
| TC_E2E_US3.3_02 | ... | PM | FAIL (Step 3) |

| Metric | Value |
| ------ | ----- |
| Total TCs | N |
| PASS | N |
| FAIL | N |
| Skipped | N |
| Overall | PASS / FAIL / PARTIAL |
```

### 6. Kết thúc

```bash
playwright-cli close
```

Hiển thị summary:

```text
E2E US-X.X hoàn thành
TC: N/N PASS | N FAIL | N Skipped
Log: test/testcase/sprint-{N}/E2E/US-X.X_e2e_log_{timestamp}.md
```

### 7. Log bugs phát hiện

Nếu có FAIL (không tính SKIPPED), liệt kê danh sách bugs và hỏi user trước khi log:

```text
🐛 Bugs phát hiện trong lần chạy này:
#1 | <TC_ID> Step <N> | <BE/FE/BE&FE> | <mô tả ngắn> | <High/Medium/Low>
#2 | ...
Log tất cả? [Y/n]
```

Với mỗi bug, xác định severity theo quy tắc:

- **High**: blocking — không thể submit, data không lưu, auth fail
- **Medium**: feature thiếu, UX sai logic nghiệp vụ
- **Low**: UX cosmetic, redirect sai URL, thông báo sai câu chữ

Nếu user xác nhận (Y hoặc Enter), gọi `/log-bug` cho từng bug:

```text
/log-bug US-X.X <TC_ID> "<description>" <severity>
```

Dùng TC*ID của E2E (`TC_E2E_USX.X_NN`) — bước update IT TC file trong log-bug sẽ tự bỏ qua nếu TC không phải dạng `TC_IT*\*`.

Nếu user skip (n) → kết thúc mà không log bug.
