// Opens the right page for the address after the #, and keeps only that one running.
import { $, $$, lang, setLang, translate, onLang, t } from "./lang.js";
import { top, hold, ScrollTrigger } from "./smooth.js";

const pages = {
  home: () => import("./home.js"), build: () => import("./guide.js"), eyes: () => import("./gallery.js"), studio: () => import("./studio.js"), shell: () => import("./maker.js"), install: () => import("./install.js"), app: () => import("./app.js"), people: () => import("./people.js"),
};
const titles = () => ({ home: t("Stargotchi: a pocket pet you build yourself", "Stargotchi: la mascota de bolsillo que armás vos"), build: t("Build it · Stargotchi", "Armalo · Stargotchi"), eyes: t("30,720 faces · Stargotchi", "30.720 caras · Stargotchi"), studio: t("Your pet · Stargotchi", "Tu mascota · Stargotchi"), shell: t("The body · Stargotchi", "La carcasa · Stargotchi"), install: t("Install · Stargotchi", "Instalar · Stargotchi"), app: t("My star · Stargotchi", "Mi estrella · Stargotchi"), people: t("The family · Stargotchi", "La familia · Stargotchi") });
let now, turn = 0;
async function route() {
  const [, view = "", ...more] = location.hash.split("/"), rest = more.join("/"), id = pages[view] ? view : "home", mine = ++turn;
  closeMenu();
  if (now?.id !== id) {
    document.body.classList.add("busy");
    now?.page?.leave?.(); now = { id };
    $$("main").forEach((m) => (m.hidden = m.dataset.view !== id)); document.body.dataset.view = id; top();
    $$("#nav a").forEach((a) => a.getAttribute("href") === "#/" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    const page = await pages[id](); if (mine !== turn) return;
    now.page = page; await page.enter?.(rest); if (mine === turn) document.body.classList.remove("busy"); ScrollTrigger.refresh();
  } else now.page?.enter?.(rest);
  document.title = titles()[id];
}
const menu = $("#menu"); const closeMenu = () => { document.body.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); hold(false); };
menu.onclick = () => { const o = document.body.classList.toggle("open"); menu.setAttribute("aria-expanded", o); hold(o); };
$("#lang").onclick = () => { setLang(lang === "en" ? "es" : "en"); document.title = titles()[now.id]; };
onLang(() => ($("#docsLink").href = `https://github.com/tobiager/stargotchi/blob/main/docs/${lang}/README.md`));
for (const a of document.querySelectorAll("[data-doc]")) { const en = a.href; onLang(() => (a.href = lang === "es" ? new URL(a.dataset.doc, "https://github.com/tobiager/stargotchi/blob/main/docs/es/").href : en)); }                    // guides open in the language of the page
translate(); addEventListener("hashchange", route); route();
import("./peek.js").then((m) => m.start());
if ("serviceWorker" in navigator && isSecureContext) addEventListener("load", () => setTimeout(() => navigator.serviceWorker.register("sw.js").catch(() => {}), 8000));      // the copy for when there is no internet waits until he has come in
