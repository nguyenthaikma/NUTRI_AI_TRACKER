#!/bin/bash

# log-ai-run.sh
#
# Tự động ghi log mỗi khi user chạy slash command (ví dụ: /sprint-plan, /execute, /approve...)
# Chạy sau khi Claude kết thúc response (Stop hook).
# Bash thuần — KHÔNG phụ thuộc python/jq.

LOGS_DIR="$CLAUDE_PROJECT_DIR/docs/tasks/logs"
mkdir -p "$LOGS_DIR"

# Tên file theo git username — mỗi người 1 file, không conflict
GIT_USER=$(git -C "$CLAUDE_PROJECT_DIR" config user.name 2>/dev/null | tr ' ' '.' | tr '[:upper:]' '[:lower:]')
GIT_USER=${GIT_USER:-unknown}
LOG_FILE="$LOGS_DIR/ai-run-log-${GIT_USER}.md"

# Tạo header nếu file chưa tồn tại
if [ ! -f "$LOG_FILE" ]; then
  printf '# AI Run Log — %s\n\n| Datetime | Command |\n|----------|---------|\n' "$GIT_USER" > "$LOG_FILE"
fi

# Đọc JSON hook input từ stdin
INPUT=$(cat)

# Bóc transcript_path bằng sed (không cần jq)
TRANSCRIPT_PATH=$(printf '%s' "$INPUT" | sed -n 's/.*"transcript_path"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')

# JSON escape backslash dạng "\\" (Windows path) -> đổi về "/" cho Git Bash dùng được
TRANSCRIPT_PATH=${TRANSCRIPT_PATH//\\\\//}

# Không có transcript hợp lệ thì thoát êm
[ -z "$TRANSCRIPT_PATH" ] && exit 0
[ ! -f "$TRANSCRIPT_PATH" ] && exit 0

# Lệnh trong session đến từ 2 nguồn:
#   1) Slash command thật do user gõ — nằm ở ĐẦU 1 field text/content của user message
#      (command-name đứng ngay sau field opening quote). Ràng buộc "đầu field" này để tránh
#      bắt nhầm chuỗi command-name bị lẫn vào nội dung file được hiển thị trong session.
#   2) Command chạy qua Skill tool — object tool_use có name = Skill, kèm skill + args.
# (Cố ý KHÔNG viết literal pattern khớp được trong comment này, để nếu script bị hiển thị
#  trong 1 session thì chính nó không tự match vào log.)
#
# Mỗi match được gắn kèm line number; lệnh "cuối cùng" = line number lớn nhất.

# Nguồn 1 — slash command thật (đầu field) -> "line:/command"
NATIVE=$(grep -n -o -E '"(text|content)":"<command-name>/[^<]*</command-name>' "$TRANSCRIPT_PATH" \
  | sed -E 's|^([0-9]+):.*<command-name>(/[^<]*)</command-name>|\1:\2|')

# Nguồn 2 — Skill tool invocation -> "line:/skill args"
SKILL=$(grep -n -o -E '"name":"Skill","input":\{[^}]*\}' "$TRANSCRIPT_PATH" \
  | sed -E 's|^([0-9]+):.*"skill":"([^"]*)"(,"args":"([^"]*)")?.*|\1:/\2 \4|')

# Gộp 2 nguồn, sort theo line number, lấy dòng cuối (mới nhất), bỏ prefix line number + trim
COMMAND=$(printf '%s\n%s\n' "$NATIVE" "$SKILL" \
  | grep -E '^[0-9]+:' \
  | sort -t: -k1,1n \
  | tail -1 \
  | sed -E 's|^[0-9]+:||; s| +$||')

# Không tìm thấy command nào thì thoát
[ -z "$COMMAND" ] && exit 0

DATE=$(date '+%Y-%m-%d %H:%M')

# Append vào log file
printf '| %s | `%s` |\n' "$DATE" "$COMMAND" >> "$LOG_FILE"
