"""Films the animated logos into ../logos/animated.

    python3 media/brand/source/anim.py [9a 11b ...]      (needs: pip install playwright, Chrome, and gifski)
"""
import functools, http.server, os, subprocess, sys, tempfile, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[3]; out = root / "media/brand/logos/animated"; want = sys.argv[1:]
NAMES = {"9a": "09a-makes-room", "9b": "09b-jumps", "9c": "09c-wakes-up", "11a": "11a-bounces", "11b": "11b-rolls", "11c": "11c-blows-up", "15a": "15a-draws-itself", "15b": "15b-plan-to-life", "15c": "15c-fills-up"}
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"]); g = b.new_page(); g.goto(f"http://127.0.0.1:{srv.server_port}/media/brand/source/anim.html")
    for key, (sec, w, h) in g.evaluate("go()").items():
        k = key.replace("logo-", "").replace("-", "")
        if want and k not in want: continue
        with tempfile.TemporaryDirectory() as d:
            g.set_viewport_size({"width": w, "height": h})
            for i in range(round(sec * 25)): g.evaluate("([k,t])=>shot(k,t)", [key, i / 25]); g.screenshot(path=f"{d}/{i:04d}.png")
            subprocess.run(["gifski", "--quiet", "--fps", "25", "--width", str(w), "--quality", "92", "-o", str(out / f"{NAMES[k]}.gif"), *map(str, sorted(Path(d).glob("*.png")))], check=True); print(NAMES[k])
    b.close()
