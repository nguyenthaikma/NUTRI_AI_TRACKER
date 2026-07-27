---
name: tracking
description: 'Hiển thị sprint dashboard (tính từ us-tasks) và cập nhật Daily Log. Use when user says "tracking sprint-N", "sprint progress", "tiến độ sprint".'
argument-hint: "sprint-N"
---

# Tracking

Tổng hợp tiến độ Sprint `$ARGUMENTS` và cập nhật tracking file.

**Nếu không có argument** → báo lỗi:

```text
Cú pháp: /tracking sprint-N
Ví dụ:   /tracking sprint-2
```

## Quy trình — chạy 1 Python script duy nhất

````bash
python3 << 'PYEOF'
import re, glob, os, sys
from datetime import date

SPRINT = "$ARGUMENTS"
if not SPRINT:
    print("Cú pháp: /tracking sprint-N"); sys.exit(1)

N          = SPRINT.replace("sprint-", "")
BASE       = f"docs/tasks/{SPRINT}"
TASKS_DIR  = f"{BASE}/us-tasks"
BUG_FILE   = f"{BASE}/{SPRINT}-bugs.md"
TRACK_FILE = f"{BASE}/{SPRINT}-tracking.md"
TODAY      = date.today().isoformat()

# ── helpers ───────────────────────────────────────────────────────────────────
def is_done(s):   return "done" in s
def is_review(s): return "review" in s
def is_new(s):    return "new" in s
def is_blocked(s):return "blocked" in s
def is_ip(s):     return "in_progress" in s or "rework" in s
def is_skipped(s):return "skipped" in s   # cố ý không làm — loại khỏi mẫu số tiến độ

# Cột Type trong us-tasks ghi nhãn tự do (Spec/Code/Test) nên không khớp type_order.
# Suy ra type từ hậu tố task ID — nguồn đáng tin duy nhất. Khớp chuỗi dài trước.
TYPE_SUFFIXES = ("IT-FE", "IT-API", "E2E", "SPEC", "API", "BE", "FE", "TC", "IT")
def us_task_type(tid, fallback="?"):
    up = tid.upper()
    for suf in TYPE_SUFFIXES:
        if up.endswith("-" + suf): return suf
    return fallback

def parse_h(v):
    v = v.strip()
    if not v or v in ("-", "N/A (manual)"): return None
    if re.match(r'^\d+(?:\.\d+)?$', v): return float(v)
    h = re.search(r'(\d+(?:\.\d+)?)\s*h', v)
    m = re.search(r'(\d+)\s*m\b', v)
    if not h and not m: return None
    return (float(h.group(1)) if h else 0.0) + (int(m.group(1)) / 60.0 if m else 0.0)

def parse_pct(v):
    # Cột AI Confidence có emoji prefix (`🟡 65%`) → float() thẳng sẽ fail.
    # Bốc số bằng regex, giữ dấu âm cho Saving% (`-300.0%`).
    m = re.search(r'(-?\d+(?:\.\d+)?)', str(v))
    return float(m.group(1)) if m else None

def fmt_h(v):
    if v is None: return "-"
    h = int(v); m = round((v - h) * 60)
    return f"{h}h{m}m" if m else f"{h}h"

def bar(pct, width=20):
    filled = round(pct / 100 * width)
    return "█" * filled + "░" * (width - filled)

def mean(lst):
    lst = [x for x in lst if x is not None]
    return sum(lst) / len(lst) if lst else None

def pct_str(v, decimals=1):
    return f"{v:.{decimals}f}%" if v is not None else "-"

def h_str(v, decimals=1):
    return f"{v:.{decimals}f}h" if v is not None else "-"

# ── 1. Read all us-tasks files ────────────────────────────────────────────────
us_files = sorted(glob.glob(f"{TASKS_DIR}/US-*.md"))
if not us_files:
    print(f"Không tìm thấy us-tasks trong {TASKS_DIR}"); sys.exit(1)

tasks  = []
us_map = {}   # us_id → {name, tasks}

for fpath in us_files:
    with open(fpath) as f:
        content = f.read()
    m = re.search(r"^# (US-[\d.]+):\s*(.+?)(?:\s*[—-].*)?$", content, re.MULTILINE)
    if not m: continue
    us_id, us_name = m.group(1), m.group(2).strip()
    us_map[us_id] = {"name": us_name, "tasks": []}

    for line in content.split("\n"):
        if not line.startswith("| US-"): continue
        p = [x.strip() for x in line.split("|")]
        if len(p) < 15: continue
        t = {
            "id":         p[1],
            "task":       p[2],
            "type":       us_task_type(p[1], p[3]),
            "mode":       p[4],
            "status":     p[5],
            "reviewer":   p[6],
            "ai_conf":    parse_pct(p[7]),
            "review_res": p[8],
            "est":        parse_h(p[9]),
            "actual":     parse_h(p[10]),
            "saving":     parse_pct(p[11]),
            "started":    p[12],
            "completed":  p[13],
            "notes":      p[14] if len(p) > 14 else "-",
            "us_id":      us_id,
        }
        tasks.append(t)
        us_map[us_id]["tasks"].append(t)

# ── 2. Read CR tasks for this sprint ─────────────────────────────────────────
CR_LIST = "docs/tasks/changes/cr-list.md"
CR_DIR  = "docs/tasks/changes/CR-tasks"
cr_tasks = []

def task_type_from_id(tid):
    tid = tid.upper()
    if "-API" in tid:  return "API"
    if "-SPEC" in tid: return "SPEC"
    if "-FE" in tid:   return "FE"
    if "-BE" in tid:   return "BE"
    if "-TC" in tid:   return "TC"
    return "?"

if os.path.exists(CR_LIST):
    with open(CR_LIST) as f:
        cr_list_raw = f.read()
    for line in cr_list_raw.split("\n"):
        if not line.startswith("| CR-"): continue
        p = [x.strip() for x in line.split("|")]
        if len(p) < 9: continue
        cr_id     = p[1]
        cr_title  = p[2][:45]
        cr_sprint = p[6]          # Sprint column
        if cr_sprint.lower() != SPRINT.lower(): continue
        cr_file = f"{CR_DIR}/{cr_id}.md"
        if not os.path.exists(cr_file): continue
        with open(cr_file) as f:
            cr_raw = f.read()
        in_tasks = False
        for l in cr_raw.split("\n"):
            if re.match(r"^## [24]\.", l) and "task" in l.lower():
                in_tasks = True; continue
            if in_tasks and re.match(r"^## ", l):
                in_tasks = False; break
            if not in_tasks or not re.match(r"^\| CR-", l): continue
            tp = [x.strip() for x in l.split("|")]
            if len(tp) < 6: continue
            task_id = tp[1]
            # Status is at p[5] in both real format and template format
            status_raw = tp[5] if len(tp) > 5 else ""
            if not status_raw or "---" in status_raw: continue
            if "n/a" in status_raw.lower(): continue
            cr_tasks.append({
                "cr_id":    cr_id,
                "cr_title": cr_title,
                "id":       task_id,
                "type":     task_type_from_id(task_id),
                "status":   status_raw,
                "reviewer": tp[4] if len(tp) > 4 else "-",
            })

# ── 2b. Read bug file summary (parse only ## Summary block) ───────────────────
bug_total = bug_review = bug_new = bug_done = bug_no_ft = 0
bug_total_ft = None
bug_ft_by_type = {}

def parse_time_str(s):
    s = s.strip()
    h = re.search(r"(\d+)h", s); m = re.search(r"(\d+)m", s)
    total = (int(h.group(1)) if h else 0) + (int(m.group(1)) / 60 if m else 0)
    return total if total else None

if os.path.exists(BUG_FILE):
    with open(BUG_FILE) as f:
        bug_raw = f.read()
    # Extract only ## Summary block
    summary_m = re.search(r"## Summary([\s\S]*?)(?=\n---|\Z)", bug_raw)
    if summary_m:
        block = summary_m.group(1)
        for label, val in re.findall(r"\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|", block):
            label = label.strip()
            val   = val.strip()
            def first_int(s):
                m = re.search(r"\d+", s)
                return int(m.group()) if m else 0
            if "Total bugs"        in label: bug_total   = first_int(val)
            elif "👀 review"       in label: bug_review  = first_int(val)
            elif "🆕 new"          in label: bug_new      = first_int(val)
            elif "✔️ done"         in label: bug_done     = first_int(val)
            elif "Total fix time"  in label:
                tm = re.search(r"^([0-9hm ]+)", val)
                if tm: bug_total_ft = parse_time_str(tm.group(1))
            elif "Fix time chưa"   in label: bug_no_ft   = first_int(val)
        # Type breakdown table
        in_type = False
        for line in block.split("\n"):
            if "**Theo loại bug:**" in line: in_type = True; continue
            if not in_type or not line.startswith("| "): continue
            p = [x.strip() for x in line.split("|")]
            if len(p) >= 5 and p[1] not in ("Type", "---", ""):
                ft = parse_time_str(p[4])
                if p[1]: bug_ft_by_type[p[1]] = ft

# ── 3. Calculate ──────────────────────────────────────────────────────────────
total_tasks   = len(tasks)
done_tasks    = [t for t in tasks if is_done(t["status"])]
review_tasks  = [t for t in tasks if is_review(t["status"])]
done_count    = len(done_tasks)
review_count  = len(review_tasks)
ip_count      = sum(1 for t in tasks if is_ip(t["status"]))
new_count     = sum(1 for t in tasks if is_new(t["status"]))
blocked_count = sum(1 for t in tasks if is_blocked(t["status"]))
skipped_count = sum(1 for t in tasks if is_skipped(t["status"]))
# Tiến độ tính trên số task thực sự sẽ làm — task skipped nằm ngoài mẫu số,
# nhưng vẫn giữ trong total_tasks để không mất dấu vết là chúng đã được plan.
active_tasks  = total_tasks - skipped_count
overall_pct   = done_count / active_tasks * 100 if active_tasks else 0

ai_tasks     = [t for t in tasks if t["mode"] == "AI"]
manual_tasks = [t for t in tasks if t["mode"] == "Manual"]
manual_done    = sum(1 for t in manual_tasks if is_done(t["status"]))
manual_skipped = sum(1 for t in manual_tasks if is_skipped(t["status"]))
ai_with_data = [t for t in ai_tasks if t["est"] is not None and t["actual"] is not None]

total_est    = sum(t["est"]    for t in ai_with_data)
total_actual = sum(t["actual"] for t in ai_with_data) + (bug_total_ft or 0)
avg_est      = mean([t["est"]    for t in ai_with_data])
avg_actual   = mean([t["actual"] for t in ai_with_data])
avg_saving   = mean([t["saving"] for t in ai_with_data if t["saving"] is not None])
total_saving = (total_est - total_actual) / total_est * 100 if total_est else None

# Bug fix time per type
FE_fix = (bug_ft_by_type.get("FE") or 0) + (bug_ft_by_type.get("Be&Fe") or 0) * 0.5
BE_fix = (bug_ft_by_type.get("BE") or 0) + (bug_ft_by_type.get("Be&Fe") or 0) * 0.5
bug_fix_per_type = {"FE": FE_fix if FE_fix else None, "BE": BE_fix if BE_fix else None}

# By Task Type
type_order = ["SPEC", "API", "BE", "FE", "TC", "IT-API", "IT-FE", "IT", "E2E"]
type_stats = {}
for t in ai_tasks:
    tp = t["type"]
    if tp not in type_stats:
        type_stats[tp] = {"count": 0, "est": [], "actual": [], "saving": [],
                          "conf": [], "pass_first": 0, "reviewed": 0}
    s = type_stats[tp]
    s["count"] += 1
    if t["est"]     is not None and t["actual"] is not None: s["count_data"] = s.get("count_data", 0) + 1
    if t["est"]     is not None: s["est"].append(t["est"])
    if t["actual"]  is not None: s["actual"].append(t["actual"])
    if t["saving"]  is not None: s["saving"].append(t["saving"])
    if t["ai_conf"] is not None: s["conf"].append(t["ai_conf"])
    rr = t["review_res"]
    if "pass" in rr or "fail" in rr or "rework" in rr:
        s["reviewed"] += 1
        if "pass_first" in rr: s["pass_first"] += 1

# ── 4. Build CR Tasks section ────────────────────────────────────────────────
cr_section = ""
if cr_tasks:
    cr_done  = sum(1 for t in cr_tasks if is_done(t["status"]))
    cr_total = len(cr_tasks)
    cr_pct   = cr_done / cr_total * 100 if cr_total else 0
    cr_rows  = []
    for t in cr_tasks:
        cr_rows.append(
            f"| {t['cr_id']} | {t['id']} | {t['type']} | {t['status']} | {t['reviewer']} |"
        )
    cr_section = "\n".join([
        f"## CR Tasks in Sprint {N}",
        "",
        "```text",
        f"CRs:  {bar(cr_pct)}  {cr_pct:.0f}% ({cr_done}/{cr_total} CR tasks done)",
        "```",
        "",
        "| CR ID | Task ID | Type | Status | Reviewer |",
        "| --- | --- | --- | --- | --- |",
        *cr_rows,
    ])

# ── 5. Build US sections ──────────────────────────────────────────────────────

# --- Progress Dashboard ---
us_lines = []
for us_id in sorted(us_map.keys()):
    us      = us_map[us_id]
    ud      = sum(1 for t in us["tasks"] if is_done(t["status"]))
    usk     = sum(1 for t in us["tasks"] if is_skipped(t["status"]))
    ut      = len(us["tasks"]) - usk
    up      = ud / ut * 100 if ut else 0
    label   = f"{us_id}  ({us['name']}):"
    us_lines.append(f"{label:<45} {bar(up)}  {up:.0f}%  ({ud}/{ut})")

progress_section = "\n".join([
    "## Progress Dashboard",
    "",
    "```text",
    f"Overall:  {bar(overall_pct)}  {overall_pct:.0f}% ({done_count}/{active_tasks} tasks done"
    + (f", {skipped_count} skipped)" if skipped_count else ")"),
    f"Status:   {'✅ Sprint Done' if done_count + skipped_count == total_tasks else '🔄 In Progress'}",
    "```",
    "",
    "### By User Story",
    "",
    "```text",
    *us_lines,
    "```",
    "",
    "### Task Summary",
    "",
    "| Status | Count | % |",
    "| --- | --- | --- |",
    f"| ✔️ Done | {done_count} | {done_count/total_tasks*100:.0f}% |",
    f"| 👀 Review | {review_count} | {review_count/total_tasks*100:.0f}% |",
    f"| 🔄 In Progress | {ip_count} | {ip_count/total_tasks*100:.0f}% |",
    f"| 🆕 New | {new_count} | {new_count/total_tasks*100:.0f}% |",
    f"| 🚫 Blocked | {blocked_count} | {blocked_count/total_tasks*100:.0f}% |",
    *([f"| ⏭️ Skipped | {skipped_count} | {skipped_count/total_tasks*100:.0f}% |"] if skipped_count else []),
    f"| **Total** | **{total_tasks}** | 100% |",
])

# --- Bug time string ---
bug_time_str = None
if bug_total:
    if bug_total_ft is not None:
        parts = [f"{tp}: {fmt_h(bug_ft_by_type[tp])}" for tp in ["FE","BE","Be&Fe"] if bug_ft_by_type.get(tp)]
        bug_time_str = fmt_h(bug_total_ft) + (f" ({' | '.join(parts)})" if parts else "")
        if bug_no_ft: bug_time_str += f" — {bug_no_ft} bugs chưa có fix time"
    else:
        bug_time_str = f"- ({bug_total} bugs: {bug_review} review, {bug_new} new — chưa có fix time)"

# --- Type table rows ---
type_rows = []
for tp in type_order:
    s = type_stats.get(tp)
    if not s: continue
    avg_e      = mean(s["est"])
    avg_a_base = mean(s["actual"])
    fix_h      = bug_fix_per_type.get(tp)
    if avg_a_base is not None and fix_h:
        cnt   = len(s["actual"])
        avg_a = avg_a_base + fix_h / cnt if cnt else avg_a_base
        a_str = f"{avg_a:.1f}h (incl. {fmt_h(fix_h)} fix bugs)"
        sv    = (avg_e - avg_a) / avg_e * 100 if avg_e else None
    else:
        avg_a = avg_a_base
        a_str = h_str(avg_a)
        sv    = mean(s["saving"])
    conf      = mean(s["conf"])
    pass_rate = s["pass_first"] / s["reviewed"] * 100 if s["reviewed"] else None
    calib     = conf - pass_rate if (conf and pass_rate is not None) else None
    calib_s   = f"{calib:+.0f}%" if calib is not None else "-"
    data_count = s.get("count_data", 0)
    if data_count == 0: continue
    type_rows.append(
        f"| {tp} | {data_count} | {h_str(avg_e)} | {a_str} "
        f"| {pct_str(sv)} | {pct_str(conf, 0)} | {pct_str(pass_rate, 0)} | {calib_s} |"
    )

ai_prod_lines = [
    "## AI Productivity",
    "",
    "### Sprint Summary — AI-assisted only",
    "",
    "| Metric | Value |",
    "| --- | --- |",
    f"| AI tasks total | {len(ai_tasks)} ({total_tasks} total − {len(manual_tasks)} Manual) |",
    f"| AI tasks with data | {len(ai_with_data)} |",
    f"| Avg Est (h) — Traditional | {h_str(avg_est)} |",
    f"| Avg Actual (h) — With AI | {h_str(avg_actual)} |",
]
if bug_time_str:
    ai_prod_lines.append(f"| Time Fix Bugs | {bug_time_str} |")
ai_prod_lines += [
    f"| **Avg Saving %** | **{pct_str(avg_saving)}** |",
    f"| Total Est (h) — Traditional | {fmt_h(total_est)} |",
    f"| Total Actual (h) — With AI | {fmt_h(total_actual)} (incl. fix bugs) |",
    f"| **Total Saving %** | **{pct_str(total_saving)}** |",
    "",
    "### Manual Tasks Summary",
    "",
    "| Metric | Value |",
    "| --- | --- |",
    f"| Manual tasks total | {len(manual_tasks)}"
    + (f" _({manual_skipped} skipped)_ |" if manual_skipped else " |"),
    f"| Manual tasks completed | {manual_done}/{len(manual_tasks) - manual_skipped} |",
    "| Note | Saving % = N/A (manual only) |",
    "",
    "### By Task Type (AI tasks only)",
    "",
    "| Type | Count (AI) | Avg Est (h) | Avg Actual (h) | Avg Saving % | Avg AI Confidence % | Pass Rate % | Calibration Gap |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    *type_rows,
]
ai_prod_section = "\n".join(ai_prod_lines)

# --- Review Queue ---
rq_rows = []
for t in review_tasks:
    conf_s = f"{t['ai_conf']:.0f}%" if t["ai_conf"] is not None else "N/A"
    rq_rows.append(f"| {t['id']} | {t['task'][:30]} | {t['type']} | {conf_s} | {t['reviewer']} | {t['started']} | - |")
review_section = "\n".join([
    "## Review Queue",
    "",
    "| ID | Task | Type | AI Confidence | Reviewer | Waiting Since | Priority |",
    "| -- | ---- | ---- | ------------- | -------- | ------------- | -------- |",
    *(rq_rows if rq_rows else ["| - | - | - | - | - | - | - |"]),
])

# --- Completed Tasks ---
ct_rows = []
for t in done_tasks:
    conf_s = f"{t['ai_conf']:.0f}%" if t["ai_conf"] is not None else "-"
    sv_s   = pct_str(t["saving"]) if t["saving"] is not None else "-"
    notes  = t["notes"][:40].strip() or "-"
    ct_rows.append(
        f"| {t['id']} | {t['task'][:30]} | {t['type']} | {t['mode']} "
        f"| {t['reviewer']} | {fmt_h(t['est'])} | {fmt_h(t['actual'])} "
        f"| {sv_s} | {conf_s} | {t['review_res']} | {t['completed']} | {notes} |"
    )
completed_section = "\n".join([
    "## Completed Tasks",
    "",
    "| ID | Task | Type | Mode | Reviewer | Est(h) | Actual(h) | Saving% | AI Conf% | Review Result | Completed | Notes |",
    "| -- | ---- | ---- | ---- | -------- | ------ | --------- | ------- | -------- | ------------- | --------- | ----- |",
    *(ct_rows if ct_rows else ["| - | - | - | - | - | - | - | - | - | - | - | - |"]),
])

# ── 5. Preserve Daily Log + append today ─────────────────────────────────────
daily_log = "\n".join([
    "## Daily Status Log",
    "",
    "| Date       | Completed | Moved to Review | Notes |",
    "| ---------- | --------- | --------------- | ----- |",
])
log_action = "appended"

if os.path.exists(TRACK_FILE):
    with open(TRACK_FILE) as f:
        existing = f.read()
    log_m = re.search(r"(## Daily Status Log[\s\S]*)", existing)
    if log_m:
        raw_log = log_m.group(1).rstrip()
        # Normalize to compact style — strip cell padding from old aligned entries
        clean = []
        for ln in raw_log.split("\n"):
            if re.match(r'^\| Date', ln, re.IGNORECASE):
                clean.append("| Date | Completed | Moved to Review | Notes |")
            elif re.match(r'^\|[-| ]+\|', ln):
                clean.append("| --- | --- | --- | --- |")
            elif re.match(r'^\| \d{4}-', ln):
                cells = [c.strip() for c in ln.split("|")]
                cells = [c for c in cells if c != ""]
                if len(cells) == 4:
                    clean.append(f"| {cells[0]} | {cells[1]} | {cells[2]} | {cells[3]} |")
                else:
                    clean.append(ln)
            else:
                clean.append(ln)
        daily_log = "\n".join(clean)

if f"| {TODAY}" not in daily_log:
    ct_ids = ", ".join(t["id"] for t in done_tasks if t["completed"] == TODAY) or "-"
    rv_ids = ", ".join(t["id"] for t in review_tasks if t["started"] == TODAY) or "-"
    daily_log += f"\n| {TODAY} | {ct_ids} | {rv_ids} | auto-log |"
else:
    log_action = "already exists"

# ── 5c. Skipped Tasks section ─────────────────────────────────────────────────
skipped_tasks = [t for t in tasks if is_skipped(t["status"])]
skipped_section = ""
if skipped_tasks:
    sk_rows = [
        f"| {t['id']} | {t['task'][:32]} | {t['type']} | {t['mode']} | {fmt_h(t['est'])} | {t['notes'][:110].strip()} |"
        for t in skipped_tasks
    ]
    skipped_section = "\n".join([
        "## Skipped Tasks",
        "",
        "> Cố ý không làm — loại khỏi mẫu số tiến độ, giữ lại để không mất dấu vết là đã được plan.",
        "",
        "| ID | Task | Type | Mode | Est(h) | Lý do |",
        "| -- | ---- | ---- | ---- | ------ | ----- |",
        *sk_rows,
    ])

# ── 6. Write file ─────────────────────────────────────────────────────────────
# Giữ nguyên tên project ở H1 nếu file đã tồn tại — đừng ghi đè bằng hằng số.
PROJECT = "NutriAITracker"
if os.path.exists(TRACK_FILE):
    title_m = re.search(r"^# Sprint \d+ Tracking — (.+)$", open(TRACK_FILE).read(), re.MULTILINE)
    if title_m: PROJECT = title_m.group(1).strip()

sections = [
    f"# Sprint {N} Tracking — {PROJECT}",
    f"> Generated by `/tracking {SPRINT}` | Last run: {TODAY}",
    "---",
    progress_section,
    "---",
    ai_prod_section,
    "---",
    f"## All Tasks Status\n\n> Xem chi tiết: `{TASKS_DIR}/`",
    "---",
]
if cr_section:
    sections += [cr_section, "---"]
sections += [
    review_section,
    "---",
    completed_section,
    "---",
]
if skipped_section:
    sections += [skipped_section, "---"]
sections += [daily_log]
with open(TRACK_FILE, "w") as f:
    f.write("\n\n".join(sections) + "\n")

# ── 7. Compact output ─────────────────────────────────────────────────────────
print(f"\n✅ /tracking {SPRINT} — {TODAY}")
print(f"   US: {done_count}/{active_tasks} done ({overall_pct:.0f}%) | 👀 {review_count} | 🆕 {new_count} | 🚫 {blocked_count}"
      + (f" | ⏭️ {skipped_count} skipped" if skipped_count else ""))
if cr_tasks:
    cr_done_c = sum(1 for t in cr_tasks if is_done(t["status"]))
    print(f"   CRs: {cr_done_c}/{len(cr_tasks)} done | {len(set(t['cr_id'] for t in cr_tasks))} CRs in sprint")
if bug_total:
    print(f"   Bugs: {bug_total} total | {bug_review} 👀 | {bug_new} 🆕 | fix time: {fmt_h(bug_total_ft)}")
print(f"   AI Saving: avg {pct_str(avg_saving)} | total {pct_str(total_saving)}")
print(f"   Daily Log: {log_action} | File: {TRACK_FILE}")
print()
for us_id in sorted(us_map.keys()):
    us  = us_map[us_id]
    ud  = sum(1 for t in us["tasks"] if is_done(t["status"]))
    ut  = len(us["tasks"]) - sum(1 for t in us["tasks"] if is_skipped(t["status"]))
    up  = ud / ut * 100 if ut else 0
    tag = " ✅" if ud == ut else ""
    print(f"   {us_id}: {ud}/{ut} ({up:.0f}%){tag}")
PYEOF
````

## Lưu ý kỹ thuật

- **1 script duy nhất**: `glob` đọc tất cả us-tasks → tính toán → ghi file → in compact output.
- **Bug file**: chỉ parse block `## Summary`, không scan toàn bộ file.
- **Status normalize**: `is_done()` xử lý cả `✅ done` lẫn `✔️ done`.
- **Skipped**: task `⏭️ skipped` (cố ý không làm) bị **loại khỏi mẫu số** tiến độ — `overall_pct = done / (total − skipped)`, và `✅ Sprint Done` khi `done + skipped == total`. Vẫn giữ trong `total_tasks` và có dòng riêng ở Task Summary để không mất dấu vết là chúng đã được plan. Không ảnh hưởng số liệu saving: task skipped không có Actual nên tự động rơi khỏi `ai_with_data`.
- **f-string an toàn**: không dùng nested f-string với escaped quotes — dùng list append + `"\n".join()`.
- **Daily Log**: preserve bằng regex, chỉ append row hôm nay nếu chưa có.
- **Output**: ~15 dòng compact, user mở file để xem full dashboard.
