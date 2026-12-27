// Does the heavy sums away from the page, so nothing freezes while a new body is computed.
import { settings, makeField, mesh, tidy, edges, toSTL, volume, extent } from "./shell.js";
onmessage = ({ data: { id, opts, step, parts, stl } }) => {
  try {
    const s = settings(opts); if (!stl) s.trim = 0.9;                             // on screen the edge of the window is drawn apart, crisper
    const f = makeField(s), out = {}; let cm3 = 0; const move = [], all = [];
    for (const p of parts) { const m = mesh(s, p, step, f); cm3 += volume(m) / 1000; if (p === "front" || p === "back") all.push(m.position); if (stl) { out[p] = toSTL(m, p); move.push(out[p]); } else { out[p] = tidy(m, p, f, step); move.push(m.position.buffer, m.normal.buffer, m.index.buffer); } }
    if (!stl) { const m = (out.edge = edges(s, f)); move.push(m.position.buffer, m.normal.buffer, m.index.buffer); }
    postMessage({ id, out, cm3, size: [...extent(...all).slice(0, 2), 2 * s.h] }, move);
  } catch (e) { postMessage({ id, error: String(e.message || e) }); }
};
