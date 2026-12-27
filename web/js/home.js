// The first page: a metal star under a lamp, who turns into his own blueprint, comes apart, and wakes up again.
import { $, $$, el, t, onLang, store, lang } from "./lang.js";
import { getStage, hands, T, fit, calm, EV } from "./stage.js";
import { explode, hollow, bounds, ease, lerp } from "./scene.js";
import { Engine } from "./engine.js";
import { miniStar } from "./mini.js";
import { show } from "./body.js";
import { PARTS, price, total } from "./parts.js";
import { gsap, ScrollTrigger, arrivals, balloon } from "./smooth.js";
import { OUTLINES } from "./outlines.js";
import { makeWall } from "./wall.js";
import { FX } from "./fxnames.js";
import { makeFuel } from "./fuel.js";
import { makeShelf, shelfWords, drawShelf, openStudio } from "./shelf.js";
import { makeMetal, metalWords, drawMetal } from "./metal.js";
import { quality } from "./quality.js";

let PIECES_ = [], S, on = false, W = 0, H = 0, wake = 0; const st = { p: 0, back: 0 }, story = $("#story"), stageBox = $("#homeStage"), MINT = "#3df2b0";
const PIECES = () => [
  ["front", "body", t("The body", "El cuerpo"), t("Blown up like a foil balloon. It prints in two halves, with no supports, in any plastic you like.", "Inflado como un globo metálico. Se imprime en dos mitades, sin soportes, del plástico que quieras."), [0, -29, 9]],
  ["screen", "screen", t("The face", "La cara"), t("A round touch screen. Tap him, stroke him, poke him in the eye.", "Una pantalla redonda y táctil. Tocalo, acaricialo, metele el dedo en el ojo."), [0, 19, 0]],
  ["brain", "brain", t("The brain", "El cerebro"), t("A board the size of a stamp. It clicks onto the back of the screen.", "Una placa del tamaño de una estampilla. Se enchufa atrás de la pantalla."), [0, -10, 0]],
  ["camera", "camera", t("The eye", "El ojo"), t("Finds your face and reads five hand signs. The pictures never leave the chip.", "Encuentra tu cara y lee cinco señas con la mano. Las imágenes nunca salen del chip."), [0, 4, 3]],
  ["battery", "battery", t("The heart", "El corazón"), t("A 500 mAh battery that charges through the USB-C port.", "Una batería de 500 mAh que se carga por el puerto USB-C."), [-4, -12, 0]],
  ["back", null, t("Your name", "Tu nombre"), t("The back closes with four screws, and carries whatever you want to engrave.", "La tapa cierra con cuatro tornillos y lleva grabado lo que quieras."), [33, 11, -4]],
];
const POKES = () => [
  ["shake", t("Shake him", "Sacudilo"), t("The camera sees the room spin.", "La cámara ve girar todo.")], ["stroke", t("Stroke him", "Acaricialo"), t("Touch screen.", "Pantalla táctil.")], ["loud", t("Shout", "Gritale"), t("The microphone jumps.", "El micrófono pega un salto.")],
  ["face", t("Come closer", "Acercate"), t("The camera found a face.", "La cámara encontró una cara.")], ["like", t("Thumbs up", "Pulgar arriba"), t("The camera reads your hand, and he shows you his battery.", "La cámara te lee la mano, y él te muestra la batería.")], ["plug", t("Plug him in", "Enchufalo"), t("He fills up in front of you. Red is hungry, green is full.", "Se llena delante tuyo. Rojo es hambre, verde es panza llena.")], ["peace", t("Peace", "Dedos en V"), t("The camera reads your hand.", "La cámara te lee la mano.")], ["dislike", t("Thumbs down", "Pulgar abajo"), t("The camera reads your hand. He takes it personally.", "La cámara te lee la mano. Se lo toma personal.")],
  ["walk", t("Go for a walk", "Salí a caminar"), t("With the optional motion sensor he counts your steps, and throws a party every thousand.", "Con el sensor de movimiento, que es opcional, cuenta tus pasos y hace una fiesta cada mil.")], ["sleep", t("Ignore him", "Ignoralo"), t("He dozes off when nobody pays attention.", "Se duerme si nadie le da bola.")],
];
const p$ = (a, b) => ease((st.p - a) / (b - a)), num = (n) => n.toLocaleString(lang === "es" ? "es-AR" : "en-US");

// ── words ──
function words() {
  PIECES_ = PIECES();
  $("#pieces").replaceChildren(...PIECES().map(([, , a, b], i) => el("div", { className: "piece" }, el("b", { className: "mono", textContent: `${i + 1} / 6` }), el("h2", { textContent: a }), el("p", { textContent: b }))));
  $("#tags").replaceChildren(...PIECES().map(([, , a]) => el("span", { className: "tag" }, a)));
  $("#leads").innerHTML = `<g id="dims"></g>` + PIECES().map(() => "<path class='lead-line'/><circle r='3.500'/>").join("");
  $("#pokes").replaceChildren(...POKES().map(([k, a, b]) => el("button", { type: "button", className: "poke", textContent: a, onclick: () => poke(k, b) })), el("a", { className: "poke all", href: "#/studio/all", textContent: t("Everything he does", "Todo lo que hace") + " →" }));
  $("#rares").replaceChildren(...FX().slice(1).map((n, i) => el("button", { type: "button", className: "poke", textContent: n, onclick: () => { S.extra.walk = false; S.me.pet.fx(i + 1, 5); $("#aliveSay").textContent = t("He does this by himself every few minutes.", "Hace esto solo, cada unos minutos."); } })));
  $("#aliveSay").textContent = t("Touch him, or try one of these.", "Tocalo, o probá con esto.");
  $("#stamp").replaceChildren("STARGOTCHI, REV A", el("br"), t("All in millimetres", "Todo en milímetros"));
  $("#receipt").replaceChildren(el("tbody", {}, ...PARTS.map((x) => el("tr", {}, el("td", { textContent: t(x.en, x.es) }), el("td", { textContent: price(x) }))))); $("#receipt").append(el("caption", { textContent: t("US dollars, without shipping or taxes. Checked on 25 December 2026.", "En dólares, sin envío ni impuestos. Revisado el 25 de diciembre de 2026.") }));
  metalWords(); shelfWords(); told = {};
  import("./steps.js").then(({ STEPS }) => $("#mini").replaceChildren(...STEPS().slice(1, -2).map((s) => el("li", {}, el("a", { href: "#/build/" + s.id, textContent: s.title })))));
}
let busy = 0, jolt = -9e9, hop = -9e9, lean = -9e9;
function poke(k, say) {
  const x = S.extra, now = performance.now(); $("#aliveSay").textContent = say; clearTimeout(busy); gsap.killTweensOf(x); x.power = 0; x.battery = 0.8; x.face = null; x.walk = k === "walk";
  if (k === "shake") { x.shake = 1000; jolt = now; } else if (k === "stroke") S.me.pet.trigger(EV.stroke); else if (k === "loud") { x.loudT = 180; hop = now; }
  else if (k === "face") { x.face = [0, 0]; busy = setTimeout(() => (x.face = null), 3500); S.me.pet.trigger(EV.face); lean = now; }
  else if (k === "walk") busy = setTimeout(() => (x.walk = false), 9000); else if (k === "plug") { x.battery = 0.12; x.power = 1; x.fill = false; const up = gsap.to(x, { battery: 1, duration: 7, delay: 0.6, ease: "none" }); busy = setTimeout(() => { up.kill(); x.power = 0; x.battery = 0.8; }, 10500); } else if (k === "sleep") S.me.pet.react(13); else { x.gesture = EV[k]; x.gestureT = 700; }
}

// ── the star ──
const v = new T.Vector3(), box = { x: 0, y: 0 }; let turnY = 0;
const project = (g, at) => { v.set(...at).applyMatrix4(g.matrixWorld).project(S.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const active = () => Math.max(0, Math.min(5, Math.floor((st.p - 0.45) / 0.055)));
function pose(now) {
  const { star, camera } = S, r = star.root, tall = W / H < 0.95, flat = p$(0.06, 0.2), apart = p$(0.35, 0.46) - p$(0.79, 0.88), out = p$(0.35, 0.44), end = p$(0.79, 0.88);
  explode(star, apart, tall ? 0.94 : 1);
  const A = tall ? { r: [0.1, -0.32, -0.05], w: 88, h: 176, x: 0, y: 0.09 } : { r: [0.1, -0.36, -0.06], w: 150, h: 138, x: 0, y: 0.075 };
  const F = tall ? { r: [0, 0, 0], w: 112, h: 190, x: 0.03, y: 0.03 } : { r: [0, 0, 0], w: 170, h: 122, x: 0, y: -0.01 };
  const B = tall ? { r: [0.92, -0.13, 0.03], w: 112, h: 268, x: 0.015, y: 0.12 } : { r: [0.36, -0.86, -0.05], w: 262, h: 172, x: 0.015, y: 0.1 };
  const C = tall ? { r: [0.06, -0.1, -0.02], w: 92, h: 214, x: 0, y: 0.2 } : { r: [0.06, 0.16, -0.02], w: 150, h: 120, x: -0.22, y: -0.01 };
  const mix = (f) => lerp(lerp(lerp(lerp(f(A), f(F), flat), f(B), out), f(C), end), f(A), st.back), k = calm() ? 0 : 1, free = 1 - flat + end;
  const d = fit(camera, W, H, mix((q) => q.w), mix((q) => q.h)), vh = 2 * d * Math.tan(camera.fov * Math.PI / 360), vw = vh * W / H;
  const bob = Math.sin(now / 1100) * 0.9 * k * free, j = Math.max(0, 1 - (now - jolt) / 1000), hp = Math.max(0, 1 - (now - hop) / 420), ln = Math.max(0, Math.sin(Math.min(1, (now - lean) / 1500) * Math.PI)), step = S.extra.walk ? Math.abs(Math.sin(now / 1000 * 5.8)) : 0;
  const m = S.extra.look && now - S.extra.lookT < 1800 ? S.extra.look : [0, 0]; box.x += ((m[0] || 0) - box.x) * 0.06; box.y += ((m[1] || 0) - box.y) * 0.06;
  r.rotation.set(mix((q) => q.r[0]) + box.y * 0.12 * free, mix((q) => q.r[1]) + box.x * 0.26 * free + turnY + (1 - wake) * 1.1, mix((q) => q.r[2]) + Math.sin(now / 38) * 0.2 * j * k + (S.extra.walk ? Math.sin(now / 1000 * 5.8) * 0.07 * k : 0));
  r.position.set(vw * mix((q) => q.x) + Math.sin(now / 27) * 5 * j * k, vh * mix((q) => q.y) + bob + step * 5 * k + Math.sin((1 - hp) * Math.PI) * 9 * (hp > 0) * k, 0); r.scale.setScalar((1 + ln * 0.14 * k) * lerp(0.86, 1, wake));
  turnY *= 0.94; r.updateMatrixWorld(true); hollow(star, apart < 0.001); return apart;
}
function measure() { const w = stageBox.clientWidth, h = stageBox.clientHeight; if (w !== W || h !== H || S.fresh) { W = w; H = h; S.fresh = false; if (S.ok) { S.size(W, H); S.paper(null); S.r.setClearAlpha(0); } } }
let eyesOnly, eyesCopy, told = {}, put = {};
/** Changes a style only when it really changes. */
const style = (n, k, v) => { const id = n.id + k; if (put[id] !== v) { put[id] = v; n.style[k] = v; } };
function paint(now) {
  const { r, scene, camera, star, ink } = S, apart = pose(now), tilt = H * 0.16, x1 = lerp(-tilt - 9, W + tilt + 9, p$(0.12, 0.24)), x0 = lerp(-tilt - 9, W + tilt + 9, p$(0.86, 0.94));      // blueprint between x0 and x1
  const paper = x1 > -tilt && x0 < W + tilt, real = x1 < W + tilt || x0 > -tilt, area = bounds(star, camera, W, H);
  style($("#plan"), "clipPath", !paper ? "inset(100%)" : !real ? "none" : `polygon(${x0 + tilt}px 0, ${x1 + tilt}px 0, ${x1 - tilt}px 100%, ${x0 - tilt}px 100%)`);
  r.setViewport(0, 0, W, H); r.setScissorTest(false); r.setRenderTarget(null); r.setClearAlpha(0); r.clear(); r.setScissorTest(true);
  if (real) { const [x, y, w, h] = area, a = paper && x0 <= -tilt ? Math.max(x, x1 - tilt) : x, b = paper && x1 >= W + tilt ? Math.min(x + w, x0 + tilt) : x + w; if (b > a) { r.setScissor(a, y, b - a, h); r.render(scene, camera); } }      // first the real one, then the drawing, cut by the same slanted edge (in the ink's shader)
  if (paper) blue(real ? [x0, x1, tilt] : null);
  r.setScissorTest(false);
  const line = x1 > -tilt && x1 < W + tilt ? x1 : x0 > -tilt && x0 < W + tilt ? x0 : null, scan = $("#scan"); style(scan, "opacity", line == null ? 0 : 1); if (line != null) style(scan, "transform", `translateX(${line}px) skewX(${-Math.atan2(2 * tilt, H) * 180 / Math.PI}deg)`);
  dims(p$(0.2, 0.28) - p$(0.33, 0.37)); tags(apart);
  function blue(cut) {
    r.setScissor(...area); const hot = p$(0.44, 0.47) - p$(0.78, 0.8) > 0.5 ? [].concat(star[PIECES_[active()][0]] || [], active() === 5 ? star.screws : [], active() === 3 ? star.ribbon : []) : [];
    ink.draw(scene, camera, { ink: "#ffffff", base: "#2c5df0", dim: "#1c48cf", hot: MINT, hotOnes: hot, width: 1.35, cut, W, H, area });
    if (star.face.visible) { eyesOnly ||= new T.Scene(); eyesCopy ||= (() => { const m = new T.Mesh(star.face.geometry, star.face.material); m.matrixAutoUpdate = false; eyesOnly.add(m); return m; })(); }
    if (apart < 0.02 && !cut) { eyesCopy.matrix.copy(star.face.matrixWorld); const a = r.autoClear; r.autoClear = false; r.clearDepth(); r.render(eyesOnly, camera); r.autoClear = a; }
  }
}
function dims(o) {
  const g = $("#dims"); style(g, "opacity", o); if (o < 0.02) return; const s = S.star.settings, R = S.star.root, P = (x, y) => project(R, [x, y, 0]), q = o;
  const [ax, ay] = P(s.x0, s.y0 - 9), [bx] = P(s.x1, 0), [cx, cy] = P(s.x0 - 11, s.y0), [, dy] = P(0, s.y1), [ex, ey] = P(s.lit / 2 * 0.72, s.lit / 2 * 0.72), [fx, fy] = P(s.lens[0] - 2.4, s.lens[1] + 2.4), mx = (ax + bx) / 2, my = (cy + dy) / 2, tall = W / H < 0.95, k = tall ? 30 : 74;
  const tick = (x, y, up) => (up ? `M${x - 7} ${y}h14` : `M${x} ${y - 7}v14`);
  const drawing = `<path d="M${mx - (mx - ax) * q} ${ay}H${mx + (bx - mx) * q}${tick(ax, ay)}${tick(bx, ay)}M${cx} ${my + (cy - my) * q}V${my - (my - dy) * q}${tick(cx, cy, 1)}${tick(cx, dy, 1)}"/><path class="thin" d="M${ex} ${ey}l${k * q} ${-k * q}h${k * q}M${fx} ${fy}l${-k * 0.8 * q} ${-k * 0.5 * q}h${-k * q}"/>
    <text x="${mx}" y="${ay + 24}" text-anchor="middle">${OUTLINES.star.size[0].toFixed(1)}</text><text x="${cx - 12}" y="${my}" text-anchor="middle" transform="rotate(-90 ${cx - 12} ${my})">${OUTLINES.star.size[1].toFixed(1)}</text><text x="${ex + k * q}" y="${ey - k * q - 9}">⌀ ${s.lit}</text><text x="${fx - k * 0.8 * q}" y="${fy - k * 0.5 * q - 9}" text-anchor="end">${t("camera", "cámara")}</text>`; if (told.dims !== drawing) g.innerHTML = told.dims = drawing;
}
function tags(apart) {
  const show = ease((apart - 0.7) / 0.3), tall = W / H < 0.95, at = active(); if (told.tags === show && !show) return; told.tags = show;
  const n = $$("#tags .tag"), ls = $$("#leads .lead-line"), cs = $$("#leads circle"); $("#tags").style.opacity = show; [...ls, ...cs].forEach((x) => (x.style.opacity = show)); if (!show) return;
  PIECES_.forEach(([k, , , , a], i) => {
    const [x, y] = project(S.star[k], a), up = i === 5 ? 1 : i % 2 ? -1 : 1, right = i % 2 === 1, w = tall ? n[i].offsetWidth : 0;
    const X = tall ? (right ? W - 14 - w : 14 + w) : i === 0 ? x + 46 : x, Y = tall ? y : y + up * (i === 5 ? 120 : 70) * (i === 0 ? 0.55 : 1);
    n[i].style.transform = tall ? `translate(${right ? X : 14}px,${Y}px) translateY(-50%)` : `translate(${X}px,${Y}px) translate(${i === 0 ? "0" : "-50%"},${up > 0 ? "0" : "-100%"})`; n[i].classList.toggle("on", i === at);
    ls[i].setAttribute("d", `M${x} ${y}L${tall ? X + (right ? -6 : 6) : X} ${Y}`); cs[i].setAttribute("cx", x); cs[i].setAttribute("cy", y);
  });
}
let shown = -1; const air = { x: 1, y: 1, o: 1 };                                 // air: how full the big name is
function overlays() {
  const set = (n, o) => { style(n, "opacity", o); style(n, "visibility", o < 0.02 ? "hidden" : "visible"); }, a = active(), o = p$(0.44, 0.47) - p$(0.775, 0.8);
  set($("#hero"), 1 - p$(0.05, 0.12)); set($("#cue"), (1 - p$(0.01, 0.05)) * wake); set($("#alive"), p$(0.93, 0.97)); set($("#pieces"), o); set($("#till"), o); set($("#stamp"), p$(0.2, 0.26) * (W < 700 ? 1 - p$(0.33, 0.36) : 1));
  const g = $("#giant"); style(g, "transform", `translate(-50%,-50%) scale(${(1 + 0.12 * p$(0, 0.12) * (1 - st.back)) * air.x},${air.y})`); style(g, "opacity", Math.max(1 - p$(0.7, 0.72), st.back) * air.o);
  if (a !== shown || !told.piece) { shown = a; told.piece = 1; $$(".piece").forEach((n, i) => n.classList.toggle("on", i === a)); let sum = 0; PIECES_.slice(0, a + 1).forEach(([, id]) => (sum += PARTS.find((x) => x.id === id)?.price || 0)); const old = +$("#till").dataset.v || 0, q = { v: old }; $("#till").dataset.v = sum; gsap.to(q, { v: sum, duration: 0.5, onUpdate: () => ($("#till").textContent = "$" + Math.round(q.v)) }); }
}

// ── everything that moves, once per frame ──
let fuel, fuelOn = false, wall, wallOn = false, pairOn = false, shelfOn = false, bandsOn = false, pair = [], met = 0, lastPair = 0, odd = 0;
function frame(now) {
  if (!on) return; requestAnimationFrame(frame);
  const y = story.getBoundingClientRect().bottom, seen = y > 0, draw = seen && !(quality.level > 2 && (odd ^= 1)); document.body.classList.toggle("past", y < 70);
  S.live(now, draw); if (seen) { measure(); if (S.ok && draw && !S.lost) paint(now); overlays(); }
  if (wallOn) wall?.draw(now, scrollY); if (fuelOn) fuel.draw(now); if (shelfOn) drawShelf(now); if (bandsOn) drawMetal(now, S.me.pet);
  if (pairOn && now - lastPair > 40) { const ms = Math.min(90, now - lastPair); lastPair = now; for (const c of pair) { c.pet.update(ms, { motion: [0, 0, 1], temp: 21, battery: 0.7 }); c.pet.draw(c.b.screen); } }
}

function makePair() {
  pair = [["gold", 24610, "cat"], ["chrome", 16433, "ghost"]].map(([finish, look, shape]) => { const b = miniStar({ body: shape, finish, size: 280 }); return { b, pet: new Engine.Pet(Engine.lookCode(look)) }; });
  $("#pair").replaceChildren(...pair.map((x) => x.b));
}
function meet() { $("#pair").classList.add("near"); setTimeout(() => { pair[0].pet.meet(pair[1].pet); pair[1].pet.meet(pair[0].pet); }, 700); setTimeout(() => $("#pair").classList.remove("near"), 9000); }

// ── the first seconds: the lamp comes on, he opens his eyes ──
function intro() {
  const h = $("#title"), done = () => { wake = 1; }; if (calm() || store.get("seen") === "1" && scrollY > 40) { done(); return; }
  if (performance.now() > 1500) { const w = { v: 0 }; gsap.to(w, { v: 1, duration: 1.7, ease: "power3.out", onUpdate: () => (wake = w.v), onComplete: done }); S.me.pet.react(4); return; }   // a slow connection: the words have been read already, so only he comes in
  store.set("seen", "1"); S.me.pet.react(13); $("#stick").classList.add("asleep"); const w = { v: 0 };
  const tl = gsap.timeline({ onComplete: done }).to(".beam,.floor", { opacity: 1, duration: 0.9, ease: "power1.inOut" }, 0.15).to(w, { v: 1, duration: 1.7, ease: "power3.out", onUpdate: () => (wake = w.v) }, 0.25)
    .fromTo(air, { x: 0.36, y: 0.9, o: 0 }, { x: 1, y: 1, o: 1, duration: 1.7, ease: "elastic.out(1,.55)" }, 0.55).from(".hero .side > *", { y: 26, opacity: 0, stagger: 0.1 }, 1.15).from("#top > *", { y: -18, opacity: 0, stagger: 0.04, clearProps: "all" }, 1.2).add(() => { $("#stick").classList.remove("asleep"); S.me.pet.react(4); }, 1.2);
  h.style.visibility = "hidden"; tl.add(() => { h.style.visibility = ""; balloon(h); }, 1); const skip = () => { tl.timeScale(6); off(); }, off = () => ["pointerdown", "wheel", "keydown", "touchstart"].forEach((e) => removeEventListener(e, skip)); ["pointerdown", "wheel", "keydown", "touchstart"].forEach((e) => addEventListener(e, skip, { passive: true, once: true }));
}

/** For tools/film.py: one frame of the story at a chosen moment, so it can be filmed. */
window.sgHome = { st, hold() { on = false; wake = 1; triggers.forEach((x) => x.kill?.()); triggers = []; }, shot(now, p, back = 0) { st.p = p; st.back = back; measure(); S.live(now); paint(now); overlays(); }, get S() { return S; } };
let ready, triggers = [];
const watch = (n, f, o) => new IntersectionObserver((e) => f(e.at(-1).isIntersecting), o).observe(n);
async function setup() {
  S = await getStage(); document.body.classList.toggle("no3d", !S.ok); makeShelf((f) => { S.me.finish = f; S.setFinish?.(f); S.save(); }); makeMetal(); makePair(); onLang(words); makeWall($("#wallCanvas")).then((w) => (wall = w));
  $("#reroll").onclick = () => wall?.shuffle(); $("#meetGo").onclick = meet;
  watch($("#wall"), (v) => (wallOn = v), { rootMargin: "60px" }); watch($("#shelf"), (v) => (shelfOn = v), { rootMargin: "100px" }); watch($("#metal"), (v) => (bandsOn = v), { rootMargin: "100px" }); watch($("#wall"), (v) => v && S.ok && openStudio(), { rootMargin: "120% 0px" });
  watch($("#fuel"), (v) => { fuelOn = v; if (v) fuel ||= makeFuel(); }, { rootMargin: "200px" }); watch($("#pair"), (v) => { pairOn = v; if (v && !met) { met = 1; setTimeout(meet, 1100); } }, { threshold: 0.35 });
  if (!S.ok) { wake = 1; const b = miniStar({ size: 360 }); stageBox.append(b); b.ready.then(() => { S.eyes.className = "eyes"; S.eyes.style.cssText = b.screen.style.cssText; b.screen.replaceWith(S.eyes); }); return; } hands(S, stageBox, { onTurn: (dx) => (turnY += dx * 0.008) });
}
function tie() {
  const T0 = (o) => triggers.push(o);
  const a = gsap.to(st, { p: 1, ease: "none", scrollTrigger: { trigger: story, start: "top top", end: "bottom bottom", scrub: calm() ? true : 0.5 } }); T0(a.scrollTrigger); T0(a);
  const q = { n: 0 }, c = gsap.to(q, { n: Engine.PALETTES * Engine.FACES * Engine.EXTRAS, duration: 2.6, ease: "power4.out", scrollTrigger: { trigger: "#wall h2", start: "top 85%", once: true }, onUpdate: () => ($("#count").textContent = num(Math.round(q.n))) }); T0(c.scrollTrigger);
  const mm = gsap.matchMedia(); T0({ kill: () => mm.revert() });
  mm.add("(min-width: 861px)", () => { const rail = $("#rail"), far = () => rail.scrollWidth - innerWidth; gsap.to(rail, { x: () => -far(), ease: "none", scrollTrigger: { trigger: "#shelf", start: "top top", end: () => "+=" + far(), pin: true, scrub: calm() ? true : 0.6, invalidateOnRefresh: true, anticipatePin: 1 } }); });
  const b = gsap.fromTo("#sumBig", { scaleX: 0.36, transformOrigin: "0 50%" }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: "#cost", start: "top 90%", end: "top 20%", scrub: calm() ? true : 0.7 } }); T0(b.scrollTrigger); T0(b);
  $("#sumBig").textContent = "$" + Math.round(total());
}
export async function enter() {
  await (ready ||= setup()); if (on) return; on = true; if (S.ok) { stageBox.append(S.canvas); S.fresh = true; show(S, S.star); }
  tie(); arrivals($("main[data-view=home]")); if (!wake) intro(); requestAnimationFrame(frame); setTimeout(() => ScrollTrigger.refresh(), 60);
}
export function leave() { on = false; wake = 1; triggers.forEach((x) => x.kill?.()); triggers = []; S.extra.walk = false; document.body.classList.remove("past"); if (S?.ok) { explode(S.star, 0); S.star.root.scale.setScalar(1); S.star.root.position.set(0, 0, 0); } }
