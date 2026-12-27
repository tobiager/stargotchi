// The star in 3D: every piece, two ways of drawing it (as if it were real, and in ink), and how it comes apart.
import * as T from "../vendor/three.js";
import { settings, makeField, mesh, edges, SHAPES } from "./shell.js";

const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;      // there is none inside a worker
export const calm = () => reduced;
export const ease = (t) => (t = Math.min(1, Math.max(0, t)), t * t * (3 - 2 * t));
export const snap = (t) => { t = Math.min(1, Math.max(0, t)) - 1; return 1 + 2.15 * t ** 3 + 1.15 * t ** 2; };
export const lerp = (a, b, t) => a + (b - a) * t;

/** A geometry from the formula of the shell. `step` is the detail in millimetres. */
export function shellGeometry(opts, part, step = 0.7, field) {
  return solid(mesh(opts.R ? opts : settings(opts), part, step, field));
}
export function solid(m) { const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(m.position, 3)); g.setAttribute("normal", new T.BufferAttribute(m.normal, 3)); g.setIndex(new T.BufferAttribute(m.index, 1)); return g; }

/** Bodies computed beforehand by tools/make_web_star.mjs, one after the other in a file. */
export async function unpack(url, names) {
  const b = await (await fetch(new URL("../" + url, import.meta.url))).arrayBuffer(), all = {}; let o = 0;
  for (const name of names) for (const part of ["front", "back", "edge"]) {
    const [nv, ni] = new Uint32Array(b, o, 2); o += 8;
    const p = new Int16Array(b, o, nv * 3); o += nv * 6; const i = new Uint16Array(b, o, ni); o += ni * 2; const n = new Int16Array(b, o, nv * 3); o += nv * 6; o = (o + 3) & ~3;
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(Float32Array.from(p, (v) => v / 400), 3)); g.setAttribute("normal", new T.BufferAttribute(new Int16Array(n), 3, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(i), 1));
    (all[name] ||= {})[part] = g;
  }
  return all;
}
const packs = {};
/** The ready-made body for one of SHAPES. */
export const packed = async (name) => (name === "amoled" ? (await (packs.amoled ||= unpack("amoled.bin", ["amoled"]))).amoled : name === "star" ? (await (packs.star ||= unpack("star.bin", ["star"]))).star : (await (packs.rest ||= unpack("bodies.bin", SHAPES.filter((x) => x !== "star"))))[name]);
export const packedStar = () => packed("star");

// The first six are metal: paint, or the real thing. The rest are plastics as they come off the printer.
export const FINISHES = {
  chrome: { color: "#eef1f7", metalness: 1, roughness: 0.055 },
  gold: { color: "#f6c25c", metalness: 1, roughness: 0.09 },
  rose: { color: "#efb3a0", metalness: 1, roughness: 0.1 },
  onyx: { color: "#474c5e", metalness: 1, roughness: 0.07 },
  prism: { color: "#dfe3ff", metalness: 1, roughness: 0.08, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520 },
  steel: { color: "#b9bec9", metalness: 1, roughness: 0.34 },
  clear: { color: "#eaf6ff", transmission: 1, roughness: 0.1, thickness: 2, ior: 1.3, attenuationColor: "#8fe0ff", attenuationDistance: 40 },
  smoke: { color: "#a7b0c4", transmission: 1, roughness: 0.14, thickness: 3, ior: 1.3, attenuationColor: "#39415a", attenuationDistance: 9 },
  grape: { color: "#dccbff", transmission: 1, roughness: 0.12, thickness: 3, ior: 1.3, attenuationColor: "#7a3cff", attenuationDistance: 9 },
  sun: { color: "#ffc42e", roughness: 0.38 },
  coral: { color: "#ff6f59", roughness: 0.38 },
  cream: { color: "#f4ead2", roughness: 0.42 },
  night: { color: "#1b2350", roughness: 0.34 },
};
export const METALS = Object.keys(FINISHES).filter((f) => FINISHES[f].metalness);
export function shellMaterial(name) {
  const f = FINISHES[name] || FINISHES.chrome;
  if (f.metalness && !f.iridescence) return new T.MeshStandardMaterial(f);                          // plain metal needs no more than this, and the same recipe serves for every piece inside
  const m = new T.MeshPhysicalMaterial({ ...f, clearcoat: f.metalness ? 0 : 0.6, clearcoatRoughness: 0.12, side: T.FrontSide });
  if (f.transmission) {                                   // real plastic glows at the edges and is a little milky: say so
    const milk = new T.Color(f.attenuationColor).lerp(new T.Color("#fff"), 0.4);
    m.onBeforeCompile = (h) => {
      h.uniforms.milk = { value: milk };
      h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 milk;")
        .replace("#include <opaque_fragment>", "{ float r = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); outgoingLight = mix(outgoingLight, milk, .13 + .62 * pow(r, 2.6)); }\n#include <opaque_fragment>");
    };
  }
  return m;
}
function parts() {
  const std = (color, metalness, roughness, o) => new T.MeshStandardMaterial({ color, metalness, roughness, ...o });
  return {
    pcb: std("#0b1226", 0, 0.3, { envMapIntensity: 1.3 }), black: std("#101116", 0, 0.42), glass: std("#030407", 0, 0.05, { envMapIntensity: 0.44 }), gold: std("#e9ab45", 1, 0.3),
    steel: std("#c9cfda", 1, 0.26), white: std("#eeece4", 0, 0.5), flex: std("#b4601c", 0, 0.4), batt: std("#aab2c2", 0.75, 0.42), tape: std("#d07a10", 0, 0.28, { envMapIntensity: 1.3 }),
    red: std("#d8261c", 0, 0.45), lens: std("#1a1c52", 0.1, 0.04, { envMapIntensity: 1.7 }), blue: std("#2c5be8", 0, 0.4),
  };
}

/** Everything in its real place inside the star. Returns named groups, each with .home. */
const BY = -9.85;                                                          // the middle of the camera star's brain: it sits towards the plug, not in the centre
export function buildStar({ shell = {}, finish = "chrome", eyes, step = 0.7, geo } = {}) {
  const s = settings(shell), f = geo ? null : makeField(s), M = parts(), root = new T.Group(), P = {};
  const m = (geo, mat, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); return o; };
  const box = (w, h, d, r = 0.3, seg = 2) => new T.RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2));
  const disc = (r, h, seg = 64) => new T.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2);
  const plate = (w, h, d, r) => { const q = new T.Shape(), a = w / 2, b = h / 2; q.moveTo(-a + r, -b); q.lineTo(a - r, -b); q.quadraticCurveTo(a, -b, a, -b + r); q.lineTo(a, b - r); q.quadraticCurveTo(a, b, a - r, b); q.lineTo(-a + r, b); q.quadraticCurveTo(-a, b, -a, b - r); q.lineTo(-a, -b + r); q.quadraticCurveTo(-a, -b, -a + r, -b); return new T.ExtrudeGeometry(q, { depth: d, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -d / 2); };
  const tube = (pts, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 40, r, 8);
  const group = (name, x, y, z, ...kids) => { const g = new T.Group(); g.name = name; g.position.set(x, y, z); g.home = g.position.clone(); g.add(...kids); root.add(g); P[name] = g; return g; };

  const skin = shellMaterial(finish);
  const edge = m(geo?.edge || solid(edges(s, f)), skin); edge.renderOrder = 1;
  group("front", 0, 0, 0, m(geo ? geo.front : shellGeometry(s, "front", step, f), skin), edge); edge.userData.inkAs = P.front.children[0];
  group("back", 0, 0, 0, m(geo ? geo.back : shellGeometry(s, "back", step, f), skin));

  const k = s.R / 19.9, face = m(new T.CircleGeometry(s.lit / 2, 96), new T.MeshBasicMaterial({ map: eyes || null, color: eyes ? "#fff" : "#000", toneMapped: false }), 0, 0, 0.02);
  face.name = "face";
  const shine = m(new T.CircleGeometry(s.window / 2 + 1.6, 72), new T.MeshStandardMaterial({ color: "#000", roughness: 0.08, envMapIntensity: 0.12, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: 204, blendDst: 201, blendSrcAlpha: 200, blendDstAlpha: 201 }), 0, 0, 0.06);      // light on the glass: it adds to what is there, and never covers it shine.userData.noInk = true;
  const am = s.board === "amoled", scr = am ? group("screen", 0, 0, s.zg, face, shine, m(disc(19.5 * k, 1.4), M.glass, 0, 0, -0.72), m(disc(19.5 * k, 1.1), M.pcb, 0, 0, -2))
    : group("screen", 0, 0, s.zg, face, shine, m(disc(21.5, 1.4, 96), M.glass, 0, 0, -0.72), m(disc(20, 2), M.black, 0, 0, -2.4), m(disc(21.2, 1.2, 96), M.pcb, 0, 0, -4));     // sizes from the glass's data sheet; the rest, measured on Seeed's photos of the back
  if (!am) {
    for (const a of [-1, 1]) scr.add(m(box(2.5, 17.8, 5, 0.1), M.black, a * 7.62, BY, -7.1));                                              // the brain plugs in here
    scr.add(m(box(7.5, 4.4, 3.6, 0.3), M.white, 0, -17.3, -6.4), m(box(4.8, 2.4, 1.8, 0.2), M.gold, 0, -15.6, -6.4), m(box(11.9, 5.5, 1.9, 0.2), M.steel, -0.4, 8, -5.55), m(disc(4.8, 2.8, 40), M.steel, 11.5, 7.3, -6), m(box(6, 4.4, 2, 0.2), M.black, 0, 2.9, -5.6), m(box(8.6, 12, 0.5, 0.2), M.flex, -15.4, 0.4, -4.85));
    const sw = new T.Group(); sw.position.set(-8.6, 16.7, -5.5); sw.rotation.z = 0.47; sw.add(m(box(8.4, 3, 1.8, 0.2), M.steel), m(box(2, 1.6, 1, 0.1), M.white, 0, 1.9, 0)); scr.add(sw);
    for (const [x, y] of s.mounts || []) scr.add(m(new T.TorusGeometry(1.35, 0.42, 10, 32), M.gold, x, y, -5.2));                          // the brass nuts where the posts of the back push
  }
  if (s.board === "amoled") group("brain", 0, 0, s.zg - 6.2,                                        // one round board does it all
    m(disc(23.4, 1.2), M.pcb), m(box(9, 7.4, 3.2, 0.9, 3), M.steel, 0, -19.6, -2.1), m(box(17, 13, 2, 0.4), M.steel, -6, 6, -1.6), m(box(8, 8, 1.1, 0.2), M.black, 11, 9, -1.1), m(box(5, 5, 1, 0.2), M.black, 12.5, -3, -1.1), m(box(4.6, 3.4, 1.4, 0.2), M.gold, -15, -7, -1.2),
    m(box(6.4, 4, 3, 0.2), M.white, 13, -11.5, -2), m(box(15, 5, 2.6, 0.2), M.black, -4, -9, -1.9), ...[-1, 1].map((a) => m(box(3.4, 1.8, 1.6, 0.3), M.steel, a * 8.4, -20.4, -1.2)));
  else group("brain", 0, BY, s.zg - 12.7, m(plate(17.8, 21, 1.25, 1.8), M.pcb), ...[-1, 1].map((a) => m(box(2.4, 17.8, 2.5, 0.1), M.black, a * 7.62, 0, 1.85)), m(box(9, 7.35, 3.2, 1.4, 4), M.steel, 0, -8.2, -2.25), m(box(12.4, 9.6, 1.8, 0.4), M.steel, 0, 1.4, -1.5), m(box(9, 2, 2.9, 0.2), M.black, 1.8, 8.4, -2),
    ...[-1, 1].flatMap((a) => [...Array(7).keys()].map((i) => m(disc(0.75, 1.6, 12), M.gold, a * 7.62, -7.62 + i * 2.54, -0.2))), ...[-1, 1].map((a) => m(box(2.6, 1.6, 0.7, 0.2), M.white, a * 5.84, -8.9, -0.9)));
  group("sense", 0, BY + 3.8, s.zg - 16.8, m(plate(17.8, 13.4, 1.15, 1.4), M.pcb), m(box(14.4, 3, 2, 0.2), M.white, 0, 4.6, -1.6), m(box(2.8, 3.6, 1.1, 0.2), M.gold, 5.6, -3.4, -1.1), m(box(12, 5.6, 1.5, 0.2), M.steel, -1.6, -2.4, -1.3), m(box(14, 0.9, 1.4, 0.1), M.black, 0, 6.5, -1.2));
  group("camera", s.lens[0], s.lens[1], s.h - 7.6, m(box(8.4, 8.4, 3.4, 0.4), M.black), m(disc(3.15, 3.2, 40), M.black, 0, 0, 3), m(new T.TorusGeometry(2.2, 0.35, 12, 40), M.steel, 0, 0, 4.6), m(disc(1.8, 0.5, 32), M.lens, 0, 0, 4.5));
  const ribbon = (pts, w = 7.6) => { const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n = 40, pos = [], idx = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), t = c.getTangent(i / n), nz = [0, -t.z, t.y]; for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) pos.push(p.x + a * w / 2, p.y + nz[1] * 0.12 * b, p.z + nz[2] * 0.12 * b); if (i < n) for (let q = 0; q < 4; q++) { const u = i * 4 + q, v = i * 4 + (q + 1) % 4; idx.push(u, v, v + 4, u, v + 4, u + 4); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); const h = g.toNonIndexed(); h.computeVertexNormals(); return h; };
  group("ribbon", 0, 0, 0, m(ribbon([[s.lens[0], s.lens[1] - 4, s.h - 8.6], [s.lens[0] * 0.95, s.lens[1] - 8.4, s.h - 10.4], [s.lens[0] * 0.6, 16.4, s.zg - 13.6], [s.lens[0] * 0.2, 9, s.zg - 17.6], [0, 0.4, s.zg - 18.3]]), M.flex));
  if (am) group("battery", 0, 0, -s.h + s.wall + 3.1, m(box(39, 29, 5.6, 1.4, 4), M.batt, 0, -0.6), m(box(39.2, 3.6, 5.7, 1.2, 4), M.tape, 0, 12.6),
    m(tube([[4, 12, 0], [7, 14.6, 1.5], [12, 14, 3.6], [15.6, 9, 4.4], [14, 4, 4.6]], 0.55), M.red), m(tube([[1.6, 12, 0], [4, 15.8, 1], [12.6, 16, 3], [17.4, 9.5, 4], [15.8, 4, 4.6]], 0.55), M.black), m(box(5, 5, 2.6, 0.3), M.white, 14.9, 2, 4.6));
  else { const [cx, cy, w, l, d] = s.cell, z = -s.h + s.wall + d / 2 + 0.15, up = s.zg - 8.2 - z, q = 18.4 - cy;                          // the wires leave at the top, go round the brain and plug in under it
    group("battery", cx, cy, z, m(box(w - 0.2, l - 0.2, d - 0.2, 1.4, 4), M.batt), m(box(w, 3.6, d - 0.1, 1.2, 4), M.tape, 0, l / 2 - 1.8), ...[-1, 1].map((a) => m(tube([[a * 1.2 + 1, l / 2 - 0.6, 0.6], [a * 1 + 0.6, q + 1, 3], [a * 0.9, q + 1.2, up * 0.6], [a * 0.8, q - 3, up - 0.4], [a * 0.8, 4, up], [a * 0.8, -13.4 - cy, up]], 0.55), a < 0 ? M.red : M.black))); }
  P.screws = [];
  for (const [x, y] of s.screws) { const g = new T.Group(); g.add(m(disc(0.95, 8, 16), M.steel, 0, 0, 0.6), m(disc(1.9, 1.4, 24), M.steel, 0, 0, -3.9), m(new T.CylinderGeometry(1, 1, 0.3, 6).rotateX(Math.PI / 2), M.black, 0, 0, -4.6)); g.position.set(x, y, 0.2); g.home = g.position.clone(); root.add(g); P.screws.push(g); }
  if (s.loop) { const g = group("ring", 0, s.lug + 8.9, 1.2, m(new T.TorusGeometry(8.6, 0.85, 16, 64).rotateY(Math.PI / 2), M.steel)); g.rotation.y = 0.14; }
  if (s.board !== "camera" || !s.camera) for (const n of ["camera", "ribbon", "sense"]) { root.remove(P[n]); delete P[n]; }
  return Object.assign(P, { root, face, skin, settings: s });
}
/** u: 0 together, 1 apart. */
const APART = { front: [92, 0], ring: [92, 0], screen: [40, 0.1], brain: [14, 0.24], camera: [-9, 0.16], ribbon: [-9, 0.16], sense: [-9, 0.2], battery: [-44, 0.1], back: [-78, 0], screws: [-106, 0] };
export function explode(star, u, k = 1) {
  for (const [n, [d, late]] of Object.entries(APART)) for (const g of [].concat(star[n] || [])) g.position.z = g.home.z + d * k * (u > late ? snap((u - late) / (1 - 0.24)) : 0);
}

/** While he is closed, what's inside a metal body can't be seen: no need to draw it. */
export function hollow(star, yes) { for (const n of ["brain", "sense", "ribbon", "battery"]) if (star[n]) star[n].visible = !yes || star.skin.transmission > 0; }

const dot = new T.Vector3();
/** The part of a window of W x H that he takes up, [x, y, width, height] from the bottom left, so nothing is worked out where he isn't. */
export function bounds(star, camera, W, H, pad = 4) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const g of star.root.children) {
    if (!g.visible) continue;
    const q = (g.userData.box ||= g.children.reduce((all, o) => { if (!o.isMesh) return all; o.geometry.boundingBox || o.geometry.computeBoundingBox(); o.updateMatrix(); return all.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrix)); }, new T.Box3()));
    for (let i = 0; i < 8; i++) { dot.set(i & 1 ? q.max.x : q.min.x, i & 2 ? q.max.y : q.min.y, i & 4 ? q.max.z : q.min.z).applyMatrix4(g.matrixWorld).project(camera); const x = (dot.x + 1) / 2 * W, y = (dot.y + 1) / 2 * H; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
  }
  if (!(c > a)) return [0, 0, W, H]; a = Math.max(0, Math.floor(a - pad)); b = Math.max(0, Math.floor(b - pad)); return [a, b, Math.max(0, Math.min(W, Math.ceil(c + pad)) - a), Math.max(0, Math.min(H, Math.ceil(d + pad)) - b)];
}

/** The photo studio: a dark room with soft boxes. */
// colours from the floor up, with the horizon in the middle: that line is what makes chrome look wet
const SKY = [".055,.062,.085", ".008,.009,.014", "1.05,1.10,1.22", ".09,.11,.17"], LAMPS = [[-55, 62, 60, 62, 30, 7], [84, 22, 46, 13, 74, 4.2, "#cfe0ff"], [-88, 0, 26, 7, 90, 2.4], [10, 75, -40, 70, 24, 4], [0, -70, 60, 70, 8, 1.2, "#9db8ff"], [34, 34, 92, 7, 24, 2]];
export function room(renderer) {
  const s = new T.Scene(), g = new T.PMREMGenerator(renderer);
  s.add(new T.Mesh(new T.RoundedBoxGeometry(200, 200, 200, 1, 1), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false,
    vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 p; void main(){ float y = normalize(p).y + .04; vec3 lo = mix(vec3(${SKY[1]}), vec3(${SKY[0]}), smoothstep(0., .8, -y)), hi = mix(vec3(${SKY[2]}), vec3(${SKY[3]}), smoothstep(.0, .75, y)); gl_FragColor = vec4(mix(lo, hi, smoothstep(-.03, .05, y)), 1.); }` })));
  for (const [x, y, z, w, h, p, c = "#ffffff"] of LAMPS) { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(p), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); }
  const t = g.fromScene(s, 0.012, 1, 300); g.dispose(); return t;
}
/** The light of that room, worked out beforehand by `tools/film.py light`: a second less of waiting on a slow computer. If it can't be read, the room is built here. */
let packedLight;
const light = () => (packedLight ||= (async () => {
  const r = await fetch(new URL("../light.bin", import.meta.url)); if (!r.ok) throw new Error("no light.bin");
  const p = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), N = p.length / 4, out = new Uint32Array(N); if (N !== 524256) throw new Error("light.bin is not what it should be");
  for (let k = 0, i = 0; k < 4; k++) for (let n = 256, o = 0; n >= 4; n /= 2) for (let f = 0; f < 6; f++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, i++, o++) {
    p[i] += (x ? p[i - 1] : 0) + (y ? p[i - n] : 0) - (x && y ? p[i - n - 1] : 0); out[o] |= k < 3 ? p[i] << (9 * k + 1) : p[i] << 27;                    // every dot is told by how it differs from its neighbours
  }
  return out;
})());
export async function studioLight(renderer, scene) {
  try {                                                                       // six faces, from 256 dots a side and sharp to 4 and blurred
    const d = await light(), step = (n, at) => { const c = new T.CubeTexture(Array.from({ length: 6 }, (_, i) => new T.DataTexture(d.subarray(at + i * n * n, at + (i + 1) * n * n), n, n, T.RGBFormat, T.UnsignedInt5999Type))); return c; }, all = [];
    for (let n = 256, at = 0; n >= 4; at += 6 * n * n, n /= 2) all.push(step(n, at)); const [t, ...rest] = all;
    t.format = T.RGBFormat; t.type = T.UnsignedInt5999Type; t.mipmaps = rest; t.generateMipmaps = false; t.minFilter = T.LinearMipmapLinearFilter; t.isPMREMTexture = true; t.needsUpdate = true; scene.environment = t;
  }
  catch (e) { scene.environment = room(renderer).texture; }
  const key = new T.DirectionalLight("#fff", 1.3); key.position.set(-120, 160, 160); scene.add(key); return key;
}

/** Draws a scene the way a manual would: flat paper, ink outlines, and one colour for the piece that matters. */
export class Ink {
  constructor(renderer) {
    this.r = renderer; this.ids = new WeakMap(); this.n = 1; this.rt = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      depthTest: false, depthWrite: false, transparent: true,
      uniforms: { t: { value: this.rt.texture }, px: { value: new T.Vector2() }, w: { value: 1 }, ink: { value: new T.Color() }, base: { value: new T.Color() }, dim: { value: new T.Color() }, hot: { value: new T.Color() }, fill: { value: 1 }, alpha: { value: 1 }, cut: { value: new T.Vector3(-9, 9, 0) } },
      vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }",
      fragmentShader: `varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float w, fill, alpha; uniform vec3 ink, base, dim, hot, cut;
        float line(vec2 p) {
          vec4 c = texture2D(t, p); float e = 0.;
          for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; vec4 n = texture2D(t, p + vec2(cos(a), sin(a)) * px * w);
            e = max(e, step(.002, abs(n.a - c.a))); if (c.a > .001 && n.a > .001) e = max(e, .85 * smoothstep(.20, .34, distance(n.rgb, c.rgb))); }
          return e; }
        void main() {
          float s = u.x - (u.y * 2. - 1.) * cut.z; if (s < cut.x || s > cut.y) discard;                     // only between two slanted lines
          vec4 o = texture2D(t, u); float busy = 0.;                                                        // most of the drawing is flat: a quick look around says so, and saves the rest
          for (int i = 0; i < 8; i++) { float a = float(i) * .7854 + .39; vec4 n = texture2D(t, u + vec2(cos(a), sin(a)) * px * (w + .75)); busy = max(busy, max(step(.002, abs(n.a - o.a)), step(.09, distance(n.rgb, o.rgb)))); }
          if (busy < .5 && o.a < .001) discard;
          float e = busy < .5 ? 0. : (line(u + px * vec2(-.5, -.5)) + line(u + px * vec2(.5, -.5)) + line(u + px * vec2(-.5, .5)) + line(u + px * vec2(.5, .5))) * .25;
          vec4 c = o; float on = step(.001, c.a);
          vec3 n = normalize(c.rgb * 2. - 1.); float shade = smoothstep(.05, .35, dot(n, normalize(vec3(-.45, .55, .7))));
          vec3 b = mix(dim, base, shade); if (c.a > .5) b = mix(hot * .86, hot, shade);
          float a = max(e, on * fill); vec3 col = mix(b, ink, e);
          gl_FragColor = vec4(col, a * alpha);
          #include <colorspace_fragment>
        }` }));
    this.quad.frustumCulled = false; this.stage = new T.Scene(); this.stage.add(this.quad); this.cam = new T.PerspectiveCamera(); this.size = new T.Vector2();
  }
  material(mesh) {
    let m = this.ids.get(mesh);
    if (!m) { m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { id: { value: 0 }, cut: { value: 1e6 }, m: { value: new T.Matrix4() } }, vertexShader: "varying vec3 n; varying float up; uniform mat4 m; void main(){ n = normalMatrix * normal; up = (m * vec4(position, 1.)).z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec3 n; varying float up; uniform float id, cut; void main(){ if (up > cut) discard; vec3 k = normalize(n) * (gl_FrontFacing ? 1. : -1.); gl_FragColor = vec4(k * .5 + .5, id); }", blending: T.NoBlending }); m.my = (this.n++ % 118) + 1; this.ids.set(mesh, m); }
    return m;
  }
  /** Gets its two shaders ready before anybody needs them. */
  warm(camera) {
    const r = this.r, s = new T.Scene(), m = new T.Mesh(this.quad.geometry); m.material = this.material(m); s.add(m); r.setRenderTarget(this.rt); const a = r.compileAsync(s, camera); r.setRenderTarget(null); return Promise.all([a, r.compileAsync(this.stage, this.cam)]);
  }
  /** hide: groups to look through. hot: groups painted in the highlight colour. area: from bounds(), the only part to work on. */
  draw(scene, camera, { area = null, ink = "#fff", base = "#2c5df0", dim = "#1c48cf", hot = "#3df2b0", hotOnes = [], hide = [], fill = 1, alpha = 1, width = 1.3, cut = null, W: cw = 1 } = {}) {
    const r = this.r, q = this.quad.material.uniforms, bg = scene.background, env = scene.environment;
    r.getDrawingBufferSize(this.size); const W = this.size.x, H = this.size.y; if (this.rt.width !== W || this.rt.height !== H) this.rt.setSize(W, H);
    const hotSet = new Set(); hotOnes.forEach((g) => g && g.traverse((o) => hotSet.add(o)));
    const seen = hide.filter((g) => g && g.visible); seen.forEach((g) => (g.visible = false));
    const swap = [], shy = []; scene.traverseVisible((o) => { if (o.isMesh) { if (o.userData.noInk) { o.visible = false; shy.push(o); return; } const m = this.material(o); if (o.userData.inkAs) m.my = this.material(o.userData.inkAs).my; m.uniforms.cut.value = o.userData.whole ? 1e6 : this.cut ?? 1e6; if (this.cut != null) { o.parent.updateMatrix(); o.updateMatrix(); m.uniforms.m.value.multiplyMatrices(o.parent.matrix, o.matrix); } m.uniforms.id.value = (m.my + (hotSet.has(o) ? 128 : 0)) / 255; swap.push([o, o.material]); o.material = m; } });
    scene.background = null; const ca = r.getClearAlpha(), sc = r.getScissorTest(), ac = r.autoClear;
    const k = r.getPixelRatio(), S = this.rt.scissor; if (area) { const x = Math.max(0, Math.floor(area[0] * k) - 4), y = Math.max(0, Math.floor(area[1] * k) - 4); S.set(x, y, Math.min(W - x, Math.ceil(area[2] * k) + 9), Math.min(H - y, Math.ceil(area[3] * k) + 9)); } else S.set(0, 0, W, H); this.rt.scissorTest = true;
    r.setScissorTest(false); r.setRenderTarget(this.rt); r.setClearAlpha(0); r.autoClear = true; r.clear(); r.render(scene, camera); r.setRenderTarget(null); r.setClearAlpha(ca); r.setScissorTest(sc);
    swap.forEach(([o, m]) => (o.material = m)); shy.forEach((o) => (o.visible = true)); seen.forEach((g) => (g.visible = true)); scene.background = bg; scene.environment = env;
    const lin = (u, c) => u.value.set(c);
    lin(q.ink, ink); lin(q.base, base); lin(q.dim, dim); lin(q.hot, hot); q.fill.value = fill; cut ? q.cut.value.set(cut[0] / cw, cut[1] / cw, cut[2] / cw) : q.cut.value.set(-9, 9, 0); q.alpha.value = alpha; q.w.value = width * r.getPixelRatio() * 0.75; q.px.value.set(1 / W, 1 / H);
    r.autoClear = false; r.render(this.stage, this.cam); r.autoClear = ac;
  }
}

/** Puts the camera where a box of w x h millimetres fits, in a window of any shape. */
export function fit(camera, W, H, w, h, cx = 0, cy = 0) {
  camera.aspect = W > 0 && H > 0 ? W / H : 1; camera.updateProjectionMatrix();
  const t = Math.tan((camera.fov * Math.PI) / 360), d = Math.max(h / 2 / t, w / 2 / t / camera.aspect);
  camera.position.set(cx, cy, d); camera.lookAt(cx, cy, 0); return d;
}
export { T };
