# E2E-US Common Pitfalls

Các lỗi thường gặp khi thiết kế E2E Test trong phạm vi User Story.

---

## Scope Pitfalls

❌ **Test lại logic đã có trong IT-API/IT-FE**: Filter behavior, pagination, validation, error handling — IT đã cover, E2E-US không cần test lại. Chỉ test user action trên UI với data thực.

❌ **Navigate ra ngoài phạm vi US**: Test case thao tác trên feature của US khác trong cùng 1 test → tách thành test case riêng hoặc dừng ở điểm chuyển màn hình.

❌ **Nhầm validation error với business error**: Test case "nhập sai format → hiện thông báo lỗi" → đây là IT Test, không phải E2E-US. Chỉ test business error khi có side effect nghiệp vụ (trạng thái thay đổi, flow phụ được trigger).

❌ **Test API response hay HTTP status**: Expected Results không được chứa "API trả về 200", "status code 404", "response body có field X" — đó là phạm vi IT-API Test.

❌ **Test edge case đơn lẻ**: Giá trị biên, max length, null value — đó là phạm vi IT Test, không phải E2E-US.

---

## Data Setup Pitfalls

❌ **Mỗi TC tự setup data riêng**: Lặp lại API calls giống nhau trong preconditions từng TC → dùng shared `## Test Data Setup` ở đầu file.

❌ **Test Data Setup thiếu thông tin**: Ghi `[API Setup] tạo timesheet` mà không có số lượng, trạng thái đặc biệt, employee cụ thể → ghi rõ để QC biết chính xác cần setup gì.

❌ **Bộ data không đủ để cover các TCs**: Setup 5 records nhưng có TC cần test filter theo team → cần có records từ ít nhất 2 team khác nhau trong dataset.

❌ **Preconditions của TC lặp lại API calls**: "Đã tạo 20 bản ghi timesheet qua API" trong mỗi TC → chỉ cần ghi "Dùng data từ Test Data Setup".

---

## UX Case Pitfalls

❌ **Bỏ qua session expired cho protected routes**: US có màn hình yêu cầu auth mà không có test case session expired → bỏ sót trường hợp thực tế thường gặp.

❌ **Tự đoán state sau reload**: Viết "sau reload form vẫn còn data" mà không đọc spec → nếu spec không nói preserve state, phải ghi `[PENDING - cần xác nhận spec]`.

❌ **Paste URL test chỉ test unauthenticated**: Quên test trường hợp đã đăng nhập paste URL → cả 2 case cần test (load đúng trang vs redirect login).

❌ **Back navigation không verify side effect**: Không verify "nhấn back sau khi submit form không tạo duplicate record" → đây là UX case quan trọng cho các flow có submit.

---

## UI Element Naming Pitfalls

❌ **Dùng tên ghép trong Steps**: `Click vào ô "PM/TM Review — Ngày bắt đầu"` → ghi rõ input type + label + section: `Click vào DatePicker **Ngày bắt đầu** của section **PM/TM Review**`. Tên ghép không map được vào selector và mơ hồ về loại input.

❌ **Bullet list field trong Expected Results**: Dùng `- **PM/TM Review — Ngày bắt đầu**: 26/04/2026` → dùng bảng cấu trúc `| Section | Label | API field | Giá trị render | Format | Input type | State |` để test code có thể map selector chính xác.

❌ **Bỏ sót mapping item trong file**: Test case verify 5/7 field rồi kết thúc → đối chiếu với spec, mỗi mapping item phải được verify ít nhất 1 lần trong toàn bộ file (mỗi TC chỉ cần verify item liên quan, nhưng tổng thể file không bỏ sót).

❌ **Không ghi input type**: `Click vào **Thời hạn kết thúc** của section **PM/TM Review**` → thiếu `DateTimePicker`: test code không biết đây là DatePicker hay DateTimePicker.

## Process Pitfalls

❌ **Verification trong Steps**: "Bước 3: Kiểm tra popup hiển thị" → move verification vào Expected Results.

❌ **Expected Results không gắn bước**: Viết Expected Results chung ở cuối thay vì "Sau bước N:" → khó biết verify ở đâu trong luồng.

❌ **Chỉ verify kết quả cuối**: Bỏ qua intermediate states quan trọng (popup mở/đóng, trạng thái nút, loading state) → verify đủ các bước.
