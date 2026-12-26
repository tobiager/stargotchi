// The flat little ones used in crowds and buttons: the outline comes from the same formula as the printed body.
import { el } from "./lang.js";
import { sketch } from "./shell.js";
import { OUTLINES } from "./outlines.js";
const drawn = {};
/** body: a name from SHAPES, or everything the body maker knows about one. */
export function sketchOf(body = "star") {
  const o = typeof body === "string" ? { shape: body } : body, plain = !(o.size && o.size !== 1) && o.eye == null && o.board !== "amoled" && o.camera !== false && o.loop !== false;
  if (plain && OUTLINES[o.shape]) return OUTLINES[o.shape];
  const k = JSON.stringify([o.shape, o.size, o.eye, o.board, o.camera, o.loop, o.shape === "own" && [o.path, o.ox, o.oy]]); return (drawn[k] ||= sketch(o));
}
export const SKIN = { clear: ["#cfe8ff", "#7fb4f5"], smoke: ["#5b6480", "#363d55"], grape: ["#b493ff", "#7442e8"], lime: ["#b9ef8d", "#62bd2e"], sun: ["#ffcb3f", "#e09a12"], coral: ["#ff7d67", "#d9472f"], cream: ["#f8efd9", "#d3c39d"], night: ["#27316b", "#121939"], chrome: ["#e8edf7", "#8d9ab5"] };
export function miniStar({ body = "star", finish = "clear", size = 200, tag = "div" } = {}) {
  const { d, lug, lens, r, box: [x0, y0, x1, y1] } = sketchOf(body), [a, b] = SKIN[finish] || SKIN.clear, c = el("canvas", { width: size, height: size }), box = el(tag, { className: "mini-star" });
  const k = Math.min(1.12, 90 / (x1 - x0), 86 / (y1 - y0)), ox = -(x0 + x1) / 2, oy = (y0 + y1) / 2, W = 96, H = 92;         // whatever his shape, he fills the same box
  box.innerHTML = `<svg viewBox="-48 -46 96 92" aria-hidden="true"><g transform="scale(${k.toFixed(3)}) translate(${ox.toFixed(1)} ${oy.toFixed(1)})">${lug ? `<path d="M-4.4 ${-lug}a4.4 4.4 0 0 1 8.8 0v9h-8.800Z" fill="${b}"/><circle cy="${-lug}" r="2.3" fill="var(--behind, #f3efe4)"/>` : ""}<path d="${d}" fill="${b}"/><path d="${d}" fill="${a}" stroke="${b}" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/>${lens ? `<g transform="translate(${lens[0]} ${-lens[1]})"><circle r="3.9" fill="${b}"/><circle r="3.1" fill="#0a0d18"/><circle cx="-.9" r=".8" fill="#9db7ff"/></g>` : ""}<circle r="${r + 1.6}" fill="${b}"/><circle r="${r + 0.5}" fill="#05070f"/></g></svg>`;
  c.style.width = `${(2 * r * k / W * 100).toFixed(2)}%`; c.style.left = `${((ox * k / W + 0.5) * 100).toFixed(2)}%`; c.style.top = `${((oy * k / H + 0.5) * 100).toFixed(2)}%`;
  box.append(c); box.screen = c; return box;
}
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const seed = () => (Math.random() * 2 ** 32) >>> 0;
