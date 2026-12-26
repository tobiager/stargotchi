// Everything he can do, one row each: what you do, what he does, and a button to see it now. The rows you've seen keep a tick.
import { el, t, store } from "./lang.js";
import { EV } from "./stage.js";
import { Engine as P } from "./engine.js";
const SIGN = P.SIGNS, ANGRY = 6;
/** [id, what you do, what he does, seconds, run(x, pet, S, later), what the real one needs]. x: the senses of stage.js. later(ms, f): for the second half of a trick. */
const LIST = () => [
  [t("With a finger", "Con el dedo"), [
    ["poke", t("Poke him", "Tocalo"), t("his own answer: a wink, a laugh or a scowl", "su propia respuesta: un guiño, una risa o mala cara"), 3, (x, p) => p.trigger(EV.tap)],
    ["angry", t("Poke him, again and again", "Tocalo, una y otra vez"), t("he puts up with it, until he doesn't", "te lo aguanta, hasta que no"), 8, (x, p, S, later) => { let mad = false; for (let k = 0; k < 20; k++) later(k * 330, () => { mad ||= p.reaction === ANGRY; if (!mad) p.trigger(EV.tap); }); }],
    ["stroke", t("Stroke him", "Acaricialo"), t("he melts, and purrs if he has a motor", "se derrite, y ronronea si tiene motor"), 4, (x, p, S, later) => { p.trigger(EV.stroke); later(1500, () => p.trigger(EV.stroke)); }],
    ["hold", t("Leave a finger on his face", "Dejale el dedo en la cara"), t("he shows you his battery: the higher the colour, the fuller", "te muestra la batería: cuanto más alto el color, más llena"), 5, (x, p, S, later) => { x.battery = 0.62; x.touch = [0, 0.1]; later(1500, () => (x.touch = null)); }],
  ]],
  [t("With your body", "Con el cuerpo"), [
    ["shake", t("Shake him", "Sacudilo"), t("he gets dizzy", "se marea"), 4, (x) => (x.shake = 1200)],
    ["tilt", t("Tilt him", "Inclinalo"), t("he looks where he is falling", "mira para donde se cae"), 5, (x, p, S, later) => { x.tilt = [0.8, 0]; later(1500, () => (x.tilt = [-0.8, 0])); later(3000, () => (x.tilt = [0, 0.8])); later(4300, () => (x.tilt = [0, 0])); }, t("motion sensor", "sensor de movimiento")],
    ["upside", t("Hang him upside down", "Colgalo cabeza abajo"), t("he sulks", "se pone mal"), 6, (x, p, S, later) => { x.upside = true; later(4500, () => { x.upside = false; later(900, () => (x.upside = null)); }); }, t("motion sensor", "sensor de movimiento")],
    ["walk", t("Go for a walk", "Salí a caminar"), t("he counts your steps", "te cuenta los pasos"), 8, (x, p, S, later) => { x.walk = true; later(7000, () => (x.walk = false)); }, t("motion sensor", "sensor de movimiento")],
    ["thousand", t("Walk a thousand steps", "Caminá mil pasos"), t("he throws a party", "hace una fiesta"), 11, (x, p, S, later) => { const was = p.steps; let there = false; p.steps = 994; x.walk = true; x.speed = 2; for (let k = 1; k < 56; k++) later(k * 200, () => { if (!there && p.steps >= 1000) { there = true; x.speed = 1; later(900, () => { x.walk = false; p.steps = was; }); } }); }, t("motion sensor", "sensor de movimiento")],
  ]],
  [t("In front of his eye", "Frente a su ojo"), [
    ["face", t("Come close", "Acercate"), t("he finds you and follows you", "te encuentra y te sigue"), 6, (x, p, S, later) => { for (let k = 0; k < 50; k++) later(k * 100, () => (x.face = [Math.sin(k / 6) * 0.8, Math.cos(k / 9) * 0.25])); later(5100, () => (x.face = null)); }, t("camera", "cámara")],
    ...[["like", t("Thumbs up", "Pulgar arriba"), t("he shows you his battery", "te muestra la batería"), EV.like], ["dislike", t("Thumbs down", "Pulgar abajo"), t("he takes it personally", "se lo toma personal"), EV.dislike], ["palm", t("An open palm", "La palma abierta"), t("his own answer, written in his DNA", "su propia respuesta, escrita en su ADN"), EV.palm], ["peace", t("Two fingers in a V", "Dos dedos en V"), t("another of his answers", "otra de sus respuestas"), EV.peace], ["one", t("One finger up", "Un dedo arriba"), t("and another", "y otra más"), EV.one],
      ["ok", "OK", t("he winks", "te guiña"), SIGN.ok], ["call", t("Call me", "Llamame"), t("he throws a party", "arma una fiesta"), SIGN.call], ["three", t("Three fingers", "Tres dedos"), t("he surprises you with something rare", "te sorprende con algo raro"), SIGN.three], ["four", t("Four fingers", "Cuatro dedos"), t("he says good night", "te da las buenas noches"), SIGN.four]].map(([id, a, b, ev]) => [id, a, b, 5, (x) => { x.gesture = ev; x.gestureT = 800; }, t("camera", "cámara")]),
    ["dark", t("Turn off the light", "Apagá la luz"), t("his pupils open wide, and he squints when it comes back", "abre grandes las pupilas, y entrecierra los ojos cuando vuelve"), 7, (x, p, S, later) => { x.light = 0.02; later(4200, () => (x.light = 0.9)); later(6500, () => (x.light = null)); }, t("camera", "cámara")],
  ]],
  [t("Around him", "A su alrededor"), [
    ["shout", t("Shout", "Gritale"), t("he jumps", "pega un salto"), 4, (x) => (x.loudT = 200)],
    ["cold", t("Take him out in the cold", "Sacalo al frío"), t("he shivers", "tirita"), 5, (x) => (x.cold = 3200), t("temperature sensor", "sensor de temperatura")],
    ["plug", t("Plug him in", "Enchufalo"), t("he fills up in front of you, from red to green", "se llena delante tuyo, del rojo al verde"), 9, (x, p, S, later) => { x.battery = 0.12; x.power = 1; x.fill = false; for (let k = 1; k <= 80; k++) later(400 + k * 90, () => (x.battery = Math.min(1, 0.12 + k * 0.011))); later(8700, () => { x.power = 0; x.battery = 0.8; }); }],
    ["low", t("Let the battery run out", "Dejá que se quede sin batería"), t("he complains", "se queja"), 5, (x, p, S, later) => { x.battery = 0.07; p.react(15); later(4600, () => (x.battery = 0.8)); }],
    ["alone", t("Leave him alone", "Dejalo solo"), t("he dozes off, and then he sleeps", "cabecea y después se duerme"), 8, (x, p, S, later) => { x.speed = 20; later(7600, () => { x.speed = 1; p.trigger(EV.tap); }); }],
  ]],
  [t("With others, and by himself", "Con otros, y solo"), [
    ["meet", t("Bring another star close", "Acercale otra estrella"), t("they say hello and swap faces", "se saludan y se cambian la cara"), 12, (x, p, S, later, more) => { more.bring(); later(11600, more.bye); }],
    ["code", t("Link your phone", "Vinculá el teléfono"), t("he shows you six numbers", "te muestra seis números"), 5, (x, p) => p.code6(100000 + Math.floor(Math.random() * 899999), 4)],
    ["rare", t("Do nothing", "No hagas nada"), t("every few minutes, something rare comes over him", "cada varios minutos le agarra algo raro"), 6, (x, p) => p.fx(1 + Math.floor(Math.random() * (P.FX - 1)), 5)],
  ]],
];
const seen = new Set(JSON.parse(store.get("tricks", "[]"))); let timers = [], at = null, tour = false;
const later = (ms, f) => timers.push(setTimeout(f, ms));
const calmDown = (x) => { timers.forEach(clearTimeout); timers = []; Object.assign(x, { temp: 21, noise: 0, tilt: [0, 0], walk: false, battery: 0.8, power: 0, fill: false, light: null, upside: null, speed: 1, face: null, touch: null, gesture: null, gestureT: 0, shake: 0, loudT: 0, cold: 0 }); };
/** more: { bring(), bye() }, his company. Gives the page back, as a list of nodes. */
export function tricks(S, more) {
  const all = LIST(), flat = all.flatMap(([, l]) => l), rows = {}, bar = el("i"), sum = el("b"), go = el("button", { type: "button", className: "btn m", id: "tourGo" }), x = S.extra;
  const tally = () => { const n = flat.filter(([id]) => seen.has(id)).length; sum.textContent = t(`${n} of ${flat.length} seen`, `${n} de ${flat.length} vistas`); bar.style.width = n / flat.length * 100 + "%"; go.textContent = tour ? t("Stop", "Parar") : n === flat.length ? t("See them all again", "Verlas todas de nuevo") : t("Show me everything", "Mostrame todo"); };
  const play = (row) => { const [id, , , secs, run] = row; calmDown(x); if (id !== "meet") more.bye(); at && rows[at]?.classList.remove("now"); at = id; rows[id].classList.add("now"); if (S.me.pet.asleep) S.me.pet.fx(1, 0.01);                                           // an effect too short to see wakes him
    run(x, S.me.pet, S, later, more); seen.add(id); store.set("tricks", JSON.stringify([...seen])); rows[id].classList.add("seen"); tally(); later(secs * 1000, () => { rows[id].classList.remove("now"); calmDown(x); if (tour) { const next = flat[flat.indexOf(row) + 1]; next ? play(next) : ((tour = false), tally()); } }); if (tour) rows[id].scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  go.onclick = () => { tour = !tour; if (tour) play(flat.find(([id]) => !seen.has(id)) || flat[0]); else { calmDown(x); rows[at]?.classList.remove("now"); } tally(); };
  const out = [el("h2", { textContent: t("Everything he does", "Todo lo que hace") }), el("p", { textContent: t(`${flat.length} things, and you can see every one of them here. A label means the real star needs that part for it.`, `${flat.length} cosas, y las podés ver todas acá. Una etiqueta quiere decir que la estrella de verdad necesita esa pieza.`) }), el("div", { className: "tally" }, sum, el("div", { className: "meter" }, bar)), el("p", { className: "go" }, go)];
  for (const [name, list] of all) out.push(el("h3", { textContent: name }), el("ul", { className: "tricks" }, ...list.map((row) => { const [id, you, him, , , needs] = row, li = (rows[id] = el("li", { className: seen.has(id) ? "seen" : "" }, el("button", { type: "button", onclick: () => { tour = false; play(row); } }, el("b", { textContent: you }), el("span", { textContent: him }), needs ? el("small", { textContent: needs }) : null))); li.dataset.id = id; return li; })));
  tally(); return out;
}
/** When somebody leaves the page, nothing keeps happening to him. */
export const stop = (S) => { if (tour || timers.length) { tour = false; calmDown(S.extra); } };
