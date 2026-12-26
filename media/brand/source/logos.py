"""Draws the sixteen logos into ../logos, and the letters the animated ones use into anim.json.

    pip install fonttools skia-pathops
    python3 media/brand/source/logos.py

letters.json holds the outlines of Anybody (SIL Open Font License) at five widths, so nothing here depends on an installed font.
"""
import json, math, re
from pathlib import Path
from fontTools.svgLib.path import parse_path
from fontTools.pens.recordingPen import RecordingPen
HERE=Path(__file__).resolve().parent; L=json.loads((HERE/'letters.json').read_text()); OUT=str(HERE.parent/'logos')+'/'

INK,MINT,BLUE,PAPER,SUN='#07080c','#3df2b0','#1646d6','#eceef3','#ffc42e'
def star(R=40,r=22.5,ro=9.5,ri=9,rot=0,cx=0,cy=0,n=5):
    P=[]
    for i in range(2*n):
        a=-math.pi/2+math.pi*i/n+rot; q=R if i%2==0 else r; P.append((cx+q*math.cos(a),cy+q*math.sin(a),ro if i%2==0 else ri))
    d=''
    for i,(x,y,rho) in enumerate(P):
        ax,ay,_=P[i-1]; bx,by,_=P[(i+1)%len(P)]; u=(ax-x,ay-y); v=(bx-x,by-y); lu=math.hypot(*u); lv=math.hypot(*v); u=(u[0]/lu,u[1]/lu); v=(v[0]/lv,v[1]/lv)
        th=math.acos(max(-1,min(1,u[0]*v[0]+u[1]*v[1]))); t=rho/math.tan(th/2); s=(x+u[0]*t,y+u[1]*t); e=(x+v[0]*t,y+v[1]*t); sw=1 if i%2==0 else 0
        d+=('M' if i==0 else 'L')+f'{s[0]:.2f} {s[1]:.2f}A{rho} {rho} 0 0 {sw} {e[0]:.2f} {e[1]:.2f}'
    return d+'Z'
def pill(cx,cy,w,h):                                                # a tall eye, drawn the other way round so it cuts a hole
    r=w/2; return f'M{cx-r:.2f} {cy-h/2+r:.2f}V{cy+h/2-r:.2f}A{r} {r} 0 0 0 {cx+r:.2f} {cy+h/2-r:.2f}V{cy-h/2+r:.2f}A{r} {r} 0 0 0 {cx-r:.2f} {cy-h/2+r:.2f}Z'
def word(tag='wide',x=0,y=0,size=100,track=0,swap={}):
    """the name as paths. swap: index -> function(x, adv, unit) returning (svg, advance)"""
    f=L[tag]; k=size/1000; u=size/f['upm']; out=[]; X=x
    for i,l in enumerate(f['letters'][:10]):
        if i in swap: s,adv=swap[i](X,l['adv']*k,u,l); out.append(s); X+=adv+track; continue
        out.append(f'<path transform="translate({X:.2f} {y}) scale({u:.5f} {-u:.5f})" d="{l["d"]}"/>'); X+=l['adv']*k+track
    return ''.join(out),X-track-x
def svg(name,vb,body,defs=''):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{"<defs>"+defs+"</defs>" if defs else ""}{body}</svg>'; open(OUT+name+'.svg','w').write(s); return s
CH='<linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset=".02" stop-color="#fff"/><stop offset=".30" stop-color="#c4ccdd"/><stop offset=".455" stop-color="#8791a8"/><stop offset=".47" stop-color="#171b27"/><stop offset=".60" stop-color="#4b546b"/><stop offset=".80" stop-color="#aab4c8"/><stop offset="1" stop-color="#f4f7fc"/></linearGradient><linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#7d879d"/><stop offset="1" stop-color="#fff"/></linearGradient><radialGradient id="g" cx=".5" cy=".35" r=".75"><stop stop-color="#7dffd3"/><stop offset=".6" stop-color="#3df2b0"/><stop offset="1" stop-color="#12b67d"/></radialGradient>'
B=star(); box='-47 -47 94 94'
# 1 chrome
eye=lambda x,w=9.6,h=14.6:f'<rect x="{x-w/2}" y="{-h/2+.5}" width="{w}" height="{h}" rx="{w/2}" fill="url(#g)"/><circle cx="{x+1.4}" cy="-3.4" r="1.7" fill="#fff"/>'
svg('01-chrome',box,f'<path d="{B}" fill="url(#c)" stroke="url(#e)" stroke-width="1.1"/><circle cy="1" r="18.4" fill="url(#e)"/><circle cy="1" r="17.4" fill="#04050a"/><g transform="translate(0 .6)">{eye(-6.9)}{eye(6.9)}</g>',CH)
# 2 solid: the body, its round window, two eyes. One colour
def ring(cx,cy,r): return f'M{cx-r} {cy}A{r} {r} 0 0 0 {cx+r} {cy}A{r} {r} 0 0 0 {cx-r} {cy}Z'
def ov(cx,cy,a,b): return f'M{cx-a} {cy}A{a} {b} 0 0 1 {cx+a} {cy}A{a} {b} 0 0 1 {cx-a} {cy}Z'
SOLID=f'{B}{ring(0,1,18.6)}{ov(-7.1,1,5.4,7.6)}{ov(7.1,1,5.4,7.6)}'
svg('02-cutout',box,f'<path d="{SOLID}" fill="{MINT}"/>')
# 3 blueprint
svg('03-blueprint-small',box,f'<path d="{B}" fill="none" stroke="#fff" stroke-width="5"/><g fill="#fff"><rect x="-13" y="-9" width="10" height="20" rx="5"/><rect x="3" y="-9" width="10" height="20" rx="5"/></g>')
svg('03-blueprint','-52 -49 104 104',f'<g fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"><path d="{B}"/><circle cy="1" r="17"/><circle cy="1" r="14.6" stroke-width=".7"/><g stroke-width=".55" stroke-dasharray="5 1.5 1 1.5"><path d="M0 -47V47M-46 1H46"/></g><g stroke-width=".7"><path d="M-38.6 44.5H38.6M-38.6 42.4v4.2M38.6 42.4v4.2"/></g></g><g fill="#fff"><rect x="-9.8" y="-6" width="6.6" height="14" rx="3.3"/><rect x="3.2" y="-6" width="6.6" height="14" rx="3.3"/></g>')
# 4 sticker: leaning, winking
W=star(rot=-.2); K='#ff4f8b'
svg('04-wink',box,f'<g stroke-linejoin="round"><path d="{W}" fill="{INK}" stroke="{INK}" stroke-width="12" transform="translate(2.4 3.2)"/><path d="{W}" fill="#fff" stroke="#fff" stroke-width="10.5"/><path d="{W}" fill="{K}" stroke="{INK}" stroke-width="2.8"/></g><g transform="rotate(-11.5)"><circle cy="1" r="19" fill="{INK}"/><path d="M-13.4 2.4q5.4 -6.6 10.8 0" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3.6"/><ellipse cx="7.6" cy="0" rx="5.8" ry="8" fill="#fff"/><circle cx="9.6" cy="-3" r="2" fill="{INK}"/></g>')
# 5 pixel: the same star seen through a screen of 17 dots
import itertools
rows=["........X........",".......XXX.......",".......XXX.......","......XXXXX......","......XXXXX......","XXXXXXXXXXXXXXXXX","XXXXXX.....XXXXXX",".XXX.........XXX.","..X..OO...OO..X..","..X..OO...OO..X..","..X..OO...OO..X..","..XX.OO...OO.XX..","..XXX.......XXX..","..XXXXXXXXXXXXX..",".XXXXXXX.XXXXXXX.",".XXXXX.....XXXXX.",".XXX.........XXX."]
px=5; col={'X':'#ffc42e','O':'#fff'}
body=''.join(f'<rect x="{x*px-42.5}" y="{y*px-41.5}" width="4.5" height="4.5" fill="{col[c]}"/>' for y,r in enumerate(rows) for x,c in enumerate(r) if c in col)
svg('05-pixel',box,body)
# 6 wordmark whose o looks at you
def oface(X,adv,u,l):
    rec=RecordingPen(); parse_path(l['d'],rec); first=re.split(r'(?<=Z)',l['d'])[0]; w=adv
    pts=[p for op,a in rec.value for p in a if p]; ys=[p[1] for p in pts]; xs=[p[0] for p in pts]; cx=X+(min(xs)+max(xs))/2*u; cy=-(min(ys)+max(ys))/2*u; h=(max(ys)-min(ys))*u; ww=(max(xs)-min(xs))*u
    return f'<path transform="translate({X:.2f} 0) scale({u:.5f} {-u:.5f})" d="{first}"/><g class="eyes"><rect x="{cx-ww*.165-h*.105:.2f}" y="{cy-h*.27:.2f}" width="{h*.21:.2f}" height="{h*.54:.2f}" rx="{h*.105:.2f}"/><rect x="{cx+ww*.165-h*.105:.2f}" y="{cy-h*.27:.2f}" width="{h*.21:.2f}" height="{h*.54:.2f}" rx="{h*.105:.2f}"/></g>',adv
w6,W6=word(swap={5:oface})
svg('07-eyes-in-the-o',f'-4 -84 {W6+8:.1f} 112',f'<g fill="#fff">{w6}</g><style>.eyes{{fill:{INK}}}</style>')
# 7 the star is the a
def astar(X,adv,u,l):
    return f'<g transform="translate({X+46:.2f} -36) scale(1.1)"><path fill="{MINT}" fill-rule="nonzero" d="{SOLID}"/></g>',92
w7,W7=word(swap={2:astar}); svg('08-star-is-the-a',f'-4 -92 {W7+8:.1f} 120',f'<g fill="#fff">{w7}</g>')
# plain word, for lockups
w0,W0=word(); svg('00-plain-word',f'-2 -84 {W0+4:.1f} 112',f'<g fill="currentColor">{w0}</g>')
# 8 an eye with a star for a pupil
P=star(20,11,4.6,4.2)
svg('06-eye','-50 -50 100 100',f'<circle r="46" fill="#fff"/><circle r="37.5" fill="{BLUE}"/><circle r="37.5" fill="none" stroke="{INK}" stroke-width="3.4"/><path d="{P}" fill="{INK}" transform="translate(0 1.4) scale(1.28)"/><circle cx="17" cy="-19" r="8" fill="#fff"/><circle cx="-18.5" cy="19" r="3.6" fill="#fff"/>')

# ── the written ones, from 9 on ──
def ring(cx,cy,r): return f'M{cx-r} {cy}A{r} {r} 0 0 0 {cx+r} {cy}A{r} {r} 0 0 0 {cx-r} {cy}Z'
def ov(cx,cy,a,b): return f'M{cx-a} {cy}A{a} {b} 0 0 1 {cx+a} {cy}A{a} {b} 0 0 1 {cx-a} {cy}Z'
B=star(); SOLID=f'{B}{ring(0,1,18.6)}{ov(-7.1,1,5.4,7.6)}{ov(7.1,1,5.4,7.6)}'
def box(d):
    rec=RecordingPen(); parse_path(d,rec); p=[q for op,a in rec.value for q in a if q]; xs=[q[0] for q in p]; ys=[q[1] for q in p]; return min(xs),min(ys),max(xs),max(ys)
def parts(l): return [c for c in re.split(r'(?<=Z)',l['d']) if c.strip()]
def at(X,u,d,extra=''): return f'<path transform="translate({X:.2f} 0) scale({u:.5f} {-u:.5f})" d="{d}" {extra}/>'
def geo(X,u,d): x0,y0,x1,y1=box(d); return X+(x0+x1)/2*u, -(y0+y1)/2*u, (x1-x0)*u, (y1-y0)*u
def glyph(x,y,s,body): return f'<g transform="translate({x:.2f} {y:.2f}) scale({s})">{body}</g>'
sol=lambda c:f'<path fill="{c}" d="{SOLID}"/>'
def swapstar(s,adv,y,body): return lambda X,a,u,l:(glyph(X+adv/2,y,s,body),adv)

import pathops
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.svgPathPen import SVGPathPen
def flat(l,X,k,y=0):                                              # one letter as one clean outline, already in place
    q=pathops.Path(); parse_path(l['d'],TransformPen(q.getPen(),(k,0,0,-k,X,y))); q.simplify(fix_winding=True); o=SVGPathPen(None,ntos=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')); q.draw(o); return o.getCommands()
def word(tag='wide',size=100,track=0,swap={},ix=range(10),y=0,x=0):
    f=L[tag]; k=size/f['upm']; o=[]; X=x
    for i in ix:
        l=f['letters'][i]; adv=l['adv']*size/1000
        if i in swap: g,adv=swap[i](X,adv,k,l); o.append(g)
        else: o.append(f'<path d="{flat(l,X,k,y)}"/>')
        X+=adv+track
    return ''.join(o),X-track-x
FACE=lambda c,eye='#fff',hole=INK,lid='':f'<path d="{B}" fill="{c}"/><circle cy="1" r="19.4" fill="{hole}"/><ellipse cx="-8" cy="1" rx="7.4" ry="10" fill="{eye}"/><ellipse cx="8" cy="1" rx="7.4" ry="10" fill="{eye}"/><circle cx="-5.4" cy="0" r="4.7" fill="{hole}"/><circle cx="10.6" cy="0" r="4.7" fill="{hole}"/><circle cx="-3.8" cy="-2" r="1.8" fill="{eye}"/><circle cx="12.2" cy="-2" r="1.8" fill="{eye}"/>'
NAMES={9:'star-is-the-o',10:'g-and-o-are-eyes',11:'two-floors',12:'o-is-the-screen',13:'tall',14:'sticker',15:'blueprint',16:'thin'}
def keep(n,vb,body,bg,name): svg(f'{n:02d}-{NAMES[n]}',vb,body)
w,W=word(swap={5:swapstar(1.16,95,-34,FACE(MINT))}); keep(9,f'-4 -92 {W+8:.1f} 122',f'<g fill="#fff">{w}</g>',INK,'La estrella es la o')
def eyed(X,adv,k,l):
    d=flat(l,X,k); c=[q for q in re.split(r'(?<=Z)',d) if q.strip()]
    def area(q):
        rec=RecordingPen(); parse_path(q,rec); p=[a[-1] for op,a in rec.value if a]; return sum(p[i][0]*p[i-1][1]-p[i-1][0]*p[i][1] for i in range(len(p)))
    A=[area(q) for q in c]; main=max(A,key=abs); hole=[q for q,z in zip(c,A) if z*main<0]; h=max(hole,key=lambda q:box(q)[2]-box(q)[0]); x0,y0,x1,y1=box(h); cx,cy=(x0+x1)/2,(y0+y1)/2; r=16.5
    return f'<path d="{d}"/><ellipse cx="{cx:.2f}" cy="{cy:.2f}" rx="{(x1-x0)/2+3:.2f}" ry="{(y1-y0)/2+2:.2f}"/><circle cx="{cx+4:.2f}" cy="{cy:.2f}" r="{r}" fill="{INK}"/><circle cx="{cx+10:.2f}" cy="{cy-6:.2f}" r="5.6" fill="#fff"/><circle cx="{cx-3:.2f}" cy="{cy+6.8:.2f}" r="2.4" fill="#fff"/>',adv
w,W=word(swap={4:eyed,5:eyed}); keep(10,f'-4 -84 {W+8:.1f} 112',f'<g fill="{MINT}">{w}</g>',INK,'La g y la o son los ojos')
b,wb=word(ix=range(4,10)); a,wa=word(ix=range(4),swap={2:swapstar(1.16,95,-34,FACE(SUN,hole='#1230a0'))}); k=wb/wa
keep(11,f'-6 {-92*k:.1f} {wb+12:.1f} {92*k+122:.1f}',f'<g fill="#fff"><g transform="scale({k:.4f})">{a}</g><g transform="translate(0 96)">{b}</g></g>','#1646d6','Dos pisos')
def tank(X,adv,k,l):
    r=39; cx=X+43; cy=-31; g=f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff"/><circle cx="{cx}" cy="{cy}" r="{r-5.5}" fill="#0b0d14"/><clipPath id="t"><circle cx="{cx}" cy="{cy}" r="{r-5.5}"/></clipPath><g clip-path="url(#t)"><path d="M{cx-40} -27q10 -6 20 0t20 0t20 0t20 0V20H{cx-40}Z" fill="#5fd84a"/><circle cx="{cx-17}" cy="-11" r="2.6" fill="#fff" opacity=".6"/><circle cx="{cx+15}" cy="-8" r="3.4" fill="#fff" opacity=".6"/></g>'
    for d in(-11.5,11.5): g+=f'<ellipse cx="{cx+d}" cy="{cy-2}" rx="10" ry="13.4" fill="#fff"/><circle cx="{cx+d+2.6}" cy="{cy-1}" r="6.2" fill="#0b0d14"/><circle cx="{cx+d+4.8}" cy="{cy-3.8}" r="2.2" fill="#fff"/>'
    return g,86
w,W=word(swap={5:tank}); keep(12,f'-4 -84 {W+8:.1f} 112',f'<g fill="#fff">{w}</g>',INK,'La o es la pantalla')
w,W=word('narrow',132,1.5,{2:swapstar(1.55,114,-46,FACE('#ff4f8b'))}); keep(13,f'-4 -118 {W+8:.1f} 152',f'<g fill="{INK}">{w}</g>','#ffe9d6','Alta y apretada')
WK=f'<g transform="rotate(-9)"><path d="{B}" fill="{MINT}"/><circle cy="1" r="19.4" fill="{INK}"/><path d="M-14 2.6q5.6 -7 11.2 0" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3.8"/><ellipse cx="8" cy="0" rx="7" ry="9.6" fill="#fff"/><circle cx="10.4" cy="-1" r="4.6" fill="{INK}"/><circle cx="12" cy="-3" r="1.7" fill="#fff"/></g>'
sw=lambda body:{2:swapstar(1.24,97,-35,body)}
w,W=word(track=2,swap=sw(WK)); wo,_=word(track=2,swap=sw(f'<path transform="rotate(-9)" d="{B}" style="stroke-width:calc(var(--s) / 1.24)"/>'))
keep(14,f'-18 -106 {W+38:.1f} 154',f'<g stroke-linejoin="round"><g fill="{INK}" stroke="{INK}" style="--s:26;stroke-width:26" transform="translate(3 5)">{wo}</g><g fill="#fff" stroke="#fff" style="--s:15;stroke-width:15">{wo}</g></g><g fill="{INK}">{w}</g>',SUN,'Calcomania')
BP=f'<g stroke-width="1.25"><path d="{B}" fill="#1646d6"/><circle cy="1" r="19.4" fill="none"/></g><g fill="#fff" stroke="none"><ellipse cx="-8" cy="1" rx="6.8" ry="9.4"/><ellipse cx="8" cy="1" rx="6.8" ry="9.4"/></g><g fill="#1646d6" stroke="none"><circle cx="-5.6" cy="0" r="4"/><circle cx="10.4" cy="0" r="4"/></g>'
w,W=word(track=1,swap={2:swapstar(1.2,97,-34,BP)})
keep(15,f'-8 -96 {W+16:.1f} 136',f'<g fill="none" stroke="#fff" stroke-width=".7"><path d="M-8 0H{W+8:.1f}M-8 -59H{W+8:.1f}" stroke-dasharray="7 2.5 1.5 2.5" opacity=".7"/></g><g fill="#1646d6" stroke="#fff" stroke-width="1.5" stroke-linejoin="round">{w}</g><g fill="none" stroke="#fff" stroke-width=".9"><path d="M0 31H{W:.1f}M0 27v8M{W:.1f} 27v8"/></g>','#1646d6','Plano')
def ist(X,adv,k,l):
    d=flat(l,X,k); c=[q for q in re.split(r'(?<=Z)',d) if q.strip()]; c.sort(key=lambda q:-box(q)[3]); x0,y0,x1,y1=box(c[-1]); return f'<path d="{c[0]}"/><path transform="translate({(x0+x1)/2:.2f} {(y0+y1)/2-4:.2f}) scale(.3)" d="{B}" fill="{MINT}"/>',adv
w,W=word('thin',track=3,swap={2:swapstar(1.04,92,-32,FACE(MINT)),9:ist}); keep(16,f'-4 -92 {W+8:.1f} 122',f'<g fill="#fff">{w}</g>','#12141c','Fina')

# ── what anim.js moves ──
def letters(ix,tag='wide',size=100,track=0,gap=None,adv0=0):
    f=L[tag]; k=size/f['upm']; o=[]; X=0
    for i in ix:
        l=f['letters'][i]; a=l['adv']*size/1000
        if i==gap: o.append({'star':1,'x':X+adv0/2,'adv':adv0}); X+=adv0+track; continue
        o.append({'d':flat(l,0,k),'x':X,'adv':a}); X+=a+track
    return {'items':o,'w':X-track}
D={'9':letters(range(10),gap=5,adv0=95),'11a':letters(range(4),gap=2,adv0=95),'11b':letters(range(4,10)),'15':letters(range(10),track=1,gap=2,adv0=97),'B':B}
(HERE/'anim.json').write_text(json.dumps(D))
