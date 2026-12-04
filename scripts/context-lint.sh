#!/usr/bin/env bash
# Lint file konteks proyek. Exit 1 jika ada pelanggaran.
# Pakai: scripts/context-lint.sh [root proyek] [--metrics]
set -uo pipefail
ROOT="."; METRICS=0
for a in "$@"; do case "$a" in --metrics) METRICS=1;; *) ROOT="$a";; esac; done
DEC="$ROOT/context/decisions.md"
MAX_KB="${CONTEXT_MAX_KB:-40}"; MAX_ROW="${CONTEXT_MAX_ROW:-700}"; STALE_DAYS="${CONTEXT_STALE_DAYS:-7}"
fail=0; warn() { echo "⚠️  $*"; }; err() { echo "❌ $*"; fail=1; }

[ -f "$DEC" ] || { err "Tidak ada $DEC"; exit 1; }

# 1. ID ganda (decisions + arsip)
files=("$DEC"); [ -d "$ROOT/context/archive" ] && while IFS= read -r f; do files+=("$f"); done < <(find "$ROOT/context/archive" -name '*.md')
dups=$(grep -hoE '^\| D-[0-9]+[a-z]? \|' "${files[@]}" | sed 's/^| //; s/ |$//' | sort | uniq -d | tr '\n' ' ')
[ -n "$dups" ] && err "ID keputusan ganda: $dups"

# 2. Ukuran decisions.md
kb=$(( $(wc -c < "$DEC") / 1024 ))
[ "$kb" -gt "$MAX_KB" ] && err "decisions.md ${kb} KB > ${MAX_KB} KB. Pindahkan keputusan yang digantikan/selesai ke context/archive/."

# 3. Baris keputusan terlalu panjang
long=$(awk -v m="$MAX_ROW" '/^\| D-[0-9]+/ { if (length($0) > m) { match($0, /D-[0-9]+/); printf "%s(%d) ", substr($0, RSTART, RLENGTH), length($0) } }' "$DEC")
[ -n "$long" ] && warn "Baris > ${MAX_ROW} karakter (detail pindahkan ke brief/releases.md): $long"

# 4. Tanggal "Diperbarui" basi
for f in "$DEC" "$ROOT/context/brief.md"; do
  [ -f "$f" ] || continue
  d=$(grep -m1 -oE 'Diperbarui: *[0-9]{4}-[0-9]{2}-[0-9]{2}' "$f" | grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}' || true)
  if [ -z "$d" ]; then warn "$(basename "$f"): tidak ada 'Diperbarui: YYYY-MM-DD'"; continue; fi
  ts=$(date -j -f %Y-%m-%d "$d" +%s 2>/dev/null || date -d "$d" +%s 2>/dev/null || echo 0)
  age=$(( ( $(date +%s) - ts ) / 86400 ))
  [ "$age" -gt "$STALE_DAYS" ] && warn "$(basename "$f"): 'Diperbarui' ${age} hari lalu (> ${STALE_DAYS})"
done

# 5. Penamaan brief
if [ -d "$ROOT/briefs" ]; then
  bad=$(find "$ROOT/briefs" -name 'BRIEF-*.md' ! -name 'BRIEF-template.md' | xargs -n1 basename 2>/dev/null | grep -vE '^BRIEF-(dev|3d|vd|sd|qa)-d[0-9]{3}-[a-z0-9-]+\.md$' | tr '\n' ' ')
  [ -n "$bad" ] && warn "Nama brief tidak standar: $bad"
fi

if [ "$METRICS" = 1 ] && git -C "$ROOT" rev-parse >/dev/null 2>&1; then
  echo "— Ukuran keberhasilan —"
  fix=$(git -C "$ROOT" log --format=%s | grep -cE '^fix' || true)
  feat=$(git -C "$ROOT" log --format=%s | grep -cE '^feat' || true)
  echo "commit: $(git -C "$ROOT" log --oneline | wc -l | tr -d ' ') · fix $fix · feat $feat · rasio fix:feat $(awk -v a="$fix" -v b="$feat" 'BEGIN{ if (b>0) printf "%.2f", a/b; else print "-" }')"
  echo "keputusan: $(grep -hcE '^\| D-[0-9]+[a-z]? \|' "${files[@]}" | paste -sd+ - | bc) · decisions.md ${kb} KB · digantikan: $(grep -hoiE 'digantikan|menggantikan|rollback' "${files[@]}" | wc -l | tr -d ' ')"
  echo "ukuran .git: $(du -sh "$(git -C "$ROOT" rev-parse --git-common-dir)" | cut -f1)"
fi

[ "$fail" = 0 ] && echo "✅ context-lint lulus" || echo "context-lint gagal"
exit "$fail"
