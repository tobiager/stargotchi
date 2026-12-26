// Rows of eyes that slide past each other as you scroll, all of them looking at the cursor. One canvas, one engine.
import { Engine } from "./engine.js";
import { calm } from "./scene.js";
const any = () => Math.floor(Math.random() * Engine.PALETTES * Engine.FACES * Engine.EXTRAS);
export function makeWall(canvas) {
  const x = canvas.getContext("2d"), pets = []; let W = 0, H = 0, S = 0, rows = 0, cols = 0, k = 1, turn = 0, look = [0, 0], mouse = null, last = 0;
  const fresh = (p, i) => { p.pet?.free(); p.look = any(); p.pet = new Engine.Pet(Engine.lookCode(p.look), i + 1); p.pet.rare = 0; p.wait = 800 + Math.random() * 9000; p.pop = 0; };
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; k = Math.min(devicePixelRatio || 1, 1.5); canvas.width = w * k; canvas.height = h * k;
    S = w < 700 ? 74 : Math.max(96, w / 13); rows = Math.ceil(h / S); cols = Math.ceil(w / S) + 2; const n = Math.min(w < 700 ? 34 : 72, rows * cols), px = Math.round(S * k);
    while (pets.length < n) { const p = { c: document.createElement("canvas") }; fresh(p, pets.length); pets.push(p); } for (const p of pets) { p.c.width = p.c.height = px; p.c.img = p.c.ctx = null; }
  }
  addEventListener("pointermove", (e) => (mouse = [e.clientX, e.clientY]), { passive: true });
  return {
    pets, shuffle() { pets.forEach((p, i) => { p.pop = 1 + (i % 12) * 0.08; p.next = true; }); },
    draw(now, scroll) {
      size(); if (!W) return; const ms = Math.min(120, now - last); last = now; const share = 3; turn = (turn + 1) % share; const b = canvas.getBoundingClientRect(); x.fillStyle = "#07080c"; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
      const spot = {};
      for (let r = 0; r < rows; r++) {
        const way = r % 2 ? 1 : -1, off = ((scroll * 0.22 + (calm() ? 0 : now * 0.008)) * way) % (S * cols);
        for (let c = 0; c < cols; c++) { let X = (c * S + off) % (S * cols); if (X < -S) X += S * cols; if (X > W) X -= S * cols; if (X < -S || X > W) continue; const i = (r * 17 + c * 5 + r * c) % pets.length, p = pets[i], q = 1 - Math.min(1, Math.max(0, p.pop > 1 ? 0 : p.pop)); (spot[i] ||= []).push([X, r * S]); const e = S * 0.93 * (p.pop > 0 && p.pop <= 1 ? 0.55 + 0.45 * q : 1); x.drawImage(p.c, X + (S - e) / 2, r * S + (S - e) / 2, e, e); }
      }
      pets.forEach((p, i) => {
        if (p.pop > 0) { p.pop -= ms / 420; if (p.next && p.pop <= 1) { p.next = false; fresh(p, i); p.pop = 1; } }
        if (i % share !== turn && p.ran) return; p.ran = true; const at = spot[i]?.[0]; if (!at) return;
        const d = mouse ? [mouse[0] - b.left - at[0] - S / 2, mouse[1] - b.top - at[1] - S / 2] : [0, 0], l = Math.hypot(...d) || 1, m = Math.min(1, l / 260); if ((p.wait -= ms * share) < 0) { p.wait = 5000 + Math.random() * 12000; Math.random() < 0.6 ? p.pet.react(1 + Math.floor(Math.random() * 14)) : p.pet.fx(1 + Math.floor(Math.random() * (Engine.FX - 1)), 4); }
        p.pet.update(Math.min(110, ms * share), { motion: [d[0] / l * m * 0.95, d[1] / l * m * 0.95, 1], temp: 21, battery: 0.8 }); p.pet.draw(p.c); round(p.c);
      });
    },
  };
  function round(c) { const y = c.ctx, n = c.width; y.globalCompositeOperation = "destination-in"; y.beginPath(); y.arc(n / 2, n / 2, n / 2 - 1, 0, 7); y.fill(); y.globalCompositeOperation = "source-over"; }
}
