// His body, as one formula. The web page and tools/make_shell.mjs both use this file,
// so what you turn with your finger is what you print.
// Any outline works: a star, one of the shapes in bodies.js, or whatever somebody drew. Around the
// outline this file always leaves room for the screen, the camera, the battery, the cable and four screws.
//
// Everything is a signed distance in millimetres: negative inside the plastic.
// z points out of the screen, z = 0 is the seam between the two halves.
// The front is inflated like a foil balloon and prints standing on the seam, so its good side never touches
// the bed. The back prints on its flat side. Neither needs supports: every overhang is 45 degrees or a few
// millimetres wide.

import { BODIES, contour, ownBody, polyDist, smin, thin } from "./bodies.js";

export const BOARDS = {
  // The glass is 43.0 across (its data sheet) and the brain stands on sockets behind it: 19.5 from the glass to the camera's connector.
  // lit: the part of the glass that shines. usb: from the glass to the middle of the plug. cell: where the battery lies [x, y, width, length, thickness].
  // plug: half the opening's flat part. brain: half its width, and how far down it reaches. mounts: the brass nuts of the screen. rest: from the glass to the tip of their posts.
  camera: { pocket: 43.8, lit: 32.4, depth: 29, usb: 15, camera: true, cell: [0, 1, 25, 35, 6], plug: [4.6, 2], brain: [9.6, 21.3], mounts: [[19.1, 0.2], [-15.6, -12.2], [-16.3, 11.4]], rest: 6.8 },
  amoled: { pocket: 51.6, lit: 44, depth: 19, usb: 6, camera: false },
};
export const STARS = { star: { reach: 13.6, tip: 8 }, flower: { reach: 13, tip: 13, valley: 2.5 } };
export const SHAPES = [...Object.keys(STARS), ...Object.keys(BODIES)];          // and "own", with a path
export const DEFAULTS = {
  board: "camera", shape: "star", size: 1, points: 5, reach: 13.6, tip: 8, valley: 8,
  wall: 2.2, face: 1.8, loop: true, puff: 0.72, trim: 0, text: "STARGOTCHI",
};
const RAD = Math.PI / 180, LENS = 4.4;                                           // half the camera, 8.8 mm with air
export function settings(o = {}) {
  const s = { ...DEFAULTS, ...STARS[o.shape], ...o }, b = BOARDS[s.board];
  for (const k of ["pocket", "lit", "depth", "usb", "camera", "cell", "plug", "brain", "mounts", "rest"]) if (s[k] == null) s[k] = b[k];
  s.gap = 0;
  if (s.metal) { s.pocket += 0.5; s.gap = 0.2; }   // metal comes back 0.3 mm bigger or smaller, and hollow, or it would weigh a quarter of a kilo
  s.window ??= s.pocket - 2.6 - (s.metal ? 0.5 : 0);              // the glass shows whole, held by its last millimetre
  s.size = Math.min(1.8, Math.max(0.6, +s.size || 1));
  s.R = s.pocket / 2;                       // where the screen sits
  s.Rv = s.R + 4.5;                         // the least there can be around it
  s.h = (s.depth + s.face + s.wall) / 2;    // half the thickness
  s.zg = s.h - s.face;                      // the front of the glass
  s.post = s.R + 3.4;                       // centre of the screws
  s.bx = Math.min(s.R - 1.6, (s.cell ? s.cell[2] / 2 + 0.8 : 18.2) + s.gap); s.by = (s.cell ? s.cell[3] / 2 + 1 : 13.2) + s.gap; s.cy = s.cell ? s.cell[1] : 0;   // half the battery plus room, and how high it sits
  const body = s.shape === "own" && s.path?.length > 3 ? ownBody(s.path) : BODIES[s.shape];
  s.soft ??= body ? 5.5 : 7.5;
  if (body) free(s, body); else star(s);
  if (s.points !== 5 && !body) { const P = s.P, k = scale(s); free(s, { f: (x, y) => polyDist(P, x * k, y * k) / k }); }   // other stars keep their arms, but not their screws
  s.keep = s.cell ? inside(s) : [];
  const xs = s.P.map((p) => p[0]), ys = s.P.map((p) => p[1]);
  s.x0 = Math.min(...xs); s.x1 = Math.max(...xs); s.y0 = Math.min(...ys); s.y1 = Math.max(...ys, s.loop ? s.lug + 5.2 : -99);
  return s;
}
/**
 * What rises from the floor of the back, on the camera star, as plain blocks and rods: [x0, y0, x1, y1, top] or [x, y, radius, top].
 * A wall between the plug's opening and the battery, a fence around the battery, and three posts that hold the screen by its brass nuts,
 * so a finger on the glass pushes the back and not the battery.
 */
function inside(s) {
  const [cx, cy, w, l, t] = s.cell, floor = s.wall - s.h, low = floor + t * 0.76, x = cx + w / 2 + 0.5, y0 = cy - l / 2 - 0.5, y1 = cy + l / 2 + 0.8, plug = s.zg - s.usb;
  /** Blocks from a post to the nearest screw and along both its sides. They stop 2.5 from its middle, where the head goes in, and stay off the battery. */
  const foot = (a, b) => {
    const [u, v] = s.screws.reduce((p, q) => (Math.hypot(q[0] - a, q[1] - b) < Math.hypot(p[0] - a, p[1] - b) ? q : p)), up = Math.abs(v - b) > Math.abs(u - a);
    const along = (p, q, e) => [Math.min(p, q + e * Math.sign(q - p)), Math.max(p, q + e * Math.sign(q - p))], lo = (p, q) => Math.min(p - 1.5, q - 5.5), hi = (p, q) => Math.max(p + 1.5, q + 5.5);
    const [p, q, c, d] = up ? [a, u, b, v] : [b, v, a, u], list = [[[lo(p, q), hi(p, q)], along(c, d, -2.5)], [[lo(p, q), q - 2.5], along(c, d, 2.5)], [[q + 2.5, hi(p, q)], along(c, d, 2.5)]];
    return list.map((k) => (up ? k : [k[1], k[0]])).map(([X, Y]) => [a > 0 ? Math.max(X[0], x) : X[0], Y[0], a > 0 ? X[1] : Math.min(X[1], -x), Y[1], -1]).filter((k) => k[2] - k[0] > 1);
  };
  return [
    [-11.5, y0 - 2, 11.5, y0, plug - 4.4], [-5, y0 - 2, 5, y0, plug - 2.6], [-8.6, y0 - 2, -5, y0, plug - 0.2], [5, y0 - 2, 8.6, y0, plug - 0.2],      // the wall: lower under the plug, higher beside it
    [x, cy - 9, x + 1.6, cy + 9, low], [-x - 1.6, cy - 7, -x, cy + 7, low], [5, y1, 11, y1 + 1.4, low], [-11, y1, -5, y1 + 1.4, low],                  // the fence, open where the wires come out
    ...s.mounts.filter(([a, b]) => Math.hypot(a, b) + 1.75 < s.R).flatMap(([a, b]) => [[a, b, 2.5, -1], [a, b, 2.2, s.zg - s.rest - 3], [a, b, 1.6, s.zg - s.rest], ...foot(a, b)]),   // the posts, thinner towards the tip, each on a block that ties it to a screw
  ];
}
/** What a small drawing of him needs: the outline as an SVG path, and where things go. */
export function sketch(o) { const s = settings(o); return { d: "M" + thin(s.P, 0.06).map(([x, y]) => `${+x.toFixed(1)} ${+(-y).toFixed(1)}`).join("L") + "Z", lug: s.loop ? +s.lug.toFixed(1) : 0, lens: s.camera ? s.lens.map((v) => +v.toFixed(1)) : null, r: +(s.window / 2).toFixed(1), box: [s.x0, s.y0, s.x1, s.y1].map((v) => +v.toFixed(1)) }; }
function star(s) {
  const g = Math.max(0.75, 1 + (s.size - 1) * 1.7);
  s.Rt = s.Rv + s.reach * g; s.tip *= s.size; s.valley *= s.size;  // centre to tip
  s.lens = [0, s.R + 5.1]; s.lug = s.Rt + 2.4; s.top = s.Rt;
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
      if ((Math.abs(x) < s.bx + 3.4 && Math.abs(y - s.cy) < s.by + 3.4) || (y < 0 && Math.abs(x) < 9.2) || (s.camera && lensBox(x, y, 0) < 4.6)) continue;
      const v = Math.min(-art(x, y), near + 1) - Math.abs(d - (a + b) / 2) * 0.012; if (v > top) { top = v; best = [x, y]; }
    } return best; }).filter(Boolean);
  const core = (x, y) => { let d = Math.hypot(x, y) - s.Rv; for (const q of s.screws) d = Math.min(d, Math.hypot(x - q[0], y - q[1]) - near); return s.camera ? Math.min(d, lensBox(x, y, 3.8)) : d; };
  const F = (x, y) => smin(art(x, y), core(x, y), 3.5), L = Math.min(110, 62 * k * (body.f === BODIES[s.shape]?.f ? 1 : 1 + Math.max(Math.abs(ox), Math.abs(oy))) + 4);
  s.P = thin(contour(F, L, L > 80 ? 0.7 : 0.5), 0.025);
  let top = 0; for (let y = s.R; y < L; y += 0.1) if (F(0, y) < 0) top = y; s.top = top; s.Rt = top; s.lug = top + 2.4;
  // the microphone listens through three holes, if there's a place for them
  let room = 0; s.mic = null; for (let d = 100; d < 440; d += 6) for (let r = s.R + 2.5; r < s.R + 18; r += 1.5) {
    const x = Math.cos(d * RAD) * r, y = Math.sin(d * RAD) * r; let v = -Math.max(polyDist(s.P, x, y), core(x, y) > 0 ? art(x, y) : -99) - s.soft - 0.4; if (v <= room) continue;
    for (const q of s.screws) v = Math.min(v, Math.hypot(x - q[0], y - q[1]) - 6.6); if (s.camera) v = Math.min(v, lensBox(x, y, 6)); if (v > room) { room = Math.min(v, 3); s.mic = [[x, y], d * RAD]; }
  }
}

/** The star seen from the front: arcs on the tips, arcs in the valleys, straight lines between. */
export function outline(s) {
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
    const seg = Math.max(8, Math.ceil(Math.abs(half) / 0.045));
    for (let k = 0; k <= seg; k++) { const w = a - half + 2 * half * k / seg; pts.push([tx + rt * Math.cos(w), ty + rt * Math.sin(w)]); }
    const h2 = Math.PI - (a + al), w0 = c + Math.PI, mid = a + al + Math.PI, d = Math.atan2(Math.sin(w0 - mid), Math.cos(w0 - mid));
    const sag = Math.max(6, Math.ceil(Math.abs(d) / 0.05));
    for (let k = 0; k <= sag; k++) { const w = mid + d - 2 * d * k / sag; pts.push([vx + rv * Math.cos(w), vy + rv * Math.sin(w)]); }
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
/**
 * How high the front stands above every point, the way a balloon fills an outline: solves "pressure = tension"
 * (a Poisson equation) on a grid. Returns (x, y) => 0 at the edge, 1 where it's full, and below 0 outside.
 */
export function inflate(s) {
  const e = 0.8, x0 = s.x0 - 4 * e, y0 = s.y0 - 4 * e, nx = Math.ceil((s.x1 - x0) / e) + 5, ny = Math.ceil((Math.max(...s.P.map((p) => p[1])) - y0) / e) + 5;
  const D = new Float32Array(nx * ny), u = new Float32Array(nx * ny), inner = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i; D[q] = polyDist(s.P, x0 + i * e, y0 + j * e); if (D[q] < 0) inner.push(q); }
  // the edge falls between two points of the grid: each arm of the cross gets its real length
  const arm = inner.map((q) => [1, -1, nx, -nx].map((k) => (D[q + k] < 0 ? 1 : Math.min(1, Math.max(0.08, D[q] / (D[q] - D[q + k])))))), W = new Float32Array(inner.length * 5);
  arm.forEach(([a, b, c, d], n) => { const h = 2 / (a + b), v = 2 / (c + d), w = [h / a, h / b, v / c, v / d], t = w[0] + w[1] + w[2] + w[3]; for (let k = 0; k < 4; k++) W[n * 5 + k] = D[inner[n] + [1, -1, nx, -nx][k]] < 0 ? w[k] / t : 0; W[n * 5 + 4] = e * e / t; });
  for (let pass = 0; pass < 260; pass++) for (let n = 0; n < inner.length; n++) { const q = inner[n], o = n * 5; u[q] += 1.92 * (W[o] * u[q + 1] + W[o + 1] * u[q - 1] + W[o + 2] * u[q + nx] + W[o + 3] * u[q - nx] + W[o + 4] - u[q]); }
  // outside, the mirror image of what's inside
  const flat = (x, y) => { const i = Math.min(nx - 2, Math.max(0, Math.floor(x))), j = Math.min(ny - 2, Math.max(0, Math.floor(y))), a = x - i, b = y - j, q = j * nx + i; return (u[q] * (1 - a) + u[q + 1] * a) * (1 - b) + (u[q + nx] * (1 - a) + u[q + nx + 1] * a) * b; }, out = [];
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = j * nx + i, d = D[q]; if (d < 0 || d > 3 * e) continue; const gx = (D[q + 1] - D[q - 1]) / 2 / e, gy = (D[q + nx] - D[q - nx]) / 2 / e, L = Math.hypot(gx, gy) || 1, k = Math.max(2 * d, d + e) / e, m = flat(i - gx / L * k, j - gy / L * k); out.push([q, -Math.max(m, 0.02) * d / (k * e - d)]); }
  for (const [q, v] of out) u[q] = v;
  let full = 0; for (let k = 0; k < 72; k++) { const a = k * 5 * RAD; full += flat((Math.cos(a) * (s.R + 1.5) - x0) / e, (Math.sin(a) * (s.R + 1.5) - y0) / e) / 72; }
  const c = (a, b, d, g, t) => b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - g + t * (3 * (b - d) + g - a)));
  return (x, y) => {
    const X = (x - x0) / e, Y = (y - y0) / e, i = Math.floor(X), j = Math.floor(Y); if (i < 1 || j < 1 || i > nx - 3 || j > ny - 3) return -1;
    const t = X - i, r = [-1, 0, 1, 2].map((k) => { const q = (j + k) * nx + i; return c(u[q - 1], u[q], u[q + 1], u[q + 2], t); }), v = c(...r, Y - j) / full * s.puff;
    return v <= 0 ? v : 1 - Math.exp(-v - 0.5 * v * v);                                   // fills up without a crease
  };
}
const segD = (g, x, y) => { const ex = g[2] - g[0], ey = g[3] - g[1], wx = x - g[0], wy = y - g[1], L = ex * ex + ey * ey, t = L ? Math.min(1, Math.max(0, (wx * ex + wy * ey) / L)) : 0; return Math.hypot(wx - ex * t, wy - ey * t); };

const smax = (a, b, k) => -smin(-a, -b, k);
/** Returns (part) => (column data, z) => distance. Columns are precomputed because most of the work is in x, y. */
export function makeField(s) {
  const P = s.P, S = Math.SQRT1_2, r = s.soft, h = s.h, screws = s.screws, [lx, ly] = s.lens, air = inflate(s), wr = s.window / 2, ln = Math.hypot(lx, ly) || 1;
  const ink = strokes(s.text, 2 * (s.Rv - 4.4), 7), zu = s.zg - s.usb;
  const holes = s.mic ? [-2.5, 0, 2.5].map((k) => [s.mic[0][0] - Math.sin(s.mic[1]) * k, s.mic[0][1] + Math.cos(s.mic[1]) * k]) : [];
  const column = (x, y) => {
    let sc = 1e9; for (const q of screws) sc = Math.min(sc, Math.hypot(x - q[0], y - q[1]));
    const R = Math.hypot(x, y), cx = Math.abs(x - lx), cy = Math.abs(y - ly), e = 0.05, w = air(x, y), wx = (air(x + e, y) - w) / e, wy = (air(x, y + e) - w) / e;
    let tx = 1e9; if (R < s.Rv) for (const g of ink.seg) tx = Math.min(tx, segD(g, -x, y));
    let mic = 1e9; for (const q of holes) mic = Math.min(mic, Math.hypot(x - q[0], y - q[1]));
    // the camera sits in a square hole that opens towards the middle, where its cable goes
    const along = (x * lx + y * ly) / ln, side = Math.abs(x * ly - y * lx) / ln;
    return { x, y, d: polyDist(P, x, y), R, sc, w, gw: wx * wx + wy * wy, tx: tx - ink.r, loop: Math.hypot(x, y - s.lug) - 3.7, cx, cy, cam: Math.hypot(cx, cy),
      den: Math.min(Math.max(cx, cy) - 4.6, Math.max(side - 4.6, along - ln, s.R - 3 - along)), mic: mic - 0.7 };
  };
  const pill = (d, z) => {                              // the back: a rounded edge that turns into a 45 degree slope near the bed
    const t = h - Math.abs(z);
    if (t >= r * 0.2929) { const a = d + r, b = r - t, A = Math.max(a, 0), B = Math.max(b, 0); return Math.sqrt(A * A + B * B) + Math.min(Math.max(a, b), 0) - r; }
    return Math.max(-t, d, (d - t + 0.5858 * r) * S);
  };
  const fold = s.trim ? (a, b) => smax(a, b, 2) : Math.max;                          // where the top meets the side. On screen it is a little rounder: a mirror shows every fold
  const balloon = (c, z) => {                           // the front: (z / h) squared = how full it is there
    const v = z / h, f = v * v - c.w, q = f / Math.sqrt(c.gw + 4 * v * v / h / h + 1e-5); return fold(q, c.d);
  };
  const dome = (c, z) => {
    const t = h - z; let f = balloon(c, z);
    const ring = smax((c.R - wr - 1.9 - t) * S, -t, 0.9);                             // a polished ring around the glass, and a small one around the lens
    f = smin(f, fold(ring, c.d), 2.2);
    if (s.camera) f = smin(f, fold(smax((c.cam - 4.9 - t) * S, -t, 0.7), c.d), 1.6);
    if (s.loop) f = smin(f, Math.hypot(c.loop, z - 1.2) - 1.75, 1.6);                 // the loop for the key ring is all in this half
    return f;
  };
  /** The brain sits towards the plug, and its corners reach a little past the round pocket. */
  const nook = (c, z) => (s.brain ? Math.max(Math.abs(c.x) - s.brain[0], -c.y - s.brain[1], c.y, zu - 5 - z, z - zu - 7.5) : 1e9);
  const keep = (c, z) => { let f = 1e9; for (const q of s.keep) f = Math.min(f, q.length > 4 ? Math.max(q[0] - c.x, c.x - q[2], q[1] - c.y, c.y - q[3], z - q[4]) : Math.max(Math.hypot(c.x - q[0], c.y - q[1]) - q[2], z - q[3])); return Math.max(f, s.wall - 0.4 - h - z); };
  const hollow = (c, z) => Math.min(pill(c.d, z) + s.wall, Math.max(c.R - s.R, -z - h + s.wall),
    Math.max(Math.abs(c.x) - s.bx, Math.abs(c.y - s.cy) - s.by, -z - h + s.wall), nook(c, z));           // room for the battery's corners
  const cuts = (c, z) => {
    let f = Math.max(c.R - wr - s.trim - Math.max(0, z - h + 0.7) * 0.8, s.zg - 3 - z);   // window
    if (s.camera) f = Math.min(f, Math.max(c.cam - 3.5 - Math.max(0, z - h + 1), -z + h - 7));
    f = Math.min(f, Math.max(c.mic, -z));
    const [pw, ph] = s.plug || [3.8, 1.6], uz = Math.abs(z - zu) - ph;                 // USB-C: a tall slot, boards differ
    f = Math.min(f, Math.max(Math.hypot(Math.max(Math.abs(c.x) - pw, 0), Math.max(uz, 0)) - 2, c.y + s.R - 4));
    return Math.min(f, Math.max(Math.hypot(Math.max(Math.abs(c.x) - pw - 0.9, 0), Math.max(uz - 0.6, 0)) - 2, c.y + s.R + 5));   // in a long body the whole plug goes in
  };
  /** What's empty inside the front half. */
  const empty = (c, z, out) => {
    const e = c.d + s.wall, t = h - z; let k = Math.min(nook(c, z), Math.max(c.R - s.R, (c.R - wr - t + s.face - 0.9) * S));                    // the electronics; the glass rests on a slope
    if (s.camera) k = Math.min(k, Math.max(c.den, z - h + 5.8));                       // the camera and its cable
    k = Math.min(k, Math.max(e, z - 1.9, Math.min(-(e + 1.6), c.R - s.R - 1.8), out + 1.1));   // a groove for the lip of the back
    if (s.metal) k = Math.min(k, Math.max(out + s.wall, 2.9 - c.sc, s.camera ? 1.6 - c.den : -99, wr + 1.2 - c.R));   // hollow arms, with posts for the screws
    return Math.min(k, Math.max(c.sc - (s.metal ? 0.8 : 0.85), z - 6.2));                                // the screws cut their own thread
  };
  const front = (c, z) => { const out = dome(c, z); return Math.max(out, -z, -empty(c, z, out), -cuts(c, z)); };
  const wall = (c, z) => { const out = dome(c, z); return empty(c, z, out) < 0 && cuts(c, z) > 0.8 && (c.R > wr + 0.6 || z < s.zg - 3) ? out : -99; };   // for the checks: how close the emptiness gets to the outside
  const back = (c, z) => {
    let f = Math.max(pill(c.d, z), -hollow(c, z), z);
    f = Math.min(f, Math.max(pill(c.d, z), c.sc - 3.6, z));
    // a lip that finds the front half: 1 mm of plastic just inside the wall, 45 degrees underneath
    const e = c.d + s.wall, lip = Math.max(z < 0 ? e - 0.6 : e + 0.18 + s.gap, -(e + 1.25), z - 1.6, (-z - 1.6 - (e + 1.25)) * S);
    const rim = Math.max(3.1 - c.sc, Math.min(6.6 - Math.abs(c.x), -c.y - s.R + 3), s.R + 0.15 - c.R, s.camera ? 0.7 - c.den : -99, dome(c, Math.max(z, 0)) + 1.4);
    f = Math.min(f, Math.max(lip, rim));
    f = Math.max(f, -(c.sc - 1.2), -Math.max(c.sc - 2.35, z + 3.2));                  // through hole and room for the head
    if (c.tx < 4) f = Math.max(f, -Math.max(c.tx, z + h - 0.7));
    f = Math.max(f, -cuts(c, z)); return s.keep.length ? Math.min(f, Math.max(keep(c, z), pill(c.d, Math.min(z, 0)) + 0.6)) : f;
  };
  // A ring that takes minutes to print: does the screen drop in, does the cable reach?
  const fit = (c, z) => Math.max(c.R - s.R - 2, z - h, s.zg - 3.4 - z, s.R - c.R > 0 ? -Math.max(c.R - wr - (h - z) + s.face - 0.9, wr - c.R > 0 ? 1 : -1) : -1, wr - c.R);
  /** The skin above a point, as if nothing had been cut out of it: [how high, and which way it faces]. */
  const skin = (x, y) => {
    const c = column(x, y), e = 0.04; let a = h - 5, b = h + 4; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; dome(c, m) < 0 ? (a = m) : (b = m); }
    const v = dome(c, a), gx = dome(column(x + e, y), a) - v, gy = dome(column(x, y + e), a) - v, gz = dome(c, a + e) - v, L = Math.hypot(gx, gy, gz) || 1; return [a, gx / L, gy / L, gz / L];
  };
  return { column, front, back, fit, wall, skin, outer: { front: dome, back: (c, z) => pill(c.d, z) }, screws, P };
}

const SAFE = [...Array(256).keys()].map((m) => [m, m ^ 255].every((q) => {       // are the corners on each side joined?
  if (!q) return true;
  let seen = q & -q; for (let k = 0; k < 8; k++) for (let b = 0; b < 8; b++) if (seen >> b & 1) for (const e of [1, 2, 4]) if (q >> (b ^ e) & 1) seen |= 1 << (b ^ e);
  return seen === q;
}));
/** Puts every point exactly on the surface and asks the formula which way it faces, so curves come out smooth. */
function polish(pos, nor, column, fn, step) {
  const e = 0.04, lim = step * 0.6;
  for (let i = 0; i < pos.length; i += 3) {
    const ox = pos[i], oy = pos[i + 1], oz = pos[i + 2]; let x = ox, y = oy, z = oz, gx, gy, gz, L;
    for (let k = 0; k < 2; k++) {
      const c = column(x, y), v = fn(c, z); gx = fn(column(x + e, y), z) - v; gy = fn(column(x, y + e), z) - v; gz = fn(c, z + e) - v; L = Math.hypot(gx, gy, gz);
      if (L < e * 0.5) break; if (k < 1) { const m = v * e / (L * L); x -= gx * m; y -= gy * m; z -= gz * m; }
    }
    if (Math.abs(x - ox) < lim && Math.abs(y - oy) < lim && Math.abs(z - oz) < lim) { pos[i] = x; pos[i + 1] = y; pos[i + 2] = z; }
    if (L > e * 0.5) { nor[i] = gx / L; nor[i + 1] = gy / L; nor[i + 2] = gz / L; }
  }
}
/** Naive surface nets: a closed mesh from the distance field. */
export function mesh(s, part, step = 0.5, field = makeField(s), exact = true) {
  const X0 = s.x0 - 2, Y0 = s.y0 - 2, Y1 = s.y1 + 2.5;
  const z0 = part === "back" ? -s.h - 2 * step : part === "fit" ? s.zg - 5 : -2.5 * step, z1 = part === "back" ? Math.max(1.6, ...s.keep.map((q) => q.at(-1))) + 2.5 * step : s.h + 2 * step;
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
  if (exact) {
    const raw = pos.slice(), taken = new Set(), spot = (i) => pos.slice(i, i + 3).map((v) => Math.round(v * 1000)).join(); polish(pos, nor, field.column, fn, step);
    // Two corners polished onto the same spot would pinch the skin, and slicers complain. The second one stays a hair away.
    for (let i = 0; i < pos.length; i += 3) { const to = pos.slice(i, i + 3); for (let t = 0.1; taken.has(spot(i)) && t < 1; t += 0.1) for (let k = 0; k < 3; k++) pos[i + k] = to[k] + (raw[i + k] - to[k]) * t; taken.add(spot(i)); }
  }
  const up = Int32Array.from({ length: pos.length / 3 }, (_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < idx.length; i += 3) { up[top(idx[i])] = top(idx[i + 1]); up[top(idx[i + 1])] = top(idx[i + 2]); }
  const n = new Map(); for (const i of idx) n.set(top(i), (n.get(top(i)) || 0) + 1);
  const main = [...n].sort((a, b) => b[1] - a[1])[0][0];                          // one piece only: crumbs are dropped
  return { position: new Float32Array(pos), normal: new Float32Array(nor), index: Uint32Array.from(n.size > 1 ? idx.filter((_, i) => top(idx[i - i % 3]) === main) : idx) };
}
/** Only for the screen: the points along the seam go exactly to it and face outwards, so the line where the two halves meet comes out thin and straight. */
export function tidy(m, part, field, step) {
  const { position: p, normal: n } = m, fn = field.outer[part], e = 0.04, near = step * 0.75, z0 = part === "front" ? 0.02 : -0.02;
  for (let i = 0; i < p.length; i += 3) {
    if (Math.abs(p[i + 2]) > near) continue; let x = p[i], y = p[i + 1], c = field.column(x, y), v = fn(c, z0); if (Math.abs(v) > near) continue; let gx, gy, L;
    for (let k = 0; k < 3; k++) { gx = (fn(field.column(x + e, y), z0) - v) / e; gy = (fn(field.column(x, y + e), z0) - v) / e; L = Math.hypot(gx, gy); if (L < 0.2) break; if (k < 2) { x -= gx * v / L / L; y -= gy * v / L / L; c = field.column(x, y); v = fn(c, z0); } }
    if (L < 0.2 || Math.hypot(x - p[i], y - p[i + 1]) > 2 * near) continue; p[i] = x; p[i + 1] = y; p[i + 2] = 0; n[i] = gx / L; n[i + 1] = gy / L; n[i + 2] = 0;
  }
  return m;
}
/** Also only for the screen: the edges of the window and of the lens, rounder than the mesh can make them. A lip, and then a band that lies on the skin and covers where the mesh was cut. */
export function edges(s, field) {
  const pos = [], nor = [], idx = [], w = s.window / 2, h = s.h;
  const lip = (cx, cy, inner, outer, seg) => {
    const n = inner.length + outer.length, from = pos.length / 3;
    for (let k = 0; k < seg; k++) {
      const c = Math.cos(k / seg * Math.PI * 2), v = Math.sin(k / seg * Math.PI * 2), skin = outer.map((r) => field.skin(cx + r * c, cy + r * v)), z0 = skin[0][0], line = [...inner.map(([r, z]) => [r, z0 + z]), [outer[0], z0]];
      inner.forEach(([r, z], i) => { const a = line[Math.max(0, i - 1)], b = line[i + 1], x = a[1] - b[1], y = b[0] - a[0], L = Math.hypot(x, y); pos.push(cx + r * c, cy + r * v, z0 + z); nor.push(x / L * c, x / L * v, y / L); });
      outer.forEach((r, i) => { const [z, ...way] = skin[i]; pos.push(cx + r * c, cy + r * v, z + (i === outer.length - 1 ? -0.05 : 0.03)); nor.push(...way); });
      for (let i = 1; i < n; i++) { const a = from + k * n + i, b = from + (k + 1) % seg * n + i; idx.push(a - 1, a, b, a - 1, b, b - 1); }
    }
  };
  lip(0, 0, [[w - 0.02, s.zg - 0.6 - h], [w, -0.74], [w + 0.08, -0.4], [w + 0.28, -0.13]], [0.62, 1, 1.4, 1.8, 2.2, 2.6].map((r) => w + r), 144);
  if (s.camera) lip(...s.lens, [[3.1, -3.2], [3.2, -1.1], [3.45, -0.5], [3.7, -0.17]], [4, 4.4, 4.8, 5.2, 5.6], 72);
  return { position: new Float32Array(pos), normal: new Float32Array(nor), index: Uint32Array.from(idx) };
}
/** Binary STL, turned the way it goes on the printer. */
export function toSTL(m, part) {
  const n = m.index.length / 3, buf = new ArrayBuffer(84 + n * 50), v = new DataView(buf), p = m.position;
  let lo = 1e9; const up = part === "fit" ? -1 : 1;                  // the front stands on the seam, the back on its back, the test face down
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
/** Width, height and thickness of some pieces together, in millimetres: what a caliper would say. */
export function extent(...lists) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of lists) for (let i = 0; i < p.length; i++) { const k = i % 3; if (p[i] < a[k]) a[k] = p[i]; if (p[i] > b[k]) b[k] = p[i]; } return b.map((v, k) => v - a[k]); }
export function volume(m) { let v = 0; const p = m.position; for (let i = 0; i < m.index.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => m.index[i + k] * 3); v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } return v / 6; }
