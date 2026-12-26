// A few of them peeking over the footer, following whoever moves.
import { $, el } from "./lang.js";
import { Engine } from "./engine.js";
import { miniStar } from "./mini.js";
export async function start() {
  await Engine.load(); const box = $("#peek"), skins = ["sun", "coral", "grape", "clear", "lime"], n = innerWidth < 700 ? 3 : 5;
  const all = skins.slice(0, n).map((finish, i) => { const b = miniStar({ body: ["star", "cat", "ghost", "frog", "bunny"][i], finish, size: 180 }); Object.assign(b.style, { position: "absolute", width: "clamp(6.500rem,13vw,11rem)", left: `${(100 / n) * (i + 0.5) + (i % 2 ? 2 : -3)}%`, top: `${[34, 12, 44, 6, 28][i]}%`, transform: `translate(-50%, 0) rotate(${[-12, 7, -4, 13, -8][i]}deg)` }); b.style.setProperty("--behind", "transparent"); box.append(b); return { b, pet: new Engine.Pet(Engine.rollCode(900 + i * 13)) }; });
  let on = false, look = [0, 0], last = 0; addEventListener("pointermove", (e) => (look = [e.clientX, e.clientY]), { passive: true });
  function frame(now) { if (!on) return; requestAnimationFrame(frame); if (now - last < 40) return; const ms = Math.min(90, now - last); last = now; for (const a of all) { const r = a.b.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (look[0] - r.left - r.width / 2) / 420)), y = Math.max(-1, Math.min(1, (look[1] - r.top - r.height / 2) / 320)); a.pet.update(ms, { motion: [x * 0.9, y * 0.9, 1], temp: 21, battery: 0.8 }); a.pet.draw(a.b.screen); } }
  new IntersectionObserver((e) => { const was = on; on = e[0].isIntersecting; if (on && !was) requestAnimationFrame(frame); }, { rootMargin: "120px" }).observe($("footer"));
}
