# AI Commands & Skills — Quy Trình Đầy Đủ Từ Yêu Cầu Đến Done

> Command/skill nào dùng ở đâu, theo thứ tự thực tế.
> Bao gồm cả giai đoạn xây nền (1 lần) lẫn triển khai từng US (mỗi sprint).
> Đây là mạch chính (happy path) phát triển 1 US. Bản đồ đầy đủ mọi command/skill (kể cả nhánh phụ) xem [ai-workflow-index.md](./ai-workflow-index.md).
> Các nhánh bổ sung (Bootstrap, CR, Data Flow, Test Automation) nằm ở mục "Phụ lục" cuối file.

---

## Giai đoạn I — Xây Nền (1 lần cho toàn dự án)

### Bước A — Thu Thập Yêu Cầu

#### A.1 Chuẩn bị file input gốc

Đặt file yêu cầu gốc vào `docs/requirements/`:

- Policy document, brief, business requirement
- Ví dụ: `docs/requirements/your-product-policy-v1.0.md`

#### A.2 Elicitation — nếu yêu cầu còn mơ hồ

```bash
elicitation
```

- **Skill gọi:** `elicitation` (Basic Mode)
- **AI làm:** Hỏi tối đa 5–7 câu/lượt về vision, actors, scope, NFR, constraints → ghi log Q&A
- **Input cần:** File yêu cầu gốc
- **Output:** `docs/requirements/elicitation-log.md`
- **Bỏ qua bước này nếu:** Yêu cầu đã rõ ràng, không có gap lớn

---

### Bước B — Khởi Tạo Sprint Design

```bash
design plan
```

- **Skill gọi:** `design-plan`
- **AI làm:** Tạo 6 task artifacts trong tracking + planning file
- **Output:**
  - `docs/tasks/basic-design/basic-design-planning.md`
  - `docs/tasks/basic-design/basic-design-tracking.md`

---

### Bước C — Gen 6 Artifacts (theo thứ tự dependency)

> Không thể gen song song tất cả vì có dependency: PRD → US → các file còn lại.

#### C.1 PRD — chạy trước tiên

```bash
execute DP-PRD
```

- **Skill gọi:** `prd-analysis`
- **Agent:** `business-analyst`
- **Input cần:** File input gốc + `elicitation-log.md` (nếu có)
- **Output:** `docs/requirements/PRD.md`
- **Review output:** `docs/tasks/basic-design/reviews/DP-PRD-output.md`
- **Reviewer:** PM / BA

```bash
approve DP-PRD
```

#### C.2 User Stories + Architecture — chạy song song (sau khi PRD approved)

```bash
execute DP-US        # song song với DP-ARCH
execute DP-ARCH
```

**DP-US:**

- **Skill gọi:** `user-stories`
- **Agent:** `business-analyst`
- **Input cần:** `PRD.md` + `elicitation-log.md` (nếu có)
- **Output:** `docs/requirements/UserStories.md`
- **Reviewer:** PM / BA

**DP-ARCH:**

- **Skill gọi:** `design-architect`
- **Agent:** `system-architect`
- **Input cần:** `PRD.md`
- **Output:** `docs/infra/system-architecture.md`
- **Reviewer:** TechLead

```bash
approve DP-US
approve DP-ARCH
```

#### C.3 DB Schema + Screen List + Business Flow — chạy song song (sau khi US approved)

```bash
execute DP-DB        # song song với DP-UIUX và DP-BF
execute DP-UIUX
execute DP-BF
```

**DP-DB:**

- **Skill gọi:** `design-db`
- **Agent:** `system-architect`
- **Input cần:** `UserStories.md` + `PRD.md`
- **Output:** `docs/database/schema.md`
- **Reviewer:** TechLead

**DP-UIUX:**

- **Skill gọi:** `screen-list`
- **Agent:** `business-analyst`
- **Input cần:** `UserStories.md` + `PRD.md`
- **Output:** `docs/spec/screen/`
- **Reviewer:** BA

**DP-BF:**

- **Skill gọi:** `business-flow`
- **Agent:** `business-analyst`
- **Input cần:** `PRD.md` + `UserStories.md`
- **Output:** `docs/requirements/BusinessFlows.md`
- **Reviewer:** PM / BA

```bash
approve DP-DB
approve DP-UIUX
approve DP-BF
```

---

### Bước D — Sync Estimate & Khởi Tạo Backlog

```bash
sync-est design      # PM điền Est cho 6 artifacts rồi chạy lệnh này
backlog              # tạo product-backlog.md từ UserStories.md
```

**sync-est design:**

- **Skill gọi:** `sync-est`
- PM mở `basic-design-planning.md` điền `Est (h) — Traditional` → chạy lệnh sync vào tracking

**backlog:**

- **Skill gọi:** `backlog`
- **AI làm:** Đọc `UserStories.md` → tạo `docs/tasks/product-backlog.md` với status từng US
- **Output:** `docs/tasks/product-backlog.md`

---

### Kết quả Giai đoạn I

Sau khi hoàn thành, các file sau đã có sẵn để dùng trong Giai đoạn II:

| File | Dùng cho |
| ---- | -------- |
| `docs/requirements/PRD.md` | SPEC, API, Architecture |
| `docs/requirements/UserStories.md` | Sprint Planning, SPEC |
| `docs/requirements/BusinessFlows.md` | SPEC, IT TC design |
| `docs/infra/system-architecture.md` | BE implement |
| `docs/database/schema.md` | BE implement |
| `docs/spec/screen/` | FE implement, SPEC |
| `docs/tasks/product-backlog.md` | Sprint Planning |

---

## Giai đoạn II — Per Sprint & Per US

> Giai đoạn này lặp lại mỗi sprint. Mỗi US chạy qua đủ các bước bên dưới.

### Bước 1 — Sprint Planning

#### 1.1 Chạy sprint plan

```bash
sprint plan
```

- **Skill gọi:** `task-planning`
- **AI làm:** Đọc backlog → hỏi PM chọn US vào sprint → đánh giá complexity (S/M/L) → chọn chain A/B/C/D/E → gen breakdown + tracking
- **Output:**
  - `docs/tasks/sprint-{N}/sprint-{N}-planning.md`
  - `docs/tasks/sprint-{N}/sprint-{N}-tracking.md`
  - `docs/tasks/sprint-{N}/us-tasks/US-X.X.md` (1 file mỗi US)
  - `docs/tasks/product-backlog.md` (cập nhật status → `🔄 in-sprint`)

#### 1.2 PM điền Est thủ công

> Human step — AI không làm bước này.

PM mở `sprint-{N}-planning.md`, điền cột `Est (h) — Traditional` theo kinh nghiệm thực tế.

#### 1.3 Sync Est sang tracking

```bash
sync-est 1        # số là sprint number
```

- **Skill gọi:** `sync-est`
- **AI làm:** Đọc Est PM vừa điền → sync vào `sprint-{N}-tracking.md` → tính Saving %

---

### Bước 2 — Xem Tasks Sẵn Sàng

```bash
tasks ready
tasks ready Alice    # lọc theo tên
```

- **Skill gọi:** `tasks-ready`
- **AI làm:** Hiển thị tasks có status `🆕 new` (không bị `🚫 blocked`)

---

### Bước 3 — Design Detail: SPEC + API (song song)

> `execute` tự đọc tracking file và gọi đúng skill.

#### 3.1 US Spec

```bash
execute US-1.1-SPEC
```

- **Skill gọi:** `us-spec`
- **Agent:** `business-analyst`
- **Input cần:** `PRD.md` + `UserStories.md` + `screen/` + `system-architecture.md`
- **AI làm:** Gen US Spec chi tiết — flows, business rules, AC, error cases
- **Output:** `docs/spec/US-spec/US-1.1_spec.md`
- **Review output:** `docs/tasks/sprint-{N}/reviews/US-1.1-SPEC-output.md`
- **Reviewer:** BA / PM / TechLead

#### 3.2 API Spec (song song với SPEC)

```bash
execute US-1.1-API
```

- **Skill gọi:** `api-spec`
- **Agent:** `business-analyst`
- **Input cần:** `US-1.1_spec.md`
- **AI làm:** Gen API spec — endpoints, request/response schema, error codes, examples
- **Output:** `docs/api/api-1.1.md`
- **Review output:** `docs/tasks/sprint-{N}/reviews/US-1.1-API-output.md`
- **Reviewer:** TechLead

```bash
approve US-1.1-SPEC
approve US-1.1-API
# hoặc reject với feedback:
reject US-1.1-SPEC "thiếu flow khi PM chưa approve"
```

> **Gate:** SPEC + API phải `✔️ done` trước khi sang Bước 4.

---

### Bước 4 — Design IT Testcase (song song)

#### 4.1 IT Testcase cho API

```bash
execute US-1.1-IT-API
```

- **Skill gọi:** `design-it-api`
- **Agent:** `qa`
- **Input cần:** `US-1.1_spec.md` + `api-1.1.md`
- **AI làm:** Thiết kế integration test cases cho API layer
- **Output:** `test/testcase/IT/IT_API/IT-api-{name}.md`

#### 4.2 IT Testcase cho Frontend (song song với IT-API)

```bash
execute US-1.1-IT-FE
```

- **Skill gọi:** `design-it-fe`
- **Agent:** `qa`
- **Input cần:** `US-1.1_spec.md` + `api-1.1.md`
- **AI làm:** Thiết kế integration test cases cho FE components
- **Output:** `test/testcase/IT/IT_FE/IT-US-1.1.md`

```bash
approve US-1.1-IT-API
approve US-1.1-IT-FE
```

---

### Bước 5 — Sinh Test Code Tự Động (RED)

```bash
execute US-1.1-IT-impl
```

- **Skill gọi:** `implement-it` (pre-source mode)
- **Agent:** `backend-developer` / `frontend-developer`
- **Input cần:** TC markdown từ Bước 4
- **AI làm:** Sinh automated test code từ TC. Source chưa có → tests FAIL (RED) — đây là TDD đúng pattern.
- **Output BE:** `backend/tests/api/test_{entity}_api.py`
- **Output FE:** `frontend/src/.../Component.test.tsx`
- **Review output:** `docs/tasks/sprint-{N}/reviews/US-1.1-IT-impl-output.md`

```bash
approve US-1.1-IT-impl
```

> Tests RED ở bước này là bình thường. Bước 6 mới implement source để make GREEN.

---

### Bước 6 — Implement Source (BE + FE song song)

#### 6.1 Backend

```bash
execute US-1.1-BE
```

- **Skill gọi:** `api-layer`
- **Agent:** `backend-developer`
- **Input cần:** `api-1.1.md` + `schema.md` + IT test code từ Bước 5
- **AI làm:** Implement theo layer Entity → Repository → Service → Router → chạy pytest → make tests GREEN
- **Output:** `backend/app/` (models, repos, services, routers)
- **Review output:** `docs/tasks/sprint-{N}/reviews/US-1.1-BE-output.md`
- **Reviewer:** TechLead

#### 6.2 Frontend (song song với BE)

```bash
execute US-1.1-FE
```

- **Skill gọi:** `frontend-feature`
- **Agent:** `frontend-developer`
- **Input cần:** `US-1.1_spec.md` + `screen/` + IT test code từ Bước 5
- **AI làm:** Implement Types → Schemas → Services → Hooks → Components → Pages → chạy vitest → make tests GREEN. Dùng MSW mock, không chờ BE.
- **Output:** `frontend/src/features/{feature}/`
- **Review output:** `docs/tasks/sprint-{N}/reviews/US-1.1-FE-output.md`
- **Reviewer:** TechLead

> **Simple US** — gộp BE + FE vào 1 task:
>
> ```bash
> execute US-1.1-CODE    # fullstack-implementer: api-layer → frontend-feature
> ```

#### 6.3 Tự động trong execute BE/FE

Skill tự chạy 3 lớp kiểm tra trước khi submit — không cần chạy tay:

| Lớp | Nội dung |
| --- | -------- |
| **Compliance Audit Phase 9** | BE: BR, repo placement, grep scan (9a–9j). FE: UI rules, Figma match, component reachability, grep scan (9a–9g) |
| **TDD GREEN Validation** | Chạy lại `implement-it` post-source: Source vs Spec Audit + run tests → phải toàn bộ PASS |
| **Quality Gap Fill** | `backend-quality` (repo unit tests) + `frontend-quality` (schema + hook tests) |

```bash
approve US-1.1-BE
approve US-1.1-FE
```

---

### Bước 7 — Design Test Cases Manual

#### 7.1 Integration Test Cases (UI)

```bash
execute US-1.1-TC
```

- **Skill gọi:** `design-it`
- **Agent:** `qa`
- **Input cần:** `US-1.1_spec.md`
- **AI làm:** Thiết kế test cases manual cho màn hình (happy path + edge cases + permission)
- **Output:** `test/testcase/sprint-{N}/IT/US-1.1_it.md`

#### 7.2 E2E Test Cases

```bash
execute US-1.1-E2E
```

- **Skill gọi:** `design-e2e`
- **Agent:** `qa`
- **AI làm:** Thiết kế test cases E2E (full user journey)
- **Output:** `test/testcase/sprint-{N}/E2E/US-1.1_e2e.md`

```bash
approve US-1.1-TC
approve US-1.1-E2E
```

---

### Bước 8 — Execute IT Manual (QC)

```bash
execute US-1.1-IT
```

- **Mode:** Manual — AI không thực hiện, chỉ hiển thị checklist
- **AI làm:** Đọc `US-1.1_it.md` → hiển thị danh sách TC, môi trường staging, hướng dẫn ghi kết quả
- **QC làm:** Chạy từng TC trên staging, ghi pass/fail

Khi phát hiện bug:

```bash
log-bug US-1.1 TC_IT_03 "button submit không active khi form hợp lệ" High
```

- **Skill gọi:** `log-bug`
- **AI làm:** Tạo bug entry trong `sprint-{N}-bugs.md` + tạo GitHub Issue tự động

Khi test xong:

```bash
approve US-1.1-IT    # pass, không bug
reject US-1.1-IT     # có bug → rework
```

---

### Bước 9 — Bug Fix Loop

#### Dev fix bug

```bash
execute BUG-1.1-001
```

- **Skill gọi:** `fix-bug`
- **AI làm:** Đọc GitHub Issue + trace-index → xác định root cause → trình bày fix plan → implement
- **Flow:** Branch `fix/bug-#{issue}` → PR `Closes #{issue}` → merge → Issue tự close

#### QC sync status

```bash
sync-bugs sprint-1
```

- **Skill gọi:** `sync-bugs`
- **AI làm:** Kiểm tra Issues đã closed → cập nhật bug status → `👀 review`

#### QC retest

```bash
approve BUG-1.1-001    # retest pass → done
reject  BUG-1.1-001    # retest fail → reopen
```

---

### Bước 10 — Execute E2E Manual (QC)

```bash
execute US-1.1-E2E
```

> Tương tự Bước 8 — chạy sau khi IT pass.

```bash
approve US-1.1-E2E
```

---

### Bước 11 — Traceability (tuỳ chọn)

```bash
traceability US-1.1
```

- **Skill gọi:** `traceability`
- **AI làm:** Tạo/cập nhật trace matrix: US → AC → API → code → tests → commits
- **Output:** `docs/trace-req/trace-index/US-1.1.md`

---

## Theo Dõi Tiến Độ

```bash
tracking sprint-1      # dashboard progress sprint hiện tại
review queue           # tasks đang chờ human review
tasks ready            # tasks sẵn sàng để execute
backlog                # tổng quan toàn bộ backlog
```

---

## Tóm Tắt Command Sequence

### Giai đoạn I — Xây nền (1 lần)

```text
[Thu thập yêu cầu]
  elicitation                        # nếu cần làm rõ

[Khởi tạo]
  design plan

[Gen artifacts — theo thứ tự dependency]
  execute DP-PRD                     → approve DP-PRD

  execute DP-US    (song song)       → approve DP-US
  execute DP-ARCH  (song song)       → approve DP-ARCH

  execute DP-DB    (song song)       → approve DP-DB
  execute DP-UIUX  (song song)       → approve DP-UIUX
  execute DP-BF    (song song)       → approve DP-BF

[Backlog]
  sync-est design
  backlog
```

### Giai đoạn II — Per Sprint & Per US (Medium)

```text
[Sprint Planning]
  sprint plan
  sync-est {N}

[Xem tasks]
  tasks ready

[Design Detail — song song]
  execute US-1.1-SPEC                → approve US-1.1-SPEC
  execute US-1.1-API                 → approve US-1.1-API

[Design IT TC — song song]
  execute US-1.1-IT-API              → approve US-1.1-IT-API
  execute US-1.1-IT-FE               → approve US-1.1-IT-FE

[Sinh test code RED]
  execute US-1.1-IT-impl             → approve US-1.1-IT-impl

[Implement source — song song]
  execute US-1.1-BE                  → approve US-1.1-BE
  execute US-1.1-FE                  → approve US-1.1-FE

[Design manual TC — song song với code]
  execute US-1.1-TC                  → approve US-1.1-TC
  execute US-1.1-E2E                 → approve US-1.1-E2E

[Testing manual IT]
  execute US-1.1-IT
    log-bug US-1.1 TC_IT_## "..." High    # nếu có bug
    execute BUG-1.1-001
    sync-bugs sprint-1
    approve/reject BUG-1.1-001
  approve US-1.1-IT

[Testing manual E2E]
  execute US-1.1-E2E
  approve US-1.1-E2E

[Hoàn thành]
  traceability US-1.1                # tuỳ chọn
```

---

## Skill → Agent → Command Mapping

### Giai đoạn I

| Command | Skill | Agent | Output |
| ------- | ----- | ----- | ------ |
| `elicitation` | `elicitation` | — | `docs/requirements/elicitation-log.md` |
| `design plan` | `design-plan` | `project-manager` | `basic-design-planning.md` |
| `execute DP-PRD` | `prd-analysis` | `business-analyst` | `docs/requirements/PRD.md` |
| `execute DP-US` | `user-stories` | `business-analyst` | `docs/requirements/UserStories.md` |
| `execute DP-ARCH` | `design-architect` | `system-architect` | `docs/infra/system-architecture.md` |
| `execute DP-DB` | `design-db` | `system-architect` | `docs/database/schema.md` |
| `execute DP-UIUX` | `screen-list` | `business-analyst` | `docs/spec/screen/` |
| `execute DP-BF` | `business-flow` | `business-analyst` | `docs/requirements/BusinessFlows.md` |
| `sync-est design` | `sync-est` | `project-manager` | `basic-design-tracking.md` |
| `backlog` | `backlog` | `project-manager` | `docs/tasks/product-backlog.md` |

### Giai đoạn II

| Command | Skill | Agent | Output |
| ------- | ----- | ----- | ------ |
| `sprint plan` | `task-planning` | `project-manager` | `sprint-{N}-planning.md` + `tracking.md` |
| `sync-est {N}` | `sync-est` | `project-manager` | `sprint-{N}-tracking.md` |
| `tasks ready` | `tasks-ready` | `project-manager` | hiển thị danh sách |
| `execute US-X.X-SPEC` | `us-spec` | `business-analyst` | `docs/spec/US-spec/US-X.X_spec.md` |
| `execute US-X.X-API` | `api-spec` | `business-analyst` | `docs/api/api-X.X.md` |
| `execute US-X.X-IT-API` | `design-it-api` | `qa` | `test/testcase/IT/IT_API/IT-api-*.md` |
| `execute US-X.X-IT-FE` | `design-it-fe` | `qa` | `test/testcase/IT/IT_FE/IT-US-X.X.md` |
| `execute US-X.X-IT-impl` | `implement-it` | `backend/frontend-developer` | test code (RED) |
| `execute US-X.X-BE` | `api-layer` | `backend-developer` | `backend/app/` |
| `execute US-X.X-FE` | `frontend-feature` | `frontend-developer` | `frontend/src/features/` |
| `execute US-X.X-CODE` | `api-layer` + `frontend-feature` | `fullstack-implementer` | BE + FE (Simple US) |
| `execute US-X.X-TC` | `design-it` | `qa` | `test/testcase/sprint-{N}/IT/` |
| `execute US-X.X-E2E` | `design-e2e` | `qa` | `test/testcase/sprint-{N}/E2E/` |
| `execute BUG-X.X-NNN` | `fix-bug` | `backend/frontend-developer` | fix code + PR |
| `log-bug` | `log-bug` | `project-manager` | bug entry + GitHub Issue |
| `sync-bugs sprint-{N}` | `sync-bugs` | `project-manager` | `sprint-{N}-bugs.md` |
| `traceability US-X.X` | `traceability` | — | `docs/trace-req/trace-index/` |
| `approve / reject` | — | — | cập nhật tracking |

---

## Phụ lục — Các Nhánh Bổ Sung

> Mạch chính bên trên là happy path phát triển 1 US. Phần này bổ sung các nhánh cần thiết để workflow thật sự đầy đủ: bootstrap codebase, các artifact nền còn thiếu, helper planning, test automation, và Change Request.

### Phụ lục A — Giai đoạn 0: Bootstrap Codebase (1 lần, trước Giai đoạn I)

> Mạch chính bắt đầu từ requirement nhưng không nói ai tạo ra `backend/app/` và `frontend/src/`. Đây là tiền đề để các task `US-*-BE/FE` có nơi ghi code.

```bash
setup                # invoke skill trực tiếp (không có command riêng)
```

- **Skill gọi:** `setup`
- **Agent:** `devops-engineer`
- **AI làm:** Scaffold FastAPI (uv + pyproject) + React/Vite + Docker + base models, config, logging, exception handling, test setup
- **Output:** Khung `backend/` + `frontend/` + `docker-compose.yml`

> ⚠️ **Lỗ hổng đã biết — dự án dùng stack lệch khỏi mặc định (React Native/Expo, client-only MVP)**: Skill `setup` ở trên giả định FastAPI + React/Vite (web) — **không dùng được** cho NutriAITracker (xem `docs/infra/system-architecture.md` §10.1, `docs/requirements/PRD.md` §10). Chưa có skill/command chính thức nào thay thế cho việc bootstrap project React Native/Expo. Cho tới khi có skill riêng, Bootstrap Codebase cho dự án dạng RN/Expo cần thực hiện **thủ công** theo tech stack đã chốt ở `system-architecture.md` §4 (Expo Router, `expo-sqlite`, `expo-file-system`, `expo-image-picker`, `expo-image-manipulator`, `expo-av`), và nên làm **trước Giai đoạn I** giống flow chuẩn — không đợi tới giữa Giai đoạn II như đã xảy ra ở Sprint 1 (xem task `FOUND-RN-SETUP` trong `docs/tasks/sprint-1/sprint-1-planning.md`, thêm muộn vì lúc Giai đoạn I chỉ cần docs, chưa cần code).

```bash
aws-infra            # tùy chọn — nếu cần hạ tầng cloud
```

- **Skill gọi:** `aws-infra`
- **Agent:** `infra-engineer`
- **Output:** Terraform modules (VPC, ECS, RDS, ElastiCache, ALB, S3, CloudFront, CI/CD)

### Phụ lục B — Bổ sung Giai đoạn I: Artifact & Helper còn thiếu

#### B.1 Data Flow — artifact nền thứ 7

```bash
data-flow            # invoke skill trực tiếp
```

- **Skill gọi:** `data-flow`
- **Agent:** `system-architect`
- **Input cần:** `schema.md` (chính) + `PRD.md` + `BusinessFlows.md`
- **AI làm:** Xác định thứ tự khởi tạo data theo FK dependency layers
- **Output:** `docs/requirements/DataFlows.md`
- **Dùng cho:** Setup hệ thống, import data, test data seeding

#### B.2 Priority & Development Order (trước Sprint Planning)

```bash
moscow-priority      # gán Must / Should / Could / Won't cho từng US
us-dependencies      # sinh dependency tree — thứ tự phát triển US
```

- **`moscow-priority`:** skill `moscow-priority` → cập nhật priority trong `UserStories.md`
- **`us-dependencies`:** skill `us-dependencies` → thêm section "Development Order" (dependency tree, nhánh cùng cấp chạy song song) vào `UserStories.md`

### Phụ lục C — Bổ sung Giai đoạn II: Spec Quality & Test Automation

#### C.1 Self-review Spec (sau SPEC + API)

```bash
self-review-spec US-1.1
```

- **Skill gọi:** `self-review-spec`
- **AI làm:** Đối chiếu US spec ↔ tất cả API spec liên quan → phát hiện bất đồng bộ
- **Chạy khi:** Hoàn thành task API, trước khi approve

#### C.2 Lối tắt Design Detail (SPEC + API trong 1 lần)

```bash
design-detail US-1.1
```

- **AI làm:** Đọc toàn bộ tài liệu tham chiếu → hỏi phần thiếu → gen US Spec + API Spec cùng lúc
- **Dùng khi:** Muốn gộp Bước 3.1 + 3.2 thay vì chạy 2 task riêng

#### C.3 E2E Test Automation (bổ sung cho E2E manual ở Bước 10)

```bash
implement-e2e TC_E2E_01          # sinh Playwright test code (POM)
run-e2e-us US-1.1                # chạy E2E của 1 US: screenshot + log
run-tc TC_E2E_US1.1_01          # chạy 1 TC E2E đơn lẻ
```

- **`implement-e2e`:** skill `e2e-templates`, agent `e2e-implementer` → `test/automation/tests/regression/`
- **`run-e2e-us` / `run-tc`:** skill `playwright-cli` → thực thi test thật trên browser

#### C.4 Bug retest theo tier

```bash
retest #426
```

- **Skill gọi:** `test-strategy` + `playwright-cli`
- **AI làm:** Tự phân tích chiến lược test (tier 1/2/3) rồi thực thi — thay cho retest thủ công

### Phụ lục D — Nhánh Change Request (thay đổi US đã done)

> Khi US đã `done` mà cần sửa spec/code, KHÔNG mở lại US flow. Dùng CR flow (delta-first: chỉ xử lý phần thay đổi).

```bash
log-cr "mô tả thay đổi" "triggered-by" "US-1.1, US-2.3"   # tạo CR-NNN.md
cr-assign CR-024 sprint-3                                   # gán CR vào sprint
execute CR-024                                              # xem dashboard trạng thái CR
```

Sau đó chạy các task theo gate (SPEC trước):

```bash
execute CR-024-SPEC   → approve CR-024-SPEC     # skill cr-spec (BA)
execute CR-024-BE     → approve CR-024-BE       # ┐ skill implement-cr
execute CR-024-FE     → approve CR-024-FE       # ┘ (song song, sau SPEC done)
execute CR-024-TC     → approve CR-024-TC       # qa — update IT hiện có, không tạo mới
```

| Command | Skill | Agent | Output |
| ------- | ----- | ----- | ------ |
| `log-cr` | — (template) | `business-analyst` | `docs/tasks/changes/CR-tasks/CR-NNN.md` |
| `cr-assign` | — | `project-manager` | Gán CR vào sprint tracking |
| `execute CR-NNN` | — (status view) | — | Dashboard trạng thái task của CR |
| `execute CR-NNN-SPEC` | `cr-spec` | `business-analyst` | `CR-spec/CR-NNN-SPEC.md` + inline US-spec |
| `execute CR-NNN-BE` | `implement-cr` | `backend-developer` | BE delta theo checklist |
| `execute CR-NNN-FE` | `implement-cr` | `frontend-developer` | FE delta theo checklist |
| `execute CR-NNN-TC` | — (update IT) | `qa` | Update file IT hiện có |

### Phụ lục E — Tiện ích môi trường test

```bash
gen-token <userId> [role]    # tạo JWT token → test/automation/.env
set-role <userId> <role>     # đổi role user trong DB (qua Docker)
```
