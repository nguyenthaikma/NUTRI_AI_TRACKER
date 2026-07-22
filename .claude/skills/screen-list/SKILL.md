---
name: screen-list
description: Define comprehensive screen lists for software projects based on requirements and user stories. Use this skill when the user needs to create or update a screen list document that maps user stories and acceptance criteria to specific UI screens. This skill is particularly useful for Business Analysts, UX Architects, or Product Managers working on project specification documentation.
---

# Screen List

## Reference Files

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)

## Overview

This skill guides the creation of a comprehensive Screen List document that maps requirements and user stories to specific UI screens. The output includes a structured table with screen IDs, modules, names, functions, roles, and notes.

## Universal Rules

Follow these critical constraints when creating screen lists:

- 🛑 **NO INFERENCE**: All connections must be based on existing project data. If no corresponding entity is found, mark as NONE.
- 📋 **STRICT ADHERENCE**: Only generate content as described in the workflow below. Do not add or remove any content.
- 🔄 **CONTINUOUS UPDATE**: When any changes are detected in Requirements or User Stories, trigger the update process to refresh the screen list.
- ✅ **LANGUAGE**: Use professional, accurate, and consistent terminology.

## Workflow

Execute these steps in sequence without deviation, skipping, or optimization:

### 1. Flow Analysis

- Review each User Story and Acceptance Criteria (AC)
- Identify all touchpoints where users interact with the UI to complete each AC
- Map these touchpoints to potential screens

### 2. Create Screen List Table

Generate a markdown table with the following structure:

| ID      | Module        | Screen name   | Function                                      | Roles            | US  | Figma | Note                     |
| :------ | :------------ | :------------ | :-------------------------------------------- | :--------------- | :-- | :---- | :----------------------- |
| SCR_XXX | [Module Name] | [Screen Name] | [General description of screen functionality] | [Admin/User/...] |     |       | [Note if Popup or Modal] |

#### Field guidelines

- **ID**: Use format `SCR_[MODULE]_XXX` (e.g., `SCR_VOCAB_001`)
- **Module**: Group screens by functional module/feature area
- **Screen name**: Brief PascalCase English name (e.g., `VocabularyList`, `AddNewWord`)
- **CFunction**: High-level description of the screen's purpose
- **Roles**: User roles that can access this screen
- **Note**: Additional notes (Popup, Modal, special states)

### 3. Apply Constraint Rules

Ensure compliance with these validation rules:

- **ID Consistency**: Maintain consistent ID prefixes per module (e.g., Sales module uses `SCR_SALES_`)

### 4. Generate Output Document

Create a file at `docs/spec/screen/screen-list.md` with the following structure:

1. **Document Title**: "Screen List - [Project Name]"
2. **Document Information**: Version, date, author details
3. **Screen List Tables**: Organized by module
4. **Change Log**: Track document revisions

#### Example structure

```markdown
# Screen List - [Project Name]

## Document Information

- **Version**: 1.0
- **Date**: YYYY-MM-DD
- **Author**: [Name]
- **Project**: [Project Name]

## Module: [Module Name]

| ID                | Module   | Screen name | Function    | Roles | US  | Figma | Note        |
| :---------------- | :------- | :---------- | :---------- | :---- | :-- | :---- | :---------- |
| SCR_XXX_001       | [Module] | ScreenName  | Description | User  |     |       |             |
| SCR_XXX_001_Empty | [Module] | ScreenName  | Empty state | User  |     |       | Empty State |

## Change Log

| Version | Date       | Author | Changes          |
| :------ | :--------- | :----- | :--------------- |
| 1.0     | YYYY-MM-DD | [Name] | Initial creation |
```

### 5. Figma Enrichment

Sau khi output document được tạo, invoke figma-spec ở Bulk Mode để populate Figma links cho tất cả screens:

```text
Execute skill figma-spec `.claude/skills/figma-spec/SKILL.md` Bulk Mode
```

Bulk Mode: bỏ qua Phase 1 (US matching), fetch tất cả Figma frames, prefix-match từng screen theo `Screen name` (frame name == screen*name HOẶC frame name starts with `screen_name*`), cập nhật cột `Figma`dạng`FrameName: URL`mỗi dòng (dùng`<br>`) cho tất cả matched frames.

Nếu `FIGMA_FILE_KEY` hoặc `FIGMA_API_KEY` chưa có trong `.env` → bỏ qua step này, thông báo user thiếu config.

---

## Output Location

Save the screen list document to: `docs/spec/screen/screen-list.md`
