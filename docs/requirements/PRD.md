# Product Requirements Document — NutriAITracker

**Phiên bản**: 1.1
**Ngày**: 2026-07-24
**Trạng thái**: Formal PRD — thay thế bản nháp `docs/requirements/NutriAITracker.md`
**Nền tảng**: Mobile (iOS/Android — React Native/Expo)
**Tác giả**: Business Analyst (AI-assisted)

**Core Concept**: Ứng dụng theo dõi sức khỏe và dinh dưỡng tự động bằng AI, sử dụng hình ảnh và giọng nói để bóc tách dữ liệu dinh dưỡng (macros). Ứng dụng tập trung vào phân tích thói quen ăn uống và duy trì lộ trình sức khỏe dài hạn thông qua một trợ lý AI chủ động.

---

## 1. Goals and Background Context

### 1.1 Goals

- Giảm thiểu tối đa thao tác nhập liệu thủ công khi log một bữa ăn — chỉ bằng 1 nút chụp ảnh, 1 dòng text, hoặc 1 câu voice.
- Để AI đảm nhận toàn bộ việc bóc tách dữ liệu dinh dưỡng (tên món, calories, protein, fat, carbs) từ ảnh/voice/text.
- Theo dõi sức khỏe và dinh dưỡng dài hạn (ngày/tuần/tháng), kết hợp phân tích ngữ cảnh từng bữa ăn (sáng/trưa/tối/ăn vặt) để xây dựng bức tranh toàn cảnh về thói quen ăn uống.
- Đưa ra lời khuyên cá nhân hóa thông qua AI Coach, định hướng thói quen dựa trên chuỗi dữ liệu dài hạn thay vì chỉ đánh giá một ngày đơn lẻ.
- Ra mắt MVP mobile nhanh, chi phí thấp — không phụ thuộc backend riêng ở giai đoạn đầu (Phase 1→3).

### 1.2 Background Context

Việc theo dõi dinh dưỡng hiện nay đòi hỏi quá nhiều thao tác thủ công: tìm món trong database, nhập từng chỉ số, cân đo khẩu phần. Rào cản thao tác này là nguyên nhân chính khiến người dùng bỏ cuộc chỉ sau vài ngày sử dụng các app tracking truyền thống.

NutriAITracker giải quyết vấn đề này bằng cách để AI (Gemini/OpenAI) đảm nhận việc bóc tách dữ liệu dinh dưỡng thay vì yêu cầu người dùng tự tra cứu và nhập liệu. Tốc độ và sự đơn giản là kim chỉ nam cho mọi quyết định UX. MVP nhắm tới người dùng phổ thông muốn theo dõi sức khỏe cá nhân một cách đơn giản — không phải các nhóm chuyên sâu (gymer cần tính macro chính xác, bệnh nhân cần chế độ ăn theo chỉ định y tế). Phạm vi MVP giới hạn ở Phase 1→3 (ứng dụng mobile local-first có gọi AI trực tiếp); Phase 4 (backend đồng bộ cloud) nằm ngoài phạm vi MVP.

### 1.3 Change Log

| Date | Version | Description | Author |
| --- | --- | --- | --- |
| 2026-07-23 | 0.1 | Bản nháp ban đầu (`NutriAITracker.md`) — cập nhật sau elicitation session Basic Mode | BA |
| 2026-07-24 | 1.0 | Formal hóa thành PRD chuẩn BA/CBAP theo template — bổ sung đầy đủ Success Metrics, Target Users & Personas, FR/NFR có cấu trúc, UI Design Goals, Technical Assumptions | BA |

---

## 2. Success Metrics

- **Độ chính xác AI bóc tách macro**: Mức độ AI trích xuất đúng tên món ăn và chỉ số dinh dưỡng (calories, protein, fat, carbs) so với thực tế của bữa ăn được log.
  `[PENDING — ngưỡng % chính xác mục tiêu chưa được định lượng. Xem §10 Open Items & Known Gaps, mục 1.]`
- **Số bữa ăn log trung bình/người dùng/ngày**: Phản ánh mức độ gắn bó (engagement) của người dùng với app. Baseline và con số mục tiêu cụ thể chưa được xác lập trong elicitation session — dự kiến đo lường thực tế sau khi ra mắt và tinh chỉnh trong Phase 3 (Analytics).

---

## 3. Target Users & Personas

### 3.1 Actors

| Actor | Mô tả |
| ------------- | ----------------------------------------------------------- |
| Người dùng cuối (End User) | Actor duy nhất trong MVP — tự sử dụng app cho chính mình |

MVP chỉ có **một actor duy nhất**. Không có vai trò admin, huấn luyện viên (coach), hay người thân theo dõi hộ. Hệ thống không có khái niệm đăng nhập/tài khoản — mọi dữ liệu gắn với thiết bị (device-local), không phân quyền theo role.

### 3.2 Target Users

- Người dùng phổ thông (non-technical) muốn theo dõi sức khỏe/dinh dưỡng cá nhân một cách đơn giản, ưu tiên **tốc độ** và **ít thao tác nhập liệu** hơn là độ chính xác tuyệt đối.

Ứng dụng _không_ nhắm tới các nhóm chuyên sâu ở giai đoạn MVP:

- Gymer/athlete cần tính macro chính xác tuyệt đối cho mục tiêu thể hình.
- Bệnh nhân cần tuân thủ chế độ ăn theo chỉ định y tế.

### 3.3 Personas

#### Persona: Người dùng bận rộn quan tâm sức khỏe

- **Goals**: Muốn biết mình đang ăn uống có lành mạnh không theo thời gian, mà không phải tốn công sức nhập liệu mỗi bữa.
- **Behavior**: Có xu hướng bỏ cuộc với các app nutrition tracking truyền thống vì thao tác tìm món/nhập số liệu tốn thời gian; ưu tiên hành động nhanh (chụp ảnh, nói một câu) hơn là điền form.
- **Pain Points**: Không có thời gian tra cứu database món ăn hoặc cân đo khẩu phần; dễ nản và bỏ theo dõi sau vài ngày do rào cản thao tác.
- **System Implications**: Toàn bộ luồng ghi nhận bữa ăn phải tối giản (1 hành động chính: chụp/nói/gõ); AI phải tự xử lý phần còn lại; việc sửa sai phải qua hội thoại (re-prompt) thay vì form chỉnh sửa chi tiết từng field.

---

## 4. Requirements

### 4.1 Functional Requirements

#### FR1: Đa phương thức nhập liệu bữa ăn (Multimodal Input)

**Description**: Người dùng ghi nhận (log) một bữa ăn qua một trong ba phương thức: chụp ảnh/tải ảnh, thu âm giọng nói mô tả bữa ăn, hoặc nhập text thủ công.

##### Business Rule

- BR1.1: App tự động nén ảnh trước khi gửi xử lý AI.
- BR1.2: Camera/Photo hỗ trợ chụp trực tiếp hoặc tải lên từ thư viện ảnh.
- BR1.3: Text là phương thức fallback thủ công khi ảnh/voice không khả dụng hoặc không phù hợp.

#### FR2: Xử lý AI bóc tách macro (AI Processing Layer)

**Description**: Hệ thống gửi dữ liệu đầu vào (ảnh dạng Base64 hoặc text) lên dịch vụ AI bên thứ ba (Gemini/OpenAI) để bóc tách thông tin dinh dưỡng của bữa ăn.

##### Business Rule

- BR2.1: AI trả về JSON chuẩn gồm: tên món, Calories, Protein, Fat, Carbs, và một đánh giá ngắn (feedback).
- BR2.2: Luồng xử lý AI bắt buộc phải có kết nối mạng — không hỗ trợ chế độ offline (xem NFR1).

#### FR3: Sửa kết quả AI qua Re-prompt

**Description**: Khi AI bóc tách sai (ví dụ nhận diện nhầm món ăn), người dùng chỉnh sửa bằng cách mô tả lại bằng text hoặc voice (ví dụ: "không phải phở bò, là phở gà"), và AI tính toán lại kết quả.

##### Business Rule

- BR3.1 (BR-MVP-01): Người dùng chỉ được chỉnh sửa kết quả bóc tách của AI thông qua re-prompt (mô tả lại bằng text/voice).
- BR3.2: MVP **không** cho phép sửa tay trực tiếp từng chỉ số macro (calories/protein/fat/carbs).

#### FR4: Lưu trữ dữ liệu bữa ăn local

**Description**: Dữ liệu bữa ăn và ảnh được lưu trữ trên thiết bị của người dùng, sẵn sàng cho việc đồng bộ lên cloud ở giai đoạn sau.

##### Business Rule

- BR4.1: Dữ liệu bữa ăn (Meal) lưu local bằng `expo-sqlite`; ảnh lưu vào Local Directory của máy.
- BR4.2: Kiến trúc dùng Repository Pattern để tách biệt UI và Data, chuẩn bị cho việc gắn Backend đồng bộ cloud ở Phase 4 (ngoài phạm vi MVP — xem §5 Out of Scope).
- BR4.3 (BR-MVP-02): MVP không yêu cầu đăng nhập/tài khoản; mọi dữ liệu gắn với thiết bị (device-local).

#### FR5: Xem danh sách bữa ăn đã log theo ngày (FR-MVP-01)

**Description**: Người dùng xem lại danh sách các bữa ăn đã ghi nhận, nhóm theo từng ngày.

##### Business Rule

- BR5.1: Danh sách hiển thị theo ngày; chưa hỗ trợ xóa bữa ăn ở MVP (xem §5 Out of Scope).

#### FR6: Xem chi tiết một bữa ăn đã log (FR-MVP-02)

**Description**: Người dùng xem chi tiết một bữa ăn cụ thể, bao gồm tên món, các chỉ số macro, ảnh đã chụp, và đánh giá của AI.

##### Business Rule

- BR6.1: Chi tiết bữa ăn gồm: món ăn, macros (calories/protein/fat/carbs), ảnh, và `aiFeedback`.
- BR6.2: Chỉnh sửa bữa ăn đã log (nếu cần) chỉ thực hiện qua re-prompt (xem FR3); chưa hỗ trợ sửa tay/xóa trực tiếp ở MVP.

#### FR7: Dashboard phân tích dài hạn (Long-term Analytics)

**Description**: Hệ thống hiển thị dashboard báo cáo tiến độ nạp Calories/Macros của người dùng theo ngày, tuần, và tháng, so với mục tiêu cá nhân (`DailyGoal`).

##### Business Rule

- BR7.1: Dashboard tổng hợp dữ liệu từ các `Meal` đã log, phân theo bối cảnh bữa ăn (sáng/trưa/tối/snack).
- BR7.2 (đã chốt 2026-07-24): `DailyGoal` dùng để so sánh tiến độ trên Dashboard **do người dùng tự nhập/chỉnh sửa thủ công** qua màn hình Settings (xem FR10). Đây không phải onboarding tính goal tự động từ profile (vẫn post-MVP, xem §5). Trước khi user thiết lập lần đầu, Dashboard hiển thị goal ở trạng thái chưa cấu hình (empty state) thay vì so sánh với giá trị không có thật.

#### FR8: AI Coach — gợi ý chủ động dựa trên dữ liệu dài hạn

**Description**: AI Coach truy xuất dữ liệu lịch sử dài hạn (nhiều ngày/tuần) để chủ động đưa ra gợi ý cá nhân hóa cho người dùng.

##### Business Rule

- BR8.1: Gợi ý dựa trên xu hướng dài hạn, không đánh giá dựa trên một ngày đơn lẻ. Ví dụ: "Tuần này bạn đang thiếu 30% lượng chất xơ so với mục tiêu, tối nay hãy bổ sung thêm rau xanh."

#### FR9: Đa ngôn ngữ (i18n) (FR-MVP-03)

**Description**: Ứng dụng hỗ trợ song ngữ tiếng Việt và tiếng Anh ngay từ MVP, áp dụng cho toàn bộ giao diện.

##### Business Rule

- BR9.1: Toàn bộ UI text phải sẵn sàng cho cả 2 ngôn ngữ (Việt/Anh) — không hardcode text theo một ngôn ngữ duy nhất.

#### FR10: Thiết lập DailyGoal thủ công (Settings)

**Description**: Người dùng tự nhập và chỉnh sửa mục tiêu dinh dưỡng hằng ngày (`DailyGoal`) — tổng Calories, Protein, Fat, Carbs — qua màn hình Settings. Đây là nguồn `DailyGoal` cho việc so sánh tiến độ trên Dashboard (FR7).

##### Business Rule

- BR10.1: Người dùng nhập tay 4 chỉ số mục tiêu: Calories (kcal), Protein (g), Fat (g), Carbs (g).
- BR10.2: `DailyGoal` có thể chỉnh sửa bất kỳ lúc nào; giá trị mới áp dụng cho việc so sánh tiến độ từ thời điểm cập nhật.
- BR10.3: Đây là nhập thủ công đơn giản, **không** phải onboarding tính goal tự động từ profile (tuổi/cân nặng/chiều cao/mục tiêu) — phần đó vẫn post-MVP (xem §5 Out of Scope).

> **Ghi chú**: FR-MVP-04 (Onboarding nhập profile người dùng để **tự động tính** `DailyGoal`) đã được xác nhận là **post-MVP** trong elicitation session — xem §5 Out of Scope, không phải Functional Requirement active của MVP này. MVP chỉ hỗ trợ nhập `DailyGoal` thủ công (FR10).

### 4.2 Non Functional

- **NFR1 — Kết nối mạng**: App yêu cầu kết nối internet để thực hiện xử lý AI. Ứng dụng **không** theo mô hình "offline-first"; toàn bộ luồng log qua AI phụ thuộc vào network availability.
- **NFR2 — Chi phí vận hành**: MVP miễn phí hoàn toàn cho người dùng; chưa áp dụng giới hạn (rate limiting) hoặc tính phí số lần gọi AI. Việc này dự kiến được cân nhắc lại ở phase sau do chi phí gọi API AI bên thứ ba.
- **NFR3 — Bảo mật API key**: Ở MVP, app gọi AI (Gemini/OpenAI) trực tiếp từ client — API key nằm phía client. Phase 4 sẽ chuyển logic gọi AI lên backend (ExpressJS) để giấu API key, giảm rủi ro lộ credential.
- **NFR4 — Trải nghiệm (UX performance)**: Luồng log bữa ăn phải được tối ưu để tối thiểu hóa số bước thao tác của người dùng. `[PENDING — chưa có ngưỡng thời gian/số bước cụ thể được định lượng trong elicitation; cần đo baseline và đặt target khi có UI Design chi tiết.]`
- **NFR5 — Quyền riêng tư dữ liệu sức khỏe**: App gửi dữ liệu (ảnh/text mô tả bữa ăn) lên dịch vụ AI bên thứ ba (Gemini/OpenAI) để xử lý. Đây là dữ liệu sức khỏe nhạy cảm — cần cân nhắc và minh bạch với người dùng về việc chia sẻ dữ liệu này (ví dụ trong Privacy Policy/consent flow, dù chi tiết consent UX chưa được elicit).
- **NFR6 — Không có tài khoản/đăng nhập**: MVP không yêu cầu đăng nhập/tài khoản người dùng; dữ liệu gắn hoàn toàn với thiết bị, không có cơ chế khôi phục dữ liệu nếu mất/đổi thiết bị trong MVP.

---

## 5. Out Of Scope

- **Phase 4 — Backend & Sync**: Xây dựng backend ExpressJS/PostgreSQL, đồng bộ dữ liệu local↔cloud, và chuyển logic gọi AI lên server. Xem §9 Development Phases & Roadmap.
- **Đăng nhập/tài khoản người dùng**: Không có authentication, không có multi-device login trong MVP.
- **Onboarding nhập profile & tự động tính DailyGoal** (FR-MVP-04): Nhập tuổi/cân nặng/chiều cao/mục tiêu để hệ thống tự tính `DailyGoal` — dự kiến triển khai ở phase sau.
- **Chỉnh sửa tay hoặc xóa bữa ăn đã log**: MVP chỉ hỗ trợ sửa kết quả AI qua re-prompt (FR3); không có form sửa tay từng field, không có chức năng xóa.
- **Giới hạn/tính phí số lần gọi AI**: Rate limiting và billing cho API AI chưa được áp dụng ở MVP.
- **Vai trò/actor bổ sung**: Không có admin, huấn luyện viên, hoặc người thân theo dõi hộ.
- **Nhóm người dùng chuyên sâu**: Không tối ưu cho gymer cần tính macro chính xác tuyệt đối hoặc bệnh nhân cần chế độ ăn theo chỉ định y tế.

---

## 6. User Interface Design Goals

### 6.1 Overall UX Vision

Tốc độ và sự đơn giản là kim chỉ nam cho mọi quyết định UX. Người dùng ghi nhận một bữa ăn nhanh nhất có thể — chỉ bằng 1 nút chụp ảnh, 1 dòng text nhanh, hoặc 1 câu voice — và để AI đảm nhận toàn bộ việc bóc tách dữ liệu dinh dưỡng.

### 6.2 Key Interaction Paradigms

- Log bữa ăn bằng một hành động chính duy nhất (chụp ảnh / nói / gõ nhanh), không qua nhiều bước form.
- Sửa sai kết quả AI thông qua hội thoại (re-prompt bằng text/voice) thay vì form chỉnh sửa chi tiết từng chỉ số.
- Trải nghiệm phân tích dài hạn (dashboard, AI Coach) mang tính chủ động — hệ thống chủ động đưa ra gợi ý thay vì chỉ hiển thị số liệu thụ động.

### 6.3 Core Screens and Views

Danh sách màn hình ở mức khái niệm, suy ra từ Functional Requirements §4.1 (chưa phải screen list chi tiết — xem skill `screen-list` để có danh sách đầy đủ):

- Home / màn hình log bữa ăn (entry point cho chụp ảnh/voice/text) — FR1
- Màn hình xử lý AI (trạng thái đang bóc tách + kết quả trả về, kèm khả năng re-prompt) — FR2, FR3
- Danh sách bữa ăn theo ngày — FR5
- Chi tiết bữa ăn — FR6
- Dashboard phân tích dài hạn (ngày/tuần/tháng) — FR7
- AI Coach (hiển thị gợi ý chủ động) — FR8
- Settings (chuyển ngôn ngữ Việt/Anh + nhập/chỉnh DailyGoal) — FR9, FR10

### 6.4 Accessibility: None

MVP không đặt mục tiêu accessibility formal (không cam kết WCAG AA/AAA). Đây là app nhỏ, cá nhân — chỉ cần tuân theo hành vi mặc định của platform (React Native/Expo). Các cải thiện a11y (font scale, contrast, screen-reader label) do AI cân nhắc khi thiết kế UI, không phải yêu cầu bắt buộc (quyết định 2026-07-24).

### 6.5 Branding

- **Màu chủ đạo (primary)**: `#FF7F50` (Coral).
- Phần còn lại của hệ thống thị giác (màu phụ, typography, spacing, iconography) **do AI tự thiết kế** dựa trên màu chủ đạo — dự án không có design/style guide formal và không có file Figma (quyết định 2026-07-24).

### 6.6 Target Device and Platforms: Mobile Only

Mobile Only — iOS và Android, xây dựng bằng React Native (Expo). Không có phiên bản Web/Desktop trong phạm vi MVP.

---

## 7. Technical Assumptions

> **Lưu ý quan trọng**: Tech stack thực tế của dự án này **khác với** stack mặc định mô tả trong `CLAUDE.md` của repo (Python/FastAPI + React/Vite). NutriAITracker là ứng dụng **mobile-only**; các mục dưới đây phản ánh stack thực tế theo `NutriAITracker.md` §11 và elicitation log.

### 7.1 Repository Structure: Monorepo

MVP (Phase 1→3) chỉ gồm một ứng dụng mobile duy nhất (React Native/Expo) — không có backend service riêng nên chưa phát sinh vấn đề đa-repo. Cấu trúc repo khi Phase 4 (backend ExpressJS) được bổ sung sẽ quyết định ở giai đoạn planning Phase 4 (defer post-MVP) — không cần chốt ở MVP.

### 7.2 Service Architecture: Client-only (MVP) → Client-Server (Phase 4)

- **MVP (Phase 1→3)**: Kiến trúc **client-only** — ứng dụng mobile gọi trực tiếp API AI bên thứ ba (Gemini/OpenAI), không có backend service của riêng dự án. Toàn bộ dữ liệu lưu local (`expo-sqlite`).
- **Phase 4 (post-MVP)**: Chuyển sang kiến trúc client-server — bổ sung backend ExpressJS (Node.js) + PostgreSQL, đảm nhận việc đồng bộ dữ liệu local↔cloud và chuyển logic gọi AI lên server (che giấu API key, xem NFR3).

### 7.3 Testing Requirements: None (Manual only)

MVP **không yêu cầu viết automated test** (unit/integration/E2E). Đây là app nhỏ, phạm vi MVP giới hạn — việc kiểm thử dựa vào manual verification các luồng chính trong quá trình phát triển (quyết định 2026-07-24). Nếu app mở rộng ở phase sau, chiến lược test sẽ được xem xét lại.

### 7.4 Additional Technical Assumptions and Requests

#### Frontend (Mobile — MVP)

- Framework: React Native (Expo) + TypeScript.
- State Management: Zustand.
- Local Database: `expo-sqlite`.
- Architecture: Repository Pattern (tách biệt UI và Data để dễ dàng gắn Backend sau này).
- Navigation: Expo Router.
- i18n: đa ngôn ngữ Việt + Anh (xem FR9).

#### Backend (Phase 4 — Post-MVP, ngoài phạm vi PRD này)

- Framework: ExpressJS (Node.js) + TypeScript.
- Database: PostgreSQL.
- Vai trò: đồng bộ dữ liệu local↔cloud và chuyển logic gọi AI lên server.

#### AI Providers

- Gemini và/hoặc OpenAI cho việc bóc tách macro từ ảnh/text (xem FR2).

**Known Toolchain Gap** `[Open Item — xem §10]`

- Bộ skill/agent hiện có trong repo này (`.claude/`) được thiết kế mặc định cho backend Python/FastAPI + frontend React/Vite (web, SSR-free SPA). Đây **không phải** stack thực tế của NutriAITracker (mobile React Native/Expo, backend Node/Express chỉ ở Phase 4). Cần re-tooling các skill/agent liên quan đến BE/FE trước khi dùng để triển khai code cho dự án này.

---

## 8. Data Model Overview

> Mục này bổ sung ngoài cấu trúc PRD template chuẩn, được giữ lại từ bản nháp `NutriAITracker.md` §12 vì có giá trị tham chiếu trực tiếp cho development team (data model dự kiến cho MVP).

| Model | Trạng thái | Mô tả |
| --- | --- | --- |
| `Meal` | MVP (active) | `id`, `timestamp` (thời gian ăn), `mealType` (sáng/trưa/tối/snack), `foodName`, `imageUri` (đường dẫn local), `calories`, `protein`, `fat`, `carbs`, `aiFeedback`. |
| `DailyGoal` | MVP (active — user tự nhập, xem FR10) | Mục tiêu dinh dưỡng do người dùng tự nhập thủ công qua Settings (tổng Calories, Protein, Fat, Carbs) dùng để so sánh tiến độ trên Dashboard. |
| `UserProfile` | Post-MVP | Thông tin người dùng (tuổi, cân nặng, chiều cao, mục tiêu tăng/giảm cân) dùng để tính `DailyGoal` tự động — gắn liền với FR-MVP-04 (Out of Scope, xem §5). |

---

## 9. Development Phases & Roadmap

> Mục này bổ sung ngoài cấu trúc PRD template chuẩn, được giữ lại từ bản nháp `NutriAITracker.md` §13 để development team và project manager nắm được lộ trình chia phase.

```mermaid
flowchart LR
    P1["Phase 1\nMVP Local"] --> P2["Phase 2\nAI Integration"]
    P2 --> P3["Phase 3\nAnalytics + AI Coach"]
    P3 -.->|"Out of scope — post-MVP"| P4["Phase 4\nBackend Migration"]
```

| Phase | Tên | Nội dung chính | Trong phạm vi MVP |
| --- | --- | --- | --- |
| Phase 1 | MVP Local | Khởi tạo dự án React Native. Xây dựng cấu trúc thư mục, Repository Pattern, UI màn hình Home và Camera. Lưu dữ liệu vào SQLite. | Có |
| Phase 2 | AI Integration | Tích hợp gọi API AI trực tiếp từ App. Hoàn thiện luồng: Chụp ảnh → AI xử lý → Lưu DB. | Có |
| Phase 3 | Analytics | Xây dựng Dashboard biểu đồ dài hạn và tính năng AI Coach. | Có |
| Phase 4 | Backend Migration | Xây dựng ExpressJS/PostgreSQL Backend. Chuyển logic gọi AI lên server, thực hiện đồng bộ dữ liệu (sync) Local↔Cloud. | Không (post-MVP) |

---

## 10. Open Items & Known Gaps

Các điểm sau được phát hiện trong elicitation session (2026-07-23) và **chưa được giải quyết** — không tự suy diễn câu trả lời, cần user/BA/dev xác nhận trước khi các artifact tiếp theo (User Stories, US Spec) dựa vào chúng.

| # | Open Item | Owner | Priority | Deadline | Liên quan |
| - | --------------------------------------------------------------------------------------------------- | --------- | -------- | ------------- | ------------- |
| 1 | Ngưỡng % độ chính xác AI kỳ vọng chưa được định lượng (success metric) | User / BA | High | TBD | §2 Success Metrics |
| 2 | Toolchain re-tooling: bộ skill/agent hiện tại giả định BE Python/FastAPI + FE React/Vite (web); dự án thực tế là BE Node/ExpressJS (Phase 4) + FE React Native (Expo, mobile) | Dev | Medium | Trước Phase 4 | §7 Technical Assumptions |

### Đã giải quyết (quyết định 2026-07-24)

Các điểm sau trước đây `[PENDING]`/`[ASSUMPTION]` đã được user/BA chốt:

| Điểm | Quyết định | Mục liên quan |
| ---- | ---------- | ------------- |
| Cơ chế `DailyGoal` trong MVP | User tự nhập/chỉnh thủ công qua Settings (không hardcode, không onboarding auto-calc) | FR10, BR7.2, §8 |
| Testing requirements | Không viết automated test ở MVP; manual verification | §7.3 |
| Branding | Màu chủ đạo `#FF7F50` (Coral); phần còn lại AI tự thiết kế, không có design formal | §6.5 |
| Accessibility | Không đặt mục tiêu formal; theo mặc định platform | §6.4 |
| Cấu trúc repo Phase 4 | Defer sang giai đoạn planning Phase 4 | §7.1 |

---

## Change Log

| Ngày | Thay đổi |
| ---------- | --------------------------------------------------------------------------- |
| 2026-07-24 | Tạo PRD.md v1.0 — formal hóa từ `NutriAITracker.md` + `elicitation-log.md` theo template `prd_tmp.yaml`, bổ sung Data Model Overview và Development Phases & Roadmap, và Open Items & Known Gaps. |
| 2026-07-24 | v1.1 — chốt các quyết định của user/BA: DailyGoal user tự nhập (thêm FR10, cập nhật BR7.2 & §8), MVP không viết automated test (§7.3), branding màu chủ đạo `#FF7F50` + AI tự thiết kế (§6.5), accessibility theo mặc định platform (§6.4), defer cấu trúc repo Phase 4 (§7.1). |
