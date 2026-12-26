// A film of eight seconds of your own pet, standing up, for a phone: he starts as a drawing, turns into the real thing, wakes up, spins and does something rare.
// Drawn one frame at a time, so it comes out smooth even on a slow computer. Everything happens in this browser.
import { t } from "./lang.js";
import { T, fit, ease, snap, lerp, hollow } from "./scene.js";
import { Engine as P } from "./engine.js";
import { frameOf } from "./body.js";
import { oneIn, RARITY } from "./names.js";
import { mp4 } from "./mp4.js";
const W = 1080, H = 1920, FPS = 30, SECONDS = 8, MINT = "#3df2b0", CODECS = ["avc1.640028", "avc1.4d0028", "avc1.42e028"], k = (s, a, b) => ease((s - a) / (b - a)), clamp = (x) => Math.min(1, Math.max(0, x));
const TINT = ["#f2f4f9", MINT, "#6ea0ff", "#ffc93c", "#ff7ad1"];
const plan = async () => { if (typeof VideoEncoder === "undefined") return null; for (const codec of CODECS) { const c = { codec, width: W, height: H, bitrate: 9e6, framerate: FPS, avc: { format: "avc" } }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (_) {} } return null; };
/** Can this browser make one? */
export const able = async () => !!(await plan()) || (typeof MediaRecorder !== "undefined" && !!HTMLCanvasElement.prototype.captureStream);

/** Gives { frame(seconds), end() }: a canvas with him in it, at any moment, in order. */
function scene(S) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { alpha: false }), him = S.now, root = him.root, q = frameOf(him.settings), pet = new P.Pet(S.me.pet.code, 7), odds = pet.odds, tint = TINT[pet.rarity], old = { w: S.w, h: S.h, paper: S.scene.background, eyes: him.face.visible }, r = S.r, seed = [...S.me.pet.code].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7); pet.rare = 0; let last = 0, done = 0;
  S.busy = true; S.scene.background = null; r.setPixelRatio(1); r.setSize(W, H, false); S.w = 0;
  const paper = document.createElement("canvas"); paper.width = W; paper.height = H; { const p = paper.getContext("2d"); p.fillStyle = "#1646d6"; p.fillRect(0, 0, W, H); for (const [g, a] of [[40, 0.08], [200, 0.13]]) { p.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < W; i += g) p.fillRect(i, 0, 2, H); for (let i = 0; i < H; i += g) p.fillRect(0, i, W, 2); } }
  const night = document.createElement("canvas"); night.width = W; night.height = H; { const p = night.getContext("2d"); p.fillStyle = "#07080c"; p.fillRect(0, 0, W, H); const lamp = p.createRadialGradient(W / 2, 620, 0, W / 2, 760, 1150); lamp.addColorStop(0, "rgba(160,180,228,.30)"); lamp.addColorStop(1, "rgba(160,180,228,0)"); p.fillStyle = lamp; p.fillRect(0, 0, W, H); p.save(); p.translate(W / 2, 1290); p.scale(1, 0.2); const floor = p.createRadialGradient(0, 0, 0, 0, 0, 640); floor.addColorStop(0, "rgba(190,206,246,.32)"); floor.addColorStop(1, "rgba(190,206,246,0)"); p.fillStyle = floor; p.fillRect(-700, -700, 1400, 1400); p.restore(); }
  const type = (size, weight = 900, wide = "extra-expanded") => { x.font = `${weight} ${size}px Anybody`; try { x.fontStretch = wide; } catch (_) {} }, plain = () => { try { x.fontStretch = "normal"; } catch (_) {} };
  const name = S.me.name; let big = 250; type(big); while (x.measureText(name).width > 940 && big > 40) type((big -= 4)); plain();
  const home = (document.querySelector("link[rel=canonical]")?.href || location.href).replace(/^https?:\/\/|\/.*$/g, "");
  const step = (at, f) => { if (done < at.i && at.s <= last) { done = at.i; f(); } };
  function words(s, ink) {
    x.textAlign = "center"; x.textBaseline = "alphabetic"; const a = snap((s - 2.3) / 0.8), y = 410; if (!ink && s > 2.3) { x.save(); x.translate(W / 2, y); x.scale(lerp(0.4, 1, a), 1); type(big); const g = x.createLinearGradient(0, -big * 0.74, 0, big * 0.1); g.addColorStop(0, "#ffffff"); g.addColorStop(0.46, "#aab4c8"); g.addColorStop(0.52, "#2a3040"); g.addColorStop(1, "#c9d1e0"); x.globalAlpha = clamp((s - 2.3) / 0.25); x.fillStyle = g; x.fillText(name, 0, 0); plain(); x.restore(); }
    if (ink) { x.save(); x.strokeStyle = "#fff"; x.lineWidth = 3; type(big); x.strokeText(name, W / 2, y); plain(); x.restore(); }
    const b = snap((s - 5) / 0.6); if (!ink && b > 0) { const label = !odds ? RARITY()[pet.rarity] : pet.rarity ? `${RARITY()[pet.rarity]}, ${oneIn(odds)}` : oneIn(odds); x.save(); x.translate(W / 2, 1462); x.scale(b, b); type(54, 800, "expanded"); const w = x.measureText(label).width + 84; x.fillStyle = tint; x.beginPath(); x.roundRect(-w / 2, -62, w, 98, 49); x.fill(); x.fillStyle = "#07080c"; x.fillText(label, 0, 6); plain(); x.restore(); }
    x.globalAlpha = ink ? 0.95 : clamp((s - 2.6) / 0.4); x.fillStyle = "#fff"; type(46, 900); x.fillText("stargotchi", W / 2, 1600); plain(); x.font = "500 27px Martian"; x.fillStyle = ink ? "#fff" : "#a9b0c0"; x.fillText(home, W / 2, 1652); x.globalAlpha = 1;
  }
  function stand(s) {
    const spin = snap(clamp((s - 3.3) / 1.5)), hop = Math.max(0, Math.sin(clamp((s - 2.15) / 0.5) * Math.PI)), d = fit(S.camera, W, H, q.w * 1.02, 1, q.cx, 0), tall = 2 * d * Math.tan(S.camera.fov * Math.PI / 360), y = q.cy - tall * (0.5 - 0.485); S.camera.position.y = y; S.camera.lookAt(q.cx, y, 0);
    root.rotation.set(0.06, lerp(0, -0.2, k(s, 1.1, 2.2)) + spin * Math.PI * 2 + Math.sin(s * 1.6) * 0.07 * k(s, 2.2, 3), -0.03 * k(s, 1.1, 2.2)); root.position.set(0, hop * 5 + Math.sin(s * 2.4) * 0.7, 0); root.scale.setScalar(1); hollow(him, true); root.updateMatrixWorld(true);
  }
  return {
    canvas: c,
    frame(s) {
      const ms = Math.min(60, (s - last) * 1000); last = s; const cut = k(s, 0.9, 2);
      step({ i: 1, s: 2 }, () => pet.react(4)); step({ i: 2, s: 3.9 }, () => pet.react(5)); step({ i: 3, s: 5.3 }, () => pet.fx(1 + seed % (P.FX - 1), 2.6));
      if (s >= 1.95) { for (let left = ms; left > 0; left -= 25) pet.update(Math.min(25, left), { motion: [Math.sin(s * 1.7) * 0.4, 0, 1], temp: 21, battery: 0.8 }); pet.draw(S.eyes); } else { const e = S.eyes.getContext("2d"); e.fillStyle = "#000"; e.fillRect(0, 0, 999, 999); } S.tex.needsUpdate = true;
      stand(s); r.setScissorTest(false); r.setViewport(0, 0, W, H); r.setRenderTarget(null); r.setClearAlpha(0);
      if (cut < 1) { x.drawImage(paper, 0, 0); words(s, true); r.clear(); S.ink.draw(S.scene, S.camera, { ink: "#ffffff", base: "#2c5df0", dim: "#1c48cf", width: 2.4 }); x.drawImage(S.canvas, 0, 0); }
      if (cut > 0) { const sk = 150, X = lerp(-sk - 12, W + sk + 12, cut); x.save(); if (cut < 1) { x.beginPath(); x.moveTo(0, 0); x.lineTo(X + sk, 0); x.lineTo(X - sk, H); x.lineTo(0, H); x.closePath(); x.clip(); } x.drawImage(night, 0, 0); words(s, false); r.clear(); r.render(S.scene, S.camera); x.drawImage(S.canvas, 0, 0); x.restore(); if (cut < 1) { x.strokeStyle = MINT; x.lineWidth = 7; x.beginPath(); x.moveTo(X + sk, 0); x.lineTo(X - sk, H); x.stroke(); } }
    },
    end() { pet.free(); S.scene.background = old.paper; root.position.set(0, 0, 0); S.busy = false; S.fresh = true; },
  };
}

/** Makes it. progress(0..1, canvas): how it goes. stop: an AbortSignal. Answers { blob, name }. */
export async function clip(S, { progress = () => {}, stop } = {}) {
  await Promise.all([document.fonts.load("900 90px Anybody"), document.fonts.load("500 24px Martian")]); const conf = await plan(), film = scene(S), n = SECONDS * FPS, file = (ext) => `${S.me.name.replace(/[^\p{L}\p{N}_-]+/gu, "-") || "stargotchi"}.${ext}`, breathe = () => new Promise((ok) => setTimeout(ok));
  const quit = () => { if (stop?.aborted) throw new DOMException("stopped", "AbortError"); };
  try {
    if (conf) {
      const frames = []; let avcC, space, broke; const enc = new VideoEncoder({ output(c, meta) { const data = new Uint8Array(c.byteLength); c.copyTo(data); frames.push({ data, key: c.type === "key" }); const d = meta?.decoderConfig; if (d?.description) { avcC = new Uint8Array(ArrayBuffer.isView(d.description) ? d.description.buffer.slice(d.description.byteOffset, d.description.byteOffset + d.description.byteLength) : d.description); space = d.colorSpace; } }, error: (e) => (broke = e) }); enc.configure(conf);
      for (let i = 0; i < n; i++) { quit(); if (broke) throw broke; film.frame(i / FPS); const f = new VideoFrame(film.canvas, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); enc.encode(f, { keyFrame: i % (FPS * 2) === 0 }); f.close(); progress(i / n, film.canvas); await breathe(); while (enc.encodeQueueSize > 6) await breathe(); }
      await enc.flush(); enc.close(); if (broke || !avcC) throw broke || new Error("the encoder said nothing"); return { blob: mp4({ width: W, height: H, fps: FPS, avcC, frames, space }), name: file("mp4") };
    }
    // without an encoder of its own, the browser films the canvas as it plays
    const mime = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)), rec = new MediaRecorder(film.canvas.captureStream(FPS), { mimeType: mime, videoBitsPerSecond: 9e6 }), parts = []; rec.ondataavailable = (e) => parts.push(e.data); const over = new Promise((ok) => (rec.onstop = ok)); film.frame(0); rec.start(); const t0 = performance.now();
    for (let s = 0; s < SECONDS; s = (performance.now() - t0) / 1000) { if (stop?.aborted) { rec.stop(); quit(); } film.frame(s); progress(s / SECONDS, film.canvas); await new Promise((ok) => requestAnimationFrame(ok)); }
    rec.stop(); await over; return { blob: new Blob(parts, { type: mime.split(";")[0] }), name: file(mime.includes("mp4") ? "mp4" : "webm") };
  } finally { film.end(); }
}

/** The window where it is made and handed over. */
export async function studio(S, { el, toast }) {
  const box = el("dialog", { className: "clip" }), stop = new AbortController(), bar = el("i"), view = el("div", { className: "reel" }), say = el("p", { textContent: t("Filming him. It takes a few seconds, and happens on this device.", "Filmándolo. Tarda unos segundos y pasa todo en este dispositivo.") }), row = el("p", { className: "go" }, el("button", { type: "button", className: "btn o", textContent: t("Cancel", "Cancelar"), onclick: () => box.close() })); let url;
  box.append(view, el("div", {}, el("h2", { textContent: t("His first film", "Su primera película") }), say, el("div", { className: "meter", role: "progressbar" }, bar), row)); document.body.append(box); box.addEventListener("close", () => { stop.abort(); box.remove(); if (url) setTimeout(() => URL.revokeObjectURL(url), 60000); }); box.addEventListener("click", (e) => e.target === box && box.close()); box.showModal();
  try {
    const { blob, name } = await clip(S, { stop: stop.signal, progress: (p, c) => { if (!c.isConnected) view.replaceChildren(c); bar.style.width = p * 100 + "%"; } }); if (!box.open) return null; url = URL.createObjectURL(blob);
    view.replaceChildren(el("video", { src: url, autoplay: true, loop: true, muted: true, playsInline: true, controls: false })); say.textContent = t(`Eight seconds, ${(blob.size / 1e6).toFixed(1)} MB, ready for TikTok, Reels or a chat. Tell people where you met him.`, `Ocho segundos, ${(blob.size / 1e6).toFixed(1).replace(".", ",")} MB, listo para TikTok, Reels o un chat. Contá de dónde salió.`); bar.parentNode.remove();
    const file = new File([blob], name, { type: blob.type }), save = () => el("a", { href: url, download: name }).click(); row.replaceChildren(el("button", { type: "button", className: "btn m", id: "clipSave", textContent: t("Download", "Descargar"), onclick: save }));
    if (navigator.canShare?.({ files: [file] })) row.prepend(el("button", { type: "button", className: "btn m", textContent: t("Share", "Compartir"), onclick: () => navigator.share({ files: [file], title: S.me.name }).catch(() => {}) })), row.lastChild.classList.replace("m", "o");
    row.append(el("button", { type: "button", className: "btn o", textContent: t("Close", "Cerrar"), onclick: () => box.close() })); window.sgClip = { blob, name }; return blob;
  } catch (e) { if (e.name !== "AbortError") { console.warn(e); toast(t("This browser couldn't film him. Try Chrome or Edge.", "Este navegador no pudo filmarlo. Probá con Chrome o Edge.")); } box.close(); return null; }
}
