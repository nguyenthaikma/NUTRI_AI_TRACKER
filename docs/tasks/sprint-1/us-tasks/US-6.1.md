# US-6.1: Chuyển đổi ngôn ngữ ứng dụng — S

> Sprint: Sprint 1 | Epic: Epic 6 — Settings

| ID | Task | Type | Mode | Status | Reviewer | AI Confidence % | Review Result | Est(h) | Actual(h) | Saving% | Started | Completed | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US-6.1-SPEC | US Specification | Spec | AI | ✔️ done | Nguyen Hong Thai | 🟡 70% | pass_first | 0.5 | 2 | -300.0% | 2026-07-25 | 2026-07-25 | Output: `docs/spec/US-spec/US-6.1_spec.md` — approved |
| US-6.1-FE | Frontend implementation (RN, i18n) | Code | AI | ✔️ done | Nguyen Hong Thai | 🟡 80% | pass_first | 3 | 0.5 | 83.3% | 2026-07-26 | 2026-07-26 | Output: `docs/tasks/sprint-1/reviews/US-6.1-FE-output.md`. Feature module `settings` mới (SCR_SETTINGS_001) + persist locale qua `expo-sqlite/kv-store` (không thêm dependency) + entry point ⚙️ trên SCR_MEAL_001. Static gates pass (lint/format/typecheck/bundle); Phase 8 device verify bàn giao `US-6.1-IT`. 2026-07-26 approve: (1) ngôn ngữ mặc định lần đầu chốt = **tiếng Việt cố định** → spec v1.1 §10 + code sửa theo (bỏ `detectDeviceLocale`); (2) nhãn option dịch theo locale — chấp nhận, chưa ghi vào spec. Code ↔ spec đồng bộ về default language |
| US-6.1-TC | Testcase design (design-it skill) | Test | AI | ⏭️ skipped | - | - | - | 0.5 | - | - | - | - | ⏭️ Bỏ theo quyết định PM 2026-07-27: MVP không đầu tư test (ADR-009), TC manual chỉ có giá trị nếu có người chạy — mà IT cũng bị bỏ. (was: Output: `test/testcase/sprint-1/IT/US-6.1_it.md`. Unblocked 2026-07-26 (US-6.1-FE ✔️ done)) |
| US-6.1-IT | Integration test execution | Test | Manual | ⏭️ skipped | - | N/A (manual) | - | 1 | - | - | - | - | ⏭️ Bỏ theo quyết định PM 2026-07-27. ⚠️ Hệ quả: AC của US này KHÔNG được verify trên device thật, không có lưới an toàn nào khác (ADR-009 — không automated test). (was: -) |
