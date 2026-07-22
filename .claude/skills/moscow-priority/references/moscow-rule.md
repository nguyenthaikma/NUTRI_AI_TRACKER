# MoSCoW Priority Rules

Rules áp dụng khi đánh giá và gán Priority cho User Stories. Dùng kết hợp với skill `moscow-priority`.

---

## Định nghĩa các mức Priority

### Must Have

Story được gán Must Have khi thoả **ÍT NHẤT MỘT** trong các điều kiện sau:

| Điều kiện                | Giải thích                                                               |
| ------------------------ | ------------------------------------------------------------------------ |
| **Core flow bị blocked** | Không có feature này, user không thể hoàn thành nghiệp vụ chính của mình |
| **Compliance / pháp lý** | Yêu cầu bắt buộc theo quy định nội bộ, pháp luật, hoặc hợp đồng          |
| **Dependency upstream**  | Các stories Must Have khác phụ thuộc vào story này                       |
| **Không có workaround**  | Không có cách nào thay thế hợp lý để thực hiện tạm thời                  |
| **Security / Auth**      | Liên quan đến xác thực, phân quyền, bảo mật dữ liệu người dùng           |

> **Nguyên tắc kiểm tra**: Nếu thiếu story này, hệ thống có thể go-live và vận hành cơ bản không? Nếu **Không** → Must Have.

---

### Should Have

Story được gán Should Have khi:

| Điều kiện               | Giải thích                                                   |
| ----------------------- | ------------------------------------------------------------ |
| **High business value** | Mang lại lợi ích rõ ràng, được stakeholder ưu tiên cao       |
| **Workaround tạm thời** | Có thể làm thủ công hoặc admin override trong thời gian ngắn |
| **Degraded UX**         | Thiếu story này gây bất tiện đáng kể nhưng không blocking    |
| **SLA / KPI**           | Ảnh hưởng đến chất lượng dịch vụ hoặc hiệu suất team         |

> **Nguyên tắc kiểm tra**: Nếu thiếu story này, user sẽ không hài lòng nhưng vẫn làm được việc? Nếu **Có** → Should Have (trừ khi có compliance requirement).

---

### Could Have

Story được gán Could Have khi:

| Điều kiện           | Giải thích                                                |
| ------------------- | --------------------------------------------------------- |
| **Nice-to-have UX** | Cải thiện trải nghiệm nhưng không ảnh hưởng core workflow |
| **Low user impact** | Chỉ ảnh hưởng tập user nhỏ hoặc edge case hiếm gặp        |
| **Dễ defer**        | Có thể đưa vào sprint sau mà không ảnh hưởng kiến trúc    |
| **Feature parity**  | Tính năng "đẹp có, không có cũng được" để cạnh tranh      |

> **Nguyên tắc kiểm tra**: Nếu bỏ story này khỏi sprint, có ai phàn nàn ngay không? Nếu **Không** → Could Have.

---

### Won't Have (this release)

Story được gán Won't Have khi:

| Điều kiện                    | Giải thích                                                  |
| ---------------------------- | ----------------------------------------------------------- |
| **Out of scope**             | Team đã quyết định không implement trong release này        |
| **Dependency chưa sẵn sàng** | Phụ thuộc vào system/API/tính năng khác chưa có kế hoạch    |
| **Low ROI**                  | Effort cao nhưng giá trị business thấp so với các item khác |
| **Future phase**             | Đã lên kế hoạch cho phase tiếp theo                         |

---

## Tiêu chí đánh giá theo Epic

| Epic                                                          | Mặc định ưu tiên         | Lý do                                                    |
| ------------------------------------------------------------- | ------------------------ | -------------------------------------------------------- |
| Authentication & Authorization                                | Must Have                | Gate cho toàn bộ hệ thống                                |
| Data Pipeline (auto-sync, bulk import là nguồn dữ liệu chính) | Must Have                | System không có dữ liệu để hoạt động nếu thiếu           |
| Admin UI CRUD master data (project, team, phòng ban)          | Should Have → Could Have | Có thể hardcode/pre-populate trong DB cho initial launch |
| Core Business Flow                                            | Must Have                | Nghiệp vụ chính của hệ thống                             |
| Reporting & Dashboard                                         | Should Have → Could Have | Hỗ trợ vận hành, không blocking                          |
| Export / Integration                                          | Should Have              | Có thể defer nếu có manual alternative                   |
| Advanced / Optional Features                                  | Could Have → Won't Have  | Nice-to-have                                             |

---

## Self-check Trước Khi Gán

Đặt câu hỏi theo thứ tự:

1. **"Nếu thiếu story này, hệ thống có thể go-live không?"**
   - Không → Must Have

2. **"Nếu thiếu, user chính có thể làm việc được (dù bất tiện) không?"**
   - Có nhưng bất tiện đáng kể → Should Have

3. **"Nếu thiếu, ai bị ảnh hưởng? Có nghiêm trọng không?"**
   - Tập user nhỏ / edge case → Could Have

4. **"Đã quyết định defer chưa?"**
   - Có → Won't Have

---

## Patterns Đặc biệt Cần Lưu Ý

### 1. Data Pipeline vs Admin UI cho Master Data

| Story type                                                                         | Priority mặc định | Điều kiện                                               |
| ---------------------------------------------------------------------------------- | :---------------: | ------------------------------------------------------- |
| Auto-sync / bulk import là **nguồn dữ liệu chính** cho business logic              |   **Must Have**   | System không có dữ liệu để chạy nếu thiếu               |
| Admin UI CRUD master data khi **dữ liệu có thể hardcode** hoặc pre-populate        |  **Could Have**   | Dữ liệu vào được qua import — UI chỉ để duy trì lâu dài |
| Admin UI CRUD master data khi **cần thay đổi thường xuyên** và không có workaround |  **Should Have**  | Workaround tạm: thay đổi qua DB script hoặc config file |

> **Câu hỏi cần hỏi**: "Dữ liệu này có thể hardcode hoặc pre-populate vào DB mà không cần admin UI cho initial launch không?"
>
> - **Có, dữ liệu tĩnh hoặc lấy từ import flow** → Admin UI = Could Have
> - **Có, nhưng cần thay đổi thường xuyên** → Admin UI = Should Have
> - **Không** (user buộc phải tạo qua UI, không import được) → Must Have / Should Have

### 2. Nhiều Import/Sync Stories với Data Khác Nhau

Nếu hệ thống có nhiều stories import/sync **dữ liệu khác nhau** (VD: import employee profiles + sync assign data), đánh giá **độc lập** theo từng data type:

- **KHÔNG** downgrade story B vì story A đã là Must Have
- Mỗi story phục vụ data type riêng → priority riêng biệt
- **Chỉ downgrade** nếu B thực sự là phương án thay thế cho A (cùng data type, cùng mục đích)

### 3. Notification — Primary Alert vs Proactive Reminder

| Loại                                                                                                                                           |    Priority     | Nhận dạng                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | :-------------: | ----------------------------------------------------------- |
| **Primary alert** — user PHẢI nhận để biết sự kiện đã xảy ra hoặc có hành động cần xử lý (vi phạm mới, kết quả phê duyệt, yêu cầu cần approve) |  **Must Have**  | Thiếu = user mù thông tin, không thể hành động kịp thời     |
| **Proactive reminder** — nhắc trước deadline, core flow vẫn hoạt động và có fallback nếu user bỏ qua (D-2 reminder, advance warning)           | **Should Have** | Thiếu = bất tiện nhưng user vẫn có thể tự theo dõi deadline |

> **Câu hỏi cần hỏi**: "Nếu user không nhận notification này, core flow có bị block không?"
>
> - **Có** → Must Have
> - **Không** (user vẫn làm được, chỉ bất tiện hơn) → Should Have

---

## Forbidden Trong Đánh Giá

- **KHÔNG** dùng technical complexity làm căn cứ gán Must Have
- **KHÔNG** gán Must Have theo cảm tính hay "vì nó quan trọng"
- **KHÔNG** bỏ qua elicitation khi chưa rõ release scope
- **KHÔNG** gán tất cả stories là Must Have (nếu tất cả đều Must Have = chưa prioritize)
