import { $, el, t, lang, onLang, store, toast, REPO } from "./lang.js";
import { STEPS as ALL, VERSIONS } from "./steps.js";
import { partsFor, extrasFor, price } from "./parts.js";
import { videoFor } from "./videos.js";
import { calm } from "./scene.js";
import { top } from "./smooth.js";

let D = null, turning = store.get("turning") === "1", version = store.get("version") === "amoled" ? "amoled" : "camera", at = 0, on = false, t0 = 0, box = null, held = null;
const done = new Set(JSON.parse(store.get("done", "[]"))), have = new Set(JSON.parse(store.get("have", "[]"))), extra = new Set(JSON.parse(store.get("extras", "[]")));
const STEPS = () => ALL(version), path = (id) => `#/build/${version === "amoled" ? "amoled/" : ""}${id}`, mark = (id) => (version === "amoled" ? "a." : "") + id;
const keep = () => { store.set("done", JSON.stringify([...done])); store.set("have", JSON.stringify([...have])); store.set("extras", JSON.stringify([...extra])); };
const say = (html, tag = "span") => { const n = el(tag); n.innerHTML = html; return n; };

function index() {
  const S = STEPS(); $("#pick").replaceChildren(...VERSIONS().map(([v, name]) => { const a = el("a", { href: `#/build/${v === "amoled" ? "amoled/" : ""}${ALL(v).some((s) => s.id === S[at]?.id) ? S[at].id : "buy"}`, textContent: name }); if (v === version) a.setAttribute("aria-current", "true"); return a; }));
  $("#steps").replaceChildren(...S.map((s, i) => { const a = el("a", { href: path(s.id) }, el("b", { textContent: i }), el("span", { textContent: s.title })); if (i === at) a.setAttribute("aria-current", "step"); if (done.has(mark(s.id))) a.classList.add("done"); return el("li", {}, a); }));
  $("#steps [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
}
/** Which of the two stars this manual is for. */
function versions() {
  const S = STEPS()[at]?.id; return el("div", { className: "which", role: "group" }, ...VERSIONS().map(([v, name, about]) => { const b = el("a", { href: `#/build/${v === "amoled" ? "amoled/" : ""}${ALL(v).some((s) => s.id === S) ? S : "buy"}` }, el("b", { textContent: name }), el("span", { textContent: about }), el("i", { textContent: "$" + Math.round(partsFor(v).reduce((a, p) => a + p.price, 0)) })); if (v === version) b.setAttribute("aria-current", "true"); return b; }));
}
/** Which wire goes where. */
function wiring({ left, right, rows, note }) {
  const h = 74 + rows.length * 44, y = (i) => 78 + i * 44, box = (x, w, name) => `<rect x="${x}" y="18" width="${w}" height="${h - 30}" rx="16" fill="#2c5df0" stroke="#fff" stroke-width="2"/><text x="${x + w / 2}" y="47" text-anchor="middle" class="n">${name}</text>`;
  return say(`<svg viewBox="0 0 640 ${h + (note ? 26 : 0)}" role="img" aria-label="${rows.map((r) => r[0] + " → " + r[1]).join(", ")}">${box(14, 190, left)}${box(436, 190, right)}${rows.map(([a, b, c], i) => `<path d="M190 ${y(i)}C290 ${y(i)} 350 ${y(i)} 450 ${y(i)}" fill="none" stroke="#fff" stroke-width="8"/><path d="M190 ${y(i)}C290 ${y(i)} 350 ${y(i)} 450 ${y(i)}" fill="none" stroke="${c}" stroke-width="5"/><circle cx="190" cy="${y(i)}" r="7" fill="#fff"/><circle cx="450" cy="${y(i)}" r="7" fill="#fff"/><text x="172" y="${y(i) + 6}" text-anchor="end">${a}</text><text x="468" y="${y(i) + 6}">${b}</text>`).join("")}${note ? `<text x="320" y="${h + 12}" text-anchor="middle">${note}</text>` : ""}</svg>`, "div");
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** The films, one or several in a row. Each knows which instruction it is showing: tell(i) hears about it, and hold(i) repeats one until it is let go.
 *  They have no words in them: the captions go underneath, and on top when the film fills the screen. */
function player(list, { tell, auto = true, flip } = {}) {
  let n = 0, held = null, cue = -1; const cues = () => list[n].cues, v = el("video", { muted: true, playsInline: true, loop: list.length === 1, preload: auto ? "auto" : "none", autoplay: auto && !calm(), disablePictureInPicture: true }), cap = el("p", { className: "cap" });
  const go = el("button", { type: "button", className: "play" }), slide = el("input", { type: "range", min: 0, max: 1000, value: 0 }), full = el("button", { type: "button", className: "full", textContent: "⛶", onclick: () => (v.requestFullscreen ? v.requestFullscreen().catch(() => {}) : v.webkitEnterFullscreen?.()) }), track = v.addTextTrack("captions", lang === "es" ? "Español" : "English", lang); track.mode = "hidden";
  full.setAttribute("aria-label", t("Full screen", "Pantalla completa")); slide.setAttribute("aria-label", t("Where in the film", "Por dónde va el video"));
  const words = (c) => t(c[2], c[3]), icon = () => (go.textContent = v.paused ? t("Play", "Ver") : t("Pause", "Pausa"));
  const load = (i, play) => { n = i; cue = -1; v.src = list[i].src; v.poster = list[i].src.replace(/\.mp4\b/, ".webp"); [...(track.cues || [])].forEach((c) => track.removeCue(c)); if (window.VTTCue) cues().forEach((c, k) => track.addCue(new VTTCue(c[0], cues()[k + 1]?.[0] ?? 999, words(c)))); if (play) v.play().catch(() => {}); };
  const see = () => { const i = Math.max(0, cues().findLastIndex((c) => c[0] <= v.currentTime + 0.05)), end = cues()[i + 1]?.[0] ?? v.duration; if (held != null && (cues()[i][1] !== held || (end && v.currentTime > end - 0.08))) { const back = cues().find((c) => c[1] === held); if (back) { v.currentTime = back[0] + 0.02; return; } } if (i !== cue) { cue = i; cap.textContent = words(cues()[i]); tell?.(cues()[i][1], held != null); } if (v.duration && document.activeElement !== slide) slide.value = v.currentTime / v.duration * 1000; };
  v.addEventListener("timeupdate", see); v.addEventListener("play", icon); v.addEventListener("pause", icon); v.addEventListener("seeked", see); v.addEventListener("ended", () => load((n + 1) % list.length, n + 1 < list.length)); v.addEventListener("fullscreenchange", () => (track.mode = document.fullscreenElement === v ? "showing" : "hidden"));
  slide.oninput = () => { held = null; if (v.duration) v.currentTime = slide.value / 1000 * v.duration; }; const toggle = () => (v.paused ? v.play().catch(() => {}) : v.pause()); go.onclick = toggle; v.onclick = toggle; load(0); icon(); cap.textContent = words(cues()[0]);
  const box = el("div", { className: "drawing film" }, v, el("div", { className: "scrub" }, go, slide, full)); if (flip) v.addEventListener("error", () => flip.onfail?.());
  return { box, cap, video: v, hold(i) { held = held === i ? null : i; const c = cues().find((x) => x[1] === i); if (c) v.currentTime = c[0] + 0.02; cue = -1; v.play().catch(() => {}); return held === i; } };
}
/** All of it in one go, for whoever is still deciding. */
function whole() {
  const L = STEPS().map((s) => [s, videoFor(version, s.id)]).filter(([, v]) => v?.cues); if (!L.length) return null; const secs = L.reduce((a, [, v]) => a + v.seconds, 0), name = el("b"), P = player(L.map(([, v]) => v), { auto: false }), set = () => { const i = L.findIndex(([, v]) => P.video.src.endsWith(v.src)); name.textContent = L[i] ? `${STEPS().findIndex((s) => s.id === L[i][0].id)}. ${L[i][0].title}` : ""; };
  P.video.addEventListener("loadstart", set); set(); const all = el("figure", { className: "whole" }, el("h3", { textContent: t("The whole build", "El armado completo") }), P.box, el("figcaption", {}, name, P.cap));
  return [el("p", { className: "go" }, el("button", { type: "button", className: "btn d", textContent: t(`Watch the whole build first, ${clock(secs)}`, `Mirá el armado completo, ${clock(secs)}`), onclick: () => { all.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); P.video.play().catch(() => {}); } })), all];
}
function shopping() {
  const PARTS = partsFor(version), EXTRAS = extrasFor(version);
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
  return el("p", { className: "files" }, ...[["fit", t("The ring", "El anillo")], ["front", t("The front", "El frente")], ["back", t("The back", "La tapa")]].map(([f, n]) => el("a", { className: "btn d", href: `${REPO}/raw/main/hardware/stl/${version}_${f}.stl`, textContent: n + " .stl" })), el("a", { className: "btn l", href: "#/shell", textContent: t("Make my own", "Hacer la mía") }));
}
function show() {
  const S = STEPS(), s = S[at]; index(); D?.reset(); t0 = performance.now(); held = null;
  const sheet = $("#step"); sheet.replaceChildren(); sheet.dataset.kind = s.id;
  const head = el("header", {}, el("b", { className: "big", textContent: at }), el("div", {}, el("h1", { textContent: s.title }), el("p", { className: "mono", textContent: s.time })));
  sheet.append(head); const v = videoFor(version, s.id); let P = null; box = null;
  if (s.scene) {
    // the film, or the same pieces in 3D to turn with a finger. The 3D only wakes up for whoever asks for it
    const film = v?.cues && !turning, flip = v?.cues ? el("div", { className: "seg flip" }, ...[[false, t("Film", "Video")], [true, t("Turn it", "Girar")]].map(([k, x]) => { const b = el("button", { type: "button", textContent: x, onclick: () => { turning = k; store.set("turning", k ? 1 : 0); show(); } }); b.setAttribute("aria-pressed", k === turning); return b; })) : null;
    if (film) { flip.onfail = () => { if (STEP === s && !turning) { turning = true; show(); } }; P = player([v], { flip, tell: (i, stay) => [...sheet.querySelectorAll(".does li")].forEach((li, k) => { li.classList.toggle("now", k === i); li.firstChild.setAttribute?.("aria-pressed", stay && k === i); }) }); sheet.append(el("div", { className: "watch" }, flip, P.box, P.cap)); }
    else {
      const mine = (box = el("div", { className: "drawing" })); sheet.append(el("div", { className: "watch" }, flip, mine));
      const dress = () => {
        if (box !== mine) return; if (!D) { mine.prepend(el("img", { src: `steps/${version === "amoled" ? "amoled_" : ""}${s.id}.webp`, alt: s.title })); return; }
        mine.prepend(D.canvas); const slide = el("input", { type: "range", min: 0, max: 100, value: 0 }); slide.setAttribute("aria-label", t("Move the pieces", "Mover las piezas")); slide.oninput = () => (held = slide.value / 100); mine.slide = slide;
        const play = el("button", { type: "button", className: "play", textContent: t("Play", "Repetir"), onclick: () => { held = null; t0 = performance.now(); } }); mine.append(el("div", { className: "scrub" }, play, slide), el("p", { className: "mono hint", textContent: t("drag to turn", "arrastrá para girar") }));
      };
      bench().then(dress);
    }
  }
  const body = el("div", { className: "words" }, say(s.lead, "p"));
  body.firstChild.className = "lead";
  if (s.list) { const [go, all] = whole() || []; body.prepend(versions()); body.append(...(go ? [go] : []), shopping(), say(s.tools, "p"), ...(all ? [all] : [])); }
  if (s.files) body.append(files());
  if (s.does) body.append(el("ol", { className: "does" + (P ? " led" : "") }, ...s.does.map((d, i) => { const li = say(d, "li"); if (P) { const b = el("button", { type: "button", className: "at", textContent: "abcdefgh"[i], title: t("Show me this part, over and over", "Mostrame esta parte, una y otra vez"), onclick: () => P.hold(i) }); b.setAttribute("aria-label", `${"abcdefgh"[i]}: ${b.title}`); li.prepend(b); } return li; })));
  for (const p of s.parts || []) body.append(...[el("h2", { textContent: p.title }), p.wires && wiring(p.wires), el("ol", { className: "does" }, ...p.does.map((d) => say(d, "li"))), p.care && el("div", { className: "note care" }, el("b", { textContent: t("Careful", "Cuidado") }), say(p.care, "p"))].filter(Boolean));
  if (s.links) body.append(el("p", { className: "files" }, ...s.links.map(([n, u]) => el("a", { className: "btn l out", href: u, target: "_blank", rel: "noopener", textContent: n }))), el("p", { className: "mono", textContent: t("Examples, not partners. Nobody pays to be here.", "Son ejemplos, no socios. Nadie paga por estar acá.") }));
  if (s.care) body.append(el("div", { className: "note care" }, el("b", { textContent: t("Careful", "Cuidado") }), say(s.care, "p")));
  if (s.tip) body.append(el("div", { className: "note" }, el("b", { textContent: t("Tip", "Dato") }), say(s.tip, "p")));
  if (s.link) body.append(el("p", {}, el("a", { className: "out", href: s.link[1], target: "_blank", rel: "noopener", textContent: s.link[0] })));
  const c = el("input", { type: "checkbox", checked: done.has(mark(s.id)) }); c.onchange = () => { c.checked ? done.add(mark(s.id)) : done.delete(mark(s.id)); keep(); index(); };
  const go = (i, cls, txt) => S[i] ? el("a", { className: "btn " + cls, href: path(S[i].id), textContent: txt, onclick: () => { if (i > at) { done.add(mark(s.id)); keep(); } } }) : el("span");
  body.append(el("label", { className: "ok" }, c, t("Done, it works", "Listo, funciona")), el("nav", { className: "turn" }, go(at - 1, "l", t("Back", "Atrás")), go(at + 1, "d", S[at + 1] ? t("Next: ", "Sigue: ") + S[at + 1].title : "")));
  sheet.append(body);
}
function frame(now) {
  if (!on) return; requestAnimationFrame(frame); const s = STEP; if (!box || !D || !box.slide || !s?.scene) return;
  const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const w = box.clientWidth, h = box.clientHeight, T = s.scene.print ? 5200 : 3900, q = ((now - t0) % T) / T;
  let u = held ?? (calm() ? 1 : s.scene.print ? Math.min(1, q * 1.25) : Math.min(1, Math.max(0, (q - 0.14) / 0.42)));
  if (held == null && box.slide) box.slide.value = u * 100;
  if (s.scene.eyes) D.live(now); D.draw(s, u, w, h, Math.min(2, devicePixelRatio || 1));
}
let STEP, ready, table;
/** The 3D table, with the right star on it. */
const bench = async () => { table ||= import("./drawing.js").then((m) => m.makeDrawing()).then((d) => { D = d; D.turnable(D.canvas); }).catch((e) => console.warn("no 3D here", e)); await table; try { await D?.version(version); } catch (e) { console.warn(e); } };
async function setup() { onLang(() => { if (on) { STEP = STEPS()[at]; show(); } }); }
export async function enter(rest) {
  const [a, b] = (rest || "").split("/"), was = version; version = a === "amoled" ? "amoled" : a || version === "camera" ? "camera" : version; store.set("version", version); rest = a === "amoled" ? b : a;
  on = true; await (ready ||= setup()); const S = STEPS(), i = S.findIndex((s) => s.id === rest); at = i < 0 ? 0 : i; STEP = S[at]; show(); top(); cancelAnimationFrame(frame.id); if (!frame.on) { frame.on = true; requestAnimationFrame(frame); }
}
export function leave() { on = false; frame.on = false; }
