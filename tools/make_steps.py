"""Turns the drawings of the manual into the still pictures used in docs/ and as a fallback on the website.

    python3 tools/film.py steps /tmp/steps && python3 tools/make_steps.py /tmp/steps
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
root, src = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
(root / "docs/steps").mkdir(exist_ok=True); (root / "web/steps").mkdir(exist_ok=True)
K, W, H = 2, 1440, 600
for a in sorted(src.glob("*_000.png")):
    name = a.name[:-8]; im = Image.new("RGB", (W, H), "#1646d6"); d = ImageDraw.Draw(im)
    [d.line(l, fill="#2f5be0") for l in [(x, 0, x, H) for x in range(0, W, 40)] + [(0, y, W, y) for y in range(0, H, 40)]]
    pair = [Image.open(f).convert("RGBA") for f in (a, src / f"{name}_100.png")]; pair = [p.crop(p.getbbox()) for p in pair]
    s = min(min(580 / p.width, 510 / p.height) for p in pair)                       # same scale before and after
    for i, p in enumerate(pair):
        p = p.resize((int(p.width * s), int(p.height * s)), Image.LANCZOS)
        im.paste(p, (int(345 + i * 750 - p.width / 2), int(H / 2 - p.height / 2)), p)
    big = Image.new("L", (90 * K, 90 * K)); b = ImageDraw.Draw(big); b.ellipse([0, 0, 90 * K - 1, 90 * K - 1], fill=255); disc = big.resize((90, 90), Image.LANCZOS); im.paste("#3df2b0", (W // 2 - 45, H // 2 - 45), disc)
    arrow = Image.new("L", (90 * 4, 90 * 4)); b = ImageDraw.Draw(arrow); b.polygon([(110, 160), (200, 160), (200, 110), (280, 180), (200, 250), (200, 200), (110, 200)], fill=255); im.paste("#03130d", (W // 2 - 45, H // 2 - 45), arrow.resize((90, 90), Image.LANCZOS))
    m = Image.new("L", (W * K, H * K)); ImageDraw.Draw(m).rounded_rectangle([0, 0, W * K - 1, H * K - 1], 34 * K, fill=255); m = m.resize((W, H), Image.LANCZOS)
    out = im.convert("RGBA"); out.putalpha(m); out.quantize(128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(root / f"docs/steps/{name}.png"); out.save(root / f"web/steps/{name}.webp", quality=82)
    print(name)
