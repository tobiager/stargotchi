"""Films the pictures of the README from the website itself, frame by frame.

    python3 tools/film.py banner|cover|steps|bodies|eyes|moods <folder>      (needs: pip install playwright pillow, and Chrome)

banner  writes frames to turn into a GIF:  gifski --fps 20 --width 1280 -o media/banner.gif folder/*.png
moods   the same, for media/reactions.gif
steps   writes the drawings that tools/make_steps.py turns into docs/steps
"""
import base64, functools, http.server, math, os, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root, what, out = Path(__file__).resolve().parent.parent, sys.argv[1], Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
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
HIDE = "#top,.hero,.scrollcue,.alive,#toast{display:none!important}.pieces{display:none!important}.till{display:none!important}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    if what in ("banner", "cover"):
        W, H = (1280, 560) if what == "banner" else (1200, 630); pg = b.new_page(viewport={"width": W, "height": H}); pg.goto(URL); pg.wait_for_function("window.sgHome && sgHome.S && sgHome.S.ok"); pg.wait_for_timeout(6000)
        pg.evaluate("sgHome.hold()"); pg.wait_for_timeout(300)
        if what == "cover":
            pg.add_style_tag(content="#top,.scrollcue,.side{display:none!important}.hero h1{font-size:4.1rem!important;visibility:visible!important}"); pg.evaluate("(()=>{for(let i=0;i<40;i++)sgHome.shot(20000+i*33,0)})()"); pg.screenshot(path=str(out / "cover.png"))
        else:
            pg.add_style_tag(content=HIDE); FPS, END = 20, 10.4; n = int(FPS * END); pg.evaluate("(()=>{sgHome.S.extra.look=null;for(let i=0;i<30;i++)sgHome.shot(i*33,0)})()")
            for i in range(n):
                s = i / FPS
                if s in (0.4, 9.2): pg.evaluate("sgHome.S.me.pet.react(4)")
                pg.evaluate("([t,p,b])=>sgHome.shot(t,p,b)", [2000 + s * 1000, story(s), ease((s - 8.9) / 1.4)]); pg.screenshot(path=str(out / f"{i:04d}.png"))
    elif what in ("bodies", "eyes", "moods"):
        W, H = {"bodies": (1500, 1060), "eyes": (1500, 660), "moods": (1200, 500)}[what]; pg = b.new_page(viewport={"width": W, "height": H}); pg.goto(URL + "icon.svg"); pg.goto(URL + "#/install"); pg.wait_for_timeout(2500)
        pg.evaluate("""async ([what,W,H])=>{
          const {Engine:E}=await import('./js/engine.js'),{studio}=await import('./js/snap.js'); await E.load(); document.body.innerHTML=''; document.body.style.cssText='margin:0;background:#07080c;overflow:hidden';
          const c=document.createElement('canvas'),x=c.getContext('2d'); c.width=W;c.height=H;document.body.append(c); const word=(s,X,Y,f='600 17px Instrument',k='#c9cfdc')=>{x.font=f;x.fillStyle=k;x.textAlign='center';x.fillText(s,X,Y)}; await Promise.all(['600 17px Instrument','900 30px Anybody'].map(f=>document.fonts.load(f)));
          const disc=(p,X,Y,R)=>{const q=document.createElement('canvas');q.width=q.height=Math.round(R*2);p.draw(q);x.save();x.beginPath();x.arc(X,Y,R,0,7);x.clip();x.drawImage(q,X-R,Y-R);x.restore();x.strokeStyle='#ffffff24';x.beginPath();x.arc(X,Y,R,0,7);x.stroke()};
          x.fillStyle='#07080c';x.fillRect(0,0,W,H); try{x.fontStretch='extra-expanded';x.font='900 26px Anybody';x.fillText('.',0,0);x.fontStretch='normal'}catch(e){} await new Promise(r=>setTimeout(r,300));
          if(what==='bodies'){const D=await studio(),L=[['star','chrome',256,'Star'],['heart','rose',9128,'Heart'],['cat','prism',14003,'Cat'],['ghost','onyx',21777,'Ghost'],['bunny','gold',5010,'Bunny'],['flower','steel',27011,'Flower']];
            L.forEach(([b,f,l,n],i)=>{const o=document.createElement('canvas');o.width=500;o.height=470;const p=new E.Pet(E.lookCode(l),i+3);p.rare=0;for(let k=0;k<50;k++)p.update(33,{motion:[-.25,.1,1]});D.shoot(b,f,o,{yaw:-.3+(i%3)*.3,pitch:.08,pet:p});const X=i%3*500,Y=(i/3|0)*530;const g=x.createRadialGradient(X+250,Y+240,20,X+250,Y+240,270);g.addColorStop(0,'#232a3c');g.addColorStop(1,'#07080c');x.fillStyle=g;x.fillRect(X,Y,500,530);x.drawImage(o,X,Y+6);try{x.fontStretch='extra-expanded'}catch(e){}word(n,X+250,Y+510,'900 26px Anybody','#fff');try{x.fontStretch='normal'}catch(e){}})}
          if(what==='eyes'){let s=20261;const r=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff,n=E.PALETTES*E.FACES*E.EXTRAS;for(let i=0;i<55;i++){const p=new E.Pet(E.lookCode(Math.floor(r()*n)),i+1);p.rare=0;for(let k=0;k<45;k++)p.update(33,{});disc(p,68+(i%11)*136.4,68+(i/11|0)*131,60);p.free()}}
          if(what==='moods'){const M=[[0,4,'happy'],[0,5,'in love'],[0,6,'angry'],[0,1,'dizzy'],[0,2,'cold'],[0,10,'party'],[1,13,'galaxy'],[1,5,'hypnosis'],[1,15,'on fire'],[1,17,'matrix'],[1,21,'disco'],[1,9,'tears']],P=M.map((m,i)=>{const p=new E.Pet(E.lookCode([256,1300,9000,14100,2060,24100,256,5130,11800,256,18700,7700][i]),i+1);p.rare=0;for(let k=0;k<30;k++)p.update(33,{});return p});
            window.tick=(i)=>{x.fillStyle='#07080c';x.fillRect(0,0,W,H);P.forEach((p,k)=>{const [f,n,t]=M[k];if(i===4)f?p.fx(n,9):p.react(n);p.update(50,{motion:[0,0,1]});disc(p,100+k%6*200,98+(k/6|0)*250,88);word(t,100+k%6*200,220+(k/6|0)*250)})}}
        }""", [what, W, H]); pg.wait_for_timeout(600)
        if what == "moods":
            for i in range(66): pg.evaluate("tick(%d)" % i); pg.screenshot(path=str(out / f"{i:04d}.png"))
        else: pg.screenshot(path=str(out / f"{what}.png"))
    else:
        pg = b.new_page(viewport={"width": 800, "height": 600}); pg.goto(URL + "icon.svg"); pg.goto(URL + "#/build"); pg.wait_for_timeout(3000)
        ids = pg.evaluate("""(async()=>{const D=await (await import('./js/drawing.js')).makeDrawing(),S=(await import('./js/steps.js')).STEPS().filter(s=>s.scene);window.shot=(id,u)=>{const s=S.find(x=>x.id===id);if(s.scene.eyes)for(let i=0;i<17;i++)D.live(i*33);D.draw(s,u,900,800,1);return D.canvas.toDataURL('image/png')};return S.map(s=>s.id)})()""")
        for i in ids:
            for u in (0, 1): (out / f"{i}_{u * 100:03d}.png").write_bytes(base64.b64decode(pg.evaluate("([i,u])=>shot(i,u)", [i, u]).split(",")[1]))
        print(*ids)
    b.close()
