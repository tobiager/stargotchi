// A star made of nothing, for trying the console and the parts check without one: the same engine, answering the same words as firmware/main/console.cpp.
import { Engine as P } from "./engine.js";
import { store } from "./lang.js";
const cut = (v, a, b) => Math.min(b, Math.max(a, v)), HELP = `status            what he is feeling and what he can sense
dna [code]        show his DNA, or give him a new one from the editor
roll              a surprise new look
name <text>       up to 16 letters
look <n>          one of the 30720 faces of the gallery, by its number
do <reaction>     nothing dizzy shiver startled happy love angry sad laugh wink party cool shy yawn curious battery
fx <effect>       rainbow hearts stars glitch hypno loading error derp cry laugh shocked dead galaxy heartbeat fire rgb matrix warp ice dream disco static
demo [off]        everything he can do, one after another
hw                checks every part
battery           shows how much he has left
pretend temp <C>  or: sound <0..1>, walk <seconds>, battery <0..100>, cable, off
steps [n]         how far he has walked with you
set <key> <n>     shake loud cold tempoffset doze sleep bright rotate imurotate
camera on|off     meet on|off     motor on|off     phone on|off
phones [forget]   how many phones he trusts
defaults          forget everything, friends included, and start again`;
const FX = "none rainbow hearts stars glitch hypno loading error derp cry laugh shocked dead galaxy heartbeat fire rgb matrix warp ice dream disco static".split(" ");
/** canvas: where his face goes. Gives { run(line, say), draw(now), free() }. */
export async function star(canvas) {
  await P.load(); const fresh = () => ({ shake: 0.75, loud: 0.55, cold: 10, tempoffset: 0, doze: 30, sleep: 75, bright: 80, rotate: 0, imurotate: 0 }); let set = fresh(), on = { camera: "on", meet: "on", motor: "on", phone: "on" }, name = "stargotchi", pet = new P.Pet(P.valid(store.get("code") || "") || P.defaultCode(), 11), fake = {}, demo = 0, last = 0, phones = 0;
  const born = (code, say) => { pet.code = code; pet.react(4); say(`OK dna ${pet.code}`); }, level = () => fake.battery ?? 0.82;
  const run = (line, say) => {
    const [, cmd = "", arg = ""] = line.trim().match(/^(\S+)\s*(.*)$/) || [], c = cmd.toLowerCase(), a = arg.toLowerCase(); if (!c) return;
    if (c === "status") say(`STARGOTCHI pretend camera\nname     ${name}\ndna      ${pet.code}\ndoing    ${P.REACTIONS[pet.reaction]}${pet.asleep ? " (asleep)" : ""}\nfriends  0\nsteps    ${pet.steps}\nbattery  ${Math.round(level() * 100)}%${fake.power ? " charging" : ""}\ncamera   ${on.camera !== "on" ? "paused" : fake.power ? "resting while he charges or cools down" : "looking"}\nmeet     ${on.meet}\nmotor    ${on.motor}\nset      ${Object.entries(set).map(([k, v]) => k + " " + v).join("  ")}`);
    else if (c === "roll") born(P.rollCode((Math.random() * 2 ** 32) >>> 0), say);
    else if (c === "dna") { if (!arg) say(pet.code); else { const ok = P.valid(arg.replace(/\s/g, "")); ok ? born(ok, say) : say("ERR that code has a typo in it"); } }
    else if (c === "name" && arg) say(`OK name ${(name = arg.replace(/["\\]/g, "'").slice(0, 16))}`);
    else if (c === "do" && arg) { const i = P.REACTIONS.indexOf(a); i < 0 ? say("ERR he doesn't know that one, try: help") : (pet.react(i), say("OK " + arg)); }
    else if (c === "fx" && arg) { const i = FX.indexOf(a); i < 0 ? say("ERR he doesn't know that one, try: help") : (pet.fx(i, 6), say("OK " + arg)); }
    else if (c === "look" && arg) { const n = parseInt(arg), N = P.PALETTES * P.FACES * P.EXTRAS; n >= 1 && n <= N ? born(P.lookCode(n - 1), say) : say(`ERR a number from 1 to ${N}`); }
    else if (c === "demo") { demo = a === "off" ? 0 : 1; say("OK demo"); }
    else if (c === "battery") { pet.react(15); say(`OK battery ${Math.round(level() * 100)}% ${fake.power ? "charging" : ""}`); }
    else if (c === "hw") say("part screen ok if you can see him\npart touch ok\npart camera looking 9 pictures a second\npart microphone ok level 0.0031\npart battery ok 82%\npart motion none\npart temperature none\npart motor none\nOK hw");
    else if (c === "phones") { if (a === "forget") phones = 0; say(`OK phones ${phones}`); }
    else if (c === "steps") { if (arg) pet.steps = parseInt(arg) || 0; say(`OK steps ${pet.steps}`); }
    else if (c === "pretend" && arg) { const [w, v] = a.split(/\s+/); if (w === "off") fake = {}; else if (w === "temp" && v) fake.temp = cut(+v || 0, -40, 85); else if (w === "sound" && v) fake.loud = cut(+v || 0, 0, 1); else if (w === "battery" && v) fake.battery = cut(+v || 0, 0, 100) / 100; else if (w === "cable") { fake.power = v === "off" ? 0 : 1; fake.battery ??= 0.4; } else if (w === "walk") fake.walk = cut(v ? +v || 0 : 10, 1, 600) * 1000; else return say("ERR like this: pretend temp -5"); say("OK pretend " + w); }
    else if (c === "set" && arg) { const [key, v] = a.split(/\s+/); if (!v) say("ERR like this: set loud 0.6"); else if (!(key in set)) say("ERR unknown key, try: help"); else { set[key] = +v || 0; pet.tune({ shake: set.shake, loud: set.loud, cold: set.cold, doze: set.doze, sleep: set.sleep }); say("OK " + key); } }
    else if (c in on && arg) say(`OK ${c} ${(on[c] = a === "on" ? "on" : "off")}`);
    else if (c === "defaults") { set = fresh(); fake = {}; name = "stargotchi"; say("OK goodbye, hello"); pet.code = P.rollCode((Math.random() * 2 ** 32) >>> 0); pet.react(4); }
    else say(HELP);
  };
  return { run, draw(now) {
    const ms = Math.min(90, now - last); if (ms < 32) return; last = now; if (demo && now - demo > 3200) { const n = P.REACTIONS.length - 1 + P.FX - 1, i = Math.floor(now / 3200) % n; demo = now; i < P.REACTIONS.length - 1 ? pet.react(i + 1) : pet.fx(i - P.REACTIONS.length + 2, 3); }
    const s = { motion: [0, 0, 1], temp: (fake.temp ?? 21) + set.tempoffset, battery: level(), power: fake.power || 0, loud: fake.loud || 0 }; if (fake.walk > 0) { fake.walk -= ms; s.motion = [0, 1 + 0.32 * Math.sin(now / 1000 * 6.2832 * 1.85), 0.1]; }
    pet.update(ms, s); pet.draw(canvas); canvas.style.transform = `rotate(${(set.rotate & 3) * 90}deg)`; canvas.style.filter = `brightness(${0.35 + cut(set.bright, 5, 100) / 100 * 0.65})`;
  }, free() { pet.free(); } };
}
