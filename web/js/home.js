import { $, $$, el, t, onLang, translate, store } from "./lang.js";
import { getStage, hands, T, fit, calm, EV } from "./stage.js";
import { explode, ease, lerp } from "./scene.js";
import { Engine } from "./engine.js";
import { miniStar, pick, seed, SKIN } from "./mini.js";
import { SHAPES } from "./shell.js";
import { me as body, save as saveBody, show } from "./body.js";
import { PARTS, price, total } from "./parts.js";

let S, on = false, W = 0, H = 0, p = 0, line = 0.7, aim = null, aimT = 0;
const story = $("#story"), stageBox = $("#homeStage");
const PIECES = () => [
  ["front", t("The body", "El cuerpo"), t("Two halves in any plastic you like. They print flat, with no supports.", "Dos mitades del plástico que quieras. Se imprimen apoyadas, sin soportes."), [0, -29, 9]],
  ["screen", t("The face", "La cara"), t("A round touch screen. Tap him, stroke him, poke him in the eye.", "Una pantalla redonda y táctil. Tocalo, acarícialo, metele el dedo en el ojo."), [0, 19, 0]],
  ["brain", t("The brain", "El cerebro"), t("A board the size of a stamp. It clicks onto the back of the screen.", "Una placa del tamaño de una estampilla. Se enchufa atrás de la pantalla."), [0, -10, 0]],
  ["camera", t("The eye", "El ojo"), t("Finds your face and reads five hand signs. The pictures never leave the chip.", "Encuentra tu cara y lee cinco señas con la mano. Las imágenes nunca salen del chip."), [0, 4, 3]],
  ["battery", t("The heart", "El corazón"), t("A 400 mAh battery that charges through the USB-C port.", "Una batería de 400 mAh que se carga por el puerto USB-C."), [-4, -12, 0]],
  ["back", t("Your name", "Tu nombre"), t("The back closes with four screws, and carries whatever you want to engrave.", "La tapa cierra con cuatro tornillos y lleva grabado lo que quieras."), [33, 11, -4]],
];
const POKES = () => [
  ["shake", t("Shake him", "Sacudilo"), t("the camera sees the room spin", "la cámara ve girar todo")], ["stroke", t("Stroke him", "Acarícialo"), t("touch screen", "pantalla táctil")], ["loud", t("Shout", "Gritale"), t("microphone", "micrófono")],
  ["face", t("Come closer", "Acercate"), t("camera: he found a face", "cámara: encontró una cara")], ["like", t("Thumbs up", "Pulgar arriba"), t("camera: hand sign", "cámara: seña con la mano")], ["peace", t("Peace", "Dedos en V"), t("camera: hand sign", "cámara: seña con la mano")], ["dislike", t("Thumbs down", "Pulgar abajo"), t("camera: hand sign", "cámara: seña con la mano")], ["sleep", t("Ignore him", "Ignoralo"), t("he dozes off when nobody pays attention", "se duerme si nadie le da bola")],
];
const span = (a, b) => ease((p - a) / (b - a)), inside = (a, b, f = 0.02) => Math.min(ease((p - a) / f), ease((b - p) / f));

function words() {
  $("#pieces").replaceChildren(...PIECES().map(([, a, b], i) => el("div", { className: "piece" }, el("b", { className: "num", textContent: i + 1 }), el("h2", { textContent: a }), el("p", { textContent: b }))));
  $("#tags").replaceChildren(...PIECES().map(([, a], i) => el("span", { className: "tag" }, el("b", { textContent: i + 1 }), el("i", { textContent: a }))));
  $("#leads").innerHTML = PIECES().map(() => "<path/><circle r='3.500'/>").join("");
  $("#pokes").replaceChildren(...POKES().map(([k, a, b]) => el("button", { type: "button", className: "poke", textContent: a, onclick: () => poke(k, b) })));
  $("#aliveSay").textContent = t("touch him, or try these", "tocalo, o probá con esto");
  $("#receipt").replaceChildren(el("p", { className: "logo", textContent: "stargotchi" }), el("p", { className: "mono", textContent: t("1 × pocket pet, some assembly required", "1 × mascota de bolsillo, requiere armado") }),
    el("table", {}, el("tbody", {}, ...PARTS.map((x) => el("tr", {}, el("td", { textContent: t(x.en, x.es) }), el("td", { textContent: price(x) }))))), el("p", { className: "sum" }, el("span", { textContent: "TOTAL" }), el("span", { textContent: "~$" + Math.round(total()) })), el("p", { className: "mono", textContent: t("US dollars, without shipping or taxes. Checked on 25 Dec 2026.", "En dólares, sin envío ni impuestos. Revisado el 25/12/2026.") }), el("div", { className: "bars" }));
  import("./steps.js").then(({ STEPS }) => $("#mini").replaceChildren(...STEPS().slice(1).map((s) => el("li", {}, el("a", { href: "#/build/" + s.id, textContent: s.title })))));
}
let busy = 0;
function poke(k, say) {
  const x = S.extra, now = performance.now(); $("#aliveSay").textContent = say; clearTimeout(busy); x.face = null;
  if (k === "shake") { x.shake = 1000; jolt = now; } else if (k === "stroke") S.me.pet.trigger(EV.stroke); else if (k === "loud") { x.loudT = 180; hop = now; }
  else if (k === "face") { x.face = [0, 0]; busy = setTimeout(() => (x.face = null), 3500); S.me.pet.trigger(EV.face); lean = now; }
  else if (k === "sleep") S.me.pet.react(13); else { x.gesture = EV[k]; x.gestureT = 700; }
}
let jolt = -9e9, hop = -9e9, lean = -9e9;

const v = new T.Vector3(), box = { x: 0, y: 0 };
const project = (g, at) => { v.set(...at).applyMatrix4(g.matrixWorld).project(S.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
function pose(now) {
  const { star, camera } = S, r = star.root, tall = W / H < 0.95, apart = span(0.2, 0.34) - span(0.72, 0.84), end = span(0.72, 0.84), hero = 1 - span(0.08, 0.22);
  explode(star, apart, tall ? 0.94 : 1);
  const A = tall ? { r: [0.13, -0.24, -0.06], w: 90, h: 212, x: 0, y: -0.225 } : { r: [0.12, -0.26, -0.06], w: 150, h: 104, x: 0.235, y: -0.02 };
  const B = tall ? { r: [0.92, -0.13, 0.03], w: 112, h: 268, x: 0.015, y: 0.1 } : { r: [0.36, -0.86, -0.05], w: 262, h: 142, x: 0.02, y: 0.06 };
  const C = tall ? { r: [0.06, -0.1, -0.02], w: 92, h: 168, x: 0, y: 0.05 } : { r: [0.06, -0.12, -0.02], w: 150, h: 122, x: -0.2, y: 0 };
  const mix = (f) => lerp(lerp(f(A), f(B), 1 - hero), f(C), end), k = calm() ? 0 : 1;
  const w = mix((q) => q.w), h = mix((q) => q.h), d = fit(camera, W, H, w, h), vh = 2 * d * Math.tan(camera.fov * Math.PI / 360), vw = vh * W / H;
  const bob = Math.sin(now / 1100) * 0.9 * k * (1 - apart), j = Math.max(0, 1 - (now - jolt) / 1000), hp = Math.max(0, 1 - (now - hop) / 420), ln = Math.max(0, Math.sin(Math.min(1, (now - lean) / 1500) * Math.PI));
  const m = S.extra.look && now - S.extra.lookT < 1800 ? S.extra.look : [0, 0]; box.x += (m[0] - box.x) * 0.06; box.y += (m[1] - box.y) * 0.06;
  r.rotation.set(mix((q) => q.r[0]) + box.y * 0.1 * (1 - apart), mix((q) => q.r[1]) + box.x * 0.16 * (1 - apart) + turnY, mix((q) => q.r[2]) + Math.sin(now / 38) * 0.2 * j * k);
  r.position.set(vw * mix((q) => q.x) + Math.sin(now / 27) * 5 * j * k, vh * mix((q) => q.y) + bob + Math.sin((1 - hp) * Math.PI) * 9 * (hp > 0) * k, 0); r.scale.setScalar(1 + ln * 0.14 * k);
  turnY *= 0.94; r.updateMatrixWorld(true);
  return apart;
}
let turnY = 0;

function frame(now) {
  if (!on) return; requestAnimationFrame(frame);
  const top = story.getBoundingClientRect().top; document.body.classList.toggle("past", -top > story.offsetHeight - 70); const len = story.offsetHeight - innerHeight; if (-top > story.offsetHeight + 40) { crowd(now); S.live(now); return; }
  measure(); p += (Math.min(1, Math.max(0, -top / len)) - p) * (calm() ? 1 : 0.16);
  S.live(now); if (S.ok) paint(now); overlays(); crowd(now);
}
function measure() { const w = stageBox.clientWidth, h = stageBox.clientHeight; if (w !== W || h !== H || S.fresh) { W = w; H = h; S.fresh = false; if (S.ok) { S.size(W, H); S.paper(W, H); } } }
function paint(now) {
  const { r, scene, camera, star, ink } = S, apart = pose(now), c = project(star.screen, [0, 0, 0])[0] / W;
  const go = span(0.02, 0.13);                                                     // the yellow line that turns the drawing into the real thing
  if (aim != null && now - aimT < 2600) line += (aim - line) * 0.12; else line += (c + Math.sin(now / 1900) * 0.1 * (calm() ? 0 : 1) - line) * 0.04;
  const x = lerp(line, -0.02, go) * W; r.setScissorTest(true); r.setViewport(0, 0, W, H);
  if (x > 1) {
    r.setScissor(0, 0, x, H); star.root.visible = false; r.render(scene, camera); star.root.visible = true;
    ink.draw(scene, camera, { fill: 0, alpha: 0.5, width: 1, hide: [star.front, star.back, star.screen, star.ring] }); ink.draw(scene, camera, { fill: 0, width: 1.4 });
  }
  if (x < W) { r.setScissor(Math.max(0, x), 0, W - Math.max(0, x), H); r.render(scene, camera); }
  r.setScissorTest(false);
  const y = project(star.screen, [0, 0, 0]), bar = $("#story"); bar.style.setProperty("--line", x + "px"); bar.style.setProperty("--lineOn", x > 0 && p < 0.14 ? 1 : 0);
  tags(apart);
}
function tags(apart) {
  const n = $$("#tags .tag"), ls = $$("#leads path"), cs = $$("#leads circle"), P = PIECES(), show = ease((apart - 0.7) / 0.3), tall = W / H < 0.95, at = active();
  $("#tags").style.opacity = $("#leads").style.opacity = show; if (!show) return;
  P.forEach(([k, , , a], i) => {
    const [x, y] = project(S.star[k], a), up = i === 5 ? 1 : i % 2 ? -1 : 1, right = i % 2 === 1, w = tall ? n[i].offsetWidth : 0;
    const X = tall ? (right ? W - 14 - w : 14 + w) : i === 0 ? x + 46 : x, Y = tall ? y : y + up * (i === 5 ? 120 : 70) * (i === 0 ? 0.55 : 1);
    n[i].style.transform = tall ? `translate(${right ? X : 14}px,${Y}px) translateY(-50%)` : `translate(${X}px,${Y}px) translate(${i === 0 ? "0" : "-50%"},${up > 0 ? "0" : "-100%"})`; n[i].classList.toggle("on", i === at);
    ls[i].setAttribute("d", `M${x} ${y}L${tall ? X + (right ? -6 : 6) : X} ${Y}`); cs[i].setAttribute("cx", x); cs[i].setAttribute("cy", y);
  });
}
const active = () => Math.max(0, Math.min(5, Math.floor((p - 0.36) / 0.058)));
function overlays() {
  const set = (n, o) => { n.style.opacity = o; n.style.visibility = o < 0.02 ? "hidden" : "visible"; };
  set($("#hero"), 1 - ease((p - 0.05) / 0.08)); set($("#cue"), 1 - ease(p / 0.05)); set($("#alive"), ease((p - 0.86) / 0.07));
  const a = active(), o = inside(0.34, 0.715, 0.03); $("#pieces").style.opacity = o; $("#pieces").style.visibility = o < 0.02 ? "hidden" : "visible"; $$(".piece").forEach((n, i) => n.classList.toggle("on", i === a));
}

// ── the crowd, and the two that meet ──
let cells = [], pair = [], crowdAt = 0, crowdOn = false, pairOn = false, met = 0;
function makeCells() {
  cells.forEach((c) => c.pet.free());
  const n = innerWidth < 700 ? 9 : innerWidth < 1100 ? 12 : 15, shapes = SHAPES.slice().sort(() => Math.random() - 0.5), skins = Object.keys(SKIN);
  cells = Array.from({ length: n }, (_, i) => {
    const pet = new Engine.Pet(Engine.rollCode(seed())), finish = skins[(i * 4 + Math.floor(Math.random() * 3)) % skins.length], b = miniStar({ body: shapes[i], finish, size: 160, tag: "button" }), shape = shapes[i];
    b.type = "button"; b.setAttribute("aria-label", t("Take this one home", "Llevarme este")); b.style.setProperty("--d", (Math.random() * -6).toFixed(2) + "s"); b.style.setProperty("--a", (Math.random() * 14 - 7).toFixed(1) + "deg");
    b.onclick = () => { store.set("code", pet.code); S.me.pet.code = pet.code; S.me.finish = finish; S.save(); S.setFinish?.(finish); Object.assign(body, { shape, size: 1, eye: undefined }); saveBody(); location.hash = "#/studio"; };
    return { pet, b, next: 1500 + Math.random() * 7000 };
  });
  $("#cells").replaceChildren(...cells.map((c) => c.b));
}
function makePair() {
  pair = [["sun", 77, "cat"], ["grape", 2042, "ghost"]].map(([finish, s, shape]) => { const b = miniStar({ body: shape, finish, size: 300 }); return { b, pet: new Engine.Pet(Engine.rollCode(s)) }; });
  $("#pair").replaceChildren(...pair.map((x) => x.b));
}
function crowd(now) {
  if ((!crowdOn && !pairOn) || now - crowdAt < 42) return; const ms = Math.min(90, now - crowdAt); crowdAt = now; const s = { motion: [0, 0, 1], temp: 21, battery: 0.7 };
  if (crowdOn) for (const c of cells) { if ((c.next -= ms) < 0) { c.next = 4000 + Math.random() * 9000; c.pet.react(1 + Math.floor(Math.random() * 14)); } c.pet.update(ms, s); c.pet.draw(c.b.screen); }
  if (pairOn) for (const c of pair) { c.pet.update(ms, s); c.pet.draw(c.b.screen); }
}
new IntersectionObserver((e) => (crowdOn = e[0].isIntersecting), { rootMargin: "80px" }).observe($("#cells"));
new IntersectionObserver((e) => { pairOn = e[0].isIntersecting; if (pairOn && !met) { met = 1; setTimeout(meet, 900); } }, { threshold: 0.35 }).observe($("#pair"));
function meet() { $("#pair").classList.add("near"); setTimeout(() => { pair[0].pet.meet(pair[1].pet); pair[1].pet.meet(pair[0].pet); }, 700); setTimeout(() => $("#pair").classList.remove("near"), 9000); }

let ready;
async function setup() {
  S = await getStage(); document.body.classList.toggle("no3d", !S.ok); makeCells(); makePair(); onLang(words); if (!S.ok) return;
  hands(S, stageBox, { onTurn: (dx) => (turnY += dx * 0.008) });
  stageBox.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { aim = e.clientX / W; aimT = performance.now(); } });
  $("#reroll").onclick = makeCells; $("#meetGo").onclick = meet;
}
export async function enter() { await (ready ||= setup()); if (on) return; on = true; if (S.ok) { stageBox.append(S.canvas); S.fresh = true; show(S, S.star); } requestAnimationFrame(frame); }
export function leave() { on = false; document.body.classList.remove("past"); if (S?.ok) { explode(S.star, 0); S.star.root.scale.setScalar(1); S.star.root.position.set(0, 0, 0); } }
