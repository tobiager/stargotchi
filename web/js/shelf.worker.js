// The photographer of the shelf: draws the six bodies in 3D away from the page, so scrolling never waits for a drawing.
// In: { i, name, finish, yaw, pitch, w, h }. Out: the same i and finish, the picture, and where the eyes go behind it.
import { open, body, dress, shoot } from "./snap.js";
import { SHAPES } from "./shell.js";
const known = new Set(), size = { width: 0, height: 0 };
const desk = open(false).then(async (D) => { for (const n of SHAPES) { body(D, n).root.visible = true; } await D.r.compileAsync(D.scene, D.camera); for (const n of SHAPES) body(D, n).root.visible = false; known.add("chrome"); return D; });
desk.then(() => postMessage({ ready: true }), (e) => postMessage({ error: String(e.message || e) }));
onmessage = async ({ data: { i, name, finish, yaw, pitch, w, h } }) => {
  try {
    const D = await desk; if (!known.has(finish)) { dress(D, body(D, name), finish); await D.r.compileAsync(D.scene, D.camera); known.add(finish); }
    size.width = w; size.height = h; const eyes = shoot(D, name, finish, size, { yaw, pitch, ring: false, hole: true }), picture = D.canvas.transferToImageBitmap();
    postMessage({ i, finish, eyes, picture }, [picture]);
  } catch (e) { postMessage({ error: String(e.message || e) }); }
};
