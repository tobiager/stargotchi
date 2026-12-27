// The little films of the README. tools/film.py opens a page of the site, loads this, and asks for one frame at a time.
import { Engine as E } from "/js/engine.js";
import { studio } from "/js/snap.js";
import { OUTLINES } from "/js/outlines.js";
import { makeDrawing } from "/js/drawing.js";
import { color as liquid } from "/js/fuel.js";
const N = 80 * 24 * 16, tau = Math.PI * 2, clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)), back = (t) => ((t = clamp(t) - 1), 1 + 2.3 * t ** 3 + 1.3 * t ** 2), mix = (a, b, t) => a + (b - a) * t;
const el = (tag, css = "", html = "") => { const n = document.createElement(tag); n.style.cssText = css; n.innerHTML = html; return n; };
let s = 7; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff), s / 0x7fffffff);
const pet = (look, seed = 1, warm = 40) => { const p = new E.Pet(E.lookCode(look), seed); p.rare = 0; for (let k = 0; k < warm; k++) p.update(33, { motion: [0, 0, 1], temp: 21, battery: 0.8 }); return p; };
const live = (p, ms, x = 0, y = 0) => { for (let left = ms; left > 0; left -= 25) p.update(Math.min(25, left), { motion: [x, y, 1], temp: 21, battery: 0.8 }); };
/** `wide` 50 to 150, `heavy` 100 to 900: the letters of the name can breathe. */
const word = (text, size, wide = 150, heavy = 900, color = "#fff") => `<span style="font:${heavy} ${size}px/1 Anybody;font-variation-settings:'wdth' ${wide},'wght' ${heavy};color:${color}">${text}</span>`;
const disc = (x, p, X, Y, R, c) => { c.width !== Math.round(R * 2) && ((c.width = c.height = Math.round(R * 2)), (c.img = c.ctx = null)); p.draw(c); x.save(); x.beginPath(); x.arc(X, Y, R, 0, 7); x.clip(); x.drawImage(c, X - R, Y - R); x.restore(); };

/** Blueprint paper. */
const sheet = () => el("div", "position:absolute;inset:0;background:linear-gradient(#ffffff14 1px,transparent 1px) 0 0/100% 32px,linear-gradient(90deg,#ffffff14 1px,transparent 1px) 0 0/32px 100%,linear-gradient(#ffffff1f 1px,transparent 1px) 0 0/100% 160px,linear-gradient(90deg,#ffffff1f 1px,transparent 1px) 0 0/160px 100%,#1646d6");
/** starg_tchi, with room for him in the middle. fit(room, lean, squeeze) sets the letters and gives back where he goes. */
function nameRow(root, W, H, color, more = "") {
  const size = 268, row = el("div", `position:absolute;left:0;right:0;top:${H * 0.5 - size * 0.59}px;display:flex;justify-content:center;align-items:baseline;white-space:nowrap`), letters = [], gap = el("i", "display:block;flex:none");
  [..."starg_tchi"].forEach((ch) => { if (ch === "_") return row.append(gap); const n = el("b", `font:900 ${size}px/1 Anybody;color:${color};display:block;${more}`); n.textContent = ch; row.append(n); letters.push(n); }); root.append(row);
  return { row, letters, fit(room, lean = 0.5, squeeze = 0) {
    letters.forEach((n, i) => { const left = i < 5, q = left ? 1 - lean : lean, w = mix(mix(96, 112, q) + Math.sin(i * 1.3 + lean * 6) * 3, 50, squeeze); n.style.fontVariationSettings = `'wdth' ${w.toFixed(1)},'wght' 900`; }); row.style.transform = ""; gap.style.width = "0px";
    const wd = letters[8].getBoundingClientRect().right - letters[0].getBoundingClientRect().left, k = Math.min(1.02, (W - 60 - room) / wd); gap.style.width = room / k + "px"; const a = letters[0].getBoundingClientRect().left, b = letters[8].getBoundingClientRect().right, x0 = row.getBoundingClientRect(); row.style.transformOrigin = `${(a + b) / 2 - x0.left}px 59%`; row.style.transform = `translateX(${W / 2 - (a + b) / 2}px) scale(${k.toFixed(4)})`; this.k = k; const g = gap.getBoundingClientRect(); return g.left + g.width / 2;
  }, box() { const a = letters[0].getBoundingClientRect(), z = letters[8].getBoundingClientRect(), k = this.k, base = a.top + size * 0.852 * k; return { left: a.left, right: z.right, base, x: base - size * 0.56 * k, top: base - size * 0.75 * k, low: base + size * 0.2 * k }; } };
}
const PLATE = { chrome: ["#fff", "#c9d1e0", "#7d879c", "#141824", "#5b657c", "#c0c9da", "#f7f9fd"], gold: ["#fff6d8", "#f4d085", "#b98424", "#3a2506", "#8c6119", "#e6bd62", "#fff0c4"], rose: ["#fff1ec", "#f0c0b0", "#b97c6b", "#3c1f18", "#8b5648", "#e2ac9b", "#ffe9e1"], prism: ["#fff", "#d9d2ff", "#8f7fd6", "#1d1738", "#5e8fc7", "#b8f0e6", "#fff0fb"], onyx: ["#e9ecf5", "#8f97aa", "#4a5165", "#05060a", "#2c3243", "#79829a", "#cfd5e3"] };
/** Letters of polished metal, with a light at `sweep` pixels. */
function plate(row, g, sweep = -999) {
  const B = row.box(), h = B.base - B.top; row.letters.forEach((n) => { const r = n.getBoundingClientRect(), k = r.width / n.offsetWidth || 1, y = (v) => (B.top + h * v - r.top) / k; n.style.backgroundImage = `linear-gradient(100deg,transparent ${(sweep - r.left) / k - 90}px,#ffffffd0 ${(sweep - r.left) / k}px,transparent ${(sweep - r.left) / k + 90}px),linear-gradient(180deg,${g[0]} ${y(0.02)}px,${g[1]} ${y(0.3)}px,${g[2]} ${y(0.5)}px,${g[3]} ${y(0.54)}px,${g[4]} ${y(0.68)}px,${g[5]} ${y(0.9)}px,${g[6]} ${y(1.05)}px,${g[2]} ${y(1.3)}px)`; n.style.webkitBackgroundClip = n.style.backgroundClip = "text"; });
}
const INKROW = ["#1646d6", "-webkit-text-stroke:5px #fff;paint-order:stroke fill"], ALL = ["front", "back", "screen", "brain", "sense", "camera", "ribbon", "battery", "screws"];
const night = () => el("div", "position:absolute;inset:0;background:#07080c"), sharp = (S, k = 1.5) => Object.assign(el("canvas", `position:absolute;width:${S}px;height:${S}px`), { width: S * k, height: S * k });
/** The box the photo studio frames him with, so the ink falls exactly on the metal. */
const framed = (D, body, zoom = 1.02) => { const q = D.body(body).settings; return [(q.x1 - q.x0 + 8) / zoom, (q.y1 - q.y0 + 6) / zoom, (q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2]; };
const put = (c, x, y, S) => { c.style.left = x - S / 2 + "px"; c.style.top = y - S / 2 + "px"; };
/** What lies between two slanted cuts, from 0 to 1. */
const SK = 0.09, between = (a, b, W) => { const e = (v, q) => `${((v + q) * W).toFixed(1)}px`; return `polygon(${e(a, SK)} 0,${e(b, SK)} 0,${e(b, -SK)} 100%,${e(a, -SK)} 100%)`; };
const ray = (W, H) => { const n = el("i", "position:absolute;top:-4%;height:108%;width:4px;background:#3df2b0;box-shadow:0 0 26px 5px #3df2b0a0"); n.at = (v) => { n.style.left = v * W + "px"; n.style.transform = `skewX(${-Math.atan2(2 * SK * W, H) * 180 / Math.PI}deg)`; n.style.opacity = v > -0.13 && v < 1.13 ? 1 : 0; }; return n; };
/** The lines of the drawing board around the name. k: how far they got. */
const rules = (L, W, H, k, note = "77.6 × 82.3 × 33 mm", note2 = "rev A, scale 1:1") => { const top = L.top - 34, w = (L.right - L.left) * k; return `<svg width="${W}" height="${H}" style="position:absolute;inset:0" fill="none" stroke="#fff" stroke-width="1.6"><path d="M${L.left} ${top}H${L.left + w}M${L.left} ${top - 9}v18M${L.left + w} ${top - 9}v18"/><path d="M0 ${L.base}H${W}M0 ${L.x}H${W}" stroke-dasharray="14 5 3 5" stroke-width="1" opacity=".55"/><g fill="#fff" stroke="none" font-family="Martian" font-size="15" font-weight="500"><text x="${L.left + 16}" y="${top - 12}" opacity="${k}">${note}</text><text x="${L.right - 16}" y="${top - 12}" text-anchor="end" opacity="${clamp(k * 2 - 1)}">${note2}</text></g></svg>`; };

async function chart({ W, H, root }, cols, names, start, END) {
  const c = Object.assign(el("canvas", "display:block"), { width: W, height: H }), x = c.getContext("2d"); root.append(c); s = 4242; const rows = Math.ceil(names.length / cols), cw = W / cols, ch = H / rows, R = Math.min(cw * 0.45, (ch - 40) * 0.49);
  const all = names.map((n, i) => ({ n, p: pet([16, 24610, 9128, 14003, 21777, 5010, 27011, 1300, 18700, 12345, 7700, 29000, 11800, 3300, 256, 20010, 8088, 15555, 23456, 6120, 17170, 2222][i], i + 1), c: document.createElement("canvas") }));
  return { seconds: END, frame(t, dt) {
    x.fillStyle = "#07080c"; x.fillRect(0, 0, W, H); x.textAlign = "center"; x.font = `600 ${Math.round(Math.max(15, R * 0.27))}px Instrument`;
    all.forEach((o, i) => { const r = Math.floor(i / cols), n = r === rows - 1 ? names.length - cols * r : cols, X = W / 2 + (i % cols - (n - 1) / 2) * cw, Y = r * ch + R + 8; if (Math.abs(t - 0.3) < dt / 2) start(o.p, i); live(o.p, dt * 1000); disc(x, o.p, X, Y, R, o.c); x.strokeStyle = "#ffffff1f"; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke(); x.fillStyle = "#c9cfdc"; x.fillText(o.n, X, Y + R + Math.max(22, R * 0.36)); });
  } };
}

const SCENES = {
  // The name, with him standing where the o goes. Where he looks, the letters make room.
  async name({ W, H, root, D }) {
    root.style.background = "#07080c";
    const size = 268, row = el("div", `position:absolute;left:0;right:0;top:${H * 0.5 - size * 0.59}px;display:flex;justify-content:center;align-items:baseline;white-space:nowrap`), L = [..."starg"], R = [..."tchi"], sp = [];
    const S = 366, c = Object.assign(el("canvas", `position:absolute;top:${H / 2 - S / 2 - 14}px;width:${S}px;height:${S}px`), { width: S * 1.5, height: S * 1.5 });
    const add = (ch) => { const n = el("b", `font:900 ${size}px/1 Anybody;color:#fff;display:block`); n.textContent = ch; row.append(n); sp.push(n); return n; }; L.forEach(add); const gap = el("i", "display:block;flex:none"); row.append(gap); R.forEach(add); root.append(row, c);
    const acts = [["chrome", 16], ["gold", 24610], ["prism", 9128], ["onyx", 14003]], pets = acts.map(([, l], i) => pet(l, i + 1)), END = 8;
    // over one act he looks left, looks right, then spins into the next finish
    const look = (u) => { const k = [[0, 0], [0.1, 0], [0.2, -1], [0.4, -1], [0.52, 1], [0.72, 1], [0.82, 0], [1, 0]]; for (let i = 1; i < k.length; i++) if (u <= k[i][0]) return mix(k[i - 1][1], k[i][1], ease((u - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return 0; };
    return { seconds: END, frame(t, dt) {
      const act = Math.floor(t / 2) % 4, u = (t / 2) % 1, g = look(u), spin = back((u - 0.84) / 0.3), before = back((u + 0.16) / 0.3), turn = u > 0.84 ? spin * Math.PI * 2 * 0.5333 : (before - 1) * tau * 0.4667;
      const p = pets[act]; if (Math.abs(u - 0.66) < dt / 4) p.react([4, 8, 5, 10][act]);
      live(p, dt * 1000, g * 0.95, -0.05);
      const wide = (i, n, side) => { const near = side < 0 ? (i + 1) / n : 1 - i / n, k = clamp(side * g); return [mix(104, mix(150, 50, 0), k) - clamp(-side * g) * 54 + Math.sin(t / END * tau * 2 + i) * 4 * (1 - Math.abs(g)) + (near - 0.5) * 24 * -clamp(-side * g), 900 - clamp(-side * g) * 330]; };
      sp.forEach((n, i) => { const left = i < 5, [w, h] = left ? wide(i, 5, -1) : wide(i - 5, 4, 1); n.style.fontVariationSettings = `'wdth' ${clamp(w, 50, 150).toFixed(1)},'wght' ${clamp(h, 100, 900).toFixed(0)}`; });
      const room = 280; row.style.transform = ""; gap.style.width = "0px"; const wd = sp[8].getBoundingClientRect().right - sp[0].getBoundingClientRect().left, k = (W - 60 - room) / wd; gap.style.width = room / k + "px";
      const a = sp[0].getBoundingClientRect().left, b = sp[8].getBoundingClientRect().right, x0 = row.getBoundingClientRect(); row.style.transformOrigin = `${(a + b) / 2 - x0.left}px 59%`; row.style.transform = `translateX(${W / 2 - (a + b) / 2}px) scale(${k.toFixed(4)})`;
      const at = gap.getBoundingClientRect(), x = at.left + at.width / 2; c.style.left = x - S / 2 + "px"; c.style.transform = `translateY(${-Math.sin(clamp((u + (u > 0.8 ? -0.84 : 0.16)) / 0.3) * Math.PI) * 18}px)`;
      D.shoot("star", acts[act][0], c, { yaw: g * 0.42 + turn, pitch: 0.04, roll: g * -0.06, pet: p, ring: false, zoom: 1.04 });
    } };
  },

  // The name becomes its own blueprint, and comes back in metal.
  async plan({ W, H, root, D }) {
    const dark = el("div", "position:absolute;inset:0;background:#07080c"), blue = sheet(), a = nameRow(dark, W, H, "#fff"), b = nameRow(blue, W, H, "#1646d6", "-webkit-text-stroke:5px #fff;paint-order:stroke fill"), S = 392, real = Object.assign(el("canvas", `position:absolute;width:${S}px;height:${S}px`), { width: S * 1.5, height: S * 1.5 }), K = await makeDrawing(), dims = el("div", "position:absolute;inset:0"), line = el("i", "position:absolute;top:-4%;height:108%;width:4px;background:#3df2b0;box-shadow:0 0 26px 5px #3df2b0a0");
    dark.append(real); K.canvas.style.cssText = `position:absolute;width:${S}px;height:${S}px`; blue.append(dims, K.canvas); root.append(dark, blue, line); const p = pet(16, 2), END = 8, step = { scene: { show: ["front", "back", "screen", "brain", "sense", "camera", "ribbon", "battery", "screws"], turn: [0.04, 0, 0], box: [92, 92, 0, 1.5], eyes: true } };
    return { seconds: END, frame(t, dt) {
      const w = 0.5 - 0.5 * Math.cos(t / END * tau), x = a.fit(292, w), y0 = H / 2 - S / 2 - 6; b.fit(292, w); for (const c of [real, K.canvas]) { c.style.left = x - S / 2 + "px"; c.style.top = y0 + "px"; }
      const yaw = Math.sin(t / END * tau) * 0.34, cut0 = mix(-0.14, 1.14, ease((t - 4.9) / 2)), cut1 = mix(-0.14, 1.14, ease((t - 0.9) / 2)), sk = 0.09, e = (v, s) => `${(v + s) * W}px`;
      if (Math.abs(t - 7) < dt / 2) p.react(8); live(p, dt * 1000, Math.sin(t / END * tau) * 0.8, 0); D.shoot("star", "chrome", real, { yaw, pitch: 0.04, pet: p, ring: false, zoom: 1.02 });
      step.scene.turn = [0.04, yaw, 0]; for (let q = dt * 1000; q > 0; q -= 25) K.live((K.now = (K.now || 0) + 25)); K.draw(step, 1, S, S, 1.5, { width: 1.7 });
      blue.style.clipPath = `polygon(${e(cut0, sk)} 0,${e(cut1, sk)} 0,${e(cut1, -sk)} 100%,${e(cut0, -sk)} 100%)`; const at = t < 4 ? cut1 : cut0; line.style.left = at * W + "px"; line.style.transform = `skewX(${-Math.atan2(2 * sk * W, H) * 180 / Math.PI}deg)`; line.style.opacity = at > -0.13 && at < 1.13 ? 1 : 0;
      const L = b.box(), top = L.top - 34, k = ease((t - 2.2) / 0.8); dims.innerHTML = `<svg width="${W}" height="${H}" style="position:absolute;inset:0" fill="none" stroke="#fff" stroke-width="1.6"><path d="M${L.left} ${top}H${L.left + (L.right - L.left) * k}M${L.left} ${top - 9}v18M${L.left + (L.right - L.left) * k} ${top - 9}v18"/><path d="M0 ${L.base}H${W}M0 ${L.x}H${W}" stroke-dasharray="14 5 3 5" stroke-width="1" opacity=".55"/><g fill="#fff" stroke="none" font-family="Martian" font-size="15" font-weight="500"><text x="${L.left + 16}" y="${top - 12}" opacity="${k}">77.6 × 82.3 × 33 mm</text><text x="${L.right - 16}" y="${top - 12}" text-anchor="end" opacity="${ease((t - 2.7) / 0.6)}">rev A, scale 1:1</text></g></svg>`;
    } };
  },

  // He comes apart inside his own name, and the letters squeeze to let the pieces through.
  async apart({ W, H, root }) {
    const blue = sheet(), row = nameRow(blue, W, H, "#fff"), K = await makeDrawing(), h = H, END = 7.5, box = el("div", `position:absolute;top:0;height:${H}px;overflow:visible`), tag = el("div", "position:absolute;bottom:26px;left:0;right:0;text-align:center;font:600 24px Instrument;color:#fff"); root.append(blue, tag); blue.append(K.canvas); K.canvas.style.cssText = "position:absolute;top:0";
    const from = { front: 78, ring: 78, screen: 34, brain: 8, sense: -6, camera: 6, ribbon: 2, battery: -36, back: -66, screws: -92 }, names = [["front", "body"], ["screen", "face"], ["brain", "brain"], ["camera", "eye"], ["battery", "heart"], ["back", "your name"]];
    return { seconds: END, frame(t, dt) {
      const u = back((t - 0.7) / 1.1) - ease((t - 6.1) / 0.9), room = mix(286, 930, Math.max(0, u)), x = row.fit(room, 0.5, clamp(u)), at = Math.floor((t - 1.9) / 0.68), cw = room + 120;
      const show = ["front", "back", "screen", "brain", "sense", "camera", "ribbon", "battery", "screws"], yaw = mix(-0.12, -1.16, clamp(u)), step = { scene: { show, from: Object.fromEntries(Object.entries(from).map(([k, z]) => [k, [0, 0, z]])), hot: t > 1.9 && at < 6 && u > 0.9 ? [names[at][0], ...(names[at][0] === "back" ? ["screws"] : names[at][0] === "brain" ? ["sense"] : names[at][0] === "camera" ? ["ribbon"] : [])] : [], turn: [mix(0.04, 0.2, clamp(u)), yaw, 0], box: [96, 96, mix(0, -4, clamp(u)), 1.5], eyes: u < 0.05 } };
      const scale = mix(1, 0.92, clamp(u)); step.scene.box = [96 / scale * cw / H * 0.98, 96 / scale, 0, 1.5]; for (let q = dt * 1000; q > 0; q -= 25) K.live((K.now = (K.now || 0) + 25)); K.draw(step, 1 - u, cw, H, 1.5, { width: 1.7 }); K.canvas.style.width = cw + "px"; K.canvas.style.height = H + "px"; K.canvas.style.left = x - cw / 2 + "px"; tag.textContent = t > 1.9 && at < 6 && u > 0.9 ? names[at][1] : ""; tag.style.color = "#3df2b0";
    } };
  },

  // A technical sheet that draws itself, until the drawing opens its eyes.
  async sheet({ W, H, root, D }) {
    const blue = sheet(), K = await makeDrawing(), c = Object.assign(el("canvas", "position:absolute;inset:0;width:100%;height:100%"), { width: W * 1.5, height: H * 1.5 }), x = c.getContext("2d"), svg = el("div", "position:absolute;inset:0"), S = H * 0.98, real = Object.assign(el("canvas", `position:absolute;top:${(H - S) / 2}px;width:${S}px;height:${S}px`), { width: S * 1.5, height: S * 1.5 }), title = el("div", `position:absolute;left:52px;top:${H / 2 - 128}px;line-height:.86`, word("star", 92) + "<br>" + word("gotchi", 92)); root.append(blue); blue.append(c, svg, real, title); const cx = W * 0.625, p = pet(16, 3), END = 8;
    const V = [{ x: cx, s: 1, turn: [0, 0, 0], eyes: false }, { x: W * 0.82, s: 0.44, y: -0.21, turn: [0, Math.PI / 2, 0] }, { x: W * 0.915, s: 0.44, y: -0.21, turn: [0, Math.PI, 0] }, { x: W * 0.88, s: 0.48, y: 0.24, turn: [0.5, -0.7, 0] }];
    return { seconds: END, frame(t, dt) {
      const out = 1 - ease((t - 7.3) / 0.7), alive = ease((t - 4.2) / 0.7) * out; x.clearRect(0, 0, W * 1.5, H * 1.5);
      V.forEach((v, i) => { const k = ease((t - 0.3 - i * 0.45) / 1.1) * out; if (k <= 0) return; const w = S * v.s, step = { scene: { show: ["front", "back", "screen", "camera", "screws"], turn: v.turn, box: [92, 92, 0, 1.5], eyes: false } }; K.draw(step, 1, w, w, 1.5, { width: 1.5 }); x.save(); x.beginPath(); x.rect((v.x - w / 2) * 1.5, 0, w * 1.5 * k, H * 1.5); x.clip(); x.drawImage(K.canvas, (v.x - w / 2) * 1.5, (H / 2 + (v.y || 0) * H - w / 2) * 1.5, w * 1.5, w * 1.5); x.restore(); });
      const k = ease((t - 1.3) / 1) * out, u = S / 92, half = 38.8 * u, L = cx - half, R = cx + half;
      svg.innerHTML = `<svg width="${W}" height="${H}" fill="none" stroke="#fff" stroke-width="1.6"><path d="M${cx - half * k} ${H - 26}H${cx + half * k}M${L} ${H - 34}v16M${R} ${H - 34}v16" opacity="${k}"/><path d="M${cx} 10V${10 + (H - 20) * k}M${cx - half * 1.25 * k} ${H / 2 + 6}H${cx + half * 1.25 * k}" stroke-dasharray="16 5 3 5" stroke-width="1" opacity=".6"/><rect x="14" y="14" width="${W - 28}" height="${H - 28}" stroke-width="1.2" opacity=".5"/><g fill="#fff" stroke="none" font-family="Martian" font-size="15" font-weight="500" opacity="${k}"><rect x="${cx - 32}" y="${H - 38}" width="64" height="24" fill="#1646d6"/><text x="${cx}" y="${H - 21}" text-anchor="middle">77.6</text><text x="54" y="${H / 2 + 88}">pocket pet, rev A</text><text x="54" y="${H / 2 + 114}" opacity=".75">scale 1:1, all in mm</text></g></svg>`;
      title.style.clipPath = `inset(-20% ${100 - 100 * ease((t - 0.2) / 1.2) * out}% -30% 0)`; if (Math.abs(t - 4.7) < dt / 2) p.react(9); live(p, dt * 1000, Math.sin(t * 1.4) * 0.6, 0); real.style.left = cx - S / 2 + "px"; real.style.opacity = alive; if (alive > 0) D.shoot("star", "chrome", real, { yaw: Math.sin((t - 4.2) * 1.5) * 0.3 * alive, pitch: 0.02, pet: p, ring: false, zoom: 1.02 });
    } };
  },

  // Everything in metal, with a light going past.
  async chrome({ W, H, root, D }) {
    root.style.background = "radial-gradient(ellipse 70% 90% at 50% 45%,#1a2030,#07080c 75%)"; const row = nameRow(root, W, H, "transparent"), S = 392, c = Object.assign(el("canvas", `position:absolute;top:${H / 2 - S / 2 - 6}px;width:${S}px;height:${S}px`), { width: S * 1.5, height: S * 1.5 }), fin = ["chrome", "gold", "rose", "prism"], pets = [16, 24610, 1300, 9128].map((l, i) => pet(l, i + 1)), END = 8; root.append(c);
    const G = { chrome: ["#fff", "#c9d1e0", "#7d879c", "#141824", "#5b657c", "#c0c9da", "#f7f9fd"], gold: ["#fff6d8", "#f4d085", "#b98424", "#3a2506", "#8c6119", "#e6bd62", "#fff0c4"], rose: ["#fff1ec", "#f0c0b0", "#b97c6b", "#3c1f18", "#8b5648", "#e2ac9b", "#ffe9e1"], prism: ["#fff", "#d9d2ff", "#8f7fd6", "#1d1738", "#5e8fc7", "#b8f0e6", "#fff0fb"] };
    return { seconds: END, frame(t, dt) {
      const act = Math.floor(t / 2) % 4, u = (t / 2) % 1, x = row.fit(292, 0.5 + 0.5 * Math.sin(t / END * tau)), g = G[fin[act]], turn = u > 0.84 ? back((u - 0.84) / 0.3) * tau * 0.5333 : (back((u + 0.16) / 0.3) - 1) * tau * 0.4667, B = row.box(), h = B.base - B.top, sweep = mix(-0.4, 1.4, ease((u - 0.12) / 0.6)) * W;
      row.letters.forEach((n) => { const r = n.getBoundingClientRect(), k = r.width / n.offsetWidth || 1, y = (v) => ((B.top + h * v) - r.top) / k; n.style.backgroundImage = `linear-gradient(100deg,transparent ${(sweep - r.left) / k - 90}px,#ffffffd0 ${(sweep - r.left) / k}px,transparent ${(sweep - r.left) / k + 90}px),linear-gradient(180deg,${g[0]} ${y(0.02)}px,${g[1]} ${y(0.3)}px,${g[2]} ${y(0.5)}px,${g[3]} ${y(0.54)}px,${g[4]} ${y(0.68)}px,${g[5]} ${y(0.9)}px,${g[6]} ${y(1.05)}px,${g[2]} ${y(1.3)}px)`; n.style.webkitBackgroundClip = "text"; n.style.backgroundClip = "text"; });
      if (Math.abs(u - 0.4) < dt / 4) pets[act].react([4, 8, 5, 10][act]); live(pets[act], dt * 1000, Math.sin(u * tau) * 0.7, 0); c.style.left = x - S / 2 + "px"; D.shoot("star", fin[act], c, { yaw: turn + Math.sin(u * tau) * 0.2, pitch: 0.04, pet: pets[act], ring: false, zoom: 1.02 });
    } };
  },

  // His battery, in his name.
  async fill({ W, H, root, D }) {
    root.style.cssText += ";background:#07080c;isolation:isolate"; const wet = Object.assign(el("canvas", "position:absolute;inset:0;width:100%;height:100%"), { width: W * 1.5, height: H * 1.5 }), mask = el("div", "position:absolute;inset:0;background:#000;mix-blend-mode:multiply"), night = el("div", "position:absolute;inset:0;background:#07080c;mix-blend-mode:lighten"), S = 392, c = Object.assign(el("canvas", `position:absolute;top:${H / 2 - S / 2 - 6}px;width:${S}px;height:${S}px`), { width: S * 1.5, height: S * 1.5 }), p = pet(16, 2), END = 8.5, x = wet.getContext("2d");
    root.append(wet, mask, night, c); const a = nameRow(mask, W, H, "#fff");
    return { seconds: END, frame(t, dt) {
      const v = clamp(0.06 + 0.94 * ease((t - 0.6) / 5.2)) * (1 - ease((t - 7.7) / 0.7)), on = t > 0.45 && t < 7.7, X = a.fit(292, 0.5 + 0.35 * Math.sin(t / END * tau)), B = a.box(), h = B.low - B.top + 14, top = B.low + 6 - h * v * 1.04, amp = 5 + 5 * Math.sin(clamp((t - 0.6) / 5.2) * Math.PI), wave = (q, s) => top + s + (Math.sin(q * 0.012 + t * 3.1 + s) + 0.6 * Math.sin(q * 0.021 - t * 2.3)) * amp;
      x.setTransform(1.5, 0, 0, 1.5, 0, 0); x.fillStyle = "#1f2536"; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, B.top, 0, B.low); g.addColorStop(0, liquid(v)); g.addColorStop(1, liquid(v, 0.4));
      for (const [s, col] of [[-9, liquid(v, 0.5)], [0, g]]) { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let q = 0; q <= W + 12; q += 12) x.lineTo(q, wave(q, s)); x.lineTo(W, H); x.fill(); } x.strokeStyle = "#ffffffb0"; x.lineWidth = 3; x.beginPath(); for (let q = 0; q <= W + 12; q += 12) x[q ? "lineTo" : "moveTo"](q, wave(q, 0)); x.stroke();
      x.fillStyle = "#ffffff60"; for (let i = 0; i < 34; i++) { const q = (i * 0.618 % 1) * W, z = 1 - ((t * (0.25 + (i % 4) * 0.08) + i * 0.37) % 1), Y = mix(top, B.low, z); if (Y > wave(q, 0) + 8) { x.beginPath(); x.arc(q, Y, 3 + i % 4, 0, 7); x.fill(); } }
      for (let left = dt * 1000; left > 0; left -= 25) p.update(Math.min(25, left), { motion: [0, 0, 1], temp: 21, battery: clamp(v), power: on ? (v > 0.99 ? 2 : 1) : 0 });
      c.style.left = X - S / 2 + "px"; D.shoot("star", "chrome", c, { yaw: Math.sin(t * 1.1) * 0.12, pitch: 0.03, pet: p, ring: false, zoom: 1.02 });
    } };
  },

  // Four of them on the charger.
  async power({ W, H, root, D }) {
    const L = [[0.08, "chrome", 16], [0.36, "onyx", 24610], [0.62, "gold", 9128], [0.94, "coral", 1300]], S = 262, END = 5, gap = W / 4, C = L.map(([v, fin, look], i) => ({ v, fin, p: pet(look, i + 4), c: Object.assign(el("canvas", `position:absolute;top:${(H - S) / 2}px;left:${gap * (i + 0.5) - S / 2}px;width:${S}px;height:${S}px`), { width: S * 2, height: S * 2 }) })); C.forEach((o) => { root.append(o.c); for (let i = 0; i < 160; i++) o.p.update(25, { motion: [0, 0, 1], temp: 21, battery: o.v, power: 1 }); });
    return { seconds: END, frame(t, dt) { C.forEach((o, i) => { const v = clamp(o.v + 0.06 * (0.5 - 0.5 * Math.cos(t / END * tau))); for (let q = dt * 1000; q > 0; q -= 25) o.p.update(Math.min(25, q), { motion: [Math.sin(t / END * tau + i) * 0.3, 0, 1], temp: 21, battery: v, power: v >= 0.995 ? 2 : 1 }); D.shoot("star", o.fin, o.c, { yaw: Math.sin(t / END * tau + i * 0.8) * 0.16, pitch: 0.03, pet: o.p, ring: false, zoom: 1.02 }); }); } };
  },

  // Metal, plan, pieces, and metal again: the whole project in eleven seconds.
  async open({ W, H, root, D }) {
    const dark = night(), blue = sheet(), a = nameRow(dark, W, H, "#fff"), b = nameRow(blue, W, H, ...INKROW), S = 392, real = sharp(S), K = await makeDrawing(), dims = el("div", "position:absolute;inset:0"), tags = el("div", "position:absolute;inset:0"), line = ray(W, H), p = pet(16, 2), box = framed(D, "star"), Y = H / 2 - 6, END = 11;
    K.canvas.style.cssText = "position:absolute"; dark.append(real); blue.append(dims, K.canvas, tags); root.append(dark, blue, line);
    const from = { front: 80, ring: 80, screen: 42, brain: 12, sense: -2, camera: 10, ribbon: 6, battery: -36, back: -80, screws: -106 }, PARTS = [["front", "body", 124], ["screen", "face", 53], ["brain", "brain", 8], ["battery", "heart", -45], ["back", "his name", -82]];
    return { seconds: END, frame(t, dt) {
      const w = 0.5 - 0.5 * Math.cos(t / END * tau), u = back((t - 2.7) / 1.1) - ease((t - 7.1) / 0.9), q = clamp(u), room = mix(292, 900, Math.max(0, u)), flat = 1 - q; a.fit(292, w); const x = b.fit(room, mix(0.5, w, flat), q), xa = a.fit(292, w), yaw0 = Math.sin(t / END * tau * 2) * 0.3 * flat, yaw = mix(yaw0, -1.16, q), pitch = mix(0.04, 0.2, q), cw = Math.round(room + 100), k = H / S, scale = mix(1, 0.85, q);
      if (Math.abs(t - 10) < dt / 2) p.react(8); live(p, dt * 1000, Math.sin(t / END * tau * 2) * 0.8, 0); put(real, xa, Y, S); D.shoot("star", "chrome", real, { yaw: yaw0, pitch: 0.04, pet: p, ring: false, zoom: 1.02 });
      const at = Math.floor((t - 3.9) / 0.62), on = t > 3.9 && at < 5 && u > 0.9, hot = on ? { front: ["front"], screen: ["screen"], brain: ["brain", "sense", "camera", "ribbon"], battery: ["battery"], back: ["back", "screws"] }[PARTS[at][0]] : []; K.live(0, p);
      K.draw({ scene: { show: ALL, from: Object.fromEntries(Object.entries(from).map(([n, z]) => [n, [0, 0, z]])), hot, turn: [pitch, yaw, 0], box: [1, box[1] * k / scale, box[2], box[3]], eyes: true } }, 1 - u, cw, H, 1.5, { width: 1.7 }); Object.assign(K.canvas.style, { width: cw + "px", height: H + "px", left: x - cw / 2 + "px", top: "-6px" });
      const mm = H / (box[1] * k / scale); tags.innerHTML = PARTS.map(([, n, z], i) => `<b style="position:absolute;bottom:20px;left:${x + z * Math.sin(yaw) * mm}px;transform:translateX(-50%);font:600 23px Instrument;color:${on && at === i ? "#3df2b0" : "#fff"};opacity:${ease((q - 0.86) / 0.14) * (t < 7.1 ? 1 : 0)}">${n}</b>`).join("");
      const c1 = mix(-0.14, 1.14, ease((t - 0.8) / 1.6)), c0 = mix(-0.14, 1.14, ease((t - 8.2) / 1.6)); blue.style.clipPath = between(c0, c1, W); line.at(t < 5 ? c1 : c0); dims.innerHTML = q < 0.02 ? rules(b.box(), W, H, ease((t - 1.7) / 0.7)) : "";
    } };
  },

  // A magnifying glass that sees the plan through the metal.
  async lens({ W, H, root, D }) {
    const dark = night(), hole = el("div", "position:absolute;inset:0"), blue = sheet(), a = nameRow(dark, W, H, "#fff"), b = nameRow(blue, W, H, ...INKROW), S = 392, R = 168, real = sharp(S), K = await makeDrawing(), dims = el("div", "position:absolute;inset:0"), rim = el("div", `position:absolute;width:${R * 2}px;height:${R * 2}px;margin:${-R}px 0 0 ${-R}px;border-radius:50%;box-shadow:0 0 0 3px #07080c,0 0 0 13px #cfd6e4,0 0 0 15px #7d879c,0 26px 60px 12px #000c,inset 0 0 0 3px #07080c,inset 0 0 40px #04124a90;background:linear-gradient(135deg,#ffffff50,transparent 30%,transparent 74%,#ffffff24)`, `<i style="position:absolute;left:50%;top:50%;width:46px;height:210px;margin-left:-23px;border-radius:14px 14px 23px 23px;background:linear-gradient(90deg,#9aa3b6,#f5f7fb 32%,#8b94a8 62%,#4d5568);transform:rotate(-45deg) translateY(${R + 14}px);transform-origin:50% 0"></i>`), p = pet(16, 2), box = framed(D, "star"), Y = H / 2 - 6, END = 8.4;
    const glass = rim.firstChild; rim.insertBefore(glass, null); dark.append(real); K.canvas.style.cssText = `position:absolute;width:${S}px;height:${S}px`; blue.append(dims, K.canvas); hole.append(blue); const shade = el("div", "position:absolute;inset:0"); shade.append(rim); root.append(dark, shade, hole); const shine = el("div", `position:absolute;width:${R * 2}px;height:${R * 2}px;margin:${-R}px 0 0 ${-R}px;border-radius:50%;box-shadow:inset 0 0 44px #04124ab0;background:linear-gradient(135deg,#ffffff4d,transparent 32%)`); root.append(shine);
    return { seconds: END, frame(t, dt) {
      const go = t < 3.1 ? mix(-0.22, 0.5, ease((t - 0.35) / 2.3)) : mix(0.5, 1.26, ease((t - 5.0) / 2.2)), hang = ease((t - 2.4) / 0.5) * (1 - ease((t - 4.7) / 0.5)), look = clamp((go - 0.5) * 4, -1, 1) * (go < 1.2 && go > -0.2 ? 1 : 0), x = a.fit(292, 0.5 + look * 0.3); b.fit(292, 0.5 + look * 0.3); const X = (go - 0.5) * W + x + Math.sin((t - 2.6) * 2.4) * 26 * hang, Yl = Y + 6 + Math.sin(t * 2.1) * 16 * (1 - hang) + Math.cos((t - 2.6) * 2.4) * 14 * hang;
      if (Math.abs(t - 3.3) < dt / 2) p.react(14); if (Math.abs(t - 7.2) < dt / 2) p.react(8); live(p, dt * 1000, look * 1.1, 0); const yaw = look * 0.24; put(real, x, Y, S); put(K.canvas, x, Y, S); D.shoot("star", "chrome", real, { yaw, pitch: 0.04, pet: p, ring: false, zoom: 1.02 });
      K.live(0, p); K.draw({ scene: { show: hang > 0.02 || Math.abs(go - 0.5) < 0.24 ? ["back", "screen", "brain", "sense", "camera", "ribbon", "battery", "screws"] : ALL, turn: [0.04, yaw, 0], box, eyes: true } }, 1, S, S, 2, { width: 1.5 }); dims.innerHTML = rules(b.box(), W, H, 1);
      hole.style.clipPath = `circle(${R}px at ${X}px ${Yl}px)`; blue.style.transformOrigin = `${X}px ${Yl}px`; blue.style.transform = "scale(1.16)"; for (const n of [rim, shine]) { n.style.left = X + "px"; n.style.top = Yl + "px"; }
    } };
  },

  // The light goes by and he is somebody else.
  async swap({ W, H, root, D }) {
    const WHO = [["star", "chrome", 16], ["cat", "gold", 24610], ["ghost", "prism", 9128], ["heart", "rose", 1300]], S = 392, Y = H / 2 - 6, ONE = 2.5, END = ONE * 4, K = await makeDrawing(), dims = el("div", "position:absolute;inset:0"), line = ray(W, H), tail = ray(W, H), blue = sheet(), b = nameRow(blue, W, H, ...INKROW), pets = WHO.map(([, , l], i) => pet(l, i + 1)), wide = WHO.map(([n]) => { const q = D.body(n).settings, f = framed(D, n); return n === "star" ? 292 : (q.x1 - q.x0) * S / f[1] * (n === "cat" ? 0.95 : 0.97); });
    const lay = () => { const n = night(), c = sharp(S), row = nameRow(n, W, H, "transparent"); n.append(c); root.append(n); return { n, c, row }; }, old = lay(), now = lay(); K.canvas.style.cssText = `position:absolute;width:${S}px;height:${S}px`; blue.append(dims, K.canvas); root.append(blue, line, tail); for (const [n] of WHO) await K.version(n);
    const dress = (L, i, t, x, yaw) => { put(L.c, x, Y, S); D.shoot(WHO[i][0], WHO[i][1], L.c, { yaw, pitch: 0.04, pet: pets[i], ring: false, zoom: 1.02 }); plate(L.row, PLATE[WHO[i][1]]); };
    return { seconds: END, async frame(t, dt) {
      const i = Math.floor(t / ONE) % 4, j = (i + 1) % 4, u = (t % ONE) / ONE, go = mix(-0.14, 1.62, clamp((u - 0.36) / 0.64) ** 1.15), end = go - 0.46, yaw = Math.sin(t / END * tau * 2) * 0.26, lean = 0.5 + 0.4 * Math.sin(t / END * tau * 2);
      if (Math.abs(u * ONE - 0.18) < dt / 2) pets[i].react([8, 4, 3, 5][i]); for (const q of [i, j]) live(pets[q], dt * 1000, Math.sin(t / END * tau * 2) * 0.7, 0);
      dress(old, i, t, old.row.fit(wide[i], lean), yaw); if (u > 0.36) { dress(now, j, t, now.row.fit(wide[j], lean), yaw); const x = b.fit(wide[j], lean); put(K.canvas, x, Y, S); await K.version(WHO[j][0]); K.live(0, pets[j]); K.draw({ scene: { show: ["front", "back", "screen", "camera", "screws"], turn: [0.04, yaw, 0], box: framed(D, WHO[j][0]), eyes: true } }, 1, S, S, 1.5, { width: 1.7 }); dims.innerHTML = rules(b.box(), W, H, 1, "body: " + WHO[j][0], "finish: " + { chrome: "chrome", gold: "gold", prism: "pearl", rose: "rose gold" }[WHO[j][1]]); }
      now.n.style.clipPath = between(-0.3, end, W); blue.style.clipPath = between(Math.max(-0.3, end), Math.max(-0.3, go), W); line.at(go); tail.at(end);
    } };
  },

  // The drawing fills with liquid metal.
  async pour({ W, H, root, D }) {
    const blue = sheet(), b = nameRow(blue, W, H, ...INKROW), top = el("div", "position:absolute;inset:0"), a = nameRow(top, W, H, "transparent"), S = 392, real = sharp(S), K = await makeDrawing(), dims = el("div", "position:absolute;inset:0"), sea = el("div", "position:absolute;inset:0"), p = pet(16, 2), box = framed(D, "star"), Y = H / 2 - 6, END = 7.8;
    K.canvas.style.cssText = `position:absolute;width:${S}px;height:${S}px`; blue.append(dims, K.canvas); top.append(real); root.append(blue, top, sea); let last = 1;
    return { seconds: END, frame(t, dt) {
      const v = t < 3.4 ? 1 - ease((t - 0.9) / 1.7) : ease((t - 3.7) / 2.4), lean = 0.5 + 0.35 * Math.sin(t / END * tau), x = b.fit(292, lean); a.fit(292, lean); const yaw = Math.sin(t / END * tau) * 0.3, amp = 3 + 260 * Math.min(0.055, Math.abs(v - last) / dt * 0.1), lo = H - 8, hi = 4, lv = mix(lo + 26, hi - 26, v), wave = (q) => lv + (Math.sin(q * 0.0105 + t * 4.2) + 0.55 * Math.sin(q * 0.019 - t * 3.1)) * amp; last = v;
      if (Math.abs(t - 6.3) < dt / 2) p.react(10); if (Math.abs(t - 3) < dt / 2) p.react(14); live(p, dt * 1000, Math.sin(t / END * tau) * 0.8, 0); put(real, x, Y, S); put(K.canvas, x, Y, S); D.shoot("star", "chrome", real, { yaw, pitch: 0.04, pet: p, ring: false, zoom: 1.02 }); plate(a, PLATE.chrome, t > 6 ? mix(-0.2, 1.3, (t - 6) / 1.3) * W : -999);
      K.live(0, p); K.draw({ scene: { show: ALL, turn: [0.04, yaw, 0], box, eyes: true } }, 1, S, S, 1.5, { width: 1.7 }); const pts = []; for (let q = -10; q <= W + 10; q += 10) pts.push([q, wave(q)]);
      top.style.clipPath = `polygon(${pts.map(([q, y]) => `${q}px ${y.toFixed(1)}px`).join()},${W + 10}px ${H + 9}px,-10px ${H + 9}px)`; const show = clamp(v * 9) * clamp((1 - v) * 9); sea.innerHTML = `<svg width="${W}" height="${H}" style="position:absolute;inset:0;opacity:${show}" fill="none"><path d="M${pts.map(([q, y]) => q + " " + y.toFixed(1)).join("L")}" stroke="#3df2b0" stroke-width="3"/></svg>`; dims.innerHTML = rules(b.box(), W, H, 1);
    } };
  },

  // He gets up from the paper he was drawn on.
  async rise({ W, H, root, D }) {
    root.style.background = "#07080c"; const TILT = 50, page = el("div", `position:absolute;left:0;top:0;width:${W}px;height:${H}px`), paper = sheet(), b = nameRow(page, W, H, "#fff"), S = 392, K = await makeDrawing(), mark = el("div", `position:absolute;width:${S}px;height:${S}px`), dusk = el("div", `position:absolute;width:${S * 1.1}px;height:${S * 0.9}px;border-radius:50%;background:radial-gradient(closest-side,#031052d9,#03105200)`), real = sharp(S, 2), p = pet(16, 2), box = framed(D, "star"), END = 8.4;
    paper.style.cssText += ";inset:-900px -700px -420px"; page.prepend(paper); K.canvas.style.cssText = `position:absolute;width:${S}px;height:${S}px`; page.append(K.canvas, dusk, mark); root.append(page); const x = b.fit(300, 0.5), Y = H / 2 - 6; put(K.canvas, x, Y, S); put(mark, x, Y, S); page.style.transformOrigin = `50% ${H / 2}px`; page.style.transform = `perspective(1500px) translateY(${H * 0.13}px) rotateX(${TILT}deg) scale(.97)`;
    root.append(el("div", "position:absolute;inset:0;background:radial-gradient(ellipse 78% 84% at 50% 54%,transparent 58%,#07080ce6 100%),linear-gradient(#07080c,transparent 26%)"), real); const m = mark.getBoundingClientRect(), mx = m.left + m.width / 2, my = m.top + m.height / 2, base = m.width;
    return { seconds: END, frame(t, dt) {
      const u = t < 3.6 ? 1 - ease((t - 2) / 1.1) : back((t - 4.3) / 1.15), q = clamp(u), spin = t > 4.3 ? (1 - ease((t - 4.3) / 1.5)) * -tau : 0, size = base * mix(1, 1.09, u), yaw = Math.sin(t / END * tau * 2) * 0.32 * q + spin, float = Math.sin(t / END * tau * 3) * 5 * q;
      if (Math.abs(t - 6.6) < dt / 2) p.react(10); if (Math.abs(t - 3.35) < dt / 2) p.react(14); live(p, dt * 1000, Math.sin(t / END * tau * 2) * 0.7, 0); D.shoot("star", "chrome", real, { yaw, pitch: mix(-TILT * Math.PI / 180, 0.02, u), pet: p, ring: false, zoom: 1.02 }); real.style.width = real.style.height = size + "px"; put(real, mx, mix(my, my - 74, u) + float, size); real.style.opacity = ease(q / 0.12);
      K.live(0, p); K.draw({ scene: { show: ["front", "back", "screen", "camera", "screws"], turn: [0, 0, 0], box, eyes: q < 0.06 } }, 1, S, S, 2, { width: 2 }); put(dusk, x + 8 * q, Y + mix(0, 128, u), S); dusk.style.width = S * mix(1, 0.84, q) + "px"; dusk.style.opacity = 0.95 * ease(q / 0.2);
    } };
  },

  // What it is, in one look: half plan, half real.
  async hello({ W, H, root, D }, es = false) {
    const S = 520, off = (H - 520) / 2, cx = W * 0.79, cy = H / 2 - 2, T = es ? ["Armá una", "estrella que", "te devuelve", "la mirada."] : ["Build a star", "that looks", "back at you."], size = es ? 78 : 92, step = es ? 79 : 88, foot = es ? "unos USD 55 en piezas &nbsp;/&nbsp; sin soldar &nbsp;/&nbsp; código abierto" : "about $55 in parts &nbsp;/&nbsp; no soldering &nbsp;/&nbsp; open source";
    const half = (L) => { const n = L(), say = (y, html, css = "") => n.append(el("div", `position:absolute;left:54px;top:${y + off}px;white-space:nowrap;${css}`, html)); say(46, word("stargotchi", 34, 150)); T.forEach((q, i) => say((es ? 106 : 118) + i * step, `<span style="font:900 ${size}px/1 Anybody;font-variation-settings:'wdth' 112,'wght' 900;letter-spacing:-.02em;color:#fff">${q}</span>`)); say(446, foot, `font:500 ${es ? 18 : 19}px Martian;color:#fff`); root.append(n); return n; };
    const blue = half(sheet), dark = half(night), real = sharp(S), K = await makeDrawing(), dims = el("div", "position:absolute;inset:0"), line = ray(W, H), p = pet(16, 2), box = framed(D, "star"), END = 9; K.canvas.style.cssText = `position:absolute;width:${S}px;height:${S}px`; blue.append(dims, K.canvas); dark.append(real); root.append(line); put(real, cx, cy, S); put(K.canvas, cx, cy, S);
    return { seconds: END, frame(t, dt) {
      const c = 0.79, x = t < 3 ? mix(c, -0.14, ease((t - 0.9) / 1.8)) : t < 6.6 ? mix(-0.14, 1.14, ease((t - 4.3) / 2.1)) : mix(1.14, c, ease((t - 7.2) / 1.5)), yaw = Math.sin(t / END * tau) * 0.34, mm = S / box[1];
      if (Math.abs(t - 3) < dt / 2) p.react(8); if (Math.abs(t - 6.3) < dt / 2) p.react(14); live(p, dt * 1000, -0.9 * Math.cos(t / END * tau * 2) * 0.8, 0); D.shoot("star", "chrome", real, { yaw, pitch: 0.03, pet: p, ring: false, zoom: 1.02 }); K.live(0, p); K.draw({ scene: { show: ALL, turn: [0.03, yaw, 0], box, eyes: true } }, 1, S, S, 1.5, { width: 1.7 });
      const L = cx - 38.8 * mm, R = cx + 38.8 * mm, y = H - 20; dims.innerHTML = `<svg width="${W}" height="${H}" style="position:absolute;inset:0" fill="none" stroke="#fff" stroke-width="1.6"><path d="M${L} ${y}H${R}M${L} ${y - 8}v16M${R} ${y - 8}v16"/><path d="M${cx} 0V${H}M${L - 40} ${cy + 4}H${R + 40}" stroke-dasharray="14 5 3 5" stroke-width="1" opacity=".6"/><rect x="${cx - 48}" y="${y - 11}" width="96" height="22" fill="#1646d6" stroke="none"/><text x="${cx}" y="${y + 5}" text-anchor="middle" fill="#fff" stroke="none" font-family="Martian" font-size="15" font-weight="500">77.6 mm</text></svg>`; dark.style.clipPath = between(x, 1.4, W); line.at(x);
    } };
  },
  hola: (o) => SCENES.hello(o, true),

  // Six bodies, six colours. The one who is acting pushes the others aside.
  async family({ W, H, root, D }) {
    const F = [["star", "chrome", 16, "#1646d6", 4], ["heart", "rose", 1300, "#ff4f8b", 5], ["cat", "onyx", 14003, "#ffc42e", 9], ["ghost", "prism", 21777, "#5b2be0", 10], ["bunny", "gold", 5010, "#0e9f6e", 11], ["flower", "steel", 27011, "#ff6f59", 3]];
    const big = 640, A = F.map(([name, finish, look, color], i) => { const box = el("div", `position:absolute;top:0;height:${H}px;overflow:hidden;background:${color}`), c = Object.assign(el("canvas", `position:absolute;width:${big}px;height:${big}px;left:50%;top:0`), { width: big, height: big }); box.append(c); root.append(box); return { name, finish, c, box, pet: pet(look, i + 1), react: F[i][4] }; });
    const title = el("div", `position:absolute;left:0;bottom:20px;white-space:nowrap;transform-origin:0 100%`, word("stargotchi", 160)); root.append(title); const tw = title.getBoundingClientRect().width; title.style.transform = `translateX(28px) scale(${(W - 56) / tw})`;
    const STEP = 1.35, END = STEP * 6;
    return { seconds: END, frame(t, dt) {
      const w = A.map((_, i) => { let d = Math.abs((t / STEP - i - 0.5 + 9) % 6 - 3); d = Math.abs(((t / STEP - i - 0.5) % 6 + 9) % 6 - 3); return 1 + 1.9 * ease(clamp(1.02 - d) / 0.55); }), sum = w.reduce((a, b) => a + b); let x = 0;
      A.forEach((o, i) => { const px = w[i] / sum * W, on = clamp((w[i] - 1) / 1.9), d = ((t / STEP - i) % 6 + 6) % 6; o.box.style.left = x + "px"; o.box.style.width = px + 1 + "px"; x += px; if (Math.abs(d - 0.22) < dt / STEP / 2) o.pet.react(o.react); live(o.pet, dt * 1000, on ? 0 : clamp((x - px / 2 < W / 2 ? 0.6 : -0.6), -1, 1) * (1 - on), 0);
        const hop = Math.sin(clamp((d - 0.12) / 0.5) * Math.PI) * 34; o.c.style.transform = `translate(-50%,${-148 - hop + (1 - on) * 4}px)`; D.shoot(o.name, o.finish, o.c, { yaw: (1 - on) * 0.34 * (i < 3 ? 1 : -1) + Math.sin(d * 3) * 0.16 * on, pitch: 0.06, roll: Math.sin(d * 9) * 0.05 * on, pet: o.pet, ring: false, zoom: mix(0.46, 0.58, on) }); });
    } };
  },

  // Everybody looks at whatever moves, the o of the name too.
  async wall({ W, H, root }) {
    const c = Object.assign(el("canvas", "display:block"), { width: W, height: H }), x = c.getContext("2d"); root.append(c); s = 991;
    const R = 46, rows = 4, band = H - rows * R * 2, cols = Math.ceil(W / R / 2) + 1, looks = [...Array(rows * cols)].map(() => Math.floor(rnd() * N)), END = 7, wrap = (v, n) => ((v % n) + n) % n;
    // each one turns into the neighbour whose place he is about to take, so the film can start again without a jump
    const all = looks.map((l, i) => { const r = Math.floor(i / cols), next = r * cols + wrap((i % cols) + (r % 2 ? 1 : -1), cols); return { set: [pet(l, i + 1), pet(looks[next], next + 1)], c: document.createElement("canvas"), when: 0.12 + ((i % cols) / cols) * 0.7 + rnd() * 0.05 }; });
    const mark = el("div", `position:absolute;left:30px;right:30px;top:${R * 4 + band * 0.5}px;transform:translateY(-54%)`, window.WORDMARK); root.append(mark); const eyes = mark.querySelector(".eyes"), svg = mark.querySelector("svg"); svg.style.cssText = "display:block;width:100%"; mark.querySelector("style").remove(); eyes.setAttribute("fill", "#07080c");
    return { seconds: END, frame(t, dt) {
      x.fillStyle = "#07080c"; x.fillRect(0, 0, W, H); const a = t / END * tau, mx = W / 2 + Math.cos(a) * W * 0.5, my = H / 2 + Math.sin(a * 2) * H * 0.5, o = eyes.getBoundingClientRect(), ex = mx - o.left - o.width / 2, ey = my - o.top - o.height / 2, em = Math.hypot(ex, ey) || 1, blink = Math.abs(((t + 0.6) % 3.5) - 0.12) < 0.09 ? 0.12 : 1;
      const bb = eyes.getBBox(), cy = bb.y + bb.height / 2; eyes.setAttribute("transform", `translate(${(ex / em * 5).toFixed(2)} ${(ey / em * 4 + cy * (1 - blink)).toFixed(2)}) scale(1 ${blink})`);
      all.forEach((o, i) => { const r = Math.floor(i / cols), way = r % 2 ? 1 : -1, X = wrap((i % cols) * R * 2 + way * (t / END) * R * 2, cols * R * 2) - R, Y = r * R * 2 + R + (r > 1 ? band : 0); const u = t / END - o.when, P = o.set[u < 0 ? 0 : 1], q = u < 0 ? 1 : clamp(u / 0.05), dx = mx - X, dy = my - Y, l = Math.hypot(dx, dy) || 1, m = Math.min(1, l / 220); live(P, dt * 1000, dx / l * m, dy / l * m); disc(x, P, X, Y, R * 0.94 * (0.3 + 0.7 * back(q)), o.c); });
    } };
  },

  // The gallery, turning over like a station board.
  async eyes({ W, H, root }) {
    const c = Object.assign(el("canvas", "display:block"), { width: W, height: H }), x = c.getContext("2d"); root.append(c); s = 20261; const cols = 9, rows = 5, R = W / cols / 2, END = 6;
    const all = [...Array(cols * rows)].map((_, i) => ({ set: [0, 1, 2].map((k) => pet(Math.floor(rnd() * N), i * 3 + k + 1)), c: document.createElement("canvas") }));
    return { seconds: END, frame(t, dt) {
      x.fillStyle = "#07080c"; x.fillRect(0, 0, W, H);
      all.forEach((o, i) => { const X = i % cols, Y = Math.floor(i / cols), u = (t / END * 3 - (X + Y) * 0.045 + 3) % 3, k = Math.floor(u), f = u - k, p = o.set[k]; if (Math.abs(f - 0.34) < dt / END * 1.5) p.react([4, 8, 9, 5, 12, 14, 6][(i * 5 + k) % 7]); live(p, dt * 1000, Math.sin(t / END * tau + X * 0.4) * 0.6, Math.cos(t / END * tau + Y * 0.6) * 0.4); disc(x, p, X * R * 2 + R, Y * R * 2 + R, R * 0.92 * (0.4 + 0.6 * back(f / 0.16)), o.c); });
    } };
  },

  // Six bodies, going round, changing finish when they have their backs to us.
  async bodies({ W, H, root, D }) {
    root.style.background = "#07080c"; const B = [["star", ["chrome", "gold", "clear"], 16], ["heart", ["rose", "coral", "onyx"], 9128], ["cat", ["prism", "night", "steel"], 14003], ["ghost", ["onyx", "grape", "chrome"], 21777], ["bunny", ["gold", "cream", "prism"], 5010], ["flower", ["steel", "sun", "rose"], 27011]], END = 7.5, cw = W / 3, ch = H / 2;
    const A = B.map(([name, fin, look], i) => { const c = Object.assign(el("canvas", `position:absolute;left:${i % 3 * cw}px;top:${(i / 3 | 0) * ch}px;width:${cw}px;height:${ch}px;background:radial-gradient(circle at 50% 46%,#232a3c,#07080c 68%)`), { width: Math.round(cw * 1.25), height: Math.round(ch * 1.25) }); root.append(c); return { name, fin, c, pet: pet(look, i + 1), i }; });
    return { seconds: END, frame(t, dt) { for (const o of A) { const u = (t / END * 3 + o.i * 0.1) % 3, k = Math.floor(u), f = u - k, q = ease((f - 0.62) / 0.38), fin = o.fin[(k + (q > 0.5 ? 1 : 0)) % 3]; if (Math.abs(f - 0.2) < dt / END * 1.5) o.pet.react([4, 8, 5, 12, 14, 9][(o.i + k) % 6]); live(o.pet, dt * 1000, Math.sin(t / END * tau + o.i) * 0.5, 0); D.shoot(o.name, fin, o.c, { yaw: Math.sin(t / END * tau + o.i) * 0.24 + q * tau, pitch: 0.08, pet: o.pet }); } } };
  },

  // Plastic, sanded, primer, black, chrome.
  async metal({ W, H, root, D }) {
    root.style.background = "radial-gradient(circle at 50% 46%,#232a3c,#07080c 66%)"; const c = Object.assign(el("canvas", `position:absolute;inset:0 0 auto;width:${W}px;height:${H - 64}px`), { width: W, height: H - 64 }), names = ["printed", "sanded", "primed", "gloss black", "chrome"], tag = el("div", `position:absolute;left:0;right:0;bottom:20px;display:flex;justify-content:center;gap:34px;font:600 26px Instrument,sans-serif`); names.forEach((n) => tag.append(el("span", "", n))); root.append(c, tag);
    const p = pet(16, 1), END = 7.5;
    return { seconds: END, frame(t, dt) {
      const u = t / END, go = u < 0.62 ? ease(u / 0.5) : 1 - ease((u - 0.74) / 0.26), at = go * 5.02 - 0.01, cut = [0, 1, 2, 3, 4].map((i) => clamp(1 - (at - i) / 1.6)).concat(1); cut[0] = 0; for (let i = 1; i < 5; i++) cut[i] = clamp(1 - clamp((at - i + 0.55) / 1.5)); if (Math.abs(u - 0.56) < dt / END / 2) p.react(10);
      const order = [0, ...[1, 2, 3, 4].map((i) => cut[i]), 1]; live(p, dt * 1000, 0, 0); D.layers(c, order, { yaw: -0.2 + Math.sin(u * tau) * 0.24, pitch: 0.05, wide: true, pet: p }); const now = Math.min(4, Math.max(0, Math.round(at - 0.6))); [...tag.children].forEach((n, i) => (n.style.color = i <= now ? "#3df2b0" : "#5c6579"));
    } };
  },

  // Everything he feels, and everything that comes over him.
  feels: (o) => chart(o, 5, ["dizzy", "cold", "startled", "happy", "in love", "angry", "sad", "laughing", "winking", "party", "cool", "shy", "yawning", "curious", "low battery"], (p, i) => p.react(i + 1), 4.4),
  effects: (o) => chart(o, 8, "rainbow, hearts, stars, glitch, hypnosis, loading, error 404, derp, tears, laughing fit, shock, game over, galaxy, heartbeat, on fire, RGB split, matrix, hyperspace, ice cold, daydream, disco, no signal".split(", "), (p, i) => p.fx(i + 1, 4), 4.4),

  // Two of them meet.
  async meet({ W, H, root, D }) {
    root.style.background = "radial-gradient(ellipse at 50% 60%,#232a3c,#07080c 70%)"; const S = H * 1.02, A = [["cat", "gold", 24610, -1], ["star", "chrome", 16, 1]].map(([name, finish, look, side], i) => { const c = Object.assign(el("canvas", `position:absolute;top:${(H - S) / 2}px;left:${W / 2 - S / 2}px;width:${S}px;height:${S}px`), { width: Math.round(S * 1.2), height: Math.round(S * 1.2) }); root.append(c); return { name, finish, c, side, pet: pet(look, i + 3) }; }), END = 8.6;
    return { seconds: END, frame(t, dt) {
      const near = back(t / 1.5) - ease((t - 7.2) / 1.3); if (Math.abs(t - 1.5) < dt / 2) { A[0].pet.meet(A[1].pet); A[1].pet.meet(A[0].pet); }
      for (const o of A) { live(o.pet, dt * 1000, -o.side * 0.8, 0); o.c.style.transform = `translateX(${o.side * mix(W * 0.5 + S * 0.5, S * 0.4, near)}px) translateY(${-Math.abs(Math.sin(t * 6)) * 14 * (t < 1.4 || t > 7.1 ? 1 : 0.12)}px)`; D.shoot(o.name, o.finish, o.c, { yaw: -o.side * mix(0.12, 0.5, near), pitch: 0.05, roll: o.side * Math.sin(t * 5) * 0.03 * near, pet: o.pet, ring: false, zoom: 0.94 }); }
    } };
  },
};
window.reel = async (name, W, H) => {
  await E.load(); document.body.innerHTML = ""; document.body.style.cssText = "margin:0;background:#07080c;overflow:hidden"; const root = el("div", `position:relative;width:${W}px;height:${H}px;overflow:hidden`); document.body.append(root); root.innerHTML = word("a", 20) + word("a", 20, 60, 200) + `<span style="font:600 20px Instrument">a</span>`; await document.fonts.ready; await new Promise((r) => setTimeout(r, 400)); root.innerHTML = "";
  const f = await SCENES[name]({ W, H, root, D: await studio() }); window.shot = async (i, fps) => { await f.frame(i / fps, 1 / fps); }; return f.seconds;
};
window.reelReady = true;
