# DP-UIUX Output — UI/UX Screen List & Wireframes

## Summary

Đã tạo Screen List document tại `docs/spec/screen/screen-list.md`, map toàn bộ 11 User Stories (US-1.1 → US-6.2) sang các màn hình mobile (React Native/Expo, client-only MVP).

- **Nguồn**: `docs/requirements/UserStories.md` (v1.0), `docs/requirements/PRD.md` (v1.1), `docs/infra/system-architecture.md` (SAD v1.0)
- **Output**: `docs/spec/screen/screen-list.md`
- **6 modules** (1 per Epic): Ghi Nhận Bữa Ăn, Xử Lý AI & Sửa Kết Quả, Lịch Sử Bữa Ăn, Dashboard Phân Tích, AI Coach, Settings
- **16 screens** — 10 màn hình chính + 6 empty/error states suy ra trực tiếp từ AC (không suy diễn ngoài spec):
  - `MealProcessingError` ← US-2.1 AC-2 (mất mạng / AI không phản hồi)
  - `MealListEmpty` ← US-3.1 AC-2 (chưa có bữa ăn)
  - `DashboardEmpty` ← US-4.1 AC-2 (chưa cấu hình DailyGoal)
  - `AICoachEmpty` ← US-5.1 AC-2 (chưa đủ dữ liệu)
- **Coverage**: 11/11 US đều map được ít nhất 1 screen — không có US nào bị bỏ sót.
- **Roles**: toàn bộ = `End User` (actor duy nhất của MVP, không có phân quyền).
- **Figma Enrichment (Step 5 của skill)**: đã **bỏ qua** vì `.env` chưa có `FIGMA_API_KEY`/`FIGMA_FILE_KEY`. Cột Figma để trống toàn bộ — cần chạy lại `figma-spec` Bulk Mode sau khi có config.
- Markdownlint: pass, 0 issues.

## Compliance Gate Results

N/A — task này không thuộc BE/FE/CODE nên không áp dụng Compliance Gate (Section 3.5 của skill `execute`) hay TDD GREEN Validation (Section 3.6). Đây là basic-design artifact (BA output), không sinh code.

## AI Confidence Report

| Hạng mục | Đánh giá |
| --- | --- |
| Traceability US → Screen | Cao — mọi US và AC (kể cả AC lỗi/empty state) đều được trace tường minh, không có suy diễn ngoài nguồn dữ liệu |
| Cấu trúc & format | Cao — theo đúng template skill `screen-list`, pass markdownlint |
| Rủi ro chính | Chưa có Figma/wireframe trực quan (do thiếu API config) — Screen List mới dừng ở mức bảng mô tả chức năng, chưa có visual layout |
| Rủi ro phụ | Ranh giới một số screen (VD: `VoiceRecording` là screen riêng hay overlay trên `LogMealHome`) mang tính giả định hợp lý từ AC, cần BA/UX xác nhận lại khi có wireframe |

**AI Confidence**: 75%

## Next steps đề xuất cho reviewer (BA / UX)

1. Xác nhận ranh giới màn hình (đặc biệt các state overlay như `VoiceRecording`, `MealProcessing`) có đúng ý định UX không.
2. Bổ sung `FIGMA_API_KEY` / `FIGMA_FILE_KEY` vào `.env` nếu có thiết kế Figma, sau đó chạy lại `figma-spec` Bulk Mode để enrich cột Figma.
3. Approve hoặc reject kèm feedback qua `approve DP-UIUX` / `reject DP-UIUX`.
