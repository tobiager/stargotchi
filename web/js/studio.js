import { $, $$, el, t, lang, onLang, store, toast, REPO } from "./lang.js";
import { getStage, hands, fit, calm, EV } from "./stage.js";
import { FINISHES, explode } from "./scene.js";
import { Engine as P } from "./engine.js";
import { miniStar, SKIN, seed, pick } from "./mini.js";
import { SHAPES } from "./shell.js";
import { me as body, build, plain, show, frameOf, toLink, fromLink } from "./body.js";

const VISION = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21"; // newer versions send usage metrics to Google, this one does not
const MODELS = "https://storage.googleapis.com/mediapipe-models";
let S, pet, on = false, tab = "play", friend = null, turnY = 0, W = 0, H = 0; const past = [], stage = $("#studioStage"), panel = $("#panel");
const R = () => Object.fromEntries(P.REACTIONS.map((r, i) => [r, [t("nothing", "nada"), t("dizzy", "mareado"), t("shivering", "con frío"), t("startled", "asustado"), t("happy", "contento"), t("in love", "enamorado"), t("angry", "enojado"), t("sad", "triste"), t("laughing", "a las risas"), t("winking", "guiña"), t("partying", "de fiesta"), t("cool", "canchero"), t("shy", "tímido"), t("yawning", "bosteza"), t("curious", "curioso"), t("low battery", "sin batería")][i]]));
const TABS = () => [["play", t("Play", "Jugar")], ["look", t("Face", "Cara")], ["soul", t("Character", "Carácter")], ["meet", t("Friends", "Amigos")], ["send", t("Take him home", "Llevártelo")]];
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
let probe;
function swatches() {
  probe ||= new P.Pet(null, 5);
  $$("[data-gene]", panel).forEach((box) => { const g = +box.dataset.gene; [...box.children].forEach((b, i) => { probe.free(); probe.p = new P.Pet(pet.code, 5).p; probe.set(g, i); for (let k = 0; k < 40; k++) probe.update(33, {}); probe.draw(b.firstChild); b.setAttribute("aria-pressed", pet.get(g) === i); }); });
  $$("[data-pal]", panel).forEach((b) => b.setAttribute("aria-pressed", b.dataset.pal === [G.body, G.accent, G.ink].map((g) => pet.get(g)).join()));
  $$("input[data-color]", panel).forEach((c) => (c.value = hex(pet.get(+c.dataset.color))));
}
const G = P.G, ES = { orb: "redondo", pill: "píldora", block: "cuadrado", gumdrop: "gomita", bean: "poroto", almond: "almendra", kite: "rombo", hex: "hexágono", drop: "gota", shield: "escudo", star: "estrella", heart: "corazón", moon: "luna", slim: "finito", wide: "ancho", pixel: "píxel", dot: "punto", big: "grande", slit: "gato", goat: "cabra", spark: "destello", gem: "gema", ring: "aro", plus: "cruz", none: "nada", toon: "dibujito", half: "mitad", tiny: "chiquito", flat: "liso", fade: "degradé", rim: "borde", split: "dos tonos", stripes: "rayas", galaxy: "galaxia", holo: "holográfico", pixels: "píxeles", iris: "iris", target: "tiro al blanco", hollow: "hueco", glow: "brillo", rays: "rayos", swirl: "espiral", checker: "damero", comic: "historieta", open: "abierto", sleepy: "con sueño", grumpy: "gruñón", puppy: "cachorrito", sly: "pícaro", smug: "agrandado", skeptic: "desconfiado", squint: "entrecerrado", feline: "felino", sideeye: "de reojo", shock: "en shock", derp: "bizco para afuera", drowsy: "cabeceando", cheeky: "canchero", crossed: "bizco", dreamy: "soñador", bubble: "burbuja", window: "ventana", crescent: "arco", double: "doble", twins: "iguales", swap: "al revés", opposite: "color opuesto", small: "uno más chico", pinhole: "pupila mínima", lazy: "uno a medio abrir", odd: "nada que ver", lashes: "pestañas", eyeliner: "delineado", glasses: "anteojos", square: "anteojos cuadrados", shades: "de sol", monocle: "monóculo", patch: "parche", scar: "cicatriz", hearts: "corazones", stars: "estrellas", visor: "visor", bandaid: "curita", goggles: "antiparras", mask: "antifaz", cinema: "de cine 3D", halo: "aureola", horns: "cuernos", cat: "gato", bunny: "conejo", crown: "corona", antenna: "antena", bow: "moño", flower: "flor", party: "bonete", cap: "gorra", beanie: "gorro de lana", unicorn: "unicornio", sprout: "brote", flame: "fuego", headphones: "auriculares", soft: "suaves", thick: "gruesas", angry: "enojadas", worried: "preocupadas", raised: "una levantada", notched: "cortadas", blush: "colorete", freckles: "pecas", whiskers: "bigotes de gato", tear: "lágrima", lines: "rayitas", smile: "sonrisa", fang: "colmillo", tongue: "lengua", grin: "dientes", oh: "oh", wobble: "temblorosa", smirk: "media sonrisa", frown: "triste", beak: "pico", moustache: "bigote", kiss: "besito", stitches: "cosida" };
const ROOMS = () => [["eyes", t("Eyes", "Ojos"), [["shape", t("Shape", "Forma")], ["lid", t("His look", "La mirada")], ["pupil", t("Pupils", "Pupilas")], ["finish", t("Pattern", "Estampado")], ["shine", t("The light in them", "El brillo")], ["duo", t("One eye different", "Un ojo distinto")]]],
  ["colour", t("Colours", "Colores"), []], ["wear", t("Wearing", "Accesorios"), [["head", t("On his head", "En la cabeza")], ["wear", t("On his eyes", "En los ojos")], ["brow", t("Eyebrows", "Cejas")], ["cheek", t("Cheeks", "Cachetes")], ["mouth", t("Mouth", "Boca")]]], ["size", t("Sizes", "Tamaños"), []]];
let room = "eyes";
function shuffle() {                                             // the dice, for one room only
  const from = new P.Pet(P.rollCode(seed()), 5), r = ROOMS().find((x) => x[0] === room); remember();
  const list = room === "colour" ? ["body", "accent", "ink"] : room === "size" ? ["size", "gap", "tilt", "tall", "pupilSize"] : r[2].map((x) => x[0]);
  for (const g of list) pet.set(G[g], room === "wear" && Math.random() < 0.45 ? 1 + Math.floor(Math.random() * (P.LOOKS[g].length - 1)) : from.get(G[g]));
  from.free(); pet.react(14); keep(); draw();
}
const colour = (g, name, small) => { const c = el("input", { type: "color", value: hex(pet.get(G[g])) }); c.dataset.color = G[g]; let fresh = true; c.oninput = () => { if (fresh) { remember(); fresh = false; } pet.set(G[g], unhex(c.value)); keep(); }; c.onchange = () => { fresh = true; swatches(); }; return el("label", {}, name, c, small ? el("small", { textContent: small }) : ""); };
function wardrobe() {
  const r = ROOMS().find((x) => x[0] === room), out = r[2].flatMap(([g, name]) => { const box = el("div", { className: "sw" }, ...P.LOOKS[g].map((n, i) => { const say = t(n, ES[n] || n), b = el("button", { type: "button", title: say, onclick: () => gene(G[g], i) }, el("canvas", { width: 120, height: 120 })); b.setAttribute("aria-label", say); return b; })); box.dataset.gene = G[g]; return [el("h3", { textContent: name }), box]; });
  if (room === "colour") out.push(
    el("h3", { textContent: t("Ready made", "Ya combinados") }), el("div", { className: "pals" }, ...P.palettes().map((p) => { const b = el("button", { type: "button", onclick: () => { remember(); [G.body, G.accent, G.ink].forEach((g, i) => pet.set(g, p[i])); keep(); swatches(); } }); b.dataset.pal = p.join(); b.style.background = `radial-gradient(circle at 50% 50%, ${hex(p[2])} 0 27%, ${hex(p[1])} 28% 46%, ${hex(p[0])} 47%)`; b.setAttribute("aria-label", p.map(hex).join(" ")); return b; })),
    el("h3", { textContent: t("Or any you like", "O los que quieras") }), el("div", { className: "colors" }, colour("body", t("Eyes", "Ojos")), colour("accent", t("Light side", "Lado claro")), colour("ink", t("Pupils", "Pupilas")), colour("back", t("Background", "Fondo")), colour("trim", t("What he wears", "Accesorios"), t("Black: each its own", "Negro: cada uno el suyo"))));
  if (room === "size") out.push(...[["size", t("Size", "Tamaño")], ["tall", t("Height", "Alto")], ["gap", t("Distance", "Distancia")], ["tilt", t("Tilt", "Inclinación")], ["pupilSize", t("Pupils", "Pupilas")]].map(([g, n]) => slider(n, "", G[g])));
  return out;
}
const PAGES = {
  play: () => [
    el("h2", { textContent: t("Bother him a little", "Molestalo un poco") }), say("p", t("This is the same program that runs on the star. Tap his screen, stroke it, or grab the body and wag it.", "Es el mismo programa que corre en la estrella. Tocale la pantalla, acariciala, o agarrá el cuerpo y sacudilo.")),
    el("h3", { textContent: t("Something happens", "Pasa algo") }), chips([[t("Shake", "Sacudir"), () => { S.extra.shake = 900; jolt = performance.now(); }], [t("Poke", "Tocar"), () => pet.trigger(EV.tap)], [t("Stroke", "Acariciar"), () => pet.trigger(EV.stroke)], [t("Shout", "Gritar"), () => (S.extra.loudT = 160)], [t("Cold", "Frío"), () => (S.extra.cold = 5000)], [t("Low battery", "Sin batería"), () => pet.react(15)]]),
    el("h3", { textContent: t("Or go straight to a mood", "O directo a un humor") }), chips(P.REACTIONS.slice(1, 15).map((r, i) => [R()[r], () => pet.react(i + 1)])),
    el("h3", { textContent: t("Lend him your senses", "Prestale tus sentidos") }),
    toggle("cam", t("My camera", "Mi cámara"), t("He follows your face and reads hand signs: thumbs up or down, open palm, V, one finger. It downloads about 20 MB, and the picture stays on this device.", "Sigue tu cara y lee señas: pulgar arriba o abajo, palma, V, un dedo. Baja unos 20 MB y la imagen no sale de este dispositivo."), camera),
    el("div", { className: "cam", id: "camBox", hidden: !live.cam }, live.video || (live.video = Object.assign(el("video"), { muted: true, playsInline: true })), el("p", { className: "mono", id: "camSay" })),
    toggle("mic", t("My microphone", "Mi micrófono"), t("Only how loud it is. Clap.", "Solo el volumen. Aplaudí."), mic),
    toggle("move", t("My phone's movement", "El movimiento del celu"), t("Tilt it, shake it.", "Inclinalo, sacudilo."), move),
  ],
  look: () => [
    el("h2", { textContent: t("His face", "La cara") }), say("p", t("Combine anything with anything. \"Surprise me\" only changes this page.", "Combiná todo con todo. \"Sorprendeme\" cambia solo esta página.")),
    el("div", { className: "rooms" }, el("div", { className: "seg" }, ...ROOMS().map(([id, n]) => { const b = el("button", { type: "button", textContent: n, onclick: () => { room = id; draw(); } }); b.setAttribute("aria-pressed", id === room); return b; })), el("button", { className: "btn y dice", type: "button", id: "roomDice", textContent: t("Surprise me", "Sorprendeme"), onclick: shuffle })),
    ...wardrobe(),
    el("h3", { textContent: t("Plastic", "Plástico") }), el("div", { className: "skins" }, ...Object.keys(FINISHES).map((f) => { const b = el("button", { type: "button", onclick: () => { S.me.finish = f; S.setFinish?.(f); keep(); $$(".skins button", panel).forEach((n) => n.setAttribute("aria-pressed", n === b)); } }); b.style.background = SKIN[f][0]; b.setAttribute("aria-label", f); b.setAttribute("aria-pressed", S.me.finish === f); return b; })),
    el("p", {}, el("a", { href: "#/shell", textContent: t("Give him another body: a cat, a ghost, or one you draw", "Darle otro cuerpo: un gato, un fantasma, o uno que dibujes") })),
  ],
  soul: () => [
    el("h2", { textContent: t("What he is like", "Cómo es") }),
    ...[[t("Calm", "Tranquilo"), t("Restless", "Inquieto")], [t("Scaredy", "Miedoso"), t("Brave", "Valiente")], [t("Aloof", "Distante"), t("Cuddly", "Mimoso")], [t("Patient", "Paciente"), t("Short fuse", "Calentón")], [t("Homebody", "Casero"), t("Curious", "Curioso")], [t("Night owl", "Trasnochador"), t("Sleepyhead", "Dormilón")]].map(([a, b], i) => slider(a, b, G.trait + i)),
    el("h3", { textContent: t("How he reacts", "Cómo reacciona") }), el("div", { className: "reacts" }, ...[t("When shaken", "Si lo sacuden"), t("When poked", "Si lo tocan"), t("When stroked", "Si lo acarician"), t("At a loud noise", "Con un ruido fuerte"), t("In the cold", "Con frío"), t("When he sees you", "Cuando te ve"), t("Thumbs up", "Pulgar arriba"), t("Thumbs down", "Pulgar abajo"), t("Open palm", "Palma abierta"), t("V sign", "Dedos en V"), t("One finger", "Un dedo"), t("Meeting another", "Al cruzarse con otro")].map((n, i) => { const s = el("select", {}, ...P.REACTIONS.map((r, k) => el("option", { value: k, textContent: R()[r] }))); s.value = pet.get(G.react + i); s.onchange = () => { gene(G.react + i, +s.value); pet.react(+s.value); }; return el("label", {}, n, s); })),
  ],
  meet: () => [
    el("h2", { textContent: t("He's better with company", "Mejor acompañado") }), say("p", t("Two real stars recognise each other over Bluetooth. Here you can try it with a friend's link, with a stranger, or by opening this page in two windows.", "Dos estrellas de verdad se reconocen por Bluetooth. Acá podés probarlo con el link de un amigo, con un desconocido, o abriendo esta página en dos ventanas.")),
    el("label", { className: "field" }, t("A friend's link or code", "El link o código de un amigo"), Object.assign(el("input", { type: "text", id: "fcode", autocomplete: "off" }), { onkeydown: (e) => e.key === "Enter" && invite() })),
    el("p", { className: "go" }, el("button", { className: "btn b", type: "button", textContent: t("Invite", "Invitar"), onclick: invite }), el("button", { className: "btn l", type: "button", textContent: t("A stranger", "Un desconocido"), onclick: () => bring(P.rollCode(seed())) })),
    ...(friend ? [el("h3", { textContent: t("Now they're together", "Ya están juntos") }), el("p", { className: "go" }, el("button", { className: "btn b", type: "button", textContent: t("Say hello again", "Que se saluden de nuevo"), onclick: greet }), el("button", { className: "btn y", type: "button", textContent: t("A child of both", "Un hijo de los dos"), onclick: () => { become(P.mixCode(pet, friend.pet, seed())); toast(t("A bit of each", "Un poco de cada uno")); } }), el("button", { className: "btn l", type: "button", textContent: t("Goodbye", "Chau"), onclick: () => { friend.pet.free(); friend = null; $("#mate").hidden = true; draw(); } }))] : []),
  ],
  send: () => {
    const name = el("input", { type: "text", maxLength: 16, value: S.me.name }); name.oninput = () => { S.me.name = name.value.trim() || "stargotchi"; keep(); };
    const box = el("p", { className: "code", textContent: spaced(pet.code) });
    return [
      el("h2", { textContent: t("Take him home", "Llevátelo") }), el("label", { className: "field" }, t("His name", "Su nombre"), name),
      el("h3", { textContent: t("Show him off", "Presumilo") }), el("p", { className: "go", style: "margin-top:0" }, el("button", { className: "btn y", type: "button", textContent: t("Birth card", "Tarjeta de nacimiento"), onclick: card }), el("button", { className: "btn l", type: "button", textContent: t("Copy his link", "Copiar su link"), onclick: () => copy(link()) })),
      el("h3", { textContent: t("Send him to your star", "Mandarlo a tu estrella") }), say("p", t("Plug the star in with its USB cable, in Chrome or Edge on a computer.", "Conectá la estrella con su cable USB, en Chrome o Edge desde una computadora.")), el("p", { className: "go" }, el("button", { className: "btn b", type: "button", textContent: t("Send over USB", "Mandar por USB"), onclick: () => usb(`\nname ${S.me.name}\ndna ${pet.code}\n`, "OK dna") })),
      el("label", { className: "field" }, t("Or type a command", "O escribí un comando"), Object.assign(el("input", { type: "text", placeholder: "status", autocapitalize: "off", autocomplete: "off", spellcheck: false }), { onkeydown: (e) => { if (e.key === "Enter") usb("\n" + (e.target.value.trim() || "help") + "\n"); } })), el("pre", { id: "usbSay", hidden: true }),
      el("h3", { textContent: t("His DNA", "Su ADN") }), say("p", `<b>${rare(true)}</b> ${t("These 42 characters are all of him.", "Estos 42 caracteres son todo él.")}`), box, el("p", { className: "go" }, el("button", { className: "btn l", type: "button", textContent: t("Copy the code", "Copiar el código"), onclick: () => copy(pet.code) })),
    ];
  },
};
const spaced = (c) => c.replace(/(.{6})(?=.)/g, "$1 ");
function rare(long) {
  const n = pet.rarer; if (n < 0) return t("One of a kind", "Único") + (long ? t(": nobody is born like this.", ": nadie nace así.") : "");
  const name = [t("Common", "Común"), t("Rare", "Raro"), t("Very rare", "Muy raro"), t("Legendary", "Legendario")][pet.rarity], p = n >= 990 ? (n / 10).toFixed(1) : Math.floor(n / 10);
  return long ? `${name}: ${t(`rarer than ${p}% of newborns.`, `más raro que el ${String(p).replace(".", ",")}% de los que nacen.`)}` : name;
}
function draw() {
  $("#tabs").replaceChildren(...TABS().map(([id, n]) => { const b = el("button", { type: "button", textContent: n, onclick: () => { tab = id; draw(); $(".studio .desk").scrollIntoView({ block: innerWidth < 860 ? "nearest" : "start" }); } }); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", id === tab); return b; }));
  panel.replaceChildren(...PAGES[tab]()); if (tab === "look") swatches();
}

// ── friends ──
function bring(code, finish, shape) {
  friend?.pet.free(); const b = miniStar({ body: shape || pick(SHAPES), finish: SKIN[finish] ? finish : pick(Object.keys(SKIN)), size: 300 }); b.style.setProperty("--behind", "#1747c9"); friend = { pet: new P.Pet(code), b, from: null }; $("#mate").replaceChildren(b); $("#mate").hidden = false; setTimeout(greet, 600); if (tab === "meet") draw();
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
      const g = hand.recognizeForVideo(shot, now + 0.1).gestures?.[0]?.[0], ev = g && g.score > 0.6 ? SIGN[g.categoryName] : null; S.extra.sign = ev ?? null;
      tellMe(ev != null ? { 6: t("thumbs up!", "¡pulgar arriba!"), 7: t("thumbs down", "pulgar abajo"), 8: t("a palm", "una palma"), 9: t("peace", "dedos en V"), 10: t("one finger", "un dedo") }[ev] : f ? t("he sees you", "te está viendo") : t("he's looking for you", "te está buscando"));
    }
    setTimeout(see, 90);
  })();
}

// ── keepsakes ──
const link = () => { const u = new URL(location.href.split("#")[0].split("?")[0]); u.search = new URLSearchParams({ p: pet.code, n: S.me.name, f: S.me.finish, b: toLink(body) }); u.hash = "/studio"; return String(u); };
async function copy(x) { try { await navigator.clipboard.writeText(x); } catch (_) { const a = el("textarea", { value: x }); document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } toast(t("Copied", "Copiado")); }
async function card() {
  await Promise.all([document.fonts.load("90px Bagel"), document.fonts.load("24px Martian")]); const w = 1080, h = 1350, c = el("canvas", { width: w, height: h }), x = c.getContext("2d");
  x.fillStyle = "#1747c9"; x.fillRect(0, 0, w, h); x.fillStyle = "#ffffff16"; for (let i = 0; i < w; i += 45) x.fillRect(i, 0, 2, h); for (let i = 0; i < h; i += 45) x.fillRect(0, i, w, 2);
  if (S.ok) { const old = [S.w, S.h]; S.r.setPixelRatio(1); S.r.setSize(1080, 1000, false); S.w = 0; S.paper(1080, 1000, "#1747c9", "rgba(255,255,255,.086)", 45); place(performance.now(), 1080, 1000, true); S.r.setViewport(0, 0, 1080, 1000); S.r.render(S.scene, S.camera); x.drawImage(S.canvas, 0, 0); S.size(...old); S.paper(...old); }
  x.fillStyle = "#ffd23f"; x.fillRect(0, 1000, w, 350); x.fillStyle = "#14206b"; x.textAlign = "left"; x.font = "118px Bagel"; let n = S.me.name; while (x.measureText(n).width > 940) x.font = parseInt(x.font) - 4 + "px Bagel"; x.fillText(n, 66, 1136);
  x.font = "600 25px Martian"; x.fillText(`${t("born", "nació el")} ${new Date().toLocaleDateString(lang === "es" ? "es-AR" : "en-GB", { day: "numeric", month: "long", year: "numeric" })} · ${rare().toLowerCase()}`, 70, 1200); x.font = "500 24px Martian"; x.fillText(spaced(pet.code), 70, 1252); x.font = "36px Bagel"; x.fillText("stargotchi", 70, 1312);
  const a = el("a", { download: `${S.me.name.replace(/[^\p{L}\p{N}_-]+/gu, "-") || "stargotchi"}.png`, href: c.toDataURL("image/png") }); a.click();
}
async function usb(text, wait) {
  const out = $("#usbSay"); out.hidden = false; if (!navigator.serial) { out.textContent = t("This browser can't talk to USB. Use Chrome or Edge on a computer.", "Este navegador no habla con USB. Usá Chrome o Edge en una computadora."); return; }
  let port, reader; try {
    port = await navigator.serial.requestPort(); await port.open({ baudRate: 115200 }); out.textContent = ""; const w = port.writable.getWriter(); await w.write(new TextEncoder().encode(text)); w.releaseLock();
    reader = port.readable.getReader(); const dec = new TextDecoder(); let got = ""; const stop = setTimeout(() => reader.cancel(), 2500); for (;;) { const { value, done } = await reader.read(); if (done) break; got += dec.decode(value, { stream: true }); out.textContent = got.slice(-1800); if (wait && got.includes(wait)) break; } clearTimeout(stop);
    if (wait) toast(got.includes(wait) ? t("He's in your star now", "Ya está en tu estrella") : t("Your star didn't answer. Is it awake?", "Tu estrella no contestó. ¿Está despierta?"));
  } catch (e) { if (e.name === "NotFoundError") out.hidden = true; else out.textContent = String(e.message || e); } finally { try { reader?.releaseLock(); } catch (_) {} try { await port?.close(); } catch (_) {} }
}

// ── the booth ──
let jolt = -9e9, lookX = 0, lookY = 0, moodText = "";
function place(now, w, h, still) {
  const r = S.now.root, q = frameOf(S.now.settings), d = fit(S.camera, w, h, q.w, w < 700 && !still ? q.h - 8 : q.h, q.cx, q.cy), k = calm() || still ? 0 : 1, m = S.extra.look && now - S.extra.lookT < 1800 ? S.extra.look : [0, 0]; lookX += (m[0] - lookX) * 0.07; lookY += (m[1] - lookY) * 0.07; const j = Math.max(0, 1 - (now - jolt) / 900);
  r.rotation.set(0.08 + (lookY * 0.1) * k, -0.16 + lookX * 0.18 * k + turnY * k, -0.03 + Math.sin(now / 36) * 0.18 * j * k); r.position.set(Math.sin(now / 26) * 4 * j * k, Math.sin(now / 1100) * 0.9 * k, 0); r.scale.setScalar(1); turnY *= 0.95; return d;
}
function frame(now) {
  if (!on) return; requestAnimationFrame(frame); const ms = S.live(now), b = stage.getBoundingClientRect(); if (friend) { friend.pet.update(ms, { motion: [0, 0, 1], temp: 21, battery: 0.6 }); friend.pet.draw(friend.b.screen); }
  const z = pet.asleep, r = pet.reaction, m = z === 2 ? t("asleep", "durmiendo") : r ? R()[P.REACTIONS[r]] : z ? t("dozing off", "cabeceando") : t("looking around", "mirando por ahí"), s = `${S.me.name}: ${m}`; if (s !== moodText) $("#mood").textContent = moodText = s;
  if (!S.ok) return; if (stage.clientWidth !== W || stage.clientHeight !== H || S.fresh) { W = stage.clientWidth; H = stage.clientHeight; S.fresh = false; S.size(W, H); S.paper(W, H); }
  if (b.bottom < 0) return; place(now, W, H); S.r.setScissorTest(false); S.r.setViewport(0, 0, W, H); S.r.render(S.scene, S.camera);
}
let ready;
async function setup() {
  S = await getStage(); pet = S.me.pet; onLang(() => draw()); if (S.ok) hands(S, stage, { onTurn: (dx) => (turnY += dx * 0.008) });
  if (!S.ok) { const b = miniStar({ body, size: 360 }); b.style.cssText = "position:absolute;inset:12% 18%;aspect-ratio:auto"; b.screen.replaceWith(S.eyes); stage.append(b); }
  $("#roll").onclick = () => become(P.rollCode(seed())); $("#undo").onclick = () => { if (past.length) { pet.code = past.pop(); pet.react(9); keep(); draw(); } }; radio();
}
export async function enter() { await (ready ||= setup()); if (on) return; on = true; draw(); keep(); if (S.ok) { explode(S.star, 0); show(S, S.star); if (S.mine && !plain()) { explode(S.mine, 0); show(S, S.mine); } stage.append(S.canvas); S.fresh = true; if (!plain()) build(S).then(() => { if (on && S.mine) { explode(S.mine, 0); show(S, S.mine); } }).catch((e) => console.warn(e)); } requestAnimationFrame(frame); window.sgStudio = { S, pet, card, get friend() { return friend; } }; }
export function leave() { on = false; camOff(); if (ear) { ear.stream.getTracks().forEach((x) => x.stop()); ear.ctx.close(); ear = null; live.mic = false; S.extra.loud = 0; } removeEventListener("devicemotion", onMove); S.extra.motion = null; live.move = false; }
