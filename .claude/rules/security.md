# Security Rules

## Secrets & Credentials

- NEVER commit API keys, tokens, passwords, or credentials to git
- Use environment variables for all sensitive configuration
- Check `.env.example` exists (without real values) if `.env` is used
- Add `.env`, `*.key`, `*.pem`, `credentials.*` to `.gitignore`

## Input Validation

- Validate ALL user input at API boundaries (controller/route level)
- Sanitize input to prevent XSS, SQL injection, command injection
- Use parameterized queries (SQLAlchemy ORM handles this) - never raw SQL with string concatenation
- Validate email, phone, date formats before processing
- Set max length limits on all string inputs

## Authentication & Authorization

- Hash passwords with bcrypt (min 10 rounds)
- Use JWT with expiration (access token: 15m, refresh token: 7d)
- Validate JWT signature on every protected endpoint
- Implement rate limiting on auth endpoints (login, register, password reset)
- Never expose internal IDs in error messages

## Code Safety

- NEVER use `assert` in production code (`app/`) — Python `-O` flag strips all `assert` statements at runtime. Use `if condition: raise` instead. `assert` is ONLY acceptable in test files (`tests/`)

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
- Run `pnpm audit` (frontend) or `uv pip audit` (backend) before committing new dependencies
