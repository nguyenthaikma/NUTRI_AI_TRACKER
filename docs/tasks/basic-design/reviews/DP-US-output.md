# DP-US — Output & AI Confidence Report

> Task: `DP-US` — User Stories (full backlog)
> Skill: `user-stories` · Agent: `business-analyst`
> Executed: 2026-07-24 · Reviewer: BA / PO

## Output

| Item | Value |
| ---- | ----- |
| Output file | `docs/requirements/UserStories.md` (472 dòng) |
| Trạng thái | `👀 review` — chờ BA/PO duyệt |
| Nguồn input | `docs/requirements/PRD.md` (v1.1) + `docs/requirements/elicitation-log.md` |
| Markdownlint | `markdownlint-cli2` pass — 0 issues |

## Nội dung đã tạo

6 Epics · 11 User Stories · mỗi story có AC dạng Gherkin + traceability về FR/BR.

| Epic | Stories | Số lượng |
| ---- | ------- | -------- |
| Epic 1 — Ghi Nhận Bữa Ăn (Multimodal) | US-1.1, US-1.2, US-1.3 | 3 |
| Epic 2 — Xử Lý AI & Sửa Kết Quả | US-2.1, US-2.2 | 2 |
| Epic 3 — Lịch Sử Bữa Ăn | US-3.1, US-3.2 | 2 |
| Epic 4 — Dashboard Phân Tích Dài Hạn | US-4.1 | 1 |
| Epic 5 — AI Coach | US-5.1 | 1 |
| Epic 6 — Settings | US-6.1, US-6.2 | 2 |

**MoSCoW**: Must Have 7 · Should Have 3 · Could Have 1 · Won't Have 0.

## FR Coverage (FR1–FR10 → US)

| FR | User Story | Ghi chú |
| -- | ---------- | ------- |
| FR1 | US-1.1 / US-1.2 / US-1.3 | 3 phương thức nhập (ảnh/voice/text) tách 3 story |
| FR2 | US-2.1 | AI processing layer |
| FR3 | US-2.2 | Sửa qua re-prompt |
| FR4 | US-2.1 (AC hệ quả) | Lưu local — không phải hành động user nên không tách story |
| FR5 | US-3.1 | Danh sách theo ngày |
| FR6 | US-3.2 | Chi tiết bữa ăn |
| FR7 | US-4.1 | Dashboard (kèm empty-state khi chưa có DailyGoal) |
| FR8 | US-5.1 | AI Coach |
| FR9 | US-6.1 | i18n Việt/Anh |
| FR10 | US-6.2 | DailyGoal nhập thủ công |

Tất cả 10 FR active của MVP đều được cover.

## Constraints honored

- Single actor "Người dùng cuối" xuyên suốt — không role admin/coach/family, không login/tài khoản.
- Không story nào về backend/sync/API/web — đúng phạm vi client-only Phase 1→3.
- DailyGoal chỉ nhập thủ công (FR10/BR7.2) — có AC empty-state cho Dashboard.
- Sửa kết quả AI chỉ qua re-prompt — negative AC khẳng định không sửa tay từng chỉ số (US-2.2 AC-2, US-3.2 AC-2).
- Không story cho xóa/sửa tay bữa ăn, onboarding auto-calc goal, rate-limit AI — đúng Out of Scope PRD §5.
- Không story test infrastructure (MVP manual-only).

## Open Items còn lại (kế thừa PRD §10 — non-blocking)

1. Ngưỡng % độ chính xác AI chưa định lượng — cần làm rõ trước khi viết US Spec cho US-2.1 (đặt ngưỡng chấp nhận).
2. NFR4 (UX step/time budget) chưa có con số — liên quan US Spec Epic 1/2 khi có UI design chi tiết.

## AI Confidence Report

| Field | Value |
| ----- | ----- |
| AI Confidence | **82%** |
| Cơ sở tin cậy | Mọi story trace trực tiếp về FR/BR trong PRD v1.1; 100% FR active được cover; không bịa tính năng ngoài scope; markdownlint pass |
| Rủi ro / hạn chế | (a) MoSCoW priority (US-1.3/4.1/5.1/6.2) là đánh giá của AI, cần PO xác nhận; (b) split 3 story cho input modality là quyết định granularity có thể gộp lại tùy PO; (c) 2 open item kế thừa từ PRD chưa giải quyết; (d) gen 1 lượt, chưa qua vòng refinement tương tác |

## Checklist review cho BA/PO

- [ ] 6 Epics phản ánh đúng nhóm chức năng theo roadmap Phase 1→3
- [ ] 11 stories đầy đủ, không thừa/thiếu so với FR1–FR10
- [ ] MoSCoW priority hợp lý (đặc biệt US-1.3 Should, US-5.1 Could)
- [ ] Granularity: đồng ý tách 3 story cho ảnh/voice/text (hay muốn gộp?)
- [ ] AC Gherkin đủ cover happy path + edge/empty-state + negative case
- [ ] Ghi chú DailyGoal thủ công & re-prompt-only đúng ý định sản phẩm

Khi review xong: `approve DP-US` hoặc `reject DP-US "lý do"`.
