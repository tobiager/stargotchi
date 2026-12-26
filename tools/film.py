"""Films the pictures of the README from the website itself, frame by frame, on a clock of its own.

    python3 tools/film.py <what> <folder>      (needs: pip install playwright, and Chrome)

banner banner.es lens blueprint eyes reactions effects battery bodies metal meet sandbox maker app    media/<what>.gif
name family wall plan apart sheet liquid shine open swap pour rise     more banners, see media/brand
social                                                                 0000.png is the picture GitHub shows when somebody shares the link
stills                                                                 web/stills: every body in every finish, and the five coats of paint
manual                                                                 web/videos and web/js/videos.js: a film for every step of the manual (tools/films.js)
film camera.en | film amoled.es | film camera.en.tall                  the whole manual in one film with captions, for YouTube, or standing up for a phone
light                                                                  web/light.bin: the reflections of the photo studio, worked out beforehand
cover steps                                                                web/cover.png, and the drawings for tools/make_steps.py

The frames land in the folder. With gifski installed they also become <folder>/<what>.gif.
"""
import hashlib, base64, functools, http.server, math, os, shutil, subprocess, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root, what, out = Path(__file__).resolve().parent.parent, sys.argv[1], Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
REEL = {"banner": ("hello", 1280, 520, 20, 1100, 80), "banner.es": ("hola", 1280, 520, 20, 1100, 80), "social": ("hello", 1280, 640, 1, 1280, 80), "name": ("name", 1280, 440, 20, 1200, 84), "family": ("family", 1280, 520, 13, 1000, 72), "wall": ("wall", 1280, 520, 16, 1100, 78), "eyes": ("eyes", 1000, 556, 15, 800, 66), "bodies": ("bodies", 960, 700, 12, 780, 60),
        "metal": ("metal", 960, 560, 14, 820, 74), "meet": ("meet", 960, 430, 14, 680, 66), "reactions": ("feels", 960, 600, 15, 860, 74), "effects": ("effects", 1040, 456, 15, 900, 74), "battery": ("power", 1040, 300, 15, 880, 78),
        "plan": ("plan", 1280, 440, 25, 1100, 82), "apart": ("apart", 1280, 440, 25, 1100, 82), "sheet": ("sheet", 1280, 480, 25, 1100, 82), "shine": ("chrome", 1280, 440, 25, 1100, 82), "liquid": ("fill", 1280, 440, 25, 1100, 82),
        "open": ("open", 1280, 440, 20, 1100, 80), "lens": ("lens", 1280, 440, 20, 1100, 80), "swap": ("swap", 1280, 440, 20, 1000, 72), "pour": ("pour", 1280, 440, 20, 1100, 80), "rise": ("rise", 1280, 500, 20, 1100, 80)}
GIF = {"blueprint": (20, 1100, 82), "sandbox": (12, 840, 70), "maker": (12, 880, 76), "app": (12, 340, 84), **{k: v[3:] for k, v in REEL.items()}}
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root / "web"))); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"
ease = lambda t: (lambda x: x * x * (3 - 2 * x))(min(1, max(0, t)))
# seconds -> how far down the story: metal, blueprint, apart, together, metal again
KEYS = [(0, .0), (1.5, .02), (2.7, .26), (3.4, .31), (4.5, .455), (7.0, .775), (7.9, .86), (9.0, .945)]
def story(s):
    for (a, p), (b, q) in zip(KEYS, KEYS[1:]):
        if s <= b: return p + (q - p) * (ease((s - a) / (b - a)) if q - p < .2 or a < 4 else (s - a) / (b - a))
    return KEYS[-1][1]
def tour(b, what, out):
    """Somebody using the site, with a cursor."""
    W,H=(390,780) if what=='app' else (1120,640); g = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2 if what=='app' else 1, has_touch=what=='app', is_mobile=what=='app'); g.clock.install()
    g.goto(URL + '#/' + {'maker':'shell','sandbox':'studio','app':'app'}[what])
    def settle(n=60,ms=50):
        for _ in range(n): g.clock.run_for(33); g.wait_for_timeout(ms)
    settle(90)
    g.add_style_tag(content="html{scrollbar-width:none}#gh{visibility:hidden}#cur{position:fixed;z-index:9999;left:0;top:0;width:30px;pointer-events:none;filter:drop-shadow(0 2px 5px #000a)}")
    g.evaluate("""()=>{const c=document.createElement('div');c.id='cur';c.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 2l15 11-7 1.2L8.6 21z" fill="#fff" stroke="#07080c" stroke-width="1.6" stroke-linejoin="round"/></svg>';document.body.append(c)}""")
    n = 0; at = [700, 420]
    def cur(): g.evaluate("([x,y])=>{document.getElementById('cur').style.transform=`translate(${x-4}px,${y-2}px)`}", at) if what!='app' else None
    def frame():
        nonlocal n
        cur(); g.clock.run_for(1000//12)
        g.screenshot(path=str(out/f'{n:04d}.png'))
        n+=1
    def go(x,y,s):
        x0,y0=at; k=max(1,round(s*12))
        for i in range(1,k+1):
            t=i/k; e=t*t*(3-2*t); at[:]=[x0+(x-x0)*e,y0+(y-y0)*e]; g.mouse.move(*at); frame()
    def wait(s):
        for _ in range(round(s*12)): frame()
    def press(v):
        (g.mouse.down if v else g.mouse.up)()
    def mid(sel,dx=.5,dy=.5):
        q=g.locator(sel).first.bounding_box(); return q['x']+q['width']*dx,q['y']+q['height']*dy
    def click(sel,s=.5):
        go(*mid(sel),s); press(True); frame(); press(False); frame()
    if what=='app':
        g.add_style_tag(content="#cur{display:none}.note{height:0;margin:0!important;padding:0!important;border:0!important;overflow:hidden}"); say=lambda x: g.locator(f'main button:text-is("{x}")').first
        def tap(x,s):
            say(x).evaluate("b=>{b.style.transition='none';b.style.scale='.93'}"); frame(); say(x).evaluate("b=>b.click()"); frame(); wait(s)
        say("Try it without one").evaluate("b=>b.click()"); settle(50); wait(.8); tap("Plug him in",2.2); tap("Unplug him",.5); tap("Party",1.6); tap("Send a kiss",1.4)
        g.evaluate("document.querySelector('.dice').click()"); wait(1.4)
    elif what=='sandbox':
        wait(.5); go(*mid('#panel input[type=range]',.59),.5); press(True); go(*mid('#panel input[type=range]',.08),.6); press(False); wait(1.4); press(True); go(*mid('#panel input[type=range]',.59),.4); press(False); wait(.3)
        click('button:text-is("Shake")',.4); wait(1.5); click('button:text-is("Shout")',.4); wait(1.1); click('#roll',.6); wait(1.0); click('#roll',.1); wait(1.0); click('#roll',.1); wait(1.2)
    else:
        g.evaluate("document.querySelector('#drawIt').scrollIntoView({block:'center'})"); settle(20); at[:]=[900,300]; wait(.3); click('#drawIt',.4)
        g.evaluate("document.querySelector('canvas.pad').scrollIntoView({block:'center'})"); settle(6); wait(.3)
        q=g.locator('canvas.pad').bounding_box(); P=lambda x,y:(q['x']+q['width']*x,q['y']+q['height']*y)
        # half a bear, from the top of the head to the chin
        pts=[]
        for i in range(8): pts.append((.5-.035*i,.215+.0006*i*i))
        cx,cy,r=.215,.235,.115
        for i in range(17): a=math.radians(-28-14.2*i); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
        for i in range(1,18): a=math.radians(188-6*i); pts.append((.5+.385*math.cos(a),.53+.365*math.sin(math.radians(6*i-8))))
        pts=[(x,y) for x,y in pts if x<=.5]; pts.append((.5,.895))
        go(*P(*pts[0]),.4); press(True)
        for x,y in pts: at[:]=P(x,y); g.mouse.move(*at); frame()
        wait(.2); press(False)
        for _ in range(12): g.wait_for_timeout(150); g.clock.run_for(33)
        wait(1.0); g.evaluate("scrollTo(0,0)"); settle(4)
        go(420,330,.4); wait(.6)
        for t in ('Open','Back','Front'): click(f'#views button:text-is("{t}")',.4); wait(1.3)

HIDE = "#top,.hero,.scrollcue,.alive,#toast{display:none!important}.pieces{display:none!important}.till{display:none!important}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    if what in ("blueprint", "cover"):
        W, H = (1280, 560) if what == "blueprint" else (1200, 630); pg = b.new_page(viewport={"width": W, "height": H}); pg.goto(URL + "?level=0"); pg.wait_for_function("window.sgHome && sgHome.S && sgHome.S.ok"); pg.wait_for_timeout(6000)
        pg.evaluate("sgHome.hold()"); pg.wait_for_timeout(300)
        if what == "cover":
            pg.add_style_tag(content="#top,.scrollcue,.side{display:none!important}.hero h1{font-size:4.1rem!important;visibility:visible!important}"); pg.evaluate("(()=>{for(let i=0;i<40;i++)sgHome.shot(20000+i*33,0)})()"); pg.screenshot(path=str(out / "cover.png"))
        else:
            pg.add_style_tag(content=HIDE); FPS, END = 20, 10.4; n = int(FPS * END); pg.evaluate("(()=>{sgHome.S.extra.look=null;for(let i=0;i<30;i++)sgHome.shot(i*33,0)})()")
            for i in range(n):
                s = i / FPS
                if s in (0.4, 9.2): pg.evaluate("sgHome.S.me.pet.react(4)")
                pg.evaluate("([t,p,b])=>sgHome.shot(t,p,b)", [2000 + s * 1000, story(s), ease((s - 8.9) / 1.4)]); pg.screenshot(path=str(out / f"{i:04d}.png"))
    elif what == "stills":
        import io, json; from PIL import Image
        pg = b.new_page(); pg.goto(URL + "icon.svg"); pg.goto(URL + "?level=0#/install"); pg.wait_for_timeout(2000); (root / "web/stills").mkdir(exist_ok=True); png = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(",")[1])))
        every, finishes = pg.evaluate("(async()=>[(await import('./js/shell.js')).SHAPES,Object.keys((await import('./js/scene.js')).FINISHES)])()"); at = {}
        for n in every:
            for f in finishes:
                r = pg.evaluate("([n,f])=>import('./js/snap.js').then(m=>m.still(n,f,720)).then(s=>({x:s.x,y:s.y,r:s.r,u:s.canvas.toDataURL('image/png')}))", [n, f]); at[n] = {k: round(r[k], 5) for k in "xyr"}
                png(r["u"]).save(root / f"web/stills/{n}-{f}.webp", quality=80, method=6)
        for i in range(5):                                                                                     # printed, sanded, primed, black, chrome
            r = pg.evaluate("i=>import('./js/snap.js').then(m=>m.studio()).then(D=>{const c=Object.assign(document.createElement('canvas'),{width:1600,height:865}),q=D.layers(c,[],{yaw:-.16,only:i});return {...q,u:c.toDataURL('image/png')}})", i)
            png(r["u"]).save(root / f"web/stills/metal-{i}.webp", quality=82, method=6); at["metal"] = {"eyes": [round(v, 5) for v in r["eyes"]], "span": round(r["span"], 4)}
        (root / "web/stills/at.json").write_text(json.dumps(at)); print(len(every) * len(finishes), "pictures")
    elif what == "light":
        import gzip                                                                                            # the reflections of the photo studio, so nobody's computer has to work them out: 9 bits a colour, one exponent
        pg = b.new_page(); pg.goto(URL + "icon.svg"); pg.goto(URL + "?level=0#/install"); pg.wait_for_timeout(2000)
        d = pg.evaluate("""async()=>{const {T,room}=await import('./js/scene.js'),r=new T.WebGLRenderer(),q=room(r),out=[];
          const f=x=>{const e=x>>10&31,m=x&1023;return e?2**(e-15)*(1+m/1024):2**-14*m/1024},M=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{m:{value:q.texture},n:{value:1},f:{value:0},l:{value:0}},depthTest:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
            fragmentShader:'uniform samplerCube m;uniform float n,l;uniform int f;void main(){vec2 p=gl_FragCoord.xy/n*2.-1.;vec3 d=f==0?vec3(1.,-p.y,-p.x):f==1?vec3(-1.,-p.y,p.x):f==2?vec3(p.x,1.,p.y):f==3?vec3(p.x,-1.,-p.y):f==4?vec3(p.x,-p.y,1.):vec3(-p.x,-p.y,-1.);gl_FragColor=vec4(textureLod(m,vec3(-d.x,d.yz),l).rgb,1.);}'})),S=new T.Scene(),u=M.material.uniforms;M.frustumCulled=false;S.add(M);
          for(let l=0;l<7;l++){const n=q.width>>l,t=new T.WebGLRenderTarget(n,n,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});u.n.value=n;u.l.value=Math.min(l,5);
            for(let k=0;k<6;k++){u.f.value=k;const a=new Uint16Array(n*n*4);r.setRenderTarget(t);r.render(S,new T.PerspectiveCamera());r.readRenderTargetPixels(t,0,0,n,n,a);r.setRenderTarget(null);
              for(let i=0;i<n*n;i++){const c=[0,1,2].map(j=>Math.min(65408,f(a[i*4+j]))),m=Math.max(...c);let e=Math.max(-16,Math.floor(Math.log2(m||1e-9)))+16,z=2**(e-24);if(Math.round(m/z)>511){e++;z*=2}const [x,y,w]=c.map(v=>Math.round(v/z));out.push((e<<27|w<<18|y<<9|x)>>>0)}}}
          let s='';const b=new Uint8Array(Uint32Array.from(out).buffer);for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return [q.width,btoa(s)]}"""); 
        import numpy as np                                                                                     # four sheets (red, green, blue, exponent), each dot told by how it differs from its neighbours: that packs four times smaller
        v = np.frombuffer(base64.b64decode(d[1]), "<u4"); sheets = [np.minimum(255, ((v >> k & 511) + 1) >> 1) for k in (0, 9, 18)] + [v >> 27]; packed = b""
        for p in sheets:
            at = 0
            for n in (d[0] >> l for l in range(7)):
                f = p[at:at + 6 * n * n].reshape(6, n, n).astype(int); at += 6 * n * n; g = f.copy(); g[:, 0, 1:] -= f[:, 0, :-1]; g[:, 1:, 0] -= f[:, :-1, 0]; g[:, 1:, 1:] -= f[:, :-1, 1:] + f[:, 1:, :-1] - f[:, :-1, :-1]; packed += (g & 255).astype(np.uint8).tobytes()
        z = gzip.compress(packed, 9, mtime=0); (root / "web/light.bin").write_bytes(z); print(d[0], len(z), "bytes")
    elif what in ("manual", "film"):
        # one film per step without words, and what the page needs to know about them; or all of them together, with captions
        import json, re
        pg = b.new_page(); pg.goto(URL + "icon.svg"); pg.goto(URL + "?level=0#/install"); pg.wait_for_timeout(2000); pg.add_script_tag(content=(root / "tools/films.js").read_text(), type="module"); pg.wait_for_function("window.filmReady"); FPS = 25
        def shoot(target, seconds, crf):
            enc = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "veryslow", "-tune", "animation", "-crf", str(crf), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", str(target)], stdin=subprocess.PIPE)
            for i in range(round(seconds * FPS)): enc.stdin.write(base64.b64decode(pg.evaluate("t => filmFrame(t)", i / FPS).split(",")[1]))
            enc.stdin.close(); assert enc.wait() == 0; print(target.name, round(seconds, 1), "s", target.stat().st_size // 1024, "KB", flush=True)
        if what == "manual":
            vids = root / "web/videos"; vids.mkdir(exist_ok=True); only = sys.argv[3].split(",") if len(sys.argv) > 3 else None; ids = pg.evaluate("filmList()"); data, secs = {}, {}
            for i in ids:
                f = pg.evaluate("i => makeFilm(i, 1120, 1000)", i); name = i.replace("/", "-"); data[i] = f["cues"]; secs[i] = round(f["seconds"], 1)
                if only and i not in only: continue
                shoot(vids / f"{name}.mp4", f["seconds"], 29); subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(f["seconds"] * .62), "-i", str(vids / f"{name}.mp4"), "-frames:v", "1", "-quality", "78", str(vids / f"{name}.webp")], check=True)
            stamp = lambda i: hashlib.sha256((vids / f"{i.replace(chr(47), chr(45))}.mp4").read_bytes()).hexdigest()[:8]                 # browsers keep a film for a week: a new one needs a new address
            j = root / "web/js/videos.js"; s = j.read_text(); body = "\n".join(f'  "{i}": {{ src: "videos/{i.replace("/", "-")}.mp4?{stamp(i)}", seconds: {secs[i]}, cues: [\n' + "\n".join(f"    [{c['t']}, {c['s']}, {json.dumps(c['cap'][0], ensure_ascii=False)}, {json.dumps(c['cap'][1], ensure_ascii=False)}]," for c in v) + "\n  ] }," for i, v in data.items())
            j.write_text(re.sub(r"export const VIDEOS = \{.*?\n?\};", lambda _: "export const VIDEOS = {\n" + body + "\n};", s, count=1, flags=re.S))
        else:
            board, lang, *tall = sys.argv[3].split("."); W, H = (1080, 1920) if tall else (1920, 1080)
            pg.evaluate("l => import('./js/lang.js').then(m => m.setLang(l))", lang); titles = pg.evaluate("b => import('./js/steps.js').then(m => Object.fromEntries(m.STEPS(b).map((s, i) => [b + '/' + s.id, [String(i), s.title]])))", board)
            f = pg.evaluate("([i,w,h,o]) => makeFilm(i,w,h,o)", [board + "/all", W, H, {"captions": lang, "titles": titles}]); shoot(out / f"{sys.argv[3]}.mp4", f["seconds"], 22)
    elif what in REEL:
        scene, W, H, fps, *_ = REEL[what]; pg = b.new_page(viewport={"width": W, "height": H}); pg.goto(URL + "icon.svg"); pg.goto(URL + "?level=0#/install"); pg.wait_for_timeout(2000)
        pg.add_script_tag(content=(root / "tools/reel.js").read_text(), type="module"); pg.wait_for_function("window.reelReady"); pg.evaluate("w => { window.WORDMARK = w }", (root / "media/brand/logos/wordmark.svg").read_text())
        for i in range(round(pg.evaluate("([n,w,h]) => reel(n,w,h)", [scene, W, H]) * fps)): pg.evaluate("([i,f]) => shot(i,f)", [i, fps]); pg.screenshot(path=str(out / f"{i:04d}.png"))
    elif what in ("sandbox", "maker", "app"): tour(b, what, out)
    else:
        pg = b.new_page(viewport={"width": 800, "height": 600}); pg.goto(URL + "icon.svg"); pg.goto(URL + "?level=0#/build"); pg.wait_for_timeout(3000)
        ids = pg.evaluate("""(async()=>{const D=await (await import('./js/drawing.js')).makeDrawing(),M=await import('./js/steps.js'),S=[];for(const v of ['camera','amoled'])S.push(...M.STEPS(v).filter(s=>s.scene).map(s=>({...s,v,key:(v==='amoled'?'amoled_':'')+s.id})));window.shot=async(id,u)=>{const s=S.find(x=>x.key===id);await D.version(s.v);if(s.scene.eyes)for(let i=0;i<17;i++)D.live(i*33);D.draw(s,u,900,800,1);return D.canvas.toDataURL('image/png')};return S.map(s=>s.key)})()""")
        for i in ids:
            for u in (0, 1): (out / f"{i}_{u * 100:03d}.png").write_bytes(base64.b64decode(pg.evaluate("([i,u])=>shot(i,u)", [i, u]).split(",")[1]))
        print(*ids)
    b.close()
if what == "app":                                                                                              # a phone around it
    from PIL import Image, ImageDraw
    mask = Image.new("L", (2 * 830, 2 * 1610)); ImageDraw.Draw(mask).rounded_rectangle([0, 0, 1659, 3219], 180, fill=255); inner = Image.new("L", (1560, 3120)); ImageDraw.Draw(inner).rounded_rectangle([0, 0, 1559, 3119], 132, fill=255); mask, inner = mask.resize((830, 1610), Image.LANCZOS), inner.resize((780, 1560), Image.LANCZOS)
    for f in out.glob("[0-9]*.png"): im, page = Image.new("RGBA", (830, 1610)), Image.open(f).convert("RGB").resize((780, 1560)); im.paste("#2b3040", (0, 0), mask); im.paste(page, (25, 25), inner); im.save(f)
if what in GIF and shutil.which("gifski"):
    fps, w, q = GIF[what]; subprocess.run(["gifski", "--quiet", "--fps", str(fps), "--width", str(w), "--quality", str(q), "-o", str(out / f"{what}.gif"), *map(str, sorted(out.glob("[0-9]*.png")))], check=True); print(out / f"{what}.gif")
