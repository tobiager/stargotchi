// A second, small photo studio: portraits of any body in any finish, for the crowds, the shelf and the buttons.
import { T, buildStar, packed, shellMaterial, studioLight, fit } from "./scene.js";
import { SHAPES } from "./shell.js";
let ready; const stills = {}, shelf = {}; let queue = Promise.resolve();
const open = () => (ready ||= (async () => {
  const canvas = document.createElement("canvas"), r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.toneMapping = T.NoToneMapping; r.setPixelRatio(1);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(20, 1, 10, 4000); studioLight(r, scene, "stage");
  const geo = Object.fromEntries(await Promise.all(SHAPES.map(async (x) => [x, await packed(x)]))), mats = {};
  return { canvas, r, scene, camera, geo, mats, w: 0, h: 0 };
})());
function body(D, name) {
  if (!shelf[name]) { const eyes = document.createElement("canvas"); eyes.width = eyes.height = 300; const tex = new T.CanvasTexture(eyes); tex.colorSpace = T.SRGBColorSpace; const star = buildStar({ shell: { shape: name }, geo: D.geo[name], eyes: tex }); star.eyes = eyes; star.tex = tex; star.root.visible = false; for (const n of ["brain", "sense", "ribbon", "battery"]) if (star[n]) star[n].visible = false; D.scene.add(star.root); shelf[name] = star; }
  return shelf[name];
}
function dress(D, star, finish) { const m = (D.mats[finish] ||= shellMaterial(finish)); star.front.children.concat(star.back.children).forEach((o) => (o.material = m)); }
/** Draws one body into a 2D canvas. pet: whose eyes; without one the window stays empty. */
function shoot(D, name, finish, out, { yaw = 0, pitch = 0.06, roll = 0, pet = null, ring = true, zoom = 1, blank = false } = {}) {
  const star = body(D, name), w = out.width, h = out.height, s = star.settings; dress(D, star, finish);
  if (D.w !== w || D.h !== h) { D.r.setSize(w, h, false); D.w = w; D.h = h; }
  if (pet) { pet.draw(star.eyes); star.tex.needsUpdate = true; } star.face.visible = !blank; if (star.ring) star.ring.visible = ring;
  star.root.visible = true; star.root.rotation.set(pitch, yaw, roll); const bw = s.x1 - s.x0 + 8, bh = s.y1 - s.y0 + (ring ? 26 : 6); fit(D.camera, w, h, bw / zoom, bh / zoom, (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2 + (ring ? 7 : 0));
  D.r.render(D.scene, D.camera); star.root.visible = false; const x = out.ctx || (out.ctx = out.getContext("2d")); x.clearRect(0, 0, w, h); x.drawImage(D.canvas, 0, 0);
  if (!blank) return null; star.root.updateMatrixWorld(true); const p = new T.Vector3(0, 0, 0).applyMatrix4(star.face.matrixWorld).project(D.camera), e = new T.Vector3(s.lit / 2, 0, 0).applyMatrix4(star.face.matrixWorld).project(D.camera); return { x: (p.x + 1) / 2, y: (1 - p.y) / 2, r: (e.x - p.x) / 2 };
}
// The road to chrome, one material per stop.
const lines = (m, k) => { m.onBeforeCompile = (h) => { h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nvarying float lz;").replace("#include <begin_vertex>", "#include <begin_vertex>\nlz = position.z;"); h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nvarying float lz;").replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\nnormal = normalize(normal + vec3(0., 0., 1.) * sin(lz * 9.) * ${k});\ndiffuseColor.rgb *= .9 + .1 * sin(lz * 9.);`); }; return m; };
const COATS = () => [lines(new T.MeshPhysicalMaterial({ color: "#aeb4c0", roughness: 0.55 }), "0.55"), new T.MeshPhysicalMaterial({ color: "#c3c7cf", roughness: 0.95 }), new T.MeshPhysicalMaterial({ color: "#7b818d", roughness: 0.8 }), new T.MeshPhysicalMaterial({ color: "#050608", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }), shellMaterial("chrome")];
function layers(D, out, cut, { yaw = 0, pitch = 0.05, pet = null, wide = true } = {}) {
  const star = body(D, "star"), w = out.width, h = out.height, s = star.settings; D.coats ||= COATS(); if (D.w !== w || D.h !== h) { D.r.setSize(w, h, false); D.w = w; D.h = h; }
  if (pet) { pet.draw(star.eyes); star.tex.needsUpdate = true; } star.face.visible = true; if (star.ring) star.ring.visible = false; star.root.visible = true; star.root.rotation.set(pitch, yaw, 0);
  const x = out.ctx || (out.ctx = out.getContext("2d")); x.clearRect(0, 0, w, h); fit(D.camera, w, h, s.x1 - s.x0 + (wide ? 16 : 6), s.y1 - s.y0 + 8, (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2);
  const span = Math.min(w, (s.x1 - s.x0 + 2) * h / (s.y1 - s.y0 + 8)) / w, at = (c) => Math.round((0.5 + (c - 0.5) * span) * w);                // the cuts belong to the star, not to the paper
  D.r.setScissorTest(true); D.r.setClearAlpha(0); D.coats.forEach((m, i) => { const a = i ? at(cut[i]) : 0, b = i === 4 ? w : at(cut[i + 1]); star.front.children.concat(star.back.children).forEach((o) => (o.material = m)); D.r.setScissor(a, 0, Math.max(1, b - a), h); D.r.render(D.scene, D.camera); }); D.r.setScissorTest(false);
  x.drawImage(D.canvas, 0, 0); star.root.visible = false; return span;
}
export async function live(name, finish, out, o) { const D = await open(); shoot(D, name, finish, out, o); }
export const studio = async () => { const D = await open(); return { D, body: (n) => body(D, n), shoot: (...a) => shoot(D, ...a), layers: (...a) => layers(D, ...a) }; };
/** A portrait with an empty window, kept for next time: { canvas, x, y, r }, where the eyes go. */
export function still(name, finish, size = 340) {
  const k = [name, finish, size].join(); return (stills[k] ||= (queue = queue.then(async () => { const D = await open(), canvas = Object.assign(document.createElement("canvas"), { width: size, height: Math.round(size * 1.05) }), at = shoot(D, name, finish, canvas, { blank: true, ring: false, pitch: 0 }); await new Promise((ok) => setTimeout(ok)); return { canvas, ...at }; })));
}
