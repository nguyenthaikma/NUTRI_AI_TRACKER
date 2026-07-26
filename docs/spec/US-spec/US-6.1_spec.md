# US-6.1 - Chuyển đổi ngôn ngữ ứng dụng Specification

> **Epic**: Epic 6 — Settings | **Priority**: Must Have | **Complexity**: Simple | **Chain**: E (UI-Only)
> **Traceability**: FR9, BR9.1 (PRD v1.1) | BF-04 (BusinessFlows.md) | SCR_SETTINGS_001 (screen-list.md)

## 1. Overview

Người dùng cuối chuyển đổi ngôn ngữ hiển thị của toàn bộ giao diện ứng dụng giữa tiếng Việt và tiếng Anh tại màn hình Settings. Hệ thống áp dụng ngôn ngữ mới ngay lập tức và ghi nhớ lựa chọn cho các lần mở app tiếp theo, giúp người dùng sử dụng ứng dụng bằng ngôn ngữ họ thấy thoải mái nhất.

> **Ghi chú**: Đây là US đầu tiên trong dự án triển khai hạ tầng i18n (toàn bộ UI text phải sẵn sàng song ngữ theo BR9.1) — task FE của US này bao gồm cả việc thiết lập cơ chế i18n dùng chung cho toàn app, không chỉ riêng màn hình Settings.

## 2. Business Rules

| ID | Rule |
| --- | --- |
| BR-US6.1-1 | Toàn bộ UI text trong ứng dụng phải sẵn sàng cho cả 2 ngôn ngữ (Việt/Anh) — không hardcode text theo một ngôn ngữ duy nhất (Xem PRD BR9.1). |
| BR-US6.1-2 | Ngôn ngữ vừa chọn được áp dụng ngay lập tức cho toàn bộ giao diện, không yêu cầu khởi động lại ứng dụng. |
| BR-US6.1-3 | Lựa chọn ngôn ngữ được lưu lại trên thiết bị và tiếp tục áp dụng ở các lần mở ứng dụng tiếp theo. |

## 3. Actor & Participant

### Actors

| Name | Type | Description |
| --- | --- | --- |
| Người dùng cuối | Primary | Actor duy nhất của MVP — chọn ngôn ngữ hiển thị tại Settings (PRD §3.1) |

### Participants

| Name | Layer | Responsibility |
| --- | --- | --- |
| `[SCR_SETTINGS_001] SettingsHome` | Boundary | Màn hình Settings — hiển thị lựa chọn ngôn ngữ Việt/Anh |
| `LocaleService` | Service | Áp dụng ngôn ngữ vừa chọn cho toàn app (i18n runtime) và lưu lựa chọn xuống local storage |

> Không có participant `Database` theo nghĩa `expo-sqlite` — locale setting lưu ở local storage đơn giản (ví dụ `expo-secure-store`/`AsyncStorage`), không phải bảng trong `schema.md` (schema.md chỉ có `meals` và `daily_goals`). Không có external actor — thao tác hoàn toàn on-device.

## 4. Preconditions

- Ứng dụng đã được cài đặt và mở tới màn hình Settings (`SCR_SETTINGS_001`).
- Không yêu cầu đăng nhập/tài khoản — MVP không có cơ chế auth (ADR-008, BR4.3).

## 5. Main Flow (Happy Path)

1. Người dùng mở màn hình Settings (`SCR_SETTINGS_001` — SettingsHome).
2. Người dùng chọn ngôn ngữ tiếng Việt hoặc tiếng Anh.
3. Hệ thống áp dụng ngôn ngữ vừa chọn cho toàn bộ giao diện ứng dụng ngay lập tức.
4. Hệ thống lưu lựa chọn ngôn ngữ để áp dụng cho các lần mở ứng dụng tiếp theo.

Kết thúc: Toàn bộ giao diện hiển thị theo ngôn ngữ vừa chọn; lựa chọn được ghi nhớ cho các phiên sử dụng sau.

## 6. Error Paths

> Không có error path liên quan auth/permission theo role — MVP không có đăng nhập/tài khoản (ADR-008, xem `error-catalog.md` mục 1). US này không cần quyền truy cập thiết bị nào.

| Condition | ErrorID | Description |
| --- | --- | --- |
| Lưu lựa chọn ngôn ngữ vào local storage thất bại (hiếm — lỗi storage) | [SETTINGS-001](../../common/error-catalog.md) | Hiển thị thông báo lỗi; giữ nguyên ngôn ngữ hiện tại (không đổi UI cho tới khi lưu thành công) |
| Lỗi hệ thống không xác định khác | [SYS-001](../../common/error-catalog.md) | Hiển thị thông báo lỗi chung; giữ nguyên trạng thái ngôn ngữ hiện tại |

## 7. Sequence Diagram

> Bỏ qua — flow đơn giản, 1 actor, 1 action, không có nhánh phức tạp ngoài lỗi lưu storage đã thể hiện đủ rõ ở Section 6.

## 8. Technical Implementation Notes

### 8.1 API Endpoints

Không có API — MVP là kiến trúc client-only, không có backend thuộc dự án ở Phase 1→3 (ADR-002, `system-architecture.md`). US-6.1 xử lý hoàn toàn on-device, không gọi network.

### 8.5 Item Detail Mapping

> ⚠️ **Không áp dụng API mapping**: US này không có API (client-only). Cột `API Path`/`API Field` ghi `—`. `DB Table`/`DB Column` cũng ghi `—` vì locale setting không lưu trong `schema.md` (`meals`/`daily_goals`) mà lưu ở local storage riêng (key-value), không phải bảng SQL.

**SettingsHome (SCR_SETTINGS_001)**

| No | Screen name | Screen Field | API Path | API Field | DB Table | DB Column | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | SettingsHome | Lựa chọn "Tiếng Việt" | — | — | — | — | Radio/segmented option; lưu key-value local storage, không phải cột DB |
| 2 | SettingsHome | Lựa chọn "Tiếng Anh" | — | — | — | — | Radio/segmented option; lưu key-value local storage, không phải cột DB |

## 9. Validation Rules

Không có validation rule field-level trong US này — chỉ có 2 lựa chọn cố định (Việt/Anh), không có input tự do.

## 10. UI Rules

- Không có Figma link cho US này — dự án chưa cấu hình `FIGMA_API_KEY`/`FIGMA_FILE_KEY` (Xem `screen-list.md` mục Ghi Chú Phạm Vi). Thiết kế chi tiết UI dựa trên mô tả chức năng tại `screen-list.md` (`SCR_SETTINGS_001`).
- `SCR_SETTINGS_001` hiển thị lựa chọn ngôn ngữ dưới dạng 2 option loại trừ lẫn nhau (ví dụ: radio button hoặc segmented control) — chỉ chọn được 1 trong 2.
- Ngôn ngữ hiện tại đang áp dụng phải được highlight rõ ràng trên UI (không để người dùng phải đoán ngôn ngữ nào đang active).
- Không cần dialog xác nhận khi đổi ngôn ngữ — áp dụng ngay khi người dùng chọn (Xem BR-US6.1-2).
- **Ngôn ngữ mặc định lần đầu mở app = tiếng Việt** (chốt 2026-07-26). Khi chưa có lựa chọn nào được lưu, app luôn mở ở tiếng Việt và **không** đọc locale của thiết bị — người dùng mục tiêu là người Việt (PRD §3.1), nên một người dùng Việt để máy ở tiếng Anh vẫn phải thấy app tiếng Việt ở lần chạy đầu. Người dùng muốn tiếng Anh thì tự đổi tại `SCR_SETTINGS_001`, và lựa chọn đó được ghi nhớ (BR-US6.1-3).

## 11. Acceptance Criteria (BDD)

**AC-1: Chuyển ngôn ngữ thành công**

```gherkin
Given người dùng đang ở màn hình Settings (SCR_SETTINGS_001)
When người dùng chọn ngôn ngữ tiếng Việt hoặc tiếng Anh
Then toàn bộ giao diện ứng dụng hiển thị theo ngôn ngữ vừa chọn
```

**AC-2: Ngôn ngữ được ghi nhớ sau khi mở lại ứng dụng**

```gherkin
Given người dùng đã chọn một ngôn ngữ tại màn hình Settings (SCR_SETTINGS_001)
When người dùng đóng và mở lại ứng dụng
Then giao diện tiếp tục hiển thị theo ngôn ngữ đã chọn trước đó
```

**AC-3: Lưu lựa chọn ngôn ngữ thất bại**

```gherkin
Given người dùng đang ở màn hình Settings (SCR_SETTINGS_001)
When người dùng chọn một ngôn ngữ khác và việc lưu vào local storage thất bại
Then hệ thống hiển thị thông báo lỗi SETTINGS-001 và giữ nguyên ngôn ngữ hiện tại
```

## AI Confidence Report

- **Level**: 🟡 Medium
- **AI Confidence %**: 70%
- **Lý do**: Business rule cốt lõi (persist + apply instant) rõ ràng từ PRD/BusinessFlows. Ngôn ngữ mặc định lần đầu mở app ban đầu chưa được elicit (đánh dấu TBD ở v1.0) — đã được chốt ở v1.1.
- **Self-Check**:
  - [x] Output matches acceptance criteria (1 AC gốc giữ nguyên, bổ sung 2 AC)
  - [x] All required sections included (11/11 sections, Sequence Diagram bỏ qua có lý do rõ ràng)
  - [x] Referenced correct source documents (UserStories.md, BusinessFlows.md BF-04, screen-list.md)
  - [x] Edge cases fully covered (lưu thất bại, ghi nhớ sau restart)
  - [x] No obvious errors or omissions
- **Uncertain Areas**:
  - ~~Ngôn ngữ mặc định lần đầu mở app (tiếng Việt cố định hay theo locale thiết bị)~~ — **ĐÃ CHỐT 2026-07-26**: tiếng Việt cố định, không đọc locale thiết bị (xem §10)
- **Questions for Reviewer**:
  - ~~App nên mặc định ngôn ngữ nào khi user chưa từng chọn (tiếng Việt cố định, hay detect theo locale hệ điều hành)?~~ — **ĐÃ TRẢ LỜI 2026-07-26**: tiếng Việt cố định
- **Recommendation**: Ready for standard review — uncertain area duy nhất đã được chốt ở v1.1

## Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-25 | Khởi tạo US-6.1 spec từ UserStories.md v1.0, BusinessFlows.md BF-04, screen-list.md. Không có Figma context (thiếu config). Dùng error-catalog.md đã tạo ở US-1.1 (thêm SETTINGS-001). | AI (business-analyst) |
| 1.1 | 2026-07-26 | Chốt `[TBD: ngôn ngữ mặc định lần đầu mở app]` ở §10 = **tiếng Việt cố định**, KHÔNG đọc locale thiết bị. Khác với hành vi đã implement ở US-6.1-FE (detect locale) → code đã được sửa theo spec: bỏ `detectDeviceLocale()`, dùng `FALLBACK_APP_LOCALE`. Không đổi AC gốc. | Human decision (ghi nhận bởi AI) |
