"""Opens the first page in a real browser, with somebody moving the mouse from the first moment, and walks down to the end.

    python3 tools/check_page.py        (needs: pip install playwright, Chrome and Node)

Checks that nothing breaks, that he is there and stays there, and that every part gets drawn.
"""
import asyncio, faulthandler, os, subprocess, sys, time, urllib.request
from pathlib import Path
from playwright.async_api import async_playwright
faulthandler.dump_traceback_later(280, exit=False)
root, bad = Path(__file__).resolve().parent.parent, []
srv = subprocess.Popen(["node", str(root / "tools/serve.mjs")], env={**os.environ, "PORT": "8199"}, stdout=subprocess.DEVNULL); URL = "http://localhost:8199/"
def check(ok, what):
    print("ok  " if ok else "FAIL", what, flush=True); ok or bad.append(what)
ALL = "a => a.every(Number.isFinite)"
async def visit(b, w, h, touch, level):
    c = await b.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch, bypass_csp=True); g = await c.new_page(); errors = []; moving = True; who = f"{w}x{h}, detail {level}:"
    g.on("pageerror", lambda e: errors.append(str(e)[:300]))
    async def hand():
        i = 0
        while moving:
            i += 1
            try: await asyncio.wait_for(g.mouse.move(w * (.3 + i % 40 / 100), h * (.3 + i % 23 / 100)), 5); await asyncio.sleep(.008)
            except Exception: await asyncio.sleep(.1)
    task = None if touch else asyncio.create_task(hand())
    await g.goto(f"{URL}?level={level}"); await g.wait_for_function("window.sgHome?.S?.star && !document.body.classList.contains('busy')", timeout=60000); await g.wait_for_timeout(3500); moving = False
    if task: await task
    where = "() => [...sgHome.S.star.root.matrixWorld.elements, ...sgHome.S.camera.projectionMatrix.elements, ...(sgHome.S.extra.look || [])]"
    check(await g.evaluate(f"({ALL})(({where})())"), f"{who} he has a place in the world")
    face = "() => { const c = sgHome.S.eyes, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2] > 90; return n / d.length * 4 }"
    check(await g.evaluate(face) > .03, f"{who} his eyes are open")
    lit = """() => { sgHome.S.r.render(sgHome.S.scene, sgHome.S.camera); const a = document.createElement('canvas'); a.width = 80; a.height = 60; const x = a.getContext('2d'); x.drawImage(sgHome.S.canvas, 0, 0, 80, 60); const d = x.getImageData(0, 0, 80, 60).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 200; return n / 4800 }"""
    check(await g.evaluate(lit) > .05, f"{who} he is on the stage")
    await g.evaluate("scrollTo(0, innerHeight * 4.4)"); await g.wait_for_timeout(2500); tags = await g.evaluate("[...document.querySelectorAll('#tags .tag')].map(t => t.getBoundingClientRect()).map(r => [r.x, r.y])")
    check(len({tuple(t) for t in tags}) == 6, f"{who} every piece has its name next to it")
    for s in ("#wall", "#shelf", "#metal", "#fuel", "#pair", "#cost", "footer"): await g.evaluate("s => document.querySelector(s).scrollIntoView()", s); await g.wait_for_timeout(900)
    check(await g.evaluate("[...document.querySelectorAll('.mini-star .body, #bands img')].every(i => i.tagName === 'CANVAS' || i.naturalWidth > 0)"), f"{who} every picture is there"); check(await g.evaluate(face) > .03, f"{who} and he is still awake at the end")
    for page in ("build", "eyes", "studio", "shell", "install", "app", "people"): await g.evaluate("p => { location.hash = '#/' + p }", page); await g.wait_for_timeout(1200)
    check(not errors, f"{who} no page breaks {errors[:3] or ''}"); await c.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        await visit(b, 1280, 720, False, 0); await visit(b, 1280, 720, False, 3); await visit(b, 390, 780, True, 2); await b.close()
try:
    for _ in range(50):
        try: urllib.request.urlopen(URL); break
        except OSError: time.sleep(.1)
    asyncio.run(main())
finally: srv.terminate()
sys.exit(bool(bad))
