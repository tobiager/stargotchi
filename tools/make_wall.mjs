// Draws media/wall.png, the picture in the README with everybody who joined. No dependencies: Node and the star's own program.
//   node tools/make_wall.mjs [file]
// The robot runs it when somebody's star is merged, so nobody has to remember.
import { readFileSync, readdirSync, writeFileSync } from "node:fs"; import { crc32, deflateSync } from "node:zlib"; import { fileURLToPath } from "node:url";
const at = (p) => fileURLToPath(new URL("../" + p, import.meta.url)), { Engine: P } = await import("../web/js/engine.js"), { OUTLINES } = await import("../web/js/outlines.js"); await P.load(readFileSync(at("web/stargotchi.wasm")));
const stars = readdirSync(at("community/stars")).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(at("community/stars/" + f), "utf8")));
const MOST = 96, COLS = 8, CELL = 216, shown = stars.slice(-MOST), rows = Math.max(2, Math.ceil((shown.length + 1) / COLS)), W = COLS * CELL, H = rows * CELL, img = new Uint8Array(W * H * 4);
const SKIN = { chrome: ["#eef1f7", 1], gold: ["#f6c25c", 1], rose: ["#efb3a0", 1], onyx: ["#5a6076", 1], prism: ["#dfe3ff", 1, 1], steel: ["#b9bec9", 0.7], clear: ["#bfe9ff", 0.35], smoke: ["#7f889c", 0.35], grape: ["#a883f5", 0.35], sun: ["#ffc42e", 0], coral: ["#ff6f59", 0], cream: ["#f4ead2", 0], night: ["#2a3670", 0.1] };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ── a body blown up like a balloon: the same equation the real one uses, on a small grid ──
const forms = {};
function form(shape) {
  if (forms[shape]) return forms[shape]; const o = OUTLINES[shape] || OUTLINES.star, pts = [...o.d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]), [x0, , x1] = o.box, tall = o.box[3] - o.box[1], k = (CELL - 20) / Math.max(x1 - x0, tall), cy = -(o.box[1] + o.box[3]) / 2, N = CELL;
  const edge = (px, py) => { let d = 1e9, c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j], ex = bx - ax, ey = by - ay, wx = px - ax, wy = py - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1)); d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2); if (ay > py !== by > py && px < ex * (py - ay) / ey + ax) c = !c; } return Math.sqrt(d) * (c ? 1 : -1); };
  const D = new Float32Array(N * N), u = new Float32Array(N * N), mm = (i) => (i + 0.5 - N / 2) / k; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) D[y * N + x] = edge(mm(x), mm(y) + cy);
  for (let n = 0; n < 900; n++) for (let y = 1; y < N - 1; y++) for (let x = 1 + ((y + n) & 1); x < N - 1; x += 2) { const i = y * N + x; if (D[i] > 0) u[i] += 1.94 * ((u[i - 1] + u[i + 1] + u[i - N] + u[i + N] + 1) / 4 - u[i]); }
  const h = u.map((v) => Math.sqrt(Math.max(0, v) * 2.1)); return (forms[shape] = { D, h, k, N, mm, cy, lug: -o.lug, r: o.r });
}
/** What a mirror pointing that way would see: a bright studio with a dark floor. */
function room(x, y, z) { const v = 0.5 + y * 0.5, sky = 0.42 + 0.6 * step(0.5, 0.95, v), floor = 0.1 + 0.5 * step(0.5, 0.05, v), base = v > 0.5 ? sky : floor * step(0.52, 0.4, v) + 0.06, box = step(0.12, 0.03, Math.abs(x + 0.45) - 0.12) * step(0.2, 0.45, y), rim = step(0.55, 0.95, Math.abs(x)) * 0.35; return base + box * 0.75 + rim; }
function put(px, py, c, a) { const i = (py * W + px) * 4, b = img[i + 3] / 255, o = a + b * (1 - a); if (o <= 0) return; for (let q = 0; q < 3; q++) img[i + q] = Math.round((clamp(c[q]) * 255 * a + img[i + q] * b * (1 - a)) / o); img[i + 3] = Math.round(o * 255); }

function star(s, col, row, n) {
  const F = form(s.body), { N, D, h, k, mm, cy } = F, [hex, metal, rainbow] = SKIN[s.finish] || SKIN.chrome, C = rgb(hex), pet = new P.Pet(s.code, n * 7 + 3), Z = 2 * Math.round(F.r * k * 0.94) * 2, cv = { width: Z, getContext: () => ({ createImageData: (w, q) => ({ data: new Uint8ClampedArray(w * q * 4) }), putImageData() {} }) };
  for (let i = 0; i < 40; i++) pet.update(40, { motion: [Math.sin(n * 2.4) * 0.5, 0, 1], temp: 21, battery: 0.9 }); pet.draw(cv); pet.free(); const face = cv.img.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = mm(x), Y = mm(y) + cy, d = D[y * N + x], ring = Math.hypot(X, Y - F.lug), hoop = 1.55 - Math.abs(ring - 3.35), put1 = (c, a) => put(col * CELL + x, row * CELL + y, c, a);
    if (hoop > -1) { const g = 0.35 + 0.6 * step(1.6, -1.6, Y - F.lug + X * 0.4); put1(C.map((q) => q * g), clamp(hoop * k + 0.5)); }
    const cover = clamp(d * k + 0.5); if (cover <= 0) continue; const i = y * N + x, gx = (h[i + 1] - h[i - 1]) / 2, gy = (h[i + N] - h[i - N]) / 2, q = 1 / Math.hypot(gx, gy, 1), nx = -gx * q, ny = gy * q, nz = q;
    const rx = 2 * nz * nx, ry = 2 * nz * ny, L = room(rx, ry, 2 * nz * nz - 1), lit = 0.34 + 0.72 * clamp(ny * 0.62 - nx * 0.35 + nz * 0.55), shine = step(0.955, 0.99, -nx * 0.38 + ny * 0.62 + nz * 0.69), hue = rainbow ? [0, 2.1, 4.2].map((p) => 0.82 + 0.26 * Math.sin(rx * 3.4 + ry * 2.6 + p)) : [1, 1, 1];
    put1(C.map((c, j) => metal * c * L * 1.12 * hue[j] + (1 - metal) * (c * lit + shine * 0.7)), cover);
    const fr = Math.hypot(X, Y) - F.r; if (fr < 1.3) put1(C.map((c) => c * (0.5 + 0.5 * step(1.3, 0, Math.abs(fr)) * (Y < 0 ? 0.35 : 1))), clamp((1.3 - fr) * k + 0.5)); if (fr < 0) put1([0.012, 0.014, 0.022], clamp(-fr * k + 0.5));
    const u = X * k * 2 + Z / 2, v = Y * k * 2 + Z / 2; if (Math.hypot(u - Z / 2, v - Z / 2) < Z / 2 - 2) { let c = [0, 0, 0]; for (const a of [0, 1]) for (const b of [0, 1]) { const m = (Math.min(Z - 1, (v | 0) + a) * Z + Math.min(Z - 1, (u | 0) + b)) * 4; for (let j = 0; j < 3; j++) c[j] += face[m + j] / 1020; } if (c[0] + c[1] + c[2] > 0.02) put1(c, 1); }
  }
}
/** A place for the next one. The first says so with a plus. */
function hole(col, row, first) { const F = form("star"), { N, D, k, mm, cy } = F, c = first ? [0.24, 0.85, 0.65] : [0.55, 0.58, 0.66]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = mm(x), Y = mm(y) + cy, d = Math.abs(D[y * N + x] - 1.2), a = Math.atan2(Y, X), dash = first ? 1 : step(-0.25, 0.25, Math.sin(a * 34)); let v = clamp((0.62 - d) * k + 0.5) * dash; if (first && Math.max(Math.abs(X), Math.abs(Y)) < 9) v = Math.max(v, clamp((1.1 - Math.min(Math.abs(X), Math.abs(Y))) * k + 0.5)); if (v > 0) put(col * CELL + x, row * CELL + y, c, v * (first ? 1 : 0.5)); } }

shown.forEach((s, i) => star(s, i % COLS, Math.floor(i / COLS), i)); for (let i = shown.length; i < rows * COLS; i++) hole(i % COLS, Math.floor(i / COLS), i === shown.length);
const raw = Buffer.alloc(H * (W * 4 + 1)); for (let y = 0; y < H; y++) Buffer.from(img.buffer, y * W * 4, W * 4).copy(raw, y * (W * 4 + 1) + 1);
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(d.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([n, b, c]); }, head = Buffer.alloc(13); head.writeUInt32BE(W); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 6;
const out = process.argv[2] || at("media/wall.png"); writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))])); console.log(`${stars.length} stars, ${rows} rows: ${out}`);
