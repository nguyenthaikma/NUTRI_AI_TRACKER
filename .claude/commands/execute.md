---
name: execute
description: 'Thực hiện 1 task cụ thể trong sprint. Use when user says "execute task", "thực hiện task", "làm task".'
argument-hint: "[task-id]"

# Agent
agentFile: ".claude/agents/project-manager.md"
---

# Execute

Thực hiện task hoặc bug `$ARGUMENTS` trong sprint hiện tại.

**Nếu không có task-id**: Báo lỗi "Cần chỉ định task-id. Ví dụ: `execute US-1.1-BE` hoặc `execute BUG-1.1-001`". Không hiển thị danh sách tasks ready (đó là việc của command `tasks ready`).

## Quy trình

### 1. Đọc context

- **Nhận diện loại ID trước:**
  - ID bắt đầu bằng `BUG-` → **Bug** → thực hiện theo **Bug Flow** bên dưới
  - ID bắt đầu bằng `#` (VD: `#426`) → **GitHub Issue** → thực hiện theo **Bug Flow** bên dưới
  - ID bắt đầu bằng `DP-` → **Basic Design task** → đọc `docs/tasks/basic-design/basic-design-tracking.md`
  - ID bắt đầu bằng `CR-` và **không có suffix task type** (VD: `CR-024`) → **CR Status View** → thực hiện theo **CR Status View** bên dưới, DỪNG
  - ID bắt đầu bằng `CR-` và **có suffix task type** (VD: `CR-023-BE`) → **CR task** → extract CR-ID → đọc `docs/tasks/changes/CR-tasks/CR-NNN.md` → thực hiện theo **CR Flow** bên dưới
  - Còn lại → **Sprint task** (SPEC/API/TC/IT-API/IT-FE/IT-impl/BE/FE/CODE/E2E) → xác định US-ID từ task-id (VD: `US-9.1-BE` → `US-9.1`) → đọc `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`
- Verify status = `new` hoặc `in_progress` (không execute task/bug đang blocked hoặc đã done)
- **Xác định task mode** từ cột `Mode` trong tracking file (Sprint task / Basic Design):
  - `AI` (default) → AI thực hiện, gen output, submit review
  - `Manual` → Human thực hiện, AI chỉ hỗ trợ checklist

#### CR Status View (chỉ áp dụng khi `CR-NNN` không có suffix)

1. Đọc `docs/tasks/changes/CR-tasks/CR-{NNN}.md`
2. Hiển thị status dashboard:

```text
CR-{NNN} — {tên CR ngắn}
Affected US: {danh sách}

Tasks:
  {icon} SPEC    {status text}    {→ gợi ý nếu actionable}
  {icon} API     {status text}    {→ gợi ý nếu actionable}
  {icon} BE      {status text}    {→ gợi ý nếu actionable}
  {icon} FE      {status text}    {→ gợi ý nếu actionable}
  {icon} TC      {status text}    {→ gợi ý nếu actionable}
```

Icon mapping: `🆕 new` / `🔄 in_progress` / `👀 review` / `✅ done` / `🚫 blocked` / `➖ N/A`

Gợi ý actionable (chỉ hiện khi task = `🆕 new` và prerequisites đã đủ):

- SPEC `🆕 new` → `→ /execute CR-{NNN}-SPEC`
- API/BE/FE/TC `🆕 new` + SPEC `✅ done` → `→ /execute CR-{NNN}-{TYPE}`
- API/BE/FE/TC `🆕 new` + SPEC chưa done → `← chờ SPEC approved`

1. **Dừng tại đây** — không execute bất kỳ task nào

---

#### CR Flow (chỉ áp dụng khi ID bắt đầu bằng `CR-` có suffix task type)

1. Đọc `docs/tasks/changes/CR-tasks/CR-NNN.md`, tìm task row trong **Section 2 — Task Breakdown**
2. Verify status = `🆕 new` hoặc `in_progress` (không execute nếu `blocked`, `N/A`, hoặc `✔️ done`)
3. Chuyển status → `in_progress`, ghi `Started = [ngày hôm nay]`
4. **Blocker check:** `CR-NNN-BE / FE / TC` cần `CR-NNN-SPEC` status = `✔️ done` — nếu chưa → báo blocked, STOP
5. **Execute theo task type (CR Tasks, AI mode):**
   - **SPEC**: Agent `business-analyst` → skill `cr-spec`. Input: Section 1 CR file. Output: `docs/tasks/changes/CR-spec/CR-{NNN}-SPEC.md` + inline update US-spec.
   - **BE**: Agent `backend-developer` → skill `implement-cr`. Input: `CR-{NNN}-SPEC.md` + trace index.
   - **FE**: Agent `frontend-developer` → skill `implement-cr`. Input: `CR-{NNN}-SPEC.md` + trace index.
   - **TC**: Agent `qa` — **không tạo file TC mới**. Thay vào đó, update các file IT hiện có của các US bị ảnh hưởng:
     - **Kiểm tra file IT tồn tại qua trace index**: Với mỗi US trong `affected_us`, đọc `docs/trace-req/trace-index/trace-{us_id}.md` → kiểm tra mục `### API Integration Tests (API-IT)` và `### UI Integration Tests (UI-IT)` có dòng `TC file:` không. Nếu có → lấy đường dẫn file từ link đó. Nếu không có dòng `TC file:` → file IT chưa tồn tại → báo thiếu, không tạo mới, STOP.
     - **IT-API**: đọc `CR-{NNN}-SPEC.md` → xác định affected APIs → mở file IT-API lấy từ trace index → thêm/sửa TCs bị ảnh hưởng, ghi chú `_(Updated by CR-{NNN})_` vào mỗi TC thay đổi
     - **IT-FE**: đọc `CR-{NNN}-SPEC.md` → xác định affected US → mở file IT-FE lấy từ trace index → thêm/sửa TCs bị ảnh hưởng, ghi chú `_(Updated by CR-{NNN})_` vào mỗi TC thay đổi
6. **Submit review:** Output file tại `docs/tasks/changes/reviews/CR-NNN-{TYPE}-output.md` (BE/FE kèm checklist tại `docs/tasks/changes/CR-impl/`). Tạo AI Confidence Report. Update Section 2 CR file: status → `review`, AI Confidence %, Completed date. **Không** update sprint tracking.
7. **Dừng tại đây** — không thực hiện các bước còn lại của sprint task flow

---

#### Bug Flow (áp dụng khi ID bắt đầu bằng `BUG-` hoặc `#`)

**Bước 1 — Resolve bug context** (xác định nguồn dữ liệu):

_Nếu input là `BUG-X.X-NNN`:_

- Tìm bug row trong `docs/tasks/sprint-*/sprint-*-bugs.md`
- **Tìm thấy** → dùng local data, extract `issue_number` từ cột `Issue` nếu có → **source = local**
- **Không tìm thấy** → fallback GitHub — chạy lệnh:

  `gh issue list --search "[{BUG-ID}]" --json number,title,body,labels,state --limit 5`
  - Tìm thấy issue khớp title → **source = github-only**
  - Không tìm thấy trên GitHub → báo lỗi + gợi ý BUG-IDs gần nhất từ local file, STOP

_Nếu input là `#NNN`:_

- Chạy ngay: `gh issue view {NNN} --json number,title,body,labels,comments,state`
- Tìm BUG-ID trong local file bằng cách grep URL issue trong sprint bug files
- **Có local entry** → **source = local+github**
- **Không có local entry** → **source = github-only**
- Nếu issue không tồn tại hoặc closed (state = `CLOSED` và không phải `⏳ pending` retest) → cảnh báo và hỏi xác nhận trước khi tiếp tục

**Bước 2 — Cập nhật trạng thái** (chỉ khi source = `local` hoặc `local+github`):

- Verify status = `🆕 new` hoặc `🔄 reopen` (không execute nếu `in_progress`, `👀 review`, hoặc `✔️ done`)
- Cập nhật bug status → `in_progress`, ghi `Started = [ngày hôm nay]`

**Bước 3 — Delegate sang skill `fix-bug`**, truyền kèm:

- `source`: `local` / `github-only` / `local+github`
- `bug_data`: toàn bộ data đã collect ở Bước 1
- _(skill: `.claude/skills/fix-bug/SKILL.md`)_

**Bước 4 — Dừng tại đây** — không thực hiện các bước còn lại của sprint task flow

### 1.5 Check reviewer

- Nếu task có reviewer khác user hiện tại → cảnh báo: "Task này do [reviewer] phụ trách"
- Reviewer = người sẽ review kết quả AI trả về

### 2. Chuyển status

- **Basic Design task (AI mode)**: không có bước `in_progress` — chuyển thẳng sang `review` sau khi execute xong (Step 4). **Ghi `Started = [ngày hôm nay]`** vào cột Started của `docs/tasks/basic-design/basic-design-tracking.md` ngay tại bước này (trước khi execute).
- **Sprint task (AI mode)**: `new` → `in_progress` ngay lập tức, update `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`. **Ghi `Started = [ngày hôm nay]`** vào cột Started. KHÔNG ghi vào sprint-{N}-tracking.md trong bước này.
- **Manual task**: `new` → `in_progress` ngay lập tức, update `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`. **Ghi `Started = [ngày hôm nay]`** → dừng tại đây, chờ human

### 2.5. Pre-execute Blocker Check

Verify prerequisites exist per `WORKFLOW.md` §4.0:

- **BE task**: API spec (`docs/api/api-{feature}.md`) ✅ + DB schema updated ✅ + **IT test code** (`backend/tests/api/test_{entity}_api.py`) ✅
- **FE task**: API spec ✅ + US spec (`docs/spec/US-spec/US-*_spec.md`) ✅ + **IT test code** (`frontend/src/features/{feature}/components/*.test.tsx`) ✅
- **IT-API task**: SPEC done ✅ + API spec done ✅ (không cần BE done)
- **IT-FE task**: SPEC done ✅ + API spec done ✅ (không cần FE done)
- **IT-impl task**: TC markdown file tồn tại (`test/testcase/IT/IT_API/IT-*.md` hoặc `test/testcase/IT/IT_FE/IT-US-*.md`) ✅

> **TDD workflow note**: IT test code phải được generate bởi `implement-it` TRƯỚC khi BE/FE task chạy. Thứ tự đúng: IT-API/IT-FE (design) → implement-it (generate RED tests) → BE/FE (implement source → GREEN). Nếu IT test code chưa có → report blocker "Cần chạy implement-it trước".

If any prerequisite missing → status stays `new`, report blocker, STOP.

### 3. Execute theo task type và mode

BẮT BUỘC: Xác định mode trước, sau đó đọc file hướng dẫn tương ứng.

#### Manual Task (Mode = Manual) — KHÔNG GEN OUTPUT

AI không thực hiện task. Thay vào đó:

1. Update tracking: status → `in_progress`, ghi ngày bắt đầu
2. Đọc testcase design liên quan nếu có:
   - IT: `test/testcase/sprint-{N}/IT/US-{id}_it.md`
   - E2E: `test/testcase/sprint-{N}/E2E/US-{id}_e2e.md`
3. Hiển thị execution checklist cho human:

```text
⚒ Manual Task: [task-id] — [task-title]

📋 Test Cases cần thực hiện:
  (Liệt kê từ TC design doc — TC-ID, mô tả, expected result)

🌐 Environment: staging (KHÔNG phải local dev)

📝 Kết quả test ghi trực tiếp vào cột Result trong TC file:
  test/testcase/sprint-{N}/IT/US-{id}_it.md (Coverage Summary table)
  - TC pass → Result = ✅ Pass
  - TC fail → dùng /log-bug → Result tự động cập nhật ❌ Fail

🐛 Nếu phát hiện bug:
  → /log-bug TC_IT_## "mô tả" [severity]
  → Quyết định: block hay tiếp tục test các TC khác

⏱ Khi hoàn thành: chạy `approve [task-id]`
  → AI sẽ hỏi: actual time + test summary (pass/fail counts)
```

1. **Dừng tại đây** — không submit review, không tạo AI Confidence Report

---

#### Basic Design Tasks (project-level, AI mode)

> Agent đã pre-load skills qua YAML `skills:` — không cần load thủ công. Chỉ cần dispatch đúng agent + cung cấp input context.

- **PRD**: Agent `business-analyst` → skill `prd-analysis`. Output: `docs/requirements/PRD.md`
- **ARCH**: Agent `system-architect` → skill `design-architect`. Output: `docs/infra/`
- **DB**: Agent `system-architect` → skill `design-db`. Output: `docs/database/`
- **US**: Agent `business-analyst` → skill `user-stories`. Output: `docs/requirements/UserStories.md`
- **UIUX**: Agent `business-analyst` → skill `screen-list`. Output: `docs/spec/screen/`
- **BF**: Agent `business-analyst` → skill `business-flow`. Output: `docs/requirements/BusinessFlows.md`

#### Sprint Tasks (per User Story, AI mode)

> **Model selection guidance**: Agent default là `sonnet`. Với US complexity **Large (L)** — nhiều business rules, multi-role scope, temporal logic — nên dùng `model: opus` khi spawn agent để đảm bảo Phase 9 compliance check không bị skip do context pressure. User có thể override model khi spawn agent.

- **SPEC**: Agent `business-analyst` → skill `us-spec`. **BẮT BUỘC follow ĐÚNG TỪNG BƯỚC (Step 0 → Step 1a → Step 2 → Step 3 → Step 4).** Skill tự invoke `elicitation` (Detail Mode) ở Step 2 nếu chưa có elicitation log. Foundation Check: verify PRD, wireframe, DB entity, architecture (`docs/infra/system-architecture.md`, `docs/database/schema.md`).
- **API**: Agent `business-analyst` → skill `api-spec`. **BẮT BUỘC follow ĐÚNG TỪNG BƯỚC trong skill.**
- **E2E-US**: Agent `qa` → skill `design-e2e-us`.
- **IT-API**: Agent `qa` → skill `design-it-api`. Output: `test/testcase/IT/IT_API/IT-{api_name}.md`. **KHÔNG update trace index trong bước này** — trace update chỉ chạy qua skill traceability ở approve flow.
- **IT-FE**: Agent `qa` → skill `design-it-fe`. Input: US spec (`docs/spec/US-spec/US-{id}_spec.md`) + API spec để tạo mock data. Output: `test/testcase/IT/IT_FE/IT-US-{id}.md`. **KHÔNG update trace index trong bước này** — trace update chỉ chạy qua skill traceability ở approve flow.
- **IT-impl** (generate test code từ TC markdown): Skill `implement-it`. Input: US ID hoặc API ID. Chạy TRƯỚC BE/FE task — generate RED tests từ TC spec.
  - IT-impl pre-source: implement-it Phase 0.5 detect source chưa có → skip audit → generate RED tests
  - IT-impl post-source: implement-it Phase 0.5 detect source đã có → chạy đầy đủ audit + validate GREEN
- **BE**: Agent `backend-developer` → skill `api-layer`. Input: API spec (`docs/api/api-*.md`) + DB schema (`docs/database/schema.md`) + IT test code. Rules `security.md` + `content-conventions.md` auto-loaded. **BE phải make IT tests GREEN** — chạy `uv run pytest tests/api/test_{entity}_api.py -v` cuối task.
- **FE**: Agent `frontend-developer` → skill `frontend-feature`. Input: US spec (`docs/spec/US-spec/US-*_spec.md`) + screen spec (`docs/spec/screen/*.md`) + IT test code. Rules `content-conventions.md` auto-loaded. **FE phải make IT tests GREEN** — chạy `pnpm vitest run {test file}` cuối task.
- **CODE** (BE+FE gộp — Simple US only): Agent `fullstack-implementer`. BE trước (api-layer), FE sau (frontend-feature). **Phải make IT tests GREEN** cho cả BE và FE.
- **Auto**: Agent `e2e-implementer` → skill `e2e-templates`.

### 3.5. MANDATORY Compliance Gate (AI mode — BE/FE/CODE only)

> **KHÔNG ĐƯỢC BỎ QUA.** Nếu skip bước này, code sẽ có bug vi phạm kiến trúc mà tests không bắt được.
> **Lịch sử**: US-2.2 BE skip Phase 9 hoàn toàn → `self._db.execute()` 23 lần → chỉ phát hiện khi human review.
> **Lịch sử**: US-4.3 FE — modal component built nhưng không mount vào consumer page → feature unreachable; Sidebar hardcode path → wrong redirect; `gap-0` thay vì Figma `gap-2`.

Bước này là **verification rằng skill đã chạy Phase 9 (STOP GATE)**. Skill SKILL.md đã có Phase 9 built-in — agent phải chạy nó trong quá trình execute skill, không phải chạy riêng ở đây.

**FE Integration Check** (FE/CODE tasks only — chạy SAU Phase 9):

1. **Component reachability**: Mọi component có `open`/`onOpenChange` props phải có ít nhất 1 consumer page import nó. Grep: `grep -rn "import.*{ComponentName}" frontend/src/ | grep -v "\.test\."` — nếu 0 kết quả ngoài directory gốc → BUG.
2. **Sidebar/nav path check**: Nếu task thêm route mới, verify Sidebar.tsx không hardcode path cho route đó. Grep: `grep -n "path:" frontend/src/layouts/Sidebar.tsx` — so sánh với role mapping trong spec.
3. **Figma spacing audit**: Nếu spec có Figma reference, grep `gap-0` trong feature directory — mỗi hit phải justified bằng Figma node có `itemSpacing: 0`.

#### Verification checklist

1. **Kiểm tra output file** (`reviews/[task-id]-output.md`) đã có section `## Compliance Gate Results` chưa?
   - **Có** → Phase 9 đã chạy trong skill → proceed to evidence quality check below
   - **Không** → Phase 9 bị skip → **QUAY LẠI skill Phase 9 và chạy ngay**:
     - BE: `.claude/skills/api-layer/SKILL.md` Phase 9 (9a–9j)
     - FE: `.claude/skills/frontend-feature/SKILL.md` Phase 9 (9a–9g)
   - Output kết quả Yes/No kèm evidence cho TỪNG mục vào `## Compliance Gate Results`
   - Nếu bất kỳ mục nào = No → FIX NGAY trước khi tiếp tục

2. **Evidence quality check** — output file `## Compliance Gate Results` section PHẢI chứa:
   - Danh sách BRs đã verify (hoặc "N/A — no BRs in spec")
   - Danh sách common-mistakes subsections đã scan
   - **PASTED terminal output** từ automated scan commands (BE Phase 9j / FE Phase 9g). Viết "No violations" mà KHÔNG paste output = chưa đủ evidence → chạy lại scan
   - Kết quả Actor Coverage (số roles trong spec vs số branches trong code)

3. **Final check**: output file PHẢI có `## Compliance Gate Results` section VỚI pasted grep output. Thiếu evidence → task chưa qua gate → **KHÔNG submit review**.

### 3.6. TDD GREEN Validation (AI mode — BE/FE/CODE only)

> **BẮT BUỘC.** Step này đảm bảo source code mới implement ĐÚNG spec thông qua IT tests đã generate ở IT-impl (RED) trước đó.

#### Quy trình

1. **Chạy lại implement-it ở post-source mode**:
   - BE task: `/implement-it {API-ID}` (ví dụ: `/implement-it RCARD-001`)
   - FE task: `/implement-it {US-ID}` (ví dụ: `/implement-it US-6.1`)
   - CODE task: chạy cả API-ID và US-ID

2. **implement-it sẽ auto-detect post-source mode** (Phase 0.5) → chạy đầy đủ:
   - Phase 2.5: Source vs Spec Audit → phát hiện source-spec mismatch
   - Phase 3.5: Existing Test Audit → phát hiện legacy tests sai logic
   - Phase 7: Run tests → tất cả phải GREEN

3. **Kết quả:**
   - ✅ Tất cả tests GREEN + no blockers → proceed to Step 4 (Submit)
   - ❌ Tests FAIL hoặc có blockers → fix source code → chạy lại → lặp cho đến GREEN
   - ⛔ Blocker không fix được (spec drift, missing feature) → report blocker, STOP

4. **Paste test result** vào **BE/FE output file** section `## TDD GREEN Validation`:

   ```text
   ## TDD GREEN Validation
   - implement-it mode: POST-SOURCE
   - IT tests: {N}/{N} passed ✅
   - Source-Spec mismatches: 0
   - Legacy test issues: 0
   ```

5. **Update IT-impl output file** — cập nhật RED → GREEN:
   - Tìm file: `docs/tasks/sprint-{N}/reviews/US-X.X-IT-impl-output.md`
   - **Thay thế** section `### TDD Red State` bằng:

     ```text
     ### TDD GREEN State ✅
     ✅ {N} tests — ALL PASSED (validated by Step 3.6 of {BE/FE task-id})
     - Validated date: {ngày hôm nay}
     - Source-Spec audit: passed
     ```

   - **Cập nhật** TC Coverage table: tất cả `🔴 pending` → `✅ pass`
   - **Cập nhật** Run result: `PRE-SOURCE: ...` → `POST-SOURCE: All {N} tests passed.`
   - **Cập nhật TDD State comment** trong chính file test code:
     - BE: `backend/tests/api/test_*_api.py` → `TDD State: 🔴 RED — source not yet implemented` → `TDD State: ✅ GREEN — {N} tests passed ({date})`
     - FE: `frontend/src/.../pages/*.test.tsx` → tương tự

   > Nếu chỉ pass 1 phần (IT_API GREEN nhưng IT_FE chưa chạy): chỉ update phần đã GREEN, giữ nguyên 🔴 cho phần chưa validate.

6. **Verification gate trước khi submit** — orchestrator kiểm tra output file từ sub-agent:
   - BE output file có section `## TDD GREEN Validation`? Nếu **không** → sub-agent đã bỏ qua step này → **KHÔNG submit**, yêu cầu sub-agent update.
   - IT-impl output file đã flip sang `### TDD GREEN State ✅`? Nếu **không** → thực hiện ngay trước khi submit.
   - Test file docstring đã có `TDD State: ✅ GREEN`? Nếu **không** → update ngay.

> **Lý do step này tồn tại**: IT-impl (RED) tạo tests trước khi có source. BE/FE implement source. Nếu không re-validate, source có thể "pass tests vì sửa tests" hoặc có mismatch spec mà không ai biết. Step 3.6 close the TDD loop — và update IT-impl output để trạng thái RED/GREEN luôn chính xác.
>
> **Root cause của bug này** (2026-05-17): api-layer SKILL.md Phase 8 Bước 3.5 đánh dấu OPTIONAL → sub-agent bỏ qua → TDD State không bao giờ được update. Fix: Bước 3.5 trong api-layer đã được đổi thành MANDATORY.

### 4. Submit for review

> **Manual task**: bỏ qua Step 4 — không submit, human tự chạy `approve` khi xong.

#### Basic Design task (AI mode)

- Tạo output file tại `docs/tasks/basic-design/reviews/$ARGUMENTS-output.md`
- Tạo AI Confidence Report trong output file
- Update `docs/tasks/basic-design/basic-design-tracking.md`:
  - Status: `not started` → `review`
  - Started: [ngày hôm nay] (đã ghi ở Step 2, xác nhận lại)
  - AI Confidence %, Notes

##### Sprint task (AI mode)

- Tạo output file tại `docs/tasks/sprint-{N}/reviews/$ARGUMENTS-output.md`
- Tạo AI Confidence Report trong output file
- Chuyển status: `in_progress` → `review`
- Update `docs/tasks/sprint-{N}/us-tasks/US-X.X.md`: task row → Status `review`, AI Confidence %
  > ⚠️ KHÔNG ghi vào sprint-{N}-tracking.md.
  > PM dùng `/tracking sprint-N` để cập nhật dashboard.

### 5. Thông báo

**AI mode:** Hiển thị summary: task đã submit, reviewer là ai, AI confidence level

**Manual mode:** Hiển thị checklist (đã hiển thị ở Step 3) + nhắc: "Chạy `approve [task-id]` khi hoàn thành"
