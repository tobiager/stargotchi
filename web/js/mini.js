// The small ones used in crowds and buttons: a portrait from snap.js, or a flat drawing for bodies somebody drew.
import { el, t } from "./lang.js";
import { sketch, SHAPES } from "./shell.js";
import { still } from "./snap.js";
import { OUTLINES } from "./outlines.js";
const drawn = {}; let where;
/** body: a name from SHAPES, or everything the body maker knows about one. */
export function sketchOf(body = "star") {
  const o = typeof body === "string" ? { shape: body } : body, plain = !(o.size && o.size !== 1) && o.eye == null && o.board !== "amoled" && o.camera !== false && o.loop !== false;
  if (plain && OUTLINES[o.shape]) return OUTLINES[o.shape];
  const k = JSON.stringify([o.shape, o.size, o.eye, o.board, o.camera, o.loop, o.shape === "own" && [o.path, o.ox, o.oy]]); return (drawn[k] ||= sketch(o));
}
/** What each finish is called. */
export const skin = (f) => ({ chrome: t("Chrome", "Cromado"), gold: t("Gold", "Dorado"), rose: t("Rose gold", "Oro rosa"), onyx: t("Black chrome", "Cromo negro"), prism: t("Pearl", "Nacarado"), steel: t("Brushed steel", "Acero"), clear: t("Clear", "Transparente"), smoke: t("Smoke", "Humo"), grape: t("Grape", "Uva"), sun: t("Yellow", "Amarillo"), coral: t("Coral", "Coral"), cream: t("Cream", "Crema"), night: t("Night blue", "Azul noche") })[f] || f;
/** A colour for a button that stands for each finish. */
export const SKIN = {
  chrome: ["#dfe5f0", "linear-gradient(#f8faff 0 30%,#8d97ad 46%,#20242f 52%,#6c7489 74%,#c9d1e0)"], gold: ["#f0c25f", "linear-gradient(#fff0c4 0 28%,#d9a23a 46%,#4a3108 52%,#a87a24 76%,#efcb77)"], rose: ["#eab3a2", "linear-gradient(#ffe9e1 0 28%,#d99a87 46%,#4b2820 52%,#a96d5c 76%,#efbfb0)"],
  onyx: ["#454b5e", "linear-gradient(#aab2c9 0 22%,#3a4053 46%,#05060a 52%,#1c202c 76%,#4b5268)"], prism: ["#c6b8ff", "conic-gradient(from 210deg,#9bf0ff,#c9a5ff,#ff9fd0,#ffe2a0,#a4ffd0,#9bf0ff)"], steel: ["#a5abb8", "linear-gradient(#d4d8e0,#8b919e 60%,#aeb4c0)"],
  clear: ["#cfe8ff", "radial-gradient(circle at 34% 28%,#fff,#d7ecff80 45%,#9cc8f2a0)"], smoke: ["#5b6480", "radial-gradient(circle at 34% 28%,#aab3cb,#5b648090 50%,#363d55c0)"], grape: ["#b493ff", "radial-gradient(circle at 34% 28%,#e6d9ff,#a27cff90 50%,#7442e8c0)"],
  sun: ["#ffcb3f", "radial-gradient(circle at 34% 28%,#ffe48c,#ffc42e 55%,#d8930a)"], coral: ["#ff7d67", "radial-gradient(circle at 34% 28%,#ffb3a4,#ff6f59 55%,#cc402b)"], cream: ["#f8efd9", "radial-gradient(circle at 34% 28%,#fffaf0,#f4ead2 55%,#cbb98f)"], night: ["#27316b", "radial-gradient(circle at 34% 28%,#5966b0,#1f2860 55%,#0e1336)"],
};
export function miniStar({ body = "star", finish = "chrome", size = 200, tag = "div" } = {}) {
  const c = el("canvas", { width: size, height: size, className: "eyes" }), box = el(tag, { className: "mini-star" }); box.append(c); box.screen = c;
  const own = typeof body !== "string" && body.shape === "own", name = typeof body === "string" ? body : body.shape;
  const flat = () => {
    const { d, lens, r, box: [x0, y0, x1, y1] } = sketchOf(body), col = (SKIN[finish] || SKIN.chrome)[0], k = Math.min(1.12, 90 / (x1 - x0), 94 / (y1 - y0)), ox = -(x0 + x1) / 2, oy = (y0 + y1) / 2;
    box.insertAdjacentHTML("afterbegin", `<svg viewBox="-50 -52.5 100 105" aria-hidden="true"><g transform="scale(${k.toFixed(3)}) translate(${ox.toFixed(1)} ${oy.toFixed(1)})"><path d="${d}" fill="${col}"/>${lens ? `<circle cx="${lens[0]}" cy="${-lens[1]}" r="3.2" fill="#0a0d18"/>` : ""}<circle r="${r + 0.5}" fill="#05070f"/></g></svg>`);
    c.style.width = `${(1.74 * r * k).toFixed(2)}%`; c.style.left = `${(ox * k + 50).toFixed(2)}%`; c.style.top = `${((oy * k + 52.5) / 1.05).toFixed(2)}%`; c.style.opacity = 1; return box;
  };
  if (own || !SHAPES.includes(name)) { box.ready = Promise.resolve(flat()); return box; }
  c.style.opacity = 0;
  const on = (b, { x, y, r }) => { box.prepend(b); c.style.width = `${(200 * r).toFixed(2)}%`; c.style.left = `${(x * 100).toFixed(2)}%`; c.style.top = `${(y * 100).toFixed(2)}%`; c.style.opacity = 1; return box; };
  const photo = async () => { const at = await (where ||= fetch("stills/at.json").then((r) => r.json())), b = el("img", { src: `stills/${name}-${finish}.webp`, className: "body", alt: "" }); await b.decode(); return on(b, at[name]); };   // no 3D in this browser: a picture taken in one that has it
  box.ready = still(name, finish, size > 220 ? 560 : 340).then((s) => { const p = el("canvas", { width: s.canvas.width, height: s.canvas.height, className: "body" }); p.getContext("2d").drawImage(s.canvas, 0, 0); return on(p, s); }).catch(photo).catch(flat);

  return box;
}
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const seed = () => (Math.random() * 2 ** 32) >>> 0;
