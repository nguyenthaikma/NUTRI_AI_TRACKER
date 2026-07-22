# CLAUDE.md — AI Agent Instructions

> Đây là file hướng dẫn cho AI agent (Claude Code) khi làm việc trong project này.

---

## Tech Stack

| Layer         | Technology                    |
| ------------- | ----------------------------- |
| Backend       | Python + FastAPI              |
| Frontend      | React 19 + Vite (SPA, no SSR) |
| Database      | PostgreSQL                    |
| ORM           | SQLAlchemy (async)            |
| Cache / Queue | Redis + Celery                |

---

## Key Rules

- **Spec before Code** — luôn có spec trước khi code (ngoại lệ: Simple US)
- **API before Frontend** — FE phụ thuộc API contract, không code FE trước khi API spec done
- **Human reviews all AI output** — AI không tự approve, mọi output đều qua human review
- **Update tracking immediately** — cập nhật tracking file ngay sau mỗi thay đổi status
- **Read before edit** — luôn đọc file hiện có trước khi chỉnh sửa
- **Never commit secrets** — dùng environment variables cho API keys, passwords, tokens
