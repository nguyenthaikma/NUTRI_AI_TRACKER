---
name: approve
description: 'Approve task đang review, chuyển sang done. Use when user says "approve", "approved", "review ok", "đã review ok".'
argument-hint: "[task-id]"
---

# Approve

Approve task hoặc bug `$ARGUMENTS` - chuyển từ review sang done.

## Quy trình

### 1. Xác định loại ID + Verify

- **Nhận diện loại ID:**
  - Bắt đầu bằng `BUG-` → **Bug** → đọc `docs/tasks/sprint-*/sprint-*-bugs.md` → thực hiện theo **Bug Flow** bên dưới
  - Bắt đầu bằng `DP-` → **Basic Design task** → đọc `docs/tasks/basic-design/basic-design-tracking.md`
  - Bắt đầu bằng `CR-` → **CR task** → extract CR-ID (VD: `CR-023-BE` → `CR-023`) → đọc `docs/tasks/changes/CR-tasks/CR-023.md` → thực hiện theo **CR Flow** bên dưới
  - Task type là `IT` hoặc `E2E` (VD: `US-5.2-IT`) → thực hiện theo **Manual IT/E2E Flow** bên dưới
  - Còn lại → **Sprint task** → xác định US-ID từ task-id → đọc `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`

#### CR Flow (chỉ áp dụng khi ID bắt đầu bằng `CR-`)

1. Đọc `docs/tasks/changes/CR-tasks/CR-NNN.md`, tìm task row trong Section 2, verify status = `review`
2. Hỏi reviewer **1 câu duy nhất**: "Actual time cho task này? (VD: 30m, 1h)"
3. **Ghi vào CR file — 1 lần Edit:**
   - Task row: Status `review` → `✔️ done`, Actual(h), Saving%, Review Result = `pass_first`, Completed = [ngày hôm nay]
   - Unblock tasks phụ thuộc: nếu task vừa done là `CR-NNN-SPEC` → chuyển các tasks `🚫 blocked` còn lại → `🆕 new`
   - Nếu tất cả tasks = `✔️ done` hoặc `N/A` → cập nhật header CR: `Status: ✅ done`
4. **Cập nhật `docs/tasks/changes/cr-list.md`:**
   - Nếu task vừa done là `CR-NNN-SPEC` → status `🆕 new` → `🔴 open`
   - Nếu CR closed (tất cả tasks done) → status → `✅ done`
5. Thông báo:

   ```text
   ✅ CR-NNN-TYPE done
      Actual: Xh | Saving: Y%
   → Unblocked: CR-NNN-BE, CR-NNN-FE, CR-NNN-TC  (nếu SPEC vừa done)
   → CR status: [🔴 open / ✅ done]
   ```

6. **Dừng tại đây**

---

#### Bug Flow (chỉ áp dụng khi ID bắt đầu bằng `BUG-`)

Đọc bug entry trong `docs/tasks/sprint-*/sprint-*-bugs.md`. Xác định sub-case theo status hiện tại:

---

**Sub-case A: status = `in_progress`** (chỉ dùng cho bugs **không có GitHub Issue**)

> ℹ️ Bugs có GitHub Issue không cần bước này — dev đóng Issue qua PR, QC dùng `/sync-bugs` để sync status tự động.

1. Hỏi dev **1 câu duy nhất**: "Fix time cho bug này? (VD: 15m, 30m, 1h)"
2. **Ghi vào bug file — 1 lần Edit:**
   - Status `in_progress` → `👀 review`
   - Fix time = [time vừa nhập]
   - Fixed = [ngày hôm nay]
   - Retest = `⏳ pending`
3. Thông báo:

   ```text
   🔧 Bug submitted for review: {BUG-ID}
      Fix time: {time}
      Status: 👀 review — Retest = ⏳ pending
   → QC retest: /approve {BUG-ID}  (pass) hoặc /reject {BUG-ID}  (fail)
   ```

4. **Dừng tại đây**

---

**Sub-case B: status = `👀 review`** (QC retest pass)

1. Đọc cột `Parent Task` và `TC-ID` từ bug row
2. Hỏi QC **1 câu duy nhất**: "Log time retest cho bug này? (VD: 5m, 15m, 30m)"
3. **Ghi vào 3 file — mỗi file 1 lần Edit:**
   - Bug file: Status `👀 review` → `✔️ done`, Retest = `✅ [ngày hôm nay]`
   - US file (`docs/tasks/sprint-{N}/us-tasks/US-X.X.md`): cộng log time retest vào Actual(h) của Parent Task row (convert về giờ, VD: 30m = 0.5h). Tính lại Saving% = (Est - Actual) / Est × 100. Nếu Est = `-` → bỏ qua Saving%
   - TC file (`test/testcase/sprint-{N}/IT/US-{US-ID}_it.md`): tìm row có TC-ID tương ứng trong Coverage Summary → cập nhật cột `Result` = `✅ Pass`
4. Thông báo:

   ```text
   ✅ Bug verified: {BUG-ID}
      Retest: ✅ {ngày hôm nay}
      Log time cộng vào Actual(h) của {parent-task-id}
      TC {TC-ID}: Result cập nhật → ✅ Pass
   ```

5. **Dừng tại đây** — không thực hiện các bước còn lại của sprint task flow

---

#### Manual IT/E2E Flow (chỉ áp dụng khi task type = IT hoặc E2E)

Đọc `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`, verify status = `🔄 rework` hoặc `in_progress`.

1. Hỏi QC **1 câu duy nhất**: "Actual time cho lần test này? (VD: 30m, 1h, 2h)"
2. **Ghi vào 2 file — mỗi file 1 lần Edit:**
   - US file: Task row Status → `✔️ done`, Actual(h) += log time, tính lại Saving%, Completed = [ngày hôm nay], Review Result = `pass_first` (nếu không có rework) hoặc `pass_after_rework`
   - TC file (`test/testcase/sprint-{N}/IT/US-{US-ID}_it.md` hoặc E2E): tìm tất cả row có cột `Result` đang trống (`-`) trong Coverage Summary → cập nhật → `✅ Pass`
3. Thông báo:

   ```text
   ✅ {task-id} done
      Actual: {time} | TC auto-filled: {N} TCs → ✅ Pass
   ```

4. **Dừng tại đây** — không thực hiện các bước tiếp theo

---

### 1.5. Thu thập dữ liệu từ reviewer

Hỏi reviewer **1 câu duy nhất** (không hỏi từng bước):

- "Actual time cho task này? (tổng giờ Human + AI cùng làm, VD: 15m, 30m, 1h, 2h30m)"
- Nếu cột `Est(h)` đang `-`: "Est (h) — Traditional là bao nhiêu? (ước tính nếu làm truyền thống)"
- "Notes (optional): lý do saving % cao/thấp, hoặc bất thường về công số?"

Chờ reviewer trả lời trước khi thực hiện Step 2.

---

### 2. Ghi vào US file — 1 lần Edit duy nhất

> ⚠️ Chỉ ghi vào `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`. Không ghi vào sprint-tracking.md.

#### Tính toán trước khi ghi

- `Saving % = (Est - Actual) / Est × 100` (làm tròn 1 chữ số thập phân)
- Nếu Est = `-` → Saving% = `-`

**Basic Design task** — ghi vào `docs/tasks/basic-design/basic-design-tracking.md`:

- Artifacts Status table: Status `review` → `done`, Completed = [ngày hôm nay], Review Result = `pass_first`
- AI Productivity > By Artifact: Actual (h), Est (h) nếu trước đó là `-`, Saving %, Notes

**Sprint task** — ghi vào US file (`docs/tasks/sprint-{N}/us-tasks/US-X.X.md`):

- Task row: Status `review` → `done`
- Est(h): điền nếu trước đó là `-`
- Actual(h): điền
- Saving%: tính và điền
- Review Result: `pass_first`
- Completed: [ngày hôm nay]
- Notes: cập nhật nếu reviewer có ghi chú

---

### 3. Unblock downstream

- Kiểm tra các task đang `blocked` trong cùng US file phụ thuộc task vừa done
- Chuyển status `blocked` → `new` nếu tất cả dependencies đã done
- Ghi nhận trong cột Notes của task được unblock (VD: `Unblocked YYYY-MM-DD`)
- Thực hiện trong cùng Edit ở Step 2 (không tạo Edit riêng)

---

### 3.5. Update traceability (Sprint task + CR task only)

> Bỏ qua cho Bug Flow, Manual IT/E2E Flow, và Basic Design task.

Sau khi approve xong, gọi skill traceability ở **Approve Mode** với `task_id` vừa approve:

- Skill sẽ tự detect mode dựa vào `task_id`
- Nếu `task_type` không thuộc `SPEC / IT-FE / IT-API / FE / BE / E2E` → bỏ qua, không cần gọi skill
- _(skill: `.claude/skills/traceability/SKILL.md` — Step A)_

---

### 4.5. Auto-update backlog

> ❌ KHÔNG tự động cập nhật `docs/tasks/product-backlog.md` trong flow này.
> → PM dùng `/refresh-summary sprint-N` để sync backlog khi cần.

---

### 5. Thông báo (Handoff message)

```text
✅ [task-id] done ([reviewer] approved)
   Est: Xh | Actual: Yh | Saving: Z%
→ Unblocked: [task-id-2], [task-id-3]
→ @[name]: [task-id-2] ready for you
```

- Nhắc PM: chạy `/tracking sprint-N` cuối ngày để cập nhật dashboard + Daily Log
