// How much this computer can give. The page starts with everything, watches how long each frame takes, and what shows the least goes first.
//   0  everything        1  a little less detail        2  less detail, and faces at half speed        3  the 3D at half speed too, and the browser's own scroll
import { store } from "./lang.js";
const DETAIL = [[1.75, 1], [1.25, 0.85], [1, 0.75], [1, 0.6]], today = Math.floor(Date.now() / 864e5), watchers = [];      // pixels per dot of the screen: at most this many, times this
const asked = new URLSearchParams(location.search).get("level"), [was, day] = (store.get("level") || "0:0").split(":").map(Number);
let level = asked != null ? +asked || 0 : today - day < 7 ? Math.min(3, was || 0) : 0, last = 0, wait = 0, times = [];                 // what it learned last time holds for a week

export const quality = {
  get level() { return level; },
  set level(l) { level = Math.max(0, Math.min(3, l)); if (asked == null) store.set("level", `${level}:${today}`); watchers.forEach((f) => f(level)); },
  detail: (w, h) => Math.min(devicePixelRatio || 1, DETAIL[level][0], 2400 / Math.max(w, h, 1)) * DETAIL[level][1],
  /** Milliseconds between two drawings of the same face. */
  get blink() { return level > 1 ? 32 : 0; },
  watch(f) { watchers.push(f); f(level); },
  /** A page that has just arrived, or is still loading, is not a slow computer. */
  settle(ms = 2500) { wait = performance.now() + ms; times = []; },
};
/** Every page that moves calls this once per frame, with the time of the frame. */
export function pace(now) {
  const d = now - last; last = now; if (asked != null || level > 2 || now < wait) return; if (d <= 0 || d > 400) { times = []; return; }
  times.push(d); if (times.length < 36) return; times.sort((a, b) => a - b); const middle = times[18], bad = times[29]; times = [];
  if (middle > 40) quality.level += 2; else if (middle > 21 || bad > 34) quality.level++; else return; quality.settle(500);
}
quality.settle(2800);
