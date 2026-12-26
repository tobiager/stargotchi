// A tank as wide as the page: it fills as you scroll, and he floats in it. The colours are the ones of core/src/render.cpp.
import { $ } from "./lang.js";
import { Engine as P } from "./engine.js";
import { calm } from "./scene.js";
import { miniStar } from "./mini.js";
import { quality } from "./quality.js";
const K = [[0, 255, 45, 45], [0.2, 255, 58, 44], [0.35, 255, 138, 31], [0.5, 255, 201, 40], [0.7, 182, 220, 51], [0.9, 47, 217, 107], [1, 31, 214, 117]];
export const color = (v, dark = 0) => { let i = 1; while (i < 6 && v > K[i][0]) i++; const f = Math.min(1, Math.max(0, (v - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return `rgb(${[1, 2, 3].map((a) => Math.round((K[i - 1][a] + (K[i][a] - K[i - 1][a]) * f) * (1 - dark) + [0, 8, 14][a - 1] * dark)).join()})`; };
export function makeFuel() {
  const c = $("#fuelCanvas"), x = c.getContext("2d"), box = $("#fuel"), pit = box.firstElementChild, b = miniStar({ finish: "chrome", size: 320 }), pet = new P.Pet(P.lookCode(16), 5); $("#fuelStar").append(b); pet.rare = 0; let W = 0, H = 0, k = 1, v = 0, wave = 0, last = 0, drawn = 0;
  const drops = Array.from({ length: 26 }, (_, i) => ({ x: (i * 0.618) % 1, s: 0.05 + (i % 5) * 0.022, r: 3 + (i * 7 % 9), p: i * 0.37 }));
  return { get level() { return v; }, draw(now) {
    const r = box.getBoundingClientRect(), w = pit.clientWidth, h = pit.clientHeight, ms = Math.min(60, now - last || 16); last = now; if (w !== W || h !== H) { W = w; H = h; k = Math.min(devicePixelRatio || 1, quality.level ? 1 : 1.5); c.width = w * k; c.height = h * k; }
    const want = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - h)) * 1.06), d = want - v; v += d * Math.min(1, ms / 140); wave = Math.min(1, Math.max(wave - ms / 1800, Math.abs(d) * 5));
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); const top = H * (1.02 - v * 1.1), t = calm() ? 0 : now / 1000, a = 5 + 16 * wave, surf = (q, s) => top + s + (Math.sin(q * 0.006 + t * 1.5 + s) + 0.5 * Math.sin(q * 0.011 - t * 1.1)) * a;
    for (const [s, dark, al] of [[-16, 0.45, 1], [0, 0, 1]]) { const g = x.createLinearGradient(0, top, 0, H * 1.25); g.addColorStop(0, color(v, dark)); g.addColorStop(0.36, color(v, Math.min(0.9, dark + 0.4))); g.addColorStop(1, color(v, 0.84)); x.fillStyle = g; x.globalAlpha = al; x.beginPath(); x.moveTo(0, H); for (let q = 0; q <= W + 24; q += 24) x.lineTo(q, surf(q, s)); x.lineTo(W, H); x.fill(); } x.globalAlpha = 1;
    x.strokeStyle = "#ffffff9c"; x.lineWidth = 3; x.beginPath(); for (let q = 0; q <= W + 24; q += 24) x[q ? "lineTo" : "moveTo"](q, surf(q, 0)); x.stroke(); x.fillStyle = "#ffffff52"; if (!calm()) for (const o of drops) { const f = (t * o.s + o.p) % 1, y = H - f * (H - top), q = o.x * W + Math.sin(t + o.p * 9) * 9; if (y > surf(q, 0) + o.r) { x.beginPath(); x.arc(q, y, o.r * Math.min(1, f * 6), 0, 7); x.fill(); } }
    const s = $("#fuelStar"), sh = s.offsetHeight, X = s.offsetLeft + s.offsetWidth / 2, y = Math.min(H - sh * 0.86, Math.max(W < 860 ? H * 0.98 - sh : H * 0.10, surf(X, 0) - sh * 0.56)); s.style.transform = `translateY(${y}px) rotate(${(surf(X + 60, 0) - surf(X - 60, 0)) / 9}deg)`;
    if (now - drawn > 30) { pet.update(Math.min(90, now - (drawn || now - 30)), { motion: [0, 0, 1], temp: 21, battery: v, power: v > 0.995 ? 2 : 1 }); pet.draw(b.screen); drawn = now; }
  } };
}
