---
name: self-review-spec
description: Self-review US spec and all related API specs after completing an API task to detect inconsistencies. Use when finishing an API spec task or when user says "self-review", "review spec", "kiểm tra đồng bộ spec".
---

# Self-Review Spec

## Mục đích

Sau khi hoàn thành một API spec task, thực hiện rà soát chéo giữa US spec và toàn bộ API spec liên quan để phát hiện các điểm bất đồng bộ trước khi chuyển sang bước implementation.

---

## Phase 1 — Thu thập tài liệu cần review

**1a. Xác định US ID** từ context hoặc yêu cầu user cung cấp nếu chưa có.

**1b. Đọc US spec** tại `docs/spec/US-spec/US-X.Y_spec.md`, tìm section **§8.1 API Endpoint** — đây là danh sách chính thức các API thuộc US này.

**1c. Đọc từng API spec** được liệt kê trong §8.1:

- Nếu có link markdown → đọc file đó trực tiếp
- Nếu chưa có link (chưa tạo spec) → bỏ qua, ghi chú là chưa có spec

**1d. Đọc thêm nếu cần:**

| Tài liệu      | Path                           | Khi nào                                                                 |
| :------------ | :----------------------------- | :---------------------------------------------------------------------- |
| DB Schema     | `docs/database/schema.md`      | Khi kiểm tra field/column mapping                                       |
| Common Specs  | `docs/spec/common/*.md`        | Khi kiểm tra contract chung (pagination, month-picker, search-input...) |
| Error Catalog | `docs/common/error-catalog.md` | Khi kiểm tra error code                                                 |

---

## Phase 2 — Checklist rà soát

Chạy từng hạng mục, ghi nhận mọi **điểm bất đồng bộ** tìm được.

### 2.1 Field Names & Types

- [ ] Tên field trong response/request có khớp với §8 Item Detail Mapping (cột `API Field`) trong US spec không?
- [ ] Kiểu dữ liệu có nhất quán giữa các API specs cùng US không?
- [ ] Nullable/required có đồng nhất giữa API spec và DB schema không?

### 2.2 Enum Values & Derived Fields

- [ ] Giá trị enum (`changeType`, `displayStatus`, `step1Status`...) có nhất quán giữa tất cả API specs không?
- [ ] Derived fields (vd: `displayStatus`, `canAction`) có cùng logic tính toán ở mọi file liên quan không?

### 2.3 Scope & Authorization

- [ ] `allowedRoles` có nhất quán với business rules §2 và preconditions §4 trong US spec không?
- [ ] Scope enforcement (PM/TM/HR Admin) có được mô tả nhất quán giữa các API specs không?

### 2.4 Business Rules

- [ ] Mỗi rule trong §2.6 của từng API spec có traceable về US spec §2 không?
- [ ] Không có rule nào trong API spec mâu thuẫn với US spec §2?
- [ ] Các nhãn `BR-USX.Y-NN` trong API spec có tồn tại trong US spec không?

### 2.5 Error Codes

- [ ] Error code có khớp với `docs/common/error-catalog.md`?
- [ ] Không có API spec nào dùng cùng error code nhưng mô tả khác nhau?
- [ ] Input validation (format sai) → `VAL_*` 400; not-found/scope → `BIZ_*` 404; business conflict → `BIZ_*` 409?

### 2.6 Common Spec Contracts

- [ ] `month` param: có kiểm tra cả format lẫn 13-month window theo `month-picker.md`?
- [ ] Pagination fields (`page`, `pageSize`, `meta.pagination`) khớp với `pagination.md`?
- [ ] `search` param theo `search-input.md` (max length, partial match, case-insensitive)?

### 2.7 DB Mapping Consistency

- [ ] Tên cột trong §2.7 DB Mapping có khớp với `schema.md`?
- [ ] Không có cột nào trong API spec mà DB không có hoặc ngược lại?

### 2.8 Cross-API Consistency

- [ ] Cùng một object (vd: `employee`) có cùng cấu trúc field giữa list API và detail API không?
- [ ] Derived fields dùng chung (vd: `canAction`) có cùng logic giữa các API không?
- [ ] Contract của API được gọi chéo (vd: detail API dùng trong drawer của queue) có tương thích không?

---

## Phase 3 — Output

### 3a. Không có vấn đề

```text
✅ Self-review hoàn tất — không phát hiện điểm bất đồng bộ.
Scope: US-X.Y | Files reviewed: [list tên file]
```

### 3b. Có vấn đề

Liệt kê theo format:

```text
❌ [TÊN FILE] §[SECTION] — [MÔ TẢ VẤN ĐỀ]
   → Kỳ vọng: [giá trị/logic đúng theo US spec hoặc common spec]
   → Hiện tại: [giá trị/logic đang có trong file]
```

Sau khi liệt kê xong, hỏi user: **"Fix tất cả luôn hay review từng điểm?"**

- Fix tất cả: sửa lần lượt từng file, báo cáo sau mỗi file
- Review từng điểm: trình bày từng issue, chờ confirm trước khi sửa

---

## Lưu ý

- Không tự suy diễn rule không có trong tài liệu — nếu không rõ, đánh dấu `[UNCLEAR]` và hỏi user
- Không sửa file khi chưa được user xác nhận scope fix
- Mọi file `.md` sửa phải pass markdownlint theo `.claude/rules/markdownlint-output.md`
