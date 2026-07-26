# US-1.1 - Log bữa ăn bằng ảnh Specification

> **Epic**: Epic 1 — Ghi Nhận Bữa Ăn | **Priority**: Must Have | **Complexity**: Medium | **Chain**: E (UI-Only)
> **Traceability**: FR1, BR1.1, BR1.2 (PRD v1.1) | BF-01 (BusinessFlows.md) | SCR_MEAL_001 (screen-list.md)

## 1. Overview

Người dùng cuối ghi nhận một bữa ăn bằng cách chụp một tấm ảnh món ăn hoặc chọn một ảnh có sẵn từ thư viện ảnh trên thiết bị. Hệ thống nhận ảnh làm đầu vào, nén ảnh để giảm dung lượng, và chuyển ảnh đã nén sang bước xử lý AI bóc tách dinh dưỡng. Kết quả là ứng dụng có đủ dữ liệu đầu vào cần thiết để tiếp tục quy trình ghi nhận bữa ăn mà người dùng không phải tự nhập tay thông tin dinh dưỡng.

> **Dependency**: Kết quả bóc tách dinh dưỡng từ ảnh này thuộc US-2.1 (Xem kết quả AI bóc tách bữa ăn) — US-2.1 hiện `🚫 blocked` trong backlog, chưa vào sprint. Spec này chỉ bao phủ tới bước ảnh đã sẵn sàng chuyển giao cho US-2.1.

## 2. Business Rules

| ID | Rule |
| --- | --- |
| BR-US1.1-1 | Ảnh đầu vào (từ camera hoặc thư viện) phải được nén trước khi chuyển sang bước xử lý tiếp theo (Xem PRD BR1.1). |
| BR-US1.1-2 | Hủy thao tác chụp ảnh hoặc chọn ảnh từ thư viện không tạo bữa ăn mới và không lưu trạng thái tạm nào lại. |
| BR-US1.1-3 | Ảnh đã chụp/chọn chỉ là đầu vào tạm thời (in-memory) — bữa ăn chỉ được xem là đã ghi nhận thành công sau khi US-2.1 xử lý AI thành công; US-1.1 không tự lưu bữa ăn vào cơ sở dữ liệu. |
| BR-US1.1-4 _(CR-001-New)_ | Toàn bộ mã lỗi của US-1.1 (MEAL-001, MEAL-002, MEAL-003, SYS-001) thuộc một error contract dùng chung của ứng dụng; mỗi mã lỗi có đúng một thông báo hiển thị, được chọn theo mã lỗi (Xem `error-catalog.md` mục 6). |
| BR-US1.1-5 _(CR-001-New)_ | Hành động "Mở Cài đặt" chỉ hiển thị cho mã lỗi có `RecoveryAction = OPEN_OS_SETTINGS` trong `error-catalog.md` — trong US-1.1 là MEAL-001 và MEAL-002. |

## 3. Actor & Participant

### Actors

| Name | Type | Description |
| --- | --- | --- |
| Người dùng cuối | Primary | Actor duy nhất của MVP — chụp hoặc chọn ảnh món ăn để ghi nhận bữa ăn (PRD §3.1) |
| Camera / Photo Library (OS) | External | Native camera và photo picker của hệ điều hành (iOS/Android), truy cập qua `expo-image-picker` |

### Participants

| Name | Layer | Responsibility |
| --- | --- | --- |
| `[SCR_MEAL_001] LogMealHome` | Boundary | Màn hình entry point — hiển thị lựa chọn chụp ảnh / chọn ảnh từ thư viện |
| `MealCaptureService` | Service | Nhận ảnh từ camera/picker, gọi nén ảnh, chuyển ảnh đã nén sang luồng xử lý US-2.1 |

> Không có participant `Database` — US này không ghi dữ liệu xuống `expo-sqlite`/`expo-file-system` lâu dài; ảnh chỉ tồn tại tạm trong bộ nhớ ứng dụng cho tới khi US-2.1 xử lý xong (Xem BR-US1.1-3).

## 4. Preconditions

- Ứng dụng đã được cài đặt và mở tới màn hình Ghi Nhận Bữa Ăn (`SCR_MEAL_001`).
- Không yêu cầu đăng nhập/tài khoản — MVP không có cơ chế auth (ADR-008, BR4.3).
- Thiết bị có camera khả dụng (đối với luồng chụp ảnh) hoặc có ít nhất một ảnh trong thư viện ảnh (đối với luồng chọn ảnh).

## 5. Main Flow (Happy Path)

1. Người dùng mở màn hình Ghi Nhận Bữa Ăn (`SCR_MEAL_001` — LogMealHome), là entry point mặc định của luồng ghi nhận bữa ăn trong app.
2. Người dùng chọn phương thức nhập liệu bằng ảnh:
   - 2a. Người dùng chụp một tấm ảnh món ăn bằng camera của thiết bị.
   - 2b. Người dùng chọn một ảnh có sẵn từ thư viện ảnh trên thiết bị.
3. Hệ thống nhận ảnh vừa chụp hoặc vừa chọn làm đầu vào cho bữa ăn đang ghi nhận.
4. Hệ thống nén ảnh đầu vào để giảm dung lượng trước khi chuyển sang bước tiếp theo.
5. Hệ thống chuyển ảnh đã nén sang luồng xử lý AI bóc tách dinh dưỡng (US-2.1).

Kết thúc: Ảnh đã nén sẵn sàng làm đầu vào cho bước xử lý AI (US-2.1); chưa có bữa ăn nào được lưu vào cơ sở dữ liệu tại thời điểm này (Xem BR-US1.1-3).

## 6. Error Paths

> Không có error path liên quan auth/permission theo role — MVP không có đăng nhập/tài khoản (ADR-008, xem `error-catalog.md` mục 1).

| Condition | ErrorID | Description |
| --- | --- | --- |
| Người dùng từ chối cấp quyền truy cập Camera khi mở camera để chụp ảnh _(CR-001-Update)_ | [MEAL-001](../../common/error-catalog.md) | Hiển thị thông báo yêu cầu quyền kèm hành động mở Settings hệ điều hành (`RecoveryAction = OPEN_OS_SETTINGS`, Xem BR-US1.1-5); không mở camera, không tạo bữa ăn |
| Người dùng từ chối cấp quyền truy cập Thư viện ảnh khi mở thư viện để chọn ảnh _(CR-001-Update)_ | [MEAL-002](../../common/error-catalog.md) | Hiển thị thông báo yêu cầu quyền kèm hành động mở Settings hệ điều hành (`RecoveryAction = OPEN_OS_SETTINGS`, Xem BR-US1.1-5); không mở thư viện ảnh, không tạo bữa ăn |
| Nén ảnh thất bại sau khi đã chụp/chọn ảnh thành công (ảnh lỗi định dạng, file corrupt) | [MEAL-003](../../common/error-catalog.md) | Hiển thị thông báo lỗi; quay lại màn hình Ghi Nhận Bữa Ăn ban đầu, không tạo bữa ăn |
| Lỗi hệ thống không xác định khác trong quá trình chụp/chọn/nén ảnh | [SYS-001](../../common/error-catalog.md) | Hiển thị thông báo lỗi chung; quay lại màn hình Ghi Nhận Bữa Ăn ban đầu, không tạo bữa ăn |

## 7. Sequence Diagram

```mermaid
sequenceDiagram
    actor EU as Người dùng cuối
    participant SCR as [SCR_MEAL_001] LogMealHome
    participant OS as Camera / Photo Library (OS)
    participant SVC as MealCaptureService

    EU->>SCR: Mở màn hình Ghi Nhận Bữa Ăn
    EU->>SCR: Chọn "Chụp ảnh" hoặc "Chọn từ thư viện"
    SCR->>OS: Mở camera hoặc photo picker
    alt Người dùng hủy thao tác
        OS-->>SCR: Hủy, không có ảnh
        SCR-->>EU: Quay lại màn hình ban đầu, không tạo bữa ăn
    else Quyền truy cập bị từ chối
        OS-->>SCR: Permission denied
        SCR-->>EU: Hiển thị MEAL-001 / MEAL-002
    else Chụp/chọn ảnh thành công
        OS-->>SCR: Trả về ảnh đã chụp/chọn
        SCR->>SVC: Gửi ảnh để nén
        alt Nén ảnh thất bại
            SVC-->>SCR: Lỗi nén ảnh
            SCR-->>EU: Hiển thị MEAL-003
        else Nén ảnh thành công
            SVC-->>SCR: Ảnh đã nén
            SCR->>SVC: Chuyển ảnh đã nén sang luồng xử lý AI (US-2.1)
        end
    end
```

## 8. Technical Implementation Notes

### 8.1 API Endpoints

Không có API — MVP là kiến trúc client-only, không có backend thuộc dự án ở Phase 1→3 (ADR-002, `system-architecture.md`). US-1.1 xử lý hoàn toàn on-device (camera/photo library qua `expo-image-picker`, nén ảnh qua `expo-image-manipulator`), không gọi network.

### 8.5 Item Detail Mapping

> ⚠️ **Không áp dụng API/DB mapping**: US này không có API (client-only) và không ghi dữ liệu xuống DB (ảnh chỉ là input tạm thời, xem BR-US1.1-3). Cột `API Path`/`API Field`/`DB Table`/`DB Column` ghi `—` (not applicable) thay vì `TBD`, vì đây là quyết định kiến trúc đã chốt, không phải phần còn thiếu.

**Entry Actions (SCR_MEAL_001)**

| No | Screen name | Screen Field | API Path | API Field | DB Table | DB Column | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | LogMealHome | Nút "Chụp ảnh" | — | — | — | — | Mở native camera qua `expo-image-picker`; kết quả xử lý theo Main Flow bước 2a |
| 2 | LogMealHome | Nút "Chọn từ thư viện" | — | — | — | — | Mở native photo picker qua `expo-image-picker`; kết quả xử lý theo Main Flow bước 2b |
| 3 | LogMealHome | Tab/link chuyển sang nhập giọng nói | — | — | — | — | Thuộc US-1.2, không xử lý chi tiết trong spec này |
| 4 | LogMealHome | Tab/link chuyển sang nhập text | — | — | — | — | Thuộc US-1.3, không xử lý chi tiết trong spec này |

## 9. Validation Rules

Không có validation rule field-level trong US này — không có form nhập liệu; chỉ có action chọn nguồn ảnh (camera/thư viện). Ràng buộc duy nhất là ảnh phải tồn tại trước khi chuyển sang bước xử lý tiếp theo (Xem BR-US1.1-1), được đảm bảo tự nhiên bởi luồng OS picker (không trả về ảnh nếu người dùng hủy).

## 10. UI Rules

- Không có Figma link cho US này — dự án chưa cấu hình `FIGMA_API_KEY`/`FIGMA_FILE_KEY` (Xem `screen-list.md` mục Ghi Chú Phạm Vi). Thiết kế chi tiết UI dựa trên mô tả chức năng tại `screen-list.md` (`SCR_MEAL_001`).
- `SCR_MEAL_001` hiển thị 2 hành động chính ngang hàng: "Chụp ảnh" và "Chọn từ thư viện" — đây là entry point chung cho cả US-1.1, US-1.2 (giọng nói), US-1.3 (text), có thêm lối chuyển sang 2 phương thức còn lại.
- Khi camera hoặc thư viện ảnh đang mở (native picker của OS) — màn hình `SCR_MEAL_001` giữ nguyên trạng thái phía sau, không hiển thị loading riêng của app (loading là của OS picker).
- Trong lúc hệ thống nén ảnh (sau khi picker trả về ảnh) — hiển thị trạng thái loading ngắn trên `SCR_MEAL_001` cho tới khi chuyển sang luồng xử lý AI (US-2.1).
- Khi người dùng hủy thao tác picker (không chụp/không chọn ảnh nào) — quay lại `SCR_MEAL_001` ở trạng thái ban đầu, không hiển thị lỗi (đây là hành vi hủy bình thường, không phải error path).
- Khi gặp lỗi permission hoặc nén ảnh thất bại — hiển thị thông báo lỗi dạng banner/toast trên `SCR_MEAL_001`, không điều hướng sang màn hình khác. Banner hiển thị thêm hành động "Mở Cài đặt" (mở trực tiếp Settings hệ điều hành) khi mã lỗi có `RecoveryAction = OPEN_OS_SETTINGS` — MEAL-001 và MEAL-002; các mã lỗi khác chỉ hiển thị thông báo _(CR-001-Update)_.

## 11. Acceptance Criteria (BDD)

**AC-1: Chụp ảnh trực tiếp**

```gherkin
Given người dùng đang ở màn hình Ghi Nhận Bữa Ăn (SCR_MEAL_001)
When người dùng chụp một tấm ảnh món ăn bằng camera
Then hệ thống nhận ảnh vừa chụp làm đầu vào để xử lý bữa ăn
And hệ thống nén ảnh trước khi chuyển sang bước xử lý tiếp theo
```

**AC-2: Tải ảnh từ thư viện**

```gherkin
Given người dùng đang ở màn hình Ghi Nhận Bữa Ăn (SCR_MEAL_001)
When người dùng chọn một ảnh có sẵn từ thư viện ảnh trên thiết bị
Then hệ thống nhận ảnh đã chọn làm đầu vào để xử lý bữa ăn
And hệ thống nén ảnh trước khi chuyển sang bước xử lý tiếp theo
```

**AC-3: Hủy thao tác chọn ảnh**

```gherkin
Given người dùng mở camera hoặc thư viện ảnh để chọn ảnh cho bữa ăn
When người dùng hủy thao tác mà không chụp hoặc chọn ảnh nào
Then hệ thống quay lại màn hình Ghi Nhận Bữa Ăn ban đầu và không tạo bữa ăn mới
```

**AC-4: Từ chối quyền truy cập Camera** _(CR-001-Update)_

```gherkin
Given người dùng chọn chụp ảnh trên màn hình Ghi Nhận Bữa Ăn (SCR_MEAL_001)
When hệ điều hành báo quyền truy cập Camera đã bị từ chối
Then hệ thống hiển thị thông báo yêu cầu cấp quyền và không mở camera
And thông báo hiển thị kèm hành động mở Cài đặt hệ điều hành
And hệ thống không tạo bữa ăn mới
```

**AC-5: Từ chối quyền truy cập Thư viện ảnh** _(CR-001-Update)_

```gherkin
Given người dùng chọn chọn ảnh từ thư viện trên màn hình Ghi Nhận Bữa Ăn (SCR_MEAL_001)
When hệ điều hành báo quyền truy cập Thư viện ảnh đã bị từ chối
Then hệ thống hiển thị thông báo yêu cầu cấp quyền và không mở thư viện ảnh
And thông báo hiển thị kèm hành động mở Cài đặt hệ điều hành
And hệ thống không tạo bữa ăn mới
```

**AC-6: Nén ảnh thất bại**

```gherkin
Given người dùng đã chụp hoặc chọn thành công một ảnh món ăn
When hệ thống nén ảnh đó và quá trình nén thất bại
Then hệ thống hiển thị thông báo lỗi và quay lại màn hình Ghi Nhận Bữa Ăn ban đầu
And hệ thống không tạo bữa ăn mới
```

## AI Confidence Report

- **Level**: 🟡 Medium
- **AI Confidence %**: 65%
- **Lý do**: Business rules và AC gốc rất rõ ràng (từ UserStories.md), nhưng phần Technical Implementation (permission handling, error codes MEAL-001/002/003) là suy luận hợp lý từ system-architecture.md chứ chưa được elicit trực tiếp với PM/dev — cần review kỹ trước khi FE implement.
- **Self-Check**:
  - [x] Output matches acceptance criteria (3 AC gốc giữ nguyên, bổ sung 3 AC negative)
  - [x] All required sections included (11/11 sections)
  - [x] Referenced correct source documents (UserStories.md, BusinessFlows.md BF-01, schema.md, screen-list.md)
  - [x] Edge cases fully covered (permission denied x2, compression failure, cancel)
  - [x] No obvious errors or omissions
- **Uncertain Areas**:
  - Hành vi cụ thể khi permission bị từ chối "vĩnh viễn" (denied + never ask again trên Android) vs từ chối tạm thời — spec hiện chưa phân biệt, coi là cùng 1 error path
  - Thời gian chờ tối đa khi nén ảnh trước khi coi là timeout (NFR4 chưa có ngưỡng cụ thể, theo Open Item PRD §10)
- **Questions for Reviewer**:
  - Có cần phân biệt UI giữa "permission denied" và "permission denied + không hỏi lại" (Android) không, hay dùng chung 1 thông báo?
- **Recommendation**: Ready for standard review

## Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-25 | Khởi tạo US-1.1 spec từ UserStories.md v1.0, BusinessFlows.md BF-01, schema.md, screen-list.md. Không có Figma context (thiếu config). Tạo mới `error-catalog.md` (10 codes) cùng lúc. | AI (business-analyst) |
