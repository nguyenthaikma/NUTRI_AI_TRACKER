# Error Catalog Index

> Quick index — xem chi tiết đầy đủ tại `docs/common/error-catalog.md`. Không có domain `AUTH` (MVP không có đăng nhập, ADR-008). Không có HTTPStatus thật (client-only, ADR-002).

| Code | Name | Type | Dùng ở US |
| --- | --- | --- | --- |
| `SYS-001` | UNKNOWN_ERROR | System | Toàn ứng dụng (fallback) |
| `MEAL-001` | CAMERA_PERMISSION_DENIED | Integration | US-1.1 |
| `MEAL-002` | PHOTO_LIBRARY_PERMISSION_DENIED | Integration | US-1.1 |
| `MEAL-003` | IMAGE_COMPRESSION_FAILED | System | US-1.1 |
| `MEAL-004` | MICROPHONE_PERMISSION_DENIED | Integration | US-1.2 |
| `MEAL-005` | AUDIO_RECORDING_FAILED | System | US-1.2 |
| `VAL-001` | MEAL_TEXT_DESCRIPTION_EMPTY | Validation | US-1.3 |
| `SETTINGS-001` | LOCALE_SAVE_FAILED | System | US-6.1 |
| `VAL-002` | DAILY_GOAL_INVALID_VALUE | Validation | US-6.2 |
| `SETTINGS-002` | DAILY_GOAL_SAVE_FAILED | System | US-6.2 |
