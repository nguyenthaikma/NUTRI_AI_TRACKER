# NutriAITracker Error Message Catalog

> **Version**: 1.0 | **Date**: 2026-07-25
> **Nguồn**: Khởi tạo trong lúc viết US-spec cho Sprint 1 (US-1.1, US-1.2, US-1.3, US-6.1, US-6.2)

## 1. Overview

Tài liệu này quản lý tập trung toàn bộ error code dùng trong US-spec, UI, và (khi có) code. Mỗi US-spec khi viết Section 6 (Error Paths) phải reference code từ đây thay vì tự đặt message mới; nếu chưa có code phù hợp, thêm code mới vào Section 4 (Error List) tuân thủ convention ở Section 2.

> **Lưu ý riêng cho NutriAITracker (client-only MVP)**: Dự án **không có backend thuộc dự án** ở Phase 1→3 (ADR-002, `system-architecture.md`) và **không có đăng nhập/tài khoản** (ADR-008) — do đó:
>
> - Không có domain `AUTH` trong catalog này. Không US nào trong MVP cần error path liên quan auth/permission theo role.
> - Cột `HTTPStatus` không áp dụng theo nghĩa REST response (không có API của dự án) — ghi `N/A (client-only)` cho toàn bộ error hiện tại. Cột này giữ lại trong template để tái sử dụng nếu Phase 4 (backend ExpressJS) bổ sung API thật.
> - Lỗi trong catalog này là **error state hiển thị trên client** (RN/Expo) — ví dụ quyền truy cập thiết bị bị từ chối, thao tác local storage thất bại — không phải lỗi từ HTTP response.

## 2. Conventions

| Rule | Description |
| --- | --- |
| Code format | `DOMAIN-XXX` (ví dụ `MEAL-001`, `VAL-002`) |
| Unique | Không trùng code |
| Stable | Không đổi code sau khi đã dùng trong spec/UI |
| HTTPStatus mapping | `N/A (client-only)` — dự án không có API/backend riêng ở MVP (xem mục 1) |

## 3. Error Type Definition

| Type | Description |
| --- | --- |
| Validation | Sai dữ liệu input do người dùng nhập |
| Business | Vi phạm rule nghiệp vụ (permission thiết bị, trạng thái không hợp lệ) |
| System | Lỗi kỹ thuật không xác định / local storage |
| Integration | Lỗi tương tác với thiết bị (camera, microphone) hoặc dịch vụ ngoài (AI provider — dùng ở US-2.1) |

## 4. Error List

| Code | Name | Type | HTTPStatus | UserMessage | InternalMessage | TriggerCondition | UIBehavior | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SYS-001` | UNKNOWN_ERROR | System | N/A (client-only) | Đã có lỗi xảy ra, vui lòng thử lại | Unhandled exception trong local flow | Bất kỳ exception không được catch cụ thể ở màn hình nào | Hiển thị toast/banner lỗi chung, không chặn thao tác khác | Toàn ứng dụng (fallback) |
| `MEAL-001` | CAMERA_PERMISSION_DENIED | Integration | N/A (client-only) | Ứng dụng cần quyền truy cập Camera để chụp ảnh món ăn | `expo-image-picker` camera permission = denied | Người dùng chọn chụp ảnh nhưng đã từ chối quyền Camera (hệ điều hành) | Hiển thị thông báo + hướng dẫn mở Settings hệ điều hành để cấp quyền; không mở camera | SCR_MEAL_001 (US-1.1) |
| `MEAL-002` | PHOTO_LIBRARY_PERMISSION_DENIED | Integration | N/A (client-only) | Ứng dụng cần quyền truy cập Thư viện ảnh để chọn ảnh món ăn | `expo-image-picker` media library permission = denied | Người dùng chọn ảnh từ thư viện nhưng đã từ chối quyền (hệ điều hành) | Hiển thị thông báo + hướng dẫn mở Settings hệ điều hành; không mở thư viện ảnh | SCR_MEAL_001 (US-1.1) |
| `MEAL-003` | IMAGE_COMPRESSION_FAILED | System | N/A (client-only) | Không thể xử lý ảnh vừa chọn, vui lòng thử ảnh khác | `expo-image-manipulator` throw exception khi nén ảnh | Nén ảnh thất bại sau khi đã chụp/chọn thành công (ảnh lỗi định dạng, file corrupt) | Hiển thị thông báo lỗi; quay lại màn hình ghi nhận ban đầu, không tạo bữa ăn | SCR_MEAL_001 (US-1.1) |
| `MEAL-004` | MICROPHONE_PERMISSION_DENIED | Integration | N/A (client-only) | Ứng dụng cần quyền truy cập Microphone để ghi âm mô tả bữa ăn | `expo-av` audio recording permission = denied | Người dùng chọn thu âm nhưng đã từ chối quyền Microphone (hệ điều hành) | Hiển thị thông báo + hướng dẫn mở Settings hệ điều hành; không bắt đầu thu âm | SCR_MEAL_001 (US-1.2) |
| `MEAL-005` | AUDIO_RECORDING_FAILED | System | N/A (client-only) | Không thể ghi âm lúc này, vui lòng thử lại | `expo-av` throw exception trong lúc thu âm (lỗi hardware/OS) | Thu âm bị gián đoạn bởi lỗi hệ thống không phải do người dùng hủy | Hiển thị thông báo lỗi; quay lại màn hình ghi nhận ban đầu, không tạo bữa ăn | SCR_MEAL_002 (US-1.2) |
| `VAL-001` | MEAL_TEXT_DESCRIPTION_EMPTY | Validation | N/A (client-only) | Vui lòng nhập mô tả bữa ăn trước khi gửi | Input rỗng hoặc chỉ chứa khoảng trắng khi xác nhận gửi | Người dùng xác nhận gửi mô tả text mà không nhập nội dung | Hiển thị lỗi inline dưới ô nhập, disable nút gửi cho tới khi có nội dung hợp lệ | SCR_MEAL_003 (US-1.3) |
| `SETTINGS-001` | LOCALE_SAVE_FAILED | System | N/A (client-only) | Không thể lưu thiết lập ngôn ngữ, vui lòng thử lại | Local storage write exception khi lưu locale setting | Ghi giá trị locale vào local storage thất bại (hiếm — lỗi storage) | Hiển thị thông báo lỗi; giữ nguyên ngôn ngữ hiện tại (không đổi UI) | SCR_SETTINGS_001 (US-6.1) |
| `VAL-002` | DAILY_GOAL_INVALID_VALUE | Validation | N/A (client-only) | Giá trị phải là số và không được âm | Input không parse được thành số ≥ 0 cho 1 trong 4 field (Calories/Protein/Fat/Carbs) | Người dùng nhập giá trị âm hoặc không phải số cho Calories/Protein/Fat/Carbs | Hiển thị lỗi inline dưới field tương ứng, disable nút lưu cho tới khi tất cả field hợp lệ | SCR_SETTINGS_002 (US-6.2) |
| `SETTINGS-002` | DAILY_GOAL_SAVE_FAILED | System | N/A (client-only) | Không thể lưu mục tiêu dinh dưỡng, vui lòng thử lại | Local storage write exception khi lưu/cập nhật `daily_goals` | Ghi giá trị DailyGoal vào `expo-sqlite` thất bại (hiếm — lỗi storage/DB) | Hiển thị thông báo lỗi; giữ nguyên form với giá trị vừa nhập để người dùng thử lưu lại | SCR_SETTINGS_002 (US-6.2) |

## 5. Client Error Handling Contract

> Thay cho "API Response Contract" (không áp dụng — client-only). Đây là hình dạng object lỗi dùng nội bộ trong RN app để map code → message hiển thị.

```json
{
  "code": "MEAL-001",
  "message": "Ứng dụng cần quyền truy cập Camera để chụp ảnh món ăn"
}
```

## 6. Usage Guidelines

- US-spec luôn reference `Code` từ catalog này ở Section 6 (Error Paths) — không tự tạo message mới trong spec.
- FE map theo `Code` (constants/enum), không hardcode `UserMessage` rải rác nhiều nơi trong code.
- QA thiết kế test case theo `Code` (mỗi code ≥ 1 test case negative).
- Không tạo domain `AUTH` — MVP không có đăng nhập/tài khoản (ADR-008). Nếu Phase 4 bổ sung auth, tạo domain mới lúc đó.

## 7. Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-25 | Khởi tạo catalog khi viết US-spec cho US-1.1, US-1.2, US-1.3, US-6.1, US-6.2 (Sprint 1) — 10 error code, không có domain AUTH (MVP không có đăng nhập) | AI (business-analyst) |
