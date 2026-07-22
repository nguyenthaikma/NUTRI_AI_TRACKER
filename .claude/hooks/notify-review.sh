# !/bin/bash

# Notification khi Claude Code cần attention

# 1. Push notification (lưu trong Notification Center)

osascript -e 'display notification "Claude Code cần bạn review!" with title "Claude Code" sound name "Glass"'

# 2. Dialog box hiện giữa màn hình (phải bấm OK)

osascript -e 'display dialog "Claude Code cần bạn review!" with title "⚡ Claude Code" buttons {"OK"} default button "OK" giving up after 30' &

# 3. Beep 3 lần

for i in 1 2 3; do
  afplay /System/Library/Sounds/Glass.aiff &
  sleep 2
done
