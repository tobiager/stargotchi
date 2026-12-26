// The wall of faces, seen from the page: it says where the scroll and the pointer are, and wall.worker.js paints.
import { calm } from "./scene.js";
import { quality } from "./quality.js";
export async function makeWall(canvas) {
  let mouse = null, W = 0, H = 0, D = 0, tell, free = true, last = 0;
  if (canvas.transferControlToOffscreen && typeof Worker === "function") {
    const w = new Worker(new URL("./wall.worker.js", import.meta.url), { type: "module" }), sheet = canvas.transferControlToOffscreen(); w.onmessage = () => (free = true); w.onerror = (e) => console.warn("no wall of faces:", e.message);
    w.postMessage({ canvas: sheet, calm: calm() }, [sheet]); tell = (m) => w.postMessage(m);
  } else { const { painter } = await import("./wall.worker.js"), p = painter(canvas, () => document.createElement("canvas"), calm()); tell = (m) => { if (m.size) p.size(...m.size); if (m.shuffle) p.shuffle(); if (m.draw) { p.draw(...m.draw); free = true; } }; }
  addEventListener("pointermove", (e) => (mouse = e.pointerType === "mouse" ? [e.clientX, e.clientY] : null), { passive: true });
  return {
    shuffle: () => tell({ shuffle: true }),
    draw(now, scroll) {
      const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, quality.level ? 1 : 1.5); if (w !== W || h !== H || d !== D) { W = w; H = h; D = d; tell({ size: [w, h, d] }); free = true; }
      if (!free || (quality.level > 1 && now - last < 30)) return; free = false; last = now; const b = canvas.getBoundingClientRect(); tell({ draw: [now, scroll, mouse && [mouse[0] - b.left, mouse[1] - b.top]] });
    },
  };
}
