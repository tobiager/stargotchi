// The window is cut 1 mm wider because scene.js draws its edge by itself.
// Also writes web/js/outlines.js, the flat outline of every body, for the crowds and buttons.
// Packs the default star for the website, so the first page doesn't have to compute it.   node tools/make_web_star.mjs
import { writeFileSync } from "node:fs";
import { MeshoptSimplifier as S } from "meshoptimizer";
import { settings, makeField, mesh, sketch, SHAPES } from "../web/js/shell.js";
await S.ready;
const s = settings({ window: 34.4 }), f = makeField(s), out = [];
for (const part of ["front", "back"]) {
  const m = mesh(s, part, 0.32, f);
  const [idx] = S.simplifyWithAttributes(m.index, m.position, 3, m.normal, 3, [0.35, 0.35, 0.35], null, 3 * 26000, 0.06, ["ErrorAbsolute"]);
  const map = new Map(), order = []; const index = Uint16Array.from(idx, (i) => { if (!map.has(i)) { map.set(i, order.length); order.push(i); } return map.get(i); });
  if (order.length > 65535) throw new Error("too many points");
  const pos = new Int16Array(order.length * 3), nor = new Int8Array(order.length * 3 + (order.length & 1));
  order.forEach((i, n) => { for (let a = 0; a < 3; a++) { pos[n * 3 + a] = Math.round(m.position[i * 3 + a] * 400); nor[n * 3 + a] = Math.round(m.normal[i * 3 + a] * 127); } });
  if (index.length & 1) throw new Error("odd");
  out.push(Buffer.from(new Uint32Array([order.length, index.length]).buffer), Buffer.from(pos.buffer), Buffer.from(index.buffer), Buffer.from(nor.buffer));
  while (Buffer.concat(out).length % 4) out.push(Buffer.alloc(1));
  console.log(part, order.length, "points", index.length / 3, "triangles");
}
const b = Buffer.concat(out); writeFileSync("web/star.bin", b); console.log("web/star.bin", (b.length / 1024).toFixed(0), "KB");

const lines = SHAPES.map((shape) => `  ${shape}: ${JSON.stringify(sketch({ shape }))},`);
writeFileSync("web/js/outlines.js", `// Made by tools/make_web_star.mjs from shell.js and bodies.js. Don't edit by hand.\nexport const OUTLINES = {\n${lines.join("\n")}\n};\n`);
console.log("web/js/outlines.js", SHAPES.length, "bodies");
