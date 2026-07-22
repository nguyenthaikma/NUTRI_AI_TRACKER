# E2E-US Test Design Rules

Rules for designing E2E Test Cases trong phạm vi 1 User Story.

## Test Case Structure

- Steps CHỈ chứa hành động của người dùng trên UI (click, nhập liệu, navigate)
- Expected Results chứa TẤT CẢ verification (UI state, dữ liệu hiển thị, navigation, side effects)
- Expected Results PHẢI gắn với bước cụ thể ("Sau bước N:") — không viết Expected Results chung chung ở cuối
- NEVER put "Verify:" hay "Kiểm tra:" trong Steps — move all verification to Expected Results

## Tham chiếu UI Element trong Steps

Steps phải tham chiếu UI element bằng **tên chính xác trong spec** (mapping item / UI Rules):

- Ghi rõ: loại input + tên label + section chứa nó
- **Format chuẩn**: `Click vào {InputType} **{Label}** của section **{Section}**`
- **Ví dụ đúng**: `Click vào DatePicker **Ngày bắt đầu** của section **PM/TM Review**`
- **Ví dụ sai**: `Click vào ô "PM/TM Review — Ngày bắt đầu"` (tên ghép, không rõ input type)

Các loại input type phổ biến cần phân biệt:

- `DatePicker` — chọn ngày (`DD/MM/YYYY`)
- `DateTimePicker` — chọn ngày + giờ (`HH:mm DD/MM/YYYY`)
- `Select` / `Dropdown` — chọn từ danh sách
- `Input` — nhập văn bản tự do
- `Checkbox` / `Radio` — tích/chọn

Khi section chỉ có 1 field duy nhất (section IS the label), ghi: `Click vào DatePicker của section **{Section}**`

## Expected Results — Hiển thị field

Khi Expected Results verify field trên form (load, reload sau save, trạng thái disabled/enabled), dùng **bảng cấu trúc** theo section/label của spec — KHÔNG dùng bullet list với tên ghép:

```markdown
| Section      | Label             | API field      | Giá trị render     | Format             | Input type     | State   |
| ------------ | ----------------- | -------------- | ------------------ | ------------------ | -------------- | ------- |
| PM/TM Review | Ngày bắt đầu      | `d2Date`       | `26/04/2026`       | `DD/MM/YYYY`       | DatePicker     | enabled |
| PM/TM Review | Thời hạn kết thúc | `d2DeadlineAt` | `23:59 26/04/2026` | `HH:mm DD/MM/YYYY` | DateTimePicker | enabled |
```

- Mỗi TC chỉ list các field **liên quan đến TC đó** — không cần list toàn bộ
- Khi section chỉ có 1 field, cột Label ghi `_(section là label)_`
- Cột `State` có thể thay bằng `Ghi chú` khi cần ghi changed/unchanged sau save
- Khi có UTC → GMT+7 conversion, thêm note dưới bảng: `> **UTC → GMT+7:** \`fieldAt = "...Z"\` → render \`HH:mm DD/MM/YYYY\``

## Coverage — Mapping Item

Tổng thể toàn bộ file TC phải cover **tất cả mapping item** được định nghĩa trong spec cho màn hình đó. Mỗi TC chỉ cần verify các item liên quan, nhưng nhìn tổng thể không được bỏ sót item nào.

**Cách kiểm tra trước khi hoàn thành file**: Liệt kê tất cả mapping item trong spec → đối chiếu với Expected Results của tất cả TC → xác nhận mỗi item đã được verify ít nhất 1 lần trong file.

## Scope Boundary

- Navigation chỉ trong nội bộ US đang test
- Nếu 1 AC yêu cầu navigate sang màn hình của US khác → dừng test ở điểm chuyển, verify redirect đúng URL/màn hình là đủ; KHÔNG tiếp tục thao tác trên US khác trong cùng test case
- KHÔNG test validation errors đơn thuần (required field, format, length limit) — đó là phạm vi IT Test

## Shared Test Dataset

IT-API/IT-FE đã cover logic → E2E-US chỉ test user action trên UI với data đã có sẵn. Dùng approach **shared dataset**:

### Cấu trúc đầu file output

```text
## Test Data Setup (API Calls — chạy 1 lần trước tất cả TCs)
- [API Setup] POST /api/... — tạo [data gì] với [giá trị cụ thể]
- [API Setup] POST /api/... — tạo [data gì] với [trạng thái đặc biệt]
```

Quy tắc:

- **1 bộ data** cho toàn bộ file — setup 1 lần, tất cả TCs dùng chung
- Ghi rõ: method, endpoint, mục đích, giá trị quan trọng (quantity, status, đặc điểm phân biệt)
- Preconditions của từng TC KHÔNG lặp lại API calls — chỉ ghi "Dùng data từ Test Data Setup" + trạng thái UI hiện tại
- API Setup chạy trước khi bắt đầu test session — không phải bước trong Steps

## Business Error Rule

Chỉ test business error khi thỏa MỘT trong hai điều kiện:

1. **Side effect**: Lỗi trigger xử lý đặc biệt ảnh hưởng flow nghiệp vụ khác (VD: đăng ký khi slot đầy → tự động vào waitlist)
2. **State change có chủ đích**: Kết quả lỗi thay đổi trạng thái nghiệp vụ quan trọng (VD: vi phạm lần 3 → tự động suspend)

KHÔNG test: validation error trả về message (empty field, wrong format, over length limit) — đó là IT Test.

## UX Test Rules

### Reload

- Verify state preserved/reset THEO SPEC (không tự đoán)
- Nếu spec nói form giữ state: verify form data vẫn còn sau reload
- Nếu spec nói session/page reset: verify form rỗng / danh sách reload từ server
- Ghi rõ trong Preconditions: người dùng đang ở bước nào của luồng khi reload

### Paste URL trực tiếp

- **Authenticated**: navigate đến URL → load đúng trang với đúng data
- **Unauthenticated**: navigate đến URL → redirect đến trang login, URL gốc được giữ làm return URL
- Test case này verify: trang load đúng hoặc redirect đúng — KHÔNG test nội dung trang chi tiết (đó là happy case)

### Session Expired

- Trigger: người dùng đang thao tác, session hết hạn
- Expected: redirect đến trang login (hoặc hiển thị modal thông báo theo spec)
- Sau login thành công: quay lại trang/bước hiện tại (nếu spec hỗ trợ return URL)
- Verify: thông báo session expired hiển thị đúng (nếu spec định nghĩa message)

### Back Navigation

- Verify: nhấn back không trigger submit lại / không tạo duplicate record
- Verify: dữ liệu đã nhập trước đó không bị mất (nếu spec giữ state)
- Verify: màn hình quay lại đúng (không nhảy về trang không liên quan)

## Output Update Rules

- Nếu file test case đã tồn tại → CẬP NHẬT file hiện có, KHÔNG tạo file mới
- TC ID dùng `TC_E2EUS_##`, reset về 01 cho mỗi US mới
- Cập nhật Test Coverage Summary sau khi thêm/sửa test cases
