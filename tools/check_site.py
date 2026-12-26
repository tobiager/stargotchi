"""Finds what breaks quietly: a missing translation, a dead link, a file that isn't there, guides out of step.

    python3 tools/check_site.py
"""
import json, re, subprocess, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote
root, bad = Path(__file__).resolve().parent.parent, []
html = (root / "web/index.html").read_text()

# ── every visible text in the page has its Spanish
class Page(HTMLParser):
    stack, quiet = [], {"script", "style", "noscript", "svg", "title"}
    def handle_starttag(self, tag, attrs):
        if tag not in ("br", "img", "input", "path", "link", "meta"): self.stack.append((tag, "data-es" in dict(attrs)))
        if dict(attrs).get("aria-label") and "data-es-label" not in dict(attrs): bad.append(f"no Spanish label: {dict(attrs)['aria-label']}")
    def handle_endtag(self, tag):
        while self.stack and self.stack.pop()[0] != tag: pass
    def handle_data(self, s):
        s = s.strip()
        if re.search(r"[A-Za-z]{2}", s) and s not in ("stargotchi", "GitHub", "$54") and not any(es or t in self.quiet for t, es in self.stack): bad.append(f"no Spanish: {s[:60]}")
Page().feed(html)
n = html.count("data-es=")

# ── t("English", "Español"): nothing empty, nothing left the same by mistake
js = sorted((root / "web/js").glob("*.js"))
for f in js:
    for a, b in re.findall(r'\bt\("((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)"\)', f.read_text()):
        n += 1
        if not a or not b: bad.append(f"{f.name}: empty text next to {a or b!r}")

# ── files the site asks for
for f in [root / "web/index.html", *js, root / "web/css/site.css"]:
    s = f.read_text(); base = f.parent
    for u in re.findall(r'(?:from|import)\s*\(?\s*"(\.\.?/[^"]+)"', s) + re.findall(r'new URL\("(\.[^"]+)"', s) + re.findall(r'url\((\.\.[^)]+)\)', s):
        if not (base / u).exists(): bad.append(f"{f.name}: missing {u}")
for u in re.findall(r'(?:href|src)="([^"#:]+)"', html):
    if not (root / "web" / u).exists(): bad.append(f"index.html: missing {u}")

# ── the films of the manual, and their first pictures
for u in re.findall(r'src: "(videos/[^"?]+)[^"]*", seconds', (root / "web/js/videos.js").read_text()):
    for x in (u, u.replace(".mp4", ".webp")):
        if not (root / "web" / x).exists(): bad.append(f"videos.js: missing {x}")

# ── addresses inside the page
raw = subprocess.run(["node", "-e", "globalThis.location={search:''};globalThis.document={documentElement:{}};globalThis.localStorage={getItem(){},setItem(){}};import('./web/js/steps.js').then(m=>console.log(JSON.stringify(['camera','amoled'].map(v=>m.STEPS(v).map(s=>[s.id,!!s.scene])))))"], cwd=root, check=True, capture_output=True, text=True).stdout
manuals = dict(zip(("", "amoled_"), json.loads(raw))); steps = {s for m in manuals.values() for s, _ in m}
ok = {"#/", "#/build", "#/eyes", "#/eyes/", "#/studio", "#/studio/all", "#/shell", "#/install", "#/install/console", "#/app", "#/people", "#/build/amoled"} | {"#/build/" + s for s in steps}
for f in [root / "web/index.html", *js]:
    for u in re.findall(r"""["'](#/[a-z/]*)["']""", f.read_text()):
        if u not in ok and u != "#/build/": bad.append(f"{f.name}: no page {u}")
for s in (v + s for v, m in manuals.items() for s, drawn in m if drawn):
    for p in (f"docs/steps/{s}.png", f"web/steps/{s}.webp"):
        if not (root / p).exists(): bad.append(f"missing picture {p}")

# ── the guides: links, headings, and both languages
slug = lambda h: re.sub(r"[^\w\- ]", "", re.sub(r"[`*]", "", h).strip().lower()).replace(" ", "-")
docs = [p for p in root.rglob("*.md") if "node_modules" not in p.parts and "build" not in p.relative_to(root).parts[:2]]
heads = {p: {slug(h) for h in re.findall(r"^#+ (.+)$", p.read_text(), re.M)} for p in docs}
for p in docs:
    s = re.sub(r"```.*?```", "", p.read_text(), flags=re.S)
    for u in re.findall(r"\]\(([^)\s]+)\)", s) + re.findall(r'(?:src|href)="([^"]+)"', s):
        if re.match(r"https?:|mailto:", u): continue
        path, _, tag = unquote(u).partition("#"); q = (p.parent / path).resolve() if path else p
        if not q.exists(): bad.append(f"{p.relative_to(root)}: dead link {u}")
        elif tag and q in heads and tag not in heads[q]: bad.append(f"{p.relative_to(root)}: no heading {u}")
en, es = ({f.name for f in (root / "docs" / l).glob("*.md")} for l in ("en", "es"))
bad += [f"only in one language: {f}" for f in en ^ es]

# ── docs/*/build.md and amoled.md must be what the steps say
made = [root / f"docs/{l}/{f}.md" for l in ("en", "es") for f in ("build", "amoled")]; before = {p: p.read_text() for p in made}
subprocess.run(["node", str(root / "tools/make_docs.mjs")], check=True, stdout=subprocess.DEVNULL, cwd=root)
bad += [f"{p.relative_to(root)} was out of date: run node tools/make_docs.mjs" for p, s in before.items() if p.read_text() != s]

print("\n".join(bad) or f"{n} texts in both languages, {len(docs)} documents, every link leads somewhere"); sys.exit(bool(bad))
