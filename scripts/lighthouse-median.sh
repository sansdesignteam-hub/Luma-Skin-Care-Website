#!/usr/bin/env bash
# Lighthouse 3 run per form factor, cetak median skor + LCP/TBT/CLS.
# Pakai: scripts/lighthouse-median.sh <url> [jumlah run, default 3]
# Butuh: npx lighthouse, Chrome terpasang, jq.
set -euo pipefail
URL="$1"; N="${2:-3}"; OUT="$(mktemp -d)"
for ff in mobile desktop; do
  for i in $(seq 1 "$N"); do
    flag=""; [ "$ff" = desktop ] && flag="--preset=desktop"
    npx -y lighthouse "$URL" $flag --quiet --chrome-flags="--headless=new" \
      --only-categories=performance,accessibility,best-practices \
      --output=json --output-path="$OUT/$ff-$i.json" >/dev/null 2>&1
  done
  jq -s '[.[] | {p: (.categories.performance.score*100), a: (.categories.accessibility.score*100), b: (.categories["best-practices"].score*100),
      lcp: .audits["largest-contentful-paint"].numericValue, tbt: .audits["total-blocking-time"].numericValue, cls: .audits["cumulative-layout-shift"].numericValue}]
      | sort_by(.p) | {runs: [.[].p], median: .[(length/2|floor)]}' "$OUT"/$ff-*.json \
    | jq -r --arg ff "$ff" '"\($ff): runs \(.runs) · median Perf \(.median.p) · A11y \(.median.a) · BP \(.median.b) · LCP \(.median.lcp/1000*100|round/100) s · TBT \(.median.tbt|round) ms · CLS \(.median.cls*1000|round/1000)"'
done
echo "JSON mentah: $OUT"
