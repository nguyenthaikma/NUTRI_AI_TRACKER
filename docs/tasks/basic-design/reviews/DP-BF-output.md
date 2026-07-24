# DP-BF — Output & AI Confidence Report

> Task: `DP-BF` — Business Flow Document
> Skill: `business-flow` · Agent: `business-analyst`
> Executed: 2026-07-24 · Reviewer: BA / PO

## Output

| Item | Value |
| ---- | ----- |
| Output file | `docs/requirements/BusinessFlows.md` (170 dòng) |
| Trạng thái | `👀 review` — chờ BA/PO duyệt |
| Nguồn input | `docs/requirements/PRD.md` (v1.1) + `docs/requirements/UserStories.md` (v1.0) |
| Markdownlint | `markdownlint-cli2` pass — 0 issues |

## Nội dung đã tạo

6 Business Flows (1 flow / Epic) với Mermaid `flowchart TD`, Actors table, Summary table, và Change Log.

| BF ID | Tên Flow | Nguồn (FR) | US liên quan |
| ----- | -------- | ---------- | ------------- |
| BF-01 | Ghi Nhận Bữa Ăn Đa Phương Thức | FR1, FR2, FR4 | US-1.1, US-1.2, US-1.3, US-2.1 |
| BF-02 | Sửa Kết Quả AI Qua Re-prompt | FR3 | US-2.2 |
| BF-03 | Xem Lịch Sử Bữa Ăn | FR5, FR6 | US-3.1, US-3.2 |
| BF-04 | Thiết Lập Settings — Ngôn Ngữ & DailyGoal | FR9, FR10 | US-6.1, US-6.2 |
| BF-05 | Dashboard Phân Tích Dài Hạn | FR7 | US-4.1 |
| BF-06 | AI Coach — Gợi Ý Chủ Động | FR8 | US-5.1 |

**Actors**: 1 human actor (Người dùng cuối — EU) + 2 system actors (Hệ thống/App — SYS, Dịch vụ AI Gemini/OpenAI — AI). Không có role admin/coach/family, đúng theo PRD §3.1 (single-actor, no-auth MVP).

## Quyết định thiết kế đáng chú ý

- **1 flow / Epic**: Epic 1 (3 phương thức nhập liệu) + Epic 2 US-2.1 được gộp vào 1 flow (BF-01) vì cùng dẫn tới 1 outcome nghiệp vụ (AI bóc tách + lưu local), tránh vẽ flow trùng lặp per-story theo key principle của skill.
- **Epic 6 (Settings)** giữ nguyên 2 stories nhưng gộp vào 1 flow (BF-04) vì cùng nằm trên 1 màn hình và cùng là "cấu hình", có nhánh rẽ theo loại thay đổi (ngôn ngữ vs. DailyGoal).
- **Thứ tự BF-04 trước BF-05**: Settings (thiết lập DailyGoal) được đặt trước Dashboard vì DailyGoal là precondition nghiệp vụ cho việc so sánh tiến độ — Dashboard flow (BF-05) có nhánh rẽ về "chưa cấu hình" tham chiếu ngược lại BF-04.
- **BF-03 tham chiếu chéo BF-02**: Khi xem chi tiết bữa ăn và muốn sửa, flow không vẽ lại toàn bộ re-prompt logic mà trỏ sang BF-02 để tránh trùng lặp diagram.
- Flowchart giữ ở mức business logic thuần túy — không có API call, HTTP status, hay thao tác DB cụ thể (chỉ nói "hệ thống lưu vào thiết bị", không nói "INSERT SQLite").

## Constraints honored

- Không dùng actor "User" chung chung — dùng "Người dùng cuối (EU)" nhất quán với PRD/UserStories.
- Không có flow nào liên quan backend/sync/login vì các mục này ngoài phạm vi MVP (PRD §5).
- Decision diamonds phản ánh đúng business rules đã chốt (VD: BR3.2 "không sửa tay từng chỉ số" thể hiện qua việc BF-02 không có nhánh sửa trực tiếp; BR7.2 "empty state khi chưa cấu hình DailyGoal" thể hiện trong BF-05).
- Mỗi flow có trigger rõ ràng (điểm bắt đầu `([...])`) và ít nhất 1 kết quả kết thúc rõ ràng — không có flow treo lửng.
- Không có stack-specific reference (API/HTTP/DB) lẫn vào flowchart — phù hợp lưu ý về stack mismatch (React Native/Expo + ExpressJS thực tế, khác với `.claude/` tooling default Python/FastAPI + React/Vite) vì business-flow document vốn ở mức nghiệp vụ, không đụng tới code-level.

## Gaps / Open Items cần BA/PO xác nhận

1. **Granularity của BF-01**: Gộp 3 phương thức input (ảnh/voice/text) + AI processing vào 1 flow duy nhất — nếu PO muốn tách riêng để dev/QA dễ trace theo từng US, có thể tách lại thành nhiều flow con.
2. **Kế thừa Open Items từ PRD/UserStories** (không block việc vẽ flow, nhưng ảnh hưởng US Spec sau này):
   - Ngưỡng % độ chính xác AI chưa định lượng (PRD §10, mục 1).
   - NFR4 (UX step/time budget) chưa có con số cụ thể — không thể hiện trong flowchart vì đây là non-functional constraint, không phải business logic step.
3. Flow chưa mô tả rõ hành vi khi EU thoát giữa chừng lúc AI đang xử lý (BF-01 bước F→G) — hiện flow giả định EU chờ kết quả; nếu có hành vi "chạy nền + thông báo sau" cần bổ sung khi viết US Spec.

## AI Confidence Report

| Field | Value |
| ----- | ----- |
| AI Confidence | **83%** |
| Cơ sở tin cậy | Toàn bộ 6 flows trace trực tiếp về FR/BR trong PRD v1.1 và US trong UserStories v1.0; 100% Epic active được cover; actors nhất quán với PRD §3.1; markdownlint pass; flowchart giữ đúng business-logic level, không lẫn technical detail |
| Rủi ro / hạn chế | (a) Việc gộp 3 input-modality + AI processing vào 1 flow (BF-01) là quyết định granularity của AI, PO có thể muốn tách; (b) gen 1 lượt, chưa qua vòng elicitation/refinement tương tác với user (Phase 2/3 của skill được rút gọn do chạy trong quy trình `execute` tự động); (c) hành vi khi EU thoát giữa chừng lúc AI đang xử lý chưa được làm rõ trong flow |

## Checklist review cho BA/PO

- [ ] 6 flows phản ánh đúng 6 Epic trong UserStories.md, không thừa/thiếu process chính
- [ ] Đồng ý gộp 3 input-modality (ảnh/voice/text) vào 1 flow BF-01 (hay muốn tách riêng?)
- [ ] Đồng ý gộp Settings (ngôn ngữ + DailyGoal) vào 1 flow BF-04
- [ ] Decision diamonds phản ánh đúng business rules (BR3.2 re-prompt-only, BR7.2 empty-state DailyGoal)
- [ ] Actors table (EU / SYS / AI) đủ và đúng vai trò
- [ ] Xác nhận hành vi khi EU thoát giữa lúc AI đang xử lý (gap #3) — cần bổ sung flow hay để lại US Spec xử lý

Khi review xong: `approve DP-BF` hoặc `reject DP-BF "lý do"`.
