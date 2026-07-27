---
name: refresh-summary
description: "Đọc dữ liệu từ tất cả sprint tracking và cập nhật AI Productivity summary trong product-backlog. Use when PM muốn sync số liệu AI Productivity từ tất cả sprint sang backlog."
argument-hint: ""
---

# Refresh Summary

Đọc dữ liệu từ **tất cả sprint tracking files** và Design Basic, sau đó cập nhật AI Productivity summary trong `product-backlog.md`.

## Quy trình — chạy 1 Python script duy nhất

```bash
python3 << 'PYEOF'
import re, glob, sys
from datetime import date

TODAY = str(date.today())

tracking_files = sorted(glob.glob("docs/tasks/sprint-*/sprint-*-tracking.md"))
basic_file    = "docs/tasks/basic-design/basic-design-tracking.md"
backlog_file  = "docs/tasks/product-backlog.md"

for f in [basic_file, backlog_file]:
    try: open(f)
    except FileNotFoundError: print(f"❌ {f} không tìm thấy"); sys.exit(1)
if not tracking_files:
    print("❌ Không tìm thấy sprint tracking files"); sys.exit(1)

# ── Helpers ────────────────────────────────────────────────────────────────────
def parse_h(s):
    s = re.sub(r'_\(incl\..*?\)_', '', str(s)).strip()
    if s in ('-', '', 'None'): return None
    if re.match(r'^\d+(?:\.\d+)?$', s): return float(s)
    h = re.search(r'(\d+(?:\.\d+)?)\s*h', s)
    m = re.search(r'(\d+)\s*m\b', s)
    if not h and not m: return None
    return (float(h.group(1)) if h else 0.0) + (int(m.group(1)) / 60.0 if m else 0.0)

def parse_h_fix(s):
    """Returns (actual_h, fix_h) — extracts _(incl. Xh fix bugs)_ annotation."""
    s = str(s).strip()
    fix_m = re.search(r'_\(incl\.\s*([\d.]+h(?:\d+m)?|\d+m)\s*fix bugs\)_', s)
    fix_h = parse_h(fix_m.group(1)) if fix_m else None
    return parse_h(s), fix_h

def fmt_h(v):
    """Format hours as decimal (e.g., 8.8h)"""
    if v is None: return '-'
    if v == int(v): return f"{int(v)}h"
    return f"{v:.1f}h"

def fmt_md_mm(hours):
    """Format hours as md ~ mm"""
    if hours is None: return '-'
    md = hours / 8
    mm = md / 20
    return f"{md:.1f} md ~ {mm:.1f} mm"

def parse_pct(s):
    m = re.search(r'([+-]?\d+(?:\.\d+)?)\s*%', str(s))
    return float(m.group(1)) if m else None

def fmt_pct(v):
    if v is None: return '-'
    return f"{v:.1f}%".replace('.0%', '%')

# ── 1. Parse sprint tracking files ────────────────────────────────────────────
TYPES = ('SPEC', 'API', 'BE', 'FE', 'TC', 'IT-API', 'IT-FE')

sprint_types = {}
sprint_totals = {}  # sprint → {total_est, total_actual, fix_bugs}

for f in tracking_files:
    sprint = re.search(r'(sprint-\d+)', f).group(1)
    content = open(f).read()

    # Parse Total Est and Total Actual rows directly
    total_est_m = re.search(r'\| Total Est \(h\) — Traditional\s*\|\s*([^|]+)\|', content)
    total_act_m = re.search(r'\| Total Actual \(h\) — With AI\s*\|\s*([^|]+)\|', content)
    fix_bugs_m = re.search(r'\| Time Fix Bugs\s*\|\s*([^|]+)\|', content)

    sprint_totals[sprint] = {
        'total_est': parse_h(total_est_m.group(1)) if total_est_m else 0,
        'total_actual': parse_h(total_act_m.group(1)) if total_act_m else 0,
        'fix_bugs': parse_h(fix_bugs_m.group(1)) if fix_bugs_m else 0,
    }
    # Handle None values
    for k in sprint_totals[sprint]:
        if sprint_totals[sprint][k] is None:
            sprint_totals[sprint][k] = 0

    # Parse By Task Type table for avg values
    rows = {}
    in_tbl = False
    for line in content.split('\n'):
        if '| Type |' in line and 'Count' in line:
            in_tbl = True; continue
        if in_tbl:
            if line.startswith('| ---') or line.startswith('|---'): continue
            if not line.startswith('|'): in_tbl = False; continue
            p = [x.strip() for x in line.split('|')]
            if len(p) < 9 or p[1] not in TYPES: continue
            try: count = int(p[2])
            except ValueError: continue
            actual_h, fix_h = parse_h_fix(p[4])
            rows[p[1]] = {
                'count': count, 'est': parse_h(p[3]),
                'actual': actual_h, 'fix_h': fix_h,
                'saving': parse_pct(p[5]), 'ai_conf': parse_pct(p[6]), 'pass_rate': parse_pct(p[7]),
            }
    sprint_types[sprint] = rows

# ── 2. Parse basic-design-tracking.md ────────────────────────────────────────
# Header so khớp phải chịu được cả em-dash (—) lẫn hyphen (-): file thật dùng hyphen,
# nếu so khớp cứng bằng em-dash thì toàn bộ Design Basic bị bỏ im lặng.
def norm_dash(s): return s.replace('—', '-').replace('–', '-')

ART_HEADER   = norm_dash("| ID | Artifact | Type | Est (h) - Traditional | Actual (h) - With AI | Saving % | Notes |")
CALIB_HEADER = "| ID | Artifact | AI Confidence % | Review Result | Accurate? |"

bc_lines = open(basic_file).read().split('\n')
artifacts, basic_calib = [], []
in_art = in_cal = False

for line in bc_lines:
    if ART_HEADER in norm_dash(line): in_art = True; in_cal = False; continue
    if CALIB_HEADER in line: in_cal = True; in_art = False; continue
    if not line.startswith('|'):
        if in_art: in_art = False
        if in_cal: in_cal = False
        continue
    p = [x.strip() for x in line.split('|')]
    if not p[1].startswith('DP-'): continue
    if in_art and len(p) >= 8:
        est = parse_h(p[4]); actual = parse_h(p[5])
        if est is not None: artifacts.append({'est': est, 'actual': actual, 'saving': parse_pct(p[6])})
    if in_cal and len(p) >= 6:
        ai_conf = parse_pct(p[3]); result = p[4]
        if ai_conf is not None and result not in ('-', ''):
            basic_calib.append({'ai_conf': ai_conf, 'pass': result == 'pass_first'})

# ── 3. Read product-backlog.md — preserve Why? and Calibration comments ───────
backlog_raw   = open(backlog_file).read()
backlog_lines = backlog_raw.split('\n')

why_map = {}; calib_map = {}; section = None
status_count = dict.fromkeys(['done', 'in_sprint', 'ready', 'blocked', 'not_started'], 0)
in_backlog = False

for line in backlog_lines:
    if '### By Task Type' in line:                section = 'by_type'; continue
    if '### AI Calibration by Task Type' in line: section = 'calib';   continue
    if line.startswith('##') or line == '---':    section = None
    if '## Backlog' in line: in_backlog = True; continue
    # Chỉ đếm status trong bảng Backlog chính. Các bảng phái sinh bên dưới
    # (Ready to pick / In Sprint / Completed) cũng bắt đầu bằng `| N |` và có thể
    # nhắc tới emoji status trong phần ghi chú → phải tắt cờ ở heading kế tiếp.
    if in_backlog and line.startswith('#'): in_backlog = False
    if in_backlog and re.match(r'^\|\s*\d+\s*\|', line):
        if '✔️ done'          in line: status_count['done'] += 1
        elif '🔄 in-sprint'   in line: status_count['in_sprint'] += 1
        elif '🆕 ready'       in line: status_count['ready'] += 1
        elif '🚫 blocked'     in line: status_count['blocked'] += 1
        elif '📋 not started' in line: status_count['not_started'] += 1
        continue
    if not line.startswith('|'): continue
    p = [x.strip() for x in line.split('|')]
    t = p[1] if len(p) > 1 else ''
    if t not in ('Design Basic', 'SPEC', 'API', 'BE', 'FE', 'TC'): continue
    if section == 'by_type' and len(p) >= 7: why_map[t]   = p[6]
    if section == 'calib'   and len(p) >= 5: calib_map[t] = p[4]

total_us = sum(status_count.values())

# ── 4. Aggregate ───────────────────────────────────────────────────────────────
def agg_type(t):
    count = total_est = total_act = conf_w = pass_w = 0
    has_conf = has_pass = 0
    for rows in sprint_types.values():
        r = rows.get(t)
        if not r or r['est'] is None: continue
        count += r['count']; total_est += r['count'] * r['est']; total_act += r['count'] * r['actual']
        if r['ai_conf']   is not None: conf_w += r['count'] * r['ai_conf'];   has_conf += r['count']
        if r['pass_rate'] is not None: pass_w += r['count'] * r['pass_rate']; has_pass += r['count']
    if count == 0: return None
    ai_conf   = conf_w / has_conf   if has_conf else None
    pass_rate = pass_w / has_pass   if has_pass else None
    saving    = (total_est - total_act) / total_est * 100 if total_est else None
    calib_gap = (ai_conf - pass_rate) if ai_conf is not None and pass_rate is not None else None
    return {'count': count, 'total_est': total_est, 'total_act': total_act,
            'avg_est': total_est / count, 'avg_act': total_act / count, 'saving': saving,
            'ai_conf': ai_conf, 'pass_rate': pass_rate, 'calib_gap': calib_gap}

type_aggs = {t: agg_type(t) for t in TYPES}

# Design Basic aggregate
db_count = len(artifacts)
if db_count:
    db_te = sum(a['est']    for a in artifacts)
    db_ta = sum(a['actual'] for a in artifacts)
    db_ai_conf   = sum(c['ai_conf'] for c in basic_calib) / len(basic_calib) if basic_calib else None
    db_pass_rate = sum(1 for c in basic_calib if c['pass']) / len(basic_calib) * 100 if basic_calib else None
    db_calib_gap = (db_ai_conf - db_pass_rate) if db_ai_conf is not None and db_pass_rate is not None else None
    db_agg = {'count': db_count, 'total_est': db_te, 'total_act': db_ta,
              'avg_est': db_te / db_count, 'avg_act': db_ta / db_count,
              'saving': (db_te - db_ta) / db_te * 100,
              'ai_conf': db_ai_conf, 'pass_rate': db_pass_rate, 'calib_gap': db_calib_gap}
else:
    db_agg = None
    db_te = db_ta = 0; db_count = 0

# Grand totals — sum from sprint tracking Total Est/Actual rows
sprint_total_est = sum(s['total_est'] for s in sprint_totals.values())
sprint_total_act = sum(s['total_actual'] for s in sprint_totals.values())
fix_total        = sum(s['fix_bugs'] for s in sprint_totals.values())
sprint_count     = sum(a['count'] for a in type_aggs.values() if a)
grand_count      = sprint_count + db_count
grand_total_est  = sprint_total_est + db_te
grand_total_act  = sprint_total_act + db_ta
grand_saving     = (grand_total_est - grand_total_act) / grand_total_est * 100 if grand_total_est else 0
grand_avg_est    = grand_total_est / grand_count if grand_count else 0
grand_avg_act    = grand_total_act / grand_count if grand_count else 0
saving_vals      = [a['saving'] for a in type_aggs.values() if a and a['saving'] is not None]
if db_agg: saving_vals.append(db_agg['saving'])
grand_avg_saving = sum(saving_vals) / len(saving_vals) if saving_vals else 0

# Sprint counts for header line
def sprint_task_count(rows): return sum(r['count'] for r in rows.values() if r.get('est') is not None)
header_parts = [f"Sprint {s.replace('sprint-', '')} ({sprint_task_count(rows)} tasks)"
                for s, rows in sprint_types.items()]
if db_agg: header_parts.append(f"Design Basic ({db_count} artifacts)")
header_line = f"> Last updated: {TODAY} — {' + '.join(header_parts)} = {grand_count} items"

# ── 5. Build output sections ───────────────────────────────────────────────────
def fmt_calib_gap(t, gap):
    if gap is None: return '-'
    sign = '+' if gap > 0 else ''
    val = f"{sign}{gap:.1f}%".replace('.0%', '%')
    existing = calib_map.get(t, '')
    comment_m = re.search(r'\(([^)]+)\)', existing)
    if comment_m: return f"{val} ({comment_m.group(1)})"
    if abs(gap) <= 2: return f"{val} (calibration tốt)"
    return f"{val} ({'AI overconfident' if gap > 0 else 'AI underconfident'})"

def fmt_avg_act_col(t, avg_act_h):
    return fmt_h(avg_act_h)

# Summary table row
sc = status_count
summary_row = f"| {total_us} | {sc['done']} | {sc['in_sprint']} | {sc['ready']} | {sc['blocked']} | {sc['not_started']} |"

# Metric table — decimal hours, md ~ mm format
metric_lines = [
    "| Metric | Value |", "| --- | --- |",
    f"| Avg Est (h) — Traditional | {fmt_h(grand_avg_est)} |",
    f"| Avg Actual (h) — With AI | {fmt_h(grand_avg_act)} |",
]
if fix_total: metric_lines.append(f"| Time Fix Bugs | {fmt_h(fix_total)} |")
metric_lines += [
    f"| **Avg Saving %** | **{fmt_pct(grand_avg_saving)}** |",
    f"| Total Est — Traditional | {fmt_md_mm(grand_total_est)} |",
    f"| Total Actual — With AI | {fmt_md_mm(grand_total_act)} |",
    f"| **Total Saving %** | **{fmt_pct(grand_saving)}** |",
]

# By Task Type table
bt_lines = [
    "| Type | Count | Avg Est (h) — Traditional | Avg Actual (h) — With AI | Avg Saving % | Why? |",
    "| --- | --- | --- | --- | --- | --- |",
]
if db_agg:
    why = why_map.get('Design Basic', 'Saving cao — tài liệu rule-based có cấu trúc rõ.')
    bt_lines.append(f"| Design Basic | {db_agg['count']} | {fmt_h(db_agg['avg_est'])} | {fmt_h(db_agg['avg_act'])} | {fmt_pct(db_agg['saving'])} | {why} |")
for t in TYPES:
    a = type_aggs.get(t)
    if not a: continue
    bt_lines.append(f"| {t} | {a['count']} | {fmt_h(a['avg_est'])} | {fmt_avg_act_col(t, a['avg_act'])} | {fmt_pct(a['saving'])} | {why_map.get(t, '-')} |")

# AI Calibration table
cal_lines = [
    "| Type | Avg AI Confidence % | Pass Rate % | Calibration Gap |",
    "| --- | --- | --- | --- |",
]
if db_agg and db_agg['ai_conf'] is not None:
    cal_lines.append(f"| Design Basic | {fmt_pct(db_agg['ai_conf'])} | {fmt_pct(db_agg['pass_rate'])} | {fmt_calib_gap('Design Basic', db_agg['calib_gap'])} |")
for t in TYPES:
    a = type_aggs.get(t)
    if not a or a['ai_conf'] is None: continue
    cal_lines.append(f"| {t} | {fmt_pct(a['ai_conf'])} | {fmt_pct(a['pass_rate'])} | {fmt_calib_gap(t, a['calib_gap'])} |")

# ── 6. Build new Summary section & write ──────────────────────────────────────
new_summary = "\n".join([
    "## Summary",
    "",
    "| Total | ✔️ Done | 🔄 In Sprint | 🆕 Ready | 🚫 Blocked | 📋 Not Started |",
    "| --- | --- | --- | --- | --- | --- |",
    summary_row,
    "",
    "### AI Productivity _(Tất cả sprint completed tasks + Design Basic artifacts có data)_",
    "",
    header_line,
    "",
    "\n".join(metric_lines),
    "",
    "### By Task Type",
    "",
    "\n".join(bt_lines),
    "",
    "### AI Calibration by Task Type",
    "",
    "\n".join(cal_lines),
    "",
])

new_content = re.sub(
    r'## Summary\n[\s\S]*?(?=\n---\n\n## Backlog)',
    new_summary,
    backlog_raw,
    count=1
)

with open(backlog_file, 'w') as f:
    f.write(new_content)

# ── 7. Print result ────────────────────────────────────────────────────────────
print(f"\n✅ refresh-summary hoàn tất — {', '.join(sprint_types.keys())} + Design Basic")
print(f"\nproduct-backlog updated:")
print(f"  Total Saving %: {fmt_pct(grand_saving)} | Avg Saving %: {fmt_pct(grand_avg_saving)}")
if fix_total: print(f"  Time Fix Bugs: {fix_str}")
types_str = ' | '.join(f"{t}({type_aggs[t]['count']})" for t in TYPES if type_aggs.get(t))
if db_agg: types_str = f"Design Basic({db_count}) | " + types_str
print(f"  By Task Type: {types_str}")
PYEOF
```

## Output

Chỉ hiển thị output từ script. Không thêm text.

## Lưu ý kỹ thuật

- **Total Est/Actual**: Đọc trực tiếp từ dòng `| Total Est (h) — Traditional |` và `| Total Actual (h) — With AI |` của mỗi sprint tracking, rồi cộng tổng.
- **Format số**: Decimal hours (8.8h thay vì 8h48m), md ~ mm cho Total Est/Actual.
- **Preserve Why? & Calibration comments**: Đọc từ product-backlog hiện tại trước khi overwrite — chỉ cập nhật số liệu, giữ nguyên text comment.
- **Design Basic raw numbers**: Cột Est/Actual là số thuần (`10`, `4`) không có đơn vị `h` — `parse_h` xử lý via regex `^\d+(?:\.\d+)?$` → return `float`.
- **Section regex**: `re.sub(r'## Summary\n[\s\S]*?(?=\n---\n\n## Backlog)', ...)` — non-greedy match đến boundary `---\n\n## Backlog`, giữ nguyên phần Backlog.
