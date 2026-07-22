# E2E-US Review & Validate Checklists

Checklists để review và validate E2E Test Cases trong phạm vi 1 User Story.

---

## Checklist cho mỗi test case

- [ ] Test case thể hiện rõ 1 trong 3 loại case: Happy / Business Error / UX
- [ ] Phạm vi: Chỉ test trong nội bộ US, không navigate sang US khác
- [ ] Steps CHỈ chứa hành động của người dùng (click, nhập liệu, navigate — KHÔNG có "Verify:")
- [ ] Expected Results chứa TẤT CẢ verification, gắn với từng bước ("Sau bước N:")
- [ ] Preconditions đầy đủ: trạng thái UI, dữ liệu cần có, API setup (nếu cần)
- [ ] Preconditions tự đủ — không phụ thuộc vào kết quả test case khác
- [ ] Test case tự giải thích (người khác đọc hiểu được mà không cần hỏi thêm)

---

## Checklist completeness

### MUST verify ALL trước khi hoàn thành

### ✅ Happy Case (Mandatory)

- [ ] Có ít nhất 1 happy case cover luồng AC chính của US
- [ ] Luồng thành công hoàn chỉnh từ trigger đến postcondition
- [ ] UI cập nhật đúng sau mỗi hành động quan trọng
- [ ] Dữ liệu hiển thị trên UI khớp với data đã nhập / preconditions

### ✅ Business Error Case (Nếu US có business error)

- [ ] Business error được chọn vì có side effect ảnh hưởng flow nghiệp vụ khác
- [ ] KHÔNG test validation error đơn thuần (empty field, wrong format)
- [ ] Expected Results verify side effect đặc thù (trạng thái mới, flow phụ được trigger)
- [ ] Phân biệt rõ ràng với happy case — kết quả UI khác nhau

### ✅ UX Case (Nếu US có màn hình protected / multi-step)

- [ ] Reload: verify state preserved/reset theo spec
- [ ] Paste URL: cả authenticated và unauthenticated nếu US có protected route
- [ ] Session expired: verify redirect + return URL (nếu US có long-running flow)
- [ ] Back navigation: verify không trigger side effect (nếu flow có multi-step submit)

### ✅ Test Data Setup (Shared Dataset)

- [ ] File có section `## Test Data Setup` trước phần Test Cases
- [ ] API calls trong Test Data Setup ghi rõ: method, endpoint, data cần tạo, giá trị cụ thể
- [ ] Bộ data đủ để cover tất cả TCs (có đủ records, có trạng thái đặc biệt nếu cần)
- [ ] Không có TC nào tự setup data riêng (tất cả dùng shared dataset)

### ✅ Preconditions Quality

- [ ] Preconditions của từng TC chỉ ghi: "Dùng data từ Test Data Setup" + trạng thái UI hiện tại
- [ ] KHÔNG lặp lại API calls đã có trong Test Data Setup
- [ ] Trạng thái UI hiện tại được mô tả (người dùng đang ở màn hình nào)

### ✅ UI Element Naming

- [ ] Steps tham chiếu UI element bằng tên chính xác trong spec (mapping item / UI Rules)
- [ ] Mỗi Step ghi rõ: loại input (DatePicker/DateTimePicker/Select/Input...) + label + section
- [ ] KHÔNG dùng tên ghép compound như `"Section — Label"` trong Steps

### ✅ Expected Results — Field Display

- [ ] Verify field dùng bảng cấu trúc `| Section | Label | API field | Giá trị render | Format | Input type | State |`
- [ ] Tên Section và Label trong bảng khớp với spec (mapping item / UI Rules) — KHÔNG dùng tên ghép
- [ ] UTC → GMT+7 conversion được note rõ ràng dưới bảng nếu có deadline field

### ✅ Coverage — Mapping Item

- [ ] Đã đọc spec để lấy danh sách tất cả mapping item cho màn hình
- [ ] Tổng thể file: mỗi mapping item được verify ít nhất 1 lần trong Expected Results
- [ ] Không có mapping item nào trong spec bị bỏ sót hoàn toàn khỏi file TC

### ✅ Scope Validation

- [ ] Tất cả test cases chỉ test trong phạm vi US đang thiết kế
- [ ] Không có test case nào thao tác trên feature của US khác
- [ ] Navigation trong test chỉ giữa màn hình thuộc US này
- [ ] TC ID dùng đúng format `TC_E2EUS_##`
