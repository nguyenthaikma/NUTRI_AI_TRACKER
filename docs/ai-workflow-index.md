# AI Workflow — Master Index

> Bản đồ toàn cảnh mọi Command, Skill, Agent của workflow AI trong dự án.
> Dùng để tra cứu nhanh: cần làm gì -> gõ command nào -> skill/agent nào chạy -> ra output gì.
>
> Bổ sung cho [quy-trinh-phat-trien-us.md](./quy-trinh-phat-trien-us.md) (mô tả mạch chính theo thứ tự).
> File này liệt kê **đầy đủ** theo nhóm chức năng, kể cả các nhánh phụ (CR, setup, automation).

---

## 1. Kiến trúc 3 lớp

| Lớp         | Vai trò                                   | Vị trí                      |
| ----------- | ----------------------------------------- | --------------------------- |
| **Command** | Điểm vào người dùng gõ, routing           | `.claude/commands/*.md`     |
| **Agent**   | Persona (BA/Dev/QA/PM...) + tools/context | `.claude/agents/*.md`       |
| **Skill**   | Quy trình chi tiết, deterministic         | `.claude/skills/*/SKILL.md` |

Liên kết: `Command` -> dispatch `Agent` -> Agent gọi `Skill` -> Skill sinh output + review file.
Trung tâm điều phối là [execute.md](../.claude/commands/execute.md) — nó phân loại task ID và gọi đúng agent + skill.

---

## 2. Agents (11)

| Agent                   | Vai trò                                     |
| ----------------------- | ------------------------------------------- |
| `business-analyst`      | PRD, User Stories, Spec, Screen List, BF    |
| `system-architect`      | Architecture (SAD), DB Schema               |
| `backend-developer`     | API layer (FastAPI + SQLAlchemy async)      |
| `frontend-developer`    | Feature module (React 19 + Vite)            |
| `fullstack-implementer` | BE + FE gộp (Simple US / CODE task)         |
| `qa`                    | Thiết kế IT / E2E test case                 |
| `e2e-implementer`       | Automation Playwright (POM)                 |
| `project-manager`       | Planning, tracking, backlog, bug/CR logging |
| `devops-engineer`       | Docker, dependencies, CI/CD, code quality   |
| `infra-engineer`        | AWS infra (Terraform)                       |

---

## 3. Vòng đời đầy đủ theo giai đoạn

### 3.0 Giai đoạn 0 — Bootstrap codebase (1 lần, thường bị bỏ sót)

| Command / Skill       | Skill       | Agent             | Output                                  |
| --------------------- | ----------- | ----------------- | --------------------------------------- |
| _(skill)_ `setup`     | `setup`     | `devops-engineer` | Khung `backend/` + `frontend/` + Docker |
| _(skill)_ `aws-infra` | `aws-infra` | `infra-engineer`  | Terraform: VPC, ECS, RDS, ALB, CI/CD    |

> `setup` scaffold FastAPI + React/Vite + Docker + base models/config/logging/tests.
> Đây là tiền đề để các task `US-*-BE/FE` có nơi ghi code. Không có command riêng — invoke skill trực tiếp.

### 3.1 Giai đoạn I — Tài liệu nền (1 lần / dự án)

| Command                 | Skill              | Agent              | Output                                 |
| ----------------------- | ------------------ | ------------------ | -------------------------------------- |
| `elicitation` _(skill)_ | `elicitation`      | —                  | `docs/requirements/elicitation-log.md` |
| `design plan`           | `design-plan`      | `project-manager`  | `basic-design-planning.md` + tracking  |
| `execute DP-PRD`        | `prd-analysis`     | `business-analyst` | `docs/requirements/PRD.md`             |
| `execute DP-US`         | `user-stories`     | `business-analyst` | `docs/requirements/UserStories.md`     |
| `execute DP-ARCH`       | `design-architect` | `system-architect` | `docs/infra/system-architecture.md`    |
| `execute DP-DB`         | `design-db`        | `system-architect` | `docs/database/schema.md`              |
| `execute DP-UIUX`       | `screen-list`      | `business-analyst` | `docs/spec/screen/`                    |
| `execute DP-BF`         | `business-flow`    | `business-analyst` | `docs/requirements/BusinessFlows.md`   |
| _(skill)_ `data-flow`   | `data-flow`        | `system-architect` | `docs/requirements/DataFlows.md`       |
| `sync-est design`       | `sync-est`         | `project-manager`  | `basic-design-tracking.md`             |
| `backlog`               | `backlog`          | `project-manager`  | `docs/tasks/product-backlog.md`        |

> `data-flow` (thứ tự khởi tạo data theo FK) là artifact nền thứ 7, không nằm trong 6 DP-* mặc định.
> Các command standalone `design-architect` / `design-db` / `screen-list` / `user-stories` là lối tắt gọi thẳng skill ngoài mạch `execute DP-*`.

### 3.2 Planning helpers (trước / trong Sprint Planning)

| Command / Skill             | Skill             | Output / Tác dụng                                        |
| --------------------------- | ----------------- | -------------------------------------------------------- |
| _(skill)_ `moscow-priority` | `moscow-priority` | Gán Must/Should/Could/Won't cho từng US                  |
| `us-dependencies`           | `us-dependencies` | Section "Development Order" (dependency tree) vào US     |
| `sprint plan`               | `task-planning`   | Breakdown US -> tasks; `sprint-{N}-planning/tracking.md` |
| `sync-est {N}`              | `sync-est`        | Sync Est thủ công -> tracking, tính Saving %             |
| `tasks ready [name]`        | `tasks-ready`     | Liệt kê task `new` sẵn sàng (lọc theo reviewer)          |

### 3.3 Design Detail — Spec per US

| Command                     | Skill                | Agent              | Output                               |
| --------------------------- | -------------------- | ------------------ | ------------------------------------ |
| `execute US-X.X-SPEC`       | `us-spec`            | `business-analyst` | `docs/spec/US-spec/US-X.X_spec.md`   |
| `execute US-X.X-API`        | `api-spec`           | `business-analyst` | `docs/api/api-X.X.md`                |
| `design-detail US-X.X`      | `us-spec`+`api-spec` | `business-analyst` | SPEC + API trong 1 lần (lối tắt)     |
| `self-review-spec US-X.X`   | `self-review-spec`   | `business-analyst` | Báo cáo đồng bộ SPEC vs API          |
| _(auto/skill)_ `figma-spec` | `figma-spec`         | `business-analyst` | Enrich screen-list với dữ liệu Figma |

### 3.4 Test Design (QA)

| Command                   | Skill           | Agent | Output                                |
| ------------------------- | --------------- | ----- | ------------------------------------- |
| `execute US-X.X-IT-API`   | `design-it-api` | `qa`  | `test/testcase/IT/IT_API/IT-*.md`     |
| `execute US-X.X-IT-FE`    | `design-it-fe`  | `qa`  | `test/testcase/IT/IT_FE/IT-US-X.X.md` |
| `execute US-X.X-TC`       | `design-it`     | `qa`  | `test/testcase/sprint-{N}/IT/`        |
| `execute US-X.X-E2E`      | `design-e2e`    | `qa`  | `test/testcase/sprint-{N}/E2E/`       |
| _(skill)_ `design-e2e-us` | `design-e2e-us` | `qa`  | E2E test case trong phạm vi 1 US      |
| `add-e2e-tc US-X.X "..."` | —               | `qa`  | Append TC mới vào file E2E hiện có    |

### 3.5 Implementation (Dev)

| Command                                   | Skill                          | Agent                        | Output                            |
| ----------------------------------------- | ------------------------------ | ---------------------------- | --------------------------------- |
| `execute US-X.X-IT-impl`                  | `implement-it`                 | `backend/frontend-developer` | Test code RED (chưa có source)    |
| `execute US-X.X-BE`                       | `api-layer`                    | `backend-developer`          | `backend/app/` -> tests GREEN     |
| `execute US-X.X-FE`                       | `frontend-feature`             | `frontend-developer`         | `frontend/src/features/` -> GREEN |
| `execute US-X.X-CODE`                     | `api-layer`+`frontend-feature` | `fullstack-implementer`      | BE + FE (Simple US)               |
| _(auto/skill)_ `implement-it` post-source | `implement-it`                 | dev                          | Re-validate GREEN (TDD loop)      |
| _(auto/skill)_ `backend-quality`          | `backend-quality`              | `backend-developer`          | Repo-layer unit tests (gap fill)  |
| _(auto/skill)_ `frontend-quality`         | `frontend-quality`             | `frontend-developer`         | Schema + hook tests (gap fill)    |
| _(skill)_ `database`                      | `database`                     | `backend-developer`          | Alembic migration                 |
| _(skill)_ `figma-to-code`                 | `figma-to-code`                | `frontend-developer`         | React component từ Figma URL      |

### 3.6 Test Automation & Execution (nhánh còn thiếu trong mạch chính)

| Command                   | Skill                            | Agent             | Output / Tác dụng                     |
| ------------------------- | -------------------------------- | ----------------- | ------------------------------------- |
| `implement-e2e TC_E2E_NN` | `e2e-templates`                  | `e2e-implementer` | Playwright test code (POM)            |
| `run-e2e-us US-X.X`       | `playwright-cli`                 | —                 | Chạy E2E của 1 US, screenshot + log   |
| `run-tc TC_E2E_USX.X_NN`  | `playwright-cli`                 | —                 | Chạy 1 TC E2E đơn lẻ                  |
| `retest #NNN`             | `test-strategy`+`playwright-cli` | —                 | Test 1 bug theo tier phù hợp          |
| _(skill)_ `test-strategy` | `test-strategy`                  | `qa`              | Chọn tier test (1/2/3) trước khi chạy |
| `execute US-X.X-IT`       | — (manual)                       | —                 | Checklist QC test tay trên staging    |

### 3.7 Bug management

| Command                | Skill       | Agent                        | Output                        |
| ---------------------- | ----------- | ---------------------------- | ----------------------------- |
| `log-bug ...`          | `log-bug`   | `project-manager`            | Bug entry + GitHub Issue      |
| `execute BUG-X.X-NNN`  | `fix-bug`   | `backend/frontend-developer` | Fix code + PR `Closes #issue` |
| `execute #NNN`         | `fix-bug`   | dev                          | Fix từ GitHub Issue trực tiếp |
| `sync-bugs sprint-{N}` | `sync-bugs` | `project-manager`            | Cập nhật bug status từ Issues |

### 3.8 Change Request flow (hoàn toàn thiếu trong mạch chính)

| Command                       | Skill           | Agent                | Output                                    |
| ----------------------------- | --------------- | -------------------- | ----------------------------------------- |
| `log-cr "..." "..." "US-..."` | — (template)    | `business-analyst`   | `docs/tasks/changes/CR-tasks/CR-NNN.md`   |
| `cr-assign CR-NNN sprint-N`   | —               | `project-manager`    | Gán CR vào sprint để tracking             |
| `execute CR-NNN`              | — (status view) | —                    | Dashboard trạng thái các task của CR      |
| `execute CR-NNN-SPEC`         | `cr-spec`       | `business-analyst`   | `CR-spec/CR-NNN-SPEC.md` + inline US-spec |
| `execute CR-NNN-BE`           | `implement-cr`  | `backend-developer`  | BE delta theo checklist                   |
| `execute CR-NNN-FE`           | `implement-cr`  | `frontend-developer` | FE delta theo checklist                   |
| `execute CR-NNN-TC`           | — (update IT)   | `qa`                 | Update file IT hiện có (không tạo mới)    |

> CR flow xử lý **thay đổi US đã done** theo delta-first: chỉ mô tả phần chênh lệch, không viết lại spec cũ.
> Gate: `CR-NNN-SPEC` phải done trước BE/FE/TC.

### 3.9 Traceability & Workflow control

| Command                  | Skill           | Tác dụng                                                |
| ------------------------ | --------------- | ------------------------------------------------------- |
| `traceability US-X.X`    | `traceability`  | Trace matrix: US -> AC -> API -> code -> test -> commit |
| `approve [task-id]`      | —               | Chuyển task `review` -> `done`                          |
| `reject [task-id] "..."` | —               | Trả task về rework kèm feedback                         |
| `tracking sprint-N`      | `task-tracking` | Dashboard tiến độ + Daily Log                           |
| `review queue`           | —               | Task đang chờ human review                              |
| `refresh-summary`        | —               | Sync số liệu AI Productivity về backlog                 |

### 3.10 Tiện ích (dev/test environment)

| Command                     | Tác dụng                                        |
| --------------------------- | ----------------------------------------------- |
| `gen-token <userId> [role]` | Tạo JWT token -> ghi vào `test/automation/.env` |
| `set-role` _(skill)_        | Đổi role user trong DB (qua Docker) để test     |

---

## 4. Mạch chuẩn đầy đủ (end-to-end)

```text
[Giai đoạn 0 — Bootstrap]
  setup                              # scaffold backend + frontend + Docker
  aws-infra                          # (tùy chọn) infra AWS

[Giai đoạn I — Tài liệu nền]
  elicitation -> design plan
  DP-PRD -> (DP-US ∥ DP-ARCH) -> (DP-DB ∥ DP-UIUX ∥ DP-BF)
  data-flow                          # artifact nền thứ 7
  moscow-priority -> us-dependencies  # ưu tiên + thứ tự phát triển
  sync-est design -> backlog

[Giai đoạn II — Per Sprint / Per US]
  sprint plan -> sync-est {N} -> tasks ready
  (SPEC ∥ API) -> self-review-spec
  (IT-API ∥ IT-FE) -> IT-impl (RED)
  (BE ∥ FE) hoặc CODE  -> tests GREEN
  (TC ∥ E2E) design
  IT manual (QC) -> [log-bug -> fix-bug -> sync-bugs -> retest]
  E2E manual / run-e2e-us
  implement-e2e                      # (tùy chọn) automation regression
  traceability

[Bảo trì sau khi done — Change Request]
  log-cr -> cr-assign -> CR-SPEC -> (CR-BE ∥ CR-FE ∥ CR-TC)
```

---

## 5. Nguyên tắc thiết kế cốt lõi

- **Human-in-the-loop**: AI không tự approve; mọi output qua `approve`/`reject`.
- **State machine bằng Markdown**: status `🆕 new -> 🔄 in_progress -> 👀 review -> ✅ done`.
- **Gate & dependency**: `execute` chặn nếu prerequisite chưa done (blocker check).
- **TDD RED -> GREEN**: sinh test trước -> code sau -> re-validate.
- **Compliance Gate**: BE/FE bắt buộc qua Phase 9 (grep scan) + paste evidence.
- **Delta-first cho CR**: chỉ xử lý phần thay đổi, tránh under/over-implementation.

---

## 6. Tham chiếu

| Nội dung                      | File                                                          |
| ----------------------------- | ------------------------------------------------------------- |
| Mạch chính per-US (chi tiết)  | [quy-trinh-phat-trien-us.md](./quy-trinh-phat-trien-us.md)    |
| Logic routing task ID         | [.claude/commands/execute.md](../.claude/commands/execute.md) |
| Định nghĩa agents             | [.claude/agents/](../.claude/agents/)                         |
| Định nghĩa skills             | [.claude/skills/](../.claude/skills/)                         |
| Rules (security, conventions) | [.claude/rules/](../.claude/rules/)                           |
