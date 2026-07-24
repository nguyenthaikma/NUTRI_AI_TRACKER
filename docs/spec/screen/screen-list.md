# Screen List - NutriAITracker

## Document Information

- **Version**: 1.0
- **Date**: 2026-07-24
- **Author**: BA (AI-assisted)
- **Project**: NutriAITracker (Mobile - React Native/Expo, MVP client-only, Phase 1→3)

## Nguồn Dữ Liệu

- `docs/requirements/UserStories.md` — 6 Epics, 11 User Stories (US-1.1 → US-6.2)
- `docs/requirements/PRD.md` (v1.1) — FR1-FR10, §6.3 Core Screens and Views
- `docs/infra/system-architecture.md` (SAD v1.0) — §5.3 Component Diagram (UI Screens)

## Ghi Chú Phạm Vi

- Actor duy nhất trong hệ thống: **End User** (Người dùng cuối) — MVP không có role/actor khác (không admin, coach, family), không có đăng nhập/tài khoản (xem PRD §3.1, §5).
- Cột **Roles** luôn là `End User` cho toàn bộ screens vì đây là mobile app client-only, không phân quyền theo role.
- Camera chụp ảnh và Photo Library là native picker của hệ điều hành (qua `expo-image-picker`), không phải màn hình tự thiết kế riêng của app — không có SCR ID riêng, được note trong Function của màn hình gọi tới nó.
- Cột **Figma** để trống toàn bộ — dự án chưa cấu hình `FIGMA_API_KEY`/`FIGMA_FILE_KEY` trong `.env`. **Step 5 (Figma Enrichment) của skill `screen-list` đã bị bỏ qua** vì thiếu config này.

---

## Module: Ghi Nhận Bữa Ăn

| ID           | Module          | Screen name    | Function                                                                                                                                               | Roles    | US                     | Figma | Note                                                           |
| :----------- | :-------------- | :------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :------- | :--------------------- | :---- | :------------------------------------------------------------- |
| SCR_MEAL_001 | Ghi Nhận Bữa Ăn | LogMealHome    | Màn hình entry point để ghi nhận bữa ăn — chọn chụp ảnh (mở native camera), chọn ảnh từ thư viện (mở native picker), hoặc chuyển sang thu âm/nhập text | End User | US-1.1, US-1.2, US-1.3 |       | Camera/Photo Library là native picker, không phải screen riêng |
| SCR_MEAL_002 | Ghi Nhận Bữa Ăn | VoiceRecording | Trạng thái thu âm mô tả bữa ăn bằng giọng nói — hiển thị UI đang ghi âm, cho phép kết thúc hoặc hủy thu âm giữa chừng                                  | End User | US-1.2                 |       |                                                                |
| SCR_MEAL_003 | Ghi Nhận Bữa Ăn | TextMealInput  | Màn hình nhập mô tả bữa ăn bằng chữ, xác nhận gửi; ngăn gửi khi nội dung rỗng                                                                          | End User | US-1.3                 |       | Validation rỗng hiển thị inline trên cùng màn hình             |

---

## Module: Xử Lý AI & Sửa Kết Quả

| ID               | Module                 | Screen name         | Function                                                                                                                  | Roles    | US             | Figma | Note                                  |
| :--------------- | :--------------------- | :------------------ | :------------------------------------------------------------------------------------------------------------------------ | :------- | :------------- | :---- | :------------------------------------ |
| SCR_AI_001       | Xử Lý AI & Sửa Kết Quả | MealProcessing      | Trạng thái đang gửi ảnh/voice/text lên AI để xử lý bóc tách dinh dưỡng, hiển thị loading cho đến khi có kết quả           | End User | US-2.1         |       | Loading state                         |
| SCR_AI_001_Error | Xử Lý AI & Sửa Kết Quả | MealProcessingError | Trạng thái báo lỗi khi mất kết nối mạng hoặc AI không phản hồi — bữa ăn không được lưu cho đến khi xử lý thành công       | End User | US-2.1         |       | Error State                           |
| SCR_AI_002       | Xử Lý AI & Sửa Kết Quả | MealResult          | Hiển thị kết quả bóc tách của AI (tên món, Calories, Protein, Fat, Carbs, nhận xét); entry point để re-prompt sửa kết quả | End User | US-2.1, US-2.2 |       | Không có thao tác sửa tay từng chỉ số |
| SCR_AI_003       | Xử Lý AI & Sửa Kết Quả | RepromptInput       | Nhập mô tả bổ sung bằng chữ hoặc giọng nói để AI tính toán lại kết quả bóc tách                                           | End User | US-2.2         |       |                                       |

---

## Module: Lịch Sử Bữa Ăn

| ID                 | Module         | Screen name   | Function                                                                                                                                | Roles    | US     | Figma | Note                                    |
| :----------------- | :------------- | :------------ | :-------------------------------------------------------------------------------------------------------------------------------------- | :------- | :----- | :---- | :-------------------------------------- |
| SCR_HIST_001       | Lịch Sử Bữa Ăn | MealList      | Danh sách các bữa ăn đã ghi nhận, nhóm theo từng ngày                                                                                   | End User | US-3.1 |       |                                         |
| SCR_HIST_001_Empty | Lịch Sử Bữa Ăn | MealListEmpty | Trạng thái chưa có bữa ăn nào được ghi nhận                                                                                             | End User | US-3.1 |       | Empty State                             |
| SCR_HIST_002       | Lịch Sử Bữa Ăn | MealDetail    | Chi tiết một bữa ăn — tên món, chỉ số dinh dưỡng, ảnh đã chụp (nếu có), nhận xét của AI; entry point sang re-prompt (SCR_AI_003) để sửa | End User | US-3.2 |       | Không có thao tác sửa tay/xóa trực tiếp |

---

## Module: Dashboard Phân Tích

| ID                 | Module              | Screen name    | Function                                                                                                               | Roles    | US     | Figma | Note        |
| :----------------- | :------------------ | :------------- | :--------------------------------------------------------------------------------------------------------------------- | :------- | :----- | :---- | :---------- |
| SCR_DASH_001       | Dashboard Phân Tích | Dashboard      | Hiển thị tổng Calories/Macros đã nạp theo ngày/tuần/tháng so với DailyGoal, phân bổ theo bối cảnh sáng/trưa/tối/ăn vặt | End User | US-4.1 |       |             |
| SCR_DASH_001_Empty | Dashboard Phân Tích | DashboardEmpty | Trạng thái chưa cấu hình DailyGoal — không so sánh với mục tiêu không có thật                                          | End User | US-4.1 |       | Empty State |

---

## Module: AI Coach

| ID                  | Module   | Screen name  | Function                                                                 | Roles    | US     | Figma | Note        |
| :------------------ | :------- | :----------- | :----------------------------------------------------------------------- | :------- | :----- | :---- | :---------- |
| SCR_COACH_001       | AI Coach | AICoach      | Hiển thị gợi ý cá nhân hóa dựa trên xu hướng ăn uống dài hạn từ AI Coach | End User | US-5.1 |       |             |
| SCR_COACH_001_Empty | AI Coach | AICoachEmpty | Trạng thái chưa đủ dữ liệu bữa ăn tích lũy để phân tích xu hướng         | End User | US-5.1 |       | Empty State |

---

## Module: Settings

| ID               | Module   | Screen name   | Function                                                                                         | Roles    | US             | Figma | Note                                              |
| :--------------- | :------- | :------------ | :----------------------------------------------------------------------------------------------- | :------- | :------------- | :---- | :------------------------------------------------ |
| SCR_SETTINGS_001 | Settings | SettingsHome  | Màn hình Settings chính — chuyển đổi ngôn ngữ Việt/Anh; entry point sang DailyGoal Form          | End User | US-6.1, US-6.2 |       |                                                   |
| SCR_SETTINGS_002 | Settings | DailyGoalForm | Form nhập/chỉnh sửa DailyGoal (Calories, Protein, Fat, Carbs); ngăn lưu khi giá trị không hợp lệ | End User | US-6.2         |       | Validation lỗi hiển thị inline trên cùng màn hình |

---

## Change Log

| Version | Date       | Author | Changes                                                                                                                                                                                                 |
| :------ | :--------- | :----- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1.0     | 2026-07-24 | BA     | Khởi tạo Screen List từ UserStories.md v1.0 + PRD v1.1 + SAD v1.0 — 6 modules, 16 screens (bao gồm empty/error states). Figma Enrichment bị skip do thiếu `FIGMA_API_KEY`/`FIGMA_FILE_KEY` trong `.env` |
