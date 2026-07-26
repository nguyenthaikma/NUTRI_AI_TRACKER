# US-1.3 - Log bữa ăn bằng nhập text Specification

> **Epic**: Epic 1 — Ghi Nhận Bữa Ăn | **Priority**: Should Have | **Complexity**: Simple | **Chain**: E (UI-Only)
> **Traceability**: FR1, BR1.3 (PRD v1.1) | BF-01 (BusinessFlows.md) | SCR_MEAL_001, SCR_MEAL_003 (screen-list.md)

## 1. Overview

Người dùng cuối ghi nhận một bữa ăn bằng cách gõ mô tả bằng chữ, dùng làm phương thức thay thế khi chụp ảnh hoặc dùng giọng nói không phù hợp (BR1.3). Hệ thống nhận nội dung chữ làm đầu vào và chuyển sang bước xử lý AI bóc tách dinh dưỡng.

> **Dependency**: Kết quả bóc tách dinh dưỡng từ mô tả text này thuộc US-2.1 (Xem kết quả AI bóc tách bữa ăn) — US-2.1 hiện `🚫 blocked` trong backlog, chưa vào sprint. Spec này chỉ bao phủ tới bước nội dung text đã sẵn sàng chuyển giao cho US-2.1.

## 2. Business Rules

| ID | Rule |
| --- | --- |
| BR-US1.3-1 | Không cho phép gửi mô tả rỗng hoặc chỉ chứa khoảng trắng — hệ thống ngăn gửi và yêu cầu nhập lại (Xem PRD BR1.3). |
| BR-US1.3-2 | Nội dung text chỉ là đầu vào tạm thời (in-memory) — bữa ăn chỉ được xem là đã ghi nhận thành công sau khi US-2.1 xử lý AI thành công; US-1.3 không tự lưu bữa ăn vào cơ sở dữ liệu. |

## 3. Actor & Participant

### Actors

| Name | Type | Description |
| --- | --- | --- |
| Người dùng cuối | Primary | Actor duy nhất của MVP — nhập mô tả bữa ăn bằng chữ (PRD §3.1) |

### Participants

| Name | Layer | Responsibility |
| --- | --- | --- |
| `[SCR_MEAL_001] LogMealHome` | Boundary | Entry point — người dùng chọn phương thức "Nhập text" để chuyển sang SCR_MEAL_003 |
| `[SCR_MEAL_003] TextMealInput` | Boundary | Màn hình nhập mô tả bữa ăn bằng chữ, validate rỗng inline, xác nhận gửi |
| `MealTextCaptureService` | Service | Nhận nội dung text đã validate, chuyển sang luồng xử lý US-2.1 |

> Không có participant `Database` — US này không ghi dữ liệu xuống `expo-sqlite` lâu dài; nội dung text chỉ tồn tại tạm trong bộ nhớ ứng dụng cho tới khi US-2.1 xử lý xong (Xem BR-US1.3-2). Không có external actor (OS permission) — nhập text không cần quyền thiết bị.

## 4. Preconditions

- Ứng dụng đã được cài đặt và mở tới màn hình Ghi Nhận Bữa Ăn (`SCR_MEAL_001`).
- Không yêu cầu đăng nhập/tài khoản — MVP không có cơ chế auth (ADR-008, BR4.3).

## 5. Main Flow (Happy Path)

1. Người dùng mở màn hình Ghi Nhận Bữa Ăn (`SCR_MEAL_001` — LogMealHome) và chọn phương thức nhập liệu bằng chữ, chuyển sang `SCR_MEAL_003` (TextMealInput).
2. Người dùng nhập mô tả bữa ăn bằng chữ.
3. Người dùng xác nhận gửi.
4. Hệ thống nhận nội dung chữ vừa nhập làm đầu vào cho bữa ăn đang ghi nhận.
5. Hệ thống chuyển nội dung sang luồng xử lý AI bóc tách dinh dưỡng (US-2.1).

Kết thúc: Nội dung text sẵn sàng làm đầu vào cho bước xử lý AI (US-2.1); chưa có bữa ăn nào được lưu vào cơ sở dữ liệu tại thời điểm này (Xem BR-US1.3-2).

## 6. Error Paths

> Không có error path liên quan auth/permission theo role — MVP không có đăng nhập/tài khoản (ADR-008, xem `error-catalog.md` mục 1). US này cũng không cần quyền truy cập thiết bị nào (không camera/microphone).

| Condition | ErrorID | Description |
| --- | --- | --- |
| Người dùng để trống nội dung hoặc chỉ nhập khoảng trắng và xác nhận gửi | [VAL-001](../../common/error-catalog.md) | Hiển thị lỗi inline dưới ô nhập, disable nút gửi cho tới khi có nội dung hợp lệ |
| Lỗi hệ thống không xác định khác trong quá trình nhập/gửi | [SYS-001](../../common/error-catalog.md) | Hiển thị thông báo lỗi chung; giữ nguyên nội dung đã nhập để người dùng thử gửi lại |

## 7. Sequence Diagram

> Bỏ qua — flow đơn giản, 1 actor, không có external service, không có nhánh phức tạp ngoài validation rỗng đã thể hiện đủ rõ ở Section 6.

## 8. Technical Implementation Notes

### 8.1 API Endpoints

Không có API — MVP là kiến trúc client-only, không có backend thuộc dự án ở Phase 1→3 (ADR-002, `system-architecture.md`). US-1.3 xử lý hoàn toàn on-device, không gọi network.

### 8.5 Item Detail Mapping

> ⚠️ **Không áp dụng API/DB mapping**: US này không có API (client-only) và không ghi dữ liệu xuống DB (nội dung text chỉ là input tạm thời, xem BR-US1.3-2). Cột `API Path`/`API Field`/`DB Table`/`DB Column` ghi `—` (not applicable) thay vì `TBD`, vì đây là quyết định kiến trúc đã chốt, không phải phần còn thiếu.

**TextMealInput (SCR_MEAL_003)**

| No | Screen name | Screen Field | API Path | API Field | DB Table | DB Column | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | TextMealInput | Ô nhập "Mô tả bữa ăn" | — | — | — | — | Multi-line text input; validate rỗng theo BR-US1.3-1 |
| 2 | TextMealInput | Nút "Gửi" | — | — | — | — | Disabled khi nội dung rỗng/chỉ khoảng trắng (VAL-001) |

## 9. Validation Rules

| Field | Rule | Error Code |
| --- | --- | --- |
| Mô tả bữa ăn | Bắt buộc; không được rỗng hoặc chỉ chứa khoảng trắng; tối thiểu 1 ký tự không phải khoảng trắng | [VAL-001](../../common/error-catalog.md) |
| Mô tả bữa ăn | Tối đa **500 ký tự** — cưỡng chế ngay tại ô nhập (người dùng không gõ vượt được), không phát sinh error path riêng | — |

> **Ghi chú giới hạn 500 ký tự** (chốt 2026-07-26): spec v1.0 không định nghĩa giới hạn trên, nhưng `.claude/rules/security.md` bắt buộc đặt max length cho mọi string input. Con số 500 đủ rộng cho một mô tả bữa ăn thực tế và giữ prompt AI của US-2.1 trong tầm kiểm soát.

## 10. UI Rules

- Không có Figma link cho US này — dự án chưa cấu hình `FIGMA_API_KEY`/`FIGMA_FILE_KEY` (Xem `screen-list.md` mục Ghi Chú Phạm Vi). Thiết kế chi tiết UI dựa trên mô tả chức năng tại `screen-list.md` (`SCR_MEAL_003`).
- Nút "Gửi" disabled mặc định cho tới khi ô nhập có ít nhất 1 ký tự không phải khoảng trắng.
- Khi người dùng cố xác nhận gửi với nội dung rỗng — hiển thị lỗi inline ngay dưới ô nhập (VAL-001), không điều hướng khỏi màn hình.
- Validation rỗng hiển thị inline trên cùng màn hình (Xem `screen-list.md` cột Note của `SCR_MEAL_003`) — không dùng modal/popup riêng cho lỗi này.
- Ô nhập giới hạn 500 ký tự (Xem §9) — cưỡng chế tại ô nhập, không hiển thị thông báo lỗi khi chạm ngưỡng.

### 10.1 Làm rõ quan hệ giữa nút disabled và AC-2

> Chốt 2026-07-26 — giải quyết mâu thuẫn giữa quy tắc "nút Gửi disabled" ở §10 và câu chữ "cố gắng xác nhận gửi" ở AC-2.

**Quyết định: giữ nút "Gửi" luôn disabled khi nội dung không hợp lệ.** Hệ quả là sự kiện "bấm nút Gửi khi đang rỗng" không xảy ra được — đây là chủ đích, không phải thiếu sót. VAL-001 vẫn bắt buộc hiển thị inline dưới ô nhập, thông qua validation của chính ô nhập:

| Thao tác người dùng | Hiển thị VAL-001 inline |
| --- | --- |
| Gõ nội dung rồi xóa hết | Có |
| Gõ chỉ toàn khoảng trắng | Có |
| Chạm vào ô nhập rồi rời đi mà không gõ gì | Có (validate khi rời ô nhập) |
| Bấm nút "Gửi" khi đang rỗng | Không xảy ra — nút disabled |

AC-2 được xem là pass khi 3 thao tác đầu đều hiện lỗi inline và không có điều hướng nào khỏi màn hình. `US-1.3-TC` thiết kế test case theo bảng này, **không** thiết kế TC bấm nút Gửi khi rỗng.

## 11. Acceptance Criteria (BDD)

**AC-1: Nhập và gửi mô tả bằng chữ**

```gherkin
Given người dùng đang ở màn hình nhập mô tả bữa ăn bằng text (SCR_MEAL_003)
When người dùng nhập mô tả bữa ăn bằng chữ và xác nhận gửi
Then hệ thống nhận nội dung chữ vừa nhập làm đầu vào để xử lý bữa ăn
```

**AC-2: Không cho gửi mô tả rỗng**

```gherkin
Given người dùng đang ở màn hình nhập text mô tả bữa ăn (SCR_MEAL_003)
When người dùng để trống nội dung hoặc chỉ nhập khoảng trắng và cố gắng xác nhận gửi
Then hệ thống ngăn việc gửi và hiển thị lỗi VAL-001 yêu cầu nhập mô tả trước khi tiếp tục
```

## AI Confidence Report

- **Level**: 🟢 High
- **AI Confidence %**: 85%
- **Lý do**: Story đơn giản, 2 AC gốc rõ ràng, không có external dependency hay permission phức tạp; toàn bộ flow suy ra trực tiếp từ UserStories.md và screen-list.md không cần giả định thêm nhiều.
- **Self-Check**:
  - [x] Output matches acceptance criteria (2 AC gốc giữ nguyên)
  - [x] All required sections included (11/11 sections, Sequence Diagram bỏ qua có lý do rõ ràng)
  - [x] Referenced correct source documents (UserStories.md, screen-list.md)
  - [x] Edge cases fully covered (rỗng, khoảng trắng)
  - [x] No obvious errors or omissions
- **Uncertain Areas**: Không có
- **Questions for Reviewer**: Không có
- **Recommendation**: Ready for standard review

## Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-25 | Khởi tạo US-1.3 spec từ UserStories.md v1.0, screen-list.md. Không có Figma context (thiếu config). Dùng error-catalog.md đã tạo ở US-1.1 (thêm VAL-001). | AI (business-analyst) |
| 1.1 | 2026-07-26 | Chốt 2 điểm mở phát hiện khi implement US-1.3-FE: (1) §9/§10 — giới hạn 500 ký tự cho mô tả, cưỡng chế tại ô nhập; (2) §10.1 — làm rõ nút "Gửi" giữ disabled, VAL-001 hiển thị qua validation ô nhập chứ không qua sự kiện bấm nút. Không đổi AC gốc. | Human decision (ghi nhận bởi AI) |
