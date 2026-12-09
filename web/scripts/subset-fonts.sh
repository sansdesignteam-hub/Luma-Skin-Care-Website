#!/usr/bin/env bash
# Subset font situs (D-030) dari salinan Google Fonts (SIL OFL) di design/f2/assets/fonts.
# Butuh fonttools + brotli:  python3 -m venv .venv && .venv/bin/pip install fonttools brotli
# Pakai: PY=.venv/bin/python scripts/subset-fonts.sh
set -euo pipefail
PY="${PY:-python3}"; SRC=../design/f2/assets/fonts; OUT=public/fonts
U="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2032-2033,U+20AC,U+2122,U+2190-2193"
FEAT="kern,liga,calt,tnum,case,ccmp,locl,mark,mkmk"
sub() { "$PY" -m fontTools.subset "$1" --output-file="$2" --flavor=woff2 --unicodes="$U" --layout-features="$FEAT" --no-hinting --desubroutinize; }
sub "$SRC/Marcellus-400.woff2" "$OUT/marcellus-400.woff2"
sub "$SRC/InstrumentSerif-400i.woff2" "$OUT/instrument-serif-400i.woff2"
# Inter: hanya bobot 400–500 yang dipakai, jadi sumbu wght dipersempit dulu.
TMP=$(mktemp -d)
"$PY" -m fontTools.varLib.instancer "$SRC/Inter-var.woff2" wght=400:500 -o "$TMP/inter.ttf" >/dev/null
sub "$TMP/inter.ttf" "$OUT/inter-var.woff2"
ls -l "$OUT"
