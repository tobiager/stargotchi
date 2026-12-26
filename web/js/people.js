// The wall: every star somebody added to the project, alive, and the photos of the ones that were really built.
// Each one is a small file in community/, and tools/make_site.mjs puts them together in people.json.
import { $, el, t, onLang, store, toast, REPO } from "./lang.js";
import { Engine as P } from "./engine.js";
import { getStage } from "./stage.js";
import { me as body } from "./body.js";
import { SHAPES } from "./shell.js";
import { FINISHES } from "./scene.js";
import { miniStar } from "./mini.js";
let on = false, data = null, crowd = [], S, last = 0;
const slug = (x) => String(x).normalize("NFD").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "star";
/** The file somebody adds to join. */
export const card = (by, says) => ({ name: S.me.name, by, code: S.me.pet.code, body: SHAPES.includes(body.shape) ? body.shape : "star", finish: FINISHES[S.me.finish] ? S.me.finish : "chrome", ...(says ? { says } : {}) });
const newFile = (c) => `${REPO}/new/main/community/stars?${new URLSearchParams({ filename: `${slug(c.by)}-${slug(c.name)}.json`, value: JSON.stringify(c, null, 2) + "\n" })}`;

function tile(s) {
  const b = miniStar({ body: s.body, finish: s.finish, size: 300 }), pet = new P.Pet(s.code, crowd.length + 3); crowd.push({ b, pet, wait: 2000 + Math.random() * 9000 });
  return el("li", {}, b, el("b", { textContent: s.name }), el("a", { href: "https://github.com/" + s.by, target: "_blank", rel: "noopener", textContent: "@" + s.by }), s.says ? el("p", { textContent: s.says }) : null);
}
const hole = (n) => el("li", { className: "hole" }, el("a", { href: "#join", ariaLabel: t("A place for yours", "Un lugar para el tuyo"), onclick: (e) => { e.preventDefault(); $("#join").scrollIntoView({ behavior: "smooth", block: "center" }); $("#joinBy")?.focus({ preventScroll: true }); } }, el("span", { textContent: n ? "" : t("Yours goes here", "El tuyo va acá") })));
function photo(b) { return el("figure", {}, el("img", { src: "people/" + b.photo, alt: b.name, loading: "lazy" }), el("figcaption", {}, el("b", { textContent: b.name }), el("a", { href: b.link || "https://github.com/" + b.by, target: "_blank", rel: "noopener", textContent: "@" + b.by }), b.says ? el("p", { textContent: b.says }) : null)); }
function join() {
  const by = el("input", { type: "text", id: "joinBy", autocapitalize: "off", autocomplete: "username", spellcheck: false, maxLength: 39, placeholder: "tobiager", value: store.get("github") || "" }), says = el("input", { type: "text", maxLength: 80, placeholder: t("Lives on my backpack", "Vive en mi mochila") }), mine = miniStar({ body: SHAPES.includes(body.shape) ? body.shape : "star", finish: S.me.finish, size: 300 }); crowd.push({ b: mine, pet: S.me.pet, own: true });
  const go = el("button", { type: "submit", className: "btn m", textContent: t("Add him on GitHub", "Sumarlo en GitHub") });
  return el("form", { id: "join", className: "join", onsubmit: (e) => { e.preventDefault(); const u = by.value.trim().replace(/^@/, ""); if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(u)) { toast(t("Write your GitHub user name", "Escribí tu usuario de GitHub")); by.focus(); return; } store.set("github", u); open(newFile(card(u, says.value.trim())), "_blank", "noopener"); } },
    mine, el("div", {}, el("h2", { textContent: t("Put yours on the wall", "Poné el tuyo en el muro") }), el("p", { textContent: t("GitHub opens with the file already written. Press the green button, twice, and you've made your first contribution.", "GitHub se abre con el archivo ya escrito. Apretá el botón verde, dos veces, y ya hiciste tu primer aporte.") }), el("label", { className: "field" }, t("Your GitHub user name", "Tu usuario de GitHub"), by), el("label", { className: "field" }, t("Something about him, if you like", "Algo sobre él, si querés"), says), el("p", { className: "go" }, go, el("a", { className: "btn o", href: "#/studio", textContent: t("Change him first", "Cambiarlo antes") }))));
}
function draw() {
  crowd.filter((c) => !c.own).forEach((c) => c.pet.free()); crowd = []; const stars = data?.stars || [], builds = data?.builds || [], n = Math.max(0, 11 - stars.length);
  $("#people").replaceChildren(
    el("header", {}, el("h1", { textContent: t("The family", "La familia") }), el("p", { className: "lead", textContent: t("Every one of these belongs to somebody. The faces are real: each person designed theirs and added it to the project.", "Cada uno de estos es de alguien. Las caras son de verdad: cada persona diseñó la suya y la sumó al proyecto.") })),
    el("ul", { className: "crowd" }, ...stars.map(tile), ...Array.from({ length: n }, (_, i) => hole(i))), join(),
    el("section", { className: "built" }, el("h2", { textContent: t("Built for real", "Armados de verdad") }), builds.length ? el("div", { className: "photos" }, ...builds.map(photo)) : el("div", { className: "first" }, el("p", { className: "lead", textContent: t("This frame is empty. The first person to finish one gets it, and it stays here for good.", "Este marco está vacío. Es del primero que termine uno, y queda acá para siempre.") })),
      el("p", { className: "go" }, el("a", { className: "btn m", href: `${REPO}/issues/new?template=build.yml`, target: "_blank", rel: "noopener", textContent: t("I built one", "Yo armé uno") }), el("a", { className: "btn o", href: "#/build", textContent: t("Start building", "Empezar a armarlo") }))));
}
function frame(now) {
  if (!on) return; requestAnimationFrame(frame); if (now - last < 45) return; const ms = Math.min(90, now - last); last = now;
  for (const c of crowd) { const r = c.b.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; if (!c.own && (c.wait -= ms) < 0) { c.wait = 5000 + Math.random() * 9000; c.pet.react(1 + Math.floor(Math.random() * 14)); } c.pet.update(ms, { motion: [Math.sin(now / 1900 + r.left) * 0.5, 0, 1], temp: 21, battery: 0.8 }); c.pet.draw(c.b.screen); }
}
let ready;
export async function enter() {
  on = true; await (ready ||= (async () => { S = await getStage(); data = await fetch("people.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null); let first = true; onLang(() => { if (!first && on) draw(); first = false; }); })()); draw(); requestAnimationFrame(frame);
}
export function leave() { on = false; }
