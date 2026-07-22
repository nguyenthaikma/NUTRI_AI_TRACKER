# TC Generation Checklist

> Áp dụng bắt buộc mỗi khi gen Integration Test (IT) cho bất kỳ US nào.

---

## 0. Chuẩn bị trước khi gen TC

- [ ] **Đọc `docs/common/error-catalog.md`** — lấy nội dung message lỗi chính xác cho từng mã lỗi (AUTH_XXX, BIZ_XXX, SYS_XXX…)
- [ ] Đọc US Spec của story cần gen — xác định các mã lỗi được tham chiếu
- [ ] Khi viết Expected: copy nguyên văn message từ error-catalog, không paraphrase

---

## 1. Happy Path

- [ ] Flow chính thành công (đầy đủ dữ liệu hợp lệ)
- [ ] Dữ liệu sau thao tác phản ánh đúng trên UI (cache invalidation)
- [ ] Điều hướng sau thao tác đúng màn hình (ghi rõ tên màn đích, VD: `SCR_ADMIN_001`)

## 2. Validation — Required Fields

- [ ] Bỏ trống từng field bắt buộc → hiển thị đúng message lỗi
- [ ] Nội dung message lỗi khớp **chính xác** với error-catalog (copy nguyên văn)

## 3. Validation — Format / Length

- [ ] Nhập sai format (email, phone, date…) → đúng message lỗi + mã lỗi
- [ ] Nhập đúng giới hạn ký tự tối đa (N ký tự) → cho phép
- [ ] Nhập vượt giới hạn (N+1 ký tự) → đúng message lỗi
- [ ] Input có leading/trailing whitespace → trim trước khi validate

## 4. Business Rules

- [ ] Mỗi Business Rule (BIZ_XXX) trong spec có ít nhất 1 TC tương ứng
- [ ] Nội dung Expected của TC dùng **nguyên văn message** từ spec, không paraphrase

## 5. Duplicate / Conflict

- [ ] Tạo trùng dữ liệu unique (email, mã nhân viên…) → đúng message lỗi
- [ ] Chỉnh sửa sang giá trị đã tồn tại → đúng message lỗi

## 6. State & Navigation

- [ ] Sau thao tác thành công → đúng màn đích (ghi rõ SCR ID)
- [ ] Nút Hủy / Quay lại → đúng màn đích (ghi rõ SCR ID)
- [ ] Sau đăng nhập → không Back lại được trang đăng nhập (history replacement)
- [ ] Khi session còn hiệu lực → truy cập trang đăng nhập bị redirect về dashboard

## 7. Loading / Async State

- [ ] Nút submit bị disable + hiển thị spinner khi đang xử lý
- [ ] Lỗi async (network, timeout) → hiển thị đúng error message, không màn hình trắng
- [ ] Sau lỗi async, user thử lại → error state cũ được reset trước khi gọi API mới

## 8. UI / Responsive

- [ ] Zoom in/out (80%–150%) → layout không vỡ, text không mất
- [ ] Responsive trên các breakpoint chính (nếu US có yêu cầu)
- [ ] UI đồng nhất giữa các row/item (avatar, icon, font…)

## 9. Data Freshness (Cache Invalidation)

- [ ] Tạo mới → mở lại màn List → dữ liệu mới hiển thị ngay (không cần reload)
- [ ] Chỉnh sửa → mở lại màn List → dữ liệu đã cập nhật hiển thị ngay
- [ ] Xóa → màn List phản ánh ngay

## 10. Pagination (nếu màn có phân trang)

- [ ] Điều hướng trang: First / Prev / Next / Last
- [ ] Xóa item cuối cùng trên trang → hệ thống không crash, điều hướng hợp lý
- [ ] Tạo/xóa item trong khi đang ở trang > 1 → pagination count cập nhật đúng
- [ ] Filter/Search + phân trang kết hợp → kết quả đúng

## 11. Permission / Role (nếu US có phân quyền)

- [ ] Đọc US Spec → xác định danh sách **tất cả roles** liên quan đến tính năng
- [ ] Với **mỗi role có quyền**: gen TC xác nhận thao tác thành công bình thường
- [ ] Với **mỗi role không có quyền**: gen TC xác nhận không thấy tính năng hoặc nhận lỗi 403
- [ ] Không bỏ sót role nào được liệt kê trong Actors / Access Control của US Spec

---

## Lưu ý khi viết Expected

- Luôn ghi **nguyên văn** nội dung message lỗi/thông báo từ spec
- Ghi rõ **SCR ID** cho mọi điều hướng (không viết chung "màn hình trước")
- Không dùng "hiển thị lỗi phù hợp" — phải ghi rõ lỗi cụ thể là gì
