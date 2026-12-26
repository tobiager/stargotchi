// A few of them peeking over the big name at the end, following whoever moves.
import { $ } from "./lang.js";
import { Engine } from "./engine.js";
import { miniStar } from "./mini.js";
export async function start() {
  await Engine.load(); const box = $("#peek"), n = innerWidth < 700 ? 3 : 5, who = [["star", "chrome"], ["cat", "gold"], ["ghost", "prism"], ["bunny", "rose"], ["heart", "onyx"]]; let all = null, on = false, look = [0, 0], last = 0;
  const make = () => who.slice(0, n).map(([body, finish], i) => { const b = miniStar({ body, finish, size: 200 }); Object.assign(b.style, { width: "clamp(7rem,14vw,13rem)", left: `${(100 / n) * (i + 0.5) + (i % 2 ? 2 : -3)}%`, top: `${[34, 8, 40, 14, 26][i]}%`, transform: `translate(-50%, 0) rotate(${[-12, 7, -4, 13, -8][i]}deg)` }); box.append(b); return { b, pet: new Engine.Pet(Engine.lookCode([256, 11541, 23310, 17893, 30011][i])) }; });
  addEventListener("pointermove", (e) => (look = [e.clientX, e.clientY]), { passive: true });
  function frame(now) { if (!on) return; requestAnimationFrame(frame); if (now - last < 40) return; const ms = Math.min(90, now - last); last = now; for (const a of all) { const r = a.b.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (look[0] - r.left - r.width / 2) / 420)), y = Math.max(-1, Math.min(1, (look[1] - r.top - r.height / 2) / 320)); a.pet.update(ms, { motion: [x * 0.9, y * 0.9, 1], temp: 21, battery: 0.8 }); a.pet.draw(a.b.screen); } }
  new IntersectionObserver((e) => { const was = on; on = e.at(-1).isIntersecting; if (on) all ||= make(); if (on && !was) requestAnimationFrame(frame); }, { rootMargin: "300px" }).observe($("footer"));
}
