# Product Backlog

> Source: `docs/requirements/UserStories.md`
> Last synced: 2026-07-24

## Summary

| Total | ✔️ Done | 🔄 In Sprint | 🆕 Ready | 🚫 Blocked | 📋 Not Started |
| --- | --- | --- | --- | --- | --- |
| 11 | 5 | 0 | 4 | 2 | 0 |

### AI Productivity _(Tất cả sprint completed tasks + Design Basic artifacts có data)_

> Last updated: 2026-07-27 — Sprint 1 (10 tasks) + Design Basic (6 artifacts) = 16 items

| Metric | Value |
| --- | --- |
| Avg Est (h) — Traditional | 7.0h |
| Avg Actual (h) — With AI | 1.2h |
| **Avg Saving %** | **31.5%** |
| Total Est — Traditional | 14.1 md ~ 0.7 mm |
| Total Actual — With AI | 2.4 md ~ 0.1 mm |
| **Total Saving %** | **83.1%** |

### By Task Type

| Type | Count | Avg Est (h) — Traditional | Avg Actual (h) — With AI | Avg Saving % | Why? |
| --- | --- | --- | --- | --- | --- |
| Design Basic | 6 | 15.3h | 1.1h | 92.9% | Output theo template chuẩn (PRD/ARCH/DB/US/UIUX/BF), scope đã rõ qua elicitation — AI generate gần như toàn bộ nội dung, saving % cao. |
| SPEC | 5 | 1.1h | 2h | -81.8% | - |
| FE | 5 | 3h | 0.5h | 83.3% | - |

### AI Calibration by Task Type

| Type | Avg AI Confidence % | Pass Rate % | Calibration Gap |
| --- | --- | --- | --- |
| Design Basic | 79.7% | 100% | -20.3% (under-confident) |
| SPEC | 72% | 100% | -28% (AI underconfident) |
| FE | 77% | 100% | -23% (AI underconfident) |

---

## Backlog

> **Thứ tự (#)** = thứ tự tạo US (BA thêm mới → append xuống cuối). Không thay đổi sau khi đã tạo.
> **Depends On** = US phải hoàn thành trước. Dựa trên phân tích logic nghiệp vụ (data dependency).

| # | US-ID | Story | Epic | Priority | Status | Sprint | Depends On |
| - | ----- | ----- | ---- | -------- | ------ | ------ | ---------- |
| 1 | US-1.1 | Log bữa ăn bằng ảnh | Epic 1 | Must Have | ✔️ done | Sprint 1 | - |
| 2 | US-1.2 | Log bữa ăn bằng giọng nói | Epic 1 | Must Have | ✔️ done | Sprint 1 | - |
| 3 | US-1.3 | Log bữa ăn bằng nhập text | Epic 1 | Should Have | ✔️ done | Sprint 1 | - |
| 4 | US-2.1 | Xem kết quả AI bóc tách bữa ăn | Epic 2 | Must Have | 🆕 ready | - | US-1.1 / US-1.2 / US-1.3 (any one) |
| 5 | US-2.2 | Sửa kết quả AI qua re-prompt | Epic 2 | Must Have | 🆕 ready | - | US-2.1 |
| 6 | US-3.1 | Xem danh sách bữa ăn theo ngày | Epic 3 | Must Have | 🆕 ready | - | US-2.1 |
| 7 | US-3.2 | Xem chi tiết bữa ăn | Epic 3 | Must Have | 🚫 blocked | - | US-3.1, US-2.2 |
| 8 | US-4.1 | Xem dashboard tiến độ dinh dưỡng | Epic 4 | Should Have | 🆕 ready | - | US-2.1 |
| 9 | US-5.1 | Nhận gợi ý chủ động từ AI Coach | Epic 5 | Could Have | 🚫 blocked | - | US-4.1 |
| 10 | US-6.1 | Chuyển đổi ngôn ngữ ứng dụng | Epic 6 | Must Have | ✔️ done | Sprint 1 | - |
| 11 | US-6.2 | Thiết lập DailyGoal thủ công | Epic 6 | Should Have | ✔️ done | Sprint 1 | - |

---

### Ready to pick (🆕 ready)

| # | US-ID | Story | Epic | Priority | Depends On | Ghi chú |
| - | ----- | ----- | ---- | -------- | ---------- | ------- |
| 4 | US-2.1 | Xem kết quả AI bóc tách bữa ăn | Epic 2 | Must Have | US-1.1 / US-1.2 / US-1.3 (any one) | Dependency đã thoả — cả 3 US input đều done |
| 5 | US-2.2 | Sửa kết quả AI qua re-prompt | Epic 2 | Must Have | US-2.1 | Mở `ready` để đưa vào Sprint 2; dependency giữ ở **tầng task** — task khởi tạo `🚫 blocked`, unblock khi `US-2.1-FE` done |
| 6 | US-3.1 | Xem danh sách bữa ăn theo ngày | Epic 3 | Must Have | US-2.1 | Như trên |
| 8 | US-4.1 | Xem dashboard tiến độ dinh dưỡng | Epic 4 | Should Have | US-2.1 | Như trên |

> US-2.2 / US-3.1 / US-4.1 được mở `🆕 ready` có chủ đích để `/sprint-plan` đưa được vào Sprint 2 —
> cùng cách Sprint 1 xử lý `FOUND-RN-SETUP`: thứ tự thật nằm ở dependency tầng task, không phải tầng backlog.

### In Sprint

_(Chưa có — Sprint 1 đã đóng, Sprint 2 chưa chạy `/sprint-plan`)_

### Completed

| # | US-ID | Story | Epic | Priority | Sprint |
| - | ----- | ----- | ---- | -------- | ------ |
| 1 | US-1.1 | Log bữa ăn bằng ảnh | Epic 1 | Must Have | Sprint 1 |
| 2 | US-1.2 | Log bữa ăn bằng giọng nói | Epic 1 | Must Have | Sprint 1 |
| 3 | US-1.3 | Log bữa ăn bằng nhập text | Epic 1 | Should Have | Sprint 1 |
| 10 | US-6.1 | Chuyển đổi ngôn ngữ ứng dụng | Epic 6 | Must Have | Sprint 1 |
| 11 | US-6.2 | Thiết lập DailyGoal thủ công | Epic 6 | Should Have | Sprint 1 |

> ⚠️ 5 US trên done ở mức **code + review**, không có US nào được verify trên thiết bị thật —
> 10 task TC/IT của Sprint 1 đã bị bỏ (`⏭️ skipped`, quyết định PM 2026-07-27).
>
> Chi tiết task breakdown: `docs/tasks/sprint-1/sprint-1-planning.md` | Tracking: `docs/tasks/sprint-1/sprint-1-tracking.md`

---

## Change Log

| Date | Version | Description |
| --- | --- | --- |
| 2026-07-24 | 1.0 | Khởi tạo product-backlog.md từ UserStories.md — 11 US, 5 ready, 6 blocked |
| 2026-07-24 | 1.1 | Sprint 1 planning — 5 US ready chuyển sang 🔄 in-sprint (US-1.1, US-1.2, US-1.3, US-6.1, US-6.2) |
| 2026-07-27 | 1.2 | **Sprint 1 closed** — 5 US `🔄 in-sprint` → `✔️ done`. Mở 4 US cho Sprint 2: US-2.1 (dependency đã thoả) + US-2.2/US-3.1/US-4.1 (`🚫 blocked` → `🆕 ready`, dependency chuyển xuống tầng task). Thêm section Completed. |
