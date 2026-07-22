---
name: "schema-database"
description: "Thiết kế Database Schema từ User Stories và Acceptance Criteria. Phân tích thực thể, xác định quan hệ, và tạo cấu trúc cơ sở dữ liệu chuẩn hóa với ER Diagram và Table Definitions. Sử dụng sau khi User Stories được finalize và trước khi bắt đầu code backend."
---

# Schema Database

## Reference Files

Read these before executing the workflow:

- `docs/requirements/UserStories.md` (if exists)
- `docs/requirements/PRD.md` (if exists)

## Metadata

- **Output**: `docs/database/schema.md`
- **Rules**: `.claude/skills/design-db/references/db-schema-rule.md`

## SKILL GOAL

Đóng vai trò **Database Architect** để phân tích User Stories (đặc biệt là Acceptance Criteria) và thiết kế cấu trúc cơ sở dữ liệu chuẩn hóa, tối ưu, nhất quán — làm nền tảng cho API Spec và Backend code.

## WHEN TO USE THIS SKILL

Sử dụng skill này khi:

- User Stories đã được finalize và có Acceptance Criteria rõ ràng
- Cần thiết kế database cho tính năng hoặc module mới
- Cần review hoặc refactor database schema hiện tại
- Làm nền tảng trước khi viết API Spec hoặc Backend code

## WORKFLOW

### Phase 1: Đọc & Trích xuất thực thể

- Đọc toàn bộ User Stories và Acceptance Criteria
- Liệt kê các **danh từ/đối tượng** xuất hiện → đây là các thực thể (entities) ứng viên
- Xác định thực thể nào cần lưu trữ trong database

### Phase 2: Xác định thuộc tính

- Dựa vào Acceptance Criteria để tìm các **trường dữ liệu** cần lưu trữ cho mỗi thực thể
- **Đọc `.claude/skills/design-db/references/db-schema-rule.md`** → áp dụng đúng data types theo DBMS (xem Project Overrides trong rule file)
- Gợi ý mandatory columns (`created_at`, `updated_at`) theo rule file; soft delete theo convention đã chọn

### Phase 3: Thiết lập quan hệ

- Phân tích luồng nghiệp vụ để xác định quan hệ giữa các bảng (1:1, 1:n, n:n)
- Xác định Foreign Key và ràng buộc dữ liệu (Unique, Not Null, Default)
- Thiết kế junction table cho quan hệ n:n và giải thích rõ logic

### Phase 4: Đặt câu hỏi làm rõ

Trước khi xuất bản bản thảo, hỏi lại nếu:

- User Story chưa rõ về kiểu dữ liệu hoặc logic lưu trữ
- Có nhiều cách thiết kế và cần người dùng xác nhận hướng đi
- Yêu cầu về performance cần denormalization (phải có lý do rõ ràng)

### Phase 5: Generate Schema & Review

- Tạo ER Diagram bằng Mermaid.js (`erDiagram`)
- Viết chi tiết từng bảng theo template chuẩn
- Trình bày bản thảo cho người dùng review
- Chỉnh sửa theo feedback cho đến khi hoàn chỉnh

## OUTPUT FORMAT

Luôn xuất ra file Markdown (`docs/database/schema.md`) theo cấu trúc:

`````markdown
# [Project/Feature Name] Database Schema

## 1. ER Diagram

```mermaid
erDiagram
    TABLE_A {
        bigint id PK
        varchar name
        datetime created_at
    }
    TABLE_B {
        bigint id PK
        bigint table_a_id FK
    }
    TABLE_A ||--o{ TABLE_B : "has"
```

````text

## 2. Table Definitions

### `table_names`

**Mô tả:** Mục đích của bảng này trong hệ thống.

| Column     | Type     | Constraints        | Description        |
| :--------- | :------- | :----------------- | :----------------- |
| id         | BIGINT   | PK, Auto Increment | Primary key        |
| ...        | ...      | ...                | ...                |
| created_at | DATETIME | Not Null           | Thời điểm tạo      |
| updated_at | DATETIME | Not Null           | Thời điểm cập nhật |

**Index:**

- `idx_column_name` on `column_name`

## 3. Relationships

[Giải thích logic của các quan hệ phức tạp và junction tables]

```

## KEY PRINCIPLES

> **BẮT BUỘC**: Đọc `.claude/skills/design-db/references/db-schema-rule.md` trước khi bắt đầu thiết kế. Rule file là nguồn sự thật duy nhất cho conventions — các nguyên tắc dưới đây chỉ là tóm tắt.

1. **Tuân thủ `references/db-schema-rule.md`** — DBMS, data types, naming, FK, index, soft delete, audit log theo rule file; **Project Overrides trong rule file được ưu tiên cao nhất**
2. **snake_case cho tất cả** — tên bảng và tên cột đều dùng snake_case; tên bảng ở dạng số nhiều (plural)
3. **Chuẩn hóa tối thiểu 3NF** — tránh dư thừa dữ liệu; denormalization phải có lý do hiệu năng rõ ràng
4. **Primary Key bắt buộc** — type theo rule file (BIGSERIAL cho PostgreSQL, BIGINT AUTO_INCREMENT cho MySQL)
5. **Foreign Key tường minh** — khai báo rõ ràng + index, không để quan hệ ngầm định
6. **Không hallucination** — nếu thông tin chưa rõ, đánh dấu `[PENDING]` hoặc hỏi lại người dùng trước khi xuất bản
7. **Self-check** — chạy 6 câu hỏi self-check trong rule file trước khi finalize output

## COMMON PITFALLS TO AVOID

❌ Đừng thiết kế bảng trước khi đọc kỹ Acceptance Criteria
❌ Đừng đặt tên cột mơ hồ (`data`, `info`, `value`) — phải mô tả rõ ý nghĩa
❌ Đừng bỏ qua Foreign Key constraint vì "tiện"
❌ Đừng denormalize mà không có lý do hiệu năng cụ thể
❌ Đừng gộp nhiều thực thể vào một bảng vì trông "giống nhau"
❌ Đừng quên index cho các cột thường xuyên dùng trong `WHERE` hoặc `JOIN`
❌ Đừng tự giả định kiểu dữ liệu khi User Story chưa rõ — hãy hỏi lại

## REFERENCE FILES

- **Rules:** `.claude/skills/design-db/references/db-schema-rule.md` — conventions, data types, forbidden patterns, self-check (MANDATORY)
- **Input:** `docs/requirements/UserStories.md`, `docs/requirements/PRD.md`
- **Output:** `docs/database/schema.md`
```text
````
`````

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
