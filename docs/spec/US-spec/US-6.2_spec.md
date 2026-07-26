# US-6.2 - Thiết lập DailyGoal thủ công Specification

> **Epic**: Epic 6 — Settings | **Priority**: Should Have | **Complexity**: Simple | **Chain**: E (UI-Only)
> **Traceability**: FR10, BR10.1, BR10.2, BR10.3 (PRD v1.1) | BF-04 (BusinessFlows.md) | SCR_SETTINGS_001, SCR_SETTINGS_002 (screen-list.md)

## 1. Overview

Người dùng cuối tự nhập và chỉnh sửa mục tiêu dinh dưỡng hằng ngày (`DailyGoal`) — gồm Calories, Protein, Fat, Carbs — tại màn hình Settings, dùng làm mốc để Dashboard so sánh tiến độ ăn uống. Đây là nhập tay thủ công đơn giản, không phải onboarding tự động tính goal từ profile (tính năng đó là post-MVP).

> **Dependency**: Giá trị `DailyGoal` được lưu bởi US này là điều kiện tiên quyết để US-4.1 (Dashboard) hiển thị so sánh tiến độ — trước khi thiết lập lần đầu, Dashboard hiển thị trạng thái chưa cấu hình thay vì so sánh với giá trị không có thật (Xem PRD BR7.2, US-4.1 — hiện chưa vào sprint).

## 2. Business Rules

| ID | Rule |
| --- | --- |
| BR-US6.2-1 | `DailyGoal` là một bản ghi cấu hình duy nhất (không phải danh sách nhiều bản ghi) — lần thiết lập đầu tiên tạo mới bản ghi, các lần sau là cập nhật đè lên chính bản ghi đó (Xem `schema.md` bảng `daily_goals`, `id` cố định). |
| BR-US6.2-2 | Giá trị nhập cho Calories, Protein, Fat, và Carbs đều phải là số và không được âm — hệ thống ngăn lưu nếu bất kỳ field nào vi phạm (Xem PRD BR10.1/BR10.2). |
| BR-US6.2-3 | `DailyGoal` áp dụng cho việc so sánh tiến độ trên Dashboard kể từ thời điểm lưu/cập nhật — không áp dụng hồi tố cho dữ liệu bữa ăn đã log trước đó. |

## 3. Actor & Participant

### Actors

| Name | Type | Description |
| --- | --- | --- |
| Người dùng cuối | Primary | Actor duy nhất của MVP — thiết lập mục tiêu dinh dưỡng hằng ngày tại Settings (PRD §3.1) |

### Participants

| Name | Layer | Responsibility |
| --- | --- | --- |
| `[SCR_SETTINGS_001] SettingsHome` | Boundary | Entry point — điều hướng sang `SCR_SETTINGS_002` để thiết lập DailyGoal |
| `[SCR_SETTINGS_002] DailyGoalForm` | Boundary | Form nhập/chỉnh sửa Calories, Protein, Fat, Carbs; validate inline trước khi lưu |
| `DailyGoalService` | Service | Validate giá trị, quyết định tạo mới hay cập nhật bản ghi `daily_goals`, ghi xuống DB |
| `Database` | Database | `expo-sqlite` — bảng `daily_goals` (1 bản ghi duy nhất, `id` cố định theo BR-US6.2-1) |

## 4. Preconditions

- Ứng dụng đã được cài đặt và mở tới màn hình Settings (`SCR_SETTINGS_001`).
- Không yêu cầu đăng nhập/tài khoản — MVP không có cơ chế auth (ADR-008, BR4.3).

## 5. Main Flow (Happy Path)

1. Người dùng mở màn hình Settings (`SCR_SETTINGS_001`) và chọn vào mục thiết lập DailyGoal, chuyển sang `SCR_SETTINGS_002` (DailyGoalForm).
2. Hệ thống hiển thị form nhập Calories, Protein, Fat, Carbs — điền sẵn giá trị hiện tại nếu `DailyGoal` đã từng được thiết lập trước đó (5a), hoặc hiển thị form trống nếu đây là lần thiết lập đầu tiên (5b).
3. Người dùng nhập hoặc chỉnh sửa giá trị mong muốn cho Calories, Protein, Fat, và Carbs.
4. Người dùng xác nhận lưu.
5. Hệ thống lưu `DailyGoal` mới (nếu chưa từng có) hoặc cập nhật bản ghi `DailyGoal` hiện có (nếu đã tồn tại), theo BR-US6.2-1.
6. Hệ thống áp dụng `DailyGoal` vừa lưu cho việc so sánh tiến độ trên Dashboard kể từ thời điểm này.

Kết thúc: `DailyGoal` đã được lưu (lần đầu) hoặc cập nhật (các lần sau) thành công.

## 6. Error Paths

> Không có error path liên quan auth/permission theo role — MVP không có đăng nhập/tài khoản (ADR-008, xem `error-catalog.md` mục 1). US này không cần quyền truy cập thiết bị nào.

| Condition | ErrorID | Description |
| --- | --- | --- |
| Người dùng nhập giá trị âm hoặc không phải số cho Calories, Protein, Fat, hoặc Carbs | [VAL-002](../../common/error-catalog.md) | Hiển thị lỗi inline dưới field tương ứng, disable nút lưu cho tới khi tất cả field hợp lệ |
| Lưu/cập nhật `DailyGoal` vào `expo-sqlite` thất bại (hiếm — lỗi storage/DB) | [SETTINGS-002](../../common/error-catalog.md) | Hiển thị thông báo lỗi; giữ nguyên form với giá trị vừa nhập để người dùng thử lưu lại |
| Lỗi hệ thống không xác định khác | [SYS-001](../../common/error-catalog.md) | Hiển thị thông báo lỗi chung; giữ nguyên form với giá trị vừa nhập |

## 7. Sequence Diagram

```mermaid
sequenceDiagram
    actor EU as Người dùng cuối
    participant HOME as [SCR_SETTINGS_001] SettingsHome
    participant FORM as [SCR_SETTINGS_002] DailyGoalForm
    participant SVC as DailyGoalService
    participant DB as Database (daily_goals)

    EU->>HOME: Chọn thiết lập DailyGoal
    HOME->>FORM: Chuyển sang DailyGoalForm
    FORM->>SVC: Yêu cầu giá trị DailyGoal hiện tại (nếu có)
    SVC->>DB: Đọc bản ghi daily_goals
    DB-->>SVC: Giá trị hiện tại (hoặc rỗng nếu chưa từng thiết lập)
    SVC-->>FORM: Pre-fill form (hoặc để trống)
    EU->>FORM: Nhập hợp lệ các mục nhập (Calories/Protein/Fat/Carbs)
    EU->>FORM: Xác nhận lưu
    alt Giá trị không hợp lệ (âm/không phải số)
        FORM-->>EU: Hiển thị VAL-002 inline, không gửi xuống Service
    else Giá trị hợp lệ
        FORM->>SVC: Gửi giá trị đã nhập
        alt Lưu DB thất bại
            SVC->>DB: Insert/Update daily_goals
            DB-->>SVC: Lỗi ghi
            SVC-->>FORM: Hiển thị SETTINGS-002
        else Lưu DB thành công
            SVC->>DB: Insert (lần đầu) hoặc Update (đã tồn tại) daily_goals
            DB-->>SVC: Thành công
            SVC-->>FORM: Xác nhận đã lưu
        end
    end
```

## 8. Technical Implementation Notes

### 8.1 API Endpoints

Không có API — MVP là kiến trúc client-only, không có backend thuộc dự án ở Phase 1→3 (ADR-002, `system-architecture.md`). US-6.2 ghi trực tiếp xuống `expo-sqlite` (bảng `daily_goals`) trên thiết bị, không gọi network.

### 8.5 Item Detail Mapping

> ⚠️ **Không áp dụng API mapping**: US này không có API (client-only). Cột `API Path`/`API Field` ghi `—`. Cột `DB Table`/`DB Column` điền theo `schema.md` vì US này có ghi dữ liệu xuống DB thật (khác US-1.1/1.2/1.3/6.1).

**DailyGoalForm (SCR_SETTINGS_002)**

| No | Screen name | Screen Field | API Path | API Field | DB Table | DB Column | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | DailyGoalForm | Ô nhập "Calories" | — | — | `daily_goals` | `calories` | `CHECK (calories >= 0)` theo schema.md |
| 2 | DailyGoalForm | Ô nhập "Protein" | — | — | `daily_goals` | `protein` | `CHECK (protein >= 0)` theo schema.md |
| 3 | DailyGoalForm | Ô nhập "Fat" | — | — | `daily_goals` | `fat` | `CHECK (fat >= 0)` theo schema.md |
| 4 | DailyGoalForm | Ô nhập "Carbs" | — | — | `daily_goals` | `carbs` | `CHECK (carbs >= 0)` theo schema.md |
| 5 | DailyGoalForm | Nút "Lưu" | — | — | — | — | Disabled khi bất kỳ field nào invalid (VAL-002) |

## 9. Validation Rules

| Field | Rule | Error Code |
| --- | --- | --- |
| Calories | Bắt buộc; phải là số; giá trị ≥ 0 | [VAL-002](../../common/error-catalog.md) |
| Protein | Bắt buộc; phải là số; giá trị ≥ 0 | [VAL-002](../../common/error-catalog.md) |
| Fat | Bắt buộc; phải là số; giá trị ≥ 0 | [VAL-002](../../common/error-catalog.md) |
| Carbs | Bắt buộc; phải là số; giá trị ≥ 0 | [VAL-002](../../common/error-catalog.md) |

> **Không có giới hạn độ dài hoặc giá trị tối đa** cho 4 field này (chốt 2026-07-26). Ba rule ở trên là đầy đủ — implementation KHÔNG được thêm `maxLength` hay ngưỡng trần nào khác. Ghi rõ ở đây vì US-6.2-FE từng thêm `maxLength = 7` theo `.claude/rules/security.md` rồi được yêu cầu bỏ để bám đúng spec; test case của `US-6.2-TC` phải bám bảng này, không bám code.

## 10. UI Rules

- Không có Figma link cho US này — dự án chưa cấu hình `FIGMA_API_KEY`/`FIGMA_FILE_KEY` (Xem `screen-list.md` mục Ghi Chú Phạm Vi). Thiết kế chi tiết UI dựa trên mô tả chức năng tại `screen-list.md` (`SCR_SETTINGS_002`).
- `SCR_SETTINGS_002` hiển thị 4 ô nhập số (Calories, Protein, Fat, Carbs) — dùng numeric keyboard/input type number trên thiết bị di động.
- Nếu `DailyGoal` đã từng được thiết lập, form pre-fill sẵn giá trị hiện tại khi mở màn hình (Xem Main Flow bước 2, nhánh 5a).
- Nếu chưa từng thiết lập, form hiển thị trống, không có giá trị mặc định giả định (Xem BF-05 — Dashboard hiển thị trạng thái chưa cấu hình cho tới khi có lần lưu đầu tiên).
- Nút "Lưu" disabled cho tới khi cả 4 field đều hợp lệ (số, không âm).
- Validation lỗi hiển thị inline trên cùng màn hình, ngay dưới field tương ứng (Xem `screen-list.md` cột Note của `SCR_SETTINGS_002`) — không dùng modal/popup riêng cho lỗi validation.

## 11. Acceptance Criteria (BDD)

**AC-1: Thiết lập DailyGoal lần đầu**

```gherkin
Given người dùng chưa từng thiết lập DailyGoal
When người dùng nhập giá trị Calories, Protein, Fat, và Carbs hợp lệ tại DailyGoalForm (SCR_SETTINGS_002) và lưu lại
Then hệ thống lưu DailyGoal mới và áp dụng cho việc so sánh tiến độ trên Dashboard kể từ thời điểm đó
```

**AC-2: Cập nhật DailyGoal đã có**

```gherkin
Given người dùng đã có DailyGoal được thiết lập trước đó
When người dùng chỉnh sửa lại một hoặc nhiều giá trị Calories, Protein, Fat, hoặc Carbs tại DailyGoalForm và lưu lại
Then hệ thống cập nhật DailyGoal với giá trị mới và áp dụng từ thời điểm cập nhật
```

**AC-3: Giá trị nhập không hợp lệ**

```gherkin
Given người dùng đang nhập giá trị DailyGoal tại DailyGoalForm (SCR_SETTINGS_002)
When người dùng nhập giá trị âm hoặc không phải là số cho một trong bốn chỉ số
Then hệ thống hiển thị lỗi VAL-002 và ngăn việc lưu cho tới khi người dùng nhập lại giá trị hợp lệ
```

**AC-4: Lưu DailyGoal thất bại**

```gherkin
Given người dùng đã nhập giá trị hợp lệ cho cả 4 chỉ số tại DailyGoalForm
When hệ thống lưu DailyGoal xuống thiết bị và việc ghi dữ liệu thất bại
Then hệ thống hiển thị lỗi SETTINGS-002 và giữ nguyên giá trị người dùng vừa nhập trên form
```

## AI Confidence Report

- **Level**: 🟢 High
- **AI Confidence %**: 80%
- **Lý do**: 3 AC gốc rõ ràng, schema.md đã xác nhận rõ cấu trúc single-record `daily_goals`; phần suy luận thêm chỉ ở AC-4 (lỗi lưu DB) và UI default state, đều dựa trực tiếp trên tài liệu đã có (schema.md, BF-05).
- **Self-Check**:
  - [x] Output matches acceptance criteria (3 AC gốc giữ nguyên, bổ sung 1 AC)
  - [x] All required sections included (11/11 sections)
  - [x] Referenced correct source documents (UserStories.md, BusinessFlows.md BF-04, schema.md, screen-list.md)
  - [x] Edge cases fully covered (invalid input, lưu thất bại, first-time vs update)
  - [x] No obvious errors or omissions
- **Uncertain Areas**: Không có
- **Questions for Reviewer**: Không có
- **Recommendation**: Ready for standard review

## Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-25 | Khởi tạo US-6.2 spec từ UserStories.md v1.0, BusinessFlows.md BF-04, schema.md, screen-list.md. Không có Figma context (thiếu config). Dùng error-catalog.md đã tạo ở US-1.1 (thêm VAL-002, SETTINGS-002). | AI (business-analyst) |
| 1.1 | 2026-07-26 | Ghi rõ ở §9: **không** có giới hạn độ dài/giá trị tối đa — `maxLength = 7` mà US-6.2-FE tự thêm đã được yêu cầu bỏ khỏi code. Không đổi rule, không đổi AC gốc; chỉ đóng khoảng trống khiến code có ràng buộc mà spec không có. | Human decision (ghi nhận bởi AI) |
