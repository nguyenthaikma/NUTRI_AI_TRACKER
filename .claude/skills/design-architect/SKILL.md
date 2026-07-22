---
name: "design-architect"
description: "Phân tích tài liệu PRD/User Stories để thiết kế System Architecture Document (SAD) toàn diện gồm ADR, C4 diagrams, Infrastructure, và Cross-cutting Concerns. Dùng khi bắt đầu thiết kế kỹ thuật cho dự án hoặc tính năng mới."
---

# Design Architect

## Reference Files

Read these before executing the workflow:

- `docs/requirements/PRD.md` (input chinh)
- `docs/requirements/UserStories.md` (if exists)
- `docs/requirements/BusinessFlow.md` (if exists)

## Metadata

- **Output**: `docs/infra/system-architecture.md`

## SKILL GOAL

Chuyển đổi tài liệu yêu cầu (_PRD, User Stories, Business Requirements_) thành **Tài liệu Kiến trúc Hệ thống** (_System Architecture Document - SAD_) toàn diện, khả thi và tối ưu.

SAD phải:

- Chuyển đổi FR và NFR thành các quyết định kỹ thuật cụ thể
- Tạo ra bản thiết kế trực quan, dễ hiểu cho cả **Dev Team** và **Stakeholders**
- Đảm bảo hệ thống đáp ứng: **Scalability**, **Reliability**, **Security**, **Maintainability**

## WHEN TO USE THIS SKILL

Dùng skill này khi:

- Bắt đầu thiết kế kỹ thuật cho dự án hoặc tính năng mới
- Cần chuyển đổi PRD thành kiến trúc hệ thống cụ thể
- Cần đưa ra các quyết định kiến trúc (Monolith vs Microservices, SQL vs NoSQL)
- Tạo nền tảng kỹ thuật trước khi viết code

## WORKFLOW

### Phase 1: Đọc & Phân tích Input

Kiểm tra tài liệu đầu vào:

- Đọc toàn bộ PRD để nắm **Business Logic**, **FR**, và **NFR**
- Tìm phần **"Technical Assumptions"**, **"Constraints"**, hoặc **"Technical Requirements"**
- Nếu user đã chỉ định tech stack → **BẮT BUỘC** tuân thủ
- Nếu chưa có PRD → Đề nghị tạo PRD trước; nếu user muốn tiếp tục → thu thập thông tin trực tiếp

### Phase 2: Xác định Tech Stack & Ánh xạ NFR

#### Xác định Tech Stack

- Ưu tiên tech stack từ tài liệu đầu vào
- Nếu không có → tự đề xuất dựa trên tính chất dự án và trình bày lý do

##### Ánh xạ NFR thành giải pháp kiến trúc

- NFR _"chịu tải 10k CCU"_ → cần **Load Balancer** + **Auto-scaling**
- NFR _"Offline mode"_ → Client cần **Local Database / PWA**
- NFR _"Response < 200ms"_ → cần **Cache layer** (Redis)

### Phase 3: Validation & Clarification

Trước khi generate SAD:

- Đặt câu hỏi làm rõ các điểm mơ hồ về kiến trúc
- Xác nhận ranh giới hệ thống (_System Boundary_) với user
- Confirm các quyết định kiến trúc lớn (ADR) trước khi đưa vào tài liệu

### Phase 4: Generate SAD

Tạo tài liệu theo cấu trúc trong `## OUTPUT FORMAT`:

- Dùng Mermaid.js cho tất cả sơ đồ
- Điền đầy đủ ADR table với lý do cụ thể
- Vẽ C4 từ Context (Level 1) → Container (Level 2) → Component (Level 3)
- Tạo Sequence Diagram cho 2-3 luồng nghiệp vụ quan trọng nhất từ PRD
- Điền đầy đủ NFR Mapping Table với giải pháp kiến trúc cụ thể
- Tạo Technology Stack Table với lý do chọn từng công nghệ
- Vẽ Data Architecture Overview (ER diagram tổng quan)
- Liệt kê Risk & Mitigation cho các rủi ro kiến trúc

### Phase 5: Review & Iterate

Sau khi trình bày bản draft:

- Kiểm tra kiến trúc có vi phạm Constraints nào trong tài liệu đầu vào không
- Hỏi user về điều chỉnh hoặc bổ sung
- Đảm bảo tất cả sections đã đầy đủ trước khi finalize

## OUTPUT FORMAT

Output là file Markdown theo cấu trúc sau:

`````markdown
# [Tên Dự Án] System Architecture Document (SAD)

## 1. Tổng quan & Phạm vi (Overview & Scope)

- Tóm tắt ngắn gọn hệ thống làm gì
- Ranh giới hệ thống (System Boundary)

## 2. Technology Stack

| Layer          | Technology | Version | Lý do chọn |
| :------------- | :--------- | :------ | :--------- |
| Frontend       | ...        | ...     | ...        |
| Backend        | ...        | ...     | ...        |
| Database       | ...        | ...     | ...        |
| Cache          | ...        | ...     | ...        |
| Infrastructure | ...        | ...     | ...        |

## 3. Architecture Decision Records (ADR)

| ID      | Quyết định | Bối cảnh & Lý do | Trạng thái          |
| :------ | :--------- | :--------------- | :------------------ |
| ADR-001 | ...        | ...              | Accepted / Proposed |

## 4. NFR → Architecture Mapping

| NFR          | Mục tiêu         | Giải pháp Kiến trúc          | Component liên quan |
| :----------- | :--------------- | :--------------------------- | :------------------ |
| Performance  | Response < 200ms | Redis Cache                  | API + Cache Layer   |
| Scalability  | 10k CCU          | Load Balancer + Auto-scaling | Infra               |
| Availability | 99.9% uptime     | Multi-AZ Deployment          | Infra               |

## 5. Thiết kế Hệ thống - C4 Model

### 5.1. Context Diagram (Level 1)

- Hệ thống ở trung tâm
- Các tác nhân (Users) tương tác với hệ thống
- Các hệ thống bên ngoài (Payment Gateway, Email Service, 3rd party APIs)

```mermaid
graph TD
    ...
```

````text

### 5.2. Container Diagram (Level 2)

- Web App / Mobile App
- API Application
- Database / Cache / File Storage
- Giao thức giao tiếp (HTTPS, gRPC, AMQP)

```mermaid
graph TB
    ...
```

### 5.3. Component Diagram (Level 3)

- Cấu trúc nội bộ của từng container chính (thường là API Application)
- Các module/service bên trong và quan hệ giữa chúng
- Giao thức giao tiếp nội bộ

```mermaid
graph TB
    ...
```

## 6. Luồng Nghiệp vụ Chính (Key Flow Sequence Diagrams)

> Vẽ sequence diagram cho 2-3 luồng quan trọng nhất từ PRD (ví dụ: đăng ký, thanh toán, xử lý lỗi)

### 6.1. [Tên luồng 1]

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant API
    participant DB
    ...
```

### 6.2. [Tên luồng 2]

```mermaid
sequenceDiagram
    ...
```

## 7. Hạ tầng & Triển khai (Infrastructure & Deployment)

- Mô hình triển khai: Cloud-native (AWS / Azure) hoặc On-premise (Docker / Kubernetes)
- CI/CD pipeline (nếu cần)

## 8. Các vấn đề xuyên suốt (Cross-cutting Concerns)

- **Authentication & Authorization:** JWT, OAuth2, RBAC
- **Logging & Monitoring:** ELK Stack, Prometheus, Grafana
- **Security:** Data Encryption, Rate Limiting

## 9. Rủi ro & Giảm thiểu (Risk & Mitigation)

| Rủi ro                         | Mức độ | Giảm thiểu              |
| :----------------------------- | :----- | :---------------------- |
| Single point of failure tại DB | High   | Read replica + failover |
| ...                            | ...    | ...                     |

```text

## COMMON PITFALLS TO AVOID

❌ Không bỏ qua tech stack đã được chỉ định trong PRD
❌ Không để NFR mà không có giải pháp kiến trúc tương ứng trong NFR Mapping Table
❌ Không viết ADR mà không có lý do (Context & Rationale)
❌ Không vẽ sơ đồ thiếu giao thức giao tiếp giữa các container
❌ Không bỏ qua Cross-cutting Concerns (Auth, Logging, Security)
❌ Không đưa ra quyết định kiến trúc lớn mà không confirm với user trước
❌ Không dừng ở C4 Level 2 — phải vẽ Level 3 (Component) cho container chính
❌ Không bỏ qua Sequence Diagrams cho các luồng nghiệp vụ quan trọng
❌ Không bỏ qua Technology Stack Table với lý do chọn từng công nghệ
❌ Không bỏ qua Risk & Mitigation — mọi kiến trúc đều có rủi ro cần ghi nhận
```
````
`````

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
