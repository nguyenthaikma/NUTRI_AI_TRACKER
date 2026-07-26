# CR-001-SPEC Output — Gộp 2 error contract song song về 1 contract duy nhất

> **Task**: CR-001-SPEC | **Type**: SPEC | **Mode**: AI | **CR**: CR-001
> **Affected US**: US-1.1, US-1.2 | **Reviewer**: BA
> **Skill**: `cr-spec` | **Agent**: `business-analyst` | **Date**: 2026-07-26

## 1. Scope Delivered

Phân tích delta ở mức spec cho việc gộp 2 error contract FE, và **chốt cả 4 điểm quyết định** mà
`CR-001.md` mục 1 để mở. Không có dòng code nào bị sửa — code thuộc phạm vi `CR-001-FE`.

| File | Trạng thái | Nội dung |
| --- | --- | --- |
| `docs/tasks/changes/CR-spec/CR-001-SPEC.md` | Mới | Delta doc: 4 quyết định (D1–D4) + BR mới + delta khóa i18n + AC cập nhật + 3 open question |
| `docs/spec/US-spec/US-1.1_spec.md` | Sửa inline | +BR-US1.1-4, +BR-US1.1-5; §6 (MEAL-001, MEAL-002); §10; AC-4, AC-5 |
| `docs/spec/US-spec/US-1.2_spec.md` | Sửa inline | +BR-US1.2-3, +BR-US1.2-4; §6 (MEAL-004); §10; AC-3 |
| `docs/tasks/changes/CR-tasks/CR-001.md` | Sửa | Thêm `## 3. Impact Analysis` (3.1 Spec Impact, 3.2 Layer Impact); đánh số lại mục 3→4, 4→5; sửa 2 cross-reference bị lệch; Change Log v1.1 |
| `docs/common/error-catalog.md` | **CHƯA sửa** | Có trong bảng "Files cần sửa" nhưng cố ý không sửa — xem OQ-1 mục 4 |

Phase 5.5 (inline update API spec) = **N/A** — MVP client-only, không có backend thuộc dự án
(ADR-002); `docs/api/` không có file nào cần sửa. §8 API Endpoint và §12 API Spec Changes của template
`cr-spec` đều rỗng nên đã bỏ hoàn toàn khỏi delta doc.

## 2. Bốn quyết định đã chốt

| ID | Quyết định | Cơ sở |
| --- | --- | --- |
| D1 | Contract đích = **A** (`frontend/src/lib/errors.ts`); xoá contract B | Tập mã lỗi của A trùng 1:1 cột `Code` của catalog §4 (7/10 code) và đang được 4/5 US dùng; gộp về 1 kiểu lỗi loại bỏ rủi ro "MEAL-00X âm thầm bị quy về SYS-001" bằng cấu trúc |
| D2 | MEAL-001/002/003 → khóa `errors.MEAL-00X`; xoá toàn bộ `meal.errors.*` | Khóa sinh từ mã lỗi là **toàn phần** (mỗi dòng catalog suy ra đúng 1 khóa → không thể thiếu khóa), và 7/10 mã lỗi đã dùng quy ước này. **Không** phải vì catalog §6 bắt buộc — xem mục 3 |
| D3 | `isPermissionError()` → thuộc tính khai báo `RecoveryAction` (`OPEN_OS_SETTINGS` \| `NONE`) trên từng mã lỗi trong catalog §4 | Cột `UIBehavior` đã là nguồn sự thật cho hành vi này; helper chỉ là bản sao thứ hai đặt trong feature, spec không nhìn thấy được |
| D4 | Xoá `meal.errors.unknown` | Trùng nội dung từng chữ với `errors.SYS-001` ở cả 2 locale → xoá không mất bản dịch nào |

Một khóa được **di chuyển, không xoá**: `meal.errors.openSettings` → `common.openSettings` (là nhãn
hành động, không phải message lỗi; namespace `common` đã chứa `save`/`cancel`/`confirm`).

## 3. Phát hiện: 1 tiền đề của CR-001 không đúng

`CR-001.md` mục 1 hệ quả 2 phát biểu `error-catalog.md` §6 "chỉ định nghĩa **một** quy ước" map
code → i18n key, và kết luận contract B "đang lệch khỏi tài liệu chung".

**§6 thực tế không nói gì về định dạng khóa i18n.** Toàn văn 4 bullet của §6 chỉ yêu cầu: US-spec
reference `Code`; FE map theo `Code` (constants/enum) và không hardcode `UserMessage`; QA thiết kế test
case theo `Code`; không tạo domain `AUTH`. Theo tài liệu như đang viết, **bảng tra tay của contract B
vẫn compliant** — nó cũng map theo `Code`, chỉ khác định dạng khóa đích.

Ảnh hưởng tới quyết định: **không đổi kết luận D2**, nhưng lý do phải khác — chọn `errors.MEAL-00X`
vì tính toàn phần và vì đa số mã lỗi đang dùng, không vì catalog mandate. Đã ghi thành OQ-3.

Nguồn có thể gây ra tiền đề lệch này: header comment của `frontend/src/lib/errors.ts` khẳng định
`errors.<CODE>` là "Catalog rule (error-catalog.md §6)" — một rule không tồn tại trong catalog.

## 4. Điểm reviewer BẮT BUỘC quyết trước khi unblock `CR-001-FE`

| ID | Vấn đề | Vì sao chặn |
| --- | --- | --- |
| OQ-1 | `error-catalog.md` chưa được sửa (thêm `RecoveryAction` vào §4, ghi quy ước khóa i18n vào §6). Ai làm — task này hay `CR-001-FE`? | **Đây là gap thật, không chỉ là thủ tục**: 4 BR mới trong US-1.1/US-1.2 spec đang reference `RecoveryAction` như một thuộc tính của catalog, nhưng catalog chưa có thuộc tính đó → reference treo lơ lửng cho tới khi OQ-1 được xử lý. `CR-001-FE` cần catalog làm nguồn sự thật để biết mã lỗi nào mang `OPEN_OS_SETTINGS` |
| OQ-2 | Affordance "Mở Cài đặt" cho **MEAL-004** nằm trong `CR-001-FE` hay tách riêng? | `CR-001.md` mục 1 chỉ nêu MEAL-001/002. Nhưng `UIBehavior` của MEAL-004 trong catalog §4 cũng yêu cầu hướng dẫn mở Settings, và US-1.2_spec §6 đã ghi đúng vậy — trong khi contract A không có affordance nào, tức US-1.2 đang chạy thiếu so với spec của chính nó. AI quyết định đưa vào scope (spec-true), nhưng đây là **phạm vi rộng hơn CR-001 mô tả** → cần reviewer xác nhận |
| OQ-3 | Có sửa lại phát biểu ở `CR-001.md` mục 1 hệ quả 2 không? | Tiền đề lệch so với tài liệu được dẫn (mục 3 ở trên). Không ảnh hưởng kết luận, nhưng để nguyên thì lần đọc CR sau sẽ tiếp tục tin một rule không tồn tại |

## 5. Verification đã chạy

Orchestrator kiểm chứng độc lập 3 claim quan trọng nhất của agent (không tin báo cáo trực tiếp):

| Claim | Cách kiểm | Kết quả |
| --- | --- | --- |
| `error-catalog.md` §6 không quy định định dạng khóa i18n | Đọc trực tiếp §6 (dòng 60–65) | ✅ Đúng — 4 bullet, không bullet nào nói về định dạng khóa |
| `meal.errors.unknown` trùng từng chữ với `errors.SYS-001` ở cả 2 locale | Parse `en.json` + `vi.json`, so sánh giá trị | ✅ Đúng — `"Something went wrong, please try again"` / `"Đã có lỗi xảy ra, vui lòng thử lại"` |
| `UIBehavior` của MEAL-004 cũng yêu cầu hướng dẫn mở Settings | Đọc catalog §4 dòng MEAL-004 | ✅ Đúng — "Hiển thị thông báo + hướng dẫn mở Settings hệ điều hành; không bắt đầu thu âm" |
| `common` namespace đã có nhãn hành động chung (cơ sở cho việc di chuyển `openSettings`) | Liệt kê key của `common` ở 2 locale | ✅ Đúng — có `save`, `cancel`, `confirm`, `submit`… |

Markdownlint (`markdownlint-cli2` + `.markdownlint.jsonc`) trên 4 file bị tác động:

```text
Summary: 9 issues in 2 files
docs/spec/US-spec/US-1.1_spec.md:110,134,143,152,180  MD036/no-emphasis-as-heading
docs/spec/US-spec/US-1.2_spec.md:108,132,140,158      MD036/no-emphasis-as-heading
```

Cả 9 issue đều **có sẵn từ trước** (bold dùng làm heading cho AC — quy ước sẵn có của US-spec).
Baseline tại HEAD của cùng 2 file: **12 issue**. CR-001 không thêm violation nào và làm giảm 3 (các
dòng AC được tag `_(CR-001-Update)_` không còn là emphasis thuần). `CR-001-SPEC.md` và `CR-001.md`:
**0 issue**.

## 6. AI Confidence Report

- **Level**: 🟢 High
- **AI Confidence %**: 85%
- **Lý do**: Phạm vi delta nhỏ và khu trú (2 US, 4 quyết định); cả 4 quyết định đều dựa trên tài liệu
  kiểm chứng được (`error-catalog.md` §4/§6, 2 file locale) và đã được verify độc lập ở mục 5. Điểm
  trừ nằm ở OQ-1 và OQ-2 — 2 việc cần người quyết, không phải chỗ AI không chắc.
- **Self-Check**:
  - [x] Chốt đủ 4/4 điểm quyết định của CR-001 mục 1, không defer điểm nào
  - [x] Chỉ viết delta — không copy lại nội dung spec không thay đổi
  - [x] Chỉ liệt kê spec document trong "Files cần sửa"; không liệt kê file code
  - [x] Inline tag `_(CR-001-New)_` / `_(CR-001-Update)_` đúng format skill Phase 5
  - [x] Không append history section vào US-spec (đúng quy tắc "thay nội dung trực tiếp")
  - [x] Không sửa cột status ở CR-001 Section 2 trong lúc chạy skill (orchestrator sở hữu)
  - [x] Markdownlint: không thêm violation mới
- **Uncertain Areas**:
  - `RecoveryAction` là thuộc tính **mới** do CR này đặt ra cho catalog. Tên và tập giá trị
    (`OPEN_OS_SETTINGS` | `NONE`) là đề xuất của AI, chưa có tiền lệ trong dự án — reviewer có thể
    muốn tên khác hoặc muốn biểu diễn khác (VD: enum mở rộng sẵn cho `RETRY`).
  - Đánh đổi của D2 (khóa `errors.MEAL-001` không tự diễn giải cho người dịch) được bù bằng
    `error-catalog-index.md`. Nếu team có translator ngoài, đánh đổi này có thể không chấp nhận được.
- **Questions for Reviewer**: OQ-1, OQ-2, OQ-3 ở mục 4.
- **Recommendation**: Review được ngay. **Xử lý OQ-1 trước khi execute `CR-001-FE`** — nếu không,
  FE sẽ implement `RecoveryAction` mà catalog chưa có định nghĩa tương ứng.

## 7. Thứ tự chạy tiếp theo

1. BA review + approve `CR-001-SPEC` (kèm quyết định OQ-1, OQ-2, OQ-3).
2. Sửa `error-catalog.md` theo kết luận OQ-1.
3. `execute CR-001-FE` — xoá contract B, mở rộng contract A, sửa 2 consumer, cập nhật i18n 2 locale.
4. `US-1.1-TC` **sau** khi CR-001 xong, để TC viết một lần theo contract đã gộp (lý do ở `CR-001.md`
   mục 4).
