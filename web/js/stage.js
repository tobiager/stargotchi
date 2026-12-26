// One star, one 3D canvas, shared by every page that shows him.
import { T, Ink, buildStar, packedStar, studioLight, hollow, fit, shellMaterial, FINISHES, calm } from "./scene.js";
import { Engine } from "./engine.js";
import { store } from "./lang.js";
import { quality, pace } from "./quality.js";

export const EV = { shake: 0, tap: 1, stroke: 2, loud: 3, cold: 4, face: 5, like: 6, dislike: 7, palm: 8, peace: 9, one: 10, peer: 11 };
let one;
export const getStage = () => (one ||= make());

async function make() {
  await Engine.load();
  const q = new URLSearchParams(location.search);
  const me = {
    pet: new Engine.Pet(Engine.valid(q.get("p") || "") || Engine.valid(store.get("code") || "") || Engine.defaultCode()),
    name: (q.get("n") || store.get("name") || "stargotchi").slice(0, 16), finish: [q.get("f"), store.get("finish")].find((f) => FINISHES[f]) || "chrome",
  };
  const extra = { temp: 21, noise: 0, tilt: [0, 0], walk: false, battery: 0.8, power: 0, light: null, upside: null, speed: 1, shake: 0, loudT: 0, cold: 0, loud: 0, touch: null, face: null, gesture: null, gestureT: 0, motion: null, look: null, lookT: 0 };
  const eyes = document.createElement("canvas"); eyes.width = eyes.height = 360;
  const S = { ...me, me, extra, eyes, ok: false, save() { store.set("code", me.pet.code); store.set("name", me.name); store.set("finish", me.finish); } };

  let last = 0, drag = 0, drawn = 0;
  S.kick = (v) => (drag = v);
  /** Lets time pass for him. Every page that shows him calls this once per frame. seen: false while nobody can see his face. */
  S.live = (now, seen = true) => {
    if (seen) pace(now);
    const ms = Math.max(0, Math.min(250, now - last || 16)); last = now; const e = extra, s = { temp: e.temp, battery: e.battery, power: e.power ? (e.battery >= 0.995 ? 2 : 1) : 0, light: e.light, motion: [e.tilt[0], e.tilt[1], 1] };
    if (e.power && e.fill) e.battery = Math.min(1, e.battery + ms * e.speed / 90000);                          // a minute and a half from empty to full
    if (e.motion) s.motion = [...e.motion]; else if (e.upside != null) s.motion = [0, e.upside ? -1 : 1, 0];
    const shaking = e.shake > 0; if (shaking) e.shake -= ms;
    else if (Math.abs(drag) > 0.05) { s.motion = [drag * (Math.sin(now / 20) > 0 ? 1 : -1), 0, 1]; drag *= 0.93; }
    if (e.cold > 0) { e.cold -= ms; s.temp = -6; }
    s.loud = Math.max(e.loud, e.noise); if (e.loudT > 0) { e.loudT -= ms; s.loud = 1; }
    if (e.touch) s.touch = e.touch;
    if (e.gestureT > 0) { e.gestureT -= ms; s.gesture = e.gesture; } else if (e.sign != null) s.gesture = e.sign;
    if (e.face) s.face = e.face; else if (e.look && now - e.lookT < 1800 && !e.motion && !(e.shake > 0)) s.motion = [e.look[0] * 0.9, e.look[1] * 0.9, 1];
    const n = Math.max(1, Math.ceil(ms / (e.walk || shaking ? 20 : 50)));                // on a slow computer he lives several moments per frame, so he never goes in slow motion
    for (let k = 0; k < e.speed * n; k++) { if (shaking) { const at = now - ms + (k + 1) * ms / n; s.motion = [Math.sin(at / 22) * 2.6, Math.cos(at / 31) * 1.6, 1]; } else if (e.walk) { e.beat = (e.beat || 0) + ms / n / 1000; s.motion = [e.tilt[0], 1 + 0.32 * Math.sin(e.beat * 6.2832 * 1.85), 0.1]; } me.pet.update(ms / n, s); }
    if (seen && now - drawn >= quality.blink) { drawn = now; me.pet.draw(eyes); if (S.tex) S.tex.needsUpdate = true; }
    return ms;
  };
  try {
    const canvas = document.createElement("canvas"), r = new T.WebGLRenderer({ canvas, antialias: quality.level < 3, alpha: true, powerPreference: "high-performance" });
    r.toneMapping = T.NoToneMapping; r.transmissionResolutionScale = 0.75;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(22, 1, 10, 4000), tex = new T.CanvasTexture(eyes); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const [geo] = await Promise.all([packedStar(), studioLight(r, scene)]), star = buildStar({ eyes: tex, geo, finish: me.finish }), ink = new Ink(r);
    scene.add(star.root); await Promise.all([r.compileAsync(scene, camera), ink.warm(camera)]);                      // the video card gets everything ready on its own time, and the page doesn't freeze
    Object.assign(S, { canvas, r, scene, camera, tex, star, geo, ink, ok: true });
    S.now = star; S.setFinish = (f) => { me.finish = f; const m = shellMaterial(f); for (const s of [star, S.mine]) if (s) { s.front.children.concat(s.back.children).forEach((o) => (o.material = m)); s.skin = m; } };
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); S.lost = true; }); canvas.addEventListener("webglcontextrestored", () => { S.lost = false; S.fresh = true; });      // a tired video card can let go of the drawing: it is picked up again
    quality.watch(() => (S.fresh = true));
    S.size = (w, h) => { const d = quality.detail(w, h); if (S.w !== w || S.h !== h || S.d !== d) { r.setPixelRatio(d); r.setSize(w, h, false); S.w = w; S.h = h; S.d = d; return true; } };
    /** One picture of him as he stands, for the pages where he is the only thing in the window. */
    S.shoot = () => { hollow(S.now, Math.abs(S.now.front.position.z - S.now.front.home.z) < 0.01); r.setScissorTest(false); r.setViewport(0, 0, S.w, S.h); r.render(scene, camera); };
    /** What's behind him on the pages where he stands still, inside the 3D scene so the clear plastic can bend it. null: whatever the page has. */
    S.paper = (w, h, color = "#0b0d14", line = "rgba(255,255,255,.055)", grid = 40) => {
      if (!w) { scene.background?.dispose?.(); scene.background = null; return; }
      const k = Math.min(devicePixelRatio || 1, 1.5), c = document.createElement("canvas"); c.width = w * k; c.height = h * k; const x = c.getContext("2d"); x.scale(k, k);
      x.fillStyle = color; x.fillRect(0, 0, w, h); const lamp = x.createRadialGradient(w / 2, h * 0.36, 0, w / 2, h * 0.42, Math.max(w, h) * 0.62); lamp.addColorStop(0, "rgba(150,170,215,.26)"); lamp.addColorStop(1, "rgba(150,170,215,0)"); x.fillStyle = lamp; x.fillRect(0, 0, w, h); x.fillStyle = line; for (let i = 0; i < w; i += grid) x.fillRect(i, 0, 1, h); for (let i = 0; i < h; i += grid) x.fillRect(0, i, w, 1);
      const b = new T.CanvasTexture(c); b.colorSpace = T.SRGBColorSpace; scene.background?.dispose?.(); scene.background = b;
    };
  } catch (err) { console.warn("no 3D here", err); }
  return S;
}

/** Touching him: a tap pokes, moving on the screen strokes, dragging the body wags it. */
export function hands(S, node, { onTurn } = {}) {
  let g = null; const ray = (e) => {
    const b = node.getBoundingClientRect(), p = new T.Vector3(), o = S.now?.face; if (!o) return [9, 9];
    const at = (x, y) => { p.set(x, y, 0).applyMatrix4(o.matrixWorld).project(S.camera); return [b.left + (p.x + 1) / 2 * b.width, b.top + (1 - p.y) / 2 * b.height]; };
    const c = at(0, 0), r = at(S.now.settings.window / 2, 0), R = Math.hypot(r[0] - c[0], r[1] - c[1]) || 1, q = [(e.clientX - c[0]) / R, (e.clientY - c[1]) / R];
    return Number.isFinite(q[0] + q[1]) ? q : [9, 9];                                // before his first frame there is no place to measure from: that hand is far away
  };
  node.addEventListener("pointermove", (e) => {
    const [x, y] = ray(e);
    if (!g) { if (e.pointerType === "mouse") { S.extra.look = [Math.max(-1, Math.min(1, x / 3)), Math.max(-1, Math.min(1, y / 3))]; S.extra.lookT = performance.now(); } return; }
    if (g.inside) { S.extra.touch = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))]; return; }
    const v = e.clientX - g.x; g.x = e.clientX; g.y0 ??= e.clientY; S.kick(Math.max(-3, Math.min(3, v * 0.16))); onTurn?.(v, e.clientY - g.y0); g.y0 = e.clientY;
  });
  node.addEventListener("pointerdown", (e) => { const [x, y] = ray(e), d = Math.hypot(x, y); if (d > 2.4) return; g = { inside: d < 1, x: e.clientX }; if (g.inside) S.extra.touch = [x, y]; try { node.setPointerCapture(e.pointerId); } catch (_) {} });
  const up = () => { g = null; S.extra.touch = null; };
  node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up);
}
export { T, fit, calm };
