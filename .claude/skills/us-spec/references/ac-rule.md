# Acceptance Criteria Rules

Rules apply wherever Acceptance Criteria are written: US Specs, User Stories, design-detail, etc.

## Core Rules

- **Testable**: directly verifiable, no ambiguity
- **Clear & Unambiguous**: one interpretation only, no implicit knowledge required
- **Business-focused**: describe observable behavior outcomes — not technical implementation
- **Complete**: cover Happy path + key Error/Edge cases + Permission constraints
- **One behavior per AC**: do not combine multiple behaviors into one AC
- **No duplication**: AC adds detail, does not repeat the story statement
- **No solution design**: describe _what_ happens, not _how_ the system does it
- AC có nhiêu then khi Các Then là cùng một outcome logic Và không thể tách rời về mặt kiểm thử. Ví dụ: `Given user submits valid form When system processes request Then system saves the data And displays success message`

## Forbidden in AC (common mistakes)

The following are technical implementation details — NEVER include them in AC statements:

| Forbidden            | Example (wrong)                        | Replace with (correct)                  |
| -------------------- | -------------------------------------- | --------------------------------------- |
| API path / method    | `hệ thống gọi POST /api/v1/auth/login` | `hệ thống xác thực thông tin đăng nhập` |
| HTTP status code     | `API trả về 200 OK`                    | `hệ thống đăng nhập thành công`         |
| Response field names | `API trả về accessToken, refreshToken` | `người dùng được cấp quyền truy cập`    |
| Storage mechanism    | `hệ thống lưu token vào localStorage`  | `hệ thống ghi nhớ phiên đăng nhập`      |
| DB column / table    | `cập nhật users.email_verified = TRUE` | `tài khoản được kích hoạt`              |
| Framework / library  | `Redux lưu state`, `TypeORM query`     | describe the observable outcome only    |

## Self-check Before Finalizing

Read each `Then` / `And` line and ask:

> _"Could a developer implement this differently and still satisfy the statement?"_

- **Yes** → the AC is business-focused ✅
- **No** → it prescribes a specific technical approach — rewrite it ❌
