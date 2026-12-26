// The moving ink drawings of the manual. One scene, one canvas, any step.
import { T, Ink, buildStar, packedStar, explode, fit, snap, ease, calm, INK, YELLOW } from "./scene.js";
import { Engine } from "./engine.js";

export async function makeDrawing({ alpha = true } = {}) {
  await Engine.load();
  const canvas = document.createElement("canvas"), r = new T.WebGLRenderer({ canvas, antialias: false, alpha, preserveDrawingBuffer: true }), scene = new T.Scene(), camera = new T.PerspectiveCamera(20, 1, 10, 4000);
  const eyes = document.createElement("canvas"); eyes.width = eyes.height = 300; const tex = new T.CanvasTexture(eyes); tex.colorSpace = T.SRGBColorSpace;
  const pet = new Engine.Pet(Engine.defaultCode(), 9), star = buildStar({ geo: await packedStar(), eyes: tex }), ink = new Ink(r), root = star.root; scene.add(root);
  // a cable for step "wake"
  const cable = new T.Group(), k = star.settings, plug = new T.Mesh(new T.RoundedBoxGeometry(10.5, 20, 6, 3, 2)), tip = new T.Mesh(new T.RoundedBoxGeometry(8.4, 7, 2.6, 3, 1.2)), wire = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, -36, 0], [0, -52, 0], [8, -66, 0], [26, -74, 0], [60, -76, 0]].map((p) => new T.Vector3(...p))), 40, 2, 10));
  plug.position.y = -26; tip.position.y = -14; cable.add(plug, tip, wire); cable.position.set(0, -1.6, k.zg - 9.7); cable.home = cable.position.clone(); root.add(cable); star.cable = cable;
  const face = new T.Mesh(star.face.geometry, star.face.material); face.matrixAutoUpdate = false; const only = new T.Scene(); only.add(face);   // the eyes keep their colours
  const names = ["front", "back", "screen", "brain", "sense", "camera", "ribbon", "battery", "screws", "ring", "cable"], groups = (n) => [].concat(star[n] || []);
  let drag = [0, 0], last = 0;

  /** u: 0 apart, 1 in place. */
  function pose(step, u, w, h) {
    const s = step.scene; explode(star, 0); root.position.set(0, 0, 0); root.scale.setScalar(1);
    for (const n of names) for (const g of groups(n)) { g.position.copy(g.home); g.rotation.set(0, n === "ring" ? 0.14 : 0, 0); g.visible = s.show === "all" ? n !== "cable" : (s.show || ["front", "back"]).includes(n); }
    for (const [n, d] of Object.entries(s.from || {})) groups(n).forEach((g, i) => { const late = n === "screws" ? 0.35 + i * 0.12 : 0, q = 1 - snap((u - late) / (n === "screws" ? 0.3 : 1)); g.position.x += d[0] * q; g.position.y += d[1] * q; g.position.z += d[2] * q; });
    if (s.print) {                                           // both halves on the printer's bed, growing from it
      star.front.rotation.set(Math.PI, 0, 0); star.front.position.set(-44, 2, k.h); star.back.position.set(44, -4, k.h);
    }
    const [bw, bh, cx, cy] = s.box; root.rotation.set(s.turn[0] + drag[1], s.turn[1] + drag[0], s.turn[2]);
    fit(camera, w, h, bw, bh, cx, cy); root.updateMatrixWorld(true);
  }
  function draw(step, u, w, h, dpr, o = {}) {
    r.setPixelRatio(dpr); r.setSize(w, h, false); pose(step, u, w, h);
    const s = step.scene, hot = (s.hot || []).flatMap(groups); r.setClearAlpha(0); r.setRenderTarget(null); r.clear();
    ink.cut = s.print ? 0.6 + u * (k.h + 3) : null;
    ink.draw(scene, camera, { ink: INK, base: "#ffffff", dim: "#d9e2f7", hot: YELLOW, hotOnes: s.print ? [star.front, star.back] : hot, width: 1.5, ...o });
    if (s.eyes && star.screen.visible) { face.matrix.copy(star.face.matrixWorld); const a = r.autoClear; r.autoClear = false; r.clearDepth(); r.render(only, camera); r.autoClear = a; }
  }
  return {
    canvas, draw, pet,
    live(now) { const ms = Math.min(60, now - last || 16); last = now; pet.update(ms, { motion: [0, 0, 1], temp: 21, battery: 0.8 }); pet.draw(eyes); tex.needsUpdate = true; },
    turnable(node) { let g = null; node.addEventListener("pointerdown", (e) => { g = [e.clientX, e.clientY]; try { node.setPointerCapture(e.pointerId); } catch (_) {} }); node.addEventListener("pointermove", (e) => { if (!g) return; drag[0] += (e.clientX - g[0]) * 0.009; drag[1] = Math.max(-1, Math.min(1, drag[1] + (e.clientY - g[1]) * 0.006)); g = [e.clientX, e.clientY]; }); const up = () => (g = null); node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up); },
    reset() { drag = [0, 0]; },
  };
}
export { calm, ease };
