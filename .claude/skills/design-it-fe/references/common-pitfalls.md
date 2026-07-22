# IT-FE Common Pitfalls

Tài liệu này liệt kê các lỗi thường gặp khi thiết kế Integration Test cho Frontend components.

## Table of Contents

1. [Scope Pitfalls](#scope-pitfalls)
2. [FE-Specific Gaps](#fe-specific-gaps)
3. [Shared Rules](#shared-rules)

---

## Scope Pitfalls

❌ Viết giá trị state cụ thể (state = true/false, state = "value")
❌ Test backend behavior (API thật, database, server-side logic) - Out of scope
❌ Viết Unit Test (logic chi tiết từng function) - Wrong test type
❌ Viết E2E Test (journey qua nhiều màn hình) - Wrong test type
❌ Bỏ qua kiểm tra API spec trước khi thiết kế mock
❌ Dùng mock data không rõ nguồn gốc (phải ghi rõ từ spec hay tự thiết kế)
❌ Test chỉ UI rendering tĩnh không verify state/API/data flow

## Expected Results Pitfalls

❌ **Dùng "hoặc" trong Expected Results**: Expected result phải xác định chính xác 1 behavior, không được viết "A hoặc B". Chọn 1 behavior cụ thể dựa trên spec hoặc design decision, đánh dấu `[PENDING — confirm behavior]` nếu chưa rõ.

Ví dụ sai: `FE không cho nhập thêm HOẶC hiển thị lỗi inline`
Đúng: `FE không cho nhập thêm ký tự thứ 2001 (maxLength cứng)` — hoặc nếu chưa rõ: `[PENDING — confirm: maxLength cứng hay soft validation?]`

## FE-Specific Gaps

❌ **Missing edge cases**: Không test multiple validation errors cùng lúc
❌ **Missing validation timing**: Không test on blur, on change, on submit separately
❌ **Missing UX details**: Không test form state persistence, password clearing security

## Navigation Pitfalls

❌ **BR-driven gen bỏ sót entry point**: Gen TC chỉ từ BR mapping → navigation không có BR riêng
→ tất cả TC đều dùng precondition "đang ở màn hình X", không có TC nào verify cách vào màn hình.
✅ Với mỗi màn hình có route riêng (không phải modal/component): cần ít nhất 1 TC verify
user điều hướng đến màn hình đó qua menu/sidebar đúng role. TC này không cần lặp lại
trong các TC khác — chỉ cần tồn tại 1 lần trong file.

## Shared Rules

**See [../../../rules/design-IT.md](../../../rules/design-IT.md)** for shared IT test design rules (applies to both IT-API and IT-FE):

- Test case structure (Steps vs Expected Results), Error code coverage, Boundary & edge cases, Security & rate limiting.
