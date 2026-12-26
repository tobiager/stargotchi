// Scrolling and movement: Lenis makes the wheel smooth, GSAP ties things to it.
import { gsap, ScrollTrigger, SplitText, Lenis } from "../vendor/motion.js";
import { calm } from "./scene.js";
import { quality } from "./quality.js";
gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: "power3.out", duration: 0.9 }); gsap.ticker.lagSmoothing(500, 33);
export let lenis = null;
if (!calm()) {
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: false }); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add((s) => lenis.raf(s * 1000));
  quality.watch((l) => (lenis.options.smoothWheel = l < 3));                                     // on a slow computer the browser scrolls better by itself
}
export const top = () => (lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0));
export const goTo = (node, offset = 0) => (lenis ? lenis.scrollTo(node, { offset, duration: 1.4 }) : node.scrollIntoView());
export const hold = (yes) => lenis && (yes ? lenis.stop() : lenis.start());
/** Headlines are flat and narrow until they come into view; then they fill up with air, like he does. Only by stretching them: that is free, and a new width of the letter in every frame is not. */
export function balloon(node, o = {}) {
  if (calm()) return null; const run = () => {
    const s = SplitText.create(node, { type: "lines", linesClass: "ln", aria: "none" });
    return { s, tween: gsap.from(s.lines, { scaleX: 0.5, scaleY: 0.86, yPercent: 38, opacity: 0, duration: 1.25, stagger: 0.09, ease: "elastic.out(1,.62)", ...o, onComplete() { s.revert(); o.onComplete?.(); } }) };
  };
  return document.fonts.ready.then(run);
}
const seen = new WeakSet();
/** Everything marked data-up rises when it arrives, every data-air headline fills up. */
export function arrivals(root) {
  if (calm()) return;
  root.querySelectorAll("[data-air]").forEach((n) => { if (seen.has(n)) return; seen.add(n); n.style.visibility = "hidden"; ScrollTrigger.create({ trigger: n, start: "top 86%", once: true, onEnter: () => { n.style.visibility = ""; balloon(n); } }); });
  root.querySelectorAll("[data-up]").forEach((n) => { if (seen.has(n)) return; seen.add(n); gsap.from(n.dataset.up === "kids" ? n.children : n, { y: 34, opacity: 0, stagger: 0.07, scrollTrigger: { trigger: n, start: "top 88%", once: true } }); });
}
export { gsap, ScrollTrigger };
