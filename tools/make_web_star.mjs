// The window is cut half a millimetre wider because scene.js draws its edge by itself.
// Also writes web/js/outlines.js, the flat outline of every body, for the crowds and buttons.
// Packs the bodies for the website, so the pages don't have to compute them.   node tools/make_web_star.mjs
import { writeFileSync } from "node:fs";
import { MeshoptSimplifier as S } from "meshoptimizer";
import { settings, makeField, mesh, tidy, edges, sketch, SHAPES, extent } from "../web/js/shell.js";
await S.ready;
/** Every number in as few bytes as it needs: positions in 1/400 mm, 16-bit; normals 16-bit, because a mirror shows everything. */
function pack(shape, step, triangles, slack, more = {}) {
  const s = settings({ shape, trim: 0.9, ...more }), f = makeField(s), out = []; let n = 0;
  for (const part of ["front", "back", "edge"]) {
    const m = part === "edge" ? edges(s, f) : tidy(mesh(s, part, step, f), part, f, step), want = 3 * (part === "front" ? triangles : triangles * 0.6);
    const [idx] = part === "edge" ? [m.index] : S.simplifyWithAttributes(m.index, m.position, 3, m.normal, 3, [slack * 5, slack * 5, slack * 5], null, 3 * Math.round(want / 3), slack, ["ErrorAbsolute"]);
    const map = new Map(), order = []; let index = Uint16Array.from(idx, (i) => { if (!map.has(i)) { map.set(i, order.length); order.push(i); } return map.get(i); });
    if (order.length > 65535) throw new Error("too many points"); if (index.length & 1) index = index.subarray(0, index.length - 3);
    const pos = new Int16Array(order.length * 3), nor = new Int16Array(order.length * 3);
    order.forEach((i, k) => { for (let a = 0; a < 3; a++) { pos[k * 3 + a] = Math.round(m.position[i * 3 + a] * 400); nor[k * 3 + a] = Math.round(m.normal[i * 3 + a] * 32767); } });
    const b = Buffer.concat([new Uint32Array([order.length, index.length]).buffer, pos.buffer, index.slice().buffer, nor.buffer].map((x) => Buffer.from(x))); out.push(b, Buffer.alloc((4 - (b.length & 3)) & 3)); n += index.length / 3;
  }
  console.log(shape.padEnd(8), Math.round(n), "triangles"); return Buffer.concat(out);
}
const save = (file, b) => { writeFileSync(file, b); console.log(file, (b.length / 1024).toFixed(0), "KB"); };
save("web/star.bin", pack("star", 0.28, 30000, 0.06));
save("web/amoled.bin", pack("star", 0.42, 9000, 0.2, { board: "amoled" }));
save("web/bodies.bin", Buffer.concat(SHAPES.filter((x) => x !== "star").map((x) => pack(x, 0.42, 9000, 0.25))));

if (process.argv[2] === "star") process.exit();
const size = (shape) => { const s = settings({ shape }), f = makeField(s), [w, h] = extent(...["front", "back"].map((p) => mesh(s, p, 0.25, f).position)); return [w, h, 2 * s.h].map((v) => +v.toFixed(1)); };
const lines = SHAPES.map((shape) => `  ${shape}: ${JSON.stringify({ ...sketch({ shape }), size: size(shape) })},`);
writeFileSync("web/js/outlines.js", `// Made by tools/make_web_star.mjs from shell.js and bodies.js. Don't edit by hand.\nexport const OUTLINES = {\n${lines.join("\n")}\n};\n`);
console.log("web/js/outlines.js", SHAPES.length, "bodies");
