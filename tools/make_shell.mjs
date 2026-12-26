// Writes the printable star.   node tools/make_shell.mjs [out folder] [setting=value ...]
//   node tools/make_shell.mjs hardware/stl
//   node tools/make_shell.mjs /tmp/mine board=camera points=6 text=LUNA depth=20.5
import { mkdirSync, writeFileSync } from "node:fs";
import { settings, makeField, mesh, toSTL, volume } from "../web/js/shell.js";
// With meshoptimizer installed (npm install) the files come out about ten times smaller.
const opt = await import("meshoptimizer").then(async (m) => { await m.MeshoptSimplifier.ready; return m.MeshoptSimplifier; }).catch(() => null);
const closed = (m) => {                          // every edge shared by exactly two triangles, no crumbs
  const id = new Map(), n = new Map(), v = Array.from({ length: m.position.length / 3 }, (_, i) => { const k = [0, 1, 2].map((a) => m.position[i * 3 + a].toFixed(4)).join(); if (!id.has(k)) id.set(k, i); return id.get(k); });
  for (let i = 0; i < m.index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const p = v[m.index[i + a]], q = v[m.index[i + b]], k = p < q ? p * 1e7 + q : q * 1e7 + p; n.set(k, (n.get(k) || 0) + 1); }
  return [...n.values()].every((c) => c === 2);
};
const slim = (m) => {
  if (opt) for (const e of [0.012, 0.01, 0.014, 0.016, 0.011, 0.013, 0.018, 0.009, 0.02, 0.008, 0.007, 0.006, 0.005, 0.004, 0.003]) { const t = { ...m, index: opt.simplify(m.index, m.position, 3, 3000, e, ["ErrorAbsolute"])[0] }; if (closed(t)) return t; }
  return m;
};
const [out = "hardware/stl", ...rest] = process.argv.slice(2);
const o = Object.fromEntries(rest.map((a) => { const [k, v] = a.split("="); return [k, v === "true" ? true : v === "false" ? false : v !== "" && !isNaN(v) ? +v : v]; }));
const step = o.step || 0.3; delete o.step;
mkdirSync(out, { recursive: true });
for (const board of o.board ? [o.board] : ["camera", "amoled"]) {
  const s = settings({ ...o, board }), f = makeField(s);
  for (const part of ["fit", "front", "back"]) {
    const m = slim(mesh(s, part, step, f)), size = [0, 1, 2].map((a) => { let lo = 1e9, hi = -1e9; for (let i = a; i < m.position.length; i += 3) { lo = Math.min(lo, m.position[i]); hi = Math.max(hi, m.position[i]); } return (hi - lo).toFixed(1); });
    writeFileSync(`${out}/${board}_${part}.stl`, Buffer.from(toSTL(m, part)));
    console.log(`${board}_${part}`.padEnd(14), size.join(" x "), "mm ", (volume(m) / 1000).toFixed(1), "cm3 ", m.index.length / 3, "triangles", closed(m) ? "" : "NOT CLOSED");
  }
}
