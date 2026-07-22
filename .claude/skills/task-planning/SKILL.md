---
name: "task-planning"
description: "Generate structured task breakdown cho sprint. Đánh giá complexity US → chọn task chain → tạo breakdown. Use when planning sprint tasks."
---

# Task Planning

## Reference Files

Read these before executing the workflow:

- `docs/requirements/UserStories.md`
- `WORKFLOW.md`
- `docs/requirements/PRD.md`

## Metadata

- **Agent**: `.claude/agents/project-manager.md`
- **Output**: `docs/tasks/sprint-{N}/sprint-{N}-planning.md`, `docs/tasks/sprint-{N}/sprint-{N}-tracking.md`, `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`
- **Templates**: `.claude/templates/management/task-breakdown-tmp.yaml`

## SKILL GOAL

Đánh giá complexity từng US → chọn task chain phù hợp → generate task breakdown cho sprint.

---

## US COMPLEXITY CLASSIFICATION

| Level | Label  | Mô tả                                        | Ví dụ                       |
| ----- | ------ | -------------------------------------------- | --------------------------- |
| **S** | Simple | CRUD đơn giản, 1 màn hình, logic rõ ràng     | Static screen, profile view |
| **M** | Medium | Nhiều màn hình, business logic, validation   | Đăng ký, Search filter      |
| **L** | Large  | Complex logic, nhiều integration, edge cases | Payment, Real-time sync     |

### Quick Assessment

- Screens: 1=S, 2-3=M, >3=L
- API endpoints: 1-2=S, 3-5=M, >5=L
- Business rules: None=S, Some=M, Many=L
- External integrations: 0=S, 1=M, >1=L

---

## TASK CHAIN TEMPLATES

### Chain A: Simple (S) — `SPEC → BE + FE → TC → IT`

| ID          | Task                                           |
| ----------- | ---------------------------------------------- |
| US-x.x-SPEC | Foundation check + AC trong ticket (15–30 min) |
| US-x.x-BE   | Implement Backend                              |
| US-x.x-FE   | Implement Frontend                             |
| US-x.x-TC   | Testcase design (happy path + 1-2 edge cases)  |
| US-x.x-IT   | Integration test execution                     |

> **Dependency trong Chain A**: `BE` depends on `SPEC` + cross-US nếu có; `FE` depends on `SPEC` (song song với BE); `TC` depends on cả `BE` + `FE`.

### Chain B: Medium (M) — `SPEC ‖ API → BE + FE → TC → IT`

| ID          | Task                                            |
| ----------- | ----------------------------------------------- |
| US-x.x-SPEC | Foundation check + US Specification (1-2 pages) |
| US-x.x-API  | API Specification                               |
| US-x.x-BE   | Backend implementation                          |
| US-x.x-FE   | Frontend implementation                         |
| US-x.x-TC   | Testcase design                                 |
| US-x.x-IT   | Integration test execution                      |

> **Dependency trong Chain B**: `SPEC` và `API` chạy **song song** (không phụ thuộc nhau); `BE` và `FE` đều depends on `API` và chạy **song song với nhau** (FE dùng MSW mock trong khi BE đang develop); `TC` depends on `BE` + `FE`; `IT` depends on `TC`.

### Chain C: Large (L) — `SPEC ‖ API → TC → BE + FE → IT`

| ID          | Task                                                    |
| ----------- | ------------------------------------------------------- |
| US-x.x-SPEC | Foundation check + Detailed US Specification (3+ pages) |
| US-x.x-API  | API Specification + Security                            |
| US-x.x-TC   | Testcase design                                         |
| US-x.x-BE   | Backend implementation                                  |
| US-x.x-FE   | Frontend implementation                                 |
| US-x.x-IT   | Integration test execution                              |

> **Dependency trong Chain C**: `SPEC` và `API` chạy **song song** (không phụ thuộc nhau); `TC` depends on `API`; `BE` và `FE` đều depends on `API` và chạy **song song với nhau** (FE dùng MSW mock trong khi BE đang develop); `IT` depends on `TC`.

**Chain D:** API-Only → `SPEC ‖ API → BE → TC → IT`

| ID          | Task                                |
| ----------- | ----------------------------------- |
| US-x.x-SPEC | Foundation check + US Specification |
| US-x.x-API  | API Specification                   |
| US-x.x-BE   | Backend implementation              |
| US-x.x-TC   | Testcase design (API)               |
| US-x.x-IT   | Integration test execution          |

**Chain E:** UI-Only → `SPEC → FE → TC → IT`

| ID          | Task                                |
| ----------- | ----------------------------------- |
| US-x.x-SPEC | Foundation check + US Specification |
| US-x.x-FE   | Frontend implementation             |
| US-x.x-TC   | Testcase design (UI/UX)             |
| US-x.x-IT   | Integration test execution          |

### Documentation Depth by Complexity

| Doc Type     | Simple             | Medium              | Large              |
| ------------ | ------------------ | ------------------- | ------------------ |
| **SPEC**     | AC trong ticket    | 1-2 page doc        | 3+ pages, diagrams |
| **API**      | Comment trong code | Endpoint + examples | Full OpenAPI spec  |
| **Testcase** | Inline trong test  | Checklist           | Full test plan doc |

---

## TASK HIERARCHY

### Level 1: Foundation Tasks (Khung cơ bản)

Foundation = **khung/outline** cho toàn project. Detail dần khi làm từng US, không cần hoàn thiện 100% ngay từ đầu.

| Output       | Level ban đầu                 |
| ------------ | ----------------------------- |
| PRD          | Outline tất cả features       |
| Screen List  | Danh sách màn hình            |
| Architecture | Tech stack, high-level design |
| DB Schema    | Các entities chính            |
| API Overview | API structure tổng quan       |

### Level 2: Feature Tasks (Per US)

Flow iterative: `US Spec → API Spec → Code → Test`

#### SPEC bắt đầu khi Foundation outline đã done

- PRD section liên quan ✅ bắt buộc
- UI/UX wireframes ✅ bắt buộc
- Architecture tech stack ✅ bắt buộc
- DB entity chính (tùy US)

### Foundation Iteration Rules (Khi nhiều người cùng chạm Foundation)

| Loại thay đổi       | Ai sửa?               | Quy trình                           |
| ------------------- | --------------------- | ----------------------------------- |
| Additive (thêm mới) | Owner US đang làm     | Tự thêm, notify Owner liên quan     |
| Minor fix           | Owner US đang làm     | Tự sửa                              |
| Breaking change     | Owner gốc của section | Request → Review → Approve → Update |
| Conflict            | Tech Lead quyết định  | Escalate                            |

---

## US DEPENDENCY MAP (Xác định thứ tự US trong Sprint)

Trước khi generate tasks, xác định thứ tự US theo business/data flow:

| Priority      | Criteria                                                  |
| ------------- | --------------------------------------------------------- |
| **P0 - Core** | US độc lập, tạo data gốc (e.g. Đăng ký, Quản lý sản phẩm) |
| **P1**        | Phụ thuộc P0 (e.g. Đăng nhập cần User entity)             |
| **P2**        | Phụ thuộc P1 (e.g. Đặt hàng cần User + Product)           |

### Business Flow Diagram (bắt buộc)

Vẽ ASCII diagram thể hiện luồng nghiệp vụ giữa các US trong sprint:

```text
Ví dụ:
US-A (Đăng ký) → US-B (Xác thực) → US-C (Đăng nhập)
                                           │
                               ┌───────────┼───────────┐
                               ▼           ▼           ▼
                          US-D (Logout) US-E (...)  US-F (...)
```

### Data Flow Analysis (bắt buộc)

Bảng phân tích data dependency giữa các US:

| US            | Tạo Data        | Consume Data từ         | Domain   |
| ------------- | --------------- | ----------------------- | -------- |
| US-X.X: [tên] | [entity tạo ra] | [entity cần từ US khác] | [domain] |

### US Priority & Dependency Table

| US  | Priority | Depends On (US) | Reason | Parallel? |
| --- | -------- | --------------- | ------ | --------- |

**Output:** Business Flow diagram + Data Flow table + US Priority table + Cross-US Task Dependencies.

---

## OWNERSHIP MODEL

Mỗi domain assign **1 Owner** chịu trách nhiệm toàn bộ từ SPEC → Code → Test.

| Domain   | Owner | Foundation Docs  | User Stories |
| -------- | ----- | ---------------- | ------------ |
| [Domain] | [Tên] | [Entities, APIs] | [US-IDs]     |

**Lợi ích:** Giảm context switching, clear ownership, ít Foundation conflict, review nhanh hơn.

**Cross-domain:** Khi US-B cần API từ US-A → Owner US-B request API contract → Owner US-A provide spec/mock → US-B implement dựa trên contract → Switch to real API khi US-A done.

---

## PARALLEL EXECUTION

| Điều kiện                            | Parallel?                                                                |
| ------------------------------------ | ------------------------------------------------------------------------ |
| Khác domain, không share entity      | ✅ Yes                                                                   |
| **BE ‖ FE trong cùng US**            | ✅ Yes — cả hai đều unblock khi API done; FE dùng MSW mock, không chờ BE |
| Cùng domain, US-B cần entity từ US-A | ❌ No                                                                    |
| US-B chỉ cần API contract từ US-A    | ⚠️ Partial (SPEC song song, code đợi API done)                           |

---

## REVIEW ASSIGNMENT

| Task Type | Reviewer Role | Review Focus                                          |
| --------- | ------------- | ----------------------------------------------------- |
| SPEC      | BA / PO       | Foundation check, business logic, acceptance criteria |
| API       | Backend Lead  | Contract, security, performance                       |
| BE        | Senior BE Dev | Code quality, patterns                                |
| FE        | Senior FE Dev | UX, accessibility                                     |
| TC        | QA Lead       | Coverage, edge cases                                  |
| IT/E2E    | QA Engineer   | Test quality, reliability                             |

---

## TASK STATUS

| Status      | Symbol           | Actor  | Next Action                |
| ----------- | ---------------- | ------ | -------------------------- |
| New         | `🆕 new`         | System | AI/Dev bắt đầu             |
| Blocked     | `🚫 blocked`     | System | Chờ dependency done        |
| In Progress | `🔄 in_progress` | AI/Dev | Hoàn thành → submit review |
| Review      | `👀 review`      | Human  | Approve/Reject             |
| Done        | `✔️ done`        | Human  | Unblock downstream         |

---

## WORKFLOW

0. **Adopt Agent Persona**: Đọc `.claude/agents/project-manager.md` → adopt persona Project Manager.
1. Đọc `docs/requirements/UserStories.md` + sprint trước (nếu có carry-over)
2. Đánh giá complexity mỗi US → chọn chain A/B/C/D/E
3. Xác định US Dependency Map (P0→P1→P2 theo business/data flow)
4. Generate tasks theo chain, set cross-US dependencies
5. Status: no dependency = `🆕 new`, dependency chưa done = `🚫 blocked`
6. Reviewer = `-`, `Est (h) — Traditional` = `-` (PM assign thủ công sau khi review breakdown)
7. `AI Est (h) — Traditional` = AI tự fill dựa trên task type + US complexity (xem bảng reference bên dưới)
8. Output: `docs/tasks/sprint-{N}/sprint-{N}-planning.md` theo template `.claude/templates/management/task-breakdown-tmp.yaml`, `docs/tasks/sprint-{N}/sprint-{N}-tracking.md`, và `docs/tasks/sprint-{N}/us-tasks/US-X.X.md` cho mỗi US

### AI Est Reference (giờ nếu làm truyền thống, không AI)

| Task Type | Simple (S) | Medium (M) | Large (L) |
| --------- | ---------- | ---------- | --------- |
| SPEC      | 0.5        | 2          | 4         |
| API       | -          | 1.5        | 3         |
| BE        | 2          | 5          | 10        |
| FE        | 2          | 4          | 8         |
| TC        | 0.5        | 2          | 4         |
| IT        | -          | 2          | 4         |

> AI tự điền AI Est khi gen breakdown. PM điền `Est (h) — Traditional` sau (có thể tham khảo AI Est hoặc override).
> Parallel work, git rules, task lifecycle chi tiết: xem `WORKFLOW.md`

---

## TASK NAMING CONVENTION

`US-[X.X]-[TYPE]` — Ví dụ: `US-1.1-SPEC`, `US-2.3-BE`, `US-7.1-E2E`

Types: `SPEC`, `API`, `TC`, `BE`, `FE`, `CODE`, `IT`

---

## KEY PRINCIPLES

1. **Right-size**: Complexity → chain phù hợp → đúng số tasks cần thiết
2. **Domain Ownership**: 1 owner/domain, full chain từ SPEC đến Test
3. **SPEC = Gate**: Foundation check + Business spec gộp chung, BA review 1 lần
4. **Iterative**: Spec → Code → Test
5. **Spec Before Code**: Luôn có spec trước implementation
6. **SPEC ‖ API Parallel**: SPEC và API chạy đồng thời, không phụ thuộc nhau; BE/FE depends on API contract
7. **BE ‖ FE Parallel**: Khi API done → BE và FE start **đồng thời**; FE KHÔNG chờ BE done — FE dùng MSW mock để develop độc lập, switch sang real API sau
8. **Parallel Domains**: Domains độc lập có thể chạy song song

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
