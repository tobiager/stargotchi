// Rows of eyes that slide past each other as you scroll, all of them looking at the cursor. One canvas, one engine.
// It works away from the page, in a worker, where however long it takes nobody waits. Browsers that can't do that run the same code in the page: see wall.js.
import { Engine } from "./engine.js";
const any = () => Math.floor(Math.random() * Engine.PALETTES * Engine.FACES * Engine.EXTRAS);
/** sheet(): makes a small canvas. calm: the rows only move when the page does. */
export function painter(canvas, sheet, calm) {
  const x = canvas.getContext("2d"), pets = []; let W = 0, H = 0, S = 0, rows = 0, cols = 0, k = 1, turn = 0, last = 0;
  const fresh = (p, i) => { p.pet?.free(); p.pet = new Engine.Pet(Engine.lookCode(any()), i + 1); p.pet.rare = 0; p.wait = 800 + Math.random() * 9000; p.pop = 0; p.t = 0; };
  return {
    size(w, h, dpr) {
      if (!w || !h) return; W = w; H = h; k = dpr; canvas.width = w * k; canvas.height = h * k; S = w < 700 ? 74 : Math.max(96, w / 13); rows = Math.ceil(h / S); cols = Math.ceil(w / S) + 2;
      const n = Math.min(w < 700 ? 34 : 72, rows * cols), px = Math.round(S * k * 0.93); while (pets.length < n) { const p = { c: sheet() }; fresh(p, pets.length); pets.push(p); } for (const p of pets) { p.c.width = p.c.height = px; p.c.img = p.c.ctx = null; p.ran = false; }
    },
    shuffle() { pets.forEach((p, i) => { p.pop = 1 + (i % 12) * 0.08; p.next = true; }); },
    /** scroll: how far down the page is. mouse: where the pointer is over the canvas, or null. */
    draw(now, scroll, mouse) {
      if (!W) return; const ms = Math.min(120, now - last), spot = []; last = now; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
      for (let r = 0; r < rows; r++) {
        const way = r % 2 ? 1 : -1, off = ((scroll * 0.22 + (calm ? 0 : now * 0.008)) * way) % (S * cols);
        for (let c = 0; c < cols; c++) { let X = (c * S + off) % (S * cols); if (X < -S) X += S * cols; if (X > W) X -= S * cols; if (X < -S || X > W) continue; const i = (r * 17 + c * 5 + r * c) % pets.length, p = pets[i], q = 1 - Math.min(1, Math.max(0, p.pop > 1 ? 0 : p.pop)); spot[i] ||= [X, r * S]; const e = S * 0.93 * (p.pop > 0 && p.pop <= 1 ? 0.55 + 0.45 * q : 1); if (p.ran) x.drawImage(p.c, X + (S - e) / 2, r * S + (S - e) / 2, e, e); }
      }
      for (const [i, p] of pets.entries()) if (p.pop > 0) { p.pop -= ms / 420; if (p.next && p.pop <= 1) { p.next = false; fresh(p, i); p.pop = 1; } }
      const stop = performance.now() + 6; let n = 0;                                          // as many faces as fit in a few milliseconds; the rest go next time
      for (; n < pets.length; n++) {
        const i = (turn + n) % pets.length, p = pets[i], at = spot[i]; if (!at) continue; const t = now - (p.t || now - 40); if (p.ran && t < 45) continue;
        const d = mouse ? [mouse[0] - at[0] - S / 2, mouse[1] - at[1] - S / 2] : [0, 0], l = Math.hypot(...d) || 1, m = Math.min(1, l / 260); if ((p.wait -= t) < 0) { p.wait = 5000 + Math.random() * 12000; Math.random() < 0.6 ? p.pet.react(1 + Math.floor(Math.random() * 14)) : p.pet.fx(1 + Math.floor(Math.random() * (Engine.FX - 1)), 4); }
        p.pet.update(Math.min(110, t), { motion: [d[0] / l * m * 0.95, d[1] / l * m * 0.95, 1], temp: 21, battery: 0.8 }); p.pet.draw(p.c, true); p.t = now; p.ran = true; if (performance.now() > stop) { n++; break; }
      }
      turn = (turn + n) % pets.length;
    },
  };
}
if (typeof document === "undefined") {
  let wall; const box = [];
  const go = ({ size, shuffle, draw }) => { if (size) wall.size(...size); if (shuffle) wall.shuffle(); if (draw) { wall.draw(...draw); (self.requestAnimationFrame || setTimeout)(() => postMessage("done")); } };
  self.onmessage = ({ data }) => (wall ? go(data) : box.push(data) === 1 && Engine.load().then(() => { wall = painter(box[0].canvas, () => new OffscreenCanvas(4, 4), box[0].calm); box.splice(0).forEach(go); }));
}
