import { $, $$, el, t, lang, onLang, store, toast, REPO } from "./lang.js";
import { getStage, hands, fit, calm, EV } from "./stage.js";
import { FINISHES, explode } from "./scene.js";
import { Engine as P } from "./engine.js";
import { miniStar, SKIN, skin, seed, pick } from "./mini.js";
import { say as named, oneIn, count, RARITY } from "./names.js";
import { FX } from "./fxnames.js";
import * as wire from "./wire.js";
import { SHAPES } from "./shell.js";
import { tricks, stop as calmTricks } from "./tricks.js";
import { me as body, build, plain, show, frameOf, toLink, fromLink } from "./body.js";

const VISION = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21"; // newer versions send usage metrics to Google, this one does not
const MODELS = "https://storage.googleapis.com/mediapipe-models";
let S, pet, on = false, tab = "all", friend = null, turnY = 0, W = 0, H = 0; const past = [], stage = $("#studioStage"), panel = $("#panel");
const R = () => Object.fromEntries(P.REACTIONS.map((r, i) => [r, [t("nothing", "nada"), t("dizzy", "mareado"), t("shivering", "con frío"), t("startled", "asustado"), t("happy", "contento"), t("in love", "enamorado"), t("angry", "enojado"), t("sad", "triste"), t("laughing", "a las risas"), t("winking", "guiña"), t("partying", "de fiesta"), t("cool", "canchero"), t("shy", "tímido"), t("yawning", "bosteza"), t("curious", "curioso"), t("showing you his battery", "te muestra la batería")][i]]));
const TABS = () => [["all", t("Everything", "Todo")], ["play", t("Sandbox", "Pruebas")], ["look", t("Face", "Cara")], ["soul", t("Character", "Carácter")], ["meet", t("Friends", "Amigos")], ["send", t("Take him home", "Llevártelo")]];
const say = (tag, h) => { const n = el(tag); n.innerHTML = h; return n; };

// ── changes, with undo ──
function keep() { S.save(); $("#undo").disabled = !past.length; tell(); }
function remember() { const c = pet.code; if (past.at(-1) !== c) past.push(c); if (past.length > 60) past.shift(); }
function become(code, wow = 4) { remember(); pet.code = code; pet.react(wow); keep(); if (tab === "look" || tab === "soul") draw(); }
function gene(i, v) { remember(); pet.set(i, v); keep(); if (tab === "look") swatches(); }

// ── pages of the desk ──
const chips = (list) => el("div", { className: "chips" }, ...list.map(([a, f]) => el("button", { type: "button", textContent: a, onclick: f })));
const toggle = (id, title, small, change) => { const c = el("input", { type: "checkbox", id, checked: !!live[id] }); c.onchange = () => change(c); return el("label", { className: "sense" }, c, el("span", {}, el("b", { textContent: title }), el("small", { textContent: small }))); };
const live = {};
const slider = (a, b, g, after) => { const i = el("input", { type: "range", min: 0, max: 15, value: pet.get(g) }); i.setAttribute("aria-label", b ? `${a} / ${b}` : a); let fresh = true; i.oninput = () => { if (fresh) { remember(); fresh = false; } pet.set(g, +i.value); keep(); }; i.onchange = () => { fresh = true; after?.(); }; return el("label", { className: "sl" }, el("span", { textContent: a }), el("span", { textContent: b || "" }), i); };
const hex = (c) => "#" + [8, 4, 0].map((s) => ((c >> s) & 15).toString(16).repeat(2)).join(""), unhex = (h) => [1, 3, 5].reduce((a, i) => (a << 4) | Math.round(parseInt(h.slice(i, i + 2), 16) / 17), 0);
/** A colour as he shows it: his own, or the palette's. */
function shown(g) { const i = pet.get(P.G.palette), k = { body: "body", hi: "hi", ink: "pupL" }[g]; if (!i || !k) return pet.get(P.G[g]); const c = P.palette(i - 1)[k]; return [16, 8, 0].reduce((a, q) => (a << 4) | Math.round(((c >> q) & 255) / 17), 0); }
let probe;
function swatches() {
  probe ||= new P.Pet(null, 5);
  $$("[data-gene]", panel).forEach((box) => { const g = +box.dataset.gene; [...box.children].forEach((b, i) => { probe.free(); probe.p = new P.Pet(pet.code, 5).p; probe.set(g, i); for (let k = 0; k < 40; k++) probe.update(33, {}); probe.draw(b.firstChild); b.setAttribute("aria-pressed", pet.get(g) === i); }); });
  $$("[data-pal]", panel).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.pal === pet.get(G.palette)));
  $$("input[data-color]", panel).forEach((c) => (c.value = hex(shown(Object.keys(G).find((g) => G[g] === +c.dataset.color)))));
}
const G = P.G;
const ROOMS = () => [["eyes", t("Eyes", "Ojos"), [["face", t("His look", "La mirada")], ["pupil", t("Pupils", "Pupilas")], ["finish", t("Pattern", "Estampado")], ["shine", t("The light in them", "El brillo")]]],
  ["colour", t("Colours", "Colores"), []], ["wear", t("Wearing", "Accesorios"), [["head", t("On his head", "En la cabeza")], ["wear", t("On his eyes", "En los ojos")], ["brow", t("Eyebrows", "Cejas")], ["cheek", t("Cheeks", "Cachetes")], ["mouth", t("Mouth", "Boca")]]], ["size", t("Sizes", "Tamaños"), []]];
const listOf = (g) => (g === "face" ? Array.from({ length: P.FACES }, (_, i) => P.name("face", i)) : P.LOOKS[g]);
let room = "eyes";
function shuffle() {                                             // the dice, for one room only
  const from = new P.Pet(P.rollCode(seed()), 5), r = ROOMS().find((x) => x[0] === room); remember();
  const list = room === "colour" ? ["palette", "finish"] : room === "size" ? ["size", "gap", "tilt", "tall", "pupilSize"] : r[2].map((x) => x[0]);
  for (const g of list) pet.set(G[g], room === "wear" && Math.random() < 0.45 ? 1 + Math.floor(Math.random() * (listOf(g).length - 1)) : from.get(G[g]));
  from.free(); pet.react(14); keep(); draw();
}
/** The first colour he picks by hand takes the palette's three along, so nothing else changes. */
function mine() { const i = pet.get(G.palette); if (!i) return; const p = P.palette(i - 1), s = (c) => [16, 8, 0].reduce((a, k) => (a << 4) | Math.round(((c >> k) & 255) / 17), 0); pet.set(G.body, s(p.body)); pet.set(G.hi, s(p.hi)); pet.set(G.ink, s(p.pupL)); pet.set(G.palette, 0); }
const colour = (g, name, small) => { const c = el("input", { type: "color", value: hex(shown(g)) }); c.dataset.color = G[g]; let fresh = true; c.oninput = () => { if (fresh) { remember(); fresh = false; } if (g !== "back" && g !== "trim") mine(); pet.set(G[g], unhex(c.value)); keep(); }; c.onchange = () => { fresh = true; swatches(); }; return el("label", {}, name, c, small ? el("small", { textContent: small }) : ""); };
function wardrobe() {
  const r = ROOMS().find((x) => x[0] === room), out = r[2].flatMap(([g, name]) => { const box = el("div", { className: "sw" }, ...listOf(g).map((n, i) => { const say = named(n), b = el("button", { type: "button", title: say, onclick: () => gene(G[g], i) }, el("canvas", { width: 120, height: 120 })); b.setAttribute("aria-label", say); return b; })); box.dataset.gene = G[g]; return [el("h3", { textContent: name }), box]; });
  if (room === "colour") out.push(
    el("h3", { textContent: t("80 palettes, each with its own pattern", "80 paletas, cada una con su estampado") }), el("div", { className: "pals" }, ...Array.from({ length: P.PALETTES }, (_, i) => { const p = P.palette(i), h = (c) => "#" + c.toString(16).padStart(6, "0"), b = el("button", { type: "button", title: named(P.name("palette", i)), onclick: () => { remember(); pet.set(G.palette, i + 1); pet.set(G.finish, p.finish); keep(); swatches(); } }); b.dataset.pal = i + 1; b.style.background = `linear-gradient(135deg, ${h(p.pupL)} 0 26%, ${h(p.hi)} 27% 48%, ${h(p.body)} 49%)`; b.setAttribute("aria-label", b.title); return b; })),
    el("h3", { textContent: t("Or your own colours", "O tus propios colores") }), el("div", { className: "colors" }, colour("body", t("Eyes", "Ojos")), colour("hi", t("Light side", "Lado claro")), colour("ink", t("Pupils", "Pupilas")), colour("back", t("Background", "Fondo")), colour("trim", t("What he wears", "Accesorios"), t("Black: each its own", "Negro: cada uno el suyo"))));
  if (room === "size") out.push(...[["size", t("Size", "Tamaño")], ["tall", t("Height", "Alto")], ["gap", t("Distance", "Distancia")], ["tilt", t("Tilt", "Inclinación")], ["pupilSize", t("Pupils", "Pupilas")]].map(([g, n]) => slider(n, "", G[g])));
  return out;
}
const PAGES = {
  all: () => tricks(S, { bring: () => bring(P.rollCode(seed())), bye: () => { if (friend) { friend.pet.free(); friend = null; $("#mate").hidden = true; } } }),
  play: () => {
    const x = S.extra, dial = (name, lo, hi, step, get, set, show) => { const o = el("span", { textContent: show(get()) }), i = el("input", { type: "range", min: lo, max: hi, step, value: get() }); i.setAttribute("aria-label", name); i.oninput = () => { set(+i.value); o.textContent = show(+i.value); }; return el("label", { className: "sl" }, el("span", { textContent: name }), o, i); };
    const flip = (name, get, set) => { const b = el("button", { type: "button", textContent: name, onclick: () => { set(!get()); b.setAttribute("aria-pressed", !!get()); } }); b.setAttribute("aria-pressed", !!get()); return b; };
    return [
    el("h2", { textContent: t("Give him a hard time", "Hacele de todo") }), say("p", t("This is the same program that runs on the star, reading senses you make up. Tap his screen, stroke it, or grab the body and wag it.", "Es el mismo programa que corre en la estrella, leyendo sentidos inventados por vos. Tocale la pantalla, acariciala, o agarrá el cuerpo y sacudilo.")),
    el("div", { className: "meters" },
      dial(t("Temperature", "Temperatura"), -15, 45, 1, () => x.temp, (v) => (x.temp = v), (v) => v + " °C"), dial(t("Noise", "Ruido"), 0, 1, 0.01, () => x.noise, (v) => (x.noise = v), (v) => Math.round(v * 100) + " %"),
      dial(t("Lean sideways", "Inclinar de costado"), -1, 1, 0.02, () => x.tilt[0], (v) => (x.tilt[0] = Math.abs(v) < 0.06 ? 0 : v), (v) => Math.round(v * 90) + "°"), dial(t("Lean forward", "Inclinar adelante"), -1, 1, 0.02, () => x.tilt[1], (v) => (x.tilt[1] = Math.abs(v) < 0.06 ? 0 : v), (v) => Math.round(v * 90) + "°"),
      dial(t("Battery", "Batería"), 0, 1, 0.01, () => x.battery, (v) => (x.battery = v), (v) => Math.round(v * 100) + " %"), dial(t("Speed of time", "Velocidad del tiempo"), 1, 20, 1, () => x.speed, (v) => (x.speed = v), (v) => "× " + v)),
    chips([[t("Shake", "Sacudir"), () => { x.shake = 900; jolt = performance.now(); note(t("shaken", "sacudido")); }], [t("Poke", "Tocar"), () => { pet.trigger(EV.tap); note(t("poked", "tocado")); }], [t("Stroke", "Acariciar"), () => { pet.trigger(EV.stroke); note(t("stroked", "acariciado")); }], [t("Shout", "Gritar"), () => { x.loudT = 160; note(t("loud noise", "ruido fuerte")); }]]),
    el("div", { className: "chips", style: "margin-top:.4rem" }, flip(t("Plug him in", "Enchufarlo"), () => x.power, (v) => { x.power = v ? 1 : 0; x.fill = v; if (v && x.battery > 0.9) x.battery = 0.3; note(v ? t("charging", "cargando") : t("unplugged", "desenchufado")); }), flip(t("Lights off", "Apagar la luz"), () => x.light === 0.02, (v) => { x.light = v ? 0.02 : 0.7; note(v ? t("dark", "a oscuras") : t("the light is back", "volvió la luz")); }), flip(t("Hang him upside down", "Colgarlo cabeza abajo"), () => x.upside, (v) => { x.upside = v; if (!v) setTimeout(() => (x.upside = null), 900); note(v ? t("upside down", "cabeza abajo") : t("the right way up", "derecho")); }), flip(t("Go for a walk", "Salir a caminar"), () => x.walk, (v) => { x.walk = v; note(v ? t("off for a walk", "salió a caminar") : t("stopped walking", "dejó de caminar")); }), el("button", { type: "button", textContent: t("Leave him alone", "Dejarlo solo"), onclick: () => { Object.assign(x, { temp: 21, noise: 0, tilt: [0, 0], walk: false, speed: 20 }); note(t("everybody left (time runs × 20)", "se fueron todos (el tiempo corre × 20)")); draw(); } }), el("button", { type: "button", textContent: t("Back to normal", "Todo normal"), onclick: () => { Object.assign(x, { temp: 21, noise: 0, tilt: [0, 0], walk: false, battery: 0.8, power: 0, fill: false, light: null, upside: null, speed: 1 }); note(t("everything back to normal", "todo vuelve a la normalidad")); draw(); } })),
    el("h3", { textContent: t("What goes on inside", "Lo que le pasa por dentro") }), el("ol", { className: "log", id: "log" }),
    el("h3", { textContent: t("Straight to a mood", "Directo a un humor") }), chips(P.REACTIONS.slice(1).map((r, i) => [R()[r], () => pet.react(i + 1)])),
    el("h3", { textContent: t("Rare effects", "Efectos raros") }), say("p", t("On his own he does one every few minutes.", "Solo, hace uno cada varios minutos.")), chips(FX().slice(1).map((n, i) => [n, () => pet.fx(i + 1, 6)])),
    el("h3", { textContent: t("Lend him your senses", "Prestale tus sentidos") }),
    toggle("cam", t("My camera", "Mi cámara"), t("He follows your face and reads nine hand signs: thumbs up or down, open palm, V, one, three or four fingers, OK and call me. It downloads about 20 MB, and the picture stays on this device.", "Sigue tu cara y lee nueve señas: pulgar arriba o abajo, palma, V, uno, tres o cuatro dedos, OK y llamame. Baja unos 20 MB y la imagen no sale de este dispositivo."), camera),
    el("div", { className: "cam", id: "camBox", hidden: !live.cam }, live.video || (live.video = Object.assign(el("video"), { muted: true, playsInline: true })), el("p", { className: "mono", id: "camSay" })),
    toggle("mic", t("My microphone", "Mi micrófono"), t("Only how loud it is. Clap.", "Solo el volumen. Aplaudí."), mic),
    toggle("move", t("My phone's movement", "El movimiento del celu"), t("Tilt it, shake it.", "Inclinalo, sacudilo."), move),
  ]; },
  look: () => [
    el("h2", { textContent: t("His face", "La cara") }), say("p", t("Combine anything with anything. \"Surprise me\" only changes this page.", "Combiná todo con todo. \"Sorprendeme\" cambia solo esta página.")),
    el("div", { className: "rooms" }, el("div", { className: "seg" }, ...ROOMS().map(([id, n]) => { const b = el("button", { type: "button", textContent: n, onclick: () => { room = id; draw(); } }); b.setAttribute("aria-pressed", id === room); return b; })), el("button", { className: "btn o dice", type: "button", id: "roomDice", textContent: t("Surprise me", "Sorprendeme"), onclick: shuffle })),
    ...wardrobe(),
    el("h3", { textContent: t("Body finish", "Acabado del cuerpo") }), el("div", { className: "skins" }, ...Object.keys(FINISHES).map((f) => { const b = el("button", { type: "button", onclick: () => { S.me.finish = f; S.setFinish?.(f); keep(); $$(".skins button", panel).forEach((n) => n.setAttribute("aria-pressed", n === b)); } }); b.style.background = SKIN[f][1]; b.setAttribute("aria-label", skin(f)); b.setAttribute("aria-pressed", S.me.finish === f); return b; })),
    el("p", {}, el("a", { href: "#/shell", textContent: t("Give him another body", "Darle otro cuerpo") })),
  ],
  soul: () => [
    el("h2", { textContent: t("What he is like", "Cómo es") }),
    ...[[t("Calm", "Tranquilo"), t("Restless", "Inquieto")], [t("Scaredy", "Miedoso"), t("Brave", "Valiente")], [t("Aloof", "Distante"), t("Cuddly", "Mimoso")], [t("Patient", "Paciente"), t("Short fuse", "Calentón")], [t("Homebody", "Casero"), t("Curious", "Curioso")], [t("Night owl", "Trasnochador"), t("Sleepyhead", "Dormilón")]].map(([a, b], i) => slider(a, b, G.trait + i)),
    el("h3", { textContent: t("How he reacts", "Cómo reacciona") }), el("div", { className: "reacts" }, ...[t("When shaken", "Si lo sacuden"), t("When poked", "Si lo tocan"), t("When stroked", "Si lo acarician"), t("At a loud noise", "Con un ruido fuerte"), t("In the cold", "Con frío"), t("When he sees you", "Cuando te ve"), t("Thumbs up", "Pulgar arriba"), t("Thumbs down", "Pulgar abajo"), t("Open palm", "Palma abierta"), t("V sign", "Dedos en V"), t("One finger", "Un dedo"), t("Meeting another", "Al cruzarse con otro")].map((n, i) => { const s = el("select", {}, ...P.REACTIONS.map((r, k) => el("option", { value: k, textContent: R()[r] }))); s.value = pet.get(G.react + i); s.onchange = () => { gene(G.react + i, +s.value); pet.react(+s.value); }; return el("label", {}, n, s); })),
  ],
  meet: () => [
    el("h2", { textContent: t("He's better with company", "Mejor acompañado") }), say("p", t("Two real stars recognise each other over Bluetooth. Here you can try it with a friend's link, with a stranger, or by opening this page in two windows.", "Dos estrellas de verdad se reconocen por Bluetooth. Acá podés probarlo con el link de un amigo, con un desconocido, o abriendo esta página en dos ventanas.")),
    el("label", { className: "field" }, t("A friend's link or code", "El link o código de un amigo"), Object.assign(el("input", { type: "text", id: "fcode", autocomplete: "off" }), { onkeydown: (e) => e.key === "Enter" && invite() })),
    el("p", { className: "go" }, el("button", { className: "btn m", type: "button", textContent: t("Invite", "Invitar"), onclick: invite }), el("button", { className: "btn o", type: "button", textContent: t("A stranger", "Un desconocido"), onclick: () => bring(P.rollCode(seed())) })),
    ...(friend ? [el("h3", { textContent: t("Now they're together", "Ya están juntos") }), el("p", { className: "go" }, el("button", { className: "btn m", type: "button", textContent: t("Say hello again", "Que se saluden de nuevo"), onclick: greet }), el("button", { className: "btn m", type: "button", textContent: t("A child of both", "Un hijo de los dos"), onclick: () => { become(P.mixCode(pet, friend.pet, seed())); toast(t("A bit of each", "Un poco de cada uno")); } }), el("button", { className: "btn o", type: "button", textContent: t("Goodbye", "Chau"), onclick: () => { friend.pet.free(); friend = null; $("#mate").hidden = true; draw(); } }))] : []),
  ],
  send: () => {
    const name = el("input", { type: "text", maxLength: 16, value: S.me.name }); name.oninput = () => { S.me.name = name.value.trim() || "stargotchi"; keep(); };
    const box = el("p", { className: "code", textContent: spaced(pet.code) });
    return [
      el("h2", { textContent: t("Take him home", "Llevátelo") }), el("label", { className: "field" }, t("His name", "Su nombre"), name),
      el("h3", { textContent: t("Show him off", "Presumilo") }), el("p", { className: "go", style: "margin-top:0" }, el("button", { className: "btn m", type: "button", textContent: t("Film him", "Filmarlo"), onclick: film }), el("button", { className: "btn o", type: "button", textContent: t("Birth card", "Tarjeta de nacimiento"), onclick: card }), el("button", { className: "btn o", type: "button", textContent: t("Copy his link", "Copiar su link"), onclick: () => copy(link()) })),
      el("h3", { textContent: t("Send him to your star", "Mandarlo a tu estrella") }), say("p", t("Linked to your phone already? Do it from <a href='#/app'>the app</a>, without a cable.", "¿Ya lo vinculaste al teléfono? Hacelo desde <a href='#/app'>la app</a>, sin cable.")), say("p", t("Plug the star in with its USB cable, in Chrome or Edge on a computer.", "Conectá la estrella con su cable USB, en Chrome o Edge desde una computadora.")), el("p", { className: "go" }, el("button", { className: "btn m", type: "button", textContent: t("Send over USB", "Mandar por USB"), onclick: () => usb([`name ${S.me.name}`, `dna ${pet.code}`], "OK") })),
      el("p", {}, el("a", { href: "#/install/console", textContent: t("Open the console, to talk to him or check his parts", "Abrir la consola, para hablarle o revisar las piezas") })), el("pre", { id: "usbSay", hidden: true }),
      el("h3", { textContent: t("His DNA", "Su ADN") }), say("p", `<b>${rare(true)}</b> ${t("These 42 characters are all of him.", "Estos 42 caracteres son todo él.")}`), box, born() || "", el("p", { className: "go" }, el("button", { className: "btn o", type: "button", textContent: t("Copy the code", "Copiar el código"), onclick: () => copy(pet.code) })),
    ];
  },
};
const spaced = (c) => c.replace(/(.{6})(?=.)/g, "$1 ");
function rare(long) {
  const n = pet.odds, name = RARITY()[pet.rarity]; if (!n) return long ? t("One of a kind: nobody is born like this.", "Único: nadie nace así.") : name;
  return long ? t(`${name}: born ${oneIn(n)} times.`, `${name}: nace ${oneIn(n)}.`) : `${name}, ${oneIn(n)}`;
}
const born = () => { const i = pet.look; return i < 0 ? null : el("p", {}, el("a", { href: "#/eyes/" + (i + 1), textContent: t(`See him in the gallery, number ${count(i + 1)}`, `Verlo en la galería, número ${count(i + 1)}`) })); };
function draw() {
  $("#tabs").replaceChildren(...TABS().map(([id, n]) => { const b = el("button", { type: "button", textContent: n, onclick: () => { calmTricks(S); tab = id; draw(); $(".studio .desk").scrollIntoView({ block: innerWidth < 860 ? "nearest" : "start" }); } }); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", id === tab); return b; }));
  panel.replaceChildren(...PAGES[tab]()); if (tab === "play") paintLog($("#log")); if (tab === "look") swatches();
}

// ── friends ──
function bring(code, finish, shape) {
  friend?.pet.free(); const b = miniStar({ body: shape || pick(SHAPES), finish: SKIN[finish] ? finish : pick(Object.keys(SKIN)), size: 300 }); friend = { pet: new P.Pet(code), b, from: null }; $("#mate").replaceChildren(b); $("#mate").hidden = false; setTimeout(greet, 600); if (tab === "meet") draw();
}
function greet() { if (friend) { pet.meet(friend.pet); friend.pet.meet(pet); } }
function invite() { const raw = $("#fcode").value.trim(); let code = raw, f, b; try { const u = new URL(raw); code = u.searchParams.get("p") || ""; f = u.searchParams.get("f"); b = fromLink(u.searchParams.get("b")) || "star"; } catch (_) {} code = P.valid(code); code ? bring(code, f, b) : toast(t("That code has a typo in it", "Ese código tiene un error")); }
let air; const me = Math.random().toString(36).slice(2); let told = "";
function tell(ask) { if (air && (ask || told !== pet.code)) { told = pet.code; air.postMessage({ me, code: pet.code, f: S.me.finish, b: toLink(body), ask: !!ask }); } }
function radio() { try { air = new BroadcastChannel("stargotchi"); } catch (_) { return; } air.onmessage = ({ data }) => { if (!on || !data || data.me === me || !P.valid(String(data.code))) return; if (data.ask) air.postMessage({ me, code: pet.code, f: S.me.finish, b: toLink(body) }); if (!friend) { bring(P.valid(data.code), data.f, fromLink(data.b) || "star"); friend.from = data.me; toast(t("He found one in another window", "Encontró a otro en otra ventana")); } else if (data.me === friend.from) friend.pet.code = data.code; }; tell(true); }

// ── borrowed senses ──
const G0 = 9.80665; let felt = false;
const onMove = (e) => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; felt = true; const f = /iPad|iPhone|Mac/.test(navigator.userAgent) ? -1 : 1; S.extra.motion = [(-a.x / G0) * f, (a.y / G0) * f, (a.z / G0) * f]; };
async function move(c) {
  const no = () => { c.checked = live.move = false; removeEventListener("devicemotion", onMove); S.extra.motion = null; toast(t("No movement here: try it on a phone", "Acá no hay movimiento: probá en un celular")); };
  if (!c.checked) { live.move = false; removeEventListener("devicemotion", onMove); S.extra.motion = null; return; }
  try { if (window.DeviceMotionEvent?.requestPermission && (await DeviceMotionEvent.requestPermission()) !== "granted") throw 0; } catch (_) { return no(); }
  felt = false; live.move = true; addEventListener("devicemotion", onMove); setTimeout(() => { if (!felt && live.move) no(); }, 1500);
}
let ear;
async function mic(c) {
  if (!c.checked) { live.mic = false; ear?.stream.getTracks().forEach((x) => x.stop()); ear?.ctx.close(); ear = null; S.extra.loud = 0; return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an);
    ear = { stream, ctx }; live.mic = true; const buf = new Float32Array(1024); let room = 0;
    (function hear() { if (!ear) return; an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const v = Math.sqrt(s / buf.length); room = room ? room + (v - room) * (v > room ? 0.002 : 0.04) : v + 0.001; S.extra.loud = Math.max(S.extra.loud * 0.9, Math.min(1, (20 * Math.log10((v + 0.0005) / (room + 0.0005)) - 8) / 30)); setTimeout(hear, 30); })();   // same sums as the firmware: decibels above the room
  } catch (_) { c.checked = false; toast(t("No microphone, or no permission", "No hay micrófono o no diste permiso")); }
}
/** The four signs the ready-made model doesn't know, from where the joints of the hand are. The star learns them the same way. */
export function fingers(p) {
  if (!p) return null; const d = (a, b) => Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y, (p[a].z - p[b].z) || 0), palm = d(0, 9) || 1, up = [[8, 6], [12, 10], [16, 14], [20, 18]].map(([tip, mid]) => d(tip, 0) > d(mid, 0) * 1.12), [i, m, r, l] = up, thumb = d(4, 5) / palm;
  if (d(4, 8) < 0.34 * palm && m && r && l) return P.SIGNS.ok; if (!i && !m && !r && l && thumb > 0.62) return P.SIGNS.call; if (i && m && r && !l) return P.SIGNS.three; if (i && m && r && l && thumb < 0.5) return P.SIGNS.four; return null;
}
let cam; const SIGN = { Thumb_Up: EV.like, Thumb_Down: EV.dislike, Open_Palm: EV.palm, Victory: EV.peace, Pointing_Up: EV.one };
function camOff() { cam?.stream.getTracks().forEach((x) => x.stop()); cam = null; live.cam = false; S.extra.face = null; S.extra.sign = null; const b = $("#camBox"); if (b) b.hidden = true; }
async function camera(c) {
  if (!c.checked) return camOff(); const tellMe = (x) => { const n = $("#camSay"); if (n) n.textContent = x; }; let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 320, facingMode: "user" } }); } catch (_) { c.checked = false; return toast(t("No camera, or no permission", "No hay cámara o no diste permiso")); }
  const mine = (cam = { stream }), video = live.video; live.cam = true; video.srcObject = stream; await video.play().catch(() => {}); $("#camBox").hidden = false; tellMe(t("learning to see…", "aprendiendo a ver…"));
  try {
    if (!window.sgVision) {
      const V = await import(window.SG_VISION || VISION + "/vision_bundle.mjs"), files = await V.FilesetResolver.forVisionTasks(window.SG_VISION_WASM || VISION + "/wasm"), M = window.SG_MODELS || MODELS;
      const faces = await V.FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: M + "/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite" }, runningMode: "VIDEO" }), hand = await V.GestureRecognizer.createFromOptions(files, { baseOptions: { modelAssetPath: M + "/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task" }, runningMode: "VIDEO", numHands: 1 });
      window.sgVision = { faces, hand };
    }
  } catch (err) { console.error(err); camOff(); c.checked = false; return toast(t("He couldn't learn to see here", "Acá no pudo aprender a ver")); }
  const shot = el("canvas", { width: 320, height: 320 }), x = shot.getContext("2d", { willReadFrequently: true });       // a square copy: some browsers hand the models a <video> they can't read
  (function see() {
    if (cam !== mine) return; const now = performance.now(), { faces, hand } = window.sgVision;
    if (video.readyState >= 2) {
      const k = Math.min(video.videoWidth, video.videoHeight); x.drawImage(video, (video.videoWidth - k) / 2, (video.videoHeight - k) / 2, k, k, 0, 0, 320, 320);
      const f = faces.detectForVideo(shot, now).detections.map((d) => d.boundingBox).sort((a, b) => b.width - a.width)[0]; S.extra.face = f ? [-((f.originX + f.width / 2) / 160 - 1), (f.originY + f.height / 2) / 160 - 1] : null;
      const seenHand = hand.recognizeForVideo(shot, now + 0.1), g = seenHand.gestures?.[0]?.[0], ev = fingers(seenHand.worldLandmarks?.[0] || seenHand.landmarks?.[0]) ?? (g && g.score > 0.6 ? SIGN[g.categoryName] : null); S.extra.sign = ev ?? null;
      tellMe(ev != null ? { 6: t("thumbs up!", "¡pulgar arriba!"), 7: t("thumbs down", "pulgar abajo"), 8: t("a palm", "una palma"), 9: t("peace", "dedos en V"), 10: t("one finger", "un dedo"), 20: "OK", 21: t("call me", "llamame"), 22: t("three", "tres"), 23: t("four", "cuatro") }[ev] : f ? t("he sees you", "te está viendo") : t("he's looking for you", "te está buscando"));
    }
    setTimeout(see, 90);
  })();
}

// ── the log: everything that happens to him, with the time ──
const lines = []; let was = { r: 0, z: 0, fx: 0, k: 0 };
function note(x, hot) { lines.push([new Date().toTimeString().slice(0, 8), x, hot]); if (lines.length > 120) lines.shift(); const n = $("#log"); if (n) paintLog(n); }
function paintLog(n) { n.replaceChildren(...lines.map(([a, b, h]) => el("li", { className: h ? "hot" : "" }, el("time", { textContent: a }), b))); n.scrollTop = n.scrollHeight; }
function watch() {
  const r = pet.reaction, z = pet.asleep, fx = pet.effect, k = Math.floor(pet.steps / 100);
  if (r !== was.r && r) note(R()[P.REACTIONS[r]], true); if (fx !== was.fx && fx) note(t("rare effect: ", "efecto raro: ") + FX()[fx], true); if (z !== was.z) note(z === 2 ? t("fell asleep", "se durmió") : z ? t("dozing off", "cabeceando") : t("awake", "despierto")); if (k > was.k) note(t(`${count(pet.steps)} steps`, `${count(pet.steps)} pasos`));
  was = { r, z, fx, k };
}

// ── keepsakes ──
const link = () => { const u = new URL(location.href.split("#")[0].split("?")[0]); u.search = new URLSearchParams({ p: pet.code, n: S.me.name, f: S.me.finish, b: toLink(body) }); u.hash = "/studio"; return String(u); };
async function copy(x) { try { await navigator.clipboard.writeText(x); } catch (_) { const a = el("textarea", { value: x }); document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } toast(t("Copied", "Copiado")); }
/** Eight seconds of him, for a phone. */
async function film() { if (S.busy) return; if (!S.ok) return toast(t("Filming him needs 3D, and this browser has none", "Para filmarlo hace falta 3D, y este navegador no tiene")); const m = await import("./clip.js"); if (!(await m.able())) return toast(t("This browser can't make films. Try Chrome or Edge.", "Este navegador no puede hacer videos. Probá con Chrome o Edge.")); await m.studio(S, { el, toast }); }
async function card() {
  await Promise.all([document.fonts.load("900 90px Anybody"), document.fonts.load("24px Martian")]); const w = 1080, h = 1350, c = el("canvas", { width: w, height: h }), x = c.getContext("2d"), wide = (q) => { try { x.fontStretch = q; } catch (_) {} };
  x.fillStyle = "#07080c"; x.fillRect(0, 0, w, h);
  if (S.ok) { const old = [S.w, S.h]; S.r.setPixelRatio(1); S.r.setSize(1080, 980, false); S.w = 0; S.paper(1080, 980); place(performance.now(), 1080, 980, true); S.r.setScissorTest(false); S.r.setViewport(0, 0, 1080, 980); S.r.render(S.scene, S.camera); x.drawImage(S.canvas, 0, 0); S.size(...old); S.paper(...old); }
  const g = x.createLinearGradient(0, 860, 0, 1010); g.addColorStop(0, "#07080c00"); g.addColorStop(1, "#07080c"); x.fillStyle = g; x.fillRect(0, 860, w, 150); x.fillStyle = "#07080c"; x.fillRect(0, 1009, w, 341);
  wide("extra-expanded"); let k = 132; const n = S.me.name; x.font = `900 ${k}px Anybody`; while (x.measureText(n).width > 950 && k > 30) x.font = `900 ${(k -= 3)}px Anybody`; x.fillStyle = "#fff"; x.fillText(n, 62, 1118); wide("normal");
  x.font = "500 25px Martian"; x.fillStyle = "#3df2b0"; x.fillText(rare(), 66, 1182); x.fillStyle = "#a9b0c0"; x.fillText(`${t("born", "nació el")} ${new Date().toLocaleDateString(lang === "es" ? "es-AR" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}`, 66, 1224); x.font = "500 23px Martian"; x.fillText(spaced(pet.code), 66, 1266); wide("expanded"); x.font = "900 32px Anybody"; x.fillStyle = "#fff"; x.fillText("stargotchi", 66, 1318); wide("normal");
  const a = el("a", { download: `${S.me.name.replace(/[^\p{L}\p{N}_-]+/gu, "-") || "stargotchi"}.png`, href: c.toDataURL("image/png") }); a.click();
}
async function usb(lines, wait) {
  const out = $("#usbSay"); out.hidden = false; if (!navigator.serial) { out.textContent = t("This browser can't talk to USB. Use Chrome or Edge on a computer.", "Este navegador no habla con USB. Usá Chrome o Edge en una computadora."); return; }
  try { if (!wire.live()) await wire.open(); let got = ""; for (const l of lines) got = await wire.ask(l, wait); out.textContent = got.trim(); toast(got.includes(wait) ? t("He's in your star now", "Ya está en tu estrella") : t("Your star didn't answer. Is it awake?", "Tu estrella no contestó. ¿Está despierta?")); }
  catch (e) { if (e.name === "NotFoundError") out.hidden = true; else out.textContent = String(e.message || e); }
}

// ── the booth ──
let hum = 0, jolt = -9e9, lookX = 0, lookY = 0, moodText = "";
function place(now, w, h, still) {
  const r = S.now.root, q = frameOf(S.now.settings), d = fit(S.camera, w, h, q.w, w < 700 && !still ? q.h + 16 : q.h, q.cx, w < 700 && !still ? q.cy - 7 : q.cy), k = calm() || still ? 0 : 1, m = S.extra.look && now - S.extra.lookT < 1800 ? S.extra.look : [0, 0]; lookX += (m[0] - lookX) * 0.07; lookY += (m[1] - lookY) * 0.07; const j = Math.max(0, 1 - (now - jolt) / 900);
  r.rotation.set(0.08 + (lookY * 0.1) * k, -0.16 + lookX * 0.18 * k + turnY * k, -0.03 + Math.sin(now / 36) * 0.18 * j * k); r.position.set(Math.sin(now / 26) * 4 * j * k, Math.sin(now / 1100) * 0.9 * k, 0); r.scale.setScalar(1); turnY *= 0.95; return d;
}
function frame(now) {
  if (!on) return; requestAnimationFrame(frame); if (S.busy) return; const ms = S.live(now), b = stage.getBoundingClientRect(); if (friend) { friend.pet.update(ms, { motion: [0, 0, 1], temp: 21, battery: 0.6 }); friend.pet.draw(friend.b.screen); }
  if (pet.buzz > 0.3 && now - hum > 90 && navigator.vibrate && navigator.userActivation?.hasBeenActive) { hum = now; navigator.vibrate(60); }      // on a phone, the purr is felt
  watch(); const z = pet.asleep, r = pet.reaction, m = z === 2 ? t("asleep", "durmiendo") : r ? R()[P.REACTIONS[r]] : z ? t("dozing off", "cabeceando") : pet.walking ? t("out for a walk", "caminando") : t("looking around", "mirando por ahí"), s = `${S.me.name}: ${m}`; if (s !== moodText) $("#mood").textContent = moodText = s;
  if (!S.ok) return; if (stage.clientWidth !== W || stage.clientHeight !== H || S.fresh) { W = stage.clientWidth; H = stage.clientHeight; S.fresh = false; S.size(W, H); S.paper(W, H); }
  if (b.bottom < 0) return; place(now, W, H); S.shoot();
}
let ready;
async function setup() {
  S = await getStage(); pet = S.me.pet; onLang(() => draw()); if (S.ok) hands(S, stage, { onTurn: (dx) => (turnY += dx * 0.008) });
  if (!S.ok) { const b = miniStar({ body, size: 360 }); stage.append(b); b.ready.then(() => { S.eyes.className = "eyes"; S.eyes.style.cssText = b.screen.style.cssText; b.screen.replaceWith(S.eyes); }); }
  $("#roll").onclick = () => become(P.rollCode(seed())); $("#filmIt").onclick = film; $("#undo").onclick = () => { if (past.length) { pet.code = past.pop(); pet.react(9); keep(); draw(); } }; radio();
}
export async function enter(rest) { await (ready ||= setup()); const asked = rest && TABS().some(([id]) => id === rest); if (asked) tab = rest; if (on) { if (asked) draw(); return; } on = true; draw(); keep(); if (S.ok) { explode(S.star, 0); show(S, S.star); if (S.mine && !plain()) { explode(S.mine, 0); show(S, S.mine); } stage.append(S.canvas); S.fresh = true; if (!plain()) build(S).then(() => { if (on && S.mine) { explode(S.mine, 0); show(S, S.mine); } }).catch((e) => console.warn(e)); } requestAnimationFrame(frame); window.sgStudio = { S, pet, card, get friend() { return friend; } }; }
export function leave() { on = false; calmTricks(S); camOff(); if (ear) { ear.stream.getTracks().forEach((x) => x.stop()); ear.ctx.close(); ear = null; live.mic = false; S.extra.loud = 0; } removeEventListener("devicemotion", onMove); Object.assign(S.extra, { motion: null, temp: 21, noise: 0, tilt: [0, 0], walk: false, battery: 0.8, speed: 1 }); live.move = false; }
