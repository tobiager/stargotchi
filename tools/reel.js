// The little films of the README. tools/film.py opens a page of the site, loads this, and asks for one frame at a time.
import { Engine as E } from "/js/engine.js";
import { studio } from "/js/snap.js";
import { OUTLINES } from "/js/outlines.js";
const N = 80 * 24 * 16, tau = Math.PI * 2, clamp = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)), back = (t) => ((t = clamp(t) - 1), 1 + 2.3 * t ** 3 + 1.3 * t ** 2), mix = (a, b, t) => a + (b - a) * t;
const el = (tag, css = "", html = "") => { const n = document.createElement(tag); n.style.cssText = css; n.innerHTML = html; return n; };
let s = 7; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff), s / 0x7fffffff);
const pet = (look, seed = 1, warm = 40) => { const p = new E.Pet(E.lookCode(look), seed); p.rare = 0; for (let k = 0; k < warm; k++) p.update(33, { motion: [0, 0, 1], temp: 21, battery: 0.8 }); return p; };
const live = (p, ms, x = 0, y = 0) => { for (let left = ms; left > 0; left -= 25) p.update(Math.min(25, left), { motion: [x, y, 1], temp: 21, battery: 0.8 }); };
/** `wide` 50 to 150, `heavy` 100 to 900: the letters of the name can breathe. */
const word = (text, size, wide = 150, heavy = 900, color = "#fff") => `<span style="font:${heavy} ${size}px/1 Anybody;font-variation-settings:'wdth' ${wide},'wght' ${heavy};color:${color}">${text}</span>`;
const disc = (x, p, X, Y, R, c) => { c.width !== Math.round(R * 2) && ((c.width = c.height = Math.round(R * 2)), (c.img = c.ctx = null)); p.draw(c); x.save(); x.beginPath(); x.arc(X, Y, R, 0, 7); x.clip(); x.drawImage(c, X - R, Y - R); x.restore(); };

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
  const f = await SCENES[name]({ W, H, root, D: await studio() }); window.shot = (i, fps) => f.frame(i / fps, 1 / fps); return f.seconds;
};
window.reelReady = true;
