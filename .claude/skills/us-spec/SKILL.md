---
name: us-spec
description: Create detailed User Story Specifications for development and testing. Use this skill when converting general user stories into comprehensive technical specifications with flows, business rules, acceptance criteria, data elements, and error handling. This skill is designed for Business Analysts, Product Owners, or Technical Writers who need to produce developer-ready and tester-ready specification documents that eliminate ambiguity and reduce back-and-forth clarifications.
---

# Us Spec

## Reference Files

Read these before executing the workflow:

- `docs/requirements/elicitation-log.md` (read if exists -- foundation for spec)
- `docs/spec/screen/screen-list.md` (screen IDs and Figma links)
- `docs/common/error-catalog.md` (error codes)
- `docs/spec/common/*.md` (shared spec patterns — list directory ở Step 0 để biết pattern nào đã chuẩn hóa)

## 1. Tổng quan

Chuyển đổi User Stories chung thành tài liệu kỹ thuật chi tiết để developer implement và QA viết test cases — không cần hỏi thêm. Output bao gồm: processing flows, business rules, acceptance criteria, data element definitions, và error handling specifications.

## 2. Cách dùng

Được invoke bởi design-detail command (Step 3) hoặc trực tiếp:

```text
Execute skill us-spec `.claude/skills/us-spec/SKILL.md` for [story-id]
```

**Input**: Story ID + reference documents (PRD, UserStories.md, Screen List, Error Catalog)
**Output**: `docs/spec/US-spec/[story-id]_spec.md`

## 3. Quy tắc chung

**Vai trò**: Đóng vai Senior Business Analyst với tư duy edge-case — luôn xem xét error scenarios và điều kiện dữ liệu bất thường.

**Nguyên tắc chất lượng**:

- **No Ambiguity**: Tránh từ mơ hồ như "có thể", "nhanh chóng", "dễ dàng" — định nghĩa bằng con số hoặc logic cụ thể
- **Traceability**: Tất cả Acceptance Criteria phải align với Screen List và Business Processes
- **Clarify Uncertainties**: Nếu có gì mơ hồ, hỏi cho đến khi hết uncertainty

## 4. Workflow

Thực hiện theo thứ tự:

### Step 0: Đọc Reference Documents

> **Token-efficient reads**: Không đọc toàn bộ file — dùng Grep/targeted Read để chỉ load phần liên quan đến US-X.Y.

**1. UserStories.md** — Chỉ đọc section của US cụ thể:

- Grep `docs/requirements/UserStories.md` tìm heading `## US-X.Y` → xác định line range → Read offset+limit chỉ section đó (~50-100 dòng)

**2. BusinessFlows.md** — Grep flow IDs liên quan đến epic/domain của US:

- Grep `docs/requirements/BusinessFlows.md` keyword từ US title hoặc epic number → Read các section match (~30-60 dòng)
- Nếu không tìm thấy match rõ ràng → bỏ qua, không đọc toàn file

**3. Screen List** — Read toàn bộ (file nhỏ, cần để Step 1a xác định screen):

- Read `docs/spec/screen/screen-list.md`

**4. DB Schema** — Targeted read theo entity name:

- Từ US title + ACs, xác định entity names liên quan (VD: User, Schedule, Violation, CheckinLog...)
- Grep `docs/database/schema.md` cho từng entity name → xác định line ranges → Read chỉ những sections đó
- Không đọc toàn file 64KB

**5. Error Catalog** — Two-level access:

- Read `docs/common/error-catalog-index.md` trước (~3KB — index nhanh)
- Khi cần verify chi tiết error code cụ thể → Grep `docs/common/error-catalog.md` cho code đó
- Không đọc toàn file 32KB trừ khi tạo error code mới (cần xem toàn bộ domain section)

**6. Elicitation Log** (nếu tồn tại):

- Read `docs/requirements/elicitation-log.md` — file nhỏ, đọc toàn bộ

**7. US Spec Template**:

- Read `.claude/templates/requirement/us_spec_tmp.yaml`

**8. Logic specs** (optional):

- Chỉ đọc nếu có file liên quan trong `docs/requirements/logic/`

**9. Common Spec Patterns** (MANDATORY discovery):

- `ls docs/spec/common/` để liệt kê toàn bộ `.md` files — chỉ cần đọc tên file
- Suy ra pattern topic từ filename (vd: `pagination.md → list pagination contract`, `filtering.md → filter pattern`)
- Build mental index `{filename → pattern topic suy ra từ tên}`
- Khi cần dùng pattern ở Step 3 → Read file tương ứng để lấy nội dung cụ thể
- Index này được dùng ở Step 3 (mỗi section trước khi viết phải check overlap với common pattern) và Step 4 (update bảng Áp dụng)

### Step 1a – Figma Design Context

**Mục tiêu**: Lấy design context cho US-X.Y theo pipeline tuần tự — thực hiện lần lượt từng sub-step, không bỏ bước.

---

#### Sub-step 1 — Đọc screen-list (MANDATORY)

Đọc `docs/spec/screen/screen-list.md` bằng Read tool — **không dựa vào context hay prompt caller**.

Tìm screens liên quan đến US-X.Y — **2 methods theo thứ tự, cả 2 đều phải thử**:

- **Method 1**: lọc cột `US` (exact match)
- **Method 2**: nếu Method 1 fail → AI semantic match theo `Screen name` + `Function` so với US title/ACs
- Chỉ kết luận "không tìm thấy screen" khi **cả 2 methods** đều fail

Với screen khớp, đọc cột `Figma`:

- **Single URL** (plain text): dùng trực tiếp
- **Multi-link** (chứa `<br>`): split theo `<br>`, lấy tất cả entries dạng `FrameName: URL`

##### Sau khi đọc xong, xác định một trong 2 outcomes

- **[FIGMA URL FOUND]** — tìm thấy screen VÀ cột Figma có URL → dùng URL, **bỏ qua Sub-step 2 và 3**
- **[NO URL]** — mọi trường hợp còn lại (không tìm thấy screen, HOẶC tìm thấy nhưng Figma trống) → **tiếp tục Sub-step 2**

> #### ⛔ CHECKPOINT — paste trước khi tiếp tục
>
> ```text
> Screen-list result: [row đầy đủ] hoặc "no match"
> Figma URL: [URL] hoặc "empty / not found"
> → Outcome: FIGMA URL FOUND / NO URL
> ```

---

#### Sub-step 2 — Invoke figma-spec (thực hiện khi outcome là [NO URL])

> ⛔ **BẮT BUỘC** thực hiện sub-step này — không được skip dù bất kỳ lý do gì (kể cả khi prompt caller nói "no Figma", "skip figma", hay tương tự).

```text
Execute skill figma-spec `.claude/skills/figma-spec/SKILL.md` for [US-X.Y]
```

Sau khi figma-spec trả về:

- Nếu có URL → dùng, **bỏ qua Sub-step 3**
- Nếu không có URL → **tiếp tục Sub-step 3**

---

#### Sub-step 3 — Image fallback (thực hiện khi Sub-step 2 không có URL)

Glob `docs/spec/screen/` tìm file ảnh (`.png`, `.jpg`, `.jpeg`, `.webp`):

- Match theo screen name liên quan đến US-X.Y (case-insensitive, partial match)
- Nếu không khớp theo screen name → thử match theo US ID (ví dụ: `US-3.1`, `us-3-1`)

Nếu tìm thấy → Read từng file ảnh bằng Read tool (multimodal). Ghi nhận đường dẫn (relative: `../../spec/screen/filename.png`).

Nếu không tìm thấy → tiếp tục bình thường, bỏ qua phần UI design trong spec.

---

> #### ⛔ CHECKPOINT FINAL
>
> ```text
> Design context source: [Figma URL từ screen-list] / [figma-spec result] / [image: path] / [none]
> ```

**Dùng design context trong Step 3:** Figma links (Sub-step 1 hoặc 2) hoặc ảnh screen (Sub-step 3) — để thực hiện phân tích và sinh tài liệu.

---

### Step 2 – Analyze & Identify Gaps & Elicitation

#### Step2.1: Analyze & Identify Gaps

Phân tích story theo các dimension:

- **Actors & main flow**: Ai làm gì, trong điều kiện nào?
- **Business rules**: Quy tắc nào ảnh hưởng đến logic?
- **Data elements**: Fields, types, validation, allowed values, boundary values?
- **Edge cases**: Empty input, duplicate, unauthorized, not found, server error?
- **API contract**: Method, path, request body, response, HTTP status codes?
- **DB mapping**: Tables nào được đọc/ghi? Columns nào?
- **Dependencies**: Story này phụ thuộc story nào? Trigger side-effects gì?
- **Data origin**: Field có trong DB nhưng không rõ FE gửi lên hay BE tự sinh
- **Business/process owner**: Logic có thể thuộc FE hoặc BE (validation, computation, transformation)
- **Scope**: Global config hay per-user setting?
- **State transition owner**: ai trigger state change
- Boundary values của input field (max length, format, regex)
- Dropdown values là static hay fetch từ DB
- File upload constraints (size, types, dimensions)
- Thứ tự hiển thị mặc định

Các vấn đề chưa clear được đưa vào bước tiếp theo để làm rõ hơn

#### Step 2.2: Elicitation

Đọc `docs/requirements/elicitation-log.md` để xem điểm nào đã được clear.

Phân loại câu hỏi còn lại theo 2 mức:

| Mức                     | Định nghĩa                                                                                   | Xử lý                                                                 |
| ----------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **P0 — Blocking**       | Không có câu trả lời → không thể xác định business flow, actor chính, hoặc điều kiện cốt lõi | Invoke elicitation ngay, không viết spec trước                        |
| **P1/P2 — Clarifiable** | Có thể assume hợp lý dựa trên PRD/ACs/context; rủi ro thấp nếu assume sai                    | Ghi `[TBD: mô tả giả định]` vào section liên quan, tiếp tục viết spec |

**Chỉ invoke elicitation khi có ≥1 câu hỏi P0**:

```text
Execute skill elicitation `.claude/skills/elicitation/SKILL.md` Detail Mode for [US-X.Y]
```

Ví dụ P0: "Không rõ ai là actor chính", "Không rõ điều kiện kết thúc flow", "Business rule mâu thuẫn với PRD"
Ví dụ P1/P2 (mark TBD, không block): "Chưa rõ message text cụ thể", "Không rõ max length của một field optional", "Thứ tự hiển thị mặc định chưa confirm"

---

### Step 3: Generate Specification

Tạo spec theo template `us_spec_tmp.yaml`. Nếu reference files thiếu dữ liệu, đánh dấu section đó với `TBD`. Ở bất kỳ Section nào nếu chưa clear chỗ nào, hãy thực hiện skill `elicition` để làm rõ thêm thông tin

#### Common Spec Reference Rule (apply to all sections below)

Trước khi viết bất kỳ section nào, đối chiếu topic với common-spec index từ Step 0 (item 9):

- **Match**: Nếu section đang viết overlap với 1 common doc (vd: pagination panel ↔ `pagination.md`; filter rules ↔ `filtering.md` nếu tồn tại):
  1. Read file common doc tương ứng để biết contract chính xác
  2. **KHÔNG redefine** field names, query params, response shapes, component contracts, UI rules
  3. Ghi 1 dòng link: `Theo chuẩn chung — xem [Tên pattern](../common/<filename>.md).`
  4. Chỉ document deviation US-specific inline, prefix `Khác biệt với spec chung:` và lý do
- **No match**: viết tự do như cũ

Áp dụng cụ thể:

- Section 8.5 Item Detail Mapping (pagination row): khi list screen có pagination → 1 row reference common doc, không liệt kê chi tiết Previous/Next/page size
- Section 10 UI Rules: khi mention pagination/empty state pagination/page size → reference common doc, không lặp lại UI display rules đã có
- Section 9 Validation Rules: khi field thuộc shared pattern → reference common doc

#### Section 1 — Overview

**Data sources**: `UserStories.md` (story text, "As a / I want / so that"), `elicitation-log.md` (scope decisions, resolved constraints), `BusinessFlows.md` (process context)

**Generation rules**:

- Viết 2–5 câu. Trả lời 3 câu hỏi: Ai là actor chính? Hành động cốt lõi là gì? Hệ quả nghiệp vụ là gì?
- Nêu modes/flows nếu story phức tạp (ví dụ: "Story hỗ trợ 2 modes: `repeating` và `specific`")
- Nêu dependency upstream quan trọng nếu có — dùng blockquote: `> **Dependency**: Story này phụ thuộc US-X.Y đã hoàn thành.`
- Không dùng từ mơ hồ: "có thể", "nhanh chóng", "dễ dàng"
- KHÔNG viết implementation detail (endpoint paths, table names)
- KHÔNG liệt kê business rules — đó là việc của Section 2

**Quality criteria**:

- Người đọc chỉ cần đọc Overview để hiểu mục tiêu business mà không cần đọc thêm
- Nhất quán với story title trong `UserStories.md`

**Common mistakes**:

- Tautology: "HR Admin quản lý nhân viên để quản lý nhân viên"
- Quá ngắn (1 câu) không đủ context
- Liệt kê rules vào đây — BR section mới là nơi cho rules

---

#### Section 2 — Business Rules

**Data sources**: `elicitation-log.md` (primary — confirmed rules), `PRD.md` (tham khảo context — KHÔNG copy-paste BR từ PRD thành row trong spec; tổng hợp lại thành BR-USX.Y; không tạo row với ID `BR4.x` hay `FRx.x` lấy nguyên từ PRD — nếu cần reference thì ghi "(Xem PRD §4.x)" trong cột Rule của BR-USX.Y tương ứng), `UserStories.md` ACs (implied rules chưa được extract), `docs/database/schema.md` (UNIQUE/CHECK constraints → business constraints), figma context lấy được ở step 1a

**Generation rules**:

- **Format bắt buộc: table** `| ID | Rule |` — không dùng bullet list (table dễ reference từ ACs và Error Paths hơn)
- ID convention: `BR-USX.Y-N` cho rules đặc thù của story; `FRxx.x`
- Rules ở mức business behavior, không phải implementation: "Import session tồn tại tối đa 30 phút" ✅ vs "Redis TTL = 1800s" ❌ (đó là Technical section)
- BR mô tả what, không phải how
- Độ dài BR chỉ khoảng 1-2 câu, nếu dài quá cần tách thành nhiều BR
- **KHÔNG include SQL fragments** trong BR (ví dụ: `WHERE ratio >= 70 AND deleted_at IS NULL`). SQL → Section 8 Technical Implementation. BR chỉ phát biểu business intent bằng ngôn ngữ BA/PM đọc được.

**Quality criteria**:

- Mỗi rule testable độc lập (QA có thể viết test case từ 1 rule)
- Không có rule nào là duplicate với PRD — chỉ reference `FRxx.x` + mô tả ngắn
- Mỗi BR phải có ≥1 AC tương ứng trong Section 11 (cross-reference check cuối cùng)

**Common mistakes**:

- Trộn validation rule vào BR (validation field-level → Section 9)
- Trộn UI behavior vào BR (UI behavior → Section 10)
- Thiếu ID → không thể reference từ AC hoặc Error Paths
- Rule quá chung: "Hệ thống validate dữ liệu" — không testable
- Rule mô tả quá kỹ về technique (query...)

---

#### Section 3 — Actor & Participant

**Data sources**: `UserStories.md` ("As a [role]" → primary actor), `elicitation-log.md` (role permissions, external systems), `docs/database/schema.md` (tables liên quan → DB participants), `docs/spec/screen/screen-list.md` (Screen IDs cho FE boundary), figma context lấy được ở step 1a

**Generation rules**:

_Actors table_:

- `Type` = `Primary` (người dùng thực hiện flow chính) | `External` (hệ thống ngoài: Google OAuth, AWS SES, AWS S3)
- Không dùng type "Secondary"

_Participants table_:

- `Layer` phải là 1 trong 4 giá trị: `Boundary` (FE page hoặc API router) | `Service` (business logic) | `Database` (repository + table) | `Cache` (Redis, nếu story dùng session/TTL)|
- Tên Participant phải cụ thể: `ImportService` ✅, không phải "Backend Service" ❌
- FE boundary: ghi `[SCR_XXX_NNN] ScreenName` (link Screen ID từ `screen-list.md`)
- BE boundary: ghi router name + endpoint path (`EmployeeRouter — POST /employees/import`)
- Redis: nếu story dùng Redis → thêm row với layer=`cache` (xem Template Extensions)
- Database: nếu có thì ghi chung là `Database`, không cần mô tả rõ table, sẽ mô tả rõ ở section sau

**Quality criteria**:

- Tất cả components được đề cập trong Sequence Diagram phải xuất hiện trong Participants table
- Không có participant nào bị thiếu khi đọc Section 5 Main Flow và Section 8 Item Detail Mapping

**Common mistakes**:

- Tách nhiều repositories vào thành nhiều row "Database"
- Quên external services (Google OAuth, AWS SES, AWS S3)
- Dùng layer "control" — project này chỉ dùng `service`

---

#### Section 4 — Preconditions

**Data sources**: `elicitation-log.md` (confirmed prerequisites), `UserStories.md` (implied preconditions), story dependencies trong `UserStories.md`

**Generation rules**:

- List format, mỗi item = 1 điều kiện cụ thể có thể verify được
- **Luôn bao gồm auth preconditions**: "[Role] đã đăng nhập với access token hợp lệ" + "[Role] có role `X` trong JWT claims"
- **Data preconditions**: dữ liệu cần tồn tại trước để luồng chạy đúng (ví dụ: "Tài khoản đã được HR Admin tạo qua US-9.1 hoặc US-9.2")
- KHÔNG viết điều kiện infrastructure-level: "Server đang chạy", "Database up"
- Không viết Preconditions mang tính chất Technical

**Quality criteria**:

- QA có thể setup test environment chỉ từ Preconditions mà không cần hỏi thêm
- Không có business rule ẩn nào trong Preconditions (business rules → Section 2)

**Common mistakes**:

- Thiếu role precondition (phải ghi rõ role trong JWT, không chỉ "đã đăng nhập")
- Ghi quá chung: "User đã login" — cần ghi role cụ thể nếu hệ thống có nhiều role
- Precondition thực ra là business rule (ví dụ: "File phải là CSV" → đây là BR/Validation, không phải precondition)

---

#### Section 5 — Main Flow (Happy Path)

**Data sources**: `elicitation-log.md` (confirmed flow steps), `BusinessFlows.md` (process context, actor sequence), Figma screens (Step 1a — UI step sequence)

**Generation rules**:

- Ordered list; mỗi step = 1 hành động của actor hoặc 1 system response
- Mỗi step bắt đầu bằng subject rõ ràng: "PM click..." | "Hệ thống validate..." | "Hệ thống hiển thị..."
- Mô tả ngắn gọn, không đi sâu quá vào Technical
- **Bước 1 của mỗi flow BẮT BUỘC mô tả entry point**: Actor vào màn hình từ đâu — ghi rõ tên màn hình (SCR_XXX), đường dẫn menu cụ thể ("Đánh giá Hybrid > Yêu cầu Hybrid đặc biệt"), hoặc trigger action ("click nút X trên màn hình Y"). KHÔNG được viết chung chung "Actor điều hướng đến trang...".
- **Granularity**: đủ để QA follow test mà không cần Figma — nhưng KHÔNG phải technical steps ("hệ thống gọi POST /api/..." ❌)
- **KHÔNG mô tả UI detail**: không đề cập modal cụ thể, message text cụ thể, button label, navigation flow chi tiết ("Hệ thống hiển thị modal xác nhận với nội dung..." ❌, "Hệ thống hiển thị thông báo thành công và chuyển..." ❌). Main Flow = business action + business outcome. UI detail → §10 UI Rules
- **Branching trong happy path**: nếu có variant outcomes (ví dụ: US-9.2 "có lỗi / không có lỗi") → dùng sub-label `5a.` / `5b.`
- Kết thúc bằng trạng thái business cuối sau khi flow thành công (không mô tả UI state)
- KHÔNG bao gồm error paths — chúng thuộc Section 6

**Quality criteria**:

- Readable bởi PM/BA không cần technical background
- Actor rõ ràng ở mỗi step (ai đang làm gì)
- Kết quả sau mỗi bước có thể verify được (không có bước "hệ thống xử lý" không có outcome)

**Common mistakes**:

- Gộp nhiều hành động vào 1 step: "User nhập form và click submit và nhận kết quả"
- Main flow có error branch: "Nếu file sai → ..." — error paths phải ở Section 6
- Quá technical: "hệ thống INSERT vào bảng `users` với fields..."

---

#### Section 6 — Error Paths

**Data sources**: `docs/common/error-catalog.md` (**MANDATORY — đọc file trước khi điền bất kỳ error code nào**), `elicitation-log.md` (confirmed error scenarios), `docs/database/schema.md` (UNIQUE/CHECK constraints → implied duplicate/constraint errors), Section 2 Business Rules (mỗi rule có thể fail → error path tương ứng)

**Generation rules**:

- Check đã tồn tại `docs/common/error-catalog.md` chưa, nếu chưa thì tạo theo template `.claude/templates/solution/error-catalog-tmp.yaml`.
- Nếu ErrorID chưa tồn tại trong `docs/common/error-catalog.md` thì tạo ErrorID mới và tuân thủ quy ước đặt tên trong `error-catalog`
- Table format bắt buộc: `| Condition | ErrorID | Description |`
- Condition: mô tả ngắn gọn
- ErrorID: lấy từ cột Code trong `docs/common/error-catalog.md`, format markdown link tới error catalog: `[BIZ_009_001](../../common/error-catalog.md)`
- **Luôn bao gồm**:
  - Auth errors: `AUTH_001_003` (invalid/missing token) hoặc `AUTH_001_004` (wrong role/permission) với User story có Auth
  - System error fallback: `SYS_000_001`
- Không dùng chung 1 code cho 2 lỗi khác nhau, cần phân biệt rõ message lỗi khác nhau

**Quality criteria**:

- Mỗi Business Rule (Section 2) có thể fail → phải có Error Path tương ứng
- Không có error code hardcoded từ memory — tất cả phải được verify từ `error-catalog.md`
- Description mô tả behavior (gì xảy ra, ví dụ: "form hiển thị lỗi inline"), KHÔNG phải nội dung message cụ thể (message ở error catalog)

**Common mistakes**:

- Dùng error code từ memory hoặc spec cũ — phải verify từ catalog mỗi lần
- Thiếu auth errors — mọi protected endpoint đều cần auth error row
- Thiếu `SYS_000_001` — mọi story cần system error fallback
- Description viết message cụ thể: "Lỗi: File quá lớn" — đây thuộc error catalog, không phải spec

---

#### Section 7 — Sequence Diagram

**Mục đích**: Mô tả luồng tương tác business — actor làm gì, hệ thống phản hồi thế nào. Section 5 Main Flow = business prose (ai làm gì); Section 7 = interaction diagram (ai tương tác với ai, theo thứ tự nào). Không đi sâu vào internal service calls hay DB operations (đó là api-spec §2.9). Hai section này có vai trò khác nhau, không thay thế nhau.

**Data sources**: Section 3 (participant list — tên phải khớp chính xác), Section 5 (Main Flow — happy path steps), Section 6 (Error Paths — error branches cần vẽ), `elicitation-log.md` (flow direction confirmed)

**Generation rules**:

- **Optional** — bỏ qua nếu story đơn giản (1 actor, 1 API, flow thẳng không nhánh)
- **Vẽ khi**: multi-step flow, external service interaction, Redis session pattern, background jobs, 2-step confirm workflow
- **Vẽ nhiều diagram** nếu story có multiple independent sub-flows:
  - Mỗi flow = 1 mermaid block riêng
  - Header: `### Flow A — [Tên Flow]` (ví dụ: "Flow A — Validate & Preview", "Flow B — Confirm Import")
- `sequenceDiagram` syntax; participant names phải **khớp chính xác** với tên trong Section 3 Participants table
- Dùng `actor` keyword cho external actors (người dùng, external service)
- Bao gồm `alt` blocks cho error paths chính (không cần tất cả error paths — chỉ những nhánh ảnh hưởng flow chính)
- Với form nhập liệu: KHÔNG liệt kê từng field — viết "Nhập hợp lệ các mục nhập" (từ template)
- **Participants**: Max 5–6 participants. Gộp tất cả DB tables thành 1 participant `Database` — không list từng table riêng (ví dụ: không tách `excuse_requests`, `excuse_request_approvals` thành 2 participants)
- Với Layout Database, chỉ cần liệt kê tên table k cần ghi rõ tên column
- Cần có thêm opt blocks (optional interactions) nếu cần

**Quality criteria**:

- Tất cả participants trong diagram phải có trong Section 3 Participants table
- Happy path trace đúng theo Section 5 Main Flow (thứ tự các bước phải nhất quán)

**Common mistakes**:

- Diagram quá chi tiết (liệt kê DB column names trong arrow labels)
- Quên `alt` block cho error path quan trọng nhất của story
- Participant name trong diagram không khớp với Section 3 (gây confusion)
- Vẽ 1 diagram duy nhất cho story có 2 independent flows (khó đọc)

---

#### Section 8 — Technical Implementation

**Data sources**: `docs/spec/screen/screen-list.md` (Screen IDs chính xác), `docs/database/schema.md` (column names cho §8 Item Detail Mapping), Figma context (Step 1a — screen field labels), Business Rule từ Section 2

**8.1 API Endpoints** _(reference index — không phải API spec)_:

- **Mục đích**: giúp BA/QA biết US này cần những API nào. KHÔNG mô tả request/response (đó là `api-spec`).
- Chỉ 3 cột: `Name (link)` | `Method` | `Path`
- Name **bắt buộc** là markdown link tới file api-spec: `[CFG-001 Anchor Day List](../../api/api-anchor-day-list.md)`
- Nếu api-spec chưa tồn tại → ghi tên API + đánh dấu `*(chưa có api-spec)*`
- Với import flows: tách rõ các endpoint: validate, confirm, template download
- Thêm note sau bảng nếu có static asset không qua API (ví dụ: "Template XLSX: FE cung cấp dưới dạng static file tại `/public/templates/`")

**8.5 Item Detail Mapping** _(optional — source of truth cho Screen→API→DB traceability)_:

> **Source of truth**: BA/QA dùng để verify mapping giữa màn hình, API và DB. api-spec Phase 4 sẽ propose update section này nếu phát hiện diff.

- Thêm khi story có mục trên màn hình hiển thị với nhiều fields cần trace screen → API → DB hoặc screen -> DB
- Xem `us-spec` template mục `item-mapping` để biết format chuẩn của mỗi cột.

**Trước khi viết bảng — kiểm tra trạng thái API spec**:

> ⚠️ **Bắt buộc**: Dùng Glob để verify file api-spec thực sự tồn tại trong `docs/api/` cho từng endpoint ở §8.1 — **KHÔNG chỉ đọc §8.1**. Lý do: §8.1 có thể không có marker `*(chưa có api-spec)*` dù file thực tế chưa tồn tại.

```text
Glob("docs/api/api-*.md")  → đối chiếu với từng path trong §8.1
```

- **Case A — API spec chưa tồn tại** (file không tìm thấy trong `docs/api/` **hoặc** §8.1 đánh dấu `*(chưa có api-spec)*`):
  - Chỉ điền cột `Screen Field` (từ Figma/ảnh) và `Notes` (nếu rõ)
  - Các cột `API Path`, `API Field`, `DB Table`, `DB Column` → ghi `TBD`
  - Thêm blockquote warning ở đầu bảng:
    > ⚠️ **Partial mapping**: API spec chưa tồn tại. Cột API Field và DB mapping sẽ được update sau khi api-spec hoàn thành.
  - **KHÔNG tự generate/assume** tên API field hay DB column — để TBD

- **Case B — API spec đã tồn tại** (file tồn tại trong `docs/api/` **và** link hợp lệ trong §8.1):
  - Điền đầy đủ tất cả cột như bình thường
  - **API response structure rule**: Tất cả fields trong Item Detail Mapping phải phản ánh đúng response structure của API endpoint tương ứng. Không tạo aggregate fields (ví dụ `pendingCount`, `approvedCount`) nếu chúng không có trong API response schema. Nếu UI value là derived từ list length (ví dụ count badge) → ghi `total` (hoặc field aggregate thực tế trong response), không split thành nhiều rows.

**Các rule chung** (áp dụng cho cả 2 case):

- **Screen**: Lấy Screen Name từ screen-list
- **Screen Field** (default): lấy label text từ Figma design (Step 1a output); nếu không có Figma nhưng có ảnh screen (Case D) → lấy label text từ ảnh; nếu không có ảnh → lấy từ screen-list.md + elicitation
- **API Path**: ghi `METHOD /path` (ví dụ: `GET /api/v1/eligibility/me`) hoặc API Name link từ §8.1. Hữu ích khi 1 screen gọi nhiều API khác nhau.
- **Import flow variant** _(xem Template Extensions)_: thay `Screen Field` bằng `File Column`
- **Notes**: Mô tả bổ sung để hiểu Screen Field — viết theo loại field:
  - Enum/status field → text hiển thị trên màn hình theo từng giá trị (ví dụ: `pending → "Chờ duyệt", approved → "Đã duyệt"`)
  - Date/time output → format hiển thị trên màn hình (ví dụ: `Format: HH:MM DD/MM/YYYY`)
  - FK/join field → điều kiện join ngắn gọn (ví dụ: `JOIN users ON user_id`)
  - Input/Query field → loại Form Control (ví dụ: `Select Month Picker; mặc định = tháng hiện tại`)
  - Các trường hợp khác → giải thích ngắn gọn để hiểu rõ hơn về Screen Field (không lặp lại tên field)
  - **Không mô tả validation rule trong Notes** — validation thuộc Section 9
- System-set fields (không có screen input): ghi `—` ở cột Screen Field/File Column, ghi `—` ở API Field, chỉ điền DB mapping + Notes "System default = X"
- **List ALL items trên màn hình** — bao gồm label, button, link, badge, icon, placeholder, empty state text, static text có nghĩa nghiệp vụ. Nếu item không có API/DB mapping → ghi `—` ở các cột tương ứng. **Không bỏ sót bất kỳ element nào có thể nhìn thấy trên màn hình.**
- **Thứ tự list theo Figma**: đọc từ trên xuống dưới, từ trái sang phải — phản ánh đúng thứ tự render trên UI.
- **Số thứ tự (No) không được trùng** toàn bộ section 8.5 — đánh số liên tục xuyên suốt tất cả sub-tables, không reset lại từ 1 ở mỗi panel.
- **Tách thành các panel riêng biệt** theo vùng chức năng của màn hình. Mỗi panel là 1 sub-table độc lập với heading rõ ràng. Các panel phổ biến:
  - `Data columns` — các cột/field hiển thị dữ liệu trong list
  - `Filters & Controls` — search input, dropdown filter, toggle, date picker
  - `Notification Banner` — banner thông báo nếu có
  - `Pagination` — điều hướng trang
  - `Detail Panel` — khi click item mở slide-over/drawer
  - `Modal` — dialog/popup
  - `Form` — form nhập liệu
  - Đặt tên panel phù hợp với ngữ cảnh thực tế của màn hình.
- **Filter & Search panel rule**: Mỗi filter/search field phải có API Field = tên query param thực tế (ví dụ: `search`, `teamId`, `month`, `issuedByMe`), DB Table/Column = bảng và cột được filter trên đó. Không để API Field = "TBD" hoặc DB Column = "—" cho filter/search field.
- **ID vs display name rule**: Khi một field hiển thị tên nhân viên/entity trên màn hình nhưng API nhận/gửi id — API Field phải map với **id** (ví dụ: `hrDecisions[].employeeId` → DB `users.id`); ghi vào Notes: "API nhận id; màn hình hiển thị [label] (đã có từ danh sách đã load)". Không tạo API Field riêng cho display name nếu nó chỉ là derived từ local state.

---

#### Section 9 — Validation Rules

**Scope**: Chỉ capture **high-level constraints** — required/optional status, format pattern, value range. Chi tiết validation logic (regex chính xác, exact transform, edge cases) → để trong **API spec §2.4**. Tránh tạo bảng validation trùng lặp với API spec.

**Data sources**: Section 2 Business Rules (rules liên quan đến data validity), Figma design (Step 1b — required indicators `*`, field constraints visible), `elicitation-log.md` (confirmed field constraints), `docs/database/schema.md` (column type, VARCHAR length, NOT NULL)

**Generation rules**:

- Table format: `| Field | Rule |`
- **Thêm cột `Error Code`** khi mỗi validation failure maps đến error code khác nhau
- Mỗi rule phải bao gồm: required/optional status + format constraint + boundary values + business-specific constraint
- Ghi error code tương ứng trong cột Rule hoặc Error Code (phải match Section 7 Error Paths)
- KHÔNG duplicate với Business Rules: validation rules = field-level constraints; business rules = process-level logic

**Quality criteria**:

- Mọi field trong Item Detail Mapping (Section 8) phải có ≥1 row trong Validation Rules
- Mọi validation rule có error code tương ứng (trừ optional-field-empty cases)

**Common mistakes**:

- Duplicate với Business Rules — ghi lại BR dưới dạng validation rule
- Validation rule không có error code
- Boundary values thiếu cụ thể: "string hợp lệ" ❌ vs "Tối đa 255 ký tự, tối thiểu 1 ký tự" ✅

---

#### Section 10 — UI Rules

List đầy đủ TẤT CẢ design references, mỗi item trên 1 dòng:

- Nếu có Figma URL (Case C hoặc Case B success):

  ```text
  - [FrameName](FigmaURL)
  - [FrameName2](FigmaURL2)
  ```

- Nếu có ảnh screen từ `docs/spec/screen/` (Case D):

  ```text
  - ![ScreenName](../../spec/screen/filename.png)
  - ![ScreenName2](../../spec/screen/filename2.png)
  ```

  _(dùng relative path từ vị trí file spec output `docs/spec/US-spec/`)_

**Data sources**: Figma links hoặc ảnh screen (Step 1a — **MANDATORY** nếu có), `elicitation-log.md` (confirmed UX behaviors), `UserStories.md` ACs (UX constraints), design context lấy từ Step 1a

**Generation rules**:

- List format; mỗi item = 1 UI behavior/constraint
- **Design references bắt buộc ở đầu section** nếu có — Figma URL dùng markdown link `- [FrameName](URL)`; ảnh screen (Case D) dùng image embed `- ![ScreenName](../../spec/screen/filename.png)`, mỗi item 1 dòng riêng
- Nhóm rules theo flow/screen nếu story có nhiều màn hình (ví dụ: `**Step 1 — Upload**:`, `**Step 2 — Preview**:`)
- Bao gồm: default states, enabled/disabled conditions, loading states, empty states, pagination, sorting defaults
- Bao gồm: navigation behavior (stepper, back button, redirect sau success, breadcrumb)
- Reference Screen ID từ `screen-list.md` khi reference màn hình cụ thể

**Quality criteria**:

- FE developer có thể implement toàn bộ UI state logic chỉ từ UI Rules (không cần hỏi thêm)
- Mỗi interactive element (button, dropdown, form) có ≥1 rule về state/behavior

**Common mistakes**:

- Rules chung chung không testable: "Form hiển thị đúng"
- Thiếu disabled/enabled conditions cho buttons (ví dụ: "Button Xác nhận disabled khi...")
- Thiếu empty state: "Nếu chưa có cấu hình, hiển thị..."
- Bỏ qua Figma links sau khi đã lấy được từ Step 1a

---

#### Section 11 — Acceptance Criteria (BDD)

**Data sources**: `.claude/rules/ac-rule.md` (**MANDATORY — đọc trước khi viết bất kỳ AC nào**), Section 2 Business Rules (mỗi BR chính → ≥1 AC), Section 7 Error Paths (mỗi major error → ≥1 negative AC), `UserStories.md` (original ACs làm starting point)

**Generation rules**:

- Format bắt buộc: `Given / When / Then` (Gherkin BDD)
- **Code block format bắt buộc**: Mỗi AC PHẢI được wrap trong ` ```gherkin ... ``` ` code block. Plain text Given/When/Then mà không có code block = sai format.
- Tiêu đề AC: `**AC-N: [Mô tả ngắn gọn]**` — bold, numbered
- AC-1 luôn là **happy path chính**
- Phân loại ACs:
  - **Positive** (happy path variants): AC-1, và các happy path khác nếu có modes
  - **Negative** (error paths): cover tất cả major error codes từ Section 7
  - **Permission/Auth**: cover unauthorized actor (wrong role, expired token)
- `Given` phải match Section 4 Preconditions (không tạo precondition mới trong AC)
- Reference screen ID hoặc element name cụ thể trong `When`/`Then` (không viết chung "trên màn hình")
- `Then` phải verifiable — không viết "hệ thống hoạt động đúng"
- `And` được dùng khi nhiều outcomes là cùng 1 logic group (xem `ac-rule.md`)
- Tuân thủ **toàn bộ** rules trong `.claude/rules/ac-rule.md` — đặc biệt: **KHÔNG có technical detail** trong AC (no endpoint paths, no HTTP status codes, no DB column names)

**Quality criteria**:

- Mỗi Business Rule (Section 2) phải có ≥1 AC trace
- Mỗi major error code trong Section 7 phải có ≥1 negative AC
- Mỗi AC self-contained (không reference kết quả của AC khác)

**Common mistakes**:

- AC viết technical: "Then API trả về 201 Created" — forbidden theo `ac-rule.md`
- AC tautology: "Then hệ thống lưu vi phạm để vi phạm được lưu"
- Chỉ cover happy path, bỏ qua negative ACs
- AC phụ thuộc vào AC khác ("Given AC-1 đã pass")

---

#### Template Extensions

Các conventions sau đây **không có trong template YAML** nhưng đã được adopt từ thực tế. Thêm vào spec khi đúng trigger condition:

| Extension                         | Trigger condition                                                          | Format                                                              | Vị trí trong file             |
| --------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------- |
| **Change Log**                    | Luôn thêm, chỉ giữ lại tầm 10 Change Log                                   | Table: `Version \| Date \| Change \| Author` (bắt đầu v1.0)         | Cuối file                     |
| **Error Paths — cột Scope**       | Story có ≥2 error scope levels (file-level, row-level, request-level...)   | Thêm cột `Scope` giữa `ErrorID` và `Description`                    | Section 7 table               |
| **Item Mapping — Import variant** | Story là import/file-upload flow                                           | Thay `Screen Field` bằng `File Column`; thêm cột `Required` (✅/❌) | Section 8 Item Detail Mapping |
| **Main Flow — Branching steps**   | Happy path có documented variant outcomes (ví dụ: file có lỗi / không lỗi) | Sub-label `Xa.` / `Xb.` trong ordered list                          | Section 6                     |

---

### Step 4 - Tổng hợp nội dung đã thay đổi cho người review

Tóm tắt ngắn gọn những gì đã tạo/cập nhật:

- File spec mới: `docs/spec/US-spec/[story-id]_spec.md`
- Error codes mới thêm vào catalog (nếu có)
- DB document updates (nếu có)
- Các điểm còn `TBD` hoặc `[PENDING]` cần human confirm

**Update common-spec consumer tables**: Với mỗi common doc đã được reference trong US này:

- Mở file `docs/spec/common/<name>.md`
- Tìm bảng áp dụng (heading dạng `## Áp dụng` / `## Usage` / `## Applies To`, hoặc tương tự ở cuối file)
- Đọc header columns hiện tại (vd: `US | Màn hình | Ghi chú`) và append 1 row cho US-X.Y khớp đúng schema
- Nếu US-X.Y đã có row → skip
- Nếu file không có bảng → skip silently

## 5. Success Criteria

**Vị trí file**: `docs/spec/US-spec/[story-id]_spec.md` | **Ngôn ngữ**: Tiếng Việt | **Cấu trúc**: theo `us_spec_tmp.yaml`

**Checklist trước khi finalize**:

- [ ] 11 sections đều có nội dung (hoặc có lý do rõ ràng tại sao bỏ optional section)
- [ ] Mọi error code trong Section 7 đã được verify từ `docs/common/error-catalog.md`
- [ ] Mọi Screen ID trong Section 8 Item Detail Mapping và Section 10 match với `screen-list.md`
- [ ] Mỗi BR ở Section 2 có ≥1 AC tương ứng ở Section 11
- [ ] AI Confidence Report đã được thêm (Template Extensions)
- [ ] Change Log đã được thêm với version v1.0
- [ ] Step 1a CHECKPOINT đã output: raw row từ screen-list.md được paste + Case A/B/C đã xác định rõ ràng
- [ ] Nếu Case B: figma-spec đã được invoke; Section 10 có Figma links HOẶC note rõ "figma-spec returned no URL"
- [ ] Mọi pattern thuộc `docs/spec/common/` được reference (không redefine inline) và bảng áp dụng của common doc đã append row cho US-X.Y
- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
