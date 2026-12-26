"""Draws the numbers he shows on his screen (battery, linking code) and writes core/src/digits.h.

    python3 tools/make_digits.py      (needs: pip install shapely)

Every number is a pen stroke with round ends, made into one outline. Change the strokes, run it, rebuild.
"""
import math
from pathlib import Path
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
T = 0.118                                                      # half the width of the pen, with the number 1 tall
def arc(cx, cy, rx, ry, a, b, n=14): return [(cx + rx * math.cos(math.radians(a + (b - a) * i / n)), cy + ry * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]
L, R, M, U, D = T, 0.68 - T, 0.34, T, 1 - T                      # left, right, middle, up, down of the centre line
W = R - M
S = {"0": [[*arc(M, U + .22, W, .22, 180, 360, 10), *arc(M, D - .22, W, .22, 0, 180, 10), (L, U + .22)]],
     "1": [[(L - .02, .30), (.30, U), (.30, D)]],
     "2": [[*arc(M, U + .20, W, .20, 195, 385, 12), (L, D), (R, D)]],
     "3": [[*arc(M, .315, W * .95, .18, 200, 440, 12)], [*arc(M, .665, W, .20, 270, 520, 12)]],
     "4": [[(.44, D), (.44, U), (L - .02, .66), (R + .06, .66)]],
     "5": [[(R - .02, U), (L + .03, U), (L, .44), *arc(M, .655, W, .21, 235, 505, 12)]],
     "6": [[(.46, U), *arc(M, .64, W, .225, 205, 565, 18)]],
     "7": [[(L, U), (R, U), (.27, D)]],
     "8": [[*arc(M, .315, W * .88, .18, 0, 360, 16)], [*arc(M, .665, W, .20, 0, 360, 16)]],
     "9": [[(.22, D), *arc(M, .36, W, .225, 25, 385, 18)]],
     "%": [[*arc(.22, .28, .085, .105, 0, 360, 8)], [*arc(.62, .72, .085, .105, 0, 360, 8)], [(.60, .17), (.24, .83)]]}
def outline(strokes, pen):
    g = unary_union([LineString(s).buffer(pen, quad_segs=6) for s in strokes]).simplify(0.0035); out = []
    for q in (g.geoms if hasattr(g, "geoms") else [g]):
        ring = list(q.exterior.coords)
        for hole in q.interiors:                               # a hole joins the outline through a cut with no width
            if abs(__import__("shapely").geometry.Polygon(hole).area) < 0.002: continue
            h = list(hole.coords)[:-1]; i, j = min(((i, j) for i in range(len(ring)) for j in range(len(h))), key=lambda k: math.dist(ring[k[0]], h[k[1]]))
            ring = ring[:i + 1] + h[j:] + h[:j + 1] + ring[i:]
        out.append(ring[:-1] if ring[0] == ring[-1] else ring)
    return out
rows, index, pts = [], [], 0
for ch in "0123456789%":
    polys = outline(S[ch], T if ch != "%" else .085); x1 = max(p[0] for q in polys for p in q); entry = []
    for q in polys: entry.append((pts, len(q))); pts += len(q); rows.append(", ".join(f"{{{x:.3f}f, {y - .5:.3f}f}}" for x, y in q))
    index.append((ch, x1, entry))
    print(ch, round(x1, 2), [n for _, n in entry])
out = ["// The numbers he shows. Made by tools/make_digits.py, don't edit by hand.", "#pragma once", "#include <stdint.h>", "namespace sg {", f"static const float DIGIT_PTS[{pts}][2] = {{", *["  " + r + "," for r in rows], "};",
       "struct Digit { float width; uint8_t polys; struct { uint16_t at; uint8_t n; } p[3]; };", "static const Digit DIGITS[11] = {",
       *[f"  {{{w:.3f}f, {len(e)}, {{{', '.join('{%d, %d}' % x for x in e)}}}}},   // {c}" for c, w, e in index], "};", "}  // namespace sg", ""]
Path(__file__).resolve().parent.parent.joinpath("core/src/digits.h").write_text("\n".join(out)); print(pts, "points")
