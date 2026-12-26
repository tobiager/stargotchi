// His body, as one formula. The web page and tools/make_shell.mjs both use this file,
// so what you turn with your finger is what you print.
// Any outline works: a star, one of the shapes in bodies.js, or whatever somebody drew. Around the
// outline this file always leaves room for the screen, the camera, the battery, the cable and four screws.
//
// Everything is a signed distance in millimetres: negative inside the plastic.
// z points out of the screen, z = 0 is the seam between the two halves.
// Both halves print flat side down with no supports: every overhang is 45 degrees or less.

import { BODIES, contour, ownBody, polyDist, smin, thin } from "./bodies.js";

export const BOARDS = {
  camera: { pocket: 39.8, window: 33.4, depth: 22, usb: 9.5, camera: true },
  amoled: { pocket: 51.6, window: 44.4, depth: 19, usb: 6, camera: false },
};
export const STARS = {
  star: {}, chubby: { reach: 11.5, tip: 10.5, valley: 12 }, sharp: { reach: 19, tip: 5.6, valley: 5 }, flower: { reach: 12.5, tip: 13, valley: 2.5 },
};
export const SHAPES = [...Object.keys(STARS), ...Object.keys(BODIES)];          // and "own", with a path
export const DEFAULTS = {
  board: "camera", shape: "star", size: 1, points: 5, reach: 13.6, tip: 8, valley: 8,
  wall: 2.2, face: 1.6, loop: true, text: "STARGOTCHI",
};
const RAD = Math.PI / 180, LENS = 4.4;                                           // half the camera, 8.8 mm with air
export function settings(o = {}) {
  const s = { ...DEFAULTS, ...STARS[o.shape], ...o }, b = BOARDS[s.board];
  for (const k of ["pocket", "window", "depth", "usb", "camera"]) if (s[k] == null) s[k] = b[k];
  s.size = Math.min(1.8, Math.max(0.6, +s.size || 1));
  s.R = s.pocket / 2;                       // where the screen sits
  s.Rv = s.R + 4.5;                         // the least there can be around it
  s.h = (s.depth + s.face + s.wall) / 2;    // half the thickness
  s.zg = s.h - s.face;                      // the front of the glass
  s.post = s.R + 3.4;                       // centre of the screws
  s.bx = Math.min(s.R - 1.6, 18.2); s.by = 13.2; // half the battery, 35 x 25 mm plus room
  const body = s.shape === "own" && s.path?.length > 3 ? ownBody(s.path) : BODIES[s.shape];
  s.soft ??= body ? 5.5 : 7.5;
  if (body) free(s, body); else star(s);
  if (s.points !== 5 && !body) { const P = s.P, k = scale(s); free(s, { f: (x, y) => polyDist(P, x * k, y * k) / k }); }   // other stars keep their arms, but not their screws
  const xs = s.P.map((p) => p[0]), ys = s.P.map((p) => p[1]);
  s.x0 = Math.min(...xs); s.x1 = Math.max(...xs); s.y0 = Math.min(...ys); s.y1 = Math.max(...ys, s.loop ? s.lug + 4.5 : -99);
  return s;
}
/** What a small drawing of him needs: the outline as an SVG path, and where things go. */
export function sketch(o) { const s = settings(o); return { d: "M" + thin(s.P, 0.06).map(([x, y]) => `${+x.toFixed(1)} ${+(-y).toFixed(1)}`).join("L") + "Z", lug: s.loop ? +s.lug.toFixed(1) : 0, lens: s.camera ? s.lens.map((v) => +v.toFixed(1)) : null, r: +(s.window / 2).toFixed(1), box: [s.x0, s.y0, s.x1, s.y1].map((v) => +v.toFixed(1)) }; }
function star(s) {
  const g = Math.max(0.75, 1 + (s.size - 1) * 1.7);
  s.Rt = s.Rv + s.reach * g; s.tip *= s.size; s.valley *= s.size;  // centre to tip
  s.lens = [0, s.R + 5.1]; s.lug = s.Rt + 2.2; s.top = s.Rt;
  s.P = outline(s);
  const arm = (i, r) => { const a = Math.PI / 2 + i * 2 * Math.PI / s.points; return [Math.cos(a) * r, Math.sin(a) * r]; };
  s.screws = [...Array(s.points).keys()].filter((i) => i || !(s.camera || s.loop)).map((i) => arm(i, s.post));
  const m = arm(1, s.post + 6.55), a = Math.atan2(m[1], m[0]); s.mic = [m, a];
}
const scale = (s) => (s.R + 10) / 29.9 * s.size;                                    // a bigger screen makes a bigger body
/** Any outline: keep what was drawn, and let it bulge only where a part needs the room. */
function free(s, body) {
  const k = scale(s), ox = s.ox || 0, oy = s.oy || 0, art = (x, y) => body.f((x / k) - ox * 42, (y / k) - oy * 42) * k, near = s.soft * 0.586 + 3.1;
  const w = (s.eye ?? body.cam ?? 90) * RAD, far = s.R + 0.7 + LENS * (Math.abs(Math.cos(w)) + Math.abs(Math.sin(w))); s.lens = [Math.cos(w) * far, Math.sin(w) * far];
  const lensBox = (x, y, m) => { const u = Math.max(Math.abs(x - s.lens[0]) - LENS, 0), v = Math.max(Math.abs(y - s.lens[1]) - LENS, 0); return Math.hypot(u, v) - m; };
  // one screw in each corner, where the drawing has the most room, away from the battery, the lens and the plug
  s.screws = [[-25, 62], [118, 205], [206, 249], [291, 334]].map(([a, b]) => {
    let best = null, top = -1e9; for (let d = a; d <= b; d += 3) {
      const x = Math.cos(d * RAD) * s.post, y = Math.sin(d * RAD) * s.post;
      if ((Math.abs(x) < s.bx + 3.4 && Math.abs(y) < s.by + 3.4) || (y < 0 && Math.abs(x) < 9.2) || (s.camera && lensBox(x, y, 0) < 4.6)) continue;
      const v = Math.min(-art(x, y), near + 1) - Math.abs(d - (a + b) / 2) * 0.012; if (v > top) { top = v; best = [x, y]; }
    } return best; }).filter(Boolean);
  const core = (x, y) => { let d = Math.hypot(x, y) - s.Rv; for (const q of s.screws) d = Math.min(d, Math.hypot(x - q[0], y - q[1]) - near); return s.camera ? Math.min(d, lensBox(x, y, 3.8)) : d; };
  const F = (x, y) => smin(art(x, y), core(x, y), 3.5), L = Math.min(110, 62 * k * (body.f === BODIES[s.shape]?.f ? 1 : 1 + Math.max(Math.abs(ox), Math.abs(oy))) + 4);
  s.P = thin(contour(F, L, L > 80 ? 0.7 : 0.5), 0.025);
  let top = 0; for (let y = s.R; y < L; y += 0.1) if (F(0, y) < 0) top = y; s.top = top; s.Rt = top; s.lug = top + 2.2;
  // the microphone listens through three holes, if there's a place for them
  let room = 0; s.mic = null; for (let d = 100; d < 440; d += 6) for (let r = s.R + 2.5; r < s.R + 18; r += 1.5) {
    const x = Math.cos(d * RAD) * r, y = Math.sin(d * RAD) * r; let v = -Math.max(polyDist(s.P, x, y), core(x, y) > 0 ? art(x, y) : -99) - s.soft - 0.4; if (v <= room) continue;
    for (const q of s.screws) v = Math.min(v, Math.hypot(x - q[0], y - q[1]) - 6.6); if (s.camera) v = Math.min(v, lensBox(x, y, 6)); if (v > room) { room = Math.min(v, 3); s.mic = [[x, y], d * RAD]; }
  }
}

/** The star seen from the front: arcs on the tips, arcs in the valleys, straight lines between. */
export function outline(s, seg = 14) {
  const n = s.points, al = Math.PI / n;
  let rt = s.tip, rv = s.valley, T, V, D;
  for (let k = 0; k < 40; k++) {
    T = s.Rt - rt; V = s.Rv + rv; D = Math.hypot(T - V * Math.cos(al), V * Math.sin(al));
    if (rt + rv < D * 0.97) break; rt *= 0.95; rv *= 0.93;
  }
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 2 + i * 2 * al, at = (r, w) => [r * Math.cos(w), r * Math.sin(w)];
    const [tx, ty] = at(T, a), [vx, vy] = at(V, a + al), base = Math.atan2(vy - ty, vx - tx);
    const off = Math.acos((rt + rv) / D), c = base - off;      // the line that touches both circles
    const half = Math.atan2(Math.sin(c - a), Math.cos(c - a)); // half the tip's arc
    for (let k = 0; k <= seg; k++) { const w = a - half + 2 * half * k / seg; pts.push([tx + rt * Math.cos(w), ty + rt * Math.sin(w)]); }
    const h2 = Math.PI - (a + al), w0 = c + Math.PI, mid = a + al + Math.PI, d = Math.atan2(Math.sin(w0 - mid), Math.cos(w0 - mid));
    for (let k = 0; k <= seg; k++) { const w = mid + d - 2 * d * k / seg; pts.push([vx + rv * Math.cos(w), vy + rv * Math.sin(w)]); }
  }
  return pts;
}

// One-stroke letters on a 4 x 6 grid, for the engraving.
const F = { A: "0 0 0 4 2 6 4 4 4 0/0 2.4 4 2.4", B: "0 0 0 6 3 6 4 5 4 4 3 3 0 3/3 3 4 2 4 1 3 0 0 0", C: "4 5 3 6 1 6 0 5 0 1 1 0 3 0 4 1", D: "0 0 0 6 2.6 6 4 4.6 4 1.4 2.6 0 0 0", E: "4 0 0 0 0 6 4 6/0 3 3 3", F: "0 0 0 6 4 6/0 3 3 3", G: "4 5 3 6 1 6 0 5 0 1 1 0 3 0 4 1 4 3 2.4 3", H: "0 0 0 6/4 0 4 6/0 3 4 3", I: "2 0 2 6", J: "0 1 1 0 3 0 4 1 4 6", K: "0 0 0 6/4 6 0 2.6/1.4 3.8 4 0", L: "0 6 0 0 4 0", M: "0 0 0 6 2 3 4 6 4 0", N: "0 0 0 6 4 0 4 6", "Ñ": "0 0 0 5 4 0 4 5/.8 6.2 1.8 6.8 2.6 6.2 3.4 6.8", O: "1 0 0 1 0 5 1 6 3 6 4 5 4 1 3 0 1 0", P: "0 0 0 6 3 6 4 5 4 3.6 3 2.6 0 2.6", Q: "1 0 0 1 0 5 1 6 3 6 4 5 4 1 3 0 1 0/2.4 1.6 4.2 -.4", R: "0 0 0 6 3 6 4 5 4 3.8 3 2.8 0 2.8/2 2.8 4 0", S: "4 5 3 6 1 6 0 5 0 4 1 3 3 3 4 2 4 1 3 0 1 0 0 1", T: "0 6 4 6/2 6 2 0", U: "0 6 0 1 1 0 3 0 4 1 4 6", V: "0 6 2 0 4 6", W: "0 6 1 0 2 3.4 3 0 4 6", X: "0 0 4 6/0 6 4 0", Y: "0 6 2 3 4 6/2 3 2 0", Z: "0 6 4 6 0 0 4 0", 0: "1 0 0 1 0 5 1 6 3 6 4 5 4 1 3 0 1 0", 1: "1 5 2 6 2 0", 2: "0 5 1 6 3 6 4 5 4 4 0 0 4 0", 3: "0 5 1 6 3 6 4 5 4 4 3 3 1.6 3/3 3 4 2 4 1 3 0 1 0 0 1", 4: "3 0 3 6 0 2 4 2", 5: "4 6 0 6 0 3.6 3 3.6 4 2.6 4 1 3 0 1 0 0 1", 6: "4 5 3 6 1 6 0 5 0 1 1 0 3 0 4 1 4 2.4 3 3.4 0 3.4", 7: "0 6 4 6 1.4 0", 8: "1 3 0 4 0 5 1 6 3 6 4 5 4 4 3 3 1 3 0 2 0 1 1 0 3 0 4 1 4 2 3 3", 9: "4 2.6 1 2.6 0 3.6 0 5 1 6 3 6 4 5 4 1 3 0 1 0", "-": "1 3 3 3", ".": "2 0 2 .2", "+": "0 3 4 3/2 1 2 5", "!": "2 6 2 2/2 0 2 .2", "*": "2 1 2 5/.3 2 3.7 4/.3 4 3.7 2", "/": "0 0 4 6", "&": "4 0 0 4.6 1 6 2.4 5.4 2.2 4 0 2 0 1 1 0 2.6 0 4 2" };
const SKY = (a) => a.normalize("NFD").replace(/[\u0300-\u0302\u0304-\u036f]/g, "").normalize("NFC");
export function strokes(text, width, maxH) {
  const t = [...SKY(String(text).toUpperCase())].filter((c) => F[c] || c === " ").slice(0, 14);
  if (!t.length) return { seg: [], r: 0 };
  const w = t.length * 5.6 - 1.6, k = Math.min(width / w, maxH / 6), seg = [];
  t.forEach((c, i) => (F[c] || "").split("/").forEach((s) => {
    const n = s.trim().split(/\s+/).map(Number);
    for (let q = 0; q + 3 < n.length; q += 2) seg.push([(n[q] + i * 5.6 - w / 2) * k, (n[q + 1] - 3) * k, (n[q + 2] + i * 5.6 - w / 2) * k, (n[q + 3] - 3) * k]);
  }));
  return { seg, r: Math.min(0.75, Math.max(0.42, k * 0.5)) };
}
const segD = (g, x, y) => { const ex = g[2] - g[0], ey = g[3] - g[1], wx = x - g[0], wy = y - g[1], L = ex * ex + ey * ey, t = L ? Math.min(1, Math.max(0, (wx * ex + wy * ey) / L)) : 0; return Math.hypot(wx - ex * t, wy - ey * t); };

/** Returns (part) => (column data, z) => distance. Columns are precomputed because most of the work is in x, y. */
export function makeField(s) {
  const P = s.P, S = Math.SQRT1_2, r = s.soft, h = s.h, screws = s.screws, [lx, ly] = s.lens;
  const ink = strokes(s.text, 2 * (s.Rv - 4.4), 7), zu = s.zg - s.usb;
  const holes = s.mic ? [-2.5, 0, 2.5].map((k) => [s.mic[0][0] - Math.sin(s.mic[1]) * k, s.mic[0][1] + Math.cos(s.mic[1]) * k]) : [];
  const column = (x, y) => {
    let sc = 1e9; for (const q of screws) sc = Math.min(sc, Math.hypot(x - q[0], y - q[1]));
    const R = Math.hypot(x, y), up = Math.min(s.lug, Math.max(s.top - 7, y));
    const cx = Math.abs(x - lx), cy = y - ly, box = (w) => Math.max(cx - w, Math.abs(cy) - w);
    let tx = 1e9; if (R < s.Rv) for (const g of ink.seg) tx = Math.min(tx, segD(g, -x, y));
    let mic = 1e9; for (const q of holes) mic = Math.min(mic, Math.hypot(x - q[0], y - q[1]));
    return { x, y, d: polyDist(P, x, y), R, sc, tx: tx - ink.r, lug: Math.hypot(x, y - up) - 4.5, hole: Math.hypot(x, y - s.lug - 0.2) - 2.4, cx, cy,
      cam: Math.hypot(cx, cy), rib: Math.max(box(5.9), -Math.max(cx - 4.6, cy - 4.6)), mic: mic - 0.7 };
  };
  const pill = (d, z) => {                              // a rounded edge that turns into a 45 degree slope near the bed
    const t = h - Math.abs(z);
    if (t >= r * 0.2929) { const a = d + r, b = r - t, A = Math.max(a, 0), B = Math.max(b, 0); return Math.sqrt(A * A + B * B) + Math.min(Math.max(a, b), 0) - r; }
    return Math.max(-t, d, (d - t + 0.5858 * r) * S);
  };
  const body = (c, z) => {
    let f = pill(c.d, z);
    if (s.loop) { const g = Math.max(c.lug, (Math.abs(z) - 2.4 - (s.lug + 4.5 - c.y)) * S, Math.abs(z) - h + 1.2); f = Math.max(smin(f, g, 1.4), -c.hole); }
    return f;
  };
  const cavity = (c, z) => Math.min(pill(c.d, z) + s.wall, Math.max(c.R - s.R, z - s.zg, -z - h + s.wall),
    Math.max(Math.abs(c.x) - s.bx, Math.abs(c.y) - s.by, z, -z - h + s.wall));       // room for the battery's corners
  const cuts = (c, z) => {
    const w = s.window / 2 + Math.max(0, z - s.zg);
    let f = Math.max(c.R - w, s.zg - 3 - z);                                         // window, with a slope for the finger
    if (s.camera) f = Math.min(f, Math.max(c.cam - 3.6 - Math.max(0, z - h + 1.2), -z + s.h - 7));
    f = Math.min(f, Math.max(c.mic, -z));
    const uz = Math.abs(z - zu) - 1.6;                                                 // USB-C: a tall slot, boards differ
    f = Math.min(f, Math.max(Math.hypot(Math.max(Math.abs(c.x) - 3.8, 0), Math.max(uz, 0)) - 2, c.y + s.R - 4));
    return Math.min(f, Math.max(Math.hypot(Math.max(Math.abs(c.x) - 4.7, 0), Math.max(uz - 0.6, 0)) - 2, c.y + s.R + 5));   // in a long body the whole plug goes in
  };
  const front = (c, z) => {
    const o = body(c, z); let f = Math.max(o, -cavity(c, z));
    f = Math.min(f, Math.max(o, c.sc - 2.8));                                       // screw posts
    if (s.camera) f = Math.min(f, Math.max(o, c.rib, s.h - s.wall - 8.5 - z));      // a cradle for the camera
    f = Math.max(f, -Math.max(c.sc - 0.85, z - 9));                                 // the screws cut their own thread
    return Math.max(f, -cuts(c, z), -z);
  };
  const back = (c, z) => {
    const o = body(c, z); let f = Math.max(o, -cavity(c, z), z);
    f = Math.min(f, Math.max(o, c.sc - 3.6, z));
    // a lip that finds the front half: 1 mm of plastic just inside the wall, 45 degrees underneath
    const e = c.d + s.wall, lip = Math.max(z < 0 ? e - 0.6 : e + 0.18, -(e + 1.25), z - 1.6, (-z - 1.6 - (e + 1.25)) * S);
    const keep = Math.max(3.1 - c.sc, Math.min(6.6 - Math.abs(c.x), -c.y - s.R + 3), s.R + 0.15 - c.R, s.camera ? Math.min(7.4 - c.cx, c.cy + 6.6) : -99);
    f = Math.min(f, Math.max(lip, keep));
    f = Math.max(f, -(c.sc - 1.2), -Math.max(c.sc - 2.35, z + 3.2));                  // through hole and room for the head
    if (c.tx < 4) f = Math.max(f, -Math.max(c.tx, z + h - 0.7));
    return Math.max(f, -cuts(c, z));
  };
  // A ring that takes minutes to print: does the screen drop in, does the cable reach?
  const fit = (c, z) => Math.max(c.R - s.R - 2, z - s.h, s.zg - 3.4 - z, z < s.zg ? s.R - c.R : s.window / 2 + (z - s.zg) - c.R);
  return { column, front, back, fit, screws, P };
}

const SAFE = [...Array(256).keys()].map((m) => [m, m ^ 255].every((q) => {       // are the corners on each side joined?
  if (!q) return true;
  let seen = q & -q; for (let k = 0; k < 8; k++) for (let b = 0; b < 8; b++) if (seen >> b & 1) for (const e of [1, 2, 4]) if (q >> (b ^ e) & 1) seen |= 1 << (b ^ e);
  return seen === q;
}));
/** Naive surface nets: a closed mesh from the distance field. */
export function mesh(s, part, step = 0.5, field = makeField(s)) {
  const X0 = s.x0 - 2, Y0 = s.y0 - 2, Y1 = s.y1 + 2.5;
  const z0 = part === "back" ? -s.h - 2 * step : part === "fit" ? s.zg - 5 : -2.5 * step, z1 = part === "back" ? 1.6 + 2.5 * step : s.h + 2 * step;
  const nx = Math.ceil((s.x1 + 2 - X0) / step) + 1, ny = Math.ceil((Y1 - Y0) / step) + 1, nz = Math.ceil((z1 - z0) / step) + 1;
  const fn = field[part], g = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = field.column(X0 + i * step, Y0 + j * step); for (let k = 0; k < nz; k++) { let v = fn(c, z0 + k * step); if (v === 0) v = 1e-6; g[id(i, j, k)] = v; } }
  // Fill the rare corners where plastic would only touch plastic along a line, so every slicer is happy.
  for (let pass = 0, again = true; again && pass < 60; pass++) {
    again = false;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0; for (let b = 0; b < 8; b++) if (g[id(i + (b & 1), j + (b >> 1 & 1), k + (b >> 2))] < 0) m |= 1 << b;
      if (SAFE[m]) continue;
      let best = -1, v = 1e9; for (let b = 0; b < 8; b++) if (!(m >> b & 1)) { const q = id(i + (b & 1), j + (b >> 1 & 1), k + (b >> 2)); if (g[q] < v) { v = g[q]; best = q; } }
      g[best] = -1e-3; again = true;
    }
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], idx = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = [g[id(i, j, k)], g[id(i + 1, j, k)], g[id(i, j + 1, k)], g[id(i + 1, j + 1, k)], g[id(i, j, k + 1)], g[id(i + 1, j, k + 1)], g[id(i, j + 1, k + 1)], g[id(i + 1, j + 1, k + 1)]];
    let m = 0; for (let b = 0; b < 8; b++) if (q[b] < 0) m |= 1 << b;
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, e = 0;
    for (let a = 0; a < 8; a++) for (let ax = 1; ax < 8; ax <<= 1) { const b = a | ax; if (b === a || (q[a] < 0) === (q[b] < 0)) continue; const t = Math.min(0.97, Math.max(0.03, q[a] / (q[a] - q[b]))); x += (a & 1) + (ax === 1 ? t : 0); y += (a >> 1 & 1) + (ax === 2 ? t : 0); z += (a >> 2 & 1) + (ax === 4 ? t : 0); e++; }
    x /= e; y /= e; z /= e;
    vid[id(i, j, k)] = pos.length / 3; pos.push(X0 + (i + x) * step, Y0 + (j + y) * step, z0 + (k + z) * step);
    let gx = q[1] - q[0] + q[3] - q[2] + q[5] - q[4] + q[7] - q[6], gy = q[2] - q[0] + q[3] - q[1] + q[6] - q[4] + q[7] - q[5], gz = q[4] - q[0] + q[5] - q[1] + q[6] - q[2] + q[7] - q[3];
    const L = Math.hypot(gx, gy, gz) || 1; nor.push(gx / L, gy / L, gz / L);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = g[id(i, j, k)] < 0;
    if (a !== g[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], !a);
    if (a !== g[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], !a);
    if (a !== g[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], !a);
  }
  const up = Int32Array.from({ length: pos.length / 3 }, (_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < idx.length; i += 3) { up[top(idx[i])] = top(idx[i + 1]); up[top(idx[i + 1])] = top(idx[i + 2]); }
  const n = new Map(); for (const i of idx) n.set(top(i), (n.get(top(i)) || 0) + 1);
  const main = [...n].sort((a, b) => b[1] - a[1])[0][0];                          // one piece only: crumbs are dropped
  return { position: new Float32Array(pos), normal: new Float32Array(nor), index: Uint32Array.from(n.size > 1 ? idx.filter((_, i) => top(idx[i - i % 3]) === main) : idx) };
}
/** Binary STL, turned the way it goes on the printer. */
export function toSTL(m, part) {
  const n = m.index.length / 3, buf = new ArrayBuffer(84 + n * 50), v = new DataView(buf), p = m.position;
  let lo = 1e9; const up = part === "back" ? 1 : -1;                 // front and fit test: face down
  for (let i = 2; i < p.length; i += 3) lo = Math.min(lo, p[i] * up);
  v.setUint32(80, n, true);
  for (let t = 0, o = 84; t < n; t++, o += 50) {
    const q = [0, 1, 2].map((k) => { const a = m.index[t * 3 + k] * 3; return [p[a] * up, p[a + 1], p[a + 2] * up - lo]; });
    const u = q[1].map((c, i) => c - q[0][i]), w = q[2].map((c, i) => c - q[0][i]);
    const N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], L = Math.hypot(...N) || 1;
    [...N.map((c) => c / L), ...q.flat()].forEach((c, i) => v.setFloat32(o + i * 4, c, true));
  }
  return buf;
}
export function volume(m) { let v = 0; const p = m.position; for (let i = 0; i < m.index.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => m.index[i + k] * 3); v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } return v / 6; }
