# CLAUDE.md — AI Agent Instructions

> Đây là file hướng dẫn cho AI agent (Claude Code) khi làm việc trong project này.

---

## Tech Stack

> Nguồn chính thức: `docs/requirements/PRD.md` §7 và `docs/infra/system-architecture.md` (SAD). Bảng dưới đây PHẢI đồng bộ với 2 file đó — nếu lệch, PRD/SAD thắng.

| Layer                  | Technology                                       | Ghi chú                                     |
| ----------------------- | ------------------------------------------------- | --------------------------------------------- |
| Frontend (MVP)         | React Native (Expo) + TypeScript                 | Mobile, client-only (ADR-002)               |
| Local Storage (MVP)    | `expo-sqlite` + `expo-file-system`               | Không có backend riêng ở MVP                |
| Validation (MVP + Phase 4) | Zod                                           | Dùng chung FE và BE                         |
| Backend (Phase 4 — deferred) | ExpressJS (Node.js) + TypeScript            | Post-MVP, chưa thiết kế chi tiết            |
| Database (Phase 4 — deferred) | PostgreSQL                                 | Ngoài phạm vi MVP                           |
| ORM (Phase 4 — deferred) | Prisma + Prisma Migrate                         | Ngoài phạm vi MVP                           |

---

## Key Rules

- **Spec before Code** — luôn có spec trước khi code (ngoại lệ: Simple US)
- **API before Frontend** — FE phụ thuộc API contract, không code FE trước khi API spec done
- **Human reviews all AI output** — AI không tự approve, mọi output đều qua human review
- **Update tracking immediately** — cập nhật tracking file ngay sau mỗi thay đổi status
- **Read before edit** — luôn đọc file hiện có trước khi chỉnh sửa
- **Never commit secrets** — dùng environment variables cho API keys, passwords, tokens
