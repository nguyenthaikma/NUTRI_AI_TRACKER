# US-1.2 - Log bữa ăn bằng giọng nói Specification

> **Epic**: Epic 1 — Ghi Nhận Bữa Ăn | **Priority**: Must Have | **Complexity**: Medium | **Chain**: E (UI-Only)
> **Traceability**: FR1 (PRD v1.1) | BF-01 (BusinessFlows.md) | SCR_MEAL_001, SCR_MEAL_002 (screen-list.md)

## 1. Overview

Người dùng cuối ghi nhận một bữa ăn bằng cách thu âm một đoạn mô tả bằng giọng nói. Hệ thống ghi nhận đoạn thu âm làm đầu vào và chuyển sang bước xử lý AI bóc tách dinh dưỡng, giúp người dùng ghi nhận bữa ăn nhanh chóng mà không cần gõ chữ hoặc chụp ảnh.

> **Dependency**: Kết quả bóc tách dinh dưỡng từ bản ghi âm này thuộc US-2.1 (Xem kết quả AI bóc tách bữa ăn) — US-2.1 hiện `🚫 blocked` trong backlog, chưa vào sprint. Spec này chỉ bao phủ tới bước bản ghi âm đã sẵn sàng chuyển giao cho US-2.1.

## 2. Business Rules

| ID | Rule |
| --- | --- |
| BR-US1.2-1 | Hủy thao tác thu âm giữa chừng không tạo bữa ăn mới và không lưu lại bản ghi âm dở dang. |
| BR-US1.2-2 | Bản ghi âm chỉ là đầu vào tạm thời (in-memory) — bữa ăn chỉ được xem là đã ghi nhận thành công sau khi US-2.1 xử lý AI thành công; US-1.2 không tự lưu bữa ăn vào cơ sở dữ liệu. |

## 3. Actor & Participant

### Actors

| Name | Type | Description |
| --- | --- | --- |
| Người dùng cuối | Primary | Actor duy nhất của MVP — thu âm mô tả bữa ăn bằng giọng nói (PRD §3.1) |
| Microphone (OS) | External | Native audio recording API của hệ điều hành (iOS/Android), truy cập qua `expo-av` |

### Participants

| Name | Layer | Responsibility |
| --- | --- | --- |
| `[SCR_MEAL_001] LogMealHome` | Boundary | Entry point — người dùng chọn phương thức "Giọng nói" để chuyển sang SCR_MEAL_002 |
| `[SCR_MEAL_002] VoiceRecording` | Boundary | Màn hình trạng thái thu âm — hiển thị UI đang ghi âm, cho phép kết thúc hoặc hủy |
| `MealVoiceCaptureService` | Service | Điều khiển vòng đời thu âm (start/stop/cancel), chuyển bản ghi âm sang luồng xử lý US-2.1 |

> Không có participant `Database` — US này không ghi dữ liệu xuống `expo-sqlite`/`expo-file-system` lâu dài; bản ghi âm chỉ tồn tại tạm trong bộ nhớ ứng dụng cho tới khi US-2.1 xử lý xong (Xem BR-US1.2-2).

## 4. Preconditions

- Ứng dụng đã được cài đặt và mở tới màn hình Ghi Nhận Bữa Ăn (`SCR_MEAL_001`).
- Không yêu cầu đăng nhập/tài khoản — MVP không có cơ chế auth (ADR-008, BR4.3).
- Thiết bị có microphone khả dụng.

## 5. Main Flow (Happy Path)

1. Người dùng mở màn hình Ghi Nhận Bữa Ăn (`SCR_MEAL_001` — LogMealHome) và chọn phương thức nhập liệu bằng giọng nói, chuyển sang `SCR_MEAL_002` (VoiceRecording).
2. Hệ thống hiển thị trạng thái sẵn sàng thu âm tại `SCR_MEAL_002`.
3. Người dùng bắt đầu thu âm một đoạn mô tả bữa ăn bằng giọng nói.
4. Người dùng kết thúc thu âm khi đã mô tả xong.
5. Hệ thống nhận đoạn ghi âm vừa hoàn tất làm đầu vào cho bữa ăn đang ghi nhận.
6. Hệ thống chuyển đoạn ghi âm sang luồng xử lý AI bóc tách dinh dưỡng (US-2.1).

Kết thúc: Bản ghi âm sẵn sàng làm đầu vào cho bước xử lý AI (US-2.1); chưa có bữa ăn nào được lưu vào cơ sở dữ liệu tại thời điểm này (Xem BR-US1.2-2).

## 6. Error Paths

> Không có error path liên quan auth/permission theo role — MVP không có đăng nhập/tài khoản (ADR-008, xem `error-catalog.md` mục 1).

| Condition | ErrorID | Description |
| --- | --- | --- |
| Người dùng từ chối cấp quyền truy cập Microphone khi bắt đầu thu âm | [MEAL-004](../../common/error-catalog.md) | Hiển thị thông báo yêu cầu quyền + hướng dẫn mở Settings hệ điều hành; không bắt đầu thu âm, không tạo bữa ăn |
| Thu âm bị gián đoạn bởi lỗi hệ thống/hardware (không phải người dùng chủ động hủy) | [MEAL-005](../../common/error-catalog.md) | Hiển thị thông báo lỗi; quay lại màn hình Ghi Nhận Bữa Ăn ban đầu, không tạo bữa ăn |
| Lỗi hệ thống không xác định khác trong quá trình thu âm | [SYS-001](../../common/error-catalog.md) | Hiển thị thông báo lỗi chung; quay lại màn hình Ghi Nhận Bữa Ăn ban đầu, không tạo bữa ăn |

## 7. Sequence Diagram

```mermaid
sequenceDiagram
    actor EU as Người dùng cuối
    participant HOME as [SCR_MEAL_001] LogMealHome
    participant REC as [SCR_MEAL_002] VoiceRecording
    participant OS as Microphone (OS)
    participant SVC as MealVoiceCaptureService

    EU->>HOME: Chọn phương thức "Giọng nói"
    HOME->>REC: Chuyển sang màn hình thu âm
    EU->>REC: Bắt đầu thu âm
    REC->>OS: Yêu cầu quyền + bắt đầu ghi âm
    alt Quyền truy cập bị từ chối
        OS-->>REC: Permission denied
        REC-->>EU: Hiển thị MEAL-004
    else Người dùng hủy giữa chừng
        EU->>REC: Hủy thu âm
        REC-->>EU: Quay lại SCR_MEAL_001, không tạo bữa ăn
    else Lỗi hardware/hệ thống giữa chừng
        OS-->>REC: Lỗi ghi âm
        REC-->>EU: Hiển thị MEAL-005
    else Thu âm thành công
        EU->>REC: Kết thúc thu âm
        REC->>SVC: Gửi bản ghi âm
        SVC-->>REC: Xác nhận đã nhận
        REC->>SVC: Chuyển bản ghi âm sang luồng xử lý AI (US-2.1)
    end
```

## 8. Technical Implementation Notes

### 8.1 API Endpoints

Không có API — MVP là kiến trúc client-only, không có backend thuộc dự án ở Phase 1→3 (ADR-002, `system-architecture.md`). US-1.2 xử lý hoàn toàn on-device (ghi âm qua `expo-av`), không gọi network.

### 8.5 Item Detail Mapping

> ⚠️ **Không áp dụng API/DB mapping**: US này không có API (client-only) và không ghi dữ liệu xuống DB (bản ghi âm chỉ là input tạm thời, xem BR-US1.2-2). Cột `API Path`/`API Field`/`DB Table`/`DB Column` ghi `—` (not applicable) thay vì `TBD`, vì đây là quyết định kiến trúc đã chốt, không phải phần còn thiếu.

**VoiceRecording (SCR_MEAL_002)**

| No | Screen name | Screen Field | API Path | API Field | DB Table | DB Column | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | VoiceRecording | Chỉ báo trạng thái đang ghi âm | — | — | — | — | Hiển thị real-time trong lúc `expo-av` đang recording |
| 2 | VoiceRecording | Nút "Kết thúc" | — | — | — | — | Hoàn tất thu âm, chuyển kết quả theo Main Flow bước 4-6 |
| 3 | VoiceRecording | Nút "Hủy" | — | — | — | — | Hủy thu âm giữa chừng, xử lý theo BR-US1.2-1 |

## 9. Validation Rules

Không có validation rule field-level trong US này — không có form nhập liệu; chỉ có action thu âm bằng giọng nói. Ràng buộc duy nhất là phải có bản ghi âm hoàn tất trước khi chuyển sang bước xử lý tiếp theo, được đảm bảo tự nhiên bởi luồng recording (không có output nếu người dùng hủy).

## 10. UI Rules

- Không có Figma link cho US này — dự án chưa cấu hình `FIGMA_API_KEY`/`FIGMA_FILE_KEY` (Xem `screen-list.md` mục Ghi Chú Phạm Vi). Thiết kế chi tiết UI dựa trên mô tả chức năng tại `screen-list.md` (`SCR_MEAL_002`).
- `SCR_MEAL_002` hiển thị rõ trạng thái "đang ghi âm" (ví dụ: waveform/timer đang chạy) ngay khi bắt đầu thu âm.
- Nút "Kết thúc" chỉ enable sau khi đã bắt đầu thu âm được một khoảng thời gian tối thiểu (tránh gửi bản ghi âm rỗng/quá ngắn) — ngưỡng cụ thể chưa được elicit, đánh dấu `[TBD: ngưỡng thời lượng tối thiểu]`.
- Nút "Hủy" luôn hiển thị và enable trong suốt quá trình thu âm.
- Khi hủy thu âm — quay lại `SCR_MEAL_001` ngay lập tức, không hiển thị lỗi (đây là hành vi hủy bình thường, không phải error path).
- Khi gặp lỗi permission hoặc lỗi thu âm — hiển thị thông báo lỗi dạng banner/toast, sau đó quay lại `SCR_MEAL_001`.

## 11. Acceptance Criteria (BDD)

**AC-1: Thu âm và gửi mô tả**

```gherkin
Given người dùng đang ở màn hình Ghi Nhận Bữa Ăn (SCR_MEAL_001)
When người dùng thu âm một đoạn mô tả bữa ăn bằng giọng nói tại SCR_MEAL_002 và kết thúc thu âm
Then hệ thống nhận đoạn ghi âm làm đầu vào để xử lý bữa ăn
```

**AC-2: Hủy thu âm giữa chừng**

```gherkin
Given người dùng đang thu âm mô tả bữa ăn tại SCR_MEAL_002
When người dùng hủy thao tác thu âm trước khi hoàn tất
Then hệ thống không tạo bữa ăn mới và quay lại màn hình Ghi Nhận Bữa Ăn ban đầu
```

**AC-3: Từ chối quyền truy cập Microphone**

```gherkin
Given người dùng chọn phương thức "Giọng nói" trên màn hình Ghi Nhận Bữa Ăn (SCR_MEAL_001)
When hệ điều hành báo quyền truy cập Microphone đã bị từ chối
Then hệ thống hiển thị thông báo yêu cầu cấp quyền và không bắt đầu thu âm
And hệ thống không tạo bữa ăn mới
```

**AC-4: Lỗi hệ thống giữa lúc thu âm**

```gherkin
Given người dùng đang thu âm mô tả bữa ăn tại SCR_MEAL_002
When quá trình thu âm bị gián đoạn bởi lỗi hệ thống hoặc hardware
Then hệ thống hiển thị thông báo lỗi và quay lại màn hình Ghi Nhận Bữa Ăn ban đầu
And hệ thống không tạo bữa ăn mới
```

## AI Confidence Report

- **Level**: 🟡 Medium
- **AI Confidence %**: 60%
- **Lý do**: Business rules và AC gốc rõ ràng, nhưng ngưỡng thời lượng tối thiểu ghi âm và hành vi phân biệt "hủy" vs "lỗi hardware" chưa được elicit trực tiếp — đã đánh dấu TBD.
- **Self-Check**:
  - [x] Output matches acceptance criteria (2 AC gốc giữ nguyên, bổ sung 2 AC negative)
  - [x] All required sections included (11/11 sections)
  - [x] Referenced correct source documents (UserStories.md, BusinessFlows.md BF-01, screen-list.md)
  - [x] Edge cases fully covered (permission denied, lỗi hardware, hủy giữa chừng)
  - [x] No obvious errors or omissions
- **Uncertain Areas**:
  - Ngưỡng thời lượng tối thiểu để enable nút "Kết thúc" `[TBD]`
  - Giới hạn thời lượng tối đa cho một bản ghi âm (nếu có) chưa được xác nhận
- **Questions for Reviewer**:
  - Có cần giới hạn thời lượng tối đa/tối thiểu cho bản ghi âm mô tả bữa ăn không?
- **Recommendation**: Please clarify uncertain areas before deep review

## Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-25 | Khởi tạo US-1.2 spec từ UserStories.md v1.0, BusinessFlows.md BF-01, screen-list.md. Không có Figma context (thiếu config). Dùng error-catalog.md đã tạo ở US-1.1 (thêm MEAL-004, MEAL-005). | AI (business-analyst) |
