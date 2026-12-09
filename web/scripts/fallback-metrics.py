# Hitung descriptor @font-face untuk font cadangan lokal agar pergantian font tidak menggeser layout.
# Pakai: <python dengan fonttools> scripts/fallback-metrics.py
from fontTools.ttLib import TTFont
SAMPLE = "ONE DROP, HELD TO THE LIGHT. START WITH THE GEL. Niacinamide, alpha arbutin and licorice root extract in a silky serum."
def adv(path, text, num=0):
    f = TTFont(path, fontNumber=num); cmap = f.getBestCmap(); hm = f['hmtx']; upm = f['head'].unitsPerEm
    w = sum(hm[cmap[ord(c)]][0] for c in text if ord(c) in cmap) / upm
    return w, f['hhea'].ascent / upm, -f['hhea'].descent / upm, f['hhea'].lineGap / upm
pairs = [("Marcellus", "public/fonts/marcellus-400.woff2", "/System/Library/Fonts/Supplemental/Times New Roman.ttf", "Times New Roman"),
         ("Inter", "public/fonts/inter-var.woff2", "/System/Library/Fonts/Supplemental/Arial.ttf", "Arial")]
for name, web, local, lname in pairs:
    w1, a, d, g = adv(web, SAMPLE); w2, *_ = adv(local, SAMPLE)
    s = w1 / w2
    print(f"/* {name} fallback: {lname} */ size-adjust: {s*100:.2f}%; ascent-override: {a/s*100:.2f}%; descent-override: {d/s*100:.2f}%; line-gap-override: {g/s*100:.2f}%;")
