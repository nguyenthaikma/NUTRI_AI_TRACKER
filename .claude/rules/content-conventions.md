# Content Conventions

## Language

- Code: English (variable names, comments, commit messages)
- Documentation: Vietnamese (specs, user stories, tracking)
- API docs: English (endpoint descriptions, error messages)

## File Naming

- Markdown docs: `kebab-case.md` (e.g., `api-auth-register.md`)
- Backend (Python): `snake_case.py` (e.g., `user_service.py`, `auth_router.py`)
- Frontend (TypeScript): `PascalCase` for components, `camelCase` for utilities
- Test files: `test_*.py` (backend) / `*.spec.ts` or `*.test.ts` (frontend)
- Directories: `kebab-case`

## Markdown Format

- All documentation output in Markdown (.md)
- Use tables for structured data
- Use Mermaid for diagrams (sequence, flowchart, ER)
- Use code blocks with language identifier (`python,`typescript, ```sql)
- Heading hierarchy: H1 for title, H2 for sections, H3 for subsections

## Code Style — Backend (Python/FastAPI)

- Python 3.13 (strictly use 3.13 features), type hints required
- 4-space indentation
- Double quotes for strings (Black formatter default)
- Pydantic v2 for request/response schemas
- SQLAlchemy async for database operations
- Async/await for all I/O operations

## Code Style — Frontend (TypeScript/React)

- TypeScript strict mode
- 2-space indentation
- Single quotes for strings
- Semicolons required
- Prefer `const` over `let`, never `var`
- Use interfaces over types for object shapes

## Git

- Branch naming: `feature/US-X.X-short-description`
- Commit messages: conventional commits (feat:, fix:, docs:, chore:, test:)
- One logical change per commit
- Pull before push, resolve conflicts locally

## API Response Format

- Success: `{ "data": {...}, "message": "..." }`
- Error: `{ "error": { "code": "ERROR_CODE", "message": "..." } }`
- HTTP status codes: 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 500 (Internal Server Error)
