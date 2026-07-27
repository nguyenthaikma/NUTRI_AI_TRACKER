# NutriAITracker Requirement Traceability Matrix

> Generated: 2026-07-25 | Nguồn: `docs/requirements/PRD.md` v1.1, `docs/requirements/UserStories.md` v1.0

## Requirement Information

| ReqID | Requirement Type | Description | Priority | Source |
| :--- | :--- | :--- | :--- | :--- |
| FR1 | Functional | Đa phương thức nhập liệu bữa ăn (ảnh/giọng nói/text) | High | PRD v1.1 §4 |
| FR9 | Functional | Đa ngôn ngữ (i18n) tiếng Việt + tiếng Anh | High | PRD v1.1 §4 |
| FR10 | Functional | Thiết lập DailyGoal thủ công | Medium | PRD v1.1 §4 |

## Functional Traceability

| ReqID | User Story | AC ID | Screen | API | DB | Trace Index | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| FR1 | US-1.1 | AC-1, AC-2, AC-3, AC-4, AC-5, AC-6 | SCR_MEAL_001 | N/A (client-only) | N/A (input tạm thời) | [trace-US-1.1.md](../trace-index/trace-US-1.1.md) | Spec Done, FE Done |
| FR1 | US-1.2 | AC-1, AC-2, AC-3, AC-4 | SCR_MEAL_001, SCR_MEAL_002 | N/A (client-only) | N/A (input tạm thời) | [trace-US-1.2.md](../trace-index/trace-US-1.2.md) | Spec Done, FE Done |
| FR1 | US-1.3 | AC-1, AC-2 | SCR_MEAL_001, SCR_MEAL_003 | N/A (client-only) | N/A (input tạm thời) | [trace-US-1.3.md](../trace-index/trace-US-1.3.md) | Spec Done, FE Done |
| FR9 | US-6.1 | AC-1, AC-2, AC-3 | SCR_SETTINGS_001 | N/A (client-only) | N/A (local storage key-value) | [trace-US-6.1.md](../trace-index/trace-US-6.1.md) | Spec Done, FE Done |
| FR10 | US-6.2 | AC-1, AC-2, AC-3, AC-4 | SCR_SETTINGS_001, SCR_SETTINGS_002 | N/A (client-only) | daily_goals | [trace-US-6.2.md](../trace-index/trace-US-6.2.md) | Spec Done, FE Done |

## Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2026-07-25 | 1.0 | Khởi tạo traceability overview sau khi approve US-1.1-SPEC, US-1.2-SPEC, US-1.3-SPEC, US-6.1-SPEC, US-6.2-SPEC (Sprint 1) | AI (approve flow) |
| 2026-07-26 | 1.1 | Cập nhật Status → `Spec Done, FE Done` cho cả 5 US sau khi approve toàn bộ FE task Sprint 1. Chưa US nào có test case hoặc manual IT — không AC nào được verify trên thiết bị thật | AI (approve flow) |
| 2026-07-27 | 1.2 | `CR-001-FE` approved → CR-001 closed. Refactor thuần error contract, **không** đổi AC ID / Screen / API / DB / Status của US-1.1 và US-1.2 → không cột nào trong bảng thay đổi. Chi tiết ở 2 trace index tương ứng | AI (approve flow) |
