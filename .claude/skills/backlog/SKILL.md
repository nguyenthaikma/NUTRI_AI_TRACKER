---
name: backlog
description: 'Quản lý product backlog: hiển thị trạng thái tất cả US, sync US mới, cập nhật status. Use when user says "backlog", "xem backlog", "update backlog", "US nào ready".'
---

# Backlog

## Reference Files

Read these before executing the workflow:

- `docs/requirements/UserStories.md`
- `docs/tasks/sprint-*/sprint-*-tracking.md`
- `docs/tasks/basic-design/basic-design-tracking.md`

## Metadata

- **Argument hint**: `[update <US-ID> <status> <sprint?>]`
- **Agent**: `.claude/agents/project-manager.md`
- **Output**: `docs/tasks/product-backlog.md`

Quản lý Product Backlog tại `docs/tasks/product-backlog.md`.

**Adopt Agent Persona**: Đọc `.claude/agents/project-manager.md` → adopt persona Project Manager trước khi thực hiện.

## Cách dùng

- `backlog` → Hiển thị toàn bộ backlog + sync US mới (nếu có)
- `backlog update US-1.4 in-sprint Sprint-2` → Cập nhật status 1 US
- `backlog update US-1.4 done Sprint-1` → Mark US hoàn thành

---

## Quy trình

### 1. Đọc context

- Đọc `docs/tasks/product-backlog.md` (nếu đã tồn tại)
- Đọc `docs/requirements/UserStories.md` để lấy danh sách US mới nhất
- Đọc tất cả `docs/tasks/sprint-*/sprint-*-tracking.md` để lấy trạng thái hiện tại

### 2. Sync US mới

So sánh US IDs trong `UserStories.md` với backlog hiện tại:

- US có trong UserStories nhưng **chưa có** trong backlog → **append** vào cuối với `# = tiếp theo`, status = `📋 not started`
- US đã có trong backlog → giữ nguyên, không thay đổi thứ tự

### 3. Tự động cập nhật status từ sprint tracking

Dựa trên dữ liệu sprint-tracking:

- US có tất cả tasks = `done` → `✔️ done`
- US có tasks đang trong sprint → `🔄 in-sprint (Sprint N)`
- US chưa vào sprint + tất cả dependencies `done` → `🆕 ready`
- US chưa vào sprint + có dependency chưa `done` → `🚫 blocked`

### 3b. Tính Productivity Summary (Sprint US ✔️ Done + Design Basic)

#### Nguồn dữ liệu gồm 2 phần

1. **Sprint tasks**: từ `sprint-*/sprint-*-tracking.md`, chỉ lấy tasks thuộc US có status `done`. Parse cột `AI Confidence %` và `Review Result` từ bảng **All Tasks Status**. Bỏ qua rows có `N/A (pre-existing)` khi tính calibration.
2. **Design Basic artifacts**: từ `basic-design-tracking.md`, lấy tất cả rows có cả `Est (h)` và `Actual (h)` đã điền (bỏ qua rows `-`).

##### Tính aggregate gộp cả 2 nguồn

- **Avg Est (h) — Traditional** = trung bình `Est (h)` trên tất cả items (sprint tasks + design artifacts có data)
- **Avg Actual (h) — With AI** = trung bình `Actual (h)` trên tất cả items
- **Avg Saving %** = trung bình `Saving %` trên tất cả items
- **Total Est (h) — Traditional** = tổng `Est (h)` từ sprint tasks + design artifacts
- **Total Actual (h) — With AI** = tổng `Actual (h)` từ sprint tasks + design artifacts
- **Total Saving %** = `(Total Est - Total Actual) / Total Est × 100`
- **By Task Type** = group tasks theo Type → tính các metrics per type:
  - **Avg Est, Avg Actual, Avg Saving %** — như trước
  - **Avg AI Confidence %** = trung bình cột `AI Confidence %` của task rows (bỏ qua N/A)
  - **Pass Rate %** = `count(Review Result = pass_first) / total tasks có Review Result × 100`
  - **Calibration Gap** = `Avg AI Confidence % - Pass Rate %`
    - Âm → AI overconfident (cần cải thiện skill hoặc review criteria)
    - Dương → AI underconfident (có thể giảm review depth)
    - Gần 0 → calibration tốt
  - **Why?** — AI tự draft dựa trên saving % + calibration gap:
    - Saving % cao + gap gần 0 → rule-based, AI gen tốt, calibration accurate
    - Saving % thấp + gap âm lớn → AI overconfident, cần cải thiện skill
    - Saving % thấp + gap dương → task phức tạp, AI biết mình không chắc
  - Nếu chưa đủ data (< 3 tasks cùng type) → ghi `"Chưa đủ data"` cho các cột calibration _(rule này chỉ áp dụng cho sprint task types, KHÔNG áp dụng cho dòng "Design Basic")_
  - PM review và refine nếu cần — không bắt buộc
- Nếu chưa có US Done → giữ `-` tất cả

### 3c. Tổng hợp Design Basic (từ basic-design-tracking.md)

Đọc `docs/tasks/basic-design/basic-design-tracking.md`:

- Lấy tất cả artifacts có `Est (h)` hoặc `Actual (h)` đã điền
- Bỏ qua rows chưa có data (Est = `-`)
- Tính aggregate cho **1 dòng "Design Basic"** trong bảng By Task Type:
  - **Count** = số artifacts đã có data
  - **Avg Est** = trung bình `Est (h)` của các artifacts có data
  - **Avg Actual** = trung bình `Actual (h)` của các artifacts có data
  - **Avg Saving %** = trung bình `Saving %` của các artifacts có data
  - **Avg AI Confidence %** = trung bình `AI Confidence %` (bỏ qua `-`)
  - **Pass Rate %** = `count(Review Result = pass_first) / total artifacts có Review Result × 100`
  - **Calibration Gap** = `Avg AI Confidence % - Pass Rate %`
  - **Why?** — AI tự draft theo logic giống Step 3b
- Nếu chưa có artifact nào có data → dòng "Design Basic" hiển thị `-` tất cả

### 4. Nếu có argument `update`

Cập nhật thủ công 1 US theo argument:

- `backlog update <US-ID> <status> [sprint-name]`
- Ghi trực tiếp vào `docs/tasks/product-backlog.md`

### 5. Hiển thị kết quả

Sau khi sync + update, hiển thị:

#### Summary

```text
| Total | ✔️ done | 🔄 in-sprint | 🆕 ready | 🚫 blocked | 📋 not started |

_(chỉ tính US ✔️ Done)_
| Metric | Value |
| Avg Est (h) — Traditional | - |
| Avg Actual (h) — With AI | - |
| **Avg Saving %** | **-** |
| Total Est (h) — Traditional | - |
| Total Actual (h) — With AI | - |
| **Total Saving %** | **-** |

| Type | Count | Avg Est (h) — Traditional | Avg Actual (h) — With AI | Avg Saving % | Why? |
_(dòng "Design Basic" = aggregate PRD+ARCH+DB+US+UIUX+BF từ basic-design-tracking.md)_

| Type | Avg AI Confidence % | Pass Rate % | Calibration Gap |
_(sprint task types: < 3 tasks → "Chưa đủ data"; Design Basic: luôn tính nếu có ≥ 1 artifact có data)_
```

##### Ready to pick (🆕 ready)

```text
| # | US-ID | Story | Epic | Priority | Depends On |
```

###### In Sprint

```text
| # | US-ID | Story | Sprint |
```

---

## Template

Output format định nghĩa tại: `.claude/templates/management/product-backlog-tmp.yaml`

---

## Khi nào chạy `backlog`

| Tình huống                                     | Action                                                       |
| ---------------------------------------------- | ------------------------------------------------------------ |
| Trước `sprint plan`                            | Chạy `backlog` để xem US nào `ready` → nhặt vào sprint       |
| BA thêm US mới vào UserStories.md              | Chạy `backlog` để sync US mới vào backlog                    |
| Sprint kết thúc                                | Chạy `backlog` để update status US đã done                   |
| PM muốn overview tiến độ                       | Chạy `backlog` để xem tổng quan                              |
| Sau khi điền data vào basic-design-tracking.md | Chạy `backlog` để cập nhật dòng "Design Basic" trong summary |

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
