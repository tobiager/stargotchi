// Printed, sanded, primed, black, chrome: five photographs of the same star, one on top of the other, each cut where the next begins.
import { $, el, t } from "./lang.js";
import { calm } from "./scene.js";
import { places } from "./mini.js";
const N = 5, now5 = [0, 0.2, 0.4, 0.6, 0.8, 1]; let box, coats = [], eyes, names = [], aim = null, at = null, still = false;
export function makeMetal() {
  box = $("#bands"); coats = Array.from({ length: N }, (_, i) => el("img", { src: `stills/metal-${i}.webp`, alt: "", decoding: "async", fetchPriority: "low" })); eyes = el("canvas", { width: 260, height: 260, className: "eyes" }); box.replaceChildren(...coats, eyes);
  box.addEventListener("pointermove", (e) => { const b = box.getBoundingClientRect(); aim = (e.clientX - b.left) / b.width; still = false; }); box.addEventListener("pointerleave", () => { aim = null; still = false; });
  places().then((p) => { at = p.metal; const [x, y, ax, ay, bx, by] = at.eyes, k = box.clientHeight / box.clientWidth; eyes.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${200 * ax}%;transform:translate(-50%,-50%) matrix(1,${ay * k / ax},${bx / ax},${by * k / ax},0,0)`; still = false; });
}
export function metalWords() { $("#bandNames").replaceChildren(...(names = [t("Printed", "Impresa"), t("Sanded", "Lijada"), t("Primed", "Imprimación"), t("Gloss black", "Negro brillante"), t("Chrome", "Cromo")].map((x) => el("li", { textContent: x })))); still = false; }
let last = 0;
/** pet: whose eyes. The coat under the pointer opens up. */
export function drawMetal(now, pet) {
  if (!at) return; if (now - last > 32) { last = now; pet.draw(eyes); } if (still) return; let far = 0;
  for (let i = 1; i < N; i++) { const e = i / N, goal = aim == null ? e : e + 0.16 * Math.max(0, 1 - Math.abs(aim - e) * 2.4) * Math.sign(e - aim || 1), d = goal - now5[i]; now5[i] += calm() ? d : d * 0.22; far = Math.max(far, Math.abs(d)); }
  const cut = now5.map((c, i) => (i === 0 ? 0 : i === N ? 100 : (0.5 + (c - 0.5) * at.span) * 100)); coats.forEach((c, i) => (c.style.clipPath = `inset(0 ${(100 - cut[i + 1]).toFixed(2)}% 0 ${cut[i].toFixed(2)}%)`)); names.forEach((n, i) => n.style.setProperty("--w", (now5[i + 1] - now5[i]).toFixed(4))); still = far < 0.0004;
}
