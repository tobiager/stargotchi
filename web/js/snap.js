// The photo studio: portraits of any body in any finish. shelf.worker.js uses it for the bodies that turn on the first page,
// and tools/film.py and tools/reel.js for the pictures in stills/ and media/.
import { T, buildStar, packed, shellMaterial, studioLight, fit } from "./scene.js";
import { SHAPES } from "./shell.js";
let ready; const stills = {}, shelf = {}; let queue = Promise.resolve();
const sheet = (w, h) => (typeof document === "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }));
/** Painted where his eyes go, it leaves a hole in the picture, and whatever is behind the picture shows through. */
const HOLE = new T.MeshBasicMaterial({ opacity: 0, color: "#000", blending: T.NoBlending });
export const open = (keep = true) => (ready ||= (async () => {
  const canvas = sheet(4, 4), r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: keep }); r.toneMapping = T.NoToneMapping; r.setPixelRatio(1);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(20, 1, 10, 4000); await studioLight(r, scene);
  const geo = Object.fromEntries(await Promise.all(SHAPES.map(async (x) => [x, await packed(x)]))), mats = {};
  return { canvas, r, scene, camera, geo, mats, w: 0, h: 0 };
})());
export function body(D, name) {
  if (!shelf[name]) { const eyes = sheet(300, 300), tex = new T.CanvasTexture(eyes); tex.colorSpace = T.SRGBColorSpace; const star = buildStar({ shell: { shape: name }, geo: D.geo[name], eyes: tex }); star.eyes = eyes; star.tex = tex; star.root.visible = false; for (const n of ["brain", "sense", "ribbon", "battery"]) if (star[n]) star[n].visible = false; D.scene.add(star.root); shelf[name] = star; }
  return shelf[name];
}
/** Where his eyes go in the picture just taken: the centre, and how far the edge is to the right and down, as parts of the width and the height. */
function eyesAt(D, star) { const r = star.settings.lit / 2, at = (i, j) => { const p = new T.Vector3(i * r, j * r, 0).applyMatrix4(star.face.matrixWorld).project(D.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; }, [x, y] = at(0, 0), a = at(1, 0), b = at(0, -1); return [x, y, a[0] - x, a[1] - y, b[0] - x, b[1] - y]; }
export function dress(D, star, finish) { const m = (D.mats[finish] ||= shellMaterial(finish)); star.front.children.concat(star.back.children).forEach((o) => (o.material = m)); }
/** Draws one body and copies him to `out`. pet: whose eyes. blank: an empty window. hole: a window to see through; the picture stays in D.canvas, and it answers eyesAt(). */
export function shoot(D, name, finish, out, { yaw = 0, pitch = 0.06, roll = 0, pet = null, ring = true, zoom = 1, blank = false, hole = false } = {}) {
  const star = body(D, name), w = out.width, h = out.height, s = star.settings; dress(D, star, finish); star.ink ||= star.face.material; star.face.material = hole ? HOLE : star.ink;
  if (D.w !== w || D.h !== h) { D.r.setSize(w, h, false); D.w = w; D.h = h; }
  if (pet) { pet.draw(star.eyes); star.tex.needsUpdate = true; } star.face.visible = !blank; if (star.ring) star.ring.visible = ring;
  star.root.visible = true; star.root.rotation.set(pitch, yaw, roll); const bw = s.x1 - s.x0 + 8, bh = s.y1 - s.y0 + (ring ? 26 : 6); fit(D.camera, w, h, bw / zoom, bh / zoom, (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2 + (ring ? 7 : 0));
  D.r.render(D.scene, D.camera); star.root.visible = false;
  if (hole) return eyesAt(D, star);
  const x = out.ctx || (out.ctx = out.getContext("2d")); x.clearRect(0, 0, w, h); x.drawImage(D.canvas, 0, 0);
  if (!blank) return null; star.root.updateMatrixWorld(true); const p = new T.Vector3(0, 0, 0).applyMatrix4(star.face.matrixWorld).project(D.camera), e = new T.Vector3(s.lit / 2, 0, 0).applyMatrix4(star.face.matrixWorld).project(D.camera); return { x: (p.x + 1) / 2, y: (1 - p.y) / 2, r: (e.x - p.x) / 2 };
}
// The road to chrome, one material per stop.
const lines = (m, k) => { m.onBeforeCompile = (h) => { h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nvarying float lz;").replace("#include <begin_vertex>", "#include <begin_vertex>\nlz = position.z;"); h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nvarying float lz;").replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\nnormal = normalize(normal + vec3(0., 0., 1.) * sin(lz * 9.) * ${k});\ndiffuseColor.rgb *= .9 + .1 * sin(lz * 9.);`); }; return m; };
const COATS = () => [lines(new T.MeshPhysicalMaterial({ color: "#aeb4c0", roughness: 0.55 }), "0.55"), new T.MeshPhysicalMaterial({ color: "#c3c7cf", roughness: 0.95 }), new T.MeshPhysicalMaterial({ color: "#7b818d", roughness: 0.8 }), new T.MeshPhysicalMaterial({ color: "#050608", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }), shellMaterial("chrome")];
/** The same star in five coats, side by side. only: one coat, whole, with an empty window; it answers eyesAt() and how much of the width he takes. */
function layers(D, out, cut, { yaw = 0, pitch = 0.05, pet = null, wide = true, only = null } = {}) {
  const star = body(D, "star"), w = out.width, h = out.height, s = star.settings; D.coats ||= COATS(); if (D.w !== w || D.h !== h) { D.r.setSize(w, h, false); D.w = w; D.h = h; }
  if (pet) { pet.draw(star.eyes); star.tex.needsUpdate = true; } star.face.visible = true; if (star.ring) star.ring.visible = false; star.root.visible = true; star.root.rotation.set(pitch, yaw, 0);
  const x = out.ctx || (out.ctx = out.getContext("2d")); x.clearRect(0, 0, w, h); fit(D.camera, w, h, s.x1 - s.x0 + (wide ? 16 : 6), s.y1 - s.y0 + 8, (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2);
  const span = Math.min(w, (s.x1 - s.x0 + 2) * h / (s.y1 - s.y0 + 8)) / w, at = (c) => Math.round((0.5 + (c - 0.5) * span) * w);                // the cuts belong to the star, not to the paper
  if (only != null) {
    star.face.visible = false; star.front.children.concat(star.back.children).forEach((o) => (o.material = D.coats[only])); D.r.setClearAlpha(0); D.r.render(D.scene, D.camera); x.drawImage(D.canvas, 0, 0); star.root.visible = false;
    return { eyes: eyesAt(D, star), span };
  }
  D.r.setScissorTest(true); D.r.setClearAlpha(0); D.coats.forEach((m, i) => { const a = i ? at(cut[i]) : 0, b = i === 4 ? w : at(cut[i + 1]); star.front.children.concat(star.back.children).forEach((o) => (o.material = m)); D.r.setScissor(a, 0, Math.max(1, b - a), h); D.r.render(D.scene, D.camera); }); D.r.setScissorTest(false);
  x.drawImage(D.canvas, 0, 0); star.root.visible = false; return span;
}
export const studio = async () => { const D = await open(); return { D, body: (n) => body(D, n), shoot: (...a) => shoot(D, ...a), layers: (...a) => layers(D, ...a) }; };
/** A portrait with an empty window, kept for next time: { canvas, x, y, r }, where the eyes go. */
export function still(name, finish, size = 340) {
  const k = [name, finish, size].join(); return (stills[k] ||= (queue = queue.then(async () => { const D = await open(), canvas = Object.assign(document.createElement("canvas"), { width: size, height: Math.round(size * 1.05) }), at = shoot(D, name, finish, canvas, { blank: true, ring: false, pitch: 0 }); await new Promise((ok) => setTimeout(ok)); return { canvas, ...at }; })));
}
