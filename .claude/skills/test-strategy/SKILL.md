---
name: test-strategy
description: >
  Phân tích bug/issue và xác định chiến lược test phù hợp (Tier 1/2/3)
  trước khi thực thi. Dùng khi nhận một BUG-* hoặc issue cần test,
  để tránh chạy sai tier (VD: dùng UI mock cho BE side-effect bug).
  Trigger: "test-strategy BUG-X", "chiến lược test for BUG-X", "nên test tier nào".
---

# Test Strategy

## Mục tiêu

Xác định **tier test phù hợp** cho một bug/issue trước khi thực thi — dựa trên khả năng
verify kết quả, không phán theo bug type (FE/BE).

---

## Ba tier

| Tier   | Tên   | Khi nào dùng                                          | Công cụ                                            |
| ------ | ----- | ----------------------------------------------------- | -------------------------------------------------- |
| Tier 1 | FE/UI | Expected result quan sát được trực tiếp trên màn hình | playwright-cli + mock API                          |
| Tier 2 | API   | Expected result nằm trong API response, không cần UI  | playwright-cli `eval fetch` — API thật, không mock |
| Tier 3 | DB    | Side-effect trong DB, không expose qua bất kỳ API nào | Tier 2 thật → SQL query cho user tự verify         |

---

## Decision tree

Câu hỏi theo thứ tự:

**Q1**: Expected result có thể quan sát trực tiếp trên UI không?
(text hiển thị, trạng thái element, component ẩn/hiện, badge, toast...)

- Có → **Tier 1**
- Không → Q2

**Q2**: Expected result có nằm trong API response không?
(field trong JSON response trả về sau action)

- Có → **Tier 2**
- Không → Q3

**Q3**: Expected result là side-effect trong DB, không expose qua API không?
(audit field, flag nội bộ như `is_changed`, trigger, log table...)

- Có → **Tier 2 + Tier 3**

**Q4**: Một phần verify được trên UI, một phần cần API hoặc DB?

- → Chạy **nhiều tier độc lập**, ghi rõ tier nào verify điều gì

---

## Lưu ý thực thi

**Tier 1** — an toàn:

- Dùng `playwright-cli route` để mock API → không ghi DB
- Có thể chạy lại nhiều lần mà không cần reset data

**Tier 2** — có tác dụng phụ:

- Gọi API thật → ghi vào DB dev
- Cần precondition data thật trong DB (record đúng trạng thái)
- Không rollback được sau khi chạy — phải confirm với user trước
- Dùng `playwright-cli eval "fetch(...)"` trong browser context

**Tier 3** — không tự thực hiện:

- AI chỉ cung cấp SQL query, user tự chạy trên DB
- Chạy ngay sau Tier 2 khi data vừa được ghi

---

## Output bắt buộc trước khi thực thi

Trước khi chạy bất kỳ test nào, xuất ra bảng phân tích và hỏi confirm:

```text
Bug: BUG-X.Y-ZZZ
Expected result có verify được trên UI? <Có/Không — lý do>
Expected result có trong API response?   <Có/Không — field nào>
Expected result là DB side-effect?       <Có/Không — field/table nào>

Chiến lược: Tier N [+ Tier M]
Lý do: <1 câu>
Precondition cần chuẩn bị: <nếu Tier 2/3, mô tả data cần có trong DB>
```

Chờ user confirm trước khi chuyển sang thực thi.

---

## Ví dụ thực tế

**BUG-3.4-007** (Drawer hiển thị "Bước 1" với request từ TM):

- UI có thể quan sát: Có — text "Bước 1" ẩn/hiện trên drawer
- → **Tier 1** với mock API (`approvalSteps: []`, `step1Status: "approved"`)

**BUG-3.4-008** (HR approve không set `is_changed=True` trên DB):

- UI có thể quan sát: Không — `is_changed` không hiển thị trên UI
- API response có field liên quan: Không — field này không expose
- DB side-effect: Có — column `is_changed` trên bảng `remote_work_dates`
- → **Tier 2 + Tier 3**
  - Tier 2: gọi POST review thật, verify `hrStatus=approved` trong response
  - Tier 3: SQL query `SELECT is_changed FROM remote_work_dates WHERE ...`
