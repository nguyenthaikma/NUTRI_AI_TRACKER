# DP-ARCH — Output & AI Confidence Report

> Task: `DP-ARCH` — System Architecture Document (SAD)
> Skill: `design-architect` · Agent: `system-architect`
> Executed: 2026-07-24 · Reviewer: Architect / TechLead

## Output

| Item | Value |
| ---- | ----- |
| Output file | `docs/infra/system-architecture.md` (386 dòng, v1.0) |
| Trạng thái | `👀 review` — chờ Architect/TechLead duyệt |
| Nguồn input | `docs/requirements/PRD.md` (v1.1) |
| Markdownlint | 0 issues (pass `markdownlint-cli2`) |

Lưu ý: SAD được thiết kế theo **stack thực tế** của dự án (mobile React Native/Expo, client-only MVP), _không_ dùng stack mặc định FastAPI/Vite của `CLAUDE.md`/skill.

## Nội dung đã tạo

| # | Section | Ghi chú |
| - | ------- | ------- |
| 1–2 | Bối cảnh & phạm vi kiến trúc | MVP Phase 1→3, mobile-only, client-only |
| 3 | 9 ADR | RN/Expo, client-only, expo-sqlite, Repository Pattern, direct AI call, Zustand, Expo Router, no-auth, no-test-infra |
| 4 | C4 diagrams | Level 1 (Context) / 2 (Container) / 3 (Component) — Mermaid; Phase 4 backend vẽ dashed |
| 5 | Sequence diagrams | Log ảnh (FR1/FR2), re-prompt (FR3), Dashboard + AI Coach (FR7/FR8) |
| 6 | Data Architecture | ER `Meal` / `DailyGoal` (active), `UserProfile` (post-MVP, dashed) |
| 7 | NFR Mapping | NFR1–NFR6 → quyết định kiến trúc |
| 8 | Cross-cutting Concerns | i18n VI/EN, nén ảnh, network/error handling, privacy dữ liệu sức khỏe, API-key exposure, theming `#FF7F50` |
| 9 | Infrastructure & Deployment | Client-only (không server MVP); EAS build/distribution; cloud infra là Phase-4 |
| 10 | Open Architectural Assumptions & Pending Items | Tách các điểm `[PENDING]` PRD + giả định kiến trúc bổ sung |
| 11 | Risks | 6 rủi ro (API key, privacy, ngưỡng AI accuracy, mất dữ liệu, phụ thuộc mạng, toolchain gap) |

## Key ADRs

| ADR | Quyết định |
| --- | ---------- |
| 001 | React Native (Expo managed workflow) — mobile-only iOS/Android |
| 002 | Client-only MVP, không backend riêng (ExpressJS/PostgreSQL defer Phase 4) |
| 003 | `expo-sqlite` + Local File Storage cho persistence |
| 004 | Repository Pattern — tách UI/Data, chuẩn bị Phase 4 sync |
| 005 | Gọi AI (Gemini/OpenAI) trực tiếp từ client — chấp nhận rủi ro lộ API key có kiểm soát (NFR3) |
| 006 | Zustand cho state management |
| 007 | Expo Router cho navigation |
| 008 | Không Auth/Login — dữ liệu device-local (NFR6) |
| 009 | Không đầu tư automated test infra ở MVP (§7.3) |

## Open Items còn lại (chưa giải quyết — theo đúng PRD)

1. Ngưỡng % độ chính xác AI cho success metric — Owner: User/BA — Priority High (PRD Open Item #1).
2. Re-tooling toolchain BE/FE — Owner: Dev — trước Phase 4 (PRD Open Item #2).

## Giả định kiến trúc bổ sung (agent đưa ra, cần xác nhận)

- Cơ chế kỹ thuật AI Coach (FR8) không được PRD đặc tả → suy luận: gọi AI với context tổng hợp dữ liệu dài hạn. Đã gắn cờ là assumption.
- Lựa chọn thư viện cụ thể (i18next, expo-image-manipulator, expo-av) là suy luận hợp lý, PRD không chỉ định tên → cần TechLead xác nhận.

## AI Confidence Report

| Field | Value |
| ----- | ----- |
| AI Confidence | **80%** |
| Cơ sở tin cậy | ADR/C4/NFR mapping bám sát trực tiếp câu chữ PRD (§6, §7, FR/NFR/BR có số hiệu) |
| Rủi ro / hạn chế | (a) cơ chế AI Coach phải suy luận; (b) tên thư viện cụ thể là giả định; (c) 2 Open Item gốc của PRD chưa giải quyết (đúng yêu cầu — chỉ note, không tự chốt) |

## Checklist review cho Architect / TechLead

- [ ] Stack RN/Expo client-only phản ánh đúng PRD §6.6 & §7 (không phải FastAPI/Vite)
- [ ] 9 ADR hợp lý, trade-off được nêu rõ (đặc biệt ADR-005 API key exposure)
- [ ] C4 diagrams đúng ranh giới MVP vs Phase 4
- [ ] Cross-cutting concerns đủ (privacy dữ liệu sức khỏe NFR5, i18n, nén ảnh)
- [ ] Giả định bổ sung (AI Coach mechanism, tên thư viện) — accept hay điều chỉnh
- [ ] Repository Pattern đủ để chuẩn bị Phase 4 sync

Khi review xong: `approve DP-ARCH` hoặc `reject DP-ARCH "lý do"`.
