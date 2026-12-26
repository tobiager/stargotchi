// The star, through the air. The same words as the USB console, over Bluetooth. firmware/main/phone.cpp is the other half.
import { store } from "./lang.js";
const id = (n) => `57a26074-c4b1-4e5a-9d3e-57a2607400${n}`, SVC = id("01"), RX = id("02"), TX = id("03");
const enc = new TextEncoder(), hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""), unhex = (s) => Uint8Array.from(s.match(/../g) || [], (x) => parseInt(x, 16));
const sub = () => crypto.subtle, sha = (...parts) => { const n = parts.reduce((a, p) => a + p.length, 0), all = new Uint8Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } return sub().digest("SHA-256", all); };
export const can = () => !!navigator.bluetooth?.requestDevice;

// The secret shared with each star. The browser keeps it in a form that can be used but never read back.
const db = () => new Promise((ok, no) => { const r = indexedDB.open("stargotchi", 1); r.onupgradeneeded = () => r.result.createObjectStore("keys"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const shelf = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const q = f(d.transaction("keys", mode).objectStore("keys")); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }).finally(() => d.close()); };
const keys = { all: () => shelf("readonly", (s) => s.getAll()).catch(() => []), put: (k, v) => shelf("readwrite", (s) => s.put(v, k)).catch(() => {}), clear: () => shelf("readwrite", (s) => s.clear()).catch(() => {}) };
const proof = async (key, nonce, who) => hex(await sub().sign("HMAC", key, new Uint8Array([...unhex(nonce), ...enc.encode(who)])));

let dev = null, rx = null, tail = "", waits = [], ears = [], open = false;
const tell = (e, x) => ears.forEach((f) => f(e, x));
/** f("live", {battery, power, mood, …}) every second, f("gone") when he's out of reach, f("back") when he returns. */
export const watch = (f) => { ears = [f]; };
export const live = () => open;
function heard(e) {
  tail += new TextDecoder().decode(e.target.value); const L = tail.split("\n"); tail = L.pop();
  for (const l of L) { if (l[0] === "~") { try { tell("live", JSON.parse(l.slice(1))); } catch (_) {} continue; } const w = waits.find((q) => q.test(l)); if (w) { waits.splice(waits.indexOf(w), 1); w.ok(l); } else tell("line", l); }
}
let turn = Promise.resolve();
const write = (line) => (turn = turn.catch(() => {}).then(async () => { const b = enc.encode(line + "\n"); for (let i = 0; i < b.length; i += 160) await rx.writeValueWithResponse(b.slice(i, i + 160)); }));
/** Says something and waits for the line that starts like one of `starts`. */
export async function ask(line, ...starts) {
  if (!rx) throw new Error("gone"); const p = new Promise((ok, no) => { const w = { ok, test: (l) => l.startsWith("ERR") || starts.some((s) => l.startsWith(s)) }; waits.push(w); setTimeout(() => { const i = waits.indexOf(w); if (i >= 0) { waits.splice(i, 1); no(new Error("quiet")); } }, 6000); });
  p.catch(() => {}); await write(line); const l = await p; if (l.startsWith("ERR")) throw new Error(l.slice(4)); return l;
}
export const send = (line) => ask(line, "OK");
export const all = async () => JSON.parse(await ask("json", "{"));

async function plug() {
  const g = await Promise.race([dev.gatt.connect(), new Promise((_, no) => setTimeout(() => no(new Error("far")), 12000))]), s = await g.getPrimaryService(SVC), tx = await s.getCharacteristic(TX); rx = await s.getCharacteristic(RX); tail = ""; waits = [];
  tx.addEventListener("characteristicvaluechanged", heard); await tx.startNotifications(); await new Promise((ok) => setTimeout(ok, 120));
}
async function enter(key) {
  const [, version, board, nonce] = (await ask("hello", "hello ")).split(" "), a = await ask("auth " + (await proof(key, nonce, "phone")), "auth ").catch(() => "auth no");
  if (!a.startsWith("auth ok") || a.slice(8) !== (await proof(key, nonce, "star"))) return false;                   // he knows the secret too, or he isn't him
  await keys.put(dev.id, key); store.set("star", "1"); open = true; await ask("live", "OK").catch(() => {}); return { version, board };
}
/** Links this phone. step(what) is told "touch" while he waits for a finger; digits() must give the six numbers on his screen. */
async function pair(step, digits) {
  let c; for (;;) { c = await ask("pair", "pair "); if (!c.startsWith("pair touch")) break; step("touch"); await new Promise((ok) => setTimeout(ok, 900)); if (!rx) throw new Error("gone"); }
  const mine = await sub().generateKey({ name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]), pub = new Uint8Array(await sub().exportKey("raw", mine.publicKey));
  const [, , theirs, salt] = (await ask("pair " + hex(pub), "pair key")).split(" "), his = unhex(theirs), s = unhex(salt);
  if (hex(await sha(his, s)) !== c.split(" ")[2]) throw new Error("fake");                                                 // not what he had committed to
  const h = new DataView(await sha(his, pub, s)), want = String(h.getUint32(0) % 1000000).padStart(6, "0"), said = String(await digits()).replace(/\D/g, "");
  if (said !== want) throw new Error("digits");
  const x = await sub().deriveBits({ name: "ECDH", public: await sub().importKey("raw", his, { name: "ECDH", namedCurve: "P-256" }, false, []) }, mine.privateKey, 256);
  return sub().importKey("raw", await sha(enc.encode("stargotchi"), new Uint8Array(x)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}
/** Connects, linking first if they have never met. Must be called from a click. */
export async function connect({ step = () => {}, digits }) {
  const known = await navigator.bluetooth.getDevices?.().catch(() => []) || []; dev = null; step("look");
  for (const d of known.slice(0, 2)) { dev = d; try { await plug(); break; } catch (_) { dev = null; } }
  if (!dev) { dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [SVC] }] }); step("join"); await plug(); }
  dev.removeEventListener("gattserverdisconnected", lost); dev.addEventListener("gattserverdisconnected", lost);
  for (const k of await keys.all()) { const ok = await enter(k); if (ok) return ok; }
  const ok = await enter(await pair(step, digits)); if (!ok) throw new Error("no"); return ok;
}
async function lost() {
  const was = open; open = false; rx = null; waits.splice(0).forEach((w) => w.ok("ERR gone")); if (!was) return; tell("gone");
  for (let i = 0; i < 40 && dev && !open; i++) { await new Promise((ok) => setTimeout(ok, i < 5 ? 1500 : 6000)); if (!dev || open) return; try { await plug(); for (const k of await keys.all()) if (await enter(k)) { tell("back"); return; } } catch (_) {} }
}
export function leave() { const d = dev; dev = null; rx = null; open = false; try { d?.gatt.disconnect(); } catch (_) {} }
export async function forget() { leave(); await keys.clear(); store.set("star", ""); }
