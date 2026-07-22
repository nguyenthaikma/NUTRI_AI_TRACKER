# E2E Common Pitfalls

Tài liệu này liệt kê các lỗi thường gặp khi thiết kế E2E Test cho user journey trên UI.

## Table of Contents

1. [Scope Pitfalls](#scope-pitfalls)
2. [Process Pitfalls](#process-pitfalls)
3. [E2E-Specific Gaps](#e2e-specific-gaps)
4. [Shared Rules](#shared-rules)

---

## Scope Pitfalls

❌ Testing API response schema hay HTTP status code (use IT-API Test instead)
❌ Testing individual UI component trong isolation (use Frontend/Unit Test instead)
❌ Testing business logic tính toán (use Unit Test instead)
❌ Testing performance/load (use specialized tests instead)

### ⚠️ Critical: API/DB Assertions trong Expected Results

**Nguyên tắc**: Nếu người dùng thực tế không thấy/làm được điều đó trên màn hình → KHÔNG đưa vào E2E Expected Results. Expected Results chỉ chứa UI state verification (popup đóng, màn hình chuyển, dữ liệu hiển thị) — KHÔNG chứa API response code, HTTP status, hay Database state.

## Process Pitfalls

❌ Đưa verification vào Steps thay vì Expected Results
❌ Preconditions không mô tả đủ trạng thái UI và dữ liệu cần có trước khi test
❌ Expected Results không gắn với bước cụ thể ("Sau bước N:") — khó biết verify ở đâu trong luồng
❌ Chỉ verify kết quả cuối, bỏ qua các intermediate states quan trọng giữa các bước

### ⚠️ Preconditions mơ hồ — Forbidden phrases

Preconditions phải là điều kiện BẮT BUỘC, mô tả cụ thể và chính xác. Cấm dùng ngôn ngữ không chắc chắn: "nếu cần", "có thể", "nên có". Mỗi precondition phải nêu rõ: tên dữ liệu, số lượng, trạng thái UI hiện tại.

## E2E-Specific Gaps

❌ **Missing UI state check**: Không verify trạng thái UI sau mỗi hành động (popup có đóng không, màn hình có chuyển không)
❌ **Missing data display check**: Không verify dữ liệu hiển thị trên UI khớp với data được nhập
❌ **Missing default values check**: Không verify giá trị mặc định khi tạo mới (số từ = 0, tiến độ = 0%)
❌ **Missing pre-filled check**: Không verify form edit được pre-filled đúng dữ liệu hiện tại
❌ **Missing cancel side effects**: Không verify hành động "Hủy" không tạo ra thay đổi nào
❌ **Missing unaffected items check**: Không verify các items khác trong danh sách không bị ảnh hưởng sau create/edit/delete
❌ **Missing navigation check**: Không verify chuyển màn hình đúng và dữ liệu không bị mất sau navigate
❌ **Missing sort order check**: Không verify thứ tự sắp xếp danh sách đúng theo spec (last activity, alphabetical, v.v.)

## Shared Rules

**See [design-E2E.md](design-E2E.md)** for shared E2E test design rules:

- Test case structure (Steps vs Expected Results), Happy path scope, Navigation flows, Data integrity verification.
