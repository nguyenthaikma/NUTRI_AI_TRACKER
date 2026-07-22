# E2E Test Design Rules

Rules for designing End-to-End Test Cases (E2E).

## Test Case Structure

- Steps CHỈ chứa hành động của người dùng trên UI (click, nhập liệu, navigate)
- Expected Results chứa TẤT CẢ verification (UI state, dữ liệu hiển thị, navigation, side effects)
- Expected Results PHẢI gắn với bước cụ thể ("Sau bước N:") — không viết Expected Results chung chung ở cuối
- NEVER put "Verify:" hay "Kiểm tra:" trong Steps — move all verification to Expected Results

## Scope

- E2E chỉ test Happy Path — luồng chính dẫn đến kết quả thành công
- Validation errors, edge cases, security thuộc phạm vi IT hoặc Functional Test — KHÔNG đưa vào E2E
- Mỗi test case tập trung vào một user journey hoặc một luồng tương tác hoàn chỉnh

## Preconditions

- Mô tả đầy đủ trạng thái UI người dùng đang ở (màn hình nào, popup nào đang mở)
- Mô tả đủ dữ liệu cần có trước khi test (tên bộ từ, số lượng items, trạng thái của từng item)
- Mỗi test case phải tự đủ — KHÔNG phụ thuộc vào kết quả của test case khác

## UI State Verification

- Verify trạng thái UI sau mỗi hành động quan trọng: popup mở/đóng, màn hình chuyển, danh sách cập nhật
- Verify form edit được pre-filled đúng dữ liệu hiện tại khi mở
- Verify giá trị mặc định đúng khi tạo mới (ví dụ: số từ = 0, tiến độ = 0%)
- Verify các items KHÔNG bị ảnh hưởng vẫn giữ nguyên sau create/edit/delete

## Cancel Flow Rules

- Mọi hành động "Hủy" đều phải có test case riêng hoặc được verify rõ trong Expected Results
- Verify popup đóng lại sau khi cancel
- Verify KHÔNG có thay đổi nào được lưu (dữ liệu, danh sách giữ nguyên hoàn toàn)

## Output Update Rules

- Nếu file test case đã tồn tại → CẬP NHẬT file hiện có (thêm/sửa/xóa test cases), KHÔNG tạo file mới
- Cập nhật Test Coverage Summary sau khi sửa
