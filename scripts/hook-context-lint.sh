#!/usr/bin/env bash
# Hook PostToolUse Claude Code: jalankan context-lint jika file context/*.md diubah.
# Exit 2 = pesan dikirim balik ke agen sebagai umpan balik.
input=$(cat)
path=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty' 2>/dev/null)
case "$path" in */context/*.md) ;; *) exit 0;; esac
root="${CLAUDE_PROJECT_DIR:-.}"
out=$("$root/scripts/context-lint.sh" "$root" 2>&1) || { echo "$out" >&2; exit 2; }
exit 0
