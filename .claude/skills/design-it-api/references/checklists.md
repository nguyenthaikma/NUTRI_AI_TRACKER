# IT-API Review & Validate Checklists

Tài liệu này chứa các checklists để review và validate Integration Test Cases cho API layer.

## Table of Contents

1. [Checklist cho mỗi test case](#checklist-cho-mỗi-test-case)
2. [Checklist completeness](#checklist-completeness)

---

## Checklist BR Analysis (MUST — chạy TRƯỚC khi viết bất kỳ TC nào)

- [ ] Đã đọc §2 Business Rules trong US Spec và liệt kê đầy đủ tất cả BR IDs
- [ ] Đã phân loại từng BR: `API-testable` / `DB-only` / `Async` / `FE-only`
- [ ] Bảng BR mapping đã được ghi vào Coverage Summary §"Coverage theo BR"
- [ ] Mỗi BR `API-testable` có ≥1 TC với BR ID ghi trong cột "AC / BR liên quan"
- [ ] Mỗi BR `DB-only` có TC verify DB state qua subsequent GET hoặc SQL query note
- [ ] Mỗi BR `Async` có TC verify action thành công (201/200) và note verify side-effect
- [ ] BR `FE-only` được ghi chú rõ "Không cần TC API — verify qua IT-FE"
- [ ] Sau khi viết xong TC, quét lại bảng BR mapping — không còn row nào thiếu TC

---

## Checklist Coverage Summary (Mandatory — kiểm tra trước khi submit file)

- [ ] File có section `## Coverage Summary` ngay sau tiêu đề H1
- [ ] Bảng **Tổng quan**: đủ 7 metrics (Tổng TC, High, Medium, Low, Happy, Error, Edge) — số liệu khớp thực tế
- [ ] Bảng **Danh sách TC**: có đủ tất cả TC trong file với TC ID, tên, AC/BR, Priority, Loại
- [ ] Bảng **Coverage theo AC**: mỗi AC trong spec có ít nhất 1 TC — không bỏ sót AC
- [ ] Bảng **Coverage theo BR**: mỗi Business Rule được cover ít nhất 1 TC (dựa trên BR mapping từ Phase 2.5)
- [ ] Bảng **Coverage theo HTTP status**: mỗi status code (200/201/400/401/403/404/409/500…) có ít nhất 1 TC

---

## Checklist cho mỗi test case

- [ ] Test case thể hiện rõ integration giữa ít nhất 2 layers (API-Service, Service-Database, hoặc API-Service-Database)
- [ ] Có flow: API Request → Service Processing → Database Operations → API Response
- [ ] API configuration được document rõ ràng (từ spec hoặc thiết kế)
- [ ] Preconditions setup database state đầy đủ
- [ ] **Test Steps CHỈ chứa hành động** (setup data, send request — KHÔNG có "Verify:")
- [ ] **Expected Results chứa TẤT CẢ verification** (API response + Service behavior + Database state)
- [ ] Data consistency check giữa API response và Database state
- [ ] Test case tự giải thích (người khác đọc hiểu được)

---

## Checklist completeness

### MUST verify ALL before completing

### ✅ Core Scenarios (Mandatory)

- [ ] Happy path → Success response (2xx) + Database records created/updated
- [ ] Schema validation → Response structure 100% compliance với spec
- [ ] Data consistency → API response === Database state (verify từng field!)

### ✅ Error Code Coverage (Critical - Extract từ spec)

- [ ] Đã đọc API spec và extract ALL error codes (AUTH-001, AUTH-002, ..., AUTH-015, etc.)
- [ ] Mỗi error code có 1 test case riêng (đừng gộp chung!)
- [ ] Phân biệt error types:
  - [ ] Pre-operation errors (AUTH-007: DB error trước create) → No DB changes
  - [ ] Post-operation errors (AUTH-008: Email fail sau create) → Partial data exists
  - [ ] Validation errors (400): AUTH-001 email format, AUTH-003 password length, etc.
  - [ ] Conflict errors (409): Unique constraints, race conditions
  - [ ] Server errors (500): Multiple types documented separately

### ✅ Authentication & Authorization (401/403)

- [ ] 401: Missing token, invalid token, expired token, malformed token
- [ ] 403: Wrong user (cannot modify other user's data), insufficient permissions
- [ ] Protected endpoints: All require valid authentication
- [ ] Token lifecycle: Generation, validation, expiry, refresh, invalidation

### ✅ Security Testing (P1 Priority)

- [ ] SQL Injection prevention (malicious input in email, displayName, etc.)
- [ ] XSS prevention (script tags in text fields)
- [ ] Rate limiting (429 after X attempts in Y minutes)
- [ ] Brute force prevention (account lockout after failed logins)
- [ ] Token security:
  - [ ] Token cannot be reused after logout/password change
  - [ ] Expired tokens rejected
  - [ ] Token from User A cannot access User B's data

### ✅ Validation Errors (400)

- [ ] Invalid format (email, phone, URL, etc.)
- [ ] Missing required fields (separate test per field)
- [ ] Min/max length violations (email 255 chars, displayName 100 chars)
- [ ] Password strength requirements
- [ ] Same value validation (newPassword !== currentPassword)
- [ ] Special characters handling (Vietnamese, emojis, Unicode)

### ✅ Database Operations

- [ ] Create: Record inserted with correct values, timestamps, defaults
- [ ] Read: Queries return accurate data
- [ ] Update: Only target fields changed, updated_at refreshed
- [ ] Delete: Soft delete vs hard delete, cascade rules
- [ ] Constraints: Unique, foreign key, NOT NULL violations tested
- [ ] Indexes: Query uses correct indexes (check EXPLAIN if needed)

### ✅ Transaction Integrity (Critical for P0 APIs)

- [ ] Multi-table operations: Atomic (all succeed or all rollback)
- [ ] Rollback on error: No partial data left in database
- [ ] Isolation: Concurrent requests don't corrupt data
- [ ] Orphan prevention: Related records created together (users + daily_streaks)

### ✅ Concurrency & Race Conditions

- [ ] Concurrent registrations: Same email → Only 1 succeeds, other gets 409
- [ ] Concurrent updates: Last write wins or optimistic locking?
- [ ] Token race: Multiple logins from same user → Multiple refresh tokens OK?

### ✅ Edge Cases

- [ ] Empty/whitespace input ("", " ")
- [ ] Null values in optional fields
- [ ] Very long strings (max length boundaries)
- [ ] Special characters and Unicode
- [ ] Pagination: page=0, page=9999, pageSize=0, pageSize=1000
- [ ] Filters: No results, all results, invalid filter params

### ✅ Password & Token Management

- [ ] Password hashing: Verify bcrypt format in database
- [ ] Password never in response: Check all responses
- [ ] Token expiry enforcement: accessToken (1h), refreshToken (7d)
- [ ] Session invalidation: Logout deletes tokens, password change clears all sessions
- [ ] Password history: Cannot reuse last N passwords (if applicable)

### ✅ Data Consistency Verification

- [ ] API response.id === Database.id
- [ ] API response.email === Database.email (case-insensitive?)
- [ ] API response.createdAt === Database.created_at (timezone handling)
- [ ] Sensitive fields NEVER in response (password, tokens, internal IDs)

### ✅ Cleanup & Test Data Management

- [ ] Each test deletes created data in cleanup step
- [ ] Tests are independent (can run in any order)
- [ ] Test data uses unique identifiers (email = "test-{timestamp}@example.com")
