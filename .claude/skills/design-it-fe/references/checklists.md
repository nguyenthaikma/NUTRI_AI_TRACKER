# IT-FE Review & Validate Checklists

Tài liệu này chứa các checklists để review và validate Integration Test Cases cho Frontend components.

## Table of Contents

1. [Per Test Case Checklist](#per-test-case-checklist)
2. [Coverage Checklist](#coverage-checklist)

---

## Per Test Case Checklist

- [ ] Integration ≥2 components
- [ ] Flow: user action → API → state → UI
- [ ] NO state values
- [ ] Mock config documented
- [ ] Clear preconditions/expected results
- [ ] **Test Steps CHỈ chứa hành động** (nhập, click, navigate — KHÔNG có "Verify:")
- [ ] **Expected Results chứa TẤT CẢ verification** (state, UI, API call, error message)

---

## Coverage Checklist

### MUST verify ALL before completing

### ✅ BR Coverage (MUST — chạy TRƯỚC khi viết bất kỳ TC nào)

- [ ] Đã đọc §2 Business Rules trong US Spec và liệt kê đầy đủ tất cả BR IDs
- [ ] Đã phân loại từng BR: `FE-testable` / `BE-only` / `Mixed`
- [ ] Bảng BR mapping đã được ghi vào đầu phần Setup của file output
- [ ] Mỗi BR `FE-testable` hoặc `Mixed` có ≥1 TC với BR ID ghi trong cột "AC Cover"
- [ ] BR `BE-only` được ghi chú rõ "Không cần TC FE — verify qua IT-API"
- [ ] Sau khi viết xong TC, quét lại bảng BR mapping — không còn row `FE-testable`/`Mixed` nào thiếu TC

### ✅ Navigation & Access Flow (Mandatory — không được bỏ qua)

- [ ] TC điều hướng vào màn hình từ menu chính (verify API được gọi tự động)
- [ ] TC mở drawer/modal từ trigger (click card, click nút) — verify đúng API detail được gọi
- [ ] TC đóng drawer/modal bằng nút X / nút Hủy — verify không call API thừa
- [ ] TC deep link / URL params (nếu có) — verify load đúng context

### ✅ UI Item Checklist (Mandatory — không được bỏ qua)

- [ ] Đọc spec §10 "UI Rules" (hoặc section mô tả giao diện) trước khi viết TC
- [ ] Liệt kê TOÀN BỘ UI items cho mỗi loại card/row (avatar, tên, badge, dates, lý do, timestamp, button)
- [ ] Có TC verify card items với bảng mapping đầy đủ từng field (kể cả fallback khi null)
- [ ] Có TC verify drawer/modal items cho từng trạng thái quan trọng (pending, approved, rejected)
- [ ] Mỗi item verify: nội dung đúng mock, format đúng (DD/MM/YYYY, màu hex), ẩn/hiện đúng điều kiện
- [ ] Trường ẩn theo điều kiện được test riêng (ví dụ: to_date ẩn khi remote_to_office)

### ✅ Badge & Visual State (Mandatory)

- [ ] TC verify màu badge theo từng status (pending=vàng, approved=xanh, rejected=đỏ) — dùng hex code từ spec
- [ ] TC verify dot indicator trạng thái từng bước approval (step pending/done/disabled)
- [ ] TC verify button visibility theo canAction / trạng thái request

### ✅ Core Scenarios (Mandatory)

- [ ] Happy path success scenario
- [ ] Loading states (skeleton, spinner, disabled buttons)
- [ ] Empty states (no data, empty list)
- [ ] All validation errors (email format, password strength, required fields)
- [ ] All API error responses từ spec (400, 401, 403, 409, 500, etc.)
- [ ] Navigation flows (success → next screen, error → stay/redirect)

### ✅ Error Code Coverage (Critical - Verify từng code riêng)

- [ ] Đã đọc API spec và extract ALL error codes
- [ ] Mỗi error code có 1 test case riêng (đừng gộp chung!)
- [ ] Special scenarios:
  - [ ] AUTH-007 (system error TRƯỚC operation) vs AUTH-008 (error SAU operation)
  - [ ] Network errors (timeout, connection lost)
  - [ ] Rate limiting responses (429) nếu có

### ✅ Validation Coverage

- [ ] Frontend validation (trigger trước khi call API)
- [ ] Validation timing tested (on blur, on change, on submit)
- [ ] Multiple validation errors simultaneously
- [ ] Field-specific error messages hiển thị đúng vị trí

### ✅ Edge Cases

- [ ] Empty/whitespace input (email = " ", displayName = "")
- [ ] Max length validation (email 255 chars, displayName 100 chars)
- [ ] Special characters (Vietnamese chars, emojis, symbols)
- [ ] Same value validation (newPassword = currentPassword)
- [ ] Concurrent user actions (double click, rapid submit)

### ✅ UX & Accessibility

- [ ] Error messages clear và actionable
- [ ] Success messages với auto-dismiss hoặc manual close
- [ ] Form state persistence (không reset khi có error)
- [ ] Password fields cleared on certain errors (security)
- [ ] Disabled states during loading

### ✅ Components Integration

- [ ] Component A action triggers Component B update
- [ ] State shared between components correctly
- [ ] Parent-child component communication
- [ ] Global state updates (Redux/Context) propagate to all subscribers
