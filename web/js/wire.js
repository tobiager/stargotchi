// The USB cable: one open port, whoever wants to read or write.
let port = null, reader = null, text = "", ears = []; const enc = new TextEncoder();
const tell = () => ears.forEach((f) => f(text, !!port));
export const live = () => !!port;
export const pretending = () => !!port?.answer;
/** Talks to a star that isn't there: answer(line, say) replies in its place, until close(). */
export function pretend(answer) { port = { answer }; tell(); }
export const print = (x) => { text = (text + x).slice(-24000); tell(); };
export const watch = (f) => { ears = [f]; tell(); };
export async function open() {
  if (!navigator.serial) throw new Error("no serial"); if (port) return; const p = await navigator.serial.requestPort(); await p.open({ baudRate: 115200 }); port = p; tell(); listen(p);
}
async function listen(p) {
  const dec = new TextDecoder(); try { while (p.readable && port === p) { reader = p.readable.getReader(); try { for (;;) { const { value, done } = await reader.read(); if (done) break; print(dec.decode(value, { stream: true }).replace(/\r/g, "")); } } finally { reader.releaseLock(); } if (port !== p) break; } } catch (_) { /* unplugged */ }
  if (port === p) { port = null; tell(); } try { await p.close(); } catch (_) {}
}
export async function send(line) { if (!port) throw new Error("closed"); if (port.answer) { const to = port; setTimeout(() => to === port && to.answer(line, (x) => print(x + "\n")), 60); return; } const w = port.writable.getWriter(); try { await w.write(enc.encode("\n" + line + "\n")); } finally { w.releaseLock(); } }
/** Sends a line and gives back what he says until `end` shows up, or until he has been quiet too long. */
export async function ask(line, end, ms = 2500) { const from = text.length; let cut = 0; const t0 = Date.now(); await send(line); for (;;) { await new Promise((ok) => setTimeout(ok, 60)); cut = Math.min(from, text.length); const got = text.slice(cut); if (got.includes(end) || Date.now() - t0 > ms) return got; } }
export async function close() { const p = port; port = null; try { await reader?.cancel(); } catch (_) {} tell(); return p; }
