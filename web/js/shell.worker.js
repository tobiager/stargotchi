// Does the heavy sums away from the page, so nothing freezes while a new body is computed.
import { settings, makeField, mesh, toSTL, volume } from "./shell.js";
onmessage = ({ data: { id, opts, step, parts, stl } }) => {
  try {
    const s = settings(opts); if (!stl) s.window += 1;                             // on screen the edge of the window is drawn apart, crisper
    const f = makeField(s), out = {}; let cm3 = 0; const move = [];
    for (const p of parts) { const m = mesh(s, p, step, f); cm3 += volume(m) / 1000; if (stl) { out[p] = toSTL(m, p); move.push(out[p]); } else { out[p] = m; move.push(m.position.buffer, m.normal.buffer, m.index.buffer); } }
    postMessage({ id, out, cm3, size: [s.x1 - s.x0, s.y1 - s.y0, 2 * s.h] }, move);
  } catch (e) { postMessage({ id, error: String(e.message || e) }); }
};
