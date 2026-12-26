// Builds every body on the computer and checks that it can be printed and that the parts go in.
//   node tools/check_bodies.mjs [step] [shape ...]
import { settings, makeField, mesh, volume, SHAPES } from "../web/js/shell.js";
const [step = 0.6, ...only] = process.argv.slice(2);
// Outlines nobody sensible would draw. They still have to work.
const DRAWN = {
  blob: [...Array(40).keys()].map((i) => { const a = i / 40 * 2 * Math.PI, r = 0.7 + 0.25 * Math.sin(3 * a) + 0.05 * Math.sin(7 * a); return [r * Math.cos(a), r * Math.sin(a)]; }),
  sliver: [[-1, -0.1], [1, -0.05], [1, 0.05], [-1, 0.1]], corner: [[0.4, 0.4], [1, 0.4], [1, 1], [0.4, 1]],
  comb: [[-1, -1], [1, -1], [1, 1], [0.7, 1], [0.7, -0.6], [0.4, -0.6], [0.4, 1], [0.1, 1], [0.1, -0.6], [-0.2, -0.6], [-0.2, 1], [-0.5, 1], [-0.5, -0.6], [-0.8, -0.6], [-0.8, 1], [-1, 1]],
};
const jobs = [];
for (const board of ["camera", "amoled"]) {
  for (const shape of SHAPES) for (const size of [1, 1.3]) jobs.push({ board, shape, size });
  for (const [name, path] of Object.entries(DRAWN)) jobs.push({ board, shape: "own", path, name });
}
for (const shape of SHAPES) jobs.push({ shape, metal: true, name: shape + " metal" });
jobs.push({ shape: "star", loop: false }, { shape: "star", camera: false }, { shape: "cat", loop: false, camera: false }, { shape: "bunny", eye: 45 }, { shape: "ghost", eye: 135 }, { shape: "star", points: 6 }, { shape: "heart", size: 0.8 }, { shape: "star", text: "ÑANDÚ 100" }, { shape: "cat", depth: 26 }, { shape: "cat", pocket: 40.4 });

function closed(m) {
  const n = new Map(), up = Int32Array.from({ length: m.position.length / 3 }, (_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < m.index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const p = m.index[i + a], q = m.index[i + b], k = p < q ? p * 1e7 + q : q * 1e7 + p; n.set(k, (n.get(k) || 0) + 1); up[top(p)] = top(q); }
  const one = new Set(m.index); let r = -1; for (const i of one) { const t = top(i); if (r >= 0 && r !== t) return "in pieces"; r = t; }
  return [...n.values()].every((c) => c === 2) ? "" : "not closed";
}
/** The least air between a block and the plastic. */
function air(f, [x, y, z], [a, b, c]) {
  let v = 99; for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) { const q = f.column(x + (i / 7 - 1) * a, y + (j / 7 - 1) * b); for (let k = 0; k <= 8; k++) { const h = z + (k / 4 - 1) * c; v = Math.min(v, f.front(q, h), f.back(q, h)); } } return v;
}
let bad = 0, least = { battery: 9, camera: 9 };
for (const o of jobs) {
  if (only.length && !only.includes(o.shape)) continue;
  const s = settings(o), f = makeField(s), wrong = [], name = `${s.board} ${o.name || s.shape} x${s.size}`;
  let cm3 = 0;
  for (const part of ["front", "back"]) { const m = mesh(s, part, +step, f, false), e = closed(m); if (e) wrong.push(`${part} ${e}`); cm3 += volume(m) / 1000; }
  if (s.screws.length !== 4 && s.points === 5 && s.loop) wrong.push(`${s.screws.length} screws`);
  const batt = air(f, [0, 0, -s.h + s.wall + 3.05], [17.5, 12.5, 3]); least.battery = Math.min(least.battery, batt); if (batt < 0) wrong.push(`the battery hits plastic by ${(-batt).toFixed(2)} mm`);
  if (s.camera) { const c = air(f, [...s.lens, s.h - 7.6], [4.25, 4.25, 1.7]); least.camera = Math.min(least.camera, c); if (c < 0.05) wrong.push(`the camera has ${c.toFixed(2)} mm`); }
  for (const q of s.screws) { const c = f.column(...q); if (f.back(f.column(q[0] + 1.75, q[1]), -1.6) > 0 || f.back(f.column(q[0] - 1.75, q[1]), -1.6) > 0 || [2, 4, 6].some((z) => [[1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]].filter(([a, b]) => f.front(f.column(q[0] + a, q[1] + b), z) > 0).length > 1)) wrong.push("a screw has nothing to hold"); if (c.d > -s.soft * 0.586 - 2.3) wrong.push(`a screw is ${(-c.d).toFixed(1)} mm from the edge`); }
  let thin = 0, at = ""; for (let x = s.x0; x < s.x1; x += 0.8) for (let y = s.y0; y < s.y1; y += 0.8) { const c = f.column(x, y); if (c.d > 0) continue; for (let z = 0.4; z < s.h; z += 0.5) { const w = f.wall(c, z); if (w > -0.75 && -w < (thin || 9)) { thin = -w; at = [x, y, z].map((v) => v.toFixed(0)).join(); } } } if (at) wrong.push(`a wall of ${thin.toFixed(2)} mm at ${at}`);
  const usb = f.back(f.column(0, s.y0 - 0.5), s.zg - s.usb - 0.5), way = [...Array(80).keys()].map((i) => -s.R - i * 0.5).filter((y) => y > s.y0).every((y) => Math.min(f.front(f.column(0, y), s.zg - s.usb), f.back(f.column(0, y), s.zg - s.usb)) > 0); if (!way || usb < 0) wrong.push("the cable can't get in");
  bad += wrong.length > 0; console.log((wrong.length ? "BAD " : "ok  ") + name.padEnd(24), `${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${(2 * s.h).toFixed(1)} mm`.padEnd(24), cm3.toFixed(0).padStart(3) + " cm3", wrong.join(", "));
}
console.log(`${bad} bad. Least air: battery ${least.battery.toFixed(2)} mm, camera ${least.camera.toFixed(2)} mm`); process.exit(bad ? 1 : 0);
