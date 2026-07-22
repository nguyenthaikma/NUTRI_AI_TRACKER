# E2E-US Test Case Examples

Ví dụ chi tiết về 3 loại case trong E2E test phạm vi US.

> **QUAN TRỌNG**: Test Steps chỉ chứa hành động của người dùng trên UI. Tất cả verification phải nằm trong Expected Results. Preconditions của từng TC chỉ ghi trạng thái UI — KHÔNG lặp lại API setup (đã có trong Test Data Setup đầu file).

## Table of Contents

0. [Ví dụ 0: Cấu trúc file với Shared Dataset (US-8.7 Timesheet)](#ví-dụ-0-cấu-trúc-file-với-shared-dataset)
1. [Ví dụ 1: Happy Case — Luồng đăng ký lịch hybrid thành công](#ví-dụ-1-happy-case--luồng-đăng-ký-lịch-hybrid-thành-công)
2. [Ví dụ 2: Business Error — Đăng ký khi slot đầy, tự động vào waitlist](#ví-dụ-2-business-error--đăng-ký-khi-slot-đầy-tự-động-vào-waitlist)
3. [Ví dụ 3: UX — Reload giữa luồng đăng ký multi-step](#ví-dụ-3-ux--reload-giữa-luồng-đăng-ký-multi-step)
4. [Ví dụ 4: UX — Paste URL trực tiếp khi chưa đăng nhập](#ví-dụ-4-ux--paste-url-trực-tiếp-khi-chưa-đăng-nhập)
5. [Ví dụ 5: UX — Session expired khi đang thao tác](#ví-dụ-5-ux--session-expired-khi-đang-thao-tác)

---

## Ví dụ 0: Cấu trúc file với Shared Dataset

> Minh họa cách setup 1 bộ data dùng chung cho toàn bộ TCs — áp dụng thực tế với US-8.7 (Xem danh sách timesheet remote).

```markdown
# US-8.7 — Xem danh sách timesheet remote: E2E Test Cases

## Test Data Setup (API Calls — chạy 1 lần trước tất cả TCs)

- [API Setup] POST /api/auth/login (admin) — đăng nhập lấy token HR Admin để gọi các API setup bên dưới
- [API Setup] POST /api/timesheets/seed — tạo 20 bản ghi timesheet remote với:
  - 10 bản ghi của nhân viên "Nguyễn Văn A" (team Backend, mã NV001), ngày từ 2026-04-01 đến 2026-04-10
  - 5 bản ghi của nhân viên "Trần Thị B" (team Frontend, mã NV002), ngày từ 2026-04-05 đến 2026-04-09
  - 5 bản ghi của nhân viên "Lê Văn C" (team Backend, mã NV003), ngày từ 2026-04-08 đến 2026-04-12
  - 2 bản ghi trong số trên có `violation_flag = true` (NV001 ngày 04-03 và NV002 ngày 04-06)
  - Tất cả có giờ check-in/check-out hợp lệ

---

## Test Cases

### TC_E2EUS_01 — Xem danh sách timesheet mặc định khi tải trang

#### Preconditions

- Dùng data từ Test Data Setup
- HR Admin đã đăng nhập (email: hr-admin@company.com)
- Đang ở màn hình Timesheet Remote

#### Steps

1. HR Admin tải trang Timesheet Remote

#### Expected Results

- Sau bước 1:
  - Danh sách hiển thị bản ghi trong 30 ngày gần nhất (mặc định)
  - Mỗi dòng hiển thị đủ: tên nhân viên, mã NV, team, ngày remote, giờ check-in, giờ check-out, cờ vi phạm, trạng thái excuse
  - 20 bản ghi từ Test Data Setup đều nằm trong 30 ngày gần nhất → hiển thị đủ 20 dòng

---

### TC_E2EUS_02 — Tìm kiếm nhân viên theo tên

#### Preconditions

- Dùng data từ Test Data Setup
- HR Admin đang ở màn hình Timesheet Remote, danh sách đang hiển thị đầy đủ

#### Steps

1. HR Admin nhập "Nguyễn Văn A" vào ô tìm kiếm

#### Expected Results

- Sau bước 1:
  - Danh sách lọc real-time, chỉ hiển thị 10 bản ghi của "Nguyễn Văn A" (NV001)
  - Các bản ghi của NV002 và NV003 không còn hiển thị

---

### TC_E2EUS_03 — Lọc theo team

#### Preconditions

- Dùng data từ Test Data Setup
- HR Admin đang ở màn hình Timesheet Remote, danh sách đang hiển thị đầy đủ

#### Steps

1. HR Admin chọn "Frontend" từ dropdown lọc theo team

#### Expected Results

- Sau bước 1:
  - Danh sách chỉ hiển thị 5 bản ghi của nhân viên team Frontend (Trần Thị B — NV002)
  - Bản ghi của team Backend (NV001, NV003) không hiển thị

---

### TC_E2EUS_04 — UX: Reload trang giữ filter đang chọn

_(xem Ví dụ 3 bên dưới cho format đầy đủ)_
```

---

## Ví dụ 1: Happy Case — Luồng đăng ký lịch hybrid thành công

```markdown
**Test Case ID**: TC_E2EUS_01

**Story ID**: US-3.1

**Title**: Nhân viên đăng ký lịch làm việc hybrid thành công cho ngày trong tháng tới

### Preconditions

- [API Setup] POST /api/schedule-slots — tạo slot ngày 2026-05-15 (thứ Năm) với capacity = 10, đã có 3 người đăng ký
- [API Setup] POST /api/employees/101/eligibility — đảm bảo nhân viên ID 101 đủ điều kiện đăng ký hybrid (assign >= 70%, contract >= 3 tháng, không Red Card)
- Người dùng đã đăng nhập với tài khoản nhân viên (email: emp-test@company.com, ID: 101)
- Chu kỳ đăng ký tháng 5/2026 đang mở (D ngày hiện tại trong window đăng ký)
- Người dùng đang ở màn hình Đăng ký lịch hybrid

### Steps

1. Người dùng chọn ngày 15/05/2026 trên lịch đăng ký
2. Người dùng nhấn nút "Đăng ký"
3. Người dùng xác nhận trong popup xác nhận đăng ký

### Expected Results

- Sau bước 1:
  - Ngày 15/05/2026 được highlight/chọn trên lịch
  - Hiển thị thông tin slot: "Còn 7 chỗ trống / 10"
  - Nút "Đăng ký" kích hoạt (enabled)
- Sau bước 2:
  - Popup xác nhận hiển thị với thông tin: ngày 15/05/2026, địa điểm làm việc tại văn phòng
- Sau bước 3:
  - Popup đóng lại
  - Thông báo thành công hiển thị: "Đăng ký lịch hybrid thành công"
  - Ngày 15/05/2026 trên lịch hiển thị trạng thái "Đã đăng ký" (màu/icon theo spec)
  - Số chỗ trống cập nhật: "Còn 6 chỗ trống / 10"
```

---

## Ví dụ 2: Business Error — Đăng ký khi slot đầy, tự động vào waitlist

> **Lý do test**: Lỗi này trigger side effect nghiệp vụ quan trọng — hệ thống tự động đưa nhân viên vào waitlist và thay đổi trạng thái đăng ký. Ảnh hưởng đến flow duyệt lịch sau này.

```markdown
**Test Case ID**: TC_E2EUS_02

**Story ID**: US-3.1

**Title**: Nhân viên đăng ký ngày đã đầy slot — hệ thống tự động đưa vào waitlist

### Preconditions

- [API Setup] POST /api/schedule-slots — tạo slot ngày 2026-05-20 với capacity = 5, đã có 5 người đăng ký (đầy)
- [API Setup] POST /api/employees/102/eligibility — nhân viên ID 102 đủ điều kiện đăng ký hybrid
- Người dùng đã đăng nhập với tài khoản nhân viên (email: emp-test2@company.com, ID: 102)
- Chu kỳ đăng ký tháng 5/2026 đang mở
- Người dùng đang ở màn hình Đăng ký lịch hybrid

### Steps

1. Người dùng chọn ngày 20/05/2026 trên lịch
2. Người dùng nhấn nút "Đăng ký vào danh sách chờ"
3. Người dùng xác nhận trong popup

### Expected Results

- Sau bước 1:
  - Ngày 20/05/2026 hiển thị trạng thái "Hết chỗ" trên lịch
  - Thông tin slot: "0 chỗ trống / 5 — Danh sách chờ: 0 người"
  - Nút "Đăng ký vào danh sách chờ" hiển thị (thay thế nút "Đăng ký" thông thường)
- Sau bước 2:
  - Popup xác nhận hiển thị: "Slot ngày 20/05/2026 đã đầy. Bạn có muốn vào danh sách chờ? Bạn sẽ được thông báo nếu có chỗ trống."
- Sau bước 3:
  - Popup đóng lại
  - Thông báo: "Đã thêm vào danh sách chờ ngày 20/05/2026"
  - Ngày 20/05/2026 trên lịch hiển thị trạng thái "Đang chờ" (badge/icon riêng biệt so với "Đã đăng ký")
  - Thông tin slot cập nhật: "0 chỗ trống / 5 — Danh sách chờ: 1 người"
```

---

## Ví dụ 3: UX — Reload giữa luồng đăng ký multi-step

> **Lý do test**: Verify spec về state preservation — form data có còn sau reload không.

```markdown
**Test Case ID**: TC_E2EUS_03

**Story ID**: US-3.1

**Title**: Reload trang sau khi chọn ngày — kiểm tra lịch chọn có được giữ không

### Preconditions

- [API Setup] POST /api/schedule-slots — tạo slot ngày 2026-05-15 với capacity = 10
- Người dùng đã đăng nhập (email: emp-test@company.com)
- Chu kỳ đăng ký đang mở
- Người dùng đang ở màn hình Đăng ký lịch hybrid
- Người dùng đã chọn ngày 15/05/2026 (ngày được highlight trên lịch)

### Steps

1. Người dùng reload trang (F5 hoặc Ctrl+R)

### Expected Results

- Sau bước 1:
  - Trang tải lại thành công, không có lỗi
  - Người dùng vẫn ở màn hình Đăng ký lịch hybrid (không bị redirect)
  - Lịch hiển thị lại bình thường với dữ liệu tháng 5/2026
  - Ngày 15/05/2026 KHÔNG còn được chọn (state reset sau reload — theo spec không persist selection)
  - Nút "Đăng ký" không active (vì chưa chọn ngày)
```

---

## Ví dụ 4: UX — Paste URL trực tiếp khi chưa đăng nhập

```markdown
**Test Case ID**: TC_E2EUS_04

**Story ID**: US-3.1

**Title**: Truy cập trực tiếp URL màn hình đăng ký lịch khi chưa đăng nhập

### Preconditions

- Người dùng CHƯA đăng nhập (session không tồn tại / đã xóa cookie)
- URL màn hình đăng ký lịch: `/schedule/register`

### Steps

1. Người dùng paste URL `/schedule/register` vào trình duyệt và nhấn Enter

### Expected Results

- Sau bước 1:
  - Hệ thống redirect đến trang đăng nhập (`/login` hoặc `/auth/login`)
  - URL có chứa return URL: `/login?redirect=%2Fschedule%2Fregister` (hoặc format tương đương theo spec)
  - Trang đăng nhập hiển thị form đăng nhập bình thường
  - KHÔNG hiển thị nội dung màn hình đăng ký lịch
  - KHÔNG hiển thị lỗi 403/404 hay error page
```

---

## Ví dụ 5: UX — Session expired khi đang thao tác

```markdown
**Test Case ID**: TC_E2EUS_05

**Story ID**: US-3.1

**Title**: Session hết hạn khi người dùng đang thao tác trên màn hình đăng ký lịch

### Preconditions

- Người dùng đã đăng nhập (email: emp-test@company.com)
- Người dùng đang ở màn hình Đăng ký lịch hybrid
- Người dùng đã chọn ngày 15/05/2026, popup xác nhận đang mở
- [Test Setup] Access token đã hết hạn (expired), refresh token không còn hợp lệ

### Steps

1. Người dùng nhấn nút "Xác nhận" trong popup đăng ký

### Expected Results

- Sau bước 1:
  - Hệ thống phát hiện session expired
  - Hiển thị thông báo session expired: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." (hoặc popup/toast theo spec)
  - Sau khi người dùng dismiss thông báo (hoặc tự động sau 3 giây theo spec): redirect đến trang đăng nhập
  - URL đăng nhập có chứa return URL để sau login quay lại đúng trang
  - Dữ liệu đăng ký CHƯA được lưu (vì request bị reject do session expired)
```
