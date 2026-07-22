---
name: design-detail
description: Design coding-ready specification documents for a User Story - reads all project reference documents, elicits missing information through targeted questions, then generates US Spec + API Spec. Use when user says "design-detail", "spec chi tiết", "tạo spec", "design spec for US-X.Y", or needs documentation ready for development.
argument-hint: "[story-id]"
---

# Design Detail

Design detailed spec for story `$ARGUMENTS`.

**If no story-id provided**: Ask "Which User Story do you want to spec? (e.g., US-1.3)"

Active business-analyst Agent to analyze requirements and define the problem.

---

## Workflow

### Step 0 - Load Agent

Read and adopt the business-analyst persona from .claude/agents/business-analyst.md. Load and use ALL skills defined in that agent's frontmatter.

### Step 1 – Read Source Documents

Read the following files (in priority order):

| Document                | Path                                             | Purpose                                  |
| ----------------------- | ------------------------------------------------ | ---------------------------------------- |
| User Stories            | `docs/requirements/UserStories.md`               | Story content + original ACs             |
| Business Flow           | `docs/requirements/business_flow.md`             | Overall business process                 |
| Screen List             | `docs/spec/screen/screen-list.md`                | Screen IDs and names                     |
| Screen image (optional) | `docs/spec/screen/*.png`                         | UI details for the screen                |
| DB Schema               | `docs/database/schema.md`                        | Tables, relationships, ENUMs             |
| Error Catalog           | `docs/common/error-catalog.md`                   | Standard error codes (create if missing) |
| RTM                     | `docs/trace-req/traceability-overview.md`        | API + DB mapping for the story           |
| Logic specs (optional)  | `docs/requirements/logic/`                       | Specification detail about logic         |
| US Spec template        | `.claude/templates/requirement/us_spec_tmp.yaml` | Output structure                         |
| API Detail template     | `.claude/templates/solution/api-detail-tmp.yaml` | API spec structure                       |

### Step 2 – Analyze & Identify Gaps

After reading, analyze the story across these dimensions:

- **Actors & main flow**: Who does what, under what conditions?
- **Business rules**: Which rules affect the logic?
- **Data elements**: Fields, types, validation, allowed values, boundary values?
- **Edge cases**: Empty input, duplicate, unauthorized, not found, server error?
- **API contract**: Method, path, request body, response, HTTP status codes?
- **DB mapping**: Which tables are read/written? Which columns?
- **Dependencies**: Which stories does this depend on? What side-effects does it trigger?

#### Rules for asking questions

- Only ask when the documentation is genuinely insufficient to write a testable spec
- Number each question, one point per question, group by topic
- Ask all questions in one message — do NOT ask in scattered rounds
- Wait for answers before proceeding to Step 3

**If no gaps found**: State this briefly and continue to Step 3 immediately.

### Step 3 – Generate US Spec

Execute skill us-spec `.claude/skills/us-spec/SKILL.md`

### Step 4 – Generate API Spec

Execute skill api-spec `.claude/skills/api-spec/SKILL.md`

### Step 5 – Request Human Review

Summarize what was produced:

- US Spec file: path
- API Spec file(s): paths
- Decisions confirmed with the user during elicitation
- Items still marked `[TBD]` that need team confirmation

State: **"Ready for Human Review. Do you want to adjust anything before finalizing?"**

Wait for confirmation before Step 7.

### Step 6 – Update Traceability

After Human approval, execute traceability for `$ARGUMENTS` only:

#### Pre-read story context

| File                                       | Purpose                       |
| ------------------------------------------ | ----------------------------- |
| `docs/spec/US-spec/$ARGUMENTS_spec.md`     | Spec vừa tạo ở Step 3         |
| `docs/trace-req/trace-index/$ARGUMENTS.md` | Trace index hiện tại (nếu có) |
| `docs/trace-req/traceability-overview.md`  | RTM row cho story này         |

**Execute skill traceability** `.claude/skills/traceability/SKILL.md` with these constraints:

- **Story scope**: `$ARGUMENTS` only — do NOT modify any other story's data
- **Step 1 (Overview)**: Update **only the row for `$ARGUMENTS`** in `traceability-overview.md`
- **Step 2 (Trace Index)**: Create or update `docs/trace-req/trace-index/$ARGUMENTS.md`
- **Step 3 (Change Log)**: Append one entry for this update

All other skill rules apply (NO INFERENCE, TEMPLATE COMPLIANCE, STRICT COLUMNS).

---

## Output Checklist

A spec meets the bar when:

- [ ] Each AC: has condition + action + expected outcome, is testable
- [ ] Business Rules are separated, not mixed into flow steps
- [ ] Every field has type, required/optional, and validation rules
- [ ] Every error path has an error code from the catalog
- [ ] Screen IDs match `screen-list.md`
- [ ] API: complete request/response schema with payload examples
- [ ] No vague terms: "fast", "easy", "valid" without a concrete definition

---

## Notes

- **Output language**: Vietnamese
- **No assumptions**: Mark unconfirmed items as `[TBD]`
- **No scope creep**: Only cover the specified story
