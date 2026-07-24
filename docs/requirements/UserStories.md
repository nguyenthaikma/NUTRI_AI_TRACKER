# User Stories — NutriAITracker

**Phiên bản**: 1.0
**Ngày**: 2026-07-24
**Nguồn**: `docs/requirements/PRD.md` (v1.1) + `docs/requirements/elicitation-log.md`
**Phạm vi**: MVP — Phase 1→3 (client-only, mobile React Native/Expo)
**Actor duy nhất**: Người dùng cuối (End User) — không có admin/coach/family, không có đăng nhập/tài khoản

---

## 1. Tổng quan

Toàn bộ stories dưới đây được suy ra trực tiếp từ FR1–FR10 trong PRD. Mỗi story chỉ có một actor (End User) vì MVP không có role nào khác (xem PRD §3.1). Không có story nào liên quan tới backend, đồng bộ cloud, hoặc đăng nhập vì các mục này nằm ngoài phạm vi MVP (PRD §5 Out of Scope).

### 1.1 Bảng tổng hợp

| No  | Epic                           | Story ID | Priority    | Tên Story                        | FR liên quan |
| --- | ------------------------------ | -------- | ----------- | -------------------------------- | ------------ |
| 1   | Epic 1: Ghi Nhận Bữa Ăn        | US-1.1   | Must Have   | Log bữa ăn bằng ảnh              | FR1          |
| 2   | Epic 1: Ghi Nhận Bữa Ăn        | US-1.2   | Must Have   | Log bữa ăn bằng giọng nói        | FR1          |
| 3   | Epic 1: Ghi Nhận Bữa Ăn        | US-1.3   | Should Have | Log bữa ăn bằng nhập text        | FR1          |
| 4   | Epic 2: Xử Lý AI & Sửa Kết Quả | US-2.1   | Must Have   | Xem kết quả AI bóc tách bữa ăn   | FR2, FR4     |
| 5   | Epic 2: Xử Lý AI & Sửa Kết Quả | US-2.2   | Must Have   | Sửa kết quả AI qua re-prompt     | FR3          |
| 6   | Epic 3: Lịch Sử Bữa Ăn         | US-3.1   | Must Have   | Xem danh sách bữa ăn theo ngày   | FR5          |
| 7   | Epic 3: Lịch Sử Bữa Ăn         | US-3.2   | Must Have   | Xem chi tiết bữa ăn              | FR6          |
| 8   | Epic 4: Dashboard Phân Tích    | US-4.1   | Should Have | Xem dashboard tiến độ dinh dưỡng | FR7          |
| 9   | Epic 5: AI Coach               | US-5.1   | Could Have  | Nhận gợi ý chủ động từ AI Coach  | FR8          |
| 10  | Epic 6: Settings               | US-6.1   | Must Have   | Chuyển đổi ngôn ngữ ứng dụng     | FR9          |
| 11  | Epic 6: Settings               | US-6.2   | Should Have | Thiết lập DailyGoal thủ công     | FR10         |

**Tổng kết**: Must Have: 7 | Should Have: 3 | Could Have: 1 | Won't Have: 0 | Tổng: 11 stories

### 1.2 Lý do Priority (MoSCoW)

| Story ID | Lý do                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------- |
| US-1.1   | Phương thức nhập liệu chính, headline differentiator của sản phẩm (PRD §1.1 Goals) — không có thì không log được bằng ảnh |
| US-1.2   | Phương thức nhập liệu chính, đồng cấp với ảnh trong Goals — differentiator cốt lõi                                        |
| US-1.3   | Là fallback thủ công (BR1.3) khi ảnh/voice không khả dụng — có workaround (2 phương thức kia) nên không blocking          |
| US-2.1   | Không có bước này thì không có tính năng cốt lõi nào của app hoạt động được                                               |
| US-2.2   | Là cơ chế sửa lỗi AI DUY NHẤT trong MVP (BR3.1/BR3.2) — không có form sửa tay, không có workaround khác                   |
| US-3.1   | Core flow — không xem lại được dữ liệu đã log thì mất giá trị theo dõi dài hạn                                            |
| US-3.2   | Gộp tự nhiên với US-3.1 (view list + view detail), cùng mức độ cần thiết                                                  |
| US-4.1   | Hỗ trợ phân tích dài hạn, có giá trị cao nhưng không blocking core logging loop nếu thiếu tạm thời                        |
| US-5.1   | Tính năng nâng cao xây trên dữ liệu Dashboard đã có — nếu thiếu, app vẫn có giá trị theo dõi cơ bản                       |
| US-6.1   | i18n được chốt là yêu cầu bắt buộc từ MVP (FR9, quyết định elicitation), ảnh hưởng toàn bộ UI                             |
| US-6.2   | Cần thiết để Dashboard so sánh tiến độ có ý nghĩa, nhưng Dashboard tự nó là Should Have nên goal setup theo sau           |

---

## Epic 1: Ghi Nhận Bữa Ăn (Multimodal Meal Logging)

> **Nguồn**: FR1 (Đa phương thức nhập liệu bữa ăn). Ba phương thức (ảnh, voice, text) được tách thành 3 stories riêng vì mỗi phương thức có luồng thao tác và UI khác nhau (theo `user-stories-rule.md` — Story Granularity).

### US-1.1: Log bữa ăn bằng ảnh

- **Epic**: Epic 1 — Ghi Nhận Bữa Ăn
- **Status**: Draft
- **Priority**: Must Have
- **Traceability**: FR1, BR1.1, BR1.2

#### Story

As a Người dùng cuối,
I want chụp ảnh món ăn hoặc chọn ảnh có sẵn từ thư viện để ghi nhận một bữa ăn,
so that tôi không phải tự nhập thủ công thông tin dinh dưỡng của bữa ăn đó.

#### Acceptance Criteria

##### AC-1: Chụp ảnh trực tiếp

```gherkin
Given người dùng đang ở màn hình ghi nhận bữa ăn
When người dùng chụp một tấm ảnh món ăn bằng camera
Then hệ thống nhận ảnh vừa chụp làm đầu vào để xử lý bữa ăn
And hệ thống nén ảnh trước khi gửi đi xử lý
```

##### AC-2: Tải ảnh từ thư viện

```gherkin
Given người dùng đang ở màn hình ghi nhận bữa ăn
When người dùng chọn một ảnh có sẵn từ thư viện ảnh trên thiết bị
Then hệ thống nhận ảnh đã chọn làm đầu vào để xử lý bữa ăn
And hệ thống nén ảnh trước khi gửi đi xử lý
```

##### AC-3: Hủy thao tác chọn ảnh

```gherkin
Given người dùng mở camera hoặc thư viện ảnh để chọn ảnh cho bữa ăn
When người dùng hủy thao tác mà không chụp hoặc chọn ảnh nào
Then hệ thống quay lại màn hình ghi nhận bữa ăn ban đầu và không tạo bữa ăn mới
```

---

### US-1.2: Log bữa ăn bằng giọng nói

- **Epic**: Epic 1 — Ghi Nhận Bữa Ăn
- **Status**: Draft
- **Priority**: Must Have
- **Traceability**: FR1

#### Story

As a Người dùng cuối,
I want mô tả bữa ăn của mình bằng giọng nói,
so that tôi ghi nhận được bữa ăn nhanh chóng mà không cần gõ chữ hoặc chụp ảnh.

#### Acceptance Criteria

##### AC-1: Thu âm và gửi mô tả

```gherkin
Given người dùng đang ở màn hình ghi nhận bữa ăn
When người dùng thu âm một đoạn mô tả bữa ăn bằng giọng nói và kết thúc thu âm
Then hệ thống nhận đoạn ghi âm làm đầu vào để xử lý bữa ăn
```

##### AC-2: Hủy thu âm giữa chừng

```gherkin
Given người dùng đang thu âm mô tả bữa ăn
When người dùng hủy thao tác thu âm trước khi hoàn tất
Then hệ thống không tạo bữa ăn mới và quay lại màn hình ghi nhận ban đầu
```

---

### US-1.3: Log bữa ăn bằng nhập text

- **Epic**: Epic 1 — Ghi Nhận Bữa Ăn
- **Status**: Draft
- **Priority**: Should Have
- **Traceability**: FR1, BR1.3

#### Story

As a Người dùng cuối,
I want gõ mô tả bữa ăn bằng chữ,
so that tôi vẫn ghi nhận được bữa ăn khi việc chụp ảnh hoặc dùng giọng nói không phù hợp.

#### Acceptance Criteria

##### AC-1: Nhập và gửi mô tả bằng chữ

```gherkin
Given người dùng đang ở màn hình ghi nhận bữa ăn bằng text
When người dùng nhập mô tả bữa ăn bằng chữ và xác nhận gửi
Then hệ thống nhận nội dung chữ vừa nhập làm đầu vào để xử lý bữa ăn
```

##### AC-2: Không cho gửi mô tả rỗng

```gherkin
Given người dùng đang ở màn hình nhập text mô tả bữa ăn
When người dùng để trống nội dung và cố gắng xác nhận gửi
Then hệ thống ngăn việc gửi và yêu cầu người dùng nhập mô tả trước khi tiếp tục
```

---

## Epic 2: Xử Lý AI & Sửa Kết Quả (AI Processing & Correction)

> **Nguồn**: FR2 (AI Processing Layer), FR3 (Sửa kết quả qua re-prompt), FR4 (Lưu trữ dữ liệu bữa ăn local — mô tả như một hệ quả của việc AI xử lý thành công, không phải hành động riêng của người dùng nên không tách story riêng).

### US-2.1: Xem kết quả AI bóc tách bữa ăn

- **Epic**: Epic 2 — Xử Lý AI & Sửa Kết Quả
- **Status**: Draft
- **Priority**: Must Have
- **Traceability**: FR2, FR4, BR2.1, BR2.2

#### Story

As a Người dùng cuối,
I want xem kết quả bóc tách dinh dưỡng do AI trả về ngay sau khi gửi ảnh, giọng nói, hoặc text,
so that tôi biết được các chỉ số dinh dưỡng của bữa ăn mà không cần tự tra cứu database món ăn.

#### Acceptance Criteria

##### AC-1: Xử lý thành công và lưu bữa ăn

```gherkin
Given người dùng vừa gửi ảnh, giọng nói, hoặc mô tả chữ của một bữa ăn
When hệ thống gửi dữ liệu đầu vào lên dịch vụ AI để xử lý
Then hệ thống hiển thị trạng thái đang xử lý cho đến khi có kết quả
And khi có kết quả, hệ thống hiển thị tên món ăn, Calories, Protein, Fat, Carbs, và nhận xét (feedback) từ AI
And bữa ăn được lưu lại trên thiết bị để xem lại sau này
```

##### AC-2: Không có kết nối mạng hoặc AI không phản hồi

```gherkin
Given người dùng vừa gửi đầu vào của một bữa ăn để xử lý
When thiết bị không có kết nối mạng hoặc dịch vụ AI không phản hồi được
Then hệ thống thông báo cho người dùng rằng không thể xử lý bữa ăn vào lúc này
And bữa ăn không được lưu lại cho đến khi xử lý thành công
```

---

### US-2.2: Sửa kết quả AI qua re-prompt

- **Epic**: Epic 2 — Xử Lý AI & Sửa Kết Quả
- **Status**: Draft
- **Priority**: Must Have
- **Traceability**: FR3, BR3.1, BR3.2

#### Story

As a Người dùng cuối,
I want mô tả lại bữa ăn bằng chữ hoặc giọng nói khi AI bóc tách sai,
so that tôi nhận được kết quả dinh dưỡng chính xác hơn mà không cần tự sửa từng chỉ số.

#### Acceptance Criteria

##### AC-1: Gửi mô tả bổ sung để sửa kết quả

```gherkin
Given hệ thống vừa hiển thị kết quả bóc tách dinh dưỡng của một bữa ăn
When người dùng mô tả lại bữa ăn bằng chữ hoặc giọng nói để chỉnh sửa (ví dụ: "không phải phở bò, là phở gà")
Then hệ thống gửi mô tả bổ sung lên AI để tính toán lại kết quả
And hệ thống cập nhật hiển thị với tên món ăn và chỉ số dinh dưỡng mới
```

##### AC-2: Không có thao tác sửa tay trực tiếp từng chỉ số

```gherkin
Given hệ thống đang hiển thị kết quả bóc tách dinh dưỡng của một bữa ăn
When người dùng xem màn hình kết quả
Then hệ thống không cung cấp thao tác chỉnh sửa trực tiếp trên từng chỉ số Calories, Protein, Fat, hoặc Carbs
```

---

## Epic 3: Lịch Sử Bữa Ăn (Meal History)

> **Nguồn**: FR5 (Xem danh sách bữa ăn theo ngày), FR6 (Xem chi tiết bữa ăn). Gộp view list + view detail vào 2 stories liền kề theo CRUD heuristic (`user-stories-rule.md`).

### US-3.1: Xem danh sách bữa ăn theo ngày

- **Epic**: Epic 3 — Lịch Sử Bữa Ăn
- **Status**: Draft
- **Priority**: Must Have
- **Traceability**: FR5, BR5.1

#### Story

As a Người dùng cuối,
I want xem danh sách các bữa ăn đã ghi nhận, nhóm theo từng ngày,
so that tôi theo dõi được mình đã ăn những gì trong ngày.

#### Acceptance Criteria

##### AC-1: Hiển thị danh sách nhóm theo ngày

```gherkin
Given người dùng đã ghi nhận một hoặc nhiều bữa ăn
When người dùng mở màn hình danh sách bữa ăn
Then hệ thống hiển thị các bữa ăn được nhóm theo từng ngày
```

##### AC-2: Trạng thái chưa có bữa ăn nào

```gherkin
Given người dùng chưa ghi nhận bữa ăn nào
When người dùng mở màn hình danh sách bữa ăn
Then hệ thống hiển thị trạng thái chưa có dữ liệu thay vì một danh sách trống không giải thích
```

---

### US-3.2: Xem chi tiết bữa ăn

- **Epic**: Epic 3 — Lịch Sử Bữa Ăn
- **Status**: Draft
- **Priority**: Must Have
- **Traceability**: FR6, BR6.1, BR6.2

#### Story

As a Người dùng cuối,
I want xem chi tiết một bữa ăn cụ thể trong danh sách,
so that tôi xem lại đầy đủ thông tin món ăn, chỉ số dinh dưỡng, ảnh, và nhận xét của AI cho bữa ăn đó.

#### Acceptance Criteria

##### AC-1: Hiển thị chi tiết bữa ăn

```gherkin
Given người dùng đang xem danh sách bữa ăn
When người dùng chọn một bữa ăn cụ thể
Then hệ thống hiển thị chi tiết bữa ăn gồm tên món ăn, các chỉ số dinh dưỡng, ảnh đã chụp (nếu có), và nhận xét của AI
```

##### AC-2: Sửa bữa ăn đã log chỉ qua re-prompt

```gherkin
Given người dùng đang xem chi tiết một bữa ăn đã log
When người dùng muốn sửa lại thông tin dinh dưỡng của bữa ăn đó
Then hệ thống chỉ cho phép sửa thông qua mô tả lại (re-prompt), không có thao tác sửa tay trực tiếp từng chỉ số hoặc xóa bữa ăn
```

---

## Epic 4: Dashboard Phân Tích Dài Hạn (Long-term Analytics)

> **Nguồn**: FR7 (Dashboard phân tích dài hạn).

### US-4.1: Xem dashboard tiến độ dinh dưỡng

- **Epic**: Epic 4 — Dashboard Phân Tích Dài Hạn
- **Status**: Draft
- **Priority**: Should Have
- **Traceability**: FR7, BR7.1, BR7.2

#### Story

As a Người dùng cuối,
I want xem dashboard tổng hợp lượng Calories và Macros đã nạp theo ngày, tuần, và tháng so với mục tiêu của tôi,
so that tôi hiểu được thói quen ăn uống dài hạn của mình thay vì chỉ nhìn từng bữa riêng lẻ.

#### Acceptance Criteria

##### AC-1: Xem tiến độ khi đã có DailyGoal

```gherkin
Given người dùng đã thiết lập DailyGoal và có bữa ăn được ghi nhận trong khoảng thời gian xem
When người dùng mở dashboard và chọn khung thời gian ngày, tuần, hoặc tháng
Then hệ thống hiển thị tổng Calories và Macros đã nạp so với DailyGoal cho khung thời gian đó
And hệ thống phân bổ dữ liệu theo bối cảnh bữa ăn sáng, trưa, tối, hoặc ăn vặt
```

##### AC-2: Trạng thái chưa cấu hình DailyGoal

```gherkin
Given người dùng chưa thiết lập DailyGoal
When người dùng mở dashboard
Then hệ thống hiển thị trạng thái chưa cấu hình mục tiêu thay vì so sánh với một mục tiêu không có thật
```

---

## Epic 5: AI Coach

> **Nguồn**: FR8 (AI Coach — gợi ý chủ động dựa trên dữ liệu dài hạn).

### US-5.1: Nhận gợi ý chủ động từ AI Coach

- **Epic**: Epic 5 — AI Coach
- **Status**: Draft
- **Priority**: Could Have
- **Traceability**: FR8, BR8.1

#### Story

As a Người dùng cuối,
I want nhận gợi ý cá nhân hóa dựa trên xu hướng ăn uống dài hạn của tôi,
so that tôi biết nên điều chỉnh thói quen ăn uống như thế nào mà không cần tự phân tích dữ liệu.

#### Acceptance Criteria

##### AC-1: Hiển thị gợi ý dựa trên xu hướng dài hạn

```gherkin
Given người dùng đã có dữ liệu bữa ăn tích lũy trong nhiều ngày
When người dùng mở màn hình AI Coach
Then hệ thống hiển thị gợi ý được tính toán dựa trên xu hướng dài hạn, không dựa trên một ngày đơn lẻ
```

##### AC-2: Chưa đủ dữ liệu để phân tích

```gherkin
Given người dùng chưa có đủ dữ liệu bữa ăn tích lũy để phân tích xu hướng
When người dùng mở màn hình AI Coach
Then hệ thống thông báo cần thêm dữ liệu thay vì hiển thị gợi ý không đáng tin cậy
```

---

## Epic 6: Settings

> **Nguồn**: FR9 (Đa ngôn ngữ), FR10 (Thiết lập DailyGoal thủ công). Gộp chung Epic Settings vì cùng nằm trên 1 màn hình Settings (PRD §6.3) nhưng tách 2 stories vì 2 hành động độc lập, không liên quan tự nhiên với nhau.

### US-6.1: Chuyển đổi ngôn ngữ ứng dụng

- **Epic**: Epic 6 — Settings
- **Status**: Draft
- **Priority**: Must Have
- **Traceability**: FR9, BR9.1

#### Story

As a Người dùng cuối,
I want chuyển đổi ngôn ngữ hiển thị giữa tiếng Việt và tiếng Anh,
so that tôi sử dụng ứng dụng bằng ngôn ngữ tôi thấy thoải mái nhất.

#### Acceptance Criteria

##### AC-1: Chuyển ngôn ngữ thành công

```gherkin
Given người dùng đang ở màn hình Settings
When người dùng chọn ngôn ngữ tiếng Việt hoặc tiếng Anh
Then toàn bộ giao diện ứng dụng hiển thị theo ngôn ngữ vừa chọn
```

---

### US-6.2: Thiết lập DailyGoal thủ công

- **Epic**: Epic 6 — Settings
- **Status**: Draft
- **Priority**: Should Have
- **Traceability**: FR10, BR10.1, BR10.2, BR10.3

#### Story

As a Người dùng cuối,
I want tự nhập và chỉnh sửa mục tiêu Calories, Protein, Fat, Carbs hằng ngày của mình,
so that tôi có một mốc để dashboard so sánh tiến độ ăn uống của tôi.

#### Acceptance Criteria

##### AC-1: Thiết lập DailyGoal lần đầu

```gherkin
Given người dùng chưa từng thiết lập DailyGoal
When người dùng nhập giá trị Calories, Protein, Fat, và Carbs mong muốn tại màn hình Settings và lưu lại
Then hệ thống lưu DailyGoal mới và áp dụng cho việc so sánh tiến độ trên dashboard kể từ thời điểm đó
```

##### AC-2: Cập nhật DailyGoal đã có

```gherkin
Given người dùng đã có DailyGoal được thiết lập trước đó
When người dùng chỉnh sửa lại một hoặc nhiều giá trị Calories, Protein, Fat, hoặc Carbs và lưu lại
Then hệ thống cập nhật DailyGoal với giá trị mới và áp dụng từ thời điểm cập nhật
```

##### AC-3: Giá trị nhập không hợp lệ

```gherkin
Given người dùng đang nhập giá trị DailyGoal
When người dùng nhập giá trị âm hoặc không phải là số cho một trong bốn chỉ số
Then hệ thống ngăn việc lưu và yêu cầu người dùng nhập lại giá trị hợp lệ
```

---

## 2. Ghi Chú & Giả Định

- Ba phương thức nhập liệu (ảnh, voice, text) được tách thành 3 stories riêng (US-1.1 → US-1.3) vì mỗi phương thức có UI/luồng thao tác khác nhau, dù cùng dẫn tới 1 outcome chung (US-2.1 xử lý AI).
- FR4 (lưu trữ local) không có story riêng vì đây không phải hành động của người dùng — được thể hiện như một AC hệ quả trong US-2.1 (bữa ăn được lưu sau khi AI xử lý thành công).
- US-1.3 (Text) được đánh giá Should Have thay vì Must Have vì BR1.3 định nghĩa đây là phương thức fallback — có workaround là 2 phương thức còn lại.
- US-4.1 (Dashboard) và US-6.2 (DailyGoal) được đánh giá Should Have: có giá trị cao nhưng không blocking core logging loop (log → xem AI kết quả → xem lịch sử) nếu triển khai sau.
- US-5.1 (AI Coach) được đánh giá Could Have vì phụ thuộc dữ liệu tích lũy dài hạn từ Dashboard và là lớp giá trị gia tăng, không phải core loop.
- `[Open Item — kế thừa từ PRD §10]`: Ngưỡng % độ chính xác AI kỳ vọng chưa được định lượng — không ảnh hưởng tới việc viết stories/AC ở mức này (không phải P0 blocking), nhưng cần làm rõ trước khi viết US Spec cho US-2.1 nếu cần đặt ngưỡng chấp nhận được.
- `[Open Item — kế thừa từ PRD §10]`: NFR4 (UX performance) chưa có ngưỡng số bước/thời gian cụ thể — không chặn việc viết story, nhưng US Spec của Epic 1/2 nên làm rõ khi có UI design chi tiết.
- Không có story nào cho "Xóa bữa ăn" hoặc "Sửa tay từng chỉ số" vì đây là out-of-scope theo PRD §5.
- Không có story nào cho đăng nhập/tài khoản, onboarding profile tự tính DailyGoal, hoặc backend/sync vì đây là out-of-scope theo PRD §5.

---

## Change Log

| Date       | Version | Description                                                                            | Author |
| ---------- | ------- | -------------------------------------------------------------------------------------- | ------ |
| 2026-07-24 | 1.0     | Khởi tạo UserStories.md từ PRD v1.1 — 6 Epics, 11 User Stories, MoSCoW Priority đã gán | BA     |
