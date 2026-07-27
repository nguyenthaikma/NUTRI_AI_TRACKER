# Content Conventions

## Language

- Code: English (variable names, comments, commit messages)
- Documentation: Vietnamese (specs, user stories, tracking)
- API docs: English (endpoint descriptions, error messages)

## File Naming

- Markdown docs: `kebab-case.md` (e.g., `api-auth-register.md`)
- Backend (ExpressJS/TypeScript, Phase 4 — deferred): `kebab-case.ts` với suffix theo layer (e.g., `team.service.ts`, `team.controller.ts`, `team.routes.ts`)
- Frontend (React Native/TypeScript): `PascalCase` for components/screens, `camelCase` for hooks/utilities
- Test files: `*.spec.ts` or `*.test.ts` (khi có automated test — hiện dự án không đầu tư automated test, xem PRD §7.3/ADR-009; áp dụng nếu Phase 4 sau này quyết định thêm test)
- Directories: `kebab-case`

## Markdown Format

- All documentation output in Markdown (.md)
- Use tables for structured data
- Use Mermaid for diagrams (sequence, flowchart, ER)
- Use code blocks with language identifier (`python,`typescript, ```sql)
- Heading hierarchy: H1 for title, H2 for sections, H3 for subsections

## Code Style — Backend (ExpressJS/TypeScript, Phase 4 — deferred)

> Chưa có code thật chạy theo convention này (Phase 4 post-MVP). Xem `.claude/skills/api-layer/references/backend-tech-stack.md` cho chi tiết đầy đủ.

- TypeScript strict mode, type hints bắt buộc trên public function
- 2-space indentation
- Single quotes for strings, semicolons required
- Zod cho request/response schema validation
- Prisma cho database operations (không raw SQL string concatenation)
- Async/await for all I/O operations

## Code Style — Frontend (TypeScript/React Native)

- TypeScript strict mode
- 2-space indentation
- Single quotes for strings
- Semicolons required
- Prefer `const` over `let`, never `var`
- Use interfaces over types for object shapes

### One module, one source

Khi 2 package cùng cung cấp một khả năng, project chốt **đúng 1 nguồn** — không để mỗi US tự chọn. Quy tắc đã chốt được cưỡng chế bằng `no-restricted-imports` trong `frontend/eslint.config.js`, nên vi phạm sẽ **fail `pnpm lint`**; danh sách dưới đây chỉ để giải thích lý do:

| Khả năng                | Dùng                                      | KHÔNG dùng                  | Lý do                                                                                              |
| ----------------------- | ----------------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------- |
| Mở Settings / deep link | `import * as Linking from 'expo-linking'` | `Linking` từ `react-native` | `expo-linking` gọi thẳng cùng native `openSettings()`, thêm guard cho web, đã là direct dependency |

Khi review phát hiện một lệch mới cùng dạng: thêm entry vào `paths` của ESLint rule **trước**, rồi mới thêm dòng vào bảng này — tài liệu một mình không chặn được (CR-001 Gap 2: cả 2 màn đều do AI viết với cùng bộ rules, vẫn lệch).

## Git

- Branch naming: `feature/US-X.X-short-description`
- Commit messages: conventional commits (feat:, fix:, docs:, chore:, test:)
- One logical change per commit
- Pull before push, resolve conflicts locally

## API Response Format

- Success: `{ "data": {...}, "message": "..." }`
- Error: `{ "error": { "code": "ERROR_CODE", "message": "..." } }`
- HTTP status codes: 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 500 (Internal Server Error)
