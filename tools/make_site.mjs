// Gets web/ ready to be served: the people of community/ go into people.json, the list of files the app keeps for when
// there is no internet into files.json, and, with "firmware", the program of the last release into web/firmware.
//   node tools/make_site.mjs [firmware]        Vercel runs it on every deploy, and  npm start  before serving
//   node tools/make_site.mjs check             only checks what people added; CI runs it on every pull request
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, extname, join, relative } from "node:path"; import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), web = join(root, "web"), how = process.argv[2], bad = [];
const { Engine: P } = await import("../web/js/engine.js"); await P.load(readFileSync(join(web, "stargotchi.wasm")));
const { SHAPES } = await import("../web/js/shell.js"), FINISHES = readFileSync(join(web, "js/scene.js"), "utf8").match(/FINISHES = \{([\s\S]*?)\n\};/)[1].match(/^ {2}(\w+):/gm).map((x) => x.trim().slice(0, -1));
const list = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => f.endsWith(".json")).sort() : []), USER = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const text = (x, max) => typeof x === "string" && x.trim() && [...x].length <= max && !/[<>\n\r]/.test(x), when = (f) => statSync(join(root, f)).mtimeMs;
function read(dir, f, test) { const say = (m) => bad.push(`${dir}/${f}: ${m}`); let o; try { o = JSON.parse(readFileSync(join(root, dir, f), "utf8")); } catch (e) { say("this isn't valid JSON. " + e.message); return null; } const n = bad.length; test(o, say); return bad.length === n ? o : null; }

const seen = new Map(), stars = list("community/stars").map((f) => read("community/stars", f, (o, say) => {
  for (const k of Object.keys(o)) if (!["name", "by", "code", "body", "finish", "says"].includes(k)) say(`"${k}" isn't something a star has`);
  if (!text(o.name, 16)) say('"name" goes from 1 to 16 letters'); if (!USER.test(o.by || "")) say('"by" must be your GitHub user name, without the @');
  if (!P.valid(String(o.code || ""))) say('"code" has a typo in it. Copy it again from the page of your pet'); else if (seen.has(o.code)) say(`that star is already on the wall: ${seen.get(o.code)}`); else seen.set(o.code, f);
  if (!SHAPES.includes(o.body)) say(`"body" is one of: ${SHAPES.join(", ")}`); if (!FINISHES.includes(o.finish)) say(`"finish" is one of: ${FINISHES.join(", ")}`); if (o.says != null && !text(o.says, 80)) say('"says" goes up to 80 letters, in one line');
})).filter(Boolean);
const builds = list("community/builds").map((f) => read("community/builds", f, (o, say) => {
  if (!text(o.name, 40)) say('"name" goes up to 40 letters'); if (!USER.test(o.by || "")) say('"by" must be a GitHub user name'); if (o.says != null && !text(o.says, 200)) say('"says" goes up to 200 letters'); if (o.link && !/^https:\/\//.test(o.link)) say('"link" starts with https://');
  if (!/^[\w-]+\.(jpg|jpeg|png|webp)$/.test(o.photo || "") || !existsSync(join(root, "community/builds", o.photo))) say('"photo" is the name of a picture in the same folder'); else if (statSync(join(root, "community/builds", o.photo)).size > 1.5e6) say("the picture weighs more than 1.5 MB");
})).filter(Boolean);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`${stars.length} stars on the wall, ${builds.length} built for real`); if (how === "check") process.exit();

if (builds.length) { mkdirSync(join(web, "people"), { recursive: true }); for (const b of builds) copyFileSync(join(root, "community/builds", b.photo), join(web, "people", b.photo)); }
writeFileSync(join(web, "people.json"), JSON.stringify({ stars, builds }));

let version = null;
if (how === "firmware") {                                                                 // what the install page puts in the star
  const get = (u, o = {}) => fetch(u, { headers: { "user-agent": "stargotchi", accept: "application/vnd.github+json", ...(process.env.GITHUB_TOKEN ? { authorization: "Bearer " + process.env.GITHUB_TOKEN } : {}), ...o } });
  const r = await get(`https://api.github.com/repos/${process.env.SG_REPO || "tobiager/stargotchi"}/releases/latest`).then((x) => (x.ok ? x.json() : null)).catch(() => null), bins = r?.assets?.filter((a) => a.name.endsWith(".bin")) || [];
  if (bins.length) {
    const dir = join(web, "firmware"); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); for (const a of bins) writeFileSync(join(dir, a.name), Buffer.from(await (await get(a.url, { accept: "application/octet-stream" })).arrayBuffer()));
    for (const b of ["camera", "amoled"]) if (bins.some((a) => a.name === b + ".bin")) writeFileSync(join(dir, b + ".json"), JSON.stringify({ name: "Stargotchi", version: r.tag_name, new_install_prompt_erase: false, builds: [{ chipFamily: "ESP32-S3", parts: [[`${b}-bootloader.bin`, 0], [`${b}-partitions.bin`, 0x8000], [`${b}.bin`, 0x10000]].map(([path, offset]) => ({ path, offset })) }] }));
    version = r.tag_name; console.log("firmware", version);
  } else console.log("no release yet: the install page says so");
}

writeFileSync(join(web, "release.json"), JSON.stringify({ version }));

const home = process.env.VERCEL_PROJECT_PRODUCTION_URL;                                    // on Vercel the sharing tags follow the address it really has
if (process.env.VERCEL && home) { const f = join(web, "index.html"); let h = readFileSync(f, "utf8").replaceAll(JSON.parse(readFileSync(join(root, "package.json"), "utf8")).homepage, `https://${home}/`); if (home.endsWith(".vercel.app")) h = h.replace("<link rel=\"canonical\"", "<meta name=\"robots\" content=\"noindex\">\n<link rel=\"canonical\""); writeFileSync(f, h); console.log("address", home); }   // a borrowed address stays out of the search engines

const files = []; (function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (!["firmware", "people", "videos", "installer", "stills"].includes(f)) walk(p); } else if (![".txt", ".map"].includes(extname(f)) && !["files.json", "sw.js", "cover.png", "404.html", "release.json"].includes(f)) files.push(relative(web, p).replaceAll("\\", "/")); } })(web); files.sort();
const h = createHash("sha256"); for (const f of files) h.update(f).update(readFileSync(join(web, f)));
writeFileSync(join(web, "files.json"), JSON.stringify({ version: h.digest("hex").slice(0, 12), files: ["./", ...files.filter((f) => f !== "index.html")] })); console.log(files.length, "files kept for when there is no internet");
