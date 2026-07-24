# Product Backlog

> Source: `docs/requirements/UserStories.md`
> Last synced: 2026-07-24

## Summary

### Status Count

| Total | ✔️ Done | 🔄 In Sprint | 🆕 Ready | 🚫 Blocked | 📋 Not Started |
| ----- | ------- | ------------ | -------- | ---------- | --------------- |
| 11    | 0       | 5            | 0        | 6          | 0                |

### Productivity

> Aggregate từ sprint-tracking files (chỉ US ✔️ Done) + `basic-design-tracking.md`. Chưa có US nào Done — số liệu dưới đây hiện chỉ phản ánh 6 artifacts Design Basic.

#### Summary

| Metric | Value |
| ------------------------------- | ---------- |
| Avg Est (h) — Traditional       | 15.3       |
| Avg Actual (h) — With AI        | 1.1        |
| **Avg Saving %**                | **92.4%**  |
| Total Est (h) — Traditional     | 92         |
| Total Actual (h) — With AI      | 6.5        |
| **Total Saving %**              | **92.93%** |

#### By Task Type

| Type         | Count | Avg Est (h) — Traditional | Avg Actual (h) — With AI | Avg Saving % | Why? |
| ------------ | ----- | -------------------------- | -------------------------- | ------------- | ---- |
| Design Basic | 6     | 15.3                       | 1.1                         | 92.4%         | Output theo template chuẩn (PRD/ARCH/DB/US/UIUX/BF), scope đã rõ qua elicitation — AI generate gần như toàn bộ nội dung, saving % cao. |

_(Chưa có US nào vào sprint nên chưa có dòng SPEC / API / BE / FE / TC / IT / E2E)_

#### AI Calibration by Task Type

| Type         | Avg AI Confidence % | Pass Rate % | Calibration Gap        |
| ------------ | -------------------- | ------------ | ----------------------- |
| Design Basic | 80%                   | 100%         | +20% (under-confident) |

---

## Backlog

> **Thứ tự (#)** = thứ tự tạo US (BA thêm mới → append xuống cuối). Không thay đổi sau khi đã tạo.
> **Depends On** = US phải hoàn thành trước. Dựa trên phân tích logic nghiệp vụ (data dependency).

| # | US-ID | Story | Epic | Priority | Status | Sprint | Depends On |
| - | ----- | ----- | ---- | -------- | ------ | ------ | ---------- |
| 1 | US-1.1 | Log bữa ăn bằng ảnh | Epic 1 | Must Have | 🔄 in-sprint | Sprint 1 | - |
| 2 | US-1.2 | Log bữa ăn bằng giọng nói | Epic 1 | Must Have | 🔄 in-sprint | Sprint 1 | - |
| 3 | US-1.3 | Log bữa ăn bằng nhập text | Epic 1 | Should Have | 🔄 in-sprint | Sprint 1 | - |
| 4 | US-2.1 | Xem kết quả AI bóc tách bữa ăn | Epic 2 | Must Have | 🚫 blocked | - | US-1.1 / US-1.2 / US-1.3 (any one) |
| 5 | US-2.2 | Sửa kết quả AI qua re-prompt | Epic 2 | Must Have | 🚫 blocked | - | US-2.1 |
| 6 | US-3.1 | Xem danh sách bữa ăn theo ngày | Epic 3 | Must Have | 🚫 blocked | - | US-2.1 |
| 7 | US-3.2 | Xem chi tiết bữa ăn | Epic 3 | Must Have | 🚫 blocked | - | US-3.1, US-2.2 |
| 8 | US-4.1 | Xem dashboard tiến độ dinh dưỡng | Epic 4 | Should Have | 🚫 blocked | - | US-2.1 |
| 9 | US-5.1 | Nhận gợi ý chủ động từ AI Coach | Epic 5 | Could Have | 🚫 blocked | - | US-4.1 |
| 10 | US-6.1 | Chuyển đổi ngôn ngữ ứng dụng | Epic 6 | Must Have | 🔄 in-sprint | Sprint 1 | - |
| 11 | US-6.2 | Thiết lập DailyGoal thủ công | Epic 6 | Should Have | 🔄 in-sprint | Sprint 1 | - |

---

### Ready to pick (🆕 ready)

_(Không còn US nào ở trạng thái ready — 5 US đã vào Sprint 1, 6 US còn lại đang blocked)_

### In Sprint

| # | US-ID | Story | Epic | Priority | Sprint | Depends On |
| - | ----- | ----- | ---- | -------- | ------ | ---------- |
| 1 | US-1.1 | Log bữa ăn bằng ảnh | Epic 1 | Must Have | Sprint 1 | - |
| 2 | US-1.2 | Log bữa ăn bằng giọng nói | Epic 1 | Must Have | Sprint 1 | - |
| 3 | US-1.3 | Log bữa ăn bằng nhập text | Epic 1 | Should Have | Sprint 1 | - |
| 10 | US-6.1 | Chuyển đổi ngôn ngữ ứng dụng | Epic 6 | Must Have | Sprint 1 | - |
| 11 | US-6.2 | Thiết lập DailyGoal thủ công | Epic 6 | Should Have | Sprint 1 | - |

> Chi tiết task breakdown: `docs/tasks/sprint-1/sprint-1-planning.md` | Tracking: `docs/tasks/sprint-1/sprint-1-tracking.md`

---

## Change Log

| Date       | Version | Description                                                          |
| ---------- | ------- | --------------------------------------------------------------------- |
| 2026-07-24 | 1.0     | Khởi tạo product-backlog.md từ UserStories.md — 11 US, 5 ready, 6 blocked |
| 2026-07-24 | 1.1     | Sprint 1 planning — 5 US ready chuyển sang 🔄 in-sprint (US-1.1, US-1.2, US-1.3, US-6.1, US-6.2) |
