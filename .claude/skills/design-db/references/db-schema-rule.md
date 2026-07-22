# Database Schema Rules

Rules áp dụng khi thiết kế Database Schema. Dùng kết hợp với skill `design-db`.

---

## Project Overrides

> **Điền vào section này để ghi đè default của rule file cho project hiện tại.**
> AI đọc section này TRƯỚC và ưu tiên override so với default bên dưới.

| Setting                | Default                            | Override cho project này                                      |
| ---------------------- | ---------------------------------- | ------------------------------------------------------------- |
| DBMS                   | MySQL 8+                           | PostgreSQL 15+ (ADR-003)                                      |
| Primary Key type       | `BIGINT AUTO_INCREMENT`            | `BIGSERIAL`                                                   |
| Datetime with timezone | `DATETIME`                         | `TIMESTAMPTZ` (UTC — ADR-010)                                 |
| Boolean                | `TINYINT(1)`                       | `BOOLEAN`                                                     |
| Semi-structured data   | `JSON`                             | `JSONB`                                                       |
| Array fields           | N/A (normalize)                    | `SMALLINT[]`, `TEXT[]` (PostgreSQL native)                    |
| Enum type              | `ENUM(...)` hoặc `VARCHAR` + CHECK | PostgreSQL native ENUM type (`CREATE TYPE ... AS ENUM (...)`) |
| Audit log append-only  | —                                  | DB trigger prevent UPDATE/DELETE (ADR-009)                    |

**Nếu không có Project Overrides**: áp dụng default MySQL 8+ cho tất cả.

---

## Naming Conventions

| Thành phần        | Rule                                           | Ví dụ                                  |
| ----------------- | ---------------------------------------------- | -------------------------------------- |
| Tên bảng thường   | `snake_case`, số nhiều (plural)                | `users`, `eligibility_records`         |
| Tên bảng master   | `snake_case`, số nhiều (plural), tiền tố `m_*` | `m_roles`, `m_types`                   |
| Tên cột           | `snake_case`, mô tả rõ ý nghĩa                 | `contract_start_date`, `ratio_percent` |
| Primary Key       | `id`                                           | `id`                                   |
| Foreign Key       | `[referenced_table_singular]_id`               | `employee_id`, `project_id`            |
| Index             | `idx_[table]_[column(s)]`                      | `idx_assignments_employee_id`          |
| Unique constraint | `uq_[table]_[column(s)]`                       | `uq_users_email`                       |
| Junction table    | `[table_a]_[table_b]` (alphabetical)           | `employee_projects`                    |

**Cấm**: tên cột mơ hồ như `data`, `info`, `value`, `extra`, `misc`, `payload` — phải mô tả rõ ý nghĩa.

---

## Data Type Standards

### MySQL (Default)

| Use case        | Type                               | Ghi chú                                    |
| --------------- | ---------------------------------- | ------------------------------------------ |
| Primary key     | `BIGINT AUTO_INCREMENT`            | Không dùng INT (overflow risk)             |
| Datetime        | `DATETIME`                         | Lưu UTC, display theo timezone app         |
| Date only       | `DATE`                             | Khi không cần giờ                          |
| Short text      | `VARCHAR(n)`                       | Chỉ định n cụ thể (e.g., 255)              |
| Long text       | `TEXT`                             | Mô tả, lý do, nội dung                     |
| Boolean         | `TINYINT(1)`                       | 0/1, có thể dùng `BOOLEAN` alias           |
| Percentage      | `TINYINT UNSIGNED`                 | 0–100                                      |
| Decimal         | `DECIMAL(12,2)`                    | Tiền tệ, tỉ lệ chính xác                   |
| Semi-structured | `JSON`                             | MySQL 5.7.8+                               |
| Enum            | `ENUM(...)` hoặc `VARCHAR` + CHECK | Ưu tiên VARCHAR + check nếu có thể mở rộng |

### PostgreSQL (Override — xem Project Overrides)

| Use case               | Type                   | Ghi chú                                                                                  |
| ---------------------- | ---------------------- | ---------------------------------------------------------------------------------------- |
| Primary key            | `BIGSERIAL`            | Auto-increment BIGINT                                                                    |
| Datetime with TZ       | `TIMESTAMPTZ`          | Stored UTC, app displays GMT+7                                                           |
| Date only              | `DATE`                 | Khi không cần giờ                                                                        |
| Short text             | `VARCHAR(n)`           | Chỉ định n cụ thể                                                                        |
| Long text              | `TEXT`                 | Không giới hạn độ dài                                                                    |
| Boolean                | `BOOLEAN`              | TRUE/FALSE                                                                               |
| Percentage / small int | `SMALLINT`             | -32768 đến 32767                                                                         |
| Decimal                | `NUMERIC(12,2)`        | Tiền tệ, tỉ lệ chính xác                                                                 |
| Semi-structured        | `JSONB`                | Binary JSON, indexable (không dùng `JSON`)                                               |
| Array                  | `SMALLINT[]`, `TEXT[]` | Thay junction table cho list ngắn, ít thay đổi                                           |
| Enum                   | Native ENUM type       | `CREATE TYPE name AS ENUM ('a','b')` — khai báo trước, dùng type name trong CREATE TABLE |

### Common

- Các column có ý nghĩa là giá trị cố định (không quản lý master) thì datatype phải là kiểu `enum` ví dụ: role, status...

### SQLAlchemy Enum Implementation (PostgreSQL)

| Context                     | Type                                                                                           | Lý do                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Entity model** (ORM)      | `sa.Enum(MyEnum, name="my_type", values_callable=...)`                                         | Generic, không trigger DDL — ORM runtime only                                         |
| **Alembic migration**       | `postgresql.ENUM(..., name="my_type", create_type=False)`                                      | Cần `create_type=False` để ngăn auto `CREATE TYPE` — `sa.Enum` KHÔNG hỗ trợ param này |
| **Migration type creation** | `op.execute("DO $$ BEGIN CREATE TYPE ... EXCEPTION WHEN duplicate_object THEN null; END $$;")` | Idempotent, tương thích asyncpg                                                       |

---

## Mandatory Columns

Áp dụng cho **tất cả bảng** trừ khi có lý do đặc biệt:

| Column       | MySQL type                                                                | PostgreSQL type                      | Rule          |
| ------------ | ------------------------------------------------------------------------- | ------------------------------------ | ------------- |
| `id`         | `BIGINT AUTO_INCREMENT`                                                   | `BIGSERIAL`                          | PK, mandatory |
| `created_at` | `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`                             | `TIMESTAMPTZ NOT NULL DEFAULT NOW()` | Luôn có       |
| `updated_at` | `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | `TIMESTAMPTZ NOT NULL DEFAULT NOW()` | Luôn có       |

> **SQLAlchemy entity models**: Luôn khai báo `DateTime(timezone=True)` tường minh cho tất cả cột timestamp (`created_at`, `updated_at`, `deleted_at`). Kết hợp `server_default=text("CURRENT_TIMESTAMP")` và `default=lambda: datetime.now(UTC)`. Nếu không chỉ định `DateTime(timezone=True)`, `Mapped[datetime]` suy ra `TIMESTAMP WITHOUT TIME ZONE`, gây lỗi khi insert `datetime.now(UTC)` (timezone-aware) vào PostgreSQL. Bảng trên áp dụng cho raw SQL / Alembic migration DDL.

## **Soft delete**: dùng `deleted_at`

## Foreign Key Rules

- **Bắt buộc khai báo** `FOREIGN KEY` tường minh — không để quan hệ ngầm định
- ON DELETE strategy phải được quyết định rõ:
  - `RESTRICT` (default, an toàn) — chặn xóa parent nếu có child
  - `CASCADE` — xóa child khi xóa parent (dùng có chủ ý)
  - `SET NULL` — set FK = NULL khi parent bị xóa (cột FK phải nullable)
- **Tạo index** cho mỗi FK column — tránh full table scan khi JOIN

```sql
-- Ví dụ đúng (PostgreSQL)
ALTER TABLE assignments
  ADD CONSTRAINT fk_assignments_employee FOREIGN KEY (employee_id)
  REFERENCES employees(id) ON DELETE RESTRICT;

CREATE INDEX idx_assignments_employee_id ON assignments(employee_id);
```

---

## Normalization & Index

### Normalization

- **Tối thiểu 3NF** — không có transitive dependency
- **Denormalization** chỉ cho phép khi có lý do performance cụ thể, phải comment rõ lý do trong schema doc
- Junction table cho quan hệ n:n — không dùng comma-separated string trong 1 cột

### Index Bắt Buộc

| Trường hợp          | Rule                                                                |
| ------------------- | ------------------------------------------------------------------- |
| FK columns          | Index trên tất cả FK columns                                        |
| Frequently filtered | Cột thường xuất hiện trong `WHERE` (status, is_active, cycle_id...) |
| Business keys       | Unique index cho email, code, external_id...                        |
| Composite queries   | Composite index nếu query thường filter/sort theo 2+ cột cùng lúc   |

---

## Audit Log Pattern

Nếu hệ thống có bảng `audit_logs`:

- **Append-only**: Không cho phép UPDATE hoặc DELETE
- **Bắt buộc tạo DB trigger** ngăn modification:

```sql
-- PostgreSQL
CREATE OR REPLACE FUNCTION prevent_audit_log_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'audit_logs is append-only: UPDATE and DELETE are not allowed';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_logs_immutable
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_modification();
```

- Cột `changes` dùng `JSONB` (PostgreSQL) hoặc `JSON` (MySQL) để lưu diff

---

## Forbidden Patterns

| Pattern                          | Sai                                                              | Đúng                                                                      |
| -------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------- |
| MySQL syntax khi dùng PostgreSQL | `BIGINT AUTO_INCREMENT`, `DATETIME`, `TINYINT(1)`                | `BIGSERIAL`, `TIMESTAMPTZ`, `BOOLEAN`                                     |
| Tên cột mơ hồ                    | `data`, `info`, `value`, `extra`                                 | Tên mô tả rõ: `changes_jsonb`, `rejection_reason`                         |
| Hard delete                      | `DELETE FROM users WHERE id = ?`                                 | `UPDATE users SET deleted_at = NOW()`                                     |
| Implicit FK                      | Cột `user_id` không có `FOREIGN KEY` declaration                 | Khai báo `FOREIGN KEY` tường minh                                         |
| Denormalize không lý do          | Lưu `employee_name` vào `assignments`                            | JOIN với `employees`                                                      |
| FK không có index                | `employee_id` FK, không có index                                 | `CREATE INDEX idx_assignments_employee_id ON assignments(employee_id)`    |
| Assume data type                 | Tự quyết kiểu dữ liệu khi US chưa rõ                             | Mark `[PENDING: confirm type]`, hỏi reviewer                              |
| Comma-separated trong 1 cột      | `roles = 'admin,pm,employee'`                                    | Junction table `user_roles`                                               |
| JSON thay JSONB (PostgreSQL)     | `changes JSON`                                                   | `changes JSONB`                                                           |
| Index thay Unique constraint     | `Index("idx_...", "col_a", "col_b")` khi schema doc ghi `UNIQUE` | `UniqueConstraint("col_a", "col_b", name="uq_...")` + index riêng nếu cần |

---

## Self-check Trước Khi Finalize

Kiểm tra từng bảng theo thứ tự:

1. **PK check**: Có `id BIGSERIAL` (PostgreSQL) hoặc `id BIGINT AUTO_INCREMENT` (MySQL)?
2. **FK check**: Tất cả FK có khai báo `FOREIGN KEY` tường minh + có index không?
3. **Timestamp check**: Có `created_at`? Nếu bảng có UPDATE → có `updated_at`?
4. **Soft delete check**: Xóa dữ liệu là `SET deleted_at = NOW()`, không phải DELETE?
5. **Naming check**: Tên cột có mô tả rõ ý nghĩa? Không có `data`, `info`, `value`?
6. **Data type check**: Có cột nào còn mark `[PENDING]`? Nếu có → hỏi reviewer trước khi finalize.
7. **Unique constraint sync**: Mỗi `UNIQUE (...)` trong schema doc phải có `UniqueConstraint(...)` tương ứng trong entity `__table_args__` VÀ `op.create_unique_constraint(...)` trong Alembic migration. Regular `Index(...)` KHÔNG thay thế được unique constraint.
