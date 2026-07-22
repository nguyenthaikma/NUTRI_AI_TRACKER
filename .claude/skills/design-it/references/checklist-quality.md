# IT UI Review & Validate Checklists

Tài liệu này chứa các checklists để review và validate IT UI Test Cases cho màn hình / component.

## Table of Contents

1. [Checklist cho mỗi test case](#checklist-cho-mỗi-test-case)
2. [Checklist completeness](#checklist-completeness)

---

## Checklist cho mỗi test case

- [ ] Test case thể hiện rõ một user journey hoàn chỉnh (từ hành động người dùng đến kết quả hiển thị trên UI)
- [ ] Có flow: Người dùng thao tác → UI phản hồi → Dữ liệu hiển thị đúng
- [ ] Preconditions mô tả đầy đủ trạng thái UI và dữ liệu cần có trước khi test
- [ ] **Test Steps CHỈ chứa hành động của người dùng** (click, nhập liệu, navigate — KHÔNG có "Verify:" hay "Kiểm tra:")
- [ ] **Expected Results chứa TẤT CẢ verification** (UI state + dữ liệu hiển thị + side effects)
- [ ] Expected Results được gắn với từng bước cụ thể ("Sau bước N:")
- [ ] Test case tự giải thích (người khác đọc hiểu được mà không cần hỏi thêm)

---

## Checklist completeness

### MUST verify ALL before completing

### ✅ Core Scenarios (Mandatory)

- [ ] Happy path → Luồng chính thành công, UI cập nhật đúng sau mỗi hành động
- [ ] UI completeness → Tất cả elements cần thiết hiển thị đủ (fields, buttons, labels, icons)
- [ ] Data display → Dữ liệu hiển thị trên UI khớp với data được nhập / preconditions

### ✅ UI State Verification (Critical)

- [ ] Trạng thái ban đầu đúng (màn hình, popup, form hiển thị đúng khi mở)
- [ ] Trạng thái sau hành động đúng (popup đóng, màn hình chuyển, danh sách cập nhật)
- [ ] Các trường bắt buộc được đánh dấu rõ ràng
- [ ] Form pre-filled đúng dữ liệu hiện tại khi mở edit
- [ ] Placeholder / default values đúng với spec

### ✅ Navigation & Screen Transitions

- [ ] Chuyển màn hình đúng sau mỗi hành động (tạo xong → danh sách, nhấn item → chi tiết)
- [ ] Nút "Quay lại" / back navigation dẫn đúng màn hình
- [ ] Dữ liệu không bị reset hay mất sau khi navigate
- [ ] Breadcrumb / header title cập nhật đúng theo màn hình hiện tại

### ✅ Create Flow

- [ ] Popup/form tạo mới hiển thị đúng khi nhấn nút tạo
- [ ] Form hiển thị đúng các trường theo spec (bắt buộc, tùy chọn, giới hạn ký tự)
- [ ] Sau khi tạo thành công: popup đóng, item mới xuất hiện trong danh sách
- [ ] Item mới hiển thị đúng tất cả thông tin (tên, mô tả, giá trị mặc định)
- [ ] Giá trị mặc định đúng (ví dụ: số từ = 0, tiến độ = 0%, màu nền ngẫu nhiên)

### ✅ Read / Display Flow

- [ ] Danh sách hiển thị đúng số lượng items
- [ ] Thứ tự sắp xếp đúng theo spec (ví dụ: last activity, alphabetical)
- [ ] Mỗi item hiển thị đủ tất cả thông tin theo spec
- [ ] Màn hình chi tiết hiển thị đúng toàn bộ thông tin của item được chọn
- [ ] Các nút hành động hiển thị đủ và đúng vị trí

### ✅ Search & Filter Flow

- [ ] Thanh tìm kiếm hiển thị đúng vị trí trên màn hình
- [ ] Kết quả lọc đúng (chỉ hiển thị items khớp từ khóa)
- [ ] Items không khớp bị ẩn (không hiển thị trong kết quả)
- [ ] Filter hoạt động real-time khi người dùng gõ (không cần nhấn Enter)
- [ ] Tìm kiếm case-insensitive (nếu spec yêu cầu)
- [ ] Xóa từ khóa → danh sách đầy đủ hiển thị lại

### ✅ Edit Flow

- [ ] Menu tùy chọn / nút edit hiển thị đúng theo spec
- [ ] Form/popup edit mở với dữ liệu hiện tại được pre-filled đúng
- [ ] Sau khi lưu thành công: toast hiển thị, redirect về màn hình đúng (list/detail)
- [ ] **Tại màn danh sách sau redirect**: item vừa sửa hiển thị thông tin MỚI (không cần reload)
- [ ] Chỉ trường được sửa thay đổi, các trường khác KHÔNG thay đổi
- [ ] Các items khác trong danh sách KHÔNG bị ảnh hưởng

### ✅ Deactivate / Reactivate / Status Change Flow

- [ ] Confirm dialog hiển thị đúng message theo spec (copy nguyên văn, không paraphrase)
- [ ] Sau khi xác nhận: toast success, redirect về màn hình đúng
- [ ] **Tại màn danh sách sau redirect**: item hiển thị đúng trạng thái mới
  - Deactivate: item xuất hiện trong filter "inactive", không còn trong filter "active"
  - Reactivate: item xuất hiện trong filter "active", không còn trong filter "inactive"
- [ ] Các items khác KHÔNG bị ảnh hưởng

### ✅ Delete Flow

- [ ] Popup xác nhận xóa hiển thị với thông điệp cảnh báo đúng theo spec
- [ ] Sau khi xác nhận xóa: item biến mất khỏi danh sách
- [ ] Dữ liệu liên quan bị xóa theo (ví dụ: từ vựng và tiến độ học trong bộ bị xóa cùng)
- [ ] Các items khác trong danh sách KHÔNG bị ảnh hưởng

### ✅ Cancel Flow (No Side Effects)

- [ ] Nhấn "Hủy" trên popup tạo mới → popup đóng, KHÔNG tạo item mới
- [ ] Nhấn "Hủy" trên popup edit → popup đóng, dữ liệu KHÔNG thay đổi
- [ ] Nhấn "Hủy" trên popup xác nhận xóa → popup đóng, item KHÔNG bị xóa
- [ ] Danh sách sau khi cancel giữ nguyên hoàn toàn như trước khi mở popup

### ✅ Data Integrity After Actions

- [ ] Tạo mới: item mới xuất hiện, các items cũ không bị ảnh hưởng
- [ ] Sửa: chỉ item được sửa cập nhật, các items khác giữ nguyên
- [ ] Xóa: chỉ item bị xóa biến mất, các items khác giữ nguyên
- [ ] Navigate giữa các màn hình: dữ liệu không bị mất hoặc reset

### ✅ End-to-End Flow Integrity

- [ ] Luồng nhiều bước hoạt động liên tục, không bị gián đoạn
- [ ] Dữ liệu nhất quán xuyên suốt các màn hình trong cùng một luồng
- [ ] Kết quả của bước trước phản ánh đúng ở bước sau (tạo xong → xem được ngay)
- [ ] Toàn bộ user journey từ đầu đến cuối không có lỗi

### ✅ Cleanup & Test Data Management

- [ ] Mỗi test case có preconditions tự đủ (không phụ thuộc vào kết quả test khác)
- [ ] Test data sử dụng tên/giá trị cụ thể, không trùng lặp giữa các test
- [ ] Các tests có thể chạy độc lập theo bất kỳ thứ tự nào
