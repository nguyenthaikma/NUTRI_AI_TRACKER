# IT-API Common Pitfalls

Tài liệu này liệt kê các lỗi thường gặp khi thiết kế Integration Test cho API layer.

## Table of Contents

1. [Scope Pitfalls](#scope-pitfalls)
2. [Process Pitfalls](#process-pitfalls)
3. [Error Code Pitfalls](#error-code-pitfalls)
4. [Shared Rules](#shared-rules)

---

## Scope Pitfalls

❌ Testing UI behavior (use Frontend Test instead)
❌ Testing full user journey across multiple APIs (use E2E Test instead)
❌ Testing individual function logic (use Unit Test instead)
❌ Testing performance/load/security (use specialized tests instead)

## Process Pitfalls

❌ Skipping API spec check before designing tests
❌ Using undefined API contracts (must specify: from spec or designed)
❌ Only testing API call without verifying service + database
❌ Not checking data consistency between API response and database state

## Error Code Pitfalls

❌ **Dùng nhầm generic VAL code thay vì business-specific code**: Một số field có error code riêng cho TẤT CẢ trạng thái invalid (rỗng + whitespace + quá dài) thay vì dùng generic `VAL_*` max-length. Luôn kiểm tra trong API spec xem field đó có error code riêng không trước khi gán generic code.

Ví dụ sai: `reason` vượt 2000 ký tự → dùng `VAL_016_002` (generic max-length)
Đúng: kiểm tra spec thấy `BIZ_014_008` áp dụng cho mọi trường hợp `reason` không hợp lệ (rỗng, whitespace, quá dài) → dùng `BIZ_014_008`

**Rule**: Khi một field đã có error code riêng cho empty/whitespace, hãy giả định cùng code đó áp dụng cho quá dài — xác nhận lại trong spec trước khi dùng code khác.

❌ **Missing security tests**: Không test SQL injection, XSS, rate limiting (429), brute force
❌ **Missing token security**: Không test token reuse, expiry, malformed token, cross-user access
❌ **Missing concurrency**: Không test race conditions (2 users register cùng email simultaneously)
❌ **Missing transaction verification**: Không verify atomic operations (all-or-nothing)
❌ **Missing password hash check**: Không verify bcrypt format trong database
❌ **Missing email case sensitivity**: Không test <user@example.com> vs <USER@example.com>
❌ **Missing JWT expiry flow**: Không test expired token → refresh token mechanism
❌ **Missing account lockout**: Không test brute force prevention (5 failed logins → lock)

## Shared Rules

**See [../../../rules/design-IT.md](../../../rules/design-IT.md)** for shared IT test design rules (applies to both IT-API and IT-FE):

- Test case structure (Steps vs Expected Results), Error code coverage, Boundary & edge cases, Security & rate limiting.
