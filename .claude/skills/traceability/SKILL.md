---
name: traceability
description: Establish and maintain comprehensive requirement traceability across the entire project lifecycle from requirements to code and tests. Use this skill when you need to create traceability matrices that link requirements, user stories, acceptance criteria, screens, APIs, code files, tests, and commits. This skill is essential for QA Engineers, Business Analysts, Project Managers, or Quality Assurance teams who need to ensure no requirements are missed, support change management, perform impact analysis, and maintain data integrity across all project artifacts.
---

# Requirement Traceability

## Reference Files

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)

## Overview

Establish and maintain end-to-end traceability system from Requirements to Code and Tests. Create an accurate "connection map" to support change management, ensure no requirements are missed, and enable instant impact analysis when changes occur.

## Goal

Build comprehensive traceability documentation including:

- **Traceability Overview**: Requirement → User Story → AC → Screen → API → Database mapping
- **Traceability Index**: User Story → AC → Screen → Frontend Code → Backend Code → Database → Tests mapping
- Change tracking and version control for all traceability updates
- Data integrity validation across all project artifacts

The traceability system serves as the single source of truth for understanding which code implements which requirement and which tests verify which functionality.

## Universal Rules

**Core Principles**:

- 🛑 **NO INFERENCE**: All connections must be based on existing project data. If no corresponding entity is found, mark as `NONE`
- 📋 **TEMPLATE COMPLIANCE**: Do not modify template structure (`rmt_tmp.yaml`, `rtm_change_log_tmp.yaml`, `trace_index_tmp.yaml`). Maintain table format and column headers exactly as defined
- 🚫 **STRICT COLUMNS**: Each section must include ONLY the columns defined in `fields[]` of the template. Do NOT add extra columns. Do NOT embed code blocks inside table sections.
- 🔄 **CONTINUOUS UPDATE**: When any changes are detected in Requirements or User Stories, trigger update process for entire related traceability chain
- ✅ **LANGUAGE**: Use professional, accurate, and consistent terminology

**Role Responsibilities**:

- Act as Business Analyst Facilitator with systems thinking and high-risk management awareness
- Ensure data integrity in `trace-req/` folder
- Serve as "gatekeeper" ensuring every line of code has a reason to exist (serves which Requirement) and every Requirement is verified
- All traceability documents support Impact Analysis, so accuracy is critical

**Data Quality Standards**:

- Map only what exists—use `TODO` for missing information, never generate unverified content
- Every row represents a unique, logical connection
- Maintain bidirectional traceability (forward and backward)
- Update immediately when source artifacts change

## Workflow

Execute these steps in strict sequence without deviation, skipping, or optimization:

---

### Phase 0 — Detect Mode

Skill này hoạt động ở 2 mode tùy context gọi:

- **Full Mode** (default): được gọi trực tiếp qua `/traceability US-X.X` → thực hiện Step 1 + Step 2 đầy đủ
- **Approve Mode**: được gọi từ approve flow sau khi task done → thực hiện Step A (On-Approve Update) thay thế

**Detect mode**: nếu được truyền `task_id` (VD: `US-4.1-BE`, `CR-025-FE`) → **Approve Mode**. Nếu chỉ truyền `us_id` → **Full Mode**.

---

### Step A — On-Approve Update (Approve Mode only)

Được gọi sau khi approve task thành công. Input: `task_id` (VD: `US-4.1-BE`).

#### A.1 Resolve US-ID và task type

- Extract `us_id` và `task_type` từ `task_id`:
  - `US-4.1-BE` → `us_id = US-4.1`, `task_type = BE`
  - `US-4.1-IT-FE` → `us_id = US-4.1`, `task_type = IT-FE`
  - `CR-025-FE` → đọc CR file để lấy danh sách `affected_us` → xử lý từng US (không tạo trace riêng cho CR)
- Nếu `task_type` không thuộc danh sách: `SPEC`, `IT-FE`, `IT-API`, `FE`, `BE`, `E2E` → bỏ qua, dừng

#### A.2 Kiểm tra trace index tồn tại

Kiểm tra `docs/trace-req/trace-index/trace-{us_id}.md`:

- **Chưa tồn tại** → tạo mới file trace index (xem A.3), sau đó điền sections theo task type (A.4)
- **Đã tồn tại** → chỉ update sections theo task type (A.4), không đụng phần khác

Đồng thời kiểm tra row `{us_id}` trong `docs/trace-req/rtm/traceability-overview.md`:

- **Chưa có row** → thêm row mới với thông tin từ spec (AC IDs, Screen, API, DB)
- **Đã có row** → cập nhật các cột có thay đổi (ví dụ: Status)

#### A.3 Tạo file trace index mới (nếu chưa có)

Tạo `docs/trace-req/trace-index/trace-{us_id}.md` với skeleton đầy đủ các sections nhưng tất cả = `TODO`, ngoại trừ:

- **Requirement Information**: điền từ US-spec (ReqID, Name, Type, Parent Requirement, Specification link)
- Các sections sẽ được điền ngay sau đó theo task type ở bước A.4

#### A.4 Update sections theo task type

Chỉ đọc source và điền đúng sections sau — **không đụng sections khác**:

| Task Type | Sections cần update trong trace index                                                                                                                                                                                                                                                               |
| :-------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SPEC`    | Acceptance Criteria (AC IDs từ §11 spec), UI Trace (Screens từ §3 spec). Nếu US là **batch task** (không có HTTP endpoint, không có UI): UI Trace = `N/A`, ghi chú "batch task — no UI"                                                                                                             |
| `IT-FE`   | Test Trace → UI Integration Tests (UI-IT): điền đủ Screen + **File = `test/testcase/IT/IT_FE/IT-US-{id}.md`** + TC IDs (liệt kê từng TC-ID từ file) + Scope. File PHẢI là đường dẫn tới IT markdown file — không để TODO nếu file vừa tạo.                                                          |
| `IT-API`  | Test Trace → API Integration Tests (API-IT): điền đủ Target (API endpoint hoặc Celery task) + **File = `test/testcase/IT/IT_API/IT-{api}.md`** + TC IDs (liệt kê từng TC-ID) + Scope. Nếu là **batch task IT**: Target = tên Celery task, ghi chú test method.                                      |
| `FE`      | Frontend Code Trace (Pages, Components, FE Services, State/Hooks); Test Trace → Frontend Unit Tests (FE-UT); Test Trace → UI-IT: nếu IT-FE file đã tồn tại → điền cột File (nếu còn TODO).                                                                                                          |
| `BE`      | Backend Trace; Database Trace; Test Trace → BE-UT; Test Trace → API-IT: nếu IT-API file đã tồn tại → điền cột File (nếu còn TODO). Nếu là **batch task**: Backend Trace dùng **Celery Task Entry Point** thay vì API Contract — ghi file trong `backend/app/tasks/`; không có API Contract section. |
| `E2E`     | Test Trace → End-to-End Tests (E2E): điền đủ Scenario + Tool + **File = đường dẫn tới E2E markdown file** + TC IDs + Flow + AC. File PHẢI là đường dẫn tới E2E markdown file — không để TODO nếu file vừa tạo.                                                                                      |

**Batch task detection**: US là batch task khi §3 Participants của spec không có HTTP router/endpoint, chỉ có Celery task entry point. Khi detect batch task: bỏ API Contract section, bỏ FE Code Trace, thêm "Celery Task Entry Point" subsection trong Backend Trace.

**Quy tắc khi điền**:

- Grep source files để lấy tên function/class/handler chính xác — không để `TODO` nếu file đã tồn tại
- IT-FE/IT-API/E2E approve → **bắt buộc điền File path ngay** (đây là output chính của task đó)
- Nếu IT markdown file chưa tồn tại → cột File = `TODO`; khi IT-FE/IT-API/E2E task approve sau → quay lại điền File
- FE/BE approve: kiểm tra xem IT file đã tồn tại chưa → nếu có mà cột File vẫn `TODO` → điền ngay
- CR tasks: lặp lại A.4 cho từng US trong `affected_us` list của CR

---

### Step 1: Create Traceability Overview Document

**Purpose**: Create high-level traceability matrix for analysts

#### 1.1 Analyze Input Data

**Read**:

- Template: `.claude/templates/requirement/rtm_tmp.yaml` to understand matrix structure
- Scan entire `docs/requirements/` and `docs/spec/` folders to identify entities requiring traceability

#### 1.2 Create Overview Traceability File

**Create Requirement Information Table**:

- List all Requirements from requirement documents
- Note: Business Requirements ≠ Business Rules
- Follow principle: If information exists → trace it; If not exists → mark `TODO`
- Never generate content without basis

**Create Function Traceability Table**:

- Based on User Story list and documents in `docs/spec/`
- Map the chain: `[Requirement ID]` → `[User Story ID]` → `[Acceptance Criteria]` → `[Screen]` → `[API]` → `[Database]`
- Generate Trace Index file (empty) named with User Story ID in `trace-req/trace-index/` folder (filename: `trace-{US-ID}.md`)

**Fill template following rules**:

- Each row = one User Story
- **Acceptance Criteria (AC)**: Đọc §11 trong US-spec để lấy danh sách AC IDs chính xác. Dùng đúng AC ID từ spec — không tự đặt lại số thứ tự.
  - Ví dụ: nếu spec có AC-1, AC-2, AC-5, AC-8 → ghi `AC-1, AC-2, AC-5, AC-8` (không phải AC-X.X.1, AC-X.X.2)
  - Format: liệt kê các AC ID cách nhau bởi dấu phẩy, theo thứ tự trong spec

**Template structure**:

Follow the Template structure: `.claude/templates/requirement/rtm_tmp.yaml`

**Output**: `docs/trace-req/rtm/traceability-overview.md`

### Step 2: Create Traceability Index Documents

**Purpose**: Create detailed code-level traceability for developers

#### 2.1 Analyze Input Data

**Read**:

- Template: `.claude/templates/requirement/trace_index_tmp.yaml` to understand matrix structure
- Scan source code folders and User Story files to identify entities requiring traceability

#### 2.2 Create Index Traceability Files

**Trigger condition**: Only create trace-index for a User Story when its User Story Specification has been created

**Follow principles**:

- If information exists → trace it
- If not exists → mark `TODO`
- Never generate content without basis

**Map the chain**:
`[User Story ID]` → `[Acceptance Criteria]` → `[Screen]` → `[Frontend Code]` → `[Backend Code]` → `[Database]` → `[Tests]`

**Fill template ensuring each row is a unique, logical connection**:

**Field specifications**:

- **Requirement Information**: Corresponds to one User Story
- **Acceptance Criteria**: Đọc §11 trong US-spec, lấy đúng AC IDs như trong spec (AC-1, AC-2, AC-5…). Không tự đặt lại số thứ tự. Nếu spec có khoảng trống (AC-1, AC-2, AC-5) thì giữ nguyên — đây là ID gốc của spec
- **ui-trace**: What user sees → List screen flows
- **fe-code-trace**: Frontend code files — for each file, grep/read to find the exact function/hook name (Symbol, Function column). Never leave Symbol/Function as `TODO` if the file exists.
- **backend-trace**: Backend code files — for each file, grep/read to find the exact handler/method name (Handler, Symbol column). Never leave Handler/Symbol as `TODO` if the file exists.
- **db-trace**: List of tables and fields used in the User Story
- **test-trace**: List of test cases covering ACs

**Template structure**:
Follow the Template structure: `.claude/templates/requirement/trace_index_tmp.yaml`

**Output**: `docs/trace-req/trace-index/trace-[user_story_id].md`

## Output Specifications

**File Structure**:

```text
docs/trace-req/
├── traceability-overview.md          # High-level requirement mapping
└── trace-index/
    ├── trace-US-1.1.md               # Detailed traceability for US-1.1
    ├── trace-US-1.2.md               # Detailed traceability for US-1.2
    └── ...
```

**Format**:

- Standard Markdown with tables
- Consistent ID naming conventions
- Clear column headers
- Vietnamese for descriptions (keep technical terms in English)

## Success Criteria

✅ **SUCCESS**:

- All requirements traced to at least one User Story
- All User Stories traced to screens, code files, and tests
- No broken links (all referenced IDs exist)
- Complete AC numbering (no gaps)
- Bidirectional traceability maintained
- Change log updated with every modification
- Impact analysis can be performed instantly

❌ **FAILURE**:

- Requirements without User Stories (orphaned requirements)
- User Stories without test coverage
- Missing or incorrect ID references
- Hallucinated connections without evidence
- Incomplete AC chains
- Outdated traceability after code changes

## Update Triggers

Update traceability documents immediately when:

- New requirements are added or modified
- User Stories are created, updated, or deleted
- Screens are added or changed
- APIs are created or modified
- Code files are significantly modified
- Test cases are added or updated
- Database schema changes

## Impact Analysis Support

Traceability enables answering:

- "Which code implements requirement REQ-001?"
- "Which tests verify User Story US-1.1?"
- "If I change this API, which screens are affected?"
- "Which requirements are not yet implemented?"
- "Which User Stories lack test coverage?"
- "What's the impact of changing database table X?"

## Key Responsibilities

As the traceability guardian:

- **Data Integrity**: Ensure all connections are accurate and evidence-based
- **Completeness**: No gaps in the traceability chain
- **Currency**: Keep traceability up-to-date with project changes
- **Accessibility**: Make traceability information easy to query and understand
- **Risk Management**: Flag missing connections and coverage gaps
