// The shelf: six bodies, sideways. They begin as photographs; if the computer can take it, a worker draws them in 3D and they turn as they pass.
import { $, el, t } from "./lang.js";
import { calm, METALS } from "./scene.js";
import { Engine } from "./engine.js";
import { SHAPES } from "./shell.js";
import { OUTLINES } from "./outlines.js";
import { miniStar, photo, skin, SKIN } from "./mini.js";
import { me as body, save as saveBody } from "./body.js";
import { quality } from "./quality.js";
const NAMES = () => ({ star: t("Star", "Estrella"), heart: t("Heart", "Corazón"), cat: t("Cat", "Gato"), ghost: t("Ghost", "Fantasma"), bunny: t("Bunny", "Conejo"), flower: t("Flower", "Flor") });
const LOOKS = { star: "chrome", heart: "rose", cat: "prism", ghost: "onyx", bunny: "gold", flower: "steel" }, FACES = [256, 9128, 14003, 21777, 5010, 27011], cards = []; let worker, live = false, asked = null;

/** choose(finish): what happens to his own star when somebody picks a body. */
export function makeShelf(choose) {
  $("#rail").replaceChildren(el("header", {}, el("h2", {}), el("p", { className: "lead" })), ...SHAPES.map((name, i) => {
    const b = miniStar({ body: name, finish: LOOKS[name], size: 240 }), card = el("article", { className: "card" }), [x0, y0, x1, y1] = OUTLINES[name].box, me = { i, name, b, eyes: b.screen, finish: LOOKS[name], yaw: 0, spin: 0, drawn: 0, pet: new Engine.Pet(Engine.lookCode(FACES[i]), i + 3) }; card.dataset.body = name;
    const skins = el("div", { className: "skins" }, ...METALS.concat("clear", "sun").map((f) => { const s = el("button", { type: "button", onclick: () => { dress(me, f); [...skins.children].forEach((x) => x.setAttribute("aria-pressed", x === s)); } }); s.style.background = SKIN[f][1]; s.setAttribute("aria-label", skin(f)); s.setAttribute("aria-pressed", f === me.finish); return s; }));
    card.append(b, el("h3"), el("p", { className: "mono", textContent: `${Math.round(x1 - x0)} × ${Math.round(y1 - y0)} × 26 mm` }), skins, el("button", { type: "button", className: "btn o", onclick: () => { choose(me.finish); Object.assign(body, { shape: name, size: 1, eye: undefined }); saveBody(); location.hash = "#/shell"; } }));
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); me.aim = [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; me.aimT = performance.now(); }); cards.push(me); return card;
  }), el("article", { className: "card own" }, el("a", { href: "#/shell" })));
}
export function shelfWords() {
  const h = $("#rail header"); if (!h) return; $("h2", h).textContent = t("Six bodies, any finish", "Seis cuerpos, el acabado que quieras"); $("p", h).textContent = t("All of them swell the same way, close with the same four screws and fit the same parts.", "Todos se inflan igual, cierran con los mismos cuatro tornillos y llevan las mismas piezas."); $("#rail .own a").textContent = t("Or draw your own", "O dibujá el tuyo");
  for (const c of cards) { const n = c.b.closest(".card"); $("h3", n).textContent = NAMES()[c.name]; $(".btn", n).textContent = t("Pick this one", "Elegir este"); }
}
function dress(c, finish) {
  c.finish = finish; c.spin = 1; if (c.view && live) return; const p = el("img", { src: photo(c.name, finish), className: "body", alt: "" });
  p.decode().then(() => { if (c.finish !== finish || !c.b.body) return; c.b.body.replaceWith(p); c.b.body = p; if (!calm()) c.b.animate([{ transform: "perspective(1200px) rotateY(-70deg)" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.9,.25,1)" }); }).catch(() => {});
}

/** Opens the 3D studio, ahead of time. Without it the photographs stay, and nobody misses anything. */
export function openStudio() {
  if (worker || quality.level > 1 || typeof OffscreenCanvas === "undefined" || typeof ImageBitmapRenderingContext === "undefined") return;
  worker = new Worker(new URL("./shelf.worker.js", import.meta.url), { type: "module" }); const stop = () => { worker.terminate(); live = false; };
  worker.onerror = stop; quality.watch((l) => l > 1 && stop());
  worker.onmessage = ({ data: q }) => {
    if (q.ready) { live = true; for (const c of cards) { c.yaw = c.pitch = 0; c.b.style.transform = ""; } return; } asked = null; if (q.error) { console.warn("the shelf stays in photographs:", q.error); return stop(); } if (!live) return q.picture.close();
    const c = cards[q.i]; if (!c.b.body) return q.picture.close(); if (!c.view) { c.view = el("canvas", { className: "body" }); c.paper = c.view.getContext("bitmaprenderer"); c.b.body.replaceWith(c.view); c.b.body = c.view; c.b.classList.add("live"); }
    c.paper.transferFromImageBitmap(q.picture); const [x, y, ax, ay, bx, by] = q.eyes, W = c.w, H = c.h, e = c.eyes.style, k = 2.05 / c.side;       // his eyes sit behind the picture, turned the same way, and show through the window
    e.left = e.top = "0"; e.transform = `matrix(${ax * W * k},${ay * H * k},${bx * W * k},${by * H * k},${x * W},${y * H}) translate(-50%,-50%)`; e.transformOrigin = "0 0";
  };
}
export function drawShelf(now) {
  const near = cards.map((c) => { const r = c.b.getBoundingClientRect(); return { c, r, x: (r.left + r.width / 2 - innerWidth / 2) / innerWidth }; }).filter((q) => q.r.right > -20 && q.r.left < innerWidth + 20 && q.r.bottom > 0 && q.r.top < innerHeight).sort((a, b) => Math.abs(a.x) - Math.abs(b.x));
  let next = null, most = 0;
  near.forEach(({ c, r, x }, i) => {
    const ms = Math.min(120, now - (c.at || now - 16)), m = c.aim && now - c.aimT < 1500 ? c.aim : [0, 0]; c.at = now;
    c.yaw += (x * 1.5 + m[0] * 0.35 - 0.18 - c.yaw) * Math.min(1, ms / 90); c.pitch = (c.pitch || 0) + (0.05 + m[1] * 0.16 - (c.pitch || 0)) * Math.min(1, ms / 90);
    if (now - c.drawn > 40) { c.pet.update(Math.min(90, now - (c.drawn || now - 40)), { motion: [Math.max(-1, Math.min(1, m[0])), Math.max(-1, Math.min(1, m[1])), 1], temp: 21, battery: 0.8 }); c.pet.draw(c.eyes); c.drawn = now; }
    if (!live) { if (!calm()) c.b.style.transform = `perspective(1400px) rotateX(${(-c.pitch * 60).toFixed(1)}deg) rotateY(${(c.yaw * 24).toFixed(1)}deg)`; return; }
    c.spin = Math.max(0, c.spin - ms / 700); const yaw = c.yaw + (1 - (1 - c.spin) ** 3) * Math.PI * 2 * (c.spin > 0);
    c.side = c.eyes.offsetWidth || 1; const w = c.w = Math.round(c.b.clientWidth), h = c.h = Math.round(c.b.clientHeight), k = Math.min(devicePixelRatio || 1, quality.level ? 1.5 : 2), change = !c.view || c.was.w !== w ? 9 : Math.abs(yaw - c.was.yaw) + Math.abs(c.pitch - c.was.pitch) + (c.finish !== c.was.finish ? 9 : 0);
    if (change > 0.004 && change / (1 + i) > most) { most = change / (1 + i); next = { c, ask: { i: c.i, name: c.name, finish: c.finish, yaw, pitch: c.pitch, w: Math.round(w * k), h: Math.round(h * k) }, w }; }      // still bodies cost nothing: only what moved is drawn again
  });
  if (next && !asked) { asked = next; next.c.was = { ...next.ask, w: next.w }; worker.postMessage(next.ask); }
}
