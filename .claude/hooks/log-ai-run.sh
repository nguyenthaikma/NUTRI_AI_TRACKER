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

# Slash command trong transcript được lưu dạng: <command-name>/elicitation</command-name>
# Lấy command cuối cùng trong session.
COMMAND=$(grep -o '<command-name>/[^<]*</command-name>' "$TRANSCRIPT_PATH" \
  | tail -1 \
  | sed 's|<command-name>||; s|</command-name>||')

# Không tìm thấy slash command thì thoát
[ -z "$COMMAND" ] && exit 0

DATE=$(date '+%Y-%m-%d %H:%M')

# Append vào log file
printf '| %s | `%s` |\n' "$DATE" "$COMMAND" >> "$LOG_FILE"
