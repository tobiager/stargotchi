// Every face he can be born with, 30,720 of them, with a sieve to find the right one.
import { $, el, t, onLang, toast, store } from "./lang.js";
import { Engine as E } from "./engine.js";
import { say, oneIn, count, RARITY } from "./names.js";
import { calm } from "./scene.js";
import { hold, top } from "./smooth.js";

const N = () => E.PALETTES * E.FACES * E.EXTRAS, split = (i) => [Math.floor(i / E.FACES / E.EXTRAS), Math.floor(i / E.EXTRAS) % E.FACES, i % E.EXTRAS];
const pick = { face: -1, extra: -1, finish: -1, rarity: -1, sort: "mix" }; let odds, list = [], shown = 0, tiles = [], over = null, on = false, one = null, last = 0, salt = 1, words;
const tierOf = (n) => (n < 30000 ? 0 : n < 180000 ? 1 : n < 4600000 ? 2 : 3);
const title = (i) => { const [p, f, x] = split(i); return [say(E.name("palette", p)), say(E.name("face", f)).toLowerCase(), x ? say(E.name("extra", x)).toLowerCase() : null].filter(Boolean).join(", "); };

function sift() {
  list = []; for (let i = 0; i < N(); i++) { const [p, f, x] = split(i); if ((pick.face < 0 || f === pick.face) && (pick.extra < 0 || x === pick.extra) && (pick.finish < 0 || E.pal[p].finish === pick.finish) && (pick.rarity < 0 || tierOf(odds[i]) === pick.rarity)) list.push(i); }
  if (pick.sort === "mix") { let s = salt; const r = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } }
  else if (pick.sort === "rare") list.sort((a, b) => odds[b] - odds[a] || a - b); else if (pick.sort === "common") list.sort((a, b) => odds[a] - odds[b] || a - b);
  tiles.forEach((q) => q.pet?.free()); tiles = []; over = null; shown = 0; $("#tiles").replaceChildren(); $("#found").textContent = list.length ? t(`${count(list.length)} faces`, `${count(list.length)} caras`) : t("Nobody looks like that. Loosen a filter.", "Nadie es así. Aflojá algún filtro."); more();
}
function more() {
  const to = Math.min(list.length, shown + (innerWidth < 700 ? 24 : 48)), box = $("#tiles");
  for (; shown < to; shown++) {
    const i = list[shown], c = el("canvas", { width: 220, height: 220 }), b = el("button", { type: "button", className: "tile", onclick: () => open(i) }, c, el("b", { textContent: title(i) }), el("small", { textContent: oneIn(odds[i]) })), q = { i, c, b }; b.dataset.r = tierOf(odds[i]);
    b.onpointerenter = b.onfocus = () => (over = q); b.onpointerleave = b.onblur = () => { if (over === q) over = null; }; tiles.push(q); see.observe(b); b.q = q; box.append(b);
  }
}
const see = new IntersectionObserver((es) => es.forEach((e) => { const q = e.target.q; q.near = e.isIntersecting; if (q.near && !q.pet) { q.pet = new E.Pet(E.lookCode(q.i), q.i + 1); q.pet.rare = 0; for (let k = 0; k < 45; k++) q.pet.update(33, {}); q.pet.draw(q.c); } else if (!q.near && q.pet) { q.pet.free(); q.pet = null; } }), { rootMargin: "300px" });
function frame(now) {
  if (!on) return; requestAnimationFrame(frame); const ms = Math.min(90, now - last); if (ms < 30) return; last = now;
  if (over?.pet) { over.t = (over.t || 0) + ms; if (over.t > 1400) { over.t = -2600; over.pet.react(1 + Math.floor(Math.random() * 14)); } over.pet.update(ms, {}); over.pet.draw(over.c); }
  else if (!calm()) { const near = tiles.filter((q) => q.pet); for (let k = 0; k < 3 && near.length; k++) { const q = near[Math.floor((now / 33 + k * 7.3) % near.length)], d = Math.min(90, now - (q.at || now - 40)); q.at = now; q.pet.update(d, {}); q.pet.draw(q.c); } }
  if (one) { one.pet.update(ms, { motion: [one.look[0], one.look[1], 1] }); one.pet.draw(one.c); }
}

// ── one of them, up close ──
function open(i) {
  close(true); const [p, f, x] = split(i), c = el("canvas", { width: 466, height: 466 }), pet = new E.Pet(E.lookCode(i), i + 1), d = $("#look"), row = (a, b) => [el("dt", { textContent: a }), el("dd", { textContent: b })]; pet.rare = 0; one = { i, c, pet, look: [0, 0] };
  d.onpointermove = (e) => { const b = c.getBoundingClientRect(); one && (one.look = [(e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1].map((v) => Math.max(-1, Math.min(1, v)) * 0.9)); }; c.onclick = () => pet.react(1 + Math.floor(Math.random() * 14));
  d.replaceChildren(el("button", { type: "button", className: "shut", textContent: "✕", ariaLabel: t("Close", "Cerrar"), onclick: () => d.close() }), el("div", { className: "one" }, c, el("div", {}, el("p", { className: "mono", textContent: `${count(i + 1)} / ${count(N())}` }), el("h2", { textContent: say(E.name("palette", p)) }),
    el("dl", {}, ...row(t("Look", "Mirada"), say(E.name("face", f))), ...row(t("Wearing", "Lleva"), x ? say(E.name("extra", x)) : t("Nothing", "Nada")), ...row(t("Pattern", "Estampado"), say(E.LOOKS.finish[E.pal[p].finish])), ...row(t("Born", "Nace"), `${oneIn(odds[i])}, ${RARITY()[tierOf(odds[i])].toLowerCase()}`)),
    el("p", { className: "go" }, el("button", { type: "button", className: "btn m", textContent: t("Make him mine", "Que sea el mío"), onclick: async () => { const { getStage } = await import("./stage.js"), S = await getStage(); S.me.pet.code = E.lookCode(i); S.save(); d.close(); location.hash = "#/studio"; } }), el("button", { type: "button", className: "btn o", textContent: t("Copy link", "Copiar link"), onclick: () => copy(`${location.href.split("#")[0]}#/eyes/${i + 1}`) }))),
    el("p", { className: "code", textContent: E.lookCode(i).replace(/(.{6})(?=.)/g, "$1 ") })));
  if (!d.open) d.showModal(); hold(true); history.replaceState(null, "", "#/eyes/" + (i + 1));
}
function close(quiet) { if (one) { one.pet.free(); one = null; } if (!quiet) { hold(false); if (on) history.replaceState(null, "", "#/eyes"); } }
async function copy(x) { try { await navigator.clipboard.writeText(x); toast(t("Copied", "Copiado")); } catch (_) { prompt("", x); } }
function find(raw) {
  const s = raw.trim().replace(/\s/g, ""); if (!s) return; const n = +s.replace(/[.,#]/g, ""); if (n >= 1 && n <= N()) return open(n - 1);
  const code = E.valid(s); if (!code) return toast(t("That's not a number from the gallery, nor a DNA code", "Eso no es un número de la galería ni un código de ADN")); const p = new E.Pet(code, 1), i = p.look; p.free(); i < 0 ? toast(t("That one was made by hand: he isn't in the gallery", "Ese lo hizo alguien a mano: no está en la galería")) : open(i);
}
words = () => {
  const sel = (k, name, opts) => { const s = el("select", {}, ...opts.map(([v, n]) => el("option", { value: v, textContent: n }))); s.value = pick[k]; s.onchange = () => { pick[k] = k === "sort" ? s.value : +s.value; salt = 1 + Math.floor(Math.random() * 1e6); sift(); top(); }; return el("label", {}, name, s); }, any = [-1, t("Any", "Cualquiera")], range = (n, f) => [any, ...Array.from({ length: n }, (_, i) => [i, f(i)])];
  $("#sieve").replaceChildren(sel("face", t("Look", "Mirada"), range(E.FACES, (i) => say(E.name("face", i)))), sel("extra", t("Wearing", "Lleva"), range(E.EXTRAS, (i) => (i ? say(E.name("extra", i)) : t("Nothing", "Nada")))), sel("finish", t("Pattern", "Estampado"), range(E.LOOKS.finish.length, (i) => say(E.LOOKS.finish[i]))), sel("rarity", t("Rarity", "Rareza"), range(4, (i) => RARITY()[i])),
    sel("sort", t("Order", "Orden"), [["mix", t("Shuffled", "Mezcladas")], ["rare", t("Rarest first", "Más raras primero")], ["common", t("Most common first", "Más comunes primero")], ["number", t("By number", "Por número")]]), el("button", { type: "button", className: "btn o", textContent: t("Surprise me", "Sorprendeme"), onclick: () => open(Math.floor(Math.random() * N())) }));
  const i = el("input", { type: "text", placeholder: t("Number or DNA code", "Número o código de ADN"), autocomplete: "off", spellcheck: false }); i.setAttribute("aria-label", i.placeholder); i.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); find(i.value); } }; $("#find").replaceChildren(i, el("button", { type: "button", className: "btn m", textContent: t("Find", "Buscar"), onclick: () => find(i.value) }));
  sift();
};
let ready;
async function setup() {
  await E.load(); E.pal = Array.from({ length: E.PALETTES }, (_, i) => E.palette(i)); odds = Uint32Array.from({ length: N() }, (_, i) => E.lookOdds(i)); onLang(words); const d = $("#look"); d.addEventListener("close", () => close()); d.addEventListener("click", (e) => e.target === d && d.close());
  new IntersectionObserver((e) => e[0].isIntersecting && on && more(), { rootMargin: "900px" }).observe($("#more"));
}
export async function enter(rest) { await (ready ||= setup()); if (!on) { on = true; requestAnimationFrame(frame); more(); } const n = +rest; if (n >= 1 && n <= N() && one?.i !== n - 1) open(n - 1); }
export function leave() { on = false; const d = $("#look"); if (d.open) d.close(); }
