# CR-001-SPEC — Gộp 2 error contract song song về 1 contract duy nhất

> **CR**: CR-001 | **Date**: 2026-07-26 | **Affected US**: US-1.1, US-1.2
> **Phạm vi tài liệu này**: chỉ delta ở mức **spec document**. Không mô tả code, không lặp lại nội dung spec không thay đổi.

## Files cần sửa

| File | Loại | Thay đổi cụ thể |
| --- | --- | --- |
| `docs/spec/US-spec/US-1.1_spec.md` | SPEC | Thêm BR-US1.1-4, BR-US1.1-5; sửa §6 (MEAL-001, MEAL-002); sửa §10 (rule thông báo lỗi); sửa AC-4, AC-5 |
| `docs/spec/US-spec/US-1.2_spec.md` | SPEC | Thêm BR-US1.2-3, BR-US1.2-4; sửa §6 (MEAL-004); sửa §10 (rule thông báo lỗi); sửa AC-3 |
| `docs/common/error-catalog.md` | SPEC (quy ước dùng chung) | Thêm thuộc tính `RecoveryAction` vào §4; ghi rõ quy ước khóa i18n ở §6. **Chưa áp dụng trong task này** — xem OQ-1 |

Chỉ liệt kê spec document. File code (`frontend/src/lib/errors.ts`, `frontend/src/features/meals/errors.ts`, 2 consumer, 2 locale JSON) thuộc phạm vi task `CR-001-FE`.

## Impacted Layers

- [ ] DB Schema — N/A: US-1.1 và US-1.2 không ghi dữ liệu xuống DB (BR-US1.1-3, BR-US1.2-2)
- [ ] API Spec — N/A: MVP client-only, không có API thuộc dự án (ADR-002)
- [ ] BE Code — N/A: không có backend thuộc dự án ở Phase 1→3 (ADR-002)
- [x] FE Code
- [x] Test Cases

## Quyết định chốt cho 4 điểm ở CR-001 §1

### D1 — Contract đích là A (`frontend/src/lib/errors.ts`)

**Quyết định**: giữ contract A, xoá contract B (`frontend/src/features/meals/errors.ts`) và chuyển MEAL-001/002/003 vào A.

**Lý do**: tập mã lỗi của A trùng 1:1 với cột `Code` của `error-catalog.md` §4 (7/10 code hiện có) và đang được US-1.2, US-1.3, US-6.1, US-6.2 dùng; B chỉ là bản sao cục bộ của cùng những dòng catalog đó cho 1 feature. Sau khi gộp, chỉ còn một kiểu lỗi duy nhất nên rủi ro "mã lỗi cụ thể bị âm thầm quy về SYS-001" khi hai luồng gặp nhau ở US-2.1 (CR-001 §1, hệ quả 3) bị loại bỏ bằng cấu trúc, không phải bằng quy ước.

**Không lật quyết định**: hai thứ B có mà A chưa có — khóa i18n ngữ nghĩa và helper phân loại lỗi quyền — đều biểu diễn lại được trong A (xem D2, D3), nên không có lý do giữ B làm đích.

### D2 — MEAL-001/002/003 dùng khóa sinh từ mã lỗi (`errors.MEAL-00X`)

**Quyết định**: chuyển sang khóa `errors.MEAL-001`, `errors.MEAL-002`, `errors.MEAL-003`; bỏ toàn bộ khóa ngữ nghĩa `meal.errors.*`.

**Lý do**: `error-catalog.md` §6 **không** quy định định dạng khóa i18n — nó chỉ quy định "FE map theo `Code`, không hardcode `UserMessage`" (điểm này khác với phát biểu ở CR-001 §1 hệ quả 2, xem OQ-3). Vì không có mandate tài liệu, chọn theo tiêu chí kiểm chứng được: khóa sinh từ mã lỗi là **toàn phần** — mỗi dòng catalog có đúng một khóa suy ra được, nên không thể tồn tại mã lỗi thiếu khóa hoặc thiếu dòng trong bảng tra tay; đồng thời đây là quy ước 7/10 mã lỗi hiện tại đang dùng.

**Đánh đổi được ghi nhận**: khóa `errors.MEAL-001` không tự diễn giải cho người dịch. Bù lại bằng `error-catalog-index.md` (bảng `Code` → `Name`) làm tài liệu tra cứu duy nhất khi cần biết một mã lỗi nghĩa là gì.

Delta khóa i18n (áp dụng cho **cả** `en.json` và `vi.json` — nội dung message giữ nguyên văn bản hiện có, đã khớp cột `UserMessage` của catalog):

| Khóa i18n | Delta |
| --- | --- |
| `errors.MEAL-001` | _(CR-001-New)_ — lấy nội dung từ `meal.errors.cameraPermissionDenied` |
| `errors.MEAL-002` | _(CR-001-New)_ — lấy nội dung từ `meal.errors.photoLibraryPermissionDenied` |
| `errors.MEAL-003` | _(CR-001-New)_ — lấy nội dung từ `meal.errors.imageCompressionFailed` |
| `meal.errors.cameraPermissionDenied` | Xoá |
| `meal.errors.photoLibraryPermissionDenied` | Xoá |
| `meal.errors.imageCompressionFailed` | Xoá |
| `meal.errors.unknown` | Xoá — xem D4 |
| `meal.errors.openSettings` → `common.openSettings` | Di chuyển, không xoá — đây là **nhãn hành động**, không phải message lỗi; namespace `common` đã chứa các nhãn hành động chung (`save`, `cancel`, `confirm`) |

Sau delta này namespace `meal.errors` không còn khóa nào và biến mất khỏi cả 2 locale.

### D3 — Thay `isPermissionError()` bằng thuộc tính khai báo `RecoveryAction` trên mã lỗi

**Quyết định**: bổ sung một thuộc tính khai báo `RecoveryAction` cho từng mã lỗi trong `error-catalog.md` §4, giá trị `OPEN_OS_SETTINGS` hoặc `NONE`, suy ra trực tiếp từ cột `UIBehavior` đã có. UI hiển thị affordance "Mở Cài đặt" khi và chỉ khi mã lỗi đang hiển thị có `RecoveryAction = OPEN_OS_SETTINGS` — không dựa vào danh sách mã lỗi khai báo riêng ở màn hình.

**Lý do**: `UIBehavior` trong catalog đã là nguồn sự thật cho hành vi này ("hướng dẫn mở Settings hệ điều hành"); `isPermissionError()` chỉ là bản sao thứ hai của cùng thông tin, đặt sai chỗ (trong feature) và không nhìn thấy được từ spec. Chuyển thành thuộc tính khai báo giữ nguyên affordance mà không cần một hàm phân loại riêng, và mở rộng tự nhiên khi catalog có mã lỗi quyền mới.

| Mã lỗi | `UIBehavior` trong catalog §4 (tinh gọn) | `RecoveryAction` |
| --- | --- | --- |
| `MEAL-001` | Thông báo + hướng dẫn mở Settings hệ điều hành để cấp quyền | `OPEN_OS_SETTINGS` |
| `MEAL-002` | Thông báo + hướng dẫn mở Settings hệ điều hành | `OPEN_OS_SETTINGS` |
| `MEAL-004` | Thông báo + hướng dẫn mở Settings hệ điều hành | `OPEN_OS_SETTINGS` |
| `MEAL-003`, `MEAL-005`, `VAL-001`, `VAL-002`, `SETTINGS-001`, `SETTINGS-002`, `SYS-001` | Không có hướng dẫn mở Settings | `NONE` |

**Mở rộng ngoài phát biểu của CR-001 §1**: CR-001 chỉ nêu MEAL-001/002, nhưng `UIBehavior` của **MEAL-004** (quyền Microphone, US-1.2) cũng yêu cầu hướng dẫn mở Settings, và US-1.2_spec §6 đã ghi đúng như vậy. Vì vậy MEAL-004 nhận `OPEN_OS_SETTINGS` và US-1.2 được cập nhật tương ứng (BR-US1.2-4, AC-3). Xem OQ-2.

> **Đính chính v1.1 (2026-07-26, phát hiện khi build checklist `CR-001-FE`)**: bản v1.0 của mục này
> viết "contract A hiện chưa có affordance nào" và kết luận US-1.2 đang chạy thiếu so với spec.
> **Sai.** Affordance cho MEAL-004 **đã tồn tại** — `VoiceRecordingScreen.tsx` (dòng 71–77) so sánh
> tay `errorCode === ERROR_CODES.MICROPHONE_PERMISSION_DENIED` rồi hiện nút `meal.errors.openSettings`.
> Bản chất vấn đề vì vậy **không phải gap spec–hành vi**, mà là **bản sao thứ ba** của cùng một tri
> thức "mã lỗi nào cần mở Settings": `error-catalog.md` cột `UIBehavior`, `isPermissionError()` trong
> contract B, và điều kiện hardcode trong `VoiceRecordingScreen`. Điều này **củng cố** D3 (thay 3 bản
> sao bằng 1 thuộc tính khai báo) và **không đổi** kết luận nào của D1–D4. Hệ quả thực tế: khối lượng
> `CR-001-FE` cho MEAL-004 nhỏ hơn v1.0 hàm ý (đổi điều kiện sẵn có, không phải thêm affordance mới),
> nhưng phạm vi file **rộng hơn CR-001 §1**: `VoiceRecordingScreen.tsx` là **consumer thứ 3** cần sửa,
> ngoài 2 consumer của contract B mà CR-001 §1 liệt kê.

### D4 — Xoá `meal.errors.unknown`

**Quyết định**: xoá. `SYS-001` chỉ còn một khóa duy nhất là `errors.SYS-001`.

**Lý do**: hai khóa hiện có nội dung **giống nhau từng chữ** ở cả `en.json` và `vi.json` (kiểm chứng 2026-07-26) nên xoá không làm mất bản dịch nào; giữ hai khóa trùng nghĩa cho cùng một mã lỗi là đúng nguyên nhân gây trôi text ở CR-001 §1 hệ quả 1, và không có cơ chế nào phát hiện được khi nó xảy ra.

## 1. Overview

CR này không đổi phạm vi nghiệp vụ của US-1.1 hay US-1.2: không thêm/bớt luồng, không đổi mã lỗi nào trong `error-catalog.md` §4. Thay đổi nằm ở **cách spec phát biểu hợp đồng lỗi**: một error contract dùng chung cho toàn app, một khóa i18n duy nhất cho mỗi mã lỗi, và affordance "Mở Cài đặt" trở thành thuộc tính khai báo của mã lỗi thay vì logic riêng của màn hình.

## 2. Business Rules

- **BR-US1.1-4** _(CR-001-New)_: Toàn bộ mã lỗi của US-1.1 (MEAL-001, MEAL-002, MEAL-003, SYS-001) thuộc một error contract dùng chung của ứng dụng; mỗi mã lỗi có đúng một thông báo hiển thị, được chọn theo mã lỗi (Xem `error-catalog.md` §6).
- **BR-US1.1-5** _(CR-001-New)_: Hành động "Mở Cài đặt" chỉ hiển thị cho mã lỗi có `RecoveryAction = OPEN_OS_SETTINGS` trong `error-catalog.md` — trong US-1.1 là MEAL-001 và MEAL-002.
- **BR-US1.2-3** _(CR-001-New)_: Toàn bộ mã lỗi của US-1.2 (MEAL-004, MEAL-005, SYS-001) thuộc cùng error contract dùng chung nêu trên; mỗi mã lỗi có đúng một thông báo hiển thị, được chọn theo mã lỗi.
- **BR-US1.2-4** _(CR-001-New)_: MEAL-004 có `RecoveryAction = OPEN_OS_SETTINGS`, nên thông báo lỗi quyền Microphone hiển thị kèm hành động "Mở Cài đặt" — khớp `UIBehavior` của MEAL-004 trong `error-catalog.md`.

## 7. Error Paths

Không thêm/bớt/đổi mã lỗi nào. Chỉ làm rõ nguồn của affordance "Mở Cài đặt" trong cột Description:

| US | Mã lỗi | Delta |
| --- | --- | --- |
| US-1.1 | `MEAL-001` | _(CR-001-Update)_ — hành động mở Settings hệ điều hành nay dẫn xuất từ `RecoveryAction = OPEN_OS_SETTINGS`, không phải mô tả tự do |
| US-1.1 | `MEAL-002` | _(CR-001-Update)_ — như trên |
| US-1.2 | `MEAL-004` | _(CR-001-Update)_ — như trên; đây cũng là lần đầu affordance này được ràng buộc tường minh cho luồng thu âm |

## 10. UI Rules

- **US-1.1** _(CR-001-Update)_: rule về thông báo lỗi trên `SCR_MEAL_001` bổ sung điều kiện — banner/toast hiển thị thêm hành động "Mở Cài đặt" khi mã lỗi có `RecoveryAction = OPEN_OS_SETTINGS` (MEAL-001, MEAL-002); các mã lỗi khác chỉ hiển thị thông báo.
- **US-1.2** _(CR-001-Update)_: rule về thông báo lỗi bổ sung điều kiện tương tự cho MEAL-004.

## 11. Acceptance Criteria (BDD)

**AC-4 (US-1.1): Từ chối quyền truy cập Camera** _(CR-001-Update)_

```gherkin
Given người dùng chọn chụp ảnh trên màn hình Ghi Nhận Bữa Ăn (SCR_MEAL_001)
When hệ điều hành báo quyền truy cập Camera đã bị từ chối
Then hệ thống hiển thị thông báo yêu cầu cấp quyền và không mở camera
And thông báo hiển thị kèm hành động mở Cài đặt hệ điều hành
And hệ thống không tạo bữa ăn mới
```

**AC-5 (US-1.1): Từ chối quyền truy cập Thư viện ảnh** _(CR-001-Update)_

```gherkin
Given người dùng chọn chọn ảnh từ thư viện trên màn hình Ghi Nhận Bữa Ăn (SCR_MEAL_001)
When hệ điều hành báo quyền truy cập Thư viện ảnh đã bị từ chối
Then hệ thống hiển thị thông báo yêu cầu cấp quyền và không mở thư viện ảnh
And thông báo hiển thị kèm hành động mở Cài đặt hệ điều hành
And hệ thống không tạo bữa ăn mới
```

**AC-3 (US-1.2): Từ chối quyền truy cập Microphone** _(CR-001-Update)_

```gherkin
Given người dùng chọn phương thức "Giọng nói" trên màn hình Ghi Nhận Bữa Ăn (SCR_MEAL_001)
When hệ điều hành báo quyền truy cập Microphone đã bị từ chối
Then hệ thống hiển thị thông báo yêu cầu cấp quyền và không bắt đầu thu âm
And thông báo hiển thị kèm hành động mở Cài đặt hệ điều hành
And hệ thống không tạo bữa ăn mới
```

## Open Questions cho human BA review

| ID | Câu hỏi | Vì sao cần người quyết |
| --- | --- | --- |
| OQ-1 | Ai sửa `docs/common/error-catalog.md` (thêm `RecoveryAction` vào §4, ghi quy ước khóa i18n vào §6) — task này hay `CR-001-FE`? | Đây là tài liệu quy ước dùng chung cho mọi US, nằm ngoài danh sách deliverable của `CR-001-SPEC`; D2 và D3 chỉ có nguồn sự thật đầy đủ sau khi catalog được sửa |
| OQ-2 | Affordance "Mở Cài đặt" cho MEAL-004 nằm trong `CR-001-FE` hay tách thành việc riêng? | Là gap giữa spec và hành vi hiện tại, phát hiện khi phân tích CR (xem D3), không có trong phát biểu scope của CR-001 §1 |
| OQ-3 | CR-001 §1 hệ quả 2 phát biểu `error-catalog.md` §6 "chỉ định nghĩa một quy ước" khóa i18n — §6 thực tế không nói gì về định dạng khóa. Có cần sửa lại mô tả CR không? | Tiền đề của CR bị lệch so với tài liệu được dẫn; D2 vẫn giữ kết luận nhưng bằng lý do khác |

## Phase 5.5 — API spec inline update

**N/A** — MVP là kiến trúc client-only, không có backend/API thuộc dự án (ADR-002); §8 API Endpoint và §12 API Spec Changes của template đều rỗng nên đã bỏ hoàn toàn. Không có file nào trong `docs/api/` cần sửa.
