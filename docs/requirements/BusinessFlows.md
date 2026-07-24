# Business Flows — NutriAITracker

> **Version**: 1.0 | **Date**: 2026-07-24 | **Status**: Draft
> **Nguồn**: PRD v1.1 + UserStories v1.0
> **Notation**: Mermaid flowchart (TD = top-down)

---

## Actors & System

| Actor | Ký hiệu | Vai trò |
| ----- | ------- | ------- |
| Người dùng cuối | EU | Actor duy nhất trong MVP — tự ghi nhận, xem, và chỉnh sửa dữ liệu bữa ăn của chính mình. Không có admin/coach/family, không có đăng nhập/tài khoản (PRD §3.1) |
| Hệ thống (App) | SYS | Ứng dụng mobile (React Native/Expo) — xử lý logic nghiệp vụ, lưu trữ dữ liệu local, tổng hợp dashboard, sinh gợi ý AI Coach |
| Dịch vụ AI (Gemini/OpenAI) | AI | External system — bóc tách thông tin dinh dưỡng từ ảnh/voice/text, tính lại kết quả khi có re-prompt (PRD FR2) |

---

## BF-01: Ghi Nhận Bữa Ăn Đa Phương Thức

**Nguồn**: FR1, FR2, FR4 | **US**: US-1.1, US-1.2, US-1.3, US-2.1
**Mô tả**: Người dùng ghi nhận một bữa ăn bằng ảnh, giọng nói, hoặc text; hệ thống gửi dữ liệu cho AI bóc tách macro và lưu kết quả lại trên thiết bị.

```mermaid
flowchart TD
    A([EU muốn ghi nhận bữa ăn]) --> B{Chọn phương thức nhập liệu}
    B -- Ảnh --> C1[Chụp ảnh hoặc chọn ảnh từ thư viện]
    B -- Giọng nói --> C2[Thu âm mô tả bữa ăn]
    B -- Text --> C3[Nhập mô tả bằng chữ]
    C1 --> D{Có xác nhận đầu vào?}
    C2 --> D
    C3 --> D
    D -- Không / Hủy --> Z1([Quay lại màn hình ghi nhận ban đầu])
    D -- Có --> E[Hệ thống nén ảnh nếu đầu vào là ảnh]
    E --> F[Hệ thống gửi dữ liệu cho Dịch vụ AI để bóc tách macro]
    F --> G{AI xử lý thành công?}
    G -- Không --> H[Hệ thống thông báo không thể xử lý bữa ăn lúc này]
    H --> Z2([Kết thúc — bữa ăn không được lưu])
    G -- Có --> I[Hệ thống hiển thị tên món, Calories/Protein/Fat/Carbs, và nhận xét AI]
    I --> J[Hệ thống lưu bữa ăn vào thiết bị]
    J --> Z3([Kết thúc — bữa ăn đã được ghi nhận])
```

---

## BF-02: Sửa Kết Quả AI Qua Re-prompt

**Nguồn**: FR3 | **US**: US-2.2
**Mô tả**: Khi kết quả bóc tách của AI sai, người dùng mô tả lại bằng chữ hoặc giọng nói để AI tính toán lại; MVP không cung cấp thao tác sửa tay trực tiếp từng chỉ số.

```mermaid
flowchart TD
    A([EU đang xem kết quả bóc tách của một bữa ăn]) --> B{Kết quả có đúng không?}
    B -- Đúng --> Z1([Kết thúc — giữ nguyên kết quả])
    B -- Sai --> C[EU mô tả lại bữa ăn bằng chữ hoặc giọng nói]
    C --> D[Hệ thống gửi mô tả bổ sung cho Dịch vụ AI để tính lại]
    D --> E{AI tính lại thành công?}
    E -- Không --> F[Hệ thống thông báo không thể xử lý lại lúc này]
    F --> B
    E -- Có --> G[Hệ thống cập nhật tên món và chỉ số dinh dưỡng mới]
    G --> Z2([Kết thúc — bữa ăn được cập nhật])
```

---

## BF-03: Xem Lịch Sử Bữa Ăn

**Nguồn**: FR5, FR6 | **US**: US-3.1, US-3.2
**Mô tả**: Người dùng xem lại danh sách bữa ăn theo ngày và chi tiết từng bữa ăn đã ghi nhận; việc chỉnh sửa chỉ có thể thực hiện qua luồng re-prompt (BF-02).

```mermaid
flowchart TD
    A([EU mở màn hình lịch sử bữa ăn]) --> B{Đã có bữa ăn nào được ghi nhận?}
    B -- Chưa --> C[Hệ thống hiển thị trạng thái chưa có dữ liệu]
    C --> Z1([Kết thúc])
    B -- Rồi --> D[Hệ thống hiển thị danh sách bữa ăn nhóm theo ngày]
    D --> E{EU chọn xem một bữa ăn cụ thể?}
    E -- Không --> Z2([Kết thúc — duyệt danh sách])
    E -- Có --> F[Hệ thống hiển thị chi tiết: món ăn, macro, ảnh, nhận xét AI]
    F --> G{EU muốn sửa thông tin dinh dưỡng?}
    G -- Có --> H[Chuyển sang luồng Sửa Kết Quả AI Qua Re-prompt — xem BF-02]
    G -- Không --> Z3([Kết thúc — xem xong chi tiết])
```

---

## BF-04: Thiết Lập Settings — Ngôn Ngữ & DailyGoal

**Nguồn**: FR9, FR10 | **US**: US-6.1, US-6.2
**Mô tả**: Người dùng cấu hình ngôn ngữ hiển thị của ứng dụng và mục tiêu dinh dưỡng hằng ngày (`DailyGoal`) dùng để so sánh tiến độ trên Dashboard (BF-05).

```mermaid
flowchart TD
    A([EU mở màn hình Settings]) --> B{Muốn thay đổi gì?}
    B -- Ngôn ngữ --> C[EU chọn tiếng Việt hoặc tiếng Anh]
    C --> D[Hệ thống áp dụng ngôn ngữ mới cho toàn bộ giao diện]
    D --> Z1([Kết thúc])
    B -- DailyGoal --> E[EU nhập Calories, Protein, Fat, Carbs mong muốn]
    E --> F{Giá trị nhập hợp lệ?}
    F -- Không --> G[Hệ thống ngăn lưu và yêu cầu nhập lại]
    G --> E
    F -- Có --> H[Hệ thống lưu DailyGoal mới]
    H --> Z2([Kết thúc — DailyGoal áp dụng cho Dashboard từ thời điểm cập nhật])
```

---

## BF-05: Dashboard Phân Tích Dài Hạn

**Nguồn**: FR7 | **US**: US-4.1
**Mô tả**: Người dùng xem tổng hợp Calories/Macros đã nạp theo ngày, tuần, hoặc tháng so với `DailyGoal` đã thiết lập (BF-04).

```mermaid
flowchart TD
    A([EU mở Dashboard]) --> B{Đã thiết lập DailyGoal chưa?}
    B -- Chưa --> C[Hệ thống hiển thị trạng thái chưa cấu hình mục tiêu]
    C --> Z1([Kết thúc — gợi ý sang BF-04 để thiết lập DailyGoal])
    B -- Rồi --> D[EU chọn khung thời gian: ngày / tuần / tháng]
    D --> E[Hệ thống tổng hợp Calories/Macros từ các bữa ăn đã log trong khung thời gian]
    E --> F[Hệ thống phân bổ dữ liệu theo bối cảnh bữa ăn: sáng/trưa/tối/snack]
    F --> G[Hệ thống hiển thị tiến độ so với DailyGoal]
    G --> Z2([Kết thúc])
```

---

## BF-06: AI Coach — Gợi Ý Chủ Động

**Nguồn**: FR8 | **US**: US-5.1
**Mô tả**: AI Coach phân tích xu hướng ăn uống dài hạn (nhiều ngày/tuần) từ dữ liệu bữa ăn đã log để chủ động đưa ra gợi ý cá nhân hóa cho người dùng.

```mermaid
flowchart TD
    A([EU mở màn hình AI Coach]) --> B{Đã có đủ dữ liệu bữa ăn tích lũy nhiều ngày?}
    B -- Chưa đủ --> C[Hệ thống thông báo cần thêm dữ liệu]
    C --> Z1([Kết thúc])
    B -- Đủ --> D[Hệ thống phân tích xu hướng dài hạn từ dữ liệu bữa ăn đã log]
    D --> E[Hệ thống sinh gợi ý cá nhân hóa dựa trên xu hướng, không dựa vào một ngày đơn lẻ]
    E --> F[Hệ thống hiển thị gợi ý cho EU]
    F --> Z2([Kết thúc])
```

---

## Summary

| ID | Flow | Actors | Triggers | Kết quả |
| -- | ---- | ------ | -------- | ------- |
| BF-01 | Ghi Nhận Bữa Ăn Đa Phương Thức | EU, SYS, AI | EU muốn ghi nhận một bữa ăn mới | Bữa ăn được bóc tách macro bởi AI và lưu lại trên thiết bị |
| BF-02 | Sửa Kết Quả AI Qua Re-prompt | EU, SYS, AI | EU xác định kết quả AI bóc tách sai | Bữa ăn được cập nhật với kết quả tính lại từ AI |
| BF-03 | Xem Lịch Sử Bữa Ăn | EU, SYS | EU muốn xem lại các bữa ăn đã log | Danh sách theo ngày và/hoặc chi tiết bữa ăn được hiển thị |
| BF-04 | Thiết Lập Settings — Ngôn Ngữ & DailyGoal | EU, SYS | EU muốn đổi ngôn ngữ hoặc mục tiêu dinh dưỡng | Ngôn ngữ hiển thị hoặc DailyGoal được cập nhật |
| BF-05 | Dashboard Phân Tích Dài Hạn | EU, SYS | EU muốn xem tiến độ dinh dưỡng dài hạn | Tiến độ Calories/Macros so với DailyGoal được hiển thị theo khung thời gian |
| BF-06 | AI Coach — Gợi Ý Chủ Động | EU, SYS | EU mở màn hình AI Coach | Gợi ý cá nhân hóa dựa trên xu hướng dài hạn được hiển thị |

---

## Change Log

| Version | Date | Author | Changes |
| ------- | ---------- | ------ | ------- |
| 1.0 | 2026-07-24 | BA | Initial creation — 6 business flows suy ra từ PRD v1.1 (FR1–FR10) và UserStories v1.0 (6 Epics, 11 stories) |
