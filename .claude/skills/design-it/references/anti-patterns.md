# Anti-Patterns — Lỗi Thực Tế Từ Review

> File này tổng hợp các lỗi thực tế đã bị QC/BA reject trong quá trình review TC.
> **Bắt buộc đọc trước Phase 3** — mỗi pattern là lỗi đã xảy ra trong project, không phải lý thuyết.

---

## AP-01: Expected reference data không có trong Preconditions

**Lỗi**: TC expected nhắc đến dữ liệu (ngày, tên, giá trị) không được setup trong Preconditions.

**Ví dụ thực tế** (US-10.1, TC_IT_02):

```text
❌ Preconditions: HR Admin đang ở màn hình SCR_CFG_001
   Expected: Ngày 22/04/2026 xuất hiện trong danh sách
   → Ngày này không có trong preconditions → Expected sai
```

**Fix**: Mọi data trong Expected phải xuất phát từ Preconditions hoặc Steps. Cross-check bắt buộc trước khi finalize TC.

---

## AP-02: Dùng "hoặc X hoặc Y" trong Expected

**Lỗi**: Expected viết kiểu ambiguous "hoặc để trống hoặc hiển thị `-`".

**Ví dụ thực tế** (US-10.1, dòng 226):

```text
❌ Expected: Cột Note hiển thị trống hoặc hiển thị dấu "-"
✅ Expected: Cột Note hiển thị dấu "-"
```

**Fix**: Xem `docs/common/ui-conventions.md` — convention đã định nghĩa rõ. Áp dụng 1 cách duy nhất, không có "hoặc".

---

## AP-03: Nhầm "nút ẩn" với "nút disabled"

**Lỗi**: TC viết nút ở trạng thái "disabled" nhưng UI rule thực tế là nút **không hiển thị** (ẩn hoàn toàn).

**Ví dụ thực tế** (US-10.1, dòng 330 + 348):

```text
❌ Expected: Nút "Xóa" hiển thị ở trạng thái disabled
✅ Expected: Nút "Xóa" không hiển thị trên màn danh sách
```

**Fix**: Đọc kỹ UI Rules trong US Spec — phân biệt "ẩn" vs "disabled". Nếu spec không nói rõ → `[TBD — cần confirm UI rule]`.

---

## AP-04: Expected header/title sai format

**Lỗi**: TC viết header hiển thị sai so với tên thực tế của entity.

**Ví dụ thực tế** (US-10.1, dòng 248):

```text
❌ Expected: Header hiển thị "Team: Backend"
✅ Expected: Header hiển thị "Team Backend"
```

**Fix**: Tên entity trong header = tên entity đúng như user đã nhập, không thêm prefix/suffix.

---

## AP-05: Thêm verification steps không thuộc mục đích TC

**Lỗi**: TC thêm các bước verify "extra" không liên quan đến behavior đang test, làm TC trở nên over-specified và khó maintain.

**Ví dụ thực tế** (US-10.1, dòng 282–284):

```text
❌ TC kiểm tra "xóa anchor day" nhưng lại thêm:
   - Verify số lượng record trong DB
   - Verify API response
   - Verify log file
```

**Fix**: Một TC chỉ verify đúng 1 behavior. Không thêm verification "để chắc chắn hơn" nếu nó không thuộc scope của TC đó.

---

## AP-06: Expected suy diễn từ spec không rõ ràng

**Lỗi**: Spec không define rõ expected behavior, nhưng AI tự suy diễn thay vì đánh dấu TBD.

**Ví dụ thực tế** (US-10.1, dòng 307, 528, 578):

```text
❌ Spec không nói rõ redirect về đâu khi unauthorized
   Expected (AI tự đoán): "User được redirect về trang dashboard"
   → Sai vì có thể là trang 403 hoặc trang chủ
```

**Fix**: Nếu expected behavior không tìm thấy rõ ràng trong spec → ghi `[TBD — cần confirm với QC/BA: behavior khi X là gì?]`. KHÔNG tự suy diễn.

---

## AP-07: Test case kiểm tra "tổ hợp cấu hình" không liên quan

**Lỗi**: Sinh TC cho tổ hợp điều kiện mà spec không yêu cầu kiểm tra sự kết hợp (các cấu hình là độc lập, không kế thừa nhau).

**Ví dụ thực tế** (US-10.1, dòng 679):

```text
❌ TC: "Cấu hình A + B + C cùng lúc → behavior tổng hợp"
   Nhưng spec nói rõ: 3 cấu hình là độc lập, không liên quan tới nhau
```

**Fix**: Đọc kỹ Business Rules — nếu spec nói các cấu hình là "riêng biệt, độc lập" → KHÔNG gen TC kết hợp. Gen TC riêng cho từng cấu hình.

---

## AP-08: Expected Cancel quá chi tiết

**Lỗi**: Expected của Cancel flow liệt kê từng field trở về giá trị gì, thay vì chỉ cần verify form đóng lại và reset.

**Ví dụ thực tế** (US-10.1, dòng 759):

```text
❌ Expected:
   - Field "Ngày" trở về trống
   - Field "Note" trở về trống
   - Nút "Thêm" trở về trạng thái enabled
   - ...

✅ Expected: Form/popup "Thêm Anchor Day" đóng lại và reset về trạng thái ban đầu
```

**Fix**: Cancel flow chỉ cần verify: (1) form đóng, (2) reset về trạng thái ban đầu. Không liệt kê từng field.

---

## AP-09: TC role không đủ — thiếu "all roles"

**Lỗi**: US có nhiều roles nhưng TC chỉ gen cho 1-2 roles chính, bỏ sót roles còn lại.

**Ví dụ thực tế** (US-10.1, dòng 627):

```text
❌ Chỉ có TC cho HR Admin
   Thiếu TC cho: Manager, Employee (roles cần verify không thấy tính năng)
```

**Fix**: Đọc phần Actors trong US Spec. List tất cả roles. Gen TC cho từng role (cả có quyền lẫn không có quyền).

---

## AP-10: URL trong TC không có link cụ thể

**Lỗi**: TC có bước "gõ URL trực tiếp" nhưng không ghi URL cụ thể, khiến QC không thể execute.

**Ví dụ thực tế** (US-10.1, dòng 596):

```text
❌ Steps: "Gõ trực tiếp URL của màn hình cấu hình"
✅ Steps: "Gõ trực tiếp URL `/admin/config/anchor-days` vào browser"
```

**Fix**: Tham khảo `docs/spec/screen/` để lấy path cụ thể. Nếu không tìm thấy → `[TBD — cần xác nhận URL path]`.

---

## AP-11: Preconditions dùng ngôn ngữ DB / implementation thay vì UI/business

**Lỗi**: Preconditions ghi điều kiện bằng tên cột DB, tên bảng, hoặc technical detail mà QC không thể setup từ UI.

**Ví dụ thực tế** (US-9.5):

```text
❌ "deleted_at IS NULL"                  → ✅ "đang active"
❌ "deleted_at IS NOT NULL"              → ✅ "đang inactive"
❌ "dang active trong m_positions"       → ✅ "position đang hoạt động trong hệ thống"
❌ "contract_start_date hien tai = ..." → ✅ "Ngày bắt đầu hợp đồng hiện tại là..."
```

**Fix**: Preconditions phải mô tả bằng ngôn ngữ UI/business — những gì QC có thể nhìn thấy và setup trên màn hình. ID nội bộ có thể để trong ngoặc để định danh test data nhưng không phải điều kiện chính.

---

## AP-12: TC trùng lặp / bao phủ lẫn nhau

**Lỗi**: Sinh 2 TC có cùng precondition + cùng steps + cùng expected, hoặc TC sau bao phủ hoàn toàn TC trước.

**Ví dụ thực tế** (US-9.5):

```text
TC_IT_14 (xem nhan vien inactive → read-only form)
TC_IT_34 (chinh sua nhan vien inactive → form khong cho edit)
→ Cả 2 đều test cùng behavior: inactive employee → read-only form
→ TC_IT_34 không thêm gì mới so với TC_IT_14

TC_IT_12 (button disabled khi chua co thay doi)
TC_IT_15 (button state tracking)
→ TC_IT_15 bao gồm TC_IT_12 như một sub-step
```

**Fix**: Trước khi viết TC mới, scan danh sách TC hiện có trong file — nếu precondition + behavior đã được cover bởi TC khác → KHÔNG gen TC mới. Nếu chỉ muốn verify thêm 1 điểm nhỏ → thêm vào Expected của TC hiện có thay vì tạo TC mới.

---

## AP-13: TC name không mô tả đúng behavior được test

**Lỗi**: TC name lấy tên business rule hoặc error code, nhưng nội dung test lại là UI constraint (dropdown chỉ hiện option hợp lệ) — không phải rejection flow.

**Ví dụ thực tế** (US-9.5, TC_IT_10 + TC_IT_11):

```text
❌ TC_IT_10: "Tu choi — role khong hop le (BIZ_002_006)"
   Nhưng nội dung: "Dropdown Role chỉ hiện 6 giá trị hợp lệ, không thể nhập tự do"
   → Đây là UI constraint test, không phải rejection test
   ✅ Nên đặt tên: "Dropdown Role chỉ hiển thị các role hợp lệ"

❌ TC_IT_11: "Tu choi — quota ngoai khoang 1-5 (BIZ_002_004)"
   Nhưng nội dung: "Dropdown Quota chỉ hiện giá trị 1-5"
   ✅ Nên đặt tên: "Dropdown Hybrid Day Quota chỉ hiển thị giá trị 1-5"
```

**Fix**: TC name phải mô tả behavior/action người dùng thực hiện, không phải tên business rule. Format: `[Đối tượng] [hành động/trạng thái] [kết quả]`. Đặt tên xong → đọc lại steps xem có khớp không.

---

## AP-14: "hoặc" trong Expected — không chỉ display values

**Lỗi**: AP-02 chỉ cover "hoặc" cho display values. Nhưng "hoặc" xuất hiện ở MỌI loại Expected: button state, validation behavior, navigation behavior.

**Ví dụ thực tế** (US-9.5):

```text
❌ IT-28: "Nut 'Luu thay doi' o trang thai disabled (hoac enabled nhung submit se bi chan)"
❌ IT-30: "He thong hien thi loi... Hoac: truong tu dong gioi han..."
❌ IT-32: "Date picker KHONG cho chon ngay tuong lai... Hoac: sau khi chon, inline error"
❌ IT-27: "co the hien thi canh bao... hoac navigate truc tiep"
```

**Rule tổng quát**: Bất kỳ Expected nào chứa từ "hoặc" / "Hoặc:" / "hoac" đều là lỗi — trừ khi spec định nghĩa rõ "một trong hai behavior đều hợp lệ". Nếu không biết behavior nào đúng → `[TBD — cần confirm: ...]`.

**Fix**: Scan toàn bộ Expected Results trước khi finalize — tìm từ "hoặc"/"Hoặc"/"hoac" → replace bằng behavior cụ thể hoặc `[TBD]`.

---

## AP-15: Thiếu list verification sau edit/deactivate/reactivate thành công

**Lỗi**: TC dừng lại ở "Toast success + form updated" sau khi save, không verify danh sách sau khi redirect.

**Ví dụ thực tế** (US-9.5, TC_IT_01, TC_IT_02):

```text
❌ TC_IT_01: Save thành công → verify form hiện tên mới → DỪNG
   Thiếu: Sau khi redirect về SCR_ADMIN_001, danh sách có hiển thị tên mới không?

❌ TC_IT_04: Reactivate xong → Toast + redirect về list → DỪNG
   Thiếu: Danh sách (filter active) có hiển thị employee vừa reactivate không?
```

**Fix**: Với mọi TC có flow `save/action thành công → redirect về list`:

- Thêm expected: navigate về màn danh sách
- Thêm expected: item trong danh sách cập nhật đúng thông tin mới / trạng thái mới
- Nếu cần filter để thấy item → ghi rõ filter nào cần bật

---

## AP-16: Bỏ sót Business Rule — không map BR thành TC trước khi viết

**Lỗi**: AI bỏ qua một số Business Rule trong spec khi gen TC mà không ghi nhận vào Known Gaps. QC phát hiện ra khi review thấy thiếu case.

**Ví dụ thực tế** (US-3.1, BR-US3.1-2):

```text
❌ Spec định nghĩa rõ: "Không được đăng ký ngày thứ 7, Chủ nhật"
   Nhưng không có TC nào test việc chọn ngày cuối tuần → hiển thị lỗi
   → AI bỏ qua BR này hoàn toàn, không có trace trong Known Gaps
```

**Fix**: Phase 1 bắt buộc sinh **BR Mapping Table** — liệt kê TỪNG Business Rule trong spec với TC ID placeholder. Không được bắt đầu viết TC (Phase 3) khi còn BR chưa có TC ID hoặc chưa được ghi vào Known Gaps với lý do rõ ràng.

Format bắt buộc trong Phase 1 output:

```text
| BR ID | Mô tả ngắn | TC cần gen | Ghi chú |
|-------|-----------|-----------|---------|
| BR-001 | Không đăng ký ngày cuối tuần | TC_IT_05 | validate error |
| BR-002 | Quota = 0 → không cho đăng ký | TC_IT_06 | pre-condition error |
```

---

## AP-17: Thiếu TC cho trạng thái hệ thống hoàn toàn chặn tính năng

**Lỗi**: Khi cấu hình hệ thống khiến tính năng không thể thực hiện (quota=0, tất cả slot đầy, tất cả ngày là Anchor Day…), AI không gen TC để verify UI behavior trong trường hợp đó.

**Ví dụ thực tế** (US-3.1):

```text
❌ Trường hợp 1: users.hybrid_day_quota = 0
   → User không được đăng ký bất kỳ ngày nào
   → Không có TC nào verify UI hiển thị gì khi quota = 0 (form ẩn? error message? button disabled?)

❌ Trường hợp 2: Tất cả các ngày trong tuần đã bị Anchor Day weekday-mode chiếm hết
   → Không còn ngày nào available để chọn
   → Không có TC nào verify UI behavior (danh sách ngày trống? message thông báo?)
```

**Pattern tổng quát**: Đây là "system fully blocks feature" — khác với lỗi validation thông thường (user nhập sai) vì ở đây user chưa làm gì cũng không thể thực hiện tính năng.

**Fix**: Với mỗi tính năng có điều kiện pre-requisite (quota, available slots, cấu hình hệ thống), thêm TC verify:

1. Khi pre-requisite = 0 / empty / fully-occupied → UI hiển thị gì? (message? form ẩn? button disabled?)
2. Expected phải dựa trên spec — nếu spec không nói rõ → ghi `[TBD — cần confirm: UI hiển thị gì khi X = 0?]`

---

## AP-18: Thiếu TC cho race condition deadline boundary

**Lỗi**: Tính năng có deadline (thời hạn nộp, deadline đăng ký, cutoff time), nhưng không có TC nào test trường hợp user bắt đầu thao tác TRƯỚC deadline và submit SAU khi deadline đã qua.

**Ví dụ thực tế** (US-3.1):

```text
❌ Scenario: User mở form đăng ký lúc 23:59 ngày D (deadline = ngày D)
   → Điền form, nhấn Submit lúc 00:01 ngày D+1
   → Hệ thống cần từ chối và hiển thị lỗi
   → Không có TC nào test scenario này
```

**Pattern tổng quát**: Mọi tính năng có time-based constraint (deadline, cutoff, lock date) đều tiềm ẩn race condition này. Không phải "double submit" — mà là "thao tác hợp lệ tại thời điểm bắt đầu nhưng không còn hợp lệ lúc hoàn tất".

**Fix**: Với mọi US có time-based constraint, thêm TC:

- Preconditions: Deadline là ngày D, dữ liệu được khởi tạo trước deadline
- Steps: Mô phỏng việc submit SAU deadline (hoặc giả lập bằng cách set deadline trong quá khứ)
- Expected: Hệ thống từ chối, hiển thị lỗi deadline rõ ràng (dùng message từ error-catalog nếu có, hoặc `[TBD]`)

---

Cập nhật lần cuối: 2026-03-25 (từ review US-3.1)
