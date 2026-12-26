// What everything is called. The engine only knows short English names.
import { t } from "./lang.js";
const ES = { // looks he can wear, in Spanish
  auto: "la de su mirada", dot: "punto", big: "grande", slit: "gato", donut: "aro", plus: "cruz", star: "estrella", moon: "luna", heart: "corazón", toon: "dibujito", gem: "gema", spark: "destello", goat: "cabra", pixel: "píxel", clover: "trébol", none: "nada",
  solid: "liso", glow: "luminoso", ring: "borde", split: "dos tonos", stripes: "rayas", sparkle: "brillitos", holo: "holográfico", pixels: "píxeles", target: "tiro al blanco", hollow: "hueco", plasma: "plasma", rays: "rayos", swirl: "espiral", checker: "damero", comic: "historieta", iris: "iris",
  bubble: "burbuja", window: "ventana", crescent: "arco", double: "doble", lashes: "pestañas", eyeliner: "delineado", glasses: "anteojos", square: "anteojos cuadrados", shades: "de sol", monocle: "monóculo", patch: "parche", scar: "cicatriz", hearts: "corazones", stars: "estrellas", visor: "visor", bandaid: "curita", goggles: "antiparras", mask: "antifaz", cinema: "de cine 3D",
  halo: "aureola", horns: "cuernos", cat: "orejas de gato", bunny: "orejas de conejo", crown: "corona", antenna: "antena", bow: "moño", flower: "flor", party: "bonete", cap: "gorra", beanie: "gorro de lana", unicorn: "unicornio", sprout: "brote", flame: "fuego", headphones: "auriculares",
  soft: "suaves", thick: "gruesas", angry: "enojadas", worried: "preocupadas", raised: "una levantada", flat: "rectas", notched: "cortadas", blush: "colorete", freckles: "pecas", whiskers: "bigotes de gato", tear: "lágrima", lines: "rayitas",
  smile: "sonrisa", fang: "colmillo", open: "abierta", tongue: "lengua", grin: "dientes", oh: "oh", wobble: "temblorosa", smirk: "media sonrisa", frown: "triste", beak: "pico", moustache: "bigote", kiss: "besito", stitches: "cosida",
  orb: "redondita", beam: "de arriba", plain: "nada",
  brows: "cejas", specs: "anteojos", "cat ears": "orejas de gato", "bunny ears": "orejas de conejo",
  beady: "ojitos", button: "botón", feline: "felino", smug: "agrandado", bored: "aburrido", grumpy: "gruñón", puppy: "cachorrito", happy: "contento", sideeye: "de reojo", "side-eye": "de reojo", skeptic: "desconfiado", skeptical: "desconfiado", shock: "en shock", shocked: "en shock", determined: "decidido", reptile: "reptil", derp: "bizco para afuera", cheeky: "pícaro", crossed: "bizco", dreamy: "soñador", drowsy: "cabeceando", sly: "pícaro", sleepy: "con sueño", squint: "entrecerrado",
};
const EN = { sideeye: "side-eye", specs: "glasses", auto: "his look's own" };
export const say = (n) => { const x = t(EN[n] || n, ES[n] || n); return x[0].toUpperCase() + x.slice(1); };
export const RARITY = () => [t("Common", "Común"), t("Rare", "Raro"), t("Very rare", "Muy raro"), t("Legendary", "Legendario"), t("One of a kind", "Único")];
export const count = (n) => n.toLocaleString(t("en-US", "es-AR"));
/** One in how many newborns, in words short enough for a label. */
export const oneIn = (n) => (!n ? t("One of a kind", "Único") : n >= 1e6 ? t(`1 in ${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} million`, `1 en ${(n / 1e6).toFixed(n < 1e7 ? 1 : 0).replace(".", ",")} ${n < 1.05e6 ? "millón" : "millones"}`) : n >= 1000 ? t(`1 in ${count(Math.round(n / 1000) * 1000)}`, `1 en ${count(Math.round(n / 1000) * 1000)}`) : t(`1 in ${n}`, `1 en ${n}`));
