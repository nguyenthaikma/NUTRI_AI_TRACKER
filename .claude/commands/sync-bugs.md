---
name: sync-bugs
description: "Sync trạng thái bugs từ GitHub Issues về sprint bug file. Use when QC muốn cập nhật status bugs đã được dev fix trên GitHub."
argument-hint: "sprint-N"
---

# Sync Bugs

Sync status bugs cho `$ARGUMENTS` từ GitHub Issues về sprint bug file.

**Nếu không có argument** → báo lỗi:

```text
Cú pháp: /sync-bugs sprint-N
Ví dụ:   /sync-bugs sprint-2
```

## Quy trình — chạy 1 Python script duy nhất

Chạy script dưới đây với `SPRINT=$ARGUMENTS` (vd: `sprint-2`). Script tự xử lý toàn bộ: đọc file → gọi GitHub → update rows → tính summary → ghi file → in kết quả.

```bash
python3 << 'PYEOF'
import re, json, subprocess, sys

SPRINT = "$ARGUMENTS"
if not SPRINT:
    print("Cú pháp: /sync-bugs sprint-N"); sys.exit(1)

N = SPRINT.replace("sprint-", "")
BUG_FILE = f"docs/tasks/{SPRINT}/{SPRINT}-bugs.md"

# ── 1. Đọc file ──────────────────────────────────────────────────────────────
try:
    with open(BUG_FILE) as f:
        raw = f.read()
except FileNotFoundError:
    print(f"Không tìm thấy bug file cho {SPRINT}."); sys.exit(1)

lines = raw.split("\n")

# ── 2. Parse bugs ─────────────────────────────────────────────────────────────
def parse_minutes(t):
    t = t.strip()
    if t in ("-", ""): return None
    total = 0
    h = re.search(r"(\d+(?:\.\d+)?)\s*(?:h|giờ)", t)
    m = re.search(r"(\d+)\s*(?:m\b|phút)", t)
    if h:
        hv = float(h.group(1))
        total += int(hv) * 60 + round((hv % 1) * 60)
    if m: total += int(m.group(1))
    return total  # None only if no pattern found; 0 is valid

def fmt(mins):
    if mins is None: return "-"
    h, m = divmod(int(mins), 60)
    if h and m: return f"{h}h{m}m"
    if h: return f"{h}h"
    return f"{m}m"

bugs = []
for i, line in enumerate(lines):
    if not line.startswith("| BUG-"): continue
    p = [x.strip() for x in line.split("|")]
    if len(p) < 15: continue
    issue_match = re.search(r'issues/(\d+)', p[14])
    bugs.append({
        "line_idx": i,
        "id":      p[1],
        "type":    p[4],
        "desc":    p[5][:60],
        "status":  p[9],
        "fix_time":p[10],
        "issue":   int(issue_match.group(1)) if issue_match else None,
    })

if not any(b["issue"] for b in bugs):
    print(f"ℹ️  Không có bug nào có GitHub Issue link trong {SPRINT}."); sys.exit(0)

# ── 3. Phân loại ──────────────────────────────────────────────────────────────
check_state    = [b for b in bugs if b["issue"] and b["status"] in ("🆕 new","🔄 in_progress","🔄 reopen")]
comment_only   = [b for b in bugs if b["issue"] and b["status"] == "👀 review" and b["fix_time"] == "-"]
skipped        = [b for b in bugs if b["status"] == "✔️ done" or (b["status"] == "👀 review" and b["fix_time"] != "-")]

# ── 4. GitHub Phase 1 — batch check state ─────────────────────────────────────
state_map = {}
if check_state:
    raw_issues = subprocess.run(
        ["gh", "issue", "list", "--state", "all", "--limit", "300", "--json", "number,state,closedAt"],
        capture_output=True, text=True
    ).stdout
    for d in json.loads(raw_issues):
        state_map[d["number"]] = {"state": d["state"], "closedAt": (d["closedAt"] or "")[:10]}

# Separate closed vs open
newly_closed = [b for b in check_state if state_map.get(b["issue"], {}).get("state") == "CLOSED"]
still_open   = [b for b in check_state if state_map.get(b["issue"], {}).get("state") != "CLOSED"]

# ── 5. GitHub Phase 2 — batch fetch comments via GraphQL ──────────────────────
need_comments = newly_closed + comment_only
comment_map   = {}   # issue_number → last comment body

if need_comments:
    # NOTE: thay YOUR_GITHUB_ORG / YOUR_GITHUB_REPO bằng repo GitHub của bạn
    # Build GraphQL query with aliases
    aliases = "\n".join(
        f'  i{b["issue"]}: issue(number: {b["issue"]}) {{ comments(last: 1) {{ nodes {{ body }} }} }}'
        for b in need_comments
    )
    gql = f'{{"query": "{{ repository(owner: \\"YOUR_GITHUB_ORG\\", name: \\"YOUR_GITHUB_REPO\\") {{ {aliases} }} }}"}}'
    # Use gh api graphql
    result = subprocess.run(
        ["gh", "api", "graphql", "-f", f"query={{ repository(owner: \"YOUR_GITHUB_ORG\", name: \"YOUR_GITHUB_REPO\") {{ {' '.join(f'i{b[\"issue\"]}: issue(number: {b[\"issue\"]}) {{ comments(last: 1) {{ nodes {{ body }} }} }}' for b in need_comments)} }} }}"],
        capture_output=True, text=True
    )
    if result.returncode == 0:
        gql_data = json.loads(result.stdout).get("data", {}).get("repository", {})
        for b in need_comments:
            key = f"i{b['issue']}"
            nodes = gql_data.get(key, {}).get("comments", {}).get("nodes", [])
            comment_map[b["issue"]] = nodes[-1]["body"] if nodes else ""
    else:
        # Fallback: individual calls if GraphQL fails
        for b in need_comments:
            r = subprocess.run(["gh", "issue", "view", str(b["issue"]), "--json", "comments", "--jq", ".comments[-1].body // \"\""],
                capture_output=True, text=True)
            comment_map[b["issue"]] = r.stdout.strip()

# ── 6. Parse fix time từ comments ─────────────────────────────────────────────
def parse_fix_time_from_comment(body, bug_type):
    if not body: return None, None, None
    # Be&Fe breakdown
    if bug_type == "Be&Fe":
        be_m = re.search(r'(?i)be:\s*(\d+(?:\.\d+)?)\s*(?:h|giờ)?(?:\s*(\d+)\s*m)?', body)
        fe_m = re.search(r'(?i)fe:\s*(\d+(?:\.\d+)?)\s*(?:h|giờ)?(?:\s*(\d+)\s*m)?', body)
        if be_m or fe_m:
            def parse_be_fe(m):
                if not m: return 0
                h_val = float(m.group(1)) if m.group(1) else 0
                m_val = int(m.group(2)) if m.lastindex >= 2 and m.group(2) else 0
                return int(h_val)*60 + round((h_val%1)*60) + m_val
            be_min = parse_be_fe(be_m)
            fe_min = parse_be_fe(fe_m)
            total = be_min + fe_min
            return (fmt(total) if total else None), be_min, fe_min
    # General: find first time value
    pat = re.search(r'(\d+(?:[.,]\d+)?)\s*(?:h|giờ)(?:\s*(\d+)\s*(?:m\b|phút))?|(\d+)\s*(?:m\b|phút)', body)
    if not pat: return None, None, None
    if pat.group(1):
        hv = float(pat.group(1).replace(",","."))
        mv = int(pat.group(2)) if pat.group(2) else 0
        total = int(hv)*60 + round((hv%1)*60) + mv
    else:
        total = int(pat.group(3))
    return fmt(total), None, None

# ── 7. Build updates ──────────────────────────────────────────────────────────
updates = {}   # line_idx → dict of field changes

# newly_closed → 👀 review
for b in newly_closed:
    closed_at = state_map[b["issue"]]["closedAt"]
    fix_str, _, _ = parse_fix_time_from_comment(comment_map.get(b["issue"], ""), b["type"])
    updates[b["line_idx"]] = {
        "status":   "👀 review",
        "fix_time": fix_str or b["fix_time"],  # keep existing if no comment
        "fixed":    closed_at,
        "retest":   "⏳ pending",
        "bug":      b,
        "fix_parsed": fix_str,
    }

# comment_only → update fix_time only if parsed
for b in comment_only:
    fix_str, _, _ = parse_fix_time_from_comment(comment_map.get(b["issue"], ""), b["type"])
    if fix_str:
        updates[b["line_idx"]] = {"fix_time_only": fix_str, "bug": b}

# ── 8. Apply updates to lines ────────────────────────────────────────────────
def update_row(line, status=None, fix_time=None, fixed=None, retest=None, fix_time_only=None):
    p = line.split("|")
    if len(p) < 15: return line
    if fix_time_only:
        p[10] = f" {fix_time_only} "
    else:
        if status:   p[9]  = f" {status} "
        if fix_time: p[10] = f" {fix_time} "
        if fixed:    p[12] = f" {fixed} "
        if retest:   p[13] = f" {retest} "
    return "|".join(p)

for idx, u in updates.items():
    if "fix_time_only" in u:
        lines[idx] = update_row(lines[idx], fix_time_only=u["fix_time_only"])
    else:
        lines[idx] = update_row(lines[idx],
            status=u["status"], fix_time=u["fix_time"],
            fixed=u["fixed"],   retest=u["retest"])

# ── 9. Recalculate summary ────────────────────────────────────────────────────
status_counts = {}
type_stats = {}
total_ft = 0; has_data = 0; no_data = 0

for line in lines:
    if not line.startswith("| BUG-"): continue
    p = [x.strip() for x in line.split("|")]
    if len(p) < 15: continue
    st = p[9]; tp = p[4]; ft_raw = p[10]
    status_counts[st] = status_counts.get(st, 0) + 1
    if tp not in type_stats: type_stats[tp] = {"total":0,"has":0,"min":0}
    type_stats[tp]["total"] += 1
    ft = parse_minutes(ft_raw)
    if ft is not None:
        type_stats[tp]["has"] += 1
        type_stats[tp]["min"] += ft
        total_ft += ft; has_data += 1
    else:
        no_data += 1

total_bugs = sum(status_counts.values())
review_c = status_counts.get("👀 review", 0)
new_c    = status_counts.get("🆕 new", 0) + status_counts.get("🔄 in_progress", 0) + status_counts.get("🔄 reopen", 0)
done_c   = status_counts.get("✔️ done", 0)

type_rows = ""
for tp in ["FE","BE","Be&Fe","SPEC","API","TC"]:
    s = type_stats.get(tp)
    if not s: continue
    type_rows += f"| {tp:<6}| {s['total']:<6}| {s['has']:<12}| {fmt(s['min']) if s['has'] else '-':<14}|\n"

summary_block = f"""## Summary

| Metric                   | Value                           |
| ------------------------ | ------------------------------- |
| Total bugs               | {total_bugs}                    |
| 👀 review (chờ retest)   | {review_c}                      |
| 🆕 new (chưa fix)        | {new_c}                         |
| ✔️ done                  | {done_c}                        |
| Total fix time (có data) | {fmt(total_ft)} ({has_data}/{total_bugs} bugs có data) |
| Fix time chưa có         | {no_data}                       |

**Theo loại bug:**

| Type   | Total  | Có fix time  | Tổng fix time  |
| ------ | ------ | ------------ | -------------- |
{type_rows}"""

# Replace summary block in content
new_raw = "\n".join(lines)
new_raw = re.sub(r"## Summary\n[\s\S]*?(?=\n---|\Z)", summary_block.rstrip(), new_raw, count=1)

with open(BUG_FILE, "w") as f:
    f.write(new_raw)

# ── 10. Print compact result ──────────────────────────────────────────────────
updated_to_review   = [u for u in updates.values() if "status" in u]
updated_fix_time    = [u for u in updates.values() if "fix_time_only" in u]
no_fix_time_bugs    = [u for u in updated_to_review if not u["fix_parsed"]]

print(f"\n🔄 /sync-bugs {SPRINT}")
print(f"   {total_bugs} bugs | ✅ {len(updated_to_review)} mới → 👀 review | 🔧 {len(updated_fix_time)} cập nhật fix time | ⏸ {len(still_open)} còn open\n")

if updated_to_review:
    print(f"✅ Closed ({len(updated_to_review)}):", ", ".join(u['bug']['id'] for u in updated_to_review))

if still_open:
    print(f"⏸ Còn open ({len(still_open)}):", ", ".join(f"{b['id']}(#{b['issue']})" for b in still_open))

if no_fix_time_bugs:
    print(f"\n⚠️  {len(no_fix_time_bugs)} bugs chưa có fix time (dev chưa comment):")
    for u in no_fix_time_bugs:
        print(f"   {u['bug']['id']} (#{u['bug']['issue']}) — {u['bug']['desc']}")

print(f"\nSummary: {fmt(total_ft)} total | {review_c} 👀 review | {new_c} 🆕 new | {done_c} ✔️ done")
PYEOF
```

## Output

Sau khi script chạy xong, chỉ hiển thị đúng output từ script (compact). Không cần thêm text.

## Lưu ý kỹ thuật

- **GraphQL batch**: Tất cả comments được fetch trong **1 API call** thay vì N calls riêng lẻ.
- **Single script**: Toàn bộ logic đọc → classify → GitHub → update → summary → ghi chạy trong 1 process, không cần nhiều Bash calls.
- **Output ngắn**: Chỉ in tổng + danh sách ID (không in từng dòng chi tiết).
- **Fallback**: Nếu GraphQL thất bại thì tự fallback sang individual `gh issue view` calls.
