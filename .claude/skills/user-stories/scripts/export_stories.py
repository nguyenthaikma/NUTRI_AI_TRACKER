# !/usr/bin/env python3

"""Export UserStories.md to UserStories.xlsx"""

import re
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

PROJECT_ROOT = Path(__file__).parents[4]
INPUT = PROJECT_ROOT / "docs/requirements/UserStories.md"
OUTPUT = PROJECT_ROOT / "docs/requirements/UserStories.xlsx"

HEADER_FILL = PatternFill("solid", fgColor="4472C4")
EPIC_FILL = PatternFill("solid", fgColor="D9E1F2")
ALT_FILL = PatternFill("solid", fgColor="F2F2F2")

PRIORITY_FILLS = {
    "Must Have": PatternFill("solid", fgColor="FF9999"),  # đỏ nhạt
    "Should Have": PatternFill("solid", fgColor="FFCC99"),  # cam nhạt
    "Could Have": PatternFill("solid", fgColor="CCFFCC"),  # xanh lá nhạt
    "Won't Have": PatternFill("solid", fgColor="CCCCCC"),  # xám
}

THIN = Side(style="thin", color="BFBFBF")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)

COL_WIDTHS = [5, 38, 10, 14, 50, 65, 22, 22]
HEADERS = [
    "No",
    "Epic",
    "Story ID",
    "Priority",
    "User Story",
    "Acceptance Criteria",
    "Note",
    "Implement by",
]

def parse_stories(text: str) -> list[dict]:
    stories: list[dict] = []
    current_epic = ""
    current_story_id = ""
    current_priority = ""
    current_story_text_lines: list[str] = []
    current_acs: list[str] = []
    state = "seek"  # seek | story | ac

    lines = text.splitlines()

    def flush():
        nonlocal \
            current_story_id, \
            current_priority, \
            current_story_text_lines, \
            current_acs, \
            state
        if current_story_id:
            user_story = " ".join(current_story_text_lines).strip()
            user_story = re.sub(r"\*\*", "", user_story)
            ac_text = "\n".join(current_acs)
            stories.append(
                {
                    "epic": current_epic,
                    "story_id": f"US-{current_story_id}",
                    "priority": current_priority,
                    "user_story": user_story,
                    "ac": ac_text,
                }
            )
        current_story_id = ""
        current_priority = ""
        current_story_text_lines = []
        current_acs = []
        state = "seek"

    for line in lines:
        # Detect Epic heading  (## Epic N: ...)
        m = re.match(r"^## Epic (\d+): (.+)", line)
        if m:
            flush()
            current_epic = f"Epic {m.group(1)}: {m.group(2).strip()}"
            continue

        # Detect Story heading  (### US-N.M — ...)
        m = re.match(r"^### US-(\d+\.\d+)\s*[–—-]\s*(.+)", line)
        if m:
            flush()
            current_story_id = m.group(1)
            state = "seek"
            continue

        # Detect Priority field
        m = re.match(r"^\*\*Priority\*\*:\s*(.+)", line)
        if m:
            current_priority = m.group(1).strip()
            continue

        # Start of Story body  (**Story** line, colon optional)
        if re.match(r"^\*\*Story\*\*:?\s*$", line):
            state = "story"
            continue

        # Start of Acceptance Criteria
        if re.match(r"^\*\*Acceptance Criteria\*\*:?", line):
            state = "ac"
            continue

        # Stop AC collection at Change Log or next section
        if state == "ac" and re.match(r"^\*\*Change Log\*\*:", line):
            state = "seek"
            continue

        if state == "story":
            stripped = line.strip()
            if stripped == "":
                continue  # skip blank lines, stay in story state
            if re.match(r"^\*\*Acceptance Criteria\*\*:?", stripped):
                state = "ac"
                continue
            if re.match(r"^\*\*Change Log\*\*:", stripped):
                state = "seek"
                continue
            current_story_text_lines.append(stripped)

        elif state == "ac":
            stripped = line.strip()
            # numbered list items (1. Given... or *Quy trình* headers)
            if re.match(r"^\d+\.", stripped):
                # clean markdown bold
                cleaned = re.sub(r"\*\*", "", stripped)
                current_acs.append(cleaned)
            elif stripped.startswith("*") and stripped.endswith("*"):
                # section label like *Quy trình 1 — Đăng ký Shift Work:*
                cleaned = re.sub(r"^\*|\*$", "", stripped)
                current_acs.append(f"\n[{cleaned}]")

    flush()
    return stories

def build_excel(stories: list[dict]):
    wb = Workbook()
    ws = wb.active
    ws.title = "User Stories"

    # Header row
    ws.append(HEADERS)
    for col_idx, width in enumerate(COL_WIDTHS, 1):
        ws.column_dimensions[ws.cell(1, col_idx).column_letter].width = width
    for cell in ws[1]:
        cell.font = Font(bold=True, color="FFFFFF", size=11)
        cell.fill = HEADER_FILL
        cell.alignment = Alignment(
            horizontal="center", vertical="center", wrap_text=True
        )
        cell.border = BORDER
    ws.row_dimensions[1].height = 22

    # Group rows by epic to merge later
    epic_start: dict[str, int] = {}  # epic -> first data row index
    epic_last: dict[str, int] = {}

    row_num = 2
    for i, s in enumerate(stories, 1):
        epic = s["epic"]
        priority = s["priority"]
        if epic not in epic_start:
            epic_start[epic] = row_num
        epic_last[epic] = row_num

        ws.append(
            [
                i,
                epic,
                s["story_id"],
                priority,
                s["user_story"],
                s["ac"],
                "",
                "",
            ]
        )

        # Style data row
        fill = ALT_FILL if i % 2 == 0 else PatternFill("solid", fgColor="FFFFFF")
        for col_idx in range(1, 9):
            cell = ws.cell(row_num, col_idx)
            cell.border = BORDER
            cell.alignment = Alignment(vertical="top", wrap_text=False)
            cell.fill = fill

        # User Story (col 5) and AC (col 6) wrap
        ws.cell(row_num, 5).alignment = Alignment(vertical="top", wrap_text=True)
        ws.cell(row_num, 6).alignment = Alignment(vertical="top", wrap_text=True)

        # No (col 1), Story ID (col 3), Priority (col 4) — center
        ws.cell(row_num, 1).alignment = Alignment(horizontal="center", vertical="top")
        ws.cell(row_num, 3).alignment = Alignment(horizontal="center", vertical="top")
        ws.cell(row_num, 4).alignment = Alignment(
            horizontal="center", vertical="top", wrap_text=True
        )

        # Priority cell color
        priority_fill = PRIORITY_FILLS.get(priority)
        if priority_fill:
            ws.cell(row_num, 4).fill = priority_fill

        ws.row_dimensions[row_num].height = 80

        row_num += 1

    # Merge Epic cells
    for epic, start in epic_start.items():
        end = epic_last[epic]
        if end > start:
            ws.merge_cells(f"B{start}:B{end}")
        merged_cell = ws.cell(start, 2)
        merged_cell.fill = EPIC_FILL
        merged_cell.font = Font(bold=True, size=10)
        merged_cell.alignment = Alignment(
            horizontal="center", vertical="center", wrap_text=True
        )
        merged_cell.border = BORDER

    # Freeze header row
    ws.freeze_panes = "A2"

    wb.save(OUTPUT)
    print(f"✅ Saved: {OUTPUT}")
    print(f"   Stories exported: {len(stories)}")

if __name__ == "__main__":
    text = INPUT.read_text(encoding="utf-8")
    stories = parse_stories(text)
    print(f"Parsed {len(stories)} stories from {INPUT.name}")
    build_excel(stories)
