import { $, $$, el, t, onLang, toast } from "./lang.js";
import { getStage, fit, calm } from "./stage.js";
import { FINISHES, explode, ease, lerp } from "./scene.js";
import { BOARDS, SHAPES } from "./shell.js";
import { tidy, trace } from "./bodies.js";
import { SKIN, skin, miniStar, sketchOf, pick } from "./mini.js";
import { me, save as remember, ask, build, show, frameOf, toLink } from "./body.js";

let S, on = false, view = "front", open = 0, turn = 0, tilt = 0, W = 0, H = 0, info = null, busy = false, pad = false, mirror = true; const stage = $("#shellStage");
const NAMES = () => ({ star: t("Star", "Estrella"), heart: t("Heart", "Corazón"), cat: t("Cat", "Gato"), ghost: t("Ghost", "Fantasma"), bunny: t("Bunny", "Conejo"), flower: t("Flower", "Flor") });

async function rebuild() {
  busy = true; stats(); remember();
  if (!S.ok) { const b = miniStar({ body: { ...me }, finish: S.me.finish, size: 360 }); stage.replaceChildren(b); faced(b); }
  try { const d = await build(S); if (!d) return; info = d; busy = false; stats(); if (on && S.mine) show(S, S.mine); }
  catch (e) { busy = false; stats(); toast(t("Those measurements don't make a body: ", "Con esas medidas no sale un cuerpo: ") + e.message); }
}
let late; const go = (ms = 260) => { clearTimeout(late); late = setTimeout(rebuild, ms); };
const change = (o, again) => { Object.assign(me, o); go(); if (again) words(); };

function stats() {
  const b = $("#bodyStats"); if (!b) return; const [w, h, d] = info?.size || [0, 0, 0];
  b.replaceChildren(...[[info ? `${Math.round(w)} × ${Math.round(h)}` : "…", t("mm, front", "mm de frente")], [info ? d.toFixed(1) : "…", t("mm thick", "mm de grosor")], [info ? Math.round(info.cm3) + " cm³" : "…", t("of plastic", "de plástico")]].map(([a, c]) => el("div", {}, el("b", { textContent: a }), el("span", { textContent: c })))); b.style.opacity = busy ? 0.45 : 1;
}
async function save(part, name) {
  toast(t("Preparing the file…", "Preparando el archivo…"));
  try { const d = await ask([part], 0.35, true), u = URL.createObjectURL(new Blob([d.out[part]], { type: "model/stl" })), slug = `${me.text || ""} ${me.shape === "own" ? "" : me.shape}`.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "stargotchi"; el("a", { href: u, download: `${slug}-${part === "fit" ? "ring" : part}${me.metal ? "-metal" : ""}.stl` }).click(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast(name + ": " + t("ready to print", "listo para imprimir")); }
  catch (e) { toast(String(e.message || e)); }
}

// ── a body of your own: a finger, a picture or an emoji ──
function own(line) {
  const d = tidy(line); if (!d) return toast(t("That's too thin to hold a screen. Try something rounder.", "Eso es muy finito para llevar una pantalla. Probá con algo más redondo."));
  Object.assign(me, { shape: "own", path: d.path, size: +d.size.toFixed(2), ox: 0, oy: 0, eye: undefined }); pad = false; go(0); words(); toast(t("There he is. Move the screen around until you like it.", "Ahí está. Mové la pantalla hasta que te guste."));
}
const SIDE = 200;
function fromImage(draw) { const c = el("canvas", { width: SIDE, height: SIDE }), x = c.getContext("2d", { willReadFrequently: true }); draw(x); own(trace(x.getImageData(0, 0, SIDE, SIDE).data, SIDE)); }
async function picture(file) {
  if (!file) return; try {
    const b = await createImageBitmap(file), k = (SIDE - 16) / Math.max(b.width, b.height), c = el("canvas", { width: 32, height: 32 }), y = c.getContext("2d", { willReadFrequently: true }); y.drawImage(b, 0, 0, 32, 32);
    const px = y.getImageData(0, 0, 32, 32).data; let holes = 0; for (let i = 3; i < px.length; i += 4) holes += px[i] < 128;
    fromImage((x) => { if (holes < 30) { x.fillStyle = `rgb(${px[0]},${px[1]},${px[2]})`; x.fillRect(0, 0, SIDE, SIDE); } x.drawImage(b, (SIDE - b.width * k) / 2, (SIDE - b.height * k) / 2, b.width * k, b.height * k); });
  } catch (_) { toast(t("I can't open that picture. Try a PNG or a JPG.", "No puedo abrir esa imagen. Probá con un PNG o un JPG.")); }
}
function emoji(ch) { ch = String(ch).trim(); if (ch) fromImage((x) => { x.textAlign = "center"; x.textBaseline = "alphabetic"; x.font = "900 150px Anybody, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif"; const m = x.measureText(ch), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(1, (SIDE - 16) / Math.max(w, h)); x.translate(SIDE / 2, SIDE / 2); x.scale(k, k); x.fillText(ch, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }); }
function drawing() {
  const n = 640, c = el("canvas", { width: n, height: n, className: "pad" }), x = c.getContext("2d"); let line = [], down = false; c.setAttribute("aria-label", t("Draw the outline here", "Dibujá el contorno acá"));
  const paint = () => {
    x.fillStyle = "#1646d6"; x.fillRect(0, 0, n, n); x.fillStyle = "#ffffff1c"; for (let i = 0; i < n; i += 40) { x.fillRect(i, 0, 2, n); x.fillRect(0, i, n, 2); } x.setLineDash([12, 12]); x.lineWidth = 3; x.strokeStyle = "#ffffff80"; x.beginPath(); x.arc(n / 2, n / 2, 150, 0, 7); x.stroke(); if (mirror) { x.beginPath(); x.moveTo(n / 2, 20); x.lineTo(n / 2, n - 20); x.stroke(); } x.setLineDash([]);
    if (!line.length) { x.fillStyle = "#fff"; x.font = "600 30px Instrument, sans-serif"; x.textAlign = "center"; x.fillText(mirror ? t("Draw one half", "Dibujá una mitad") : t("Draw the outline", "Dibujá el contorno"), n / 2, n / 2 + 10); return; }
    x.lineWidth = 9; x.lineJoin = x.lineCap = "round"; x.strokeStyle = "#3df2b0"; x.fillStyle = "#3df2b040"; const p = whole(); x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); for (const q of mirror ? [line, line.map(([a, b]) => [n - a, b])] : [line]) { x.beginPath(); q.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }
  };
  const whole = () => (mirror ? [...line, ...line.map(([a, b]) => [n - a, b]).reverse()] : line), at = (e) => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * n, (e.clientY - b.top) / b.height * n].map((v) => Math.max(4, Math.min(n - 4, v))); };
  c.onpointerdown = (e) => { e.preventDefault(); down = true; line = [at(e)]; try { c.setPointerCapture(e.pointerId); } catch (_) {} paint(); }; c.onpointermove = (e) => { if (!down) return; const p = at(e), q = line.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 5) { line.push(p); paint(); } };
  c.onpointerup = c.onpointercancel = () => { if (!down) return; down = false; if (line.length < 8) { line = []; return paint(); } own(whole().map(([a, b]) => [a - n / 2, n / 2 - b])); };
  document.fonts.ready.then(paint); paint(); const m = el("input", { type: "checkbox", checked: mirror }); m.onchange = () => { mirror = m.checked; line = []; paint(); };
  return el("div", {}, c, el("label", { className: "sense" }, m, el("span", {}, el("b", { textContent: t("Both sides the same", "Los dos lados iguales") }), el("small", { textContent: t("You draw one half, the other copies it.", "Dibujás una mitad y la otra la copia.") }))));
}

const faced = (b) => { b.ready.then(() => S.me.pet.draw(b.screen)); return b; };
function words() {
  const seg = (list, get, set) => { const b = el("div", { className: "seg" }, ...list.map(([v, a]) => el("button", { type: "button", textContent: a, onclick: () => { set(v); [...b.children].forEach((x, i) => x.setAttribute("aria-pressed", list[i][0] === get())); } }))); [...b.children].forEach((x, i) => x.setAttribute("aria-pressed", list[i][0] === get())); return b; };
  const num = (k, label, small, step) => { const d = BOARDS[me.board][k], i = el("input", { type: "number", step, value: me[k] ?? d }); i.oninput = () => change({ [k]: +i.value === d ? undefined : +i.value }); return el("label", { className: "field" }, label, i, el("small", { textContent: small })); };
  const text = el("input", { type: "text", maxLength: 14, value: me.text }); text.oninput = () => change({ text: text.value });
  const box = (k, a, b) => { const c = el("input", { type: "checkbox", checked: me[k] }); c.onchange = () => change({ [k]: c.checked }); return el("label", { className: "sense" }, c, el("span", {}, el("b", { textContent: a }), el("small", { textContent: b }))); };
  const range = (k, a, lo, hi, way = 1) => { const i = el("input", { type: "range", min: lo, max: hi, step: 0.01, value: way * (me[k] || (k === "size" ? 1 : 0)) }); i.oninput = () => change({ [k]: way * +i.value }); return el("label", { className: "sl" }, el("span", { textContent: a }), el("span"), i); };
  const names = NAMES(), all = me.path ? [...SHAPES, "own"] : SHAPES;
  const icon = () => { const { d, box: [x0, y0, x1, y1] } = sketchOf({ shape: "own", path: me.path }), m = Math.max(x1 - x0, y1 - y0) + 6, cx = (x0 + x1) / 2, cy = -(y0 + y1) / 2, q = el("div", { className: "mini-star" }); q.innerHTML = `<svg viewBox="${cx - m / 2} ${cy - m / 2} ${m} ${m}"><path fill="#cfd6e4" fill-rule="evenodd" d="${d}M-18.600 0a18.6 18.6 0 0 0 37.2 0a18.6 18.6 0 0 0 -37.2 0Z"/></svg>`; return q; };
  const shapes = el("div", { className: "shapes" }, ...all.map((k) => { const b = el("button", { type: "button", onclick: () => change({ shape: k, eye: undefined }, true) }); b.dataset.shape = k; b.append(k === "own" ? icon() : faced(miniStar({ body: k, finish: S.me.finish, size: 200 })), el("span", { textContent: k === "own" ? t("Yours", "La tuya") : names[k] })); b.setAttribute("aria-pressed", me.shape === k); return b; }));
  const skins = el("div", { className: "skins" }, ...Object.keys(FINISHES).map((f) => { const b = el("button", { type: "button", onclick: () => { S.me.finish = f; S.setFinish?.(f); S.save(); [...skins.children].forEach((x) => x.setAttribute("aria-pressed", x === b)); } }); b.style.background = SKIN[f][1]; b.setAttribute("aria-label", skin(f)); b.setAttribute("aria-pressed", S.me.finish === f); return b; }));
  const dl = (p, a, c) => el("button", { className: "btn " + c, type: "button", textContent: a, onclick: () => save(p, a) });
  const file = el("input", { type: "file", accept: "image/*", hidden: true }); file.onchange = () => picture(file.files[0]);
  const ch = el("input", { type: "text", maxLength: 8, placeholder: "🐙", id: "emoji" }); ch.setAttribute("aria-label", t("An emoji or a letter", "Un emoji o una letra")); ch.onkeydown = (e) => e.key === "Enter" && emoji(ch.value); const stars = ["star", "flower"].includes(me.shape);
  $("#makerPanel").replaceChildren(
    el("h2", { textContent: t("His body", "Su cuerpo") }), el("p", { textContent: t("Blown up like a foil balloon, with room inside for the screen, the camera, the battery and four screws. What you see is what you print.", "Inflado como un globo metálico, con lugar adentro para la pantalla, la cámara, la batería y cuatro tornillos. Lo que ves es lo que se imprime.") }),
    el("p", { className: "go" }, el("button", { className: "btn m", type: "button", id: "bodyDice", textContent: t("Surprise me", "Sorprendeme"), onclick: () => { const f = pick(Object.keys(FINISHES)); S.me.finish = f; S.setFinish?.(f); S.save(); change({ shape: pick(SHAPES.filter((x) => x !== me.shape)), size: +(0.9 + Math.random() * 0.35).toFixed(2), eye: undefined }, true); } })),
    el("h3", { textContent: t("Shape", "Forma") }), shapes,
    el("h3", { textContent: t("Or draw your own", "O dibujá la tuya") }), el("p", { className: "go own" }, el("button", { className: "btn o", type: "button", id: "drawIt", textContent: t("Draw it", "Dibujarla"), onclick: () => { pad = !pad; words(); if (pad) $(".pad").scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); } }), el("button", { className: "btn o", type: "button", textContent: t("From a picture", "Desde una imagen"), onclick: () => file.click() }), file, el("span", { className: "emo" }, ch, el("button", { className: "btn o", type: "button", id: "emojiGo", textContent: t("Use emoji", "Usar emoji"), onclick: () => emoji(ch.value) }))),
    pad ? drawing() : el("p", {}, el("small", { textContent: t("Pictures work best with a plain background: a logo, a drawing, your cat's silhouette. Nothing leaves this device.", "Las imágenes andan mejor con fondo liso: un logo, un dibujo, la silueta de tu gato. Nada sale de este dispositivo.") })),
    el("h3", { textContent: t("Size", "Tamaño") }), range("size", t("Smaller ↔ bigger", "Más chico ↔ más grande"), 0.7, 1.6),
    ...(me.shape === "own" ? [range("ox", t("Screen: left ↔ right", "Pantalla: izquierda ↔ derecha"), -0.6, 0.6, -1), range("oy", t("Screen: down ↔ up", "Pantalla: abajo ↔ arriba"), -0.6, 0.6, -1)] : []),
    el("h3", { textContent: t("Finish, to see how it looks", "Acabado, para ver cómo queda") }), skins,
    el("h3", { textContent: t("What are you making it with?", "¿Con qué lo vas a hacer?") }), seg([[false, t("3D printer", "Impresora 3D")], [true, t("For real metal", "Para metal de verdad")]], () => !!me.metal, (v) => change({ metal: v || undefined }, true)), el("p", {}, el("small", {}, me.metal ? t("Hollow, with a little more air around the parts. ", "Hueco, con un poco más de aire alrededor de las piezas. ") : t("Prints with no supports. It can also be painted chrome. ", "Se imprime sin soportes. También se puede pintar cromado. "), el("a", { href: "#/build/metal", textContent: t("How to turn him into metal", "Cómo pasarlo a metal") }))),
    el("label", { className: "field" }, t("Engraved on the back", "Grabado en la tapa"), text, el("small", { textContent: t("Up to 14 letters. Leave it empty for none.", "Hasta 14 letras. Vacío para no grabar nada.") })),
    el("h3", { textContent: t("Which board", "Qué placa") }), seg([["camera", t("With camera", "Con cámara")], ["amoled", t("AMOLED screen, no camera", "Pantalla AMOLED, sin cámara")]], () => me.board, (v) => change({ board: v, pocket: undefined, depth: undefined, usb: undefined }, true)),
    ...(me.board === "camera" && !stars ? [el("h3", { textContent: t("Where the camera goes", "Dónde va la cámara") }), seg([[undefined, t("Automatic", "Automático")], [130, t("Left", "Izquierda")], [90, t("Middle", "Medio")], [50, t("Right", "Derecha")]], () => me.eye ?? undefined, (v) => change({ eye: v }))] : []),
    box("loop", t("Loop for a key ring", "Argolla para el llavero"), t("3.9 mm hole", "Agujero de 3,9 mm")),
    el("details", { className: "more" }, el("summary", { textContent: t("My parts measure something else", "Mis piezas miden otra cosa") }), num("pocket", t("Hole for the screen, mm", "Hueco de la pantalla, mm"), t("The disc plus some air. Loose ring: go down 0.2. Tight: go up 0.2.", "El disco más un poco de aire. Si el anillo baila, bajá 0,2. Si entra justo, subí 0,2."), 0.1), num("depth", t("Room inside, mm", "Espacio adentro, mm"), t("From the glass to the back of the battery, all stacked up.", "Del vidrio hasta atrás de la batería, todo apilado."), 0.5), num("usb", t("USB port, mm behind the glass", "Puerto USB, mm detrás del vidrio"), t("Measured to its middle.", "Medido hasta el centro."), 0.5)),
    el("div", { className: "stats", id: "bodyStats" }), el("p", { className: "go" }, dl("fit", t("The ring, first", "El anillo, primero"), "m"), dl("front", t("The front", "El frente"), "o"), dl("back", t("The back", "La tapa"), "o")),
    el("p", {}, el("small", { textContent: t("STL files, already the right way up. No supports.", "Archivos STL, ya orientados para imprimir. Sin soportes.") })),
    el("p", { className: "go" }, el("button", { className: "btn o", type: "button", id: "bodyLink", textContent: t("Copy a link to this body", "Copiar el link de este cuerpo"), onclick: link }), el("a", { className: "btn o", href: "#/studio", textContent: t("Now his face", "Ahora la cara") })));
  $("#views").replaceChildren(...[["front", t("Front", "Frente")], ["back", t("Back", "Atrás")], ["open", t("Open", "Abierto")]].map(([v, a]) => { const b = el("button", { type: "button", textContent: a, onclick: () => { view = v; turn = tilt = 0; $$("#views button").forEach((x) => x.setAttribute("aria-pressed", x === b)); } }); b.setAttribute("aria-pressed", v === view); return b; }));
  stage.closest(".maker").classList.toggle("sketching", pad); stats();                // on a phone, the pad needs the room
}
async function link() { const u = new URL(location.href.split("#")[0].split("?")[0]); u.search = new URLSearchParams({ b: toLink(me), f: S.me.finish }); u.hash = "/shell"; try { await navigator.clipboard.writeText(String(u)); toast(t("Copied", "Copiado")); } catch (_) { prompt("", String(u)); } }
let yaw = -0.3;
function frame(now) {
  if (!on) return; requestAnimationFrame(frame); S.live(now); if (!S.ok || !S.now) return; const star = S.now;
  if (stage.clientWidth !== W || stage.clientHeight !== H || S.fresh) { W = stage.clientWidth; H = stage.clientHeight; S.fresh = false; S.size(W, H); S.paper(W, H); }
  const b = stage.getBoundingClientRect(); if (b.bottom < 0) return; const k = calm() ? 1 : 0.1; open += ((view === "open" ? 1 : 0) - open) * k; const goal = view === "back" ? Math.PI - 0.35 : view === "open" ? -0.86 : -0.3; yaw += (goal - yaw) * k;
  const q = frameOf(star.settings), L = Math.max(q.w / 92, q.h / 112), c = Math.cos(yaw + turn); explode(star, ease(open), 0.92); star.root.rotation.set(lerp(0.12, 0.36, open) + tilt, yaw + turn, -0.04); star.root.position.set(0, 0, 0);
  fit(S.camera, W, H, lerp(q.w * 1.07, 210 + 40 * L, open), lerp(q.h, 105 + 25 * L, open), q.cx * c, q.cy); S.r.setScissorTest(false); S.r.setViewport(0, 0, W, H); S.r.render(S.scene, S.camera);
}
let ready;
async function setup() {
  S = await getStage(); onLang(words); let g = null;
  stage.addEventListener("pointerdown", (e) => { g = [e.clientX, e.clientY]; try { stage.setPointerCapture(e.pointerId); } catch (_) {} }); stage.addEventListener("pointermove", (e) => { if (!g) return; turn += (e.clientX - g[0]) * 0.009; tilt = Math.max(-0.9, Math.min(0.9, tilt + (e.clientY - g[1]) * 0.006)); g = [e.clientX, e.clientY]; }); const up = () => (g = null); stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
}
export async function enter() { await (ready ||= setup()); if (on) return; on = true; words(); if (S.ok) { show(S, S.mine || S.star); stage.append(S.canvas); S.fresh = true; } rebuild(); requestAnimationFrame(frame); window.sgBody = { me, own, S }; }
export function leave() { on = false; if (S?.ok) show(S, S.star); }
