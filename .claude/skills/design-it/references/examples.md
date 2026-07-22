# IT UI Test Case Examples

Tài liệu này chứa các ví dụ chi tiết về cách viết IT UI Test Case theo template `testcase-it-ui-tmpl.yaml`.

> **QUAN TRỌNG**: Test Steps chỉ chứa hành động của người dùng trên giao diện (click, nhập liệu, navigate). Tất cả verification/kiểm tra phải nằm trong Expected Results. KHÔNG chứa API call, response, hay DB state verification.

## Table of Contents

1. [Cấu trúc file đầy đủ](#cấu-trúc-file-đầy-đủ)
2. [Ví dụ 1: Happy Path — IT-level](#ví-dụ-1-happy-path--it-level)
3. [Ví dụ 2: Validation Error — UT-level](#ví-dụ-2-validation-error--ut-level)
4. [Ví dụ 3: Scope Enforcement — IT-level](#ví-dụ-3-scope-enforcement--it-level)
5. [Ví dụ 4: Cancel Flow — IT-level](#ví-dụ-4-cancel-flow--it-level)
6. [Ví dụ 5: UX — Navigate không mất data](#ví-dụ-5-ux--navigate-không-mất-data)

---

## Cấu trúc file đầy đủ

Mỗi file `US-{id}_it.md` gồm 2 phần:

```markdown
# IT Test Cases — US-{id}: {title}

**US:** US-{id} — {title}
**Epic:** Epic N — {epic_title}
**Created Date:** YYYY-MM-DD
**Last Updated:** YYYY-MM-DD

---

## Test Coverage Summary

| TC ID    | Title | Level | Source              | Priority | Result |
| -------- | ----- | ----- | ------------------- | -------- | ------ |
| TC_IT_01 | ...   | IT    | Actor.HR_Admin, AC1 | High     |        |
| TC_IT_02 | ...   | UT    | Data.description    | High     |        |

---

## TC_IT_01 — {Title}

**Level:** IT / UT
**Source:** AC1 / BR2 / Data.field / UX / Actor.role
**Priority:** High / Medium / Low

### Preconditions

1. ...

### Steps

1. ...

### Expected Results

Sau bước N:

- ...

---
```

**Quy ước TC ID:** `TC_IT_##` — reset về 01 cho mỗi US mới.

---

## Ví dụ 1: Happy Path — IT-level

Multi-step flow: chọn nhân viên → nhập thông tin → submit → verify kết quả hiển thị.

```markdown
## TC_IT_01 — HR Admin ghi nhận vi phạm Kỷ luật thành công

**Level:** IT
**Source:** Actor.HR_Admin, AC1, BR2, BR5
**Priority:** High

### Preconditions

1. HR Admin "Nguyễn Văn A" đã đăng nhập hệ thống
2. Nhân viên "Trần Thị B" đang active, violation_count = 0 tháng hiện tại
3. Tồn tại 1 monthly cycle đang active
4. Ngày hôm nay là 2026-03-19

### Steps

1. HR Admin click menu Violations → vào trang Quản lý vi phạm
2. Click nút "Ghi nhận vi phạm thủ công"
3. Search "Trần Thị B" → click chọn nhân viên
4. Click card "Kỷ luật"
5. Để ngày mặc định (hôm nay)
6. Nhập mô tả "Không phản hồi Slack quá 2 tiếng trong giờ làm việc"
7. Click nút "Ghi nhận vi phạm"

### Expected Results

Sau bước 2:

- Stepper 3 bước hiển thị: Step 1 (active), Step 2 (inactive), Step 3 (inactive)
- Step 1 hiển thị search field + danh sách nhân viên

Sau bước 3:

- Stepper chuyển Step 2 active
- Member card hiển thị: avatar + tên "Trần Thị B" + employee code + team + email + button "< Đổi"
- 3 card loại vi phạm ở trạng thái neutral (chưa chọn)
- Date picker hiển thị ngày hôm nay (2026-03-19)
- Textarea trống, counter "0/500"
- Button "Ghi nhận vi phạm" disabled

Sau bước 4:

- Card "Kỷ luật" highlight border brand

Sau bước 6:

- Counter cập nhật đúng số ký tự / 500
- Button "Ghi nhận vi phạm" enabled

Sau bước 7:

- Stepper chuyển Step 3
- Hiển thị green check icon + title "Vi phạm đã được ghi nhận"
- Summary card hiển thị đúng: tên nhân viên, loại "Vi phạm kỷ luật / hành vi", ngày "Th 4, 19/03/2026", mô tả đã nhập, ghi nhận bởi HR Admin
- Toast: "✓ Vi phạm đã được ghi nhận thành công"
```

---

## Ví dụ 2: Validation Error — UT-level

1 action → response ngay lập tức, không navigate sang màn hình khác.

```markdown
## TC_IT_03 — Không nhập mô tả → button disabled + inline error

**Level:** UT
**Source:** Data.description
**Priority:** High

### Preconditions

1. HR Admin đã đăng nhập
2. Đang ở Step 2: đã chọn nhân viên, đã chọn loại vi phạm, đã chọn ngày
3. Textarea mô tả đang rỗng

### Steps

1. Quan sát trạng thái button "Ghi nhận vi phạm" khi textarea rỗng
2. Nhập vào textarea 9 ký tự "abc def g"
3. Xóa toàn bộ nội dung textarea

### Expected Results

Sau bước 1:

- Button "Ghi nhận vi phạm" disabled (không click được)

Sau bước 2:

- Counter hiển thị "9/500"
- Button vẫn disabled (chưa đủ 10 ký tự tối thiểu)

Sau bước 3:

- Textarea rỗng, counter "0/500"
- Button vẫn disabled
```

---

## Ví dụ 3: Scope Enforcement — IT-level

Verify danh sách/dropdown chỉ hiển thị data trong phạm vi role — KHÔNG phải verify API 403.

```markdown
## TC_IT_05 — PM chỉ thấy nhân viên trong project mình quản lý

**Level:** IT
**Source:** BR3
**Priority:** High

### Preconditions

1. PM "Lê Công Minh" đã đăng nhập, role = project_manager
2. "Lê Công Minh" là PM của Project A (có 3 nhân viên: NV-01, NV-02, NV-03)
3. Tồn tại Project B với 2 nhân viên khác (NV-04, NV-05) mà PM không quản lý
4. Tổng hệ thống có 5 nhân viên active

### Steps

1. PM click "Ghi nhận vi phạm thủ công"
2. Quan sát danh sách nhân viên ở Step 1
3. Search "NV-04" (nhân viên ngoài phạm vi)

### Expected Results

Sau bước 2:

- Danh sách hiển thị đúng 3 nhân viên thuộc Project A (NV-01, NV-02, NV-03)
- NV-04, NV-05 KHÔNG xuất hiện trong danh sách

Sau bước 3:

- Kết quả search trống (không tìm thấy NV-04)
```

---

## Ví dụ 4: Cancel Flow — IT-level

Verify hành động Cancel không tạo side effect.

```markdown
## TC_IT_07 — Hủy ghi nhận → không lưu, quay về danh sách

**Level:** IT
**Source:** UX
**Priority:** High

### Preconditions

1. HR Admin đã đăng nhập
2. Đang ở Step 2: đã chọn nhân viên "Trần Thị B", đã chọn loại vi phạm "Kỷ luật", đã nhập mô tả
3. violation_count của "Trần Thị B" = 0

### Steps

1. Click nút "Hủy" (hoặc nút X / back)
2. Quan sát trang Quản lý vi phạm

### Expected Results

Sau bước 1:

- Thoát khỏi flow ghi nhận vi phạm
- Chuyển về trang Quản lý vi phạm

Sau bước 2:

- violation_count của "Trần Thị B" vẫn = 0 (không có vi phạm nào được tạo)
- Danh sách vi phạm không có record mới
```

---

## Ví dụ 5: UX — Navigate không mất data

Verify data nhập không bị mất khi navigate giữa các step.

```markdown
## TC_IT_08 — Quay lại Step 1 rồi chọn lại nhân viên → Step 2 reset đúng

**Level:** IT
**Source:** UX
**Priority:** Medium

### Preconditions

1. HR Admin đã đăng nhập
2. Đang ở Step 2: đã chọn nhân viên "Trần Thị B", đã chọn card "Kỷ luật", đã nhập mô tả

### Steps

1. Click button "< Đổi" trên member card
2. Chọn nhân viên khác "Nguyễn Văn C"
3. Quan sát Step 2

### Expected Results

Sau bước 1:

- Stepper quay về Step 1 active
- Danh sách nhân viên hiển thị lại

Sau bước 2:

- Stepper chuyển Step 2 active
- Member card hiển thị "Nguyễn Văn C" (không phải "Trần Thị B")
- 3 card loại vi phạm reset về neutral (không còn chọn "Kỷ luật")
- Textarea reset về rỗng, counter "0/500"
- Button "Ghi nhận vi phạm" disabled
```
