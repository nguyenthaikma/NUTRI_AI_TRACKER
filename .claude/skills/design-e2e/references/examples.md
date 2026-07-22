# E2E Test Case Examples

Tài liệu này chứa các ví dụ chi tiết về cách viết E2E Test cho luồng người dùng (user journey).

> **QUAN TRỌNG**: Test Steps chỉ chứa hành động của người dùng trên UI (click, nhập liệu, navigate). Tất cả verification/kiểm tra phải nằm trong Expected Results.

## Table of Contents

1. [Ví dụ 1: Happy Path — Tạo mới thành công](#ví-dụ-1-happy-path--tạo-mới-thành-công)
2. [Ví dụ 2: Xem danh sách và kiểm tra hiển thị](#ví-dụ-2-xem-danh-sách-và-kiểm-tra-hiển-thị)
3. [Ví dụ 3: Navigation giữa các màn hình](#ví-dụ-3-navigation-giữa-các-màn-hình)
4. [Ví dụ 4: Chỉnh sửa thông tin thành công](#ví-dụ-4-chỉnh-sửa-thông-tin-thành-công)
5. [Ví dụ 5: Cancel — Không lưu thay đổi](#ví-dụ-5-cancel--không-lưu-thay-đổi)
6. [Ví dụ 6: Luồng End-to-End hoàn chỉnh](#ví-dụ-6-luồng-end-to-end-hoàn-chỉnh)

---

## Ví dụ 1: Happy Path — Tạo mới thành công

Test Case E2E - Happy Path với luồng tạo mới và verify kết quả trên UI

```markdown
**Test Case ID**: TC_E2E_08

**Story ID**: 2.3

**Title**: Tạo bộ từ vựng mới với thông tin hợp lệ và xem bộ từ xuất hiện trong danh sách

### Preconditions

- Người dùng đã đăng nhập vào hệ thống
- Người dùng đang ở màn hình danh sách bộ từ vựng
- Tên bộ từ "Business English" chưa tồn tại trong tài khoản

### Steps

1. Người dùng nhấn nút "Tạo mới"
2. Người dùng nhập thông tin:
   - Tên bộ từ vựng: "Business English"
   - Mô tả: "Từ vựng tiếng Anh chuyên ngành kinh doanh"
3. Người dùng nhấn nút "Tạo"

### Expected Results

- Sau bước 1: Popup hiển thị với form gồm đúng 2 trường:
  - Tên bộ từ vựng (bắt buộc, giới hạn 100 ký tự)
  - Mô tả (tùy chọn, giới hạn 500 ký tự)
- Sau bước 3:
  - Hệ thống tạo bộ từ "Business English" thành công
  - Hệ thống tạo màu nền ngẫu nhiên cho bộ từ
  - Popup đóng lại
  - Bộ từ mới "Business English" xuất hiện trong danh sách bộ từ vựng
  - Bộ từ hiển thị đầy đủ: Tên "Business English", Mô tả, Số lượng từ = 0, Số từ đã thuộc = 0, Phần trăm tiến độ = 0%, Màu nền ngẫu nhiên
```

---

## Ví dụ 2: Xem danh sách và kiểm tra hiển thị

Test Case E2E - Verify hiển thị đúng dữ liệu và thứ tự sắp xếp

```markdown
**Test Case ID**: TC_E2E_09

**Story ID**: 2.1

**Title**: Truy cập và xem danh sách tất cả bộ từ vựng của người dùng

### Preconditions

- Người dùng đã đăng nhập vào hệ thống
- Người dùng đã có đúng 3 bộ từ vựng:
  - "Business English" (10 từ, 5 từ đã thuộc, hoạt động gần nhất)
  - "IELTS Vocabulary" (20 từ, 8 từ đã thuộc, hoạt động cách đây 1 ngày)
  - "Daily Conversation" (15 từ, 12 từ đã thuộc, hoạt động cách đây 2 ngày)

### Steps

1. Người dùng truy cập màn hình danh sách bộ từ vựng từ menu chính

### Expected Results

- Sau bước 1:
  - Hệ thống hiển thị đúng 3 bộ từ vựng (không thừa, không thiếu)
  - Thứ tự hiển thị theo last activity: "Business English" → "IELTS Vocabulary" → "Daily Conversation"
  - Mỗi bộ từ hiển thị đầy đủ thông tin:
    - Tên bộ từ
    - Mô tả (nếu có)
    - Số lượng từ
    - Số từ đã thuộc
    - Phần trăm tiến độ (số từ đã thuộc / tổng số từ)
    - Màu nền ngẫu nhiên
```

---

## Ví dụ 3: Navigation giữa các màn hình

Test Case E2E - Verify điều hướng đúng và dữ liệu không bị mất khi navigate

```markdown
**Test Case ID**: TC_E2E_11

**Story ID**: 2.4

**Title**: Truy cập xem chi tiết bộ từ vựng rồi quay lại danh sách

### Preconditions

- Người dùng đã đăng nhập vào hệ thống
- Người dùng đang ở màn hình danh sách bộ từ vựng
- Bộ từ "Business English" đã tồn tại với:
  - Mô tả: "Từ vựng tiếng Anh chuyên ngành kinh doanh"
  - Số từ: 10, Số từ đã thuộc: 5, Phần trăm tiến độ: 50%

### Steps

1. Người dùng nhấn vào bộ từ "Business English" trong danh sách
2. Người dùng nhấn nút "Quay lại"

### Expected Results

- Sau bước 1:
  - Hệ thống chuyển đến màn hình chi tiết bộ từ "Business English"
  - Header hiển thị đúng: Tên = "Business English", Mô tả, Số từ = 10, Đã thuộc = 5, Tiến độ = 50%
  - Hiển thị đủ 3 nút hành động: "Flashcard", "Quiz", "Thêm từ"
  - Thanh tìm kiếm từ vựng hiển thị
  - Nút "Quay lại" hiển thị
- Sau bước 2:
  - Hệ thống chuyển về màn hình danh sách bộ từ vựng
  - Danh sách hiển thị đầy đủ tất cả bộ từ của người dùng
  - Dữ liệu danh sách không thay đổi (không bị reset hay mất dữ liệu)
```

---

## Ví dụ 4: Chỉnh sửa thông tin thành công

Test Case E2E - Verify luồng edit và kết quả cập nhật đúng trên UI

```markdown
**Test Case ID**: TC_E2E_13

**Story ID**: 2.5

**Title**: Chỉnh sửa tên và mô tả bộ từ vựng với thông tin hợp lệ

### Preconditions

- Người dùng đã đăng nhập vào hệ thống
- Người dùng đang ở màn hình danh sách bộ từ vựng
- Bộ từ "Business English" đã tồn tại với mô tả "Từ vựng tiếng Anh chuyên ngành kinh doanh"
- Tên "Advanced Business English" chưa tồn tại trong tài khoản

### Steps

1. Người dùng nhấn vào icon menu (3 chấm) của bộ từ "Business English"
2. Người dùng chọn "Sửa"
3. Người dùng cập nhật thông tin:
   - Tên: "Advanced Business English"
   - Mô tả: "Từ vựng nâng cao cho giao tiếp kinh doanh quốc tế"
4. Người dùng nhấn nút "Lưu"

### Expected Results

- Sau bước 1: Menu hiển thị đúng 2 tùy chọn: "Sửa" và "Xóa"
- Sau bước 2: Popup chỉnh sửa hiển thị với thông tin hiện tại được điền sẵn:
  - Tên: "Business English"
  - Mô tả: "Từ vựng tiếng Anh chuyên ngành kinh doanh"
- Sau bước 4:
  - Hệ thống cập nhật thông tin thành công
  - Popup đóng lại
  - Bộ từ trong danh sách hiển thị thông tin mới:
    - Tên: "Advanced Business English"
    - Mô tả: "Từ vựng nâng cao cho giao tiếp kinh doanh quốc tế"
  - Các thông tin khác (số từ, tiến độ, màu nền) KHÔNG thay đổi
```

---

## Ví dụ 5: Cancel — Không lưu thay đổi

Test Case E2E - Verify hành động Cancel không gây side effect

```markdown
**Test Case ID**: TC_E2E_15

**Story ID**: 2.6

**Title**: Hủy thao tác xóa bộ từ vựng và giữ nguyên dữ liệu

### Preconditions

- Người dùng đã đăng nhập vào hệ thống
- Người dùng đang ở màn hình danh sách bộ từ vựng
- Bộ từ "Business English" đã tồn tại
- Popup xác nhận xóa đang hiển thị

### Steps

1. Người dùng nhấn nút "Hủy" trong popup xác nhận xóa

### Expected Results

- Sau bước 1:
  - Popup đóng lại
  - Không có dữ liệu nào bị xóa
  - Bộ từ "Business English" vẫn tồn tại trong danh sách
  - Toàn bộ từ vựng và tiến độ học được giữ nguyên
```

---

## Ví dụ 6: Luồng End-to-End hoàn chỉnh

Test Case E2E - Verify tính liên kết giữa các chức năng trong một user journey hoàn chỉnh

```markdown
**Test Case ID**: TC_E2E_18

**Story ID**: 2.1, 2.3, 2.4, 2.5

**Title**: Luồng hoàn chỉnh: Tạo bộ từ → Xem chi tiết → Quay lại → Sửa thông tin → Verify cập nhật

### Preconditions

- Người dùng đã đăng nhập vào hệ thống
- Người dùng đang ở màn hình danh sách bộ từ vựng
- Tên "Travel English" chưa tồn tại trong tài khoản

### Steps

1. Người dùng nhấn nút "Tạo mới", nhập Tên = "Travel English" và Mô tả = "Từ vựng cho du lịch", nhấn "Tạo"
2. Người dùng nhấn vào bộ từ "Travel English" vừa tạo
3. Người dùng nhấn nút "Quay lại"
4. Người dùng nhấn icon menu (3 chấm) của bộ từ "Travel English", chọn "Sửa"
5. Người dùng cập nhật Mô tả = "Từ vựng thiết yếu cho chuyến du lịch nước ngoài", nhấn "Lưu"

### Expected Results

- Sau bước 1:
  - Bộ từ "Travel English" xuất hiện trong danh sách với Số từ = 0, Tiến độ = 0%
- Sau bước 2:
  - Màn hình chi tiết "Travel English" hiển thị đầy đủ: Header info, 3 nút hành động, thanh tìm kiếm, danh sách từ (rỗng)
- Sau bước 3:
  - Màn hình chuyển về danh sách, bộ từ "Travel English" vẫn tồn tại, dữ liệu không thay đổi
- Sau bước 5:
  - Popup đóng lại
  - Bộ từ "Travel English" hiển thị Mô tả mới: "Từ vựng thiết yếu cho chuyến du lịch nước ngoài"
  - Tên, Số từ, Tiến độ, Màu nền KHÔNG thay đổi
  - Toàn bộ luồng Tạo → Xem → Quay lại → Sửa hoạt động liên tục, không lỗi
```
