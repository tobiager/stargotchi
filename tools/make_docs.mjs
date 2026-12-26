// Writes docs/<language>/build.md from the same steps the website shows, so the two never disagree.
//   node tools/make_docs.mjs
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const SITE = "https://tobiager.github.io/stargotchi/", lang = process.env.SG_LANG;
if (!lang) { for (const l of ["en", "es"]) execFileSync(process.execPath, [process.argv[1]], { env: { ...process.env, SG_LANG: l }, stdio: "inherit" }); process.exit(); }
globalThis.location = { search: "?lang=" + lang }; globalThis.document = { documentElement: {} }; globalThis.localStorage = { getItem: () => null, setItem() {} };
const { STEPS } = await import("../web/js/steps.js"), { PARTS, EXTRAS, price, total } = await import("../web/js/parts.js"), { t } = await import("../web/js/lang.js");
const md = (h) => h.replace(/<\/?b>/g, "**").replace(/<\/?code>/g, "`").replace(/<a href='([^']+)'>(.*?)<\/a>/g, (_, u, x) => `[${x}](${u.startsWith("#") ? SITE + u : u})`);
const S = STEPS(), out = [`# ${t("Build him, step by step", "Armalo, paso a paso")}`, "", `${t("The same guide, with drawings that move and turn, is on the website:", "La misma guía, con dibujos que se mueven y giran, está en la web:")} **[${SITE.replace("https://", "")}](${SITE}#/build)**`, "",
  t("> **Nobody has built one yet.** The software compiles and the pieces fit on the computer. If you go first, print the ring before the rest and [tell us how it went](https://github.com/tobiager/stargotchi/discussions).", "> **Todavía nadie armó una.** El programa compila y las piezas encajan en la computadora. Si sos de los primeros, imprimí el anillo antes que el resto y [contanos cómo te fue](https://github.com/tobiager/stargotchi/discussions)."), ""];
const row = (p) => `| ${p.url ? `[${t(p.en, p.es)}](${p.url})` : t(p.en, p.es)} | ${price(p)} | ${t(p.noteEn, p.noteEs)}${p.search ? ` ${t("Search for", "Buscá")} \`${p.search}\`.` : ""}${p.solder ? ` ${t(`Needs ${p.solder} solder joints.`, `Lleva ${p.solder} soldaduras.`)}` : ""} |`;
S.forEach((s, i) => {
  out.push(`## ${i ? i + ". " : ""}${s.title}`, "", `*${s.time}*`, "");
  if (s.scene) out.push(`<img src="../steps/${s.id}.png" width="720" alt="${s.title}">`, "");
  out.push(md(s.lead), "");
  if (s.list) out.push(`| ${t("What", "Qué")} | USD | ${t("Good to know", "Para tener en cuenta")} |`, "|---|---|---|", ...PARTS.map(row), `| **Total** | **~$${Math.round(total())}** | ${t("without shipping or taxes", "sin envío ni impuestos")} |`, "", `${t("Optional", "Opcional")}:`, "", `| ${t("What", "Qué")} | USD | ${t("What for", "Para qué")} |`, "|---|---|---|", ...EXTRAS.map(row), "", md(s.tools), "");
  if (s.files) out.push(t("Files", "Archivos") + `: [${t("ring", "anillo")}](../../hardware/stl/camera_fit.stl) · [${t("front", "frente")}](../../hardware/stl/camera_front.stl) · [${t("back", "tapa")}](../../hardware/stl/camera_back.stl)`, "");
  (s.does || []).forEach((d, k) => out.push(`${k + 1}. ${md(d)}`)); if (s.does) out.push("");
  for (const p of s.parts || []) out.push(`### ${p.title}`, "", ...p.does.map((d, k) => `${k + 1}. ${md(d)}`), "", `> [!WARNING]`, `> ${md(p.care)}`, "");
  if (s.links) out.push(`${t("Services that print metal, as examples", "Servicios que imprimen metal, como ejemplo")}: ${s.links.map(([n, u]) => `[${n}](${u})`).join(", ")}.`, "");
  if (s.care) out.push(`> [!WARNING]`, `> ${md(s.care)}`, ""); if (s.tip) out.push(`> [!TIP]`, `> ${md(s.tip)}`, ""); if (s.link) out.push(`[${s.link[0]}](${s.link[1]})`, "");
});
out.push(`${t("Next", "Sigue")}: [${t("extras", "extras")}](extras.md) · [${t("the console and the settings", "la consola y los ajustes")}](install.md#${t("the-console", "la-consola")})`, "");
writeFileSync(`docs/${lang}/build.md`, out.join("\n")); console.log(`docs/${lang}/build.md`);
