# DP-PRD — Output & AI Confidence Report

> Task: `DP-PRD` — Product Requirements Document
> Skill: `prd-analysis` · Agent: `business-analyst`
> Executed: 2026-07-24 · Reviewer: PO / PM

## Output

| Item | Value |
| ---- | ----- |
| Output file | `docs/requirements/PRD.md` (318 dòng) |
| Trạng thái | `👀 review` — chờ PO/PM duyệt |
| Nguồn input | `docs/requirements/NutriAITracker.md` (draft) + `docs/requirements/elicitation-log.md` |

Lưu ý: `PRD.md` là bản PRD chuẩn (canonical), thay thế bản nháp `NutriAITracker.md`. Bản nháp được giữ nguyên, chưa xóa.

## Nội dung đã tạo

| # | Section | Ghi chú |
| - | ------- | ------- |
| 1 | Goals and Background Context | 5 goals + background + change log |
| 2 | Success Metrics | Độ chính xác AI (`[PENDING]` ngưỡng %) + số bữa ăn log/ngày |
| 3 | Target Users & Personas | 1 actor duy nhất (no auth), 1 persona đầy đủ |
| 4 | Requirements | FR1–FR9 (kèm Business Rules, trace về `FR-MVP-0x`/`BR-MVP-0x`) + NFR1–NFR6 |
| 5 | Out of Scope | Phase 4 backend/sync, auth, onboarding/DailyGoal, sửa/xóa tay, rate-limit AI |
| 6 | UI Design Goals | UX vision, core screens, Accessibility/Branding `[PENDING]`, Mobile Only |
| 7 | Technical Assumptions | Repository Pattern, stack RN/Expo + ExpressJS (Phase 4); callout khác `CLAUDE.md` |
| 8 | Data Model Overview | Meal / DailyGoal / UserProfile |
| 9 | Development Phases & Roadmap | Mermaid + phase table, Phase 4 out-of-scope |
| 10 | Open Items & Known Gaps | Gộp 2 open items + gaps phát sinh |

## Assumptions — đã chốt (2026-07-24)

| Điểm | Quyết định của user/BA |
| ---- | ---------------------- |
| DailyGoal (FR7/BR7.2) | User **tự nhập** thủ công qua Settings → thêm **FR10**; không hardcode, không onboarding auto-calc |
| Testing Requirements | App nhỏ → **không viết automated test** ở MVP; manual verification |
| Branding | Màu chủ đạo `#FF7F50` (Coral); phần còn lại **AI tự thiết kế**, không có design formal |
| Accessibility | Không đặt mục tiêu formal; theo mặc định platform |
| Phase-4 repo structure | Defer sang planning Phase 4 |

PRD đã cập nhật lên **v1.1** phản ánh các quyết định trên.

## Open Items còn lại (chưa giải quyết)

1. Ngưỡng % độ chính xác AI cho success metric — Owner: User/BA — Priority High.
2. Re-tooling toolchain (BE Python→Node/Express, FE web→React Native) — Owner: Dev — trước Phase 4.

## AI Confidence Report

| Field | Value |
| ----- | ----- |
| AI Confidence | **80%** |
| Cơ sở tin cậy | Nội dung bám sát 2 file input, không bịa số liệu; FR/NFR có traceability về elicitation IDs |
| Rủi ro / hạn chế | (a) 1 assumption chưa chốt (DailyGoal default); (b) vài subsection `[PENDING]` do thiếu nguồn; (c) gen 1 lượt, chưa qua vòng refinement/review tương tác của skill |

## Checklist review cho PO/PM

- [ ] Vision/Goals phản ánh đúng định hướng sản phẩm
- [ ] Scope MVP (Phase 1→3) và Out-of-Scope (Phase 4) chính xác
- [ ] FR1–FR10 đầy đủ, không thừa/thiếu tính năng cốt lõi
- [x] DailyGoal: user tự nhập (FR10) — đã chốt 2026-07-24
- [x] Các mục `[PENDING]` (Testing/Branding/Accessibility/repo Phase-4) — đã chốt 2026-07-24
- [ ] Quyết định ngưỡng % độ chính xác AI (Open Item #1 — còn lại)

Khi review xong: `approve DP-PRD` hoặc `reject DP-PRD "lý do"`.
