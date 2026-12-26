// The body somebody chose: remembered on this device, sent in links, and built in 3D when a page needs it.
import { store, t } from "./lang.js";
import { T, buildStar, packed } from "./scene.js";
import { SHAPES, settings, volume } from "./shell.js";
import { packPath, readPath } from "./bodies.js";

const FRESH = { board: "camera", shape: "star", size: 1, loop: true, camera: true, text: "STARGOTCHI" };
/** In a link: shape, size, camera, and for a drawing its position and its points. Dots between them. */
export const toLink = (o) => { const own = o.shape === "own" && o.path; return [o.shape, Math.round((o.size || 1) * 100), o.eye ?? "", ...(own ? [Math.round((o.ox || 0) * 100), Math.round((o.oy || 0) * 100), packPath(o.path)] : [])].join(".").replace(/\.100\.$|\.$/, ""); };
export function fromLink(x) {
  const [shape, size, eye, ox, oy, path] = String(x || "").split("."), n = (v, a, b, d) => (v === undefined || v === "" || isNaN(v) ? d : Math.min(b, Math.max(a, +v)));
  const o = { shape, size: n(size, 60, 180, 100) / 100, eye: n(eye, 0, 360, undefined) };
  if (shape === "own") { o.path = readPath(path); if (!o.path) return null; o.ox = n(ox, -100, 100, 0) / 100; o.oy = n(oy, -100, 100, 0) / 100; } else if (!SHAPES.includes(shape)) return null;
  return o;
}
let kept = {}; try { kept = JSON.parse(store.get("body", "{}")) || {}; } catch (_) {}
if (kept.shape !== "own" && !SHAPES.includes(kept.shape)) delete kept.shape;
export const me = { ...FRESH, ...kept, ...(fromLink(new URLSearchParams(location.search).get("b")) || {}) };
if (me.shape === "own" && !me.path) me.shape = "star";
export const save = () => store.set("body", JSON.stringify(me));
/** Only what shell.js needs. */
export const clean = () => { const o = { ...me }; if (o.board === "amoled") o.camera = false; if (o.shape !== "own") for (const k of ["path", "ox", "oy"]) delete o[k]; delete o.window; for (const k of ["pocket", "depth", "usb", "eye"]) if (!(o[k] > 0)) delete o[k]; return o; };
/** One of the ready-made bodies, with nothing changed. */
export const stock = () => { const o = clean(); return SHAPES.includes(o.shape) && !o.eye && o.size === 1 && o.camera && o.loop && o.board === "camera" && !o.metal && !o.pocket && !o.depth && !o.usb && o.text === FRESH.text; };
export const plain = () => stock() && me.shape === "star";

let worker, n = 0; const jobs = {};
export const ask = (parts, step, stl) => new Promise((ok, no) => {
  worker ||= Object.assign(new Worker(new URL("./shell.worker.js", import.meta.url), { type: "module" }), { onmessage: ({ data }) => { const j = jobs[data.id]; delete jobs[data.id]; data.error ? j[1](new Error(data.error)) : j[0](data); }, onerror: (e) => { for (const id in jobs) { jobs[id][1](new Error(e.message || t("this browser can't compute bodies", "este navegador no puede calcular cuerpos"))); delete jobs[id]; } } });
  const id = ++n; jobs[id] = [ok, no]; worker.postMessage({ id, opts: clean(), step, parts, stl });
});
let made = "", turn = 0;
/** Puts the chosen body in the scene as S.mine. Returns its measurements, or null if a newer request overtook this one. */
export async function build(S, step = innerWidth < 860 ? 0.7 : 0.5) {
  const key = JSON.stringify(clean()) + step; if (key === made && S.mine) return S.mine.info; const mine = ++turn, ready = stock() ? await packed(me.shape) : null, d = ready ? null : await ask(["front", "back"], step); if (mine !== turn) return null; const q = settings(clean());
  const info = ready ? { size: [q.x1 - q.x0, q.y1 - q.y0, 2 * q.h], cm3: [ready.front, ready.back].reduce((a, g) => a + volume({ position: g.attributes.position.array, index: g.index.array }) / 1000, 0) } : { size: d.size, cm3: d.cm3 }; if (!S.ok) return info; made = key;
  const geo = ready || Object.fromEntries(["front", "back"].map((p) => { const g = new T.BufferGeometry(), m = d.out[p]; g.setAttribute("position", new T.BufferAttribute(m.position, 3)); g.setAttribute("normal", new T.BufferAttribute(m.normal, 3)); g.setIndex(new T.BufferAttribute(m.index, 1)); return [p, g]; }));
  const shown = S.mine ? S.mine.root.visible : false; if (S.mine) { S.scene.remove(S.mine.root); if (!S.mine.stock) S.mine.root.traverse((o) => o.geometry?.dispose()); }
  S.mine = buildStar({ shell: clean(), geo, finish: S.me.finish, eyes: S.tex }); S.mine.info = info; S.mine.stock = !!ready; S.mine.root.visible = shown; S.scene.add(S.mine.root); return info;
}
/** Shows one of the two stars in the scene and hides the other. */
export function show(S, star) { if (!S.ok) return; S.star.root.visible = star === S.star; if (S.mine) S.mine.root.visible = star === S.mine; S.now = star; }
/** How much paper he needs around him, whatever his shape. */
export const frameOf = (s) => ({ w: s.x1 - s.x0 + 19, h: s.y1 - s.y0 + 35, cx: (s.x0 + s.x1) / 2, cy: (s.y0 + s.y1) / 2 - 1.5 });
