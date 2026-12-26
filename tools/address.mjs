// The website moved? This changes its address everywhere it is written: guides, READMEs, sharing tags.
//   node tools/address.mjs https://stargotchi.dev
import { readFileSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url)), to = new URL(process.argv[2]).origin + "/", from = JSON.parse(readFileSync(root + "package.json", "utf8")).homepage, bare = (u) => u.replace("https://", "").replace(/\/$/, "");
let n = 0; for (const f of execFileSync("git", ["ls-files", "*.md", "*.yml", "*.html", "package.json"], { cwd: root, encoding: "utf8" }).trim().split("\n")) { const a = readFileSync(root + f, "utf8"), b = a.replaceAll(from, to).replaceAll(bare(from) + "/", bare(to) + "/"); if (a !== b) { writeFileSync(root + f, b); n++; } }
console.log(`${bare(from)} is now ${bare(to)} in ${n} files`);
