---
name: add-e2e-tc
description: "Thêm test case mới vào file E2E của một US bằng cách mô tả nội dung cần test. AI tự động gen TC theo format chuẩn và append vào file hiện có. Use when: muốn bổ sung TC vào file E2E mà không cần viết tay."
argument-hint: 'US-X.X "Mô tả TC 1" ["Mô tả TC 2" ...]'
---

# Add E2E Test Case

Thêm test case mới vào file E2E cho `$ARGUMENTS`.

**Nếu không có argument**, báo lỗi:

```text
Cú pháp: /add-e2e-tc US-X.X "Mô tả TC cần test"
Ví dụ:   /add-e2e-tc US-12.1 "Employee submit form với reason quá 500 ký tự — hiển thị lỗi validation"
Ví dụ:   /add-e2e-tc US-12.1 "PM xem detail request của nhân viên trong project" "Employee cancel request đang pending"
```

## Quy trình

### 1. Parse argument

- Extract `US-ID` (bắt buộc) và danh sách `descriptions[]` (1 hoặc nhiều mô tả TC)
- Mỗi string trong quotes = 1 TC cần tạo
- Nếu không có description → hỏi user: "Bạn muốn test gì? Mô tả ngắn hành vi cần cover."

### 2. Load file E2E hiện có

Tìm file:

```bash
find test/testcase -name "US-X.X_e2e.md" | sort -r | head -1
```

Đọc file để extract:

- Số TC hiện có (để tính TC_ID tiếp theo: `TC_E2E_US{X.X}_NN`)
- Token convention section (để dùng đúng `$ACTOR` notation)
- Test data setup (để tham chiếu đúng `$EMP_XX`, `$PM`, etc.)
- Format của TC cuối cùng trong file (làm mẫu cho TC mới)

### 3. Load context

Đọc để hiểu đủ context gen TC:

- `docs/spec/US-spec/US-{id}_spec.md` → các AC, BR liên quan đến description
- `test/testcase/IT/IT_FE/IT-US-{id}.md` (nếu tồn tại) → coverage đã có ở IT layer để tránh duplicate
- Màn hình liên quan từ trace-index (nếu cần)

### 4. Gen từng TC

Với mỗi `description` trong danh sách:

#### 4.1 Phân tích description

Xác định:

- **Actor**: ai thực hiện (Employee / PM / TM / Director / HR Admin / BOD)?
- **Loại TC**: Happy Path / Business Error / Validation Error / UX Behavior / Auth/Authz
- **AC/BR liên quan**: tìm trong spec
- **Screens liên quan**: màn hình nào trong flow?

#### 4.2 Gen TC theo format chuẩn

Format bắt buộc:

```markdown
---

## Test Case N

**Test Case ID**: TC_E2E_US{X.X}_NN

**Title**: {title ngắn gọn — dưới 80 chars}

### Preconditions

- **Tài khoản**: `$ACTOR` (mã nhân viên nếu biết, role)
- **Dữ liệu**: {DB state cần có — dùng `$VAR` notation từ data-test-common}
- **Trạng thái UI**: {URL/màn hình đang đứng}

### Steps

1. `$ACTOR` {action cụ thể} → {màn hình/element target}
2. `$ACTOR` {action} → {UI component}
...

### Expected Results

- Sau bước N:
  - {kết quả quan sát được trên UI — không verify API/DB}
  - ...
```

**Quy tắc khi gen:**

- Dùng `$VARIABLE` notation cho actors và test data (nhất quán với phần Token convention trong file)
- Steps phải đủ cụ thể để QC thực thi bằng playwright-cli mà không cần đoán
- Expected Results chỉ verify UI state (text, badge, table row, toast, redirect) — **KHÔNG** verify API response hay DB row trực tiếp
- Nếu cần verify data sau action: mô tả "danh sách hiển thị X" hoặc "badge chuyển thành Y", không phải "DB column = Z"
- Prefix reason với `[E2E-US{id}]` nếu TC tạo request mới
- Nếu TC cần precondition data từ TC trước: ghi rõ "Precondition: TC_E2E_US{X.X}\_NN đã chạy thành công"

#### 4.3 Validate không duplicate

Trước khi append, kiểm tra:

- Coverage Summary trong file hiện có có AC/scenario tương tự chưa?
- Nếu đã có TC cover exact same scenario → báo user và skip TC đó:

  ```text
  ⚠️  TC "..." đã được cover bởi TC_E2E_US{X.X}_NN ({title}). Bỏ qua.
  ```

### 5. Cập nhật file

Thực hiện 2 edits:

#### 5.1 Append TC vào cuối file

Thêm TC mới sau TC cuối cùng trong file.

#### 5.2 Cập nhật Coverage Summary

Thêm row mới vào bảng Coverage Summary:

```markdown
| TC_E2E_US{X.X}\_NN | {title ngắn} | {loại} | {AC liên quan} | |
```

### 6. Thông báo

```text
✅ Đã thêm {N} TC mới vào test/testcase/sprint-{S}/E2E/US-X.X_e2e.md

  TC_E2E_US{X.X}_NN — {title} [{loại}]
  TC_E2E_US{X.X}_NN+1 — {title} [{loại}]

Coverage Summary: {tổng số TC cũ} → {tổng số TC mới} TCs

→ Chạy ngay: /run-tc TC_E2E_US{X.X}_NN
```
