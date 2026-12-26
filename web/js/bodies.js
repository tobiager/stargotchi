// Every body he can have, drawn with a few rounded shapes. Millimetres, screen in the middle, y up.
// A body only has to look right: shell.js makes sure there is room for the parts, whatever you draw here.
// To add one, write a function that says how far a point is from the edge (negative inside) and give it a name.

export function polyDist(p, x, y) {
  let d = 1e9, inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[j], [bx, by] = p[i], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay;
    const L = ex * ex + ey * ey, t = L ? Math.min(1, Math.max(0, (wx * ex + wy * ey) / L)) : 0;
    const q = (wx - ex * t) ** 2 + (wy - ey * t) ** 2; if (q < d) d = q;
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside ? -Math.sqrt(d) : Math.sqrt(d);
}
export const smin = (a, b, k) => { if (!k) return Math.min(a, b); const h = Math.min(1, Math.max(0, 0.5 + 0.5 * (b - a) / k)); return b * (1 - h) + a * h - k * h * (1 - h); };

const disc = (x, y, r) => (X, Y) => Math.hypot(X - x, Y - y) - r;
const oval = (x, y, a, b) => (X, Y) => { const u = X - x, v = Y - y, p = Math.hypot(u / a, v / b), q = Math.hypot(u / a / a, v / b / b); return q ? p * (p - 1) / q : -Math.min(a, b); };
const box = (x, y, w, h, r = 0) => (X, Y) => { const u = Math.abs(X - x) - w + r, v = Math.abs(Y - y) - h + r; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - r; };
const poly = (p, r = 0) => (X, Y) => polyDist(p, X, Y) - r;
/** Two discs and everything between them. */
const cone = (x1, y1, x2, y2, r1, r2 = r1) => { const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, b = (r1 - r2) / l, a = Math.sqrt(1 - b * b);
  return (X, Y) => { const u = X - x1, v = Y - y1, along = u * ux + v * uy, side = Math.abs(u * uy - v * ux), k = along * a - side * b; return k < 0 ? Math.hypot(side, along) - r1 : k > a * l ? Math.hypot(side, along - l) - r2 : side * a + along * b - r1; }; };
const pair = (f) => (X, Y) => f(Math.abs(X), Y);
const turned = (deg, f) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return (X, Y) => f(X * c + Y * s, Y * c - X * s); };
const join = (k, ...f) => (X, Y) => f.reduce((a, g) => smin(a, g(X, Y), k), 1e9);
const above = (y, f, r = 4) => (X, Y) => { const a = f(X, Y) + r, b = y - Y + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };

// cam: where the camera likes to be, in degrees (90 is the top)
export const BODIES = {
  heart: { f: pair(cone(18, 11, 0, -37, 21.5, 3.5)), cam: 47 },
  cat: { f: join(5, oval(0, -2, 38, 32.5), pair(poly([[10, 26], [30, 45], [34, 12]], 2.6))) },
  bear: { f: join(3, oval(0, -2, 36, 33.5), pair(disc(25.5, 25, 11.5))) },
  bunny: { f: join(5, oval(0, -3, 34, 32), pair(cone(11, 26, 16.5, 54, 7.5, 8))) },
  ghost: { f: join(1.2, disc(0, 3, 33.5), box(0, -13, 33.5, 17), pair(disc(25.2, -30, 8.3)), pair(disc(8.4, -30, 8.3))) },
  cloud: { f: join(2, disc(4, 12, 26), disc(-17, 11, 18), disc(-30, -8, 17), disc(30, -6, 18.5), box(0, -13, 40, 13, 12)) },
  frog: { f: join(5, oval(0, -5, 39.5, 28.5), pair(disc(19.5, 22, 13.5))), cam: 48 },
  axolotl: { f: join(2.5, oval(0, -2, 37.5, 31.5), pair(cone(30, 10, 47, 27, 6, 4.4)), pair(cone(32, 2, 55, 7, 6, 4.4)), pair(cone(32, -8, 50, -14, 6, 4.4))) },
  fish: { f: join(5, oval(3, 0, 40, 31), poly([[-28, 0], [-55, 20], [-48, 0], [-55, -20]], 3), poly([[-8, 26], [18, 39], [24, 22]], 2.5)) },
  paw: { f: join(1.2, oval(0, -5, 34, 30.5), pair(oval(12.5, 36, 9.5, 12)), pair(oval(34, 21, 9.5, 12))) },
  skull: { f: join(3, oval(0, 6, 37, 32), pair(disc(13.5, -30, 8)), disc(0, -31, 8), box(0, -20, 21, 12, 6)) },
  robot: { f: join(1, box(0, 0, 33, 32, 9), pair(box(35, 0, 5, 10, 3))) },
  drop: { f: cone(0, -6, 0, 44, 32.5, 3) },
  flame: { f: join(6, disc(0, -7, 32.5), cone(3, 12, 9, 54, 20, 2), cone(-19, 8, -29, 36, 12, 2), cone(23, 0, 33, 26, 11, 2)) },
  mushroom: { f: join(2.5, above(-6, oval(0, -2, 45, 39)), box(0, -19, 22, 20, 9)) },
  planet: { f: join(1.5, disc(0, 0, 32.5), turned(18, oval(0, 0, 57, 10))) },
  gem: { f: poly([[-23, 31], [23, 31], [41, 9], [0, -41], [-41, 9]], 3) },
  mate: { f: join(3, oval(0, -5, 36, 32.5), box(0, 25, 23, 7, 3.5), cone(12, 24, 25, 56, 3.4, 3.4), cone(25, 56, 33, 58, 3.4, 3.4)), cam: 128 },
};

/** A drawing of your own: points between -1 and 1. In a link each point takes three letters. */
const round = (p) => p.flatMap(([x, y], i) => { const [a, b] = p[(i + 1) % p.length], t = Math.min(0.25, 0.05 / (Math.hypot(a - x, b - y) || 1)); return [[x + (a - x) * t, y + (b - y) * t], [a - (a - x) * t, b - (b - y) * t]]; });   // cuts the corners a little
export const ownBody = (p) => ({ f: poly(round(round(p)).map(([x, y]) => [x * 42, y * 42]), 1.2) });
const D = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
export const packPath = (p) => p.map((q) => { const [x, y] = q.map((v) => Math.min(511, Math.max(0, Math.round((v + 1) * 255.5)))); return D[x >> 3] + D[(x & 7) << 3 | y >> 6] + D[y & 63]; }).join("");
export const readPath = (t) => { const v = [...String(t)].map((c) => D.indexOf(c)); if (v.length < 12 || v.length > 480 || v.length % 3 || v.includes(-1)) return null; return Array.from({ length: v.length / 3 }, (_, i) => { const [a, b, c] = v.slice(i * 3, i * 3 + 3); return [(a << 3 | b >> 3) / 255.5 - 1, ((b & 7) << 6 | c) / 255.5 - 1]; }); };

/** Fewer points for the same line. */
export function thin(p, tol) {
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
  const cut = [[0, p.length - 1]]; while (cut.length) { const [a, b] = cut.pop(); let m = 0, at = -1; const [ax, ay] = p[a], ex = p[b][0] - ax, ey = p[b][1] - ay, L = Math.hypot(ex, ey); for (let i = a + 1; i < b; i++) { const wx = p[i][0] - ax, wy = p[i][1] - ay, d = L < 1e-9 ? Math.hypot(wx, wy) : Math.abs(wx * ey - wy * ex) / L; if (d > m) { m = d; at = i; } } if (m > tol) { keep[at] = 1; cut.push([a, at], [at, b]); } }
  return p.filter((_, i) => keep[i]);
}
/** The line where f(x, y) = 0: the biggest closed one, so holes and crumbs disappear. */
export function contour(f, L, step) {
  const n = Math.ceil(2 * L / step) + 1, g = new Float32Array(n * n), at = (i) => -L + i * step, next = new Map(), pt = new Map();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) g[j * n + i] = i && j && i < n - 1 && j < n - 1 ? f(at(i), at(j)) || 1e-6 : 1;
  const cross = (i, j, v) => { const k = (j * n + i) * 2 + v; if (!pt.has(k)) { const a = g[j * n + i], b = v ? g[(j + 1) * n + i] : g[j * n + i + 1], t = a / (a - b); pt.set(k, [at(i) + (v ? 0 : t * step), at(j) + (v ? t * step : 0)]); } return k; };
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = g[j * n + i] < 0, b = g[j * n + i + 1] < 0, c = g[(j + 1) * n + i + 1] < 0, d = g[(j + 1) * n + i] < 0, m = a | b << 1 | c << 2 | d << 3; if (!m || m === 15) continue;
    const B = () => cross(i, j, 0), R = () => cross(i + 1, j, 1), T = () => cross(i, j + 1, 0), Lf = () => cross(i, j, 1), go = (p, q) => next.set(p, q);
    // walk with the inside on the left
    if (m === 1) go(B(), Lf()); else if (m === 2) go(R(), B()); else if (m === 3) go(R(), Lf()); else if (m === 4) go(T(), R()); else if (m === 6) go(T(), B()); else if (m === 7) go(T(), Lf());
    else if (m === 8) go(Lf(), T()); else if (m === 9) go(B(), T()); else if (m === 11) go(R(), T()); else if (m === 12) go(Lf(), R()); else if (m === 13) go(B(), R()); else if (m === 14) go(Lf(), B());
    else if (m === 5) { go(B(), Lf()); go(T(), R()); } else { go(R(), B()); go(Lf(), T()); }
  }
  let best = null, area = 0;
  while (next.size) { const s = next.keys().next().value, loop = []; let k = s; while (next.has(k)) { const q = next.get(k); next.delete(k); loop.push(pt.get(k)); k = q; } let a = 0; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) a += loop[j][0] * loop[i][1] - loop[i][0] * loop[j][1]; if (Math.abs(a) > area) { area = Math.abs(a); best = loop; } }
  return best || [];
}

/** Turns any closed line into a drawing: centred where there is most room for a screen, with few points. Returns { path, size }. */
export function tidy(p) {
  if (!p || p.length < 4) return null;
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(x1 - x0, y1 - y0); if (!(w > 1e-6)) return null;
  const q = thin([...p, p[0]], w * 0.004); let at = [0, 0], room = -1;
  for (let i = 1; i < 28; i++) for (let j = 1; j < 28; j++) { const x = x0 + (x1 - x0) * i / 28, y = y0 + (y1 - y0) * j / 28, mid = 0.02 * Math.hypot(x - (x0 + x1) / 2, y - (y0 + y1) / 2), r = -polyDist(q, x, y) - mid; if (r > room) { room = r; at = [x, y]; } }
  if (room < w * 0.02) return null;
  const k = Math.max(...p.map(([x, y]) => Math.max(Math.abs(x - at[0]), Math.abs(y - at[1])))), out = (e) => thin([...p, p[0]], w * e).slice(0, -1).map(([x, y]) => [(x - at[0]) / k, (y - at[1]) / k]);
  let path = out(0.004); for (let e = 0.006; path.length > 110; e *= 1.3) path = out(e);
  return path.length < 4 ? null : { path, size: Math.min(1.5, Math.max(0.75, 28 / (room / k * 42))) };        // big enough for the screen, never enormous
}
/** The outline of whatever is in a picture. px is RGBA, n x n. */
export function trace(px, n) {
  let see = 0; for (let i = 3; i < px.length; i += 4) see += px[i] < 128;
  const v = new Float32Array(n * n), corner = [0, n - 1, n * (n - 1), n * n - 1].map((i) => [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]), bg = [0, 1, 2].map((c) => corner.map((q) => q[c]).sort((a, b) => a - b)[1]);
  if (see > n * n * 0.03) for (let i = 0; i < n * n; i++) v[i] = px[i * 4 + 3] / 255;                              // it has a transparent background
  else {                                                                                                          // it doesn't: remove what's connected to the edge and looks like it
    const like = (i) => Math.abs(px[i * 4] - bg[0]) + Math.abs(px[i * 4 + 1] - bg[1]) + Math.abs(px[i * 4 + 2] - bg[2]) < 90, out = new Uint8Array(n * n), q = []; for (let i = 0; i < n; i++) q.push(i, n * (n - 1) + i, i * n, i * n + n - 1);
    while (q.length) { const i = q.pop(); if (out[i] || !like(i)) continue; out[i] = 1; const x = i % n; if (x) q.push(i - 1); if (x < n - 1) q.push(i + 1); if (i >= n) q.push(i - n); if (i < n * (n - 1)) q.push(i + n); } for (let i = 0; i < n * n; i++) v[i] = out[i] ? 0 : 1;
  }
  const b = new Float32Array(n * n); for (let y = 2; y < n - 2; y++) for (let x = 2; x < n - 2; x++) { let t = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) t += v[(y + j) * n + x + i]; b[y * n + x] = t / 25; }
  return contour((x, y) => { const i = Math.round(x + n / 2), j = Math.round(n / 2 - y); return i < 0 || j < 0 || i >= n || j >= n ? 0.5 : 0.5 - b[j * n + i]; }, n / 2, 1);
}
