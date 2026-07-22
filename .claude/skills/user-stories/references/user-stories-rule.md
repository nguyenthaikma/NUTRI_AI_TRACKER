# User Story Writing Rules

Rules áp dụng khi viết User Stories. Dùng kết hợp với skill `user-stories`.

---

## Story Format

Chuẩn format 3-phần bắt buộc:

```text
As a <role>,
I want <action>,
so that <benefit>
```

### Quy tắc cho từng phần

| Phần        | Quy tắc                                                                                                                                                                     | Ví dụ đúng                                                                          |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `<role>`    | Actor có nghĩa trong hệ thống. **KHÔNG dùng "system"** (system không phải người dùng). "user" / "admin" chấp nhận nếu hệ thống chỉ có 1 loại; nếu nhiều roles → chỉ định rõ | "As an Employee", "As an HR Admin"                                                  |
| `<action>`  | Động từ cụ thể, đơn giản. **KHÔNG dùng "quản lý", "xử lý", "handle"** — quá rộng và không testable                                                                          | "xem danh sách ca làm việc", "tải xuống báo cáo"                                    |
| `<benefit>` | Kết quả đo được hoặc giá trị rõ ràng. **KHÔNG viết tautology** — benefit phải khác với action                                                                               | "để tôi biết lịch tuần tới và chuẩn bị trước", KHÔNG dùng "so that I can manage it" |

---

## INVEST Criteria

Mỗi story phải thoả tất cả 6 tiêu chí:

| Tiêu chí        | Câu hỏi self-check                                                      |
| --------------- | ----------------------------------------------------------------------- |
| **I**ndependent | Story có thể dev và test độc lập, không phụ thuộc story khác chưa xong? |
| **N**egotiable  | Story mô tả _what_ (outcome), không prescribe _how_ (implementation)?   |
| **V**aluable    | Có lợi ích rõ ràng cho user hoặc business?                              |
| **E**stimable   | Dev có thể estimate story points sau khi đọc story + AC?                |
| **S**mall       | Hoàn thành trong 1 sprint (≤ 2 tuần)?                                   |
| **T**estable    | AC đủ rõ để QA viết test case mà không cần hỏi thêm?                    |

---

## Epic & Story Naming Convention

| Thành phần      | Format                                          | Ví dụ                                               |
| --------------- | ----------------------------------------------- | --------------------------------------------------- |
| **Epic title**  | `Epic N: <Noun Phrase>`                         | `Epic 1: Authentication & Authorization`            |
| **Story ID**    | `US-N.M` — N = Epic số, M = Story số trong Epic | `US-1.1`, `US-3.4`                                  |
| **Story title** | Động từ + object (ngắn gọn, ≤ 6 từ)             | `Đăng nhập Google OAuth`, `Xem danh sách nhân viên` |

**Không dùng** làm story title: "Manage X", "Handle X", "Process X" — quá rộng và không testable.

---

## Story Granularity — Khi nào tách story

### Tách story khi

- Story có nhiều hơn 1 user action không liên quan tự nhiên (VD: tạo + phê duyệt + báo cáo → tách riêng)
- Story phục vụ 2 user roles có flow khác nhau
- Ước lượng > 8 story points

### Giữ nguyên (KHÔNG tách) khi

- Actions nhỏ và tự nhiên đi cùng nhau (VD: xem danh sách + xem chi tiết thường gộp được)
- Tách sẽ tạo ra story không có value độc lập (VD: "xem form đăng ký" tách khỏi "đăng ký" là vô nghĩa)

### Multi-role stories — khi nào giữ, khi nào tách

**Giữ 1 story (KHÔNG tách)** khi tất cả roles thực hiện CÙNG action trên CÙNG form/UI và sự khác biệt chỉ là data scope:

- VD OK: `As a PM hoặc HR Admin, I want export báo cáo` — cùng form export, PM chỉ xem project, HR Admin xem toàn công ty
- Cách xử lý: permission và scope khác nhau được document rõ trong Acceptance Criteria
- Dấu hiệu nhận biết: ACs của 2 roles chỉ khác nhau ở phần "phạm vi dữ liệu", không phải luồng thao tác

**PHẢI tách** khi:

- Story chứa 2 actors thực hiện 2 sequential actions: `A nộp/tạo + B xem xét/phê duyệt` — đây là **combined-actor anti-pattern**
- Dấu hiệu nhận biết: story title có **"và"** nối 2 action của 2 actor khác nhau (VD: "PM nộp Báo cáo **và** HR Admin xem xét")
- Flows thực sự khác nhau, không chỉ scope (VD: Employee đăng ký lịch vs. PM điều chỉnh lịch nhân viên)

### CRUD — heuristic

- View list + View detail: **gộp** được
- Create / Edit / Delete: **tách riêng** nếu mỗi action đủ phức tạp (validation khác nhau, permission khác nhau)
- Nếu Create + Edit có cùng form và logic đơn giản: **gộp** được

---

## Actor & Data Source Analysis

Trước khi sinh stories cho bất kỳ màn hình quản lý nào, phân tích:

1. **Đối tượng đến từ đâu?** Import tự động / sync / hay phải tạo qua UI?
2. **Ai có quyền tạo / sửa / xóa?** Có phân quyền không?
3. **Có màn hình list/detail không?** Hay chỉ là component trong flow khác?
4. **Master data có thể hardcode không?** → Nếu có → Admin UI = Could Have (xem `moscow-rule.md`)

> **Mục đích**: Tránh miss stories tạo master data. Nếu hệ thống dùng "quy tắc vi phạm" thì ai tạo quy tắc đó? Phải có story cho việc đó.

---

## Forbidden — Common Mistakes

| Sai lầm                           | Ví dụ sai                                                                     | Sửa thành                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Role là "system"                  | `As a system, I want to send email`                                           | Tìm đúng actor người dùng; trigger tự động = không cần story riêng hoặc là AC của story khác |
| Role chung khi có nhiều roles     | `As a user` (hệ thống có Employee, PM, HR Admin)                              | Dùng role cụ thể: `As an Employee`                                                           |
| Action mơ hồ                      | `I want to manage the violation list`                                         | Tách: xem / tạo / chỉnh sửa / xóa vi phạm                                                    |
| Benefit tautology                 | `so that I can manage violations`                                             | `so that tôi có thể theo dõi và xử lý vi phạm kịp thời`                                      |
| Gộp nhiều actor — khác flow       | `As a PM or HR Admin, I want to approve` (2 roles có approval flow khác nhau) | Tách 2 stories riêng biệt                                                                    |
| Combined-actor story              | `PM/TM nộp Báo cáo và HR Admin xem xét` trong 1 story                         | Tách: 1 story cho PM/TM (nộp), 1 story riêng cho HR Admin (xem xét)                          |
| Gộp nhiều actor — same form/scope | `As a PM hoặc HR Admin, I want export báo cáo` (cùng form, chỉ khác scope)    | Giữ nguyên — xử lý permission trong ACs                                                      |
| Technical detail trong story      | `I want to call POST /api/v1/register`                                        | `I want to register an account`                                                              |
| Epic-size story                   | `Manage entire HR workflow` trong 1 story                                     | Tách thành sub-stories theo từng action/role                                                 |
| Story không có value độc lập      | `As a user, I want to see the loading spinner`                                | Bỏ — đây là AC của story khác, không phải story riêng                                        |

---

## Self-check Trước Khi Finalize

Kiểm tra từng story theo thứ tự:

1. **Format check**: Có đủ `As a / I want / so that`?
2. **Role check**: Role có phải actor hợp lệ trong hệ thống không? (không phải "system")
3. **Action check**: Action có đủ cụ thể để dev hiểu ngay không? (không dùng "quản lý", "xử lý")
4. **Benefit check**: Benefit có đo được / meaningful không? (không tautology)
5. **INVEST check**: Story có thể dev độc lập và hoàn thành trong 1 sprint không?
6. **AC check**: Có ít nhất 1 AC happy path không? AC follow `ac-rule.md`?
7. **Data source check**: Dữ liệu trong story đến từ đâu? Có miss story tạo master data không?
