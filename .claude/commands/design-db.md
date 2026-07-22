---
name: design-db
description: "Thiết kế Database Schema từ User Stories và PRD. Phân tích thực thể, xác định quan hệ, tạo ER Diagram và Table Definitions chuẩn hóa. Dùng sau khi User Stories được finalize và trước khi bắt đầu code backend."
argument-hint: "[feature hoặc module-scope]"
---

# Design Db

Thiết kế Database Schema cho `$ARGUMENTS`.

**Nếu không có argument**: Thiết kế schema cho toàn bộ hệ thống — đọc PRD và User Stories để xác định phạm vi.

---

## Step 0 – Load Agent Persona

Đọc và áp dụng persona từ `.claude/agents/system-architect.md`. Từ bước này trở đi, hành xử như Solutions Architect với chuyên môn Database Architect được mô tả trong file đó.

---

## Step 1 – Đọc tài liệu đầu vào

| Tài liệu     | Đường dẫn                          | Ghi chú                                         |
| ------------ | ---------------------------------- | ----------------------------------------------- |
| User Stories | `docs/requirements/UserStories.md` | **Ưu tiên cao nhất** — nguồn entities chính     |
| PRD          | `docs/requirements/PRD.md`         | Đọc để lấy NFR về database (scale, performance) |
| SAD          | `docs/architecture/SAD.md`         | Đọc nếu tồn tại — để tuân thủ DBMS đã xác nhận  |

### Xử lý file thiếu

- Nếu `UserStories.md` không tồn tại: Hỏi "User Stories chưa có tại docs/requirements/UserStories.md. Bạn muốn (1) cung cấp thông tin entities trực tiếp, hoặc (2) dừng lại và tạo User Stories trước?" Chờ trả lời trước khi tiếp tục.
- Nếu `PRD.md` không tồn tại: Tiếp tục với User Stories. Ghi nhận thiếu PRD trong output.
- Nếu `SAD.md` không tồn tại: Dùng MySQL mặc định. Ghi chú `[INFO]` cần đồng bộ lại sau khi SAD được tạo.

---

## Step 2 – Đồng bộ tech stack từ SAD

Nếu `docs/architecture/SAD.md` tồn tại:

- Đọc phần **Technology Stack** trong SAD
- Xác định DBMS đã được confirmed trong ADR (MySQL, PostgreSQL, MongoDB, v.v.)
- Tuân thủ DBMS đó — không tự ý thay đổi

---

## Step 3 – Thực thi Skill

Đọc và thực hiện đầy đủ theo `.claude/skills/design-db/SKILL.md` (5 phases).

**Output**: Lưu vào `docs/database/schema.md`. Tạo thư mục nếu chưa tồn tại.

---

## Step 4 – Tự kiểm tra

- [ ] Mọi entity từ User Stories có bảng tương ứng
- [ ] ER Diagram đầy đủ bằng Mermaid.js (`erDiagram`)
- [ ] Tất cả bảng có Primary Key (`id BIGINT AUTO_INCREMENT`)
- [ ] Foreign Key được khai báo tường minh (không để quan hệ ngầm định)
- [ ] Quan hệ n:n có junction table với giải thích logic
- [ ] Mọi cột có type, constraints, và description rõ ràng
- [ ] Audit fields (`created_at`, `updated_at`) ở bảng cần quản lý lịch sử
- [ ] Index đề xuất cho cột thường dùng trong `WHERE` hoặc `JOIN`
- [ ] Tên bảng: snake_case, số nhiều (plural)
- [ ] Không có `[PENDING]` nào chưa được resolve (nếu còn, liệt kê rõ)

---

## Step 5 – Trình bày kết quả

Tóm tắt: file schema đã lưu, số bảng được thiết kế, danh sách bảng và quan hệ chính, DBMS đang dùng, các `[PENDING]` còn lại.

State: **"Schema đã sẵn sàng. Bạn có muốn điều chỉnh gì trước khi finalize không?"**

---

## Ghi chú

- **Ngôn ngữ output**: Tiếng Việt
- **DBMS mặc định**: MySQL (trừ khi SAD hoặc PRD chỉ định khác)
- **Chuẩn hóa**: Tối thiểu 3NF; denormalization phải có lý do performance rõ ràng
- **Không hallucination**: Đánh dấu `[PENDING]` nếu thông tin chưa rõ, không tự giả định
- **snake_case cho tất cả**: Tên bảng và tên cột đều dùng snake_case
