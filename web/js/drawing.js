// The moving ink drawings of the manual. One scene, one canvas, any step.
import { T, Ink, buildStar, packedStar, packed, explode, fit, snap, ease, calm } from "./scene.js";
import { Engine } from "./engine.js";
const MINT = "#3df2b0";

export async function makeDrawing({ alpha = true } = {}) {
  await Engine.load();
  const canvas = document.createElement("canvas"), r = new T.WebGLRenderer({ canvas, antialias: false, alpha, preserveDrawingBuffer: true }), scene = new T.Scene(), camera = new T.PerspectiveCamera(20, 1, 10, 4000);
  const eyes = document.createElement("canvas"); eyes.width = eyes.height = 300; const tex = new T.CanvasTexture(eyes); tex.colorSpace = T.SRGBColorSpace;
  const pet = new Engine.Pet(Engine.defaultCode(), 9), ink = new Ink(r), stars = {}; let star = stars.camera = buildStar({ geo: await packedStar(), eyes: tex }), root = star.root; scene.add(root);
  // a cable for step "wake"
  const cable = new T.Group(); let k = star.settings; const plug = new T.Mesh(new T.RoundedBoxGeometry(10.5, 20, 6, 3, 2)), tip = new T.Mesh(new T.RoundedBoxGeometry(8.4, 7, 2.6, 3, 1.2)), wire = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, -36, 0], [0, -52, 0], [8, -66, 0], [26, -74, 0], [60, -76, 0]].map((p) => new T.Vector3(...p))), 40, 2, 10));
  plug.position.y = -26; tip.position.y = -14; cable.add(plug, tip, wire); cable.position.set(0, -11.4, k.zg - 15); cable.home = cable.position.clone(); root.add(cable); star.cable = cable;
  // the battery of the camera star while he is still open: past the top of the screen, with its wires straight and flat
  { const g = star.cell = new T.Group(), add = (geo, ...at) => { const o = new T.Mesh(geo); o.position.set(...at); g.add(o); }; add(new T.RoundedBoxGeometry(25, 35, 6, 3, 1.4), 0, 47, -1); add(new T.RoundedBoxGeometry(25.2, 3.6, 6.1, 3, 1.2), 0, 31.4, -1); add(new T.RoundedBoxGeometry(4.6, 2.6, 2, 3, 0.3), 0, -14, 0);
    for (const a of [-1, 1]) add(new T.TubeGeometry(new T.CatmullRomCurve3([[a * 1.1, 30, 0], [a * 0.9, 12, 0], [a * 0.8, -13.6, 0]].map((p) => new T.Vector3(...p))), 40, 0.55, 10), 0, 0, 0); g.position.set(0, 0, k.zg - 8.2); g.home = g.position.clone(); root.add(g); }
  let face = new T.Mesh(star.face.geometry, star.face.material); face.matrixAutoUpdate = false; const only = new T.Scene(); only.add(face);   // the eyes keep their colours
  const names = ["front", "back", "screen", "brain", "sense", "camera", "ribbon", "battery", "screws", "ring", "cable", "cell"], groups = (n) => [].concat(star[n] || []);
  let drag = [0, 0], last = 0;
  /** "camera", "amoled" or the name of a body: who is on the table. */
  async function version(v) {
    if (v === "amoled" && !stars.amoled) stars.amoled = buildStar({ shell: { board: "amoled" }, geo: await packed("amoled"), eyes: tex });
    if (v === "star") v = "camera"; if (!stars[v]) stars[v] = buildStar({ shell: { shape: v }, geo: await packed(v), eyes: tex });
    if (stars[v] === star) return; scene.remove(root); star = stars[v]; root = star.root; k = star.settings; scene.add(root); star.cable = cable; root.add(cable); cable.position.set(0, v === "amoled" ? -7 : -11.4, k.zg - (v === "amoled" ? 8.4 : 15)); cable.home = cable.position.clone();
    only.remove(face); face = new T.Mesh(star.face.geometry, star.face.material); face.matrixAutoUpdate = false; only.add(face);
  }

  /** u: 0 apart, 1 in place. */
  function pose(step, u, w, h) {
    const s = step.scene; explode(star, 0); root.position.set(0, 0, 0); root.scale.setScalar(1);
    for (const n of names) for (const g of groups(n)) { g.position.copy(g.home); g.rotation.set(0, n === "ring" ? 0.14 : 0, 0); g.visible = s.show === "all" ? n !== "cable" && n !== "cell" : (s.show || ["front", "back"]).includes(n); }
    for (const [n, d] of Object.entries(s.from || {})) groups(n).forEach((g, i) => { const late = n === "screws" ? 0.35 + i * 0.12 : 0, q = 1 - snap((u - late) / (n === "screws" ? 0.3 : 1)); g.position.x += d[0] * q; g.position.y += d[1] * q; g.position.z += d[2] * q; });
    if (s.print) {                                           // both halves on the printer's bed, growing from it
      const d = k.board === "amoled" ? 50 : 44; star.front.position.set(-d, -2, 0); star.back.position.set(d, -2, k.h);
    }
    const [bw, bh, cx, cy] = s.box; root.rotation.set(s.turn[0] + drag[1], s.turn[1] + drag[0], s.turn[2]);
    fit(camera, w, h, bw, bh, cx, cy); root.updateMatrixWorld(true);
  }
  function draw(step, u, w, h, dpr, o = {}) {
    r.setPixelRatio(dpr); r.setSize(w, h, false); pose(step, u, w, h);
    const s = step.scene, hot = (s.hot || []).flatMap(groups); r.setClearAlpha(0); r.setRenderTarget(null); r.clear();
    ink.cut = s.print ? 0.6 + u * (k.h + 3) : null;
    ink.draw(scene, camera, { ink: "#ffffff", base: "#2c5df0", dim: "#1c48cf", hot: MINT, hotOnes: s.print ? [star.front, star.back] : hot, width: 1.5, ...o });
    if (s.eyes && star.screen.visible) { face.matrix.copy(star.face.matrixWorld); const a = r.autoClear; r.autoClear = false; r.clearDepth(); r.render(only, camera); r.autoClear = a; }
  }
  return {
    canvas, draw, pet, version,
    get settings() { return k; },
    /** Moves his own pet, or borrows the eyes of `who`. */
    live(now, who) { if (who) { who.draw(eyes); tex.needsUpdate = true; return; } const ms = Math.min(60, now - last || 16); last = now; pet.update(ms, { motion: [0, 0, 1], temp: 21, battery: 0.8 }); pet.draw(eyes); tex.needsUpdate = true; },
    turnable(node) { let g = null; node.addEventListener("pointerdown", (e) => { g = [e.clientX, e.clientY]; try { node.setPointerCapture(e.pointerId); } catch (_) {} }); node.addEventListener("pointermove", (e) => { if (!g) return; drag[0] += (e.clientX - g[0]) * 0.009; drag[1] = Math.max(-1, Math.min(1, drag[1] + (e.clientY - g[1]) * 0.006)); g = [e.clientX, e.clientY]; }); const up = () => (g = null); node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up); },
    reset() { drag = [0, 0]; },
  };
}
export { calm, ease };
