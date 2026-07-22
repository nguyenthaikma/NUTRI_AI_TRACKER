# !/bin/bash

# log-ai-run.sh

# Tự động ghi log mỗi khi user chạy slash command (ví dụ: /sprint-plan, /execute, /approve...)

# Chạy sau khi Claude kết thúc response (Stop hook)

# Không tốn token — chạy bash thuần

LOGS_DIR="$CLAUDE_PROJECT_DIR/docs/tasks/logs"
mkdir -p "$LOGS_DIR"

# Tên file theo git username — mỗi người 1 file, không conflict

GIT_USER=$(git -C "$CLAUDE_PROJECT_DIR" config user.name 2>/dev/null | tr ' ' '.' | tr '[:upper:]' '[:lower:]')
GIT_USER=${GIT_USER:-unknown}
LOG_FILE="$LOGS_DIR/ai-run-log-${GIT_USER}.md"

# Tạo header nếu file chưa tồn tại

if [ ! -f "$LOG_FILE" ]; then
  echo "# AI Run Log — $GIT_USER" > "$LOG_FILE"
  echo "" >> "$LOG_FILE"
  echo "| Datetime | Command |" >> "$LOG_FILE"
  echo "|----------|---------|" >> "$LOG_FILE"
fi

# Đọc JSON từ stdin (Claude Code truyền vào)

INPUT=$(cat)

# Lấy đường dẫn transcript

TRANSCRIPT_PATH=$(echo "$INPUT" | python3 -c "
import sys, json
try:
    print(json.load(sys.stdin).get('transcript_path', ''))
except:
    print('')
" 2>/dev/null)

# Không có transcript thì thoát

[ -z "$TRANSCRIPT_PATH" ] || [ ! -f "$TRANSCRIPT_PATH" ] && exit 0

# Tìm slash command cuối cùng trong transcript

COMMAND=$(python3 -c "
import json

cmds = []
try:
    with open('$TRANSCRIPT_PATH') as f:
        for line in f:
            try:
                m = json.loads(line)
                if m.get('role') != 'user':
                    continue
                content = m.get('content', '')
                text = ''
                if isinstance(content, list):
                    for block in content:
                        if isinstance(block, dict) and block.get('type') == 'text':
                            text = block.get('text', '')
                            break
                else:
                    text = str(content)
                text = text.strip()
                if text.startswith('/'):
                    # Lấy dòng đầu tiên, tối đa 100 ký tự
                    cmds.append(text.split['\n'][0](:100))
            except:
                pass
except:
    pass

print(cmds[-1] if cmds else '')
" 2>/dev/null)

# Không có slash command thì thoát

[ -z "$COMMAND" ] && exit 0

DATE=$(date +%Y-%m-%d\ %H:%M)

# Append vào log file

echo "| $DATE | \`$COMMAND\` |" >> "$LOG_FILE"
