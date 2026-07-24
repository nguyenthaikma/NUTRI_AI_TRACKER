# NutriAITracker System Architecture Document (SAD)

**Phiên bản**: 1.0
**Ngày**: 2026-07-24
**Input**: `docs/requirements/PRD.md` (v1.1)
**Reviewer**: Architect (TechLead)
**Phạm vi tài liệu**: MVP (Phase 1→3) — ứng dụng mobile client-only. Phase 4 (backend đồng bộ cloud) chỉ được đề cập ở mức định hướng tương lai (deferred), không thiết kế chi tiết.

> **Lưu ý quan trọng về Tech Stack**: Tài liệu này KHÔNG dùng stack mặc định của `CLAUDE.md` repo (Python/FastAPI + React/Vite). Theo PRD §6.6 và §7, NutriAITracker là ứng dụng **mobile-only** (React Native/Expo). Đây là một khoảng lệch đã biết giữa tooling repo và stack thực tế dự án — xem PRD §10 Open Items #2 và mục 10.2 của tài liệu này.

---

## 1. Tổng quan & Phạm vi (Overview & Scope)

NutriAITracker là ứng dụng di động (iOS/Android) giúp người dùng ghi nhận bữa ăn bằng ảnh, giọng nói, hoặc text, để AI bên thứ ba (Gemini/OpenAI) tự động bóc tách thông tin dinh dưỡng (calories, protein, fat, carbs) và đưa ra gợi ý cải thiện thói quen ăn uống dài hạn qua AI Coach.

Ở giai đoạn MVP (Phase 1→3), hệ thống là một **ứng dụng client-only**: không có backend service của riêng dự án. Toàn bộ dữ liệu được lưu cục bộ trên thiết bị (`expo-sqlite` + Local File Storage), và ứng dụng gọi trực tiếp API của các nhà cung cấp AI bên thứ ba qua Internet.

### 1.1 Ranh giới hệ thống (System Boundary)

**Trong phạm vi (in-scope, MVP)**:

- Ứng dụng mobile React Native (Expo) cho iOS và Android.
- Luồng log bữa ăn qua ảnh/voice/text (FR1), xử lý AI (FR2), sửa qua re-prompt (FR3).
- Lưu trữ dữ liệu local (FR4), xem danh sách/chi tiết bữa ăn (FR5, FR6).
- Dashboard phân tích dài hạn (FR7), AI Coach (FR8).
- i18n Việt/Anh (FR9), thiết lập `DailyGoal` thủ công (FR10).

**Ngoài phạm vi (out-of-scope, xem PRD §5)**:

- Backend ExpressJS/PostgreSQL và đồng bộ local↔cloud (Phase 4).
- Đăng nhập/tài khoản người dùng, đa thiết bị.
- Onboarding tự động tính `DailyGoal` từ profile (tuổi/cân nặng/chiều cao).
- Sửa tay/xóa bữa ăn đã log (chỉ sửa qua re-prompt).
- Rate limiting/billing cho AI API.

---

## 2. Technology Stack

| Layer | Technology | Version | Lý do chọn |
| --- | --- | --- | --- |
| Mobile Framework | React Native (Expo, managed workflow) | Expo SDK mới nhất tại thời điểm khởi tạo dự án _(chưa chốt số version cụ thể — xem mục 10.2)_ | PRD §6.6/§7.4 chỉ định trực tiếp; managed workflow giảm cấu hình native, build/phân phối nhanh qua EAS, phù hợp mục tiêu "ra mắt MVP nhanh, chi phí thấp" (Goal §1.1) |
| Ngôn ngữ | TypeScript | 5.x | PRD §7.4 chỉ định; type-safety cho contract giữa Repository/Store/Component |
| State Management | Zustand | Bản stable mới nhất | PRD §7.4 chỉ định trực tiếp |
| Local Database | `expo-sqlite` | Bản tương thích Expo SDK đang dùng | BR4.1 chỉ định trực tiếp; hỗ trợ query có cấu trúc cần cho Dashboard (FR7) |
| Local File Storage | `expo-file-system` | Bản tương thích Expo SDK đang dùng | Lưu ảnh bữa ăn vào Local Directory theo BR4.1 |
| Navigation | Expo Router | Bản tương thích Expo SDK đang dùng | PRD §7.4 chỉ định trực tiếp; file-based routing khớp với các màn hình concept ở §6.3 |
| Image Capture/Compression | `expo-image-picker` + `expo-image-manipulator` | Bản tương thích Expo SDK đang dùng | BR1.2 (chụp/tải ảnh) và BR1.1 (nén ảnh trước khi gửi AI) — _thư viện đề xuất, PRD không chỉ định tên cụ thể (giả định kiến trúc, xem mục 10.2)_ |
| Voice Input | `expo-av` (ghi âm) | Bản tương thích Expo SDK đang dùng | FR1 (input voice) — _thư viện đề xuất; việc transcribe/hiểu giọng nói do AI provider đảm nhận (giả định kiến trúc, xem mục 10.2)_ |
| i18n | `i18next` + `react-i18next` (hoặc `expo-localization` để detect locale mặc định) | Bản stable mới nhất | FR9 yêu cầu song ngữ Việt/Anh — _thư viện đề xuất, PRD không chỉ định tên cụ thể (giả định kiến trúc, xem mục 10.2)_ |
| AI Provider (Macro Extraction) | Google Gemini API và/hoặc OpenAI API | Theo tài liệu provider tại thời điểm tích hợp | FR2, PRD §7.4 chỉ định trực tiếp — lựa chọn dùng một hoặc cả hai provider là quyết định cấu hình runtime, chưa chốt trong PRD |
| Build & Phân phối | Expo Application Services (EAS Build/Submit) | - | Không có server trong MVP; EAS là đường triển khai chuẩn cho Expo managed workflow lên App Store/Google Play |
| _Backend (Phase 4 — deferred)_ | _ExpressJS (Node.js) + TypeScript_ | _-_ | _PRD §7.4 — ngoài phạm vi tài liệu này_ |
| _Database (Phase 4 — deferred)_ | _PostgreSQL_ | _-_ | _PRD §7.4 — ngoài phạm vi tài liệu này_ |

---

## 3. Architecture Decision Records (ADR)

| ID | Quyết định | Bối cảnh & Lý do | Trạng thái |
| --- | --- | --- | --- |
| ADR-001 | Chọn React Native (Expo, managed workflow) làm framework mobile duy nhất | PRD §6.6/§7.4 yêu cầu ứng dụng mobile-only (iOS + Android), không web/desktop. Expo managed workflow giúp khởi tạo nhanh, build/phân phối qua EAS mà không cần tự cấu hình native toolchain — phù hợp Goal "ra mắt MVP nhanh, chi phí thấp" (§1.1) | Accepted |
| ADR-002 | Kiến trúc client-only cho MVP (Phase 1→3), không xây backend riêng | PRD §7.2 xác định rõ MVP dùng kiến trúc client-only, app gọi trực tiếp AI provider; Phase 4 mới bổ sung backend ExpressJS. Quyết định nhằm giảm chi phí và thời gian ra mắt, đánh đổi lấy rủi ro bảo mật API key (xem ADR-005 và NFR3) | Accepted |
| ADR-003 | Lưu dữ liệu local bằng `expo-sqlite` + Local File Storage cho ảnh | BR4.1 yêu cầu `Meal` lưu bằng `expo-sqlite`, ảnh lưu Local Directory. Phù hợp mô hình device-local, không backend, không đăng nhập (NFR6, BR4.3). `expo-sqlite` hỗ trợ query có cấu trúc cần cho Dashboard/Analytics (FR7) | Accepted |
| ADR-004 | Áp dụng Repository Pattern để tách UI khỏi Data Layer | BR4.2 yêu cầu tường minh Repository Pattern để chuẩn bị gắn Backend đồng bộ cloud ở Phase 4 mà không phải viết lại UI/State. Repository che giấu chi tiết data source (SQLite/File/AI Client) phía sau interface ổn định, giảm coupling | Accepted |
| ADR-005 | Gọi trực tiếp AI provider (Gemini/OpenAI) từ client, chấp nhận rủi ro lộ API key ở MVP | NFR3 xác nhận rõ: MVP gọi AI trực tiếp từ client, API key nằm phía client; Phase 4 mới chuyển logic lên backend để giấu key. Đây là đánh đổi có chủ đích giữa tốc độ ra mắt và bảo mật — ghi nhận là rủi ro đã biết (xem mục 11, rủi ro #1), không phải sơ suất kiến trúc | Accepted (rủi ro có chủ đích) |
| ADR-006 | Zustand cho quản lý state | PRD §7.4 chỉ định Zustand. Phù hợp app quy mô nhỏ/vừa, ít boilerplate hơn Redux, tích hợp tốt với Repository Pattern (store gọi repository, không gọi trực tiếp data source) | Accepted |
| ADR-007 | Expo Router cho điều hướng | PRD §7.4 chỉ định Expo Router. File-based routing giảm cấu hình thủ công, khớp với các màn hình concept ở §6.3 (Home, Processing, Meal List, Meal Detail, Dashboard, Coach, Settings) | Accepted |
| ADR-008 | Không có Authentication/Authorization — mô hình dữ liệu device-local | NFR6, BR4.3 xác nhận MVP không yêu cầu đăng nhập/tài khoản; toàn bộ dữ liệu gắn với thiết bị. Loại bỏ hoàn toàn tầng Auth khỏi kiến trúc MVP, giảm phức tạp và thời gian phát triển. Đánh đổi: mất dữ liệu nếu đổi/mất thiết bị (xem mục 11, rủi ro #3) | Accepted |
| ADR-009 | Không xây dựng automated test infrastructure trong MVP | PRD §7.3 xác nhận MVP không yêu cầu unit/integration/E2E test, chỉ verify thủ công. Kiến trúc MVP do đó không đầu tư CI/CD test pipeline; nếu app mở rộng ở phase sau, chiến lược test sẽ được xem xét lại (quyết định đã ghi nhận trong PRD, không phải thiếu sót) | Accepted |

---

## 4. NFR → Architecture Mapping

| NFR | Mục tiêu | Giải pháp Kiến trúc | Component liên quan |
| --- | --- | --- | --- |
| NFR1 — Kết nối mạng | Không hỗ trợ offline; luồng log/coach phụ thuộc network | Kiểm tra network status trước khi gọi AI để fail-fast; UI hiển thị rõ trạng thái loading/error/retry thay vì hàng đợi offline | `AIServiceClient`, Processing Screen |
| NFR2 — Chi phí vận hành | MVP miễn phí, chưa rate-limit/billing | Không đầu tư hạ tầng rate-limiting/billing ở MVP; theo dõi usage thủ công qua dashboard của provider (Gemini/OpenAI) | `AIServiceClient` (vận hành ngoài kiến trúc app) |
| NFR3 — Bảo mật API key | Giảm thiểu rủi ro lộ key trong ràng buộc client-only | Chấp nhận rủi ro có kiểm soát (ADR-005); giới hạn scope/quota key tại provider console; roadmap chuyển sang backend proxy ở Phase 4 | `AIServiceClient`, (Phase 4) Backend API |
| NFR4 — UX performance log flow | Tối thiểu hóa số bước thao tác _(chưa định lượng — xem mục 10.1)_ | Luồng 1-hành-động-chính (chụp/nói/gõ) ngay từ Home Screen, tránh multi-step form; optimistic UI trong lúc chờ AI xử lý | Home/Camera Screen, `MealStore` |
| NFR5 — Quyền riêng tư dữ liệu sức khỏe | Minh bạch việc chia sẻ dữ liệu nhạy cảm với bên thứ ba | Consent notice/Privacy Policy hiển thị trước lần dùng đầu; chỉ gửi dữ liệu cần thiết (ảnh đã nén + text), không gửi kèm metadata thiết bị không cần thiết | UI (Consent flow), `AIServiceClient` |
| NFR6 — Không tài khoản/đăng nhập | Không auth, dữ liệu gắn thiết bị, chấp nhận mất dữ liệu nếu mất máy | Loại bỏ hoàn toàn Auth layer khỏi kiến trúc; Repository thao tác trực tiếp trên local DB, không cần `userId`/tenant scoping | Repository Layer, `expo-sqlite` |

---

## 5. Thiết kế Hệ thống - C4 Model

### 5.1. Context Diagram (Level 1)

```mermaid
graph TD
    User(["Người dùng cuối<br/>(End User)"])
    App["NutriAITracker Mobile App<br/>(React Native / Expo, iOS + Android)"]
    Gemini["Gemini API<br/>(Google, external)"]
    OpenAI["OpenAI API<br/>(external)"]
    FutureBackend["(Phase 4 - deferred)<br/>Backend API<br/>ExpressJS + PostgreSQL"]

    User -->|"Chụp ảnh / Voice / Text (FR1)"| App
    App -->|"HTTPS - gửi ảnh Base64/text để bóc tách macro (FR2)"| Gemini
    App -->|"HTTPS - gửi ảnh Base64/text để bóc tách macro (FR2)"| OpenAI
    App -.->|"Phase 4 - đồng bộ dữ liệu local to cloud (out of scope)"| FutureBackend
```

### 5.2. Container Diagram (Level 2)

```mermaid
graph TB
    subgraph Device["Thiết bị người dùng (iOS / Android)"]
        UI["UI Layer<br/>(Screens - Expo Router)"]
        State["State Layer<br/>(Zustand Stores)"]
        Repo["Repository Layer<br/>(MealRepository, GoalRepository)"]
        AIClient["AI Service Client<br/>(Gemini/OpenAI adapter)"]
        SQLite[("expo-sqlite<br/>Local DB")]
        FileStorage[("Local File Storage<br/>expo-file-system - Meal images")]
    end

    Gemini["Gemini API (external)"]
    OpenAI["OpenAI API (external)"]
    FutureBackend["(Phase 4 - deferred)<br/>Backend API<br/>ExpressJS + PostgreSQL"]

    UI -->|"đọc/ghi state"| State
    State -->|"gọi qua interface"| Repo
    Repo -->|"CRUD"| SQLite
    Repo -->|"read/write file"| FileStorage
    Repo -->|"HTTPS/REST"| AIClient
    AIClient -->|"HTTPS/REST"| Gemini
    AIClient -->|"HTTPS/REST"| OpenAI
    Repo -.->|"Phase 4 - sync (deferred)"| FutureBackend
```

### 5.3. Component Diagram (Level 3)

> Phân rã nội bộ container Mobile App (UI + State + Repository + Data Source), là container trung tâm duy nhất trong kiến trúc MVP.

```mermaid
graph TB
    subgraph Screens["UI Screens (Expo Router)"]
        HomeScreen["Home / Log Meal Screen (FR1)"]
        ProcessingScreen["AI Processing & Re-prompt Screen (FR2, FR3)"]
        MealListScreen["Meal List Screen - theo ngày (FR5)"]
        MealDetailScreen["Meal Detail Screen (FR6)"]
        DashboardScreen["Dashboard Screen (FR7)"]
        CoachScreen["AI Coach Screen (FR8)"]
        SettingsScreen["Settings Screen - i18n + DailyGoal (FR9, FR10)"]
    end

    subgraph Stores["State Layer (Zustand)"]
        MealStore["MealStore"]
        GoalStore["GoalStore"]
        SettingsStore["SettingsStore - locale/theme"]
    end

    subgraph Repositories["Repository Layer (interfaces)"]
        MealRepo["MealRepository"]
        GoalRepo["GoalRepository"]
    end

    subgraph DataSources["Data Sources"]
        SqliteDS["SqliteMealDataSource<br/>(expo-sqlite)"]
        FileDS["ImageFileDataSource<br/>(expo-file-system)"]
        AIClient["AIServiceClient<br/>(GeminiAdapter / OpenAIAdapter)"]
    end

    HomeScreen --> MealStore
    ProcessingScreen --> MealStore
    MealListScreen --> MealStore
    MealDetailScreen --> MealStore
    DashboardScreen --> MealStore
    DashboardScreen --> GoalStore
    CoachScreen --> MealStore
    SettingsScreen --> GoalStore
    SettingsScreen --> SettingsStore

    MealStore --> MealRepo
    GoalStore --> GoalRepo

    MealRepo --> SqliteDS
    MealRepo --> FileDS
    MealRepo --> AIClient
    GoalRepo --> SqliteDS
```

---

## 6. Luồng Nghiệp vụ Chính (Key Flow Sequence Diagrams)

### 6.1. Log bữa ăn qua ảnh (FR1, FR2, BR1.1, BR2.1)

```mermaid
sequenceDiagram
    actor User
    participant UI as Home/Camera Screen
    participant Store as MealStore (Zustand)
    participant Repo as MealRepository
    participant AI as AIServiceClient
    participant Ext as Gemini/OpenAI API
    participant DB as expo-sqlite + File Storage

    User->>UI: Chụp ảnh bữa ăn
    UI->>Repo: compressImage(photo) [BR1.1]
    Repo-->>UI: compressedImageUri
    UI->>Store: logMeal(compressedImage)
    Store->>Repo: processMealImage(image)
    Repo->>AI: analyzeMeal(imageBase64)
    AI->>Ext: POST analyze (image)
    Ext-->>AI: JSON foodName/calories/protein/fat/carbs/aiFeedback [BR2.1]
    AI-->>Repo: parsed macro result
    Repo->>DB: save Meal + image file
    DB-->>Repo: ok
    Repo-->>Store: Meal saved
    Store-->>UI: cập nhật kết quả
    UI-->>User: Hiển thị macro + đánh giá AI
```

### 6.2. Sửa kết quả AI qua Re-prompt (FR3, BR3.1)

```mermaid
sequenceDiagram
    actor User
    participant UI as Processing/Result Screen
    participant Store as MealStore
    participant Repo as MealRepository
    participant AI as AIServiceClient
    participant Ext as Gemini/OpenAI API

    User->>UI: "Không phải phở bò, là phở gà" (text/voice) [FR3]
    UI->>Store: rePromptMeal(mealDraft, correctionText)
    Store->>Repo: reanalyzeMeal(originalContext, correctionText)
    Repo->>AI: analyzeMeal(context + correction)
    AI->>Ext: POST analyze (re-prompt)
    Ext-->>AI: JSON macro result mới [BR3.1 - không sửa tay từng field]
    AI-->>Repo: updated macro result
    Repo-->>Store: updated draft
    Store-->>UI: hiển thị kết quả đã sửa
    UI-->>User: Xác nhận lưu bữa ăn
    User->>UI: Xác nhận
    UI->>Store: confirmMeal()
    Store->>Repo: saveMeal()
    Repo-->>Store: saved
```

### 6.3. Dashboard & AI Coach (FR7, FR8, BR7.2)

```mermaid
sequenceDiagram
    actor User
    participant UI as Dashboard/Coach Screen
    participant MealStore
    participant GoalStore
    participant MealRepo as MealRepository
    participant AI as AIServiceClient
    participant Ext as Gemini/OpenAI API
    participant DB as expo-sqlite

    User->>UI: Mở Dashboard
    UI->>MealRepo: getMealsByRange(ngay/tuan/thang)
    MealRepo->>DB: query meals
    DB-->>MealRepo: meal rows
    MealRepo-->>MealStore: aggregated meals
    UI->>GoalStore: getDailyGoal()
    GoalStore-->>UI: DailyGoal hoac empty-state neu chua cau hinh [BR7.2]
    UI-->>User: Hien thi bieu do tien do

    Note over UI,Ext: AI Coach (FR8) - co che chi tiet la gia dinh kien truc,<br/>PRD chua xac nhan AI-generated hay rule-based (xem muc 10.2)
    UI->>MealRepo: getMealTrends(nhieu ngay/tuan)
    MealRepo-->>AI: aggregated trend data
    AI->>Ext: POST coach-suggestion (context = trend data)
    Ext-->>AI: goi y ca nhan hoa (text)
    AI-->>UI: hien thi AI Coach suggestion
```

---

## 7. Hạ tầng & Triển khai (Infrastructure & Deployment)

MVP **không có hạ tầng server** thuộc sở hữu dự án — kiến trúc client-only (ADR-002). Không có mô hình triển khai cloud-native/on-premise nào cần thiết kế ở giai đoạn này.

- **Build & Phân phối**: Expo Application Services (EAS Build) để build binary iOS/Android; EAS Submit để phát hành lên App Store và Google Play.
- **Quản lý cấu hình/API key**: API key của Gemini/OpenAI được nhúng qua cấu hình build (`app.config.ts` + EAS Secrets), nghĩa là **vẫn nằm trong client bundle** khi phát hành (residual risk — xem ADR-005, NFR3, và mục 11 rủi ro #1). Không hardcode key trực tiếp trong source code committed vào git — key truyền qua biến môi trường/EAS secret tại thời điểm build (tuân thủ `.claude/rules/security.md`).
- **CI/CD**: PRD §7.3 không yêu cầu automated test, nên không bắt buộc pipeline CI test. Khuyến nghị (không bắt buộc) một pipeline nhẹ chạy lint/type-check trước khi build EAS, nhưng đây là đề xuất bổ sung ngoài yêu cầu PRD, không phải constraint.
- **Phase 4 (deferred, ngoài phạm vi)**: Khi backend ExpressJS/PostgreSQL được bổ sung, cần thiết kế hạ tầng cloud (hosting, CI/CD, networking) riêng ở giai đoạn planning Phase 4 — không thiết kế trước ở đây (PRD §7.1 xác nhận defer).

---

## 8. Data Architecture Overview

> Tham chiếu PRD §8 Data Model Overview. `Meal` và `DailyGoal` active trong MVP; `UserProfile` là post-MVP (out of scope, hiển thị mờ/dashed để tham chiếu tương lai).

```mermaid
erDiagram
    MEAL {
        string id PK
        datetime timestamp
        string mealType
        string foodName
        string imageUri
        float calories
        float protein
        float fat
        float carbs
        string aiFeedback
    }
    DAILY_GOAL {
        string id PK
        float calories
        float protein
        float fat
        float carbs
        datetime updatedAt
    }
    USER_PROFILE {
        string id PK
        int age
        float weight
        float height
        string goalType
    }

    DAILY_GOAL ||--o{ MEAL : "so sanh tien do runtime (Dashboard, khong phai FK)"
    USER_PROFILE ||..o{ DAILY_GOAL : "post-MVP - tu dong tinh DailyGoal (out of scope)"
```

Ghi chú:

- `DailyGoal` là một bản ghi cấu hình duy nhất do người dùng nhập tay qua Settings (FR10), không có quan hệ khóa ngoại trực tiếp tới từng `Meal` — Dashboard so sánh hai tập dữ liệu này ở tầng ứng dụng (runtime), không phải join CSDL.
- `UserProfile` chưa tồn tại trong MVP; được giữ lại trong sơ đồ chỉ để thể hiện hướng mở rộng Phase 4/post-MVP (FR-MVP-04, xem PRD §5, §8).
- Thiết kế bảng chi tiết (kiểu dữ liệu SQLite cụ thể, index, constraint) thuộc phạm vi skill `design-db` — tài liệu này chỉ nêu tổng quan kiến trúc dữ liệu.

---

## 9. Các vấn đề xuyên suốt (Cross-cutting Concerns)

- **Authentication & Authorization**: Không có. NFR6/BR4.3 xác nhận MVP không yêu cầu đăng nhập/tài khoản; toàn bộ dữ liệu gắn với thiết bị, không có khái niệm phân quyền theo role (ADR-008).
- **i18n (FR9)**: Toàn bộ UI text phải qua lớp i18n (Việt/Anh), không hardcode chuỗi theo một ngôn ngữ. Khuyến nghị `i18next`/`react-i18next` kết hợp `expo-localization` để detect ngôn ngữ mặc định của thiết bị, và cho phép người dùng đổi thủ công qua Settings.
- **Nén ảnh trước khi gửi AI (BR1.1)**: Bắt buộc nén ảnh (giảm kích thước/chất lượng) trước khi encode Base64 gửi lên AI provider, vừa giảm thời gian upload (NFR4) vừa giảm chi phí gọi API (NFR2, dù chưa tính phí ở MVP).
- **Phụ thuộc mạng & Error Handling (NFR1)**: Không có chế độ offline. Mọi luồng phụ thuộc AI (log meal, AI Coach) phải kiểm tra kết nối trước khi gọi (fail-fast), hiển thị rõ ràng trạng thái loading/lỗi/thử lại (retry) thay vì để timeout im lặng hoặc giả offline queue không được yêu cầu.
- **Quyền riêng tư dữ liệu sức khỏe (NFR5)**: Ảnh/text mô tả bữa ăn là dữ liệu sức khỏe nhạy cảm, được gửi tới bên thứ ba (Gemini/OpenAI). Cần: (1) hiển thị thông báo/consent minh bạch trước lần dùng đầu tiên (Privacy Policy), (2) chỉ gửi dữ liệu cần thiết cho việc phân tích, không đính kèm metadata thiết bị không liên quan, (3) rà soát chính sách lưu trữ dữ liệu của provider được chọn.
- **Bảo mật API key trên client (NFR3)**: Xem ADR-005. API key nằm trong client bundle là rủi ro đã biết và được chấp nhận có kiểm soát ở MVP; không hardcode key trong source committed — dùng biến môi trường/EAS Secrets tại build time (theo `.claude/rules/security.md`); giới hạn scope/quota key ở provider console để giảm thiểu tác động nếu bị trích xuất.
- **Theming**: Màu chủ đạo `#FF7F50` (Coral) theo PRD §6.5; phần còn lại của hệ thống thị giác (màu phụ, typography, spacing) do AI/dev tự thiết kế dựa trên màu chủ đạo, không có design system/Figma formal.
- **Accessibility**: Không đặt mục tiêu formal (WCAG) theo PRD §6.4 — chỉ tuân theo hành vi mặc định của platform React Native/Expo.
- **Logging & Monitoring**: Không có yêu cầu từ PRD và không có backend để tập trung log. Ở mức client, không bắt buộc tích hợp crash-reporting service trong MVP; đây là cải tiến tùy chọn ngoài phạm vi PRD, không phải constraint kiến trúc.

---

## 10. Open Architectural Assumptions & Pending Items

> Mục này tổng hợp các điểm mà PRD đánh dấu `[PENDING]`/Open Item (§10 PRD), cùng các giả định kiến trúc bổ sung mà tài liệu này phải đưa ra để có thể vẽ C4/Component Diagram nhưng PRD chưa xác nhận chi tiết. Không tự chốt các điểm này thành quyết định cuối cùng — cần user/BA/Dev xác nhận trước khi hiện thực hóa.

### 10.1 Kế thừa từ PRD §10 (chưa giải quyết)

| # | Open Item | Ảnh hưởng tới kiến trúc |
| --- | --- | --- |
| 1 | Ngưỡng % độ chính xác AI kỳ vọng chưa định lượng | Không ảnh hưởng cấu trúc kiến trúc trực tiếp, nhưng ảnh hưởng thiết kế UX của luồng re-prompt (FR3) — nếu ngưỡng chấp nhận thấp, có thể cần nhấn mạnh re-prompt như luồng chính thay vì luồng phụ |
| 2 | Toolchain re-tooling: skill/agent hiện tại của repo giả định BE Python/FastAPI + FE React/Vite (web) | Tài liệu SAD này đã được điều chỉnh thủ công để phản ánh đúng stack RN/Expo; các skill khác liên quan tới implement code (api-layer, frontend-feature, setup, v.v.) vẫn cần re-tooling trước khi dùng cho dự án này — không thuộc phạm vi SAD |
| 4 (NFR4) | Chưa có ngưỡng thời gian/số bước cụ thể cho luồng log bữa ăn | Kiến trúc áp dụng nguyên tắc "1 hành động chính" (§6.2 PRD) làm mục tiêu định tính; cần đo baseline UX thực tế sau khi có UI chi tiết để lượng hóa |

### 10.2 Giả định kiến trúc bổ sung (do SAD này đưa ra, PRD chưa xác nhận chi tiết)

| # | Giả định | Lý do cần giả định | Cần xác nhận bởi |
| --- | --- | --- | --- |
| 1 | Cơ chế AI Coach (FR8) là một lời gọi AI provider với context là dữ liệu trend đã tổng hợp (aggregated), không phải rule-based cục bộ | PRD mô tả FR8 ở mức nghiệp vụ ("chủ động đưa ra gợi ý dựa trên xu hướng dài hạn") nhưng không nêu rõ cơ chế kỹ thuật (AI-generated vs rule-based). Cần một cơ chế cụ thể để vẽ Sequence Diagram 6.3 | BA/Dev — xác nhận trước khi implement FR8 |
| 2 | Thư viện cụ thể cho i18n (`i18next`), nén ảnh (`expo-image-manipulator`), ghi âm (`expo-av`) | PRD chỉ nêu yêu cầu nghiệp vụ (song ngữ, nén ảnh, voice input) mà không chỉ định tên thư viện — đây là lựa chọn kỹ thuật ở tầng implementation, không phải quyết định kiến trúc bắt buộc | Dev team — có thể đổi thư viện tương đương mà không ảnh hưởng kiến trúc tổng thể |
| 3 | Version cụ thể của Expo SDK/React Native chưa chốt | PRD không chỉ định version; sẽ chốt tại thời điểm khởi tạo dự án (Phase 1) theo bản Expo SDK stable mới nhất tương thích các thư viện đã chọn | Dev team, tại thời điểm Phase 1 kickoff |

---

## 11. Rủi ro & Giảm thiểu (Risk & Mitigation)

| Rủi ro | Mức độ | Giảm thiểu |
| --- | --- | --- |
| API key của Gemini/OpenAI bị lộ trong client bundle (NFR3, ADR-005) | High | Chấp nhận rủi ro có kiểm soát ở MVP theo quyết định PRD; giới hạn scope/quota key tại provider console; theo dõi usage bất thường; roadmap chuyển logic gọi AI lên backend proxy ở Phase 4 |
| Dữ liệu sức khỏe nhạy cảm (ảnh/text bữa ăn) rời khỏi thiết bị tới bên thứ ba AI (NFR5) | High | Consent/Privacy Policy minh bạch trước lần dùng đầu; chỉ gửi dữ liệu tối thiểu cần thiết; rà soát chính sách lưu trữ dữ liệu của provider được chọn trước khi phát hành |
| Ngưỡng độ chính xác AI kỳ vọng chưa định lượng (Open Item, mục 10.1 #1) | Medium | FR3 (re-prompt) đóng vai trò safety-net cho sai sót của AI; đề xuất user/BA chốt ngưỡng % trước khi đo lường success metric chính thức (PRD §2) |
| Mất dữ liệu vĩnh viễn nếu người dùng mất/đổi thiết bị (NFR6, không có backup/cloud) | Medium | Thông báo rõ ràng cho người dùng (ví dụ trong Settings/help) về rủi ro này; roadmap Phase 4 bổ sung cloud sync để khắc phục |
| Phụ thuộc mạng bắt buộc, không có chế độ offline (NFR1) | Medium | UI hiển thị rõ trạng thái loading/lỗi/retry; kiểm tra kết nối trước khi gọi AI để fail-fast thay vì timeout mơ hồ |
| Toolchain gap: skill/agent hiện tại của repo giả định BE FastAPI/FE Vite, không khớp RN/Expo (Open Item, mục 10.1 #2) | Medium | Re-tooling các skill liên quan tới implementation code trước khi dùng để triển khai code thực tế cho dự án này (đã ghi nhận trong PRD §10, cần thực hiện trước Phase 4 chậm nhất) |

---

## Changelog

| Ngày | Thay đổi |
| --- | --- |
| 2026-07-24 | Tạo `system-architecture.md` v1.0 từ PRD v1.1, task DP-ARCH — áp dụng stack thực tế mobile-only (React Native/Expo, client-only MVP) thay vì stack mặc định của repo (FastAPI/Vite) |
