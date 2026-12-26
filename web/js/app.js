// "My star": what the installed app opens. His battery, his mood, his face and his settings, over Bluetooth.
import { $, $$, el, t, lang, onLang, store, toast } from "./lang.js";
import { getStage, hands, fit, calm } from "./stage.js";
import { explode, FINISHES } from "./scene.js";
import { Engine as P } from "./engine.js";
import { me as body, show, frameOf, build, plain } from "./body.js";
import { miniStar, seed, SKIN } from "./mini.js";
import * as air from "./air.js";

let S, on = false, W = 0, H = 0, turnY = 0, star = null, mode = "off", code0 = "", asking = null, lookX = 0; const stage = $("#appStage"), desk = $("#appDesk"), num = (n) => (+n || 0).toLocaleString(lang === "es" ? "es-AR" : "en-US");
const MOOD = () => ({ nothing: t("looking around", "mirando por ahí"), dizzy: t("dizzy", "mareado"), shiver: t("cold", "con frío"), startled: t("startled", "asustado"), happy: t("happy", "contento"), love: t("in love", "enamorado"), angry: t("angry", "enojado"), sad: t("sad", "triste"), laugh: t("laughing", "riéndose"), wink: t("winking", "guiñando"), party: t("partying", "de fiesta"), cool: t("cool", "canchero"), shy: t("shy", "tímido"), yawn: t("yawning", "bostezando"), curious: t("curious", "curioso"), battery: t("checking his battery", "mirándose la batería") });
const say = (tag, h, c = "") => { const n = el(tag, { className: c }); n.innerHTML = h; return n; }, still = () => star?.asleep;

// ── a star made of nothing, to see how the page works without having one ──
const ghost = {
  born() { return { version: "demo", board: "camera", name: "Demo", dna: S.me.pet.code, battery: 64, power: 0, mood: "nothing", asleep: 0, joy: 62, steps: 2318, friends: 3, phones: 1, set: { shake: 0.75, loud: 0.55, cold: 10, doze: 30, sleep: 75, bright: 90 }, on: { camera: 1, meet: 1, motor: 1 }, has: { camera: 1, motion: 1, temp: 0, touch: 1, mic: 1, motor: 1 } }; },
  tick() { const p = S.me.pet; star.mood = P.REACTIONS[p.reaction]; star.asleep = p.asleep === 2 ? 1 : 0; if (star.power) star.battery = Math.min(100, star.battery + 1); if (star.battery >= 100 && star.power === 1) star.power = 2; paint(); },
};
/** Everything the page asks of him goes through here, so the pretend one can answer too. */
async function tellHim(line) {
  if (mode === "demo") { const [c, a] = [line.split(" ")[0], line.split(" ").slice(1).join(" ")], p = S.me.pet; if (c === "do") p.react(P.REACTIONS.indexOf(a)); if (c === "battery") p.react(15); if (c === "fx") p.fx(1 + Math.floor(Math.random() * (P.FX - 1))); if (c === "dna") { p.code = a; p.react(4); star.dna = a; } if (c === "roll") { p.code = star.dna = P.rollCode(seed()); p.react(4); } if (c === "name") star.name = a; return "OK"; }
  try { return await air.send(line); } catch (e) { toast(e.message === "gone" || e.message === "quiet" ? t("He's not answering. Is he close?", "No contesta. ¿Está cerca?") : t("He didn't like that: ", "No le gustó: ") + e.message); throw e; }
}
const fresh = async () => { star = await air.all(); wear(star.dna); draw(); };
function wear(code) { if (code && P.valid(code) && S.me.pet.code !== code) S.me.pet.code = code; }

// ── connecting ──
const stepSay = () => ({ look: t("Looking for him…", "Buscándolo…"), join: t("Saying hello…", "Saludándolo…"), touch: t("Touch his face, so he knows it's you.", "Tocale la cara, así sabe que sos vos."), digits: t("Type the six numbers on his screen.", "Escribí los seis números que muestra en la pantalla.") });
async function connect() {
  const out = $("#appStep"); const step = (k) => { if (out) out.textContent = stepSay()[k]; };
  try {
    $("#appGo").disabled = true;
    await air.connect({ step, digits: () => { step("digits"); return new Promise((ok, no) => { const i = el("input", { type: "text", inputMode: "numeric", autocomplete: "one-time-code", maxLength: 7, className: "six", placeholder: "000 000" }); i.setAttribute("aria-label", stepSay().digits); i.oninput = () => { if (i.value.replace(/\D/g, "").length === 6) { i.disabled = true; asking = null; ok(i.value); } }; $("#appSix").replaceChildren(i); i.focus(); asking = no; }); } });
    mode = "on"; await fresh(); S.me.pet.react(4); toast(t(`Connected to ${star.name}`, `Conectado con ${star.name}`));
  } catch (e) {
    asking = null; const m = { digits: t("Those aren't the numbers. Try again.", "No son esos números. Probá de nuevo."), far: t("I found him but couldn't reach him. Bring him closer.", "Lo encontré pero no llego. Acercalo."), fake: t("Something is getting in between. Try somewhere else.", "Hay algo en el medio. Probá en otro lado."), gone: t("He went away in the middle. Try again.", "Se fue en el medio. Probá de nuevo.") }[e.message];
    air.leave(); draw(); if (e.name !== "NotFoundError") toast(m || t("It didn't work. Is he awake and close?", "No funcionó. ¿Está despierto y cerca?"));
  }
}
let ghostClock; function demo() { mode = "demo"; star = ghost.born(); clearInterval(ghostClock); ghostClock = setInterval(() => on && mode === "demo" && ghost.tick(), 700); S.me.pet.react(15); draw(); }
function bye() { clearInterval(ghostClock); if (mode === "on") air.leave(); mode = "off"; star = null; if (code0) wear(code0); draw(); }

// ── putting the app on the phone ──
let prompt = null; addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt = e; if (on) draw(); }); addEventListener("appinstalled", () => { prompt = null; store.set("installed", "1"); if (on) draw(); });
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone, apple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function installCard() {
  if (standalone()) return null;
  return el("section", { className: "slip" }, el("h3", { textContent: t("Keep him on your phone", "Tenelo en el teléfono") }), el("p", { textContent: t("This page installs like an app, with its own icon. The manual and the faces work without internet.", "Esta página se instala como una app, con su ícono. El manual y las caras andan sin internet.") }),
    prompt ? el("p", { className: "go" }, el("button", { type: "button", className: "btn m", textContent: t("Install the app", "Instalar la app"), onclick: async () => { const p = prompt; prompt = null; p.prompt(); await p.userChoice.catch(() => {}); draw(); } }))
      : apple() ? say("p", t("In Safari, press <b>Share</b> and then <b>Add to Home Screen</b>.", "En Safari, tocá <b>Compartir</b> y después <b>Agregar a inicio</b>."), "how") : say("p", t("Open your browser's menu and choose <b>Install app</b> or <b>Add to Home screen</b>.", "Abrí el menú del navegador y elegí <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>."), "how"));
}

// ── the page ──
const tile = (id, name) => el("div", {}, el("b", { id }), el("span", { textContent: name }));
const flip = (key, name, small) => { const c = el("input", { type: "checkbox", checked: !!star.on[key] }); c.onchange = () => tellHim(`${key} ${c.checked ? "on" : "off"}`).then(() => (star.on[key] = +c.checked)).catch(() => (c.checked = !c.checked)); return el("label", { className: "sense" }, c, el("span", {}, el("b", { textContent: name }), el("small", { textContent: small }))); };
const dial = (key, name, lo, hi, step, show) => { const o = el("span", { textContent: show(star.set[key]) }), i = el("input", { type: "range", min: lo, max: hi, step, value: star.set[key] }); i.setAttribute("aria-label", name); i.oninput = () => (o.textContent = show(+i.value)); i.onchange = () => tellHim(`set ${key} ${i.value}`).then(() => (star.set[key] = +i.value)).catch(() => {}); return el("label", { className: "sl" }, el("span", { textContent: name }), o, i); };
const chips = (list) => el("div", { className: "chips" }, ...list.map(([a, f]) => el("button", { type: "button", textContent: a, onclick: f })));
function off() {
  const go = el("button", { type: "button", id: "appGo", className: "btn m", textContent: store.get("star") ? t("Connect", "Conectar") : t("Connect my star", "Conectar mi estrella"), onclick: connect });
  return [el("h1", { textContent: t("My star", "Mi estrella") }), el("p", { className: "lead", textContent: t("See how much battery he has left, how he feels and how far he has walked. Change his face without a cable.", "Mirá cuánta batería le queda, cómo se siente y cuánto caminó. Cambiale la cara sin cable.") }),
    air.can() ? el("p", { className: "go" }, go, el("button", { type: "button", className: "btn o", textContent: t("Try it without one", "Probar sin tener una"), onclick: demo }))
      : el("div", {}, el("div", { className: "note care" }, el("b", { textContent: t("Not on this browser", "En este navegador no") }), el("p", { textContent: apple() ? t("Apple doesn't let web pages use Bluetooth on the iPhone. The rest of the app works. To connect, use Chrome on Android or on a computer.", "Apple no deja que las páginas usen Bluetooth en el iPhone. El resto de la app funciona. Para conectarlo, usá Chrome en Android o en una computadora.") : t("To connect to him, open this page in Chrome or Edge.", "Para conectarte, abrí esta página en Chrome o Edge.") })), el("p", { className: "go" }, el("button", { type: "button", className: "btn m", textContent: t("Try it without one", "Probar sin tener una"), onclick: demo }))),
    el("p", { className: "mono", id: "appStep", role: "status" }), el("div", { id: "appSix" }),
    installCard(),
    el("section", { className: "slip" }, el("h3", { textContent: t("How linking works", "Cómo se vincula") }), el("ol", { className: "does" }, ...[t("Switch him on and keep him within a metre.", "Prendelo y tenelo a menos de un metro."), t("Press Connect and choose him from the list.", "Tocá Conectar y elegilo en la lista."), t("Touch his face. He shows six numbers: type them here.", "Tocale la cara. Muestra seis números: escribilos acá.")].map((x) => el("li", { textContent: x }))), el("p", { className: "fine", textContent: t("Only the first time. After that he knows this phone, and nobody else can change him. Nothing goes through the internet.", "Solo la primera vez. Después ya conoce este teléfono, y nadie más puede cambiarlo. Nada pasa por internet.") }))];
}
function inside() {
  const kiss = [[t("Send a kiss", "Mandarle un beso"), () => tellHim("do love")], [t("Party", "Fiesta"), () => tellHim("do party")], [t("Show the battery", "Mostrar la batería"), () => tellHim("battery")], [t("Something rare", "Algo raro"), () => tellHim("fx " + ["rainbow", "galaxy", "hypno", "matrix", "disco", "fire", "stars", "glitch"][Math.floor(Math.random() * 8)])]], name = el("input", { type: "text", maxLength: 16, value: star.name, autocomplete: "off" }); name.onchange = () => { const v = name.value.trim(); if (v) tellHim("name " + v).then(() => { star.name = v; paint(); }).catch(() => {}); };
  return [mode === "demo" && el("div", { className: "note" }, el("b", { textContent: t("Pretending", "De mentira") }), el("p", { textContent: t("There is no star here. It's the same program, so everything answers like a real one.", "Acá no hay ninguna estrella. Es el mismo programa, así que todo contesta como una de verdad.") }), chips([[star.power ? t("Unplug him", "Desenchufarlo") : t("Plug him in", "Enchufarlo"), () => { star.power = star.power ? 0 : 1; draw(); }]])),
    el("h1", { id: "appName" }), el("p", { className: "mood", id: "appMood", role: "status" }),
    el("div", { className: "stats four" }, tile("sBattery", t("battery", "batería")), tile("sSteps", t("steps", "pasos")), tile("sFriends", t("friends", "amigos")), tile("sJoy", t("happiness", "alegría"))),
    chips(kiss.map(([a, f]) => [a, () => f().catch(() => {})])),
    el("h3", { textContent: t("His face", "La cara") }), el("p", { className: "fine", textContent: t("Design one in Your pet or pick one in Eyes, and send it to him.", "Diseñá una en Tu mascota o elegí una en Ojos, y mandásela.") }),
    el("div", { className: "faces" }, ...[[code0, t("Send the one I designed", "Mandarle la que diseñé")], [star.dna, t("The one he has", "La que tiene")]].filter(([c], i, a) => c && (i === 0 ? c !== a[1][0] : true)).map(([c, n]) => { const v = el("canvas", { width: 200, height: 200 }), p = new P.Pet(c, 4); p.rare = 0; for (let k = 0; k < 40; k++) p.update(33, { motion: [0, 0, 1] }); p.draw(v); p.free(); const now = c === star.dna; return el("button", { type: "button", disabled: now, onclick: () => tellHim("dna " + c).then(() => { star.dna = c; wear(c); S.me.pet.react(4); draw(); }).catch(() => {}) }, v, el("span", { textContent: now ? t("The one he has", "La que tiene") : n })); }),
      el("button", { type: "button", className: "dice", onclick: () => tellHim("roll").then(async () => { if (mode === "on") await fresh(); else draw(); }).catch(() => {}) }, el("i", { textContent: "?" }), el("span", { textContent: t("A surprise", "Una sorpresa") }))),
    el("p", { className: "go" }, el("a", { className: "btn o", href: "#/studio", textContent: t("Your pet", "Tu mascota") }), el("a", { className: "btn o", href: "#/eyes", textContent: t("Eyes", "Ojos") })),
    el("h3", { textContent: t("How he is", "Cómo es") }), el("label", { className: "field" }, t("Name", "Nombre"), name),
    dial("bright", t("Brightness", "Brillo"), 5, 100, 5, (v) => v + " %"), dial("loud", t("How loud before he jumps", "Cuánto ruido lo asusta"), 0.1, 1, 0.05, (v) => Math.round(v * 100) + " %"), dial("sleep", t("Falls asleep after", "Se duerme a los"), 20, 600, 5, (v) => (v < 90 ? v + " s" : (v / 60).toFixed(1).replace(".0", "") + " min")), star.has.temp ? dial("cold", t("Feels cold below", "Siente frío bajo los"), -10, 25, 1, (v) => v + " °C") : null,
    el("h3", { textContent: t("What he can use", "Lo que puede usar") }), star.has.camera ? flip("camera", t("Camera", "Cámara"), t("Off, he can't see you and the battery lasts longer.", "Apagada no te ve, y la batería dura más.")) : null, flip("meet", t("Meet others", "Conocer a otros"), t("Says hello to the stars that pass by.", "Saluda a las estrellas que pasan.")), star.has.motor ? flip("motor", t("Purring", "Ronroneo"), t("Only with the motor fitted.", "Solo si le pusiste el motor.")) : null,
    installCard(),
    el("section", { className: "slip" }, el("p", { className: "mono", textContent: `${star.version} · ${star.board} · ${t("phones linked", "teléfonos vinculados")}: ${star.phones}` }), el("p", { className: "go" }, el("button", { type: "button", className: "btn o", textContent: mode === "demo" ? t("Stop pretending", "Dejar de jugar") : t("Disconnect", "Desconectar"), onclick: bye }), mode === "on" && el("button", { type: "button", className: "btn o", textContent: t("Forget every phone", "Olvidar los teléfonos"), onclick: async () => { if (!confirm(t("He will forget every phone, this one too. You'll have to link again.", "Va a olvidar todos los teléfonos, este también. Vas a tener que vincularlo de nuevo."))) return; await tellHim("phones forget").catch(() => {}); await air.forget(); bye(); } })))];
}
function draw() { if (!on) return; asking?.(new Error("gone")); asking = null; desk.replaceChildren(...(mode === "off" ? off() : inside()).filter(Boolean)); paint(); }
function paint() {
  if (mode === "off" || !star || !$("#appName")) return; const w = star.battery < 0 ? "?" : star.battery + " %"; $("#appName").textContent = star.name; $("#sBattery").textContent = w; $("#sBattery").className = star.battery < 0 ? "" : star.battery < 21 ? "low" : star.battery < 60 ? "mid" : "high"; $("#sSteps").textContent = star.has.motion ? num(star.steps) : "–"; $("#sFriends").textContent = num(star.friends); $("#sJoy").textContent = star.joy + " %";
  $("#appMood").textContent = (still() ? t("asleep", "durmiendo") : MOOD()[star.mood] || star.mood) + (star.power === 2 ? t(", full: you can unplug him", ", lleno: ya lo podés desenchufar") : star.power ? t(", charging", ", cargando") : "");
}
air.watch((what, x) => {
  if (what === "live" && star) { const was = star.mood; Object.assign(star, x); if (star.mood !== was) S.me.pet.react(P.REACTIONS.indexOf(star.mood)); paint(); }
  if (what === "gone") { toast(t("He's out of reach. I'll keep trying.", "Se alejó. Sigo intentando.")); $("#appMood") && ($("#appMood").textContent = t("out of reach", "fuera de alcance")); }
  if (what === "back") { toast(t("He's back", "Volvió")); fresh().catch(() => {}); }
});

// ── him, on the left ──
function frame(now) {
  if (!on) return; requestAnimationFrame(frame);
  if (star) Object.assign(S.extra, { battery: star.battery < 0 ? 0.8 : star.battery / 100, power: star.power ? 1 : 0, fill: false }); S.live(now); if (!S.ok) return;
  if (stage.clientWidth !== W || stage.clientHeight !== H || S.fresh) { W = stage.clientWidth; H = stage.clientHeight; S.fresh = false; S.size(W, H); S.paper(W, H); }
  if (stage.getBoundingClientRect().bottom < 0) return; const r = S.now.root, q = frameOf(S.now.settings), k = calm() ? 0 : 1, m = S.extra.look && now - S.extra.lookT < 1800 ? S.extra.look[0] : 0; lookX += (m - lookX) * 0.07; fit(S.camera, W, H, q.w, q.h, q.cx, q.cy);
  r.rotation.set(0.06, -0.14 + lookX * 0.18 * k + turnY * k, -0.02); r.position.set(0, Math.sin(now / 1100) * 0.9 * k, 0); r.scale.setScalar(1); turnY *= 0.95; S.r.setScissorTest(false); S.r.setViewport(0, 0, W, H); S.r.render(S.scene, S.camera);
}
let ready;
async function setup() {
  S = await getStage(); onLang(() => draw()); if (S.ok) hands(S, stage, { onTurn: (dx) => (turnY += dx * 0.008) });
  else { const b = miniStar({ body, size: 360 }); stage.append(b); b.ready.then(() => { S.eyes.className = "eyes"; S.eyes.style.cssText = b.screen.style.cssText; b.screen.replaceWith(S.eyes); }); }
}
export async function enter() {
  await (ready ||= setup()); if (on) return; on = true; code0 = S.me.pet.code; if (star) wear(star.dna); draw();
  if (S.ok) { explode(S.star, 0); show(S, S.star); stage.append(S.canvas); S.fresh = true; if (!plain()) build(S).then(() => { if (on && S.mine) { explode(S.mine, 0); show(S, S.mine); } }).catch(() => {}); } requestAnimationFrame(frame);
}
export function leave() { on = false; if (code0) wear(code0); Object.assign(S.extra, { battery: 0.8, power: 0 }); }
