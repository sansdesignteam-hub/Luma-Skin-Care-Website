#!/usr/bin/env bash
# Cetak ID keputusan berikutnya (D-NNN) dari decisions.md + arsip.
# Pakai: scripts/next-id.sh [root proyek]
set -euo pipefail
ROOT="${1:-.}"
files=("$ROOT/context/decisions.md")
[ -d "$ROOT/context/archive" ] && while IFS= read -r f; do files+=("$f"); done < <(find "$ROOT/context/archive" -name '*.md')
last=$(grep -hoE '^\| D-[0-9]+[a-z]? \|' "${files[@]}" 2>/dev/null | grep -oE '[0-9]+' | sed 's/^0*//' | sort -n | tail -1)
printf 'D-%03d\n' $(( ${last:-0} + 1 ))
