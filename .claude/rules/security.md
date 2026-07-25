# Security Rules

## Secrets & Credentials

- NEVER commit API keys, tokens, passwords, or credentials to git
- Use environment variables for all sensitive configuration
- Check `.env.example` exists (without real values) if `.env` is used
- Add `.env`, `*.key`, `*.pem`, `credentials.*` to `.gitignore`

## Input Validation

- Validate ALL user input at API boundaries (controller/route level) — dùng Zod (cả frontend request tới AI provider lẫn backend Phase 4)
- Sanitize input to prevent XSS, SQL injection, command injection
- Use parameterized queries (Prisma handles this by default, Phase 4 — deferred) - never raw SQL with string concatenation
- Validate email, phone, date formats before processing
- Set max length limits on all string inputs

## Authentication & Authorization

> MVP (Phase 1→3) KHÔNG có auth/login — data lưu local theo thiết bị (ADR-008, `docs/infra/system-architecture.md`). Mục này chỉ áp dụng NẾU/KHI Phase 4 (backend ExpressJS) bổ sung auth — chưa có quyết định chính thức tại thời điểm viết.

- Hash passwords with bcrypt (min 10 rounds)
- Use JWT with expiration (access token: 15m, refresh token: 7d)
- Validate JWT signature on every protected endpoint
- Implement rate limiting on auth endpoints (login, register, password reset)
- Never expose internal IDs in error messages

## Code Safety

- NEVER dùng assertion (`console.assert`, `assert` module) để thay cho control flow validation trong production code — dùng `if (condition) throw new AppError(...)` tường minh. Assertion dễ bị bỏ qua/strip tuỳ runtime config và không tạo error response nhất quán cho client

## API Security

- Return generic error messages to clients (no stack traces, no internal details)
- Use HTTPS only
- Set CORS whitelist (no wildcard `*` in production)
- Validate Content-Type header
- Implement request size limits

## Database

- Never store plaintext passwords
- Use parameterized queries only
- Apply principle of least privilege for DB users
- Sanitize data before inserting

## Dependencies

- Do not install packages without checking they are well-maintained
- Prefer packages with >1000 weekly downloads
- Run `pnpm audit` before committing new dependencies (áp dụng cho cả frontend RN/Expo và backend ExpressJS Phase 4 — cả 2 đều Node/TypeScript, cùng dùng `pnpm`)
