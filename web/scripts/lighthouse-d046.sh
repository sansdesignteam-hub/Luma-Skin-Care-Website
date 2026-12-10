#!/usr/bin/env bash
# Lighthouse D-046: median 3 run per form factor, Intro aktif (?intro=1) dan dilewati (?intro=0).
# Pakai: scripts/lighthouse-d046.sh <base-url> <out-dir> [jumlah run]   (butuh npx lighthouse, Chrome, jq; `npm run preview` berjalan)
set -euo pipefail
BASE="$1"; OUT="$2"; N="${3:-3}"; mkdir -p "$OUT/raw"
for mode in aktif:1 dilewati:0; do
  name="${mode%%:*}"; q="${mode##*:}"
  for ff in mobile desktop; do
    for i in $(seq 1 "$N"); do
      flag=""; [ "$ff" = desktop ] && flag="--preset=desktop"
      npx -y lighthouse "${BASE}?intro=$q" $flag --quiet --chrome-flags="--headless=new" \
        --only-categories=performance,accessibility,best-practices \
        --output=json --output-path="$OUT/raw/$name-$ff-$i.json" >/dev/null 2>&1
    done
    jq -s '[.[] | {p: (.categories.performance.score*100), a: (.categories.accessibility.score*100), b: (.categories["best-practices"].score*100),
        lcp: .audits["largest-contentful-paint"].numericValue, tbt: .audits["total-blocking-time"].numericValue, cls: .audits["cumulative-layout-shift"].numericValue,
        el: ([.audits["lcp-breakdown-insight"].details.items[]? | select(.type=="node") | .snippet][0] // "-" | capture("(?<u>/img/[^\" ]+)").u? // .[0:60])}]
        | sort_by(.p) | {runs: [.[].p], tbts: [.[].tbt|round], median: .[(length/2|floor)]}' "$OUT"/raw/$name-$ff-*.json \
      | jq -r --arg n "$name" --arg ff "$ff" '"Intro \($n), \($ff): runs \(.runs) · median Perf \(.median.p) · A11y \(.median.a) · BP \(.median.b) · LCP \(.median.lcp/1000*100|round/100) s · TBT \(.median.tbt|round) ms (run: \(.tbts)) · CLS \(.median.cls*1000|round/1000) · elemen LCP \(.median.el)"'
  done
done | tee "$OUT/ringkasan.txt"
echo "load average: $(sysctl -n vm.loadavg)" | tee -a "$OUT/ringkasan.txt"
