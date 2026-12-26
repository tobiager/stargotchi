import { $, $$, el, t, onLang, store, toast, REPO } from "./lang.js";
import { STEPS } from "./steps.js";
import { PARTS, EXTRAS, price, total } from "./parts.js";
import { makeDrawing, calm } from "./drawing.js";
import { top } from "./smooth.js";

let D, at = 0, on = false, t0 = 0, box = null, held = null;
const done = new Set(JSON.parse(store.get("done", "[]"))), have = new Set(JSON.parse(store.get("have", "[]"))), extra = new Set(JSON.parse(store.get("extras", "[]")));
const keep = () => { store.set("done", JSON.stringify([...done])); store.set("have", JSON.stringify([...have])); store.set("extras", JSON.stringify([...extra])); };
const say = (html, tag = "span") => { const n = el(tag); n.innerHTML = html; return n; };

function index() {
  const S = STEPS();
  $("#steps").replaceChildren(...S.map((s, i) => { const a = el("a", { href: "#/build/" + s.id }, el("b", { textContent: i }), el("span", { textContent: s.title })); if (i === at) a.setAttribute("aria-current", "step"); if (done.has(s.id)) a.classList.add("done"); return el("li", {}, a); }));
  $("#steps [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
}
function shopping() {
  const row = (p, kind) => {
    const c = el("input", { type: "checkbox", checked: (kind ? extra : have).has(p.id) }); c.setAttribute("aria-label", t(p.en, p.es)); c.onchange = () => { const q = kind ? extra : have; c.checked ? q.add(p.id) : q.delete(p.id); keep(); sum(); };
    const where = p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener", textContent: t("Shop", "Tienda") }) : p.inside ? el("a", { href: p.inside, textContent: t("Make it", "Hacerlo") }) : p.search ? el("button", { type: "button", className: "aslink", textContent: t("Copy search", "Copiar búsqueda"), onclick: async () => { try { await navigator.clipboard.writeText(p.search); toast(t("Copied: ", "Copiado: ") + p.search); } catch (_) { toast(p.search); } } }) : null;
    return el("li", {}, el("label", {}, c, el("span", {}, el("b", { textContent: t(p.en, p.es) }), el("small", { textContent: t(p.noteEn, p.noteEs) + (kind && p.solder ? " " + t(`Needs ${p.solder} solder joints.`, `Lleva ${p.solder} soldaduras.`) : "") }))), el("span", { className: "money", textContent: price(p) }), where);
  };
  const out = el("p", { className: "sum" }), sum = () => { const left = PARTS.filter((p) => !have.has(p.id)).reduce((a, p) => a + p.price, 0) + EXTRAS.filter((e) => extra.has(e.id)).reduce((a, p) => a + p.price, 0); out.replaceChildren(el("span", { textContent: have.size ? t("Still to buy", "Falta comprar") : t("In total, about", "En total, unos") }), el("span", { textContent: "$" + Math.round(left) })); };
  sum();
  return el("div", { className: "shop" }, el("ul", { className: "buy" }, ...PARTS.map((p) => row(p))), el("h3", { textContent: t("Optional", "Opcional") }), el("ul", { className: "buy" }, ...EXTRAS.map((p) => row(p, 1))), out);
}
function files() {
  return el("p", { className: "files" }, ...[["fit", t("The ring", "El anillo")], ["front", t("The front", "El frente")], ["back", t("The back", "La tapa")]].map(([f, n]) => el("a", { className: "btn d", href: `${REPO}/raw/main/hardware/stl/camera_${f}.stl`, textContent: n + " .stl" })), el("a", { className: "btn l", href: "#/shell", textContent: t("Make my own", "Hacer la mía") }));
}
function show() {
  const S = STEPS(), s = S[at]; index(); D?.reset(); t0 = performance.now(); held = null;
  const sheet = $("#step"); sheet.replaceChildren(); sheet.dataset.kind = s.id;
  const head = el("header", {}, el("b", { className: "big", textContent: at }), el("div", {}, el("h1", { textContent: s.title }), el("p", { className: "mono", textContent: s.time })));
  sheet.append(head);
  if (s.scene) {
    box = el("div", { className: "drawing" });
    if (D) { box.append(D.canvas); const slide = el("input", { type: "range", min: 0, max: 100, value: 0 }); slide.setAttribute("aria-label", t("Move the pieces", "Mover las piezas")); slide.oninput = () => (held = slide.value / 100); box.slide = slide;
      const play = el("button", { type: "button", className: "play", textContent: t("Play", "Repetir"), onclick: () => { held = null; t0 = performance.now(); } }); box.append(el("div", { className: "scrub" }, play, slide), el("p", { className: "mono hint", textContent: t("drag to turn", "arrastrá para girar") })); }
    else box.append(el("img", { src: `steps/${s.id}.webp`, alt: s.title }));
    sheet.append(box);
  } else box = null;
  const body = el("div", { className: "words" }, say(s.lead, "p"));
  body.firstChild.className = "lead";
  if (s.list) body.append(shopping(), say(s.tools, "p"));
  if (s.files) body.append(files());
  if (s.does) body.append(el("ol", { className: "does" }, ...s.does.map((d) => say(d, "li"))));
  for (const p of s.parts || []) body.append(el("h2", { textContent: p.title }), el("ol", { className: "does" }, ...p.does.map((d) => say(d, "li"))), el("div", { className: "note care" }, el("b", { textContent: t("Careful", "Cuidado") }), say(p.care, "p")));
  if (s.links) body.append(el("p", { className: "files" }, ...s.links.map(([n, u]) => el("a", { className: "btn l out", href: u, target: "_blank", rel: "noopener", textContent: n }))), el("p", { className: "mono", textContent: t("Examples, not partners. Nobody pays to be here.", "Son ejemplos, no socios. Nadie paga por estar acá.") }));
  if (s.care) body.append(el("div", { className: "note care" }, el("b", { textContent: t("Careful", "Cuidado") }), say(s.care, "p")));
  if (s.tip) body.append(el("div", { className: "note" }, el("b", { textContent: t("Tip", "Dato") }), say(s.tip, "p")));
  if (s.link) body.append(el("p", {}, el("a", { className: "out", href: s.link[1], target: "_blank", rel: "noopener", textContent: s.link[0] })));
  if (s.extras) body.append(el("p", {}, el("a", { className: "out", href: `${REPO}/blob/main/docs/${t("en", "es")}/extras.md`, textContent: t("The extras, step by step", "Los extras, paso a paso") })));
  const c = el("input", { type: "checkbox", checked: done.has(s.id) }); c.onchange = () => { c.checked ? done.add(s.id) : done.delete(s.id); keep(); index(); };
  const go = (i, cls, txt) => S[i] ? el("a", { className: "btn " + cls, href: "#/build/" + S[i].id, textContent: txt, onclick: () => { if (i > at) { done.add(s.id); keep(); } } }) : el("span");
  body.append(el("label", { className: "ok" }, c, t("Done, it works", "Listo, funciona")), el("nav", { className: "turn" }, go(at - 1, "l", t("Back", "Atrás")), go(at + 1, "d", S[at + 1] ? t("Next: ", "Sigue: ") + S[at + 1].title : "")));
  sheet.append(body);
}
function frame(now) {
  if (!on) return; requestAnimationFrame(frame); const s = STEP; if (!box || !D || !s?.scene) return;
  const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const w = box.clientWidth, h = box.clientHeight, T = s.scene.print ? 5200 : 3900, q = ((now - t0) % T) / T;
  let u = held ?? (calm() ? 1 : s.scene.print ? Math.min(1, q * 1.25) : Math.min(1, Math.max(0, (q - 0.14) / 0.42)));
  if (held == null && box.slide) box.slide.value = u * 100;
  if (s.scene.eyes) D.live(now); D.draw(s, u, w, h, Math.min(2, devicePixelRatio || 1));
}
let STEP, ready;
async function setup() { try { D = await makeDrawing(); D.turnable(D.canvas); } catch (e) { console.warn("no 3D here", e); } onLang(() => { if (on) { STEP = STEPS()[at]; show(); } }); }
export async function enter(rest) {
  on = true; await (ready ||= setup()); const S = STEPS(), i = S.findIndex((s) => s.id === rest); at = i < 0 ? 0 : i; STEP = S[at]; show(); top(); cancelAnimationFrame(frame.id); if (!frame.on) { frame.on = true; requestAnimationFrame(frame); }
}
export function leave() { on = false; frame.on = false; }
