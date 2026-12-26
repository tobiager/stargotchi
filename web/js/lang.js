// English lives in the page. Spanish sits next to it: data-es="..." in the HTML, t("English", "Español") in the code.
export const store = {
  get(k, d = null) { try { return localStorage.getItem("sg." + k) ?? d; } catch (_) { return d; } },
  set(k, v) { try { localStorage.setItem("sg." + k, v); } catch (_) {} },
};
const asked = new URLSearchParams(location.search).get("lang") || store.get("lang");
export let lang = asked === "es" ? "es" : "en";                      // English unless somebody chooses otherwise
export const t = (en, es) => (lang === "es" ? es : en);
const english = new WeakMap(), watchers = [];
export const onLang = (f) => { watchers.push(f); f(); };
export function translate(root = document) {
  root.querySelectorAll("[data-es]").forEach((n) => { if (!english.has(n)) english.set(n, n.innerHTML); n.innerHTML = lang === "es" ? n.dataset.es : english.get(n); });
  root.querySelectorAll("[data-alt-es]").forEach((n) => { n.dataset.altEn ||= n.alt; n.alt = lang === "es" ? n.dataset.altEs : n.dataset.altEn; });
  root.querySelectorAll("[data-es-label]").forEach((n) => { if (!n.dataset.enLabel) n.dataset.enLabel = n.getAttribute("aria-label") || ""; n.setAttribute("aria-label", lang === "es" ? n.dataset.esLabel : n.dataset.enLabel); });
}
export function setLang(l) { lang = l; store.set("lang", l); document.documentElement.lang = l; translate(); watchers.forEach((f) => f()); }
document.documentElement.lang = lang;

export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.flat().filter((k) => k != null && k !== false)); return n; };
let toastT;
export function toast(m) { const n = $("#toast"); n.textContent = m; n.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove("on"), 3200); }
export const REPO = "https://github.com/tobiager/stargotchi";
