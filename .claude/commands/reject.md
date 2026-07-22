---
name: reject
description: 'Reject task đang review với feedback. Use when user says "reject", "rejected", "cần sửa", "rework".'
argument-hint: '[task-id] "[feedback]"'
---

# Reject

Reject task hoặc bug `$1` với feedback: `$2`

Ví dụ:

- `/reject US-1.1-BE "thiếu input validation cho email"`
- `/reject BUG-1.1-001 "fix chưa đúng, vẫn còn lỗi khi input rỗng"`

## Quy trình

### 1. Xác định loại ID + Verify

- **Nhận diện loại ID:**
  - Bắt đầu bằng `BUG-` → **Bug** → đọc `docs/tasks/sprint-*/sprint-*-bugs.md` → thực hiện theo **Bug Flow** bên dưới
  - Bắt đầu bằng `CR-` → **CR task** → extract CR-ID (VD: `CR-023-BE` → `CR-023`) → đọc `docs/tasks/changes/CR-tasks/CR-023.md` → thực hiện theo **CR Flow** bên dưới
  - Task type là `IT` hoặc `E2E` (VD: `US-5.2-IT`) → thực hiện theo **Manual IT/E2E Flow** bên dưới
  - Còn lại → **Sprint task** → xác định US-ID từ task-id → đọc `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`

#### CR Flow (chỉ áp dụng khi ID bắt đầu bằng `CR-`)

1. Đọc `docs/tasks/changes/CR-tasks/CR-NNN.md`, tìm task row trong Section 2, verify status = `review`
2. Hỏi reviewer **đồng thời 2 mục** trong 1 message:
   - "Mức độ rework: `rework_minor` hay `rework_major`?"
   - "Review mất bao lâu? (VD: 15m, 30m)"
3. **Ghi vào CR file — 1 lần Edit:**
   - Task row: Status `review` → `in_progress`, Review Result = `rework_minor/rework_major`, Actual(h) += thời gian review, Notes = feedback
4. Ghi feedback vào output file (theo task type):
   - **SPEC**: `docs/tasks/changes/CR-spec/CR-NNN-SPEC-output.md`
   - **TC**: `docs/tasks/changes/CR-TC/CR-NNN-TC-output.md`
   - **API/BE/FE**: `docs/tasks/changes/reviews/CR-NNN-TYPE-output.md`
   - Thêm section "Rework Feedback"
5. Thông báo:

   ```text
   🔄 CR-NNN-TYPE → rework
      Lý do: {feedback}
   → Sau khi sửa: /approve CR-NNN-TYPE
   ```

6. **Dừng tại đây**

---

#### Bug Flow (chỉ áp dụng khi ID bắt đầu bằng `BUG-`)

Đọc bug entry, verify status = `👀 review` (QC retest fail).

1. Hỏi QC **đồng thời 2 mục** trong 1 message:
   - "Lý do retest fail? (nếu chưa truyền inline)"
   - "Log time retest? (VD: 5m, 15m, 30m)"
2. **Đọc cột `Issue`** từ bug row → extract issue number (VD: `[#42](url)` → `42`)
3. **Ghi vào 2 file — mỗi file 1 lần Edit:**
   - Bug file: Status `👀 review` → `🔄 reopen`, Retest = `❌ [ngày hôm nay]`, append lý do vào cột Mô tả
   - US file (`docs/tasks/sprint-{N}/us-tasks/US-X.X.md`): cộng log time retest vào Actual(h) của Parent Task row
4. **Reopen GitHub Issue** (nếu có issue number):

   ```bash
   gh issue reopen {issue_number} --comment "QC retest fail: {feedback}"
   ```

   - Nếu không có issue number (cột Issue = `-`) → bỏ qua bước này

5. Thông báo:

   ```text
   🔄 Bug re-opened: {BUG-ID}
      Retest: ❌ {ngày hôm nay}
      Lý do: {feedback}
      GitHub Issue: #{issue_number} → reopened
   → Dev fix lại: tạo PR mới "Closes #{issue_number}" → merge → /sync-bugs {sprint}
   ```

6. **Dừng tại đây** — không thực hiện các bước còn lại của sprint task flow

#### Manual IT/E2E Flow (chỉ áp dụng khi task type = IT hoặc E2E)

Đọc `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`, verify status = `in_progress`.

1. Hỏi QC **đồng thời 2 mục** trong 1 message:
   - "Lý do reject / những gì cần retest? (VD: bug BUG-5.2-001 fail, cần fix và test lại)"
   - "Actual time cho lần test này? (VD: 30m, 1h)"
2. **Ghi vào 2 file — mỗi file 1 lần Edit:**
   - US file: Task row Status `in_progress` → `🔄 rework`, cộng log time vào Actual(h), ghi lý do vào Notes
   - TC file (`test/testcase/sprint-{N}/IT/US-{US-ID}_it.md` hoặc E2E): tìm tất cả row có cột `Result` đang trống (`-`) → cập nhật → `✅ Pass` (các TC đã test xong không có bug = pass)
3. Thông báo:

   ```text
   🔄 {task-id} → rework
      Actual: {time} | TC auto-filled: {N} TCs → ✅ Pass
      Lý do: {feedback}
   → Sau khi bugs được fix và retest xong: /approve {task-id}
   ```

4. **Dừng tại đây** — không thực hiện các bước tiếp theo

### 1.5. Capture Review Result + Feedback + Review Time (1 lần hỏi duy nhất)

Hỏi reviewer **đồng thời 3 mục** trong 1 message — KHÔNG hỏi từng bước:

```text
Cần 3 thông tin để ghi nhận reject:
1. Mức độ rework: rework_minor (1–2 items fail) hay rework_major (≥3 items fail hoặc Consistency fail)?
2. Lý do reject / những gì cần sửa: (VD: thiếu input validation, sai business rule X, missing edge case Y)
3. Review mất bao lâu: (VD: 15m, 30m, 1h)
```

> Nếu `$2` đã có (feedback truyền inline) → chỉ hỏi 2 mục còn lại (1 và 3) trong cùng 1 message.

Sau khi nhận đủ 3 mục → ghi vào tracking file:

- `Review Result` = rework_minor / rework_major
- `Notes` = feedback (lý do reject)
- `Actual (h)` += thời gian review (cộng dồn nếu đã có từ lần reject trước)

### 2. Update files (tất cả sections ngay lập tức)

**US file** (`docs/tasks/sprint-{N}/us-tasks/US-X.X.md`):

- Task row: status `review` → `in_progress` (rework), tăng rework count trong Notes

> ⚠️ KHÔNG ghi vào sprint-{N}-tracking.md.
> PM dùng `/tracking sprint-N` để cập nhật dashboard.

### 3. Ghi feedback vào output file

- Đọc `docs/tasks/sprint-{N}/reviews/$1-output.md`
- Thêm section "Rework Feedback" với nội dung reject
- Ghi rõ những gì cần sửa

### 4. Pattern check

- Kiểm tra Review Feedback Log xem feedback category này đã xuất hiện >= 3 lần chưa
- Nếu có → tạo/update Pattern trong Identified Patterns section

### 5. Thông báo

- Hiển thị: feedback detail, rework count, AI sẽ bắt đầu rework
