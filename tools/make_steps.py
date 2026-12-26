"""Turns the drawings of the manual into the still pictures used in docs/ and as a fallback on the website.

    python3 tools/make_steps.py <folder with id_000.png and id_100.png>
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
root, src = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
(root / "docs/steps").mkdir(exist_ok=True); (root / "web/steps").mkdir(exist_ok=True)
K, W, H = 2, 1440, 600
for a in sorted(src.glob("*_000.png")):
    name = a.name[:-8]; im = Image.new("RGB", (W, H), "#ffffff"); d = ImageDraw.Draw(im)
    pair = [Image.open(f).convert("RGBA") for f in (a, src / f"{name}_100.png")]; pair = [p.crop(p.getbbox()) for p in pair]
    s = min(min(580 / p.width, 510 / p.height) for p in pair)                       # same scale before and after
    for i, p in enumerate(pair):
        p = p.resize((int(p.width * s), int(p.height * s)), Image.LANCZOS)
        im.paste(p, (int(345 + i * 750 - p.width / 2), int(H / 2 - p.height / 2)), p)
    big = Image.new("L", (90 * K, 90 * K)); b = ImageDraw.Draw(big); b.ellipse([0, 0, 90 * K - 1, 90 * K - 1], fill=255); disc = big.resize((90, 90), Image.LANCZOS); im.paste("#ffd23f", (W // 2 - 45, H // 2 - 45), disc)
    arrow = Image.new("L", (90 * 4, 90 * 4)); b = ImageDraw.Draw(arrow); b.polygon([(110, 160), (200, 160), (200, 110), (280, 180), (200, 250), (200, 200), (110, 200)], fill=255); im.paste("#102aa0", (W // 2 - 45, H // 2 - 45), arrow.resize((90, 90), Image.LANCZOS))
    m = Image.new("L", (W * K, H * K)); ImageDraw.Draw(m).rounded_rectangle([0, 0, W * K - 1, H * K - 1], 34 * K, fill=255); m = m.resize((W, H), Image.LANCZOS); edge = Image.new("L", (W * K, H * K)); ImageDraw.Draw(edge).rounded_rectangle([2, 2, W * K - 3, H * K - 3], 32 * K, outline=255, width=5 * K); im.paste("#102aa0", (0, 0), edge.resize((W, H), Image.LANCZOS))
    out = im.convert("RGBA"); out.putalpha(m); out.quantize(128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(root / f"docs/steps/{name}.png"); out.save(root / f"web/steps/{name}.webp", quality=82)
    print(name)
