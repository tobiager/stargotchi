// Writes docs/<language>/build.md and amoled.md from the same steps the website shows, so the two never disagree.
//   node tools/make_docs.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const SITE = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).homepage, lang = process.env.SG_LANG;
if (!lang) { for (const l of ["en", "es"]) execFileSync(process.execPath, [process.argv[1]], { env: { ...process.env, SG_LANG: l }, stdio: "inherit" }); process.exit(); }
globalThis.location = { search: "?lang=" + lang }; globalThis.document = { documentElement: {} }; globalThis.localStorage = { getItem: () => null, setItem() {} };
const { STEPS } = await import("../web/js/steps.js"), { partsFor, extrasFor, price, total } = await import("../web/js/parts.js"), { t } = await import("../web/js/lang.js");
const md = (h) => h.replace(/<\/?b>/g, "**").replace(/<\/?code>/g, "`").replace(/<a href='([^']+)'>(.*?)<\/a>/g, (_, u, x) => `[${x}](${u.startsWith("#") ? SITE + u : u})`);
const row = (p) => `| ${p.url ? `[${t(p.en, p.es)}](${p.url})` : t(p.en, p.es)} | ${price(p)} | ${t(p.noteEn, p.noteEs)}${p.search ? ` ${t("Search for", "Buscá")} \`${p.search}\`.` : ""}${p.solder ? ` ${t(`Needs ${p.solder} solder joints.`, `Lleva ${p.solder} soldaduras.`)}` : ""} |`;
const warn = (x) => (x ? [`> [!WARNING]`, `> ${md(x)}`, ""] : []);

function write(v) {
  const am = v === "amoled", pre = am ? "amoled_" : "", page = `${SITE}#/build${am ? "/amoled" : ""}`, other = am ? "build.md" : "amoled.md";
  const out = [am ? `# ${t("The AMOLED star, step by step", "La estrella AMOLED, paso a paso")}` : `# ${t("Build him, step by step", "Armalo, paso a paso")}`, "",
    am ? t("One board and a battery: a sharper screen and steps from day one. In exchange he has no camera, so he can't see you.", "Una placa y una batería: pantalla más nítida y cuenta pasos de entrada. A cambio no tiene cámara, así que no te ve.") + ` [${t("The one with camera is here", "La que tiene cámara está acá")}](${other}).`
      : t("This is the one with camera: he sees your face and your hands.", "Esta es la que tiene cámara: te ve la cara y las manos.") + ` [${t("The simpler one, with an AMOLED screen, is here", "La más simple, con pantalla AMOLED, está acá")}](${other}).`, "",
    `${t("The same guide, with drawings that move and turn, is on the website:", "La misma guía, con dibujos que se mueven y giran, está en la web:")} **[${page.replace("https://", "")}](${page})**`, "",
    t("> **Nobody has built one yet.** The software compiles and the pieces fit on the computer. If you go first, print the ring before the rest and [tell us how it went](https://github.com/tobiager/stargotchi/discussions).", "> **Todavía nadie armó una.** El programa compila y las piezas encajan en la computadora. Si sos de los primeros, imprimí el anillo antes que el resto y [contanos cómo te fue](https://github.com/tobiager/stargotchi/discussions)."), ""];
  STEPS(v).forEach((s, i) => {
    out.push(`## ${i ? i + ". " : ""}${s.title}`, "", `*${s.time}*`, "");
    if (s.scene) out.push(`<img src="../steps/${pre}${s.id}.png" width="720" alt="${s.title}">`, "");
    out.push(md(s.lead), "");
    if (s.list) out.push(`| ${t("What", "Qué")} | USD | ${t("Good to know", "Para tener en cuenta")} |`, "|---|---|---|", ...partsFor(v).map(row), `| **Total** | **~$${Math.round(total([], v))}** | ${t("without shipping or taxes", "sin envío ni impuestos")} |`, "", `${t("Optional", "Opcional")}:`, "", `| ${t("What", "Qué")} | USD | ${t("What for", "Para qué")} |`, "|---|---|---|", ...extrasFor(v).map(row), "", md(s.tools), "");
    if (s.files) out.push(t("Files", "Archivos") + `: [${t("ring", "anillo")}](../../hardware/stl/${v}_fit.stl) · [${t("front", "frente")}](../../hardware/stl/${v}_front.stl) · [${t("back", "tapa")}](../../hardware/stl/${v}_back.stl)`, "");
    (s.does || []).forEach((d, k) => out.push(`${k + 1}. ${md(d)}`)); if (s.does) out.push("");
    if (s.id === "extras") out.push(...warn(s.care));
    for (const p of s.parts || []) { out.push(`### ${p.title}`, ""); if (p.wires) out.push(`| ${p.wires.left} | ${p.wires.right} |`, "|---|---|", ...p.wires.rows.map(([a, b]) => `| ${a} | ${b} |`), "", ...(p.wires.note ? [p.wires.note + ".", ""] : [])); out.push(...p.does.map((d, k) => `${k + 1}. ${md(d)}`), "", ...warn(p.care)); }
    if (s.links) out.push(`${t("Services that print metal, as examples", "Servicios que imprimen metal, como ejemplo")}: ${s.links.map(([n, u]) => `[${n}](${u})`).join(", ")}.`, "");
    if (s.id !== "extras") out.push(...warn(s.care)); if (s.tip) out.push(`> [!TIP]`, `> ${md(s.tip)}`, ""); if (s.link) out.push(`[${s.link[0]}](${s.link[1]})`, "");
  });
  out.push(`${t("Next", "Sigue")}: [${t("the console and the settings", "la consola y los ajustes")}](install.md#${t("the-console", "la-consola")}) · [${t("change anything", "cambiarle lo que quieras")}](change.md)`, "");
  const file = `docs/${lang}/${am ? "amoled" : "build"}.md`; writeFileSync(file, out.join("\n")); console.log(file);
}
write("camera"); write("amoled");
