// Loads the same C++ engine that runs on the boards and wraps it in something pleasant.
const NONE = 12;
let X, mem8, mem32, loading;
const dec = new TextDecoder(), enc = new TextEncoder();

function views() { if (!mem8 || mem8.buffer !== X.memory.buffer) { mem8 = new Uint8Array(X.memory.buffer); mem32 = new Uint8ClampedArray(X.memory.buffer); } }
function readText() { views(); const p = X.text_buffer(); let n = 0; while (mem8[p + n]) n++; return dec.decode(mem8.slice(p, p + n)); }
function writeText(t) { views(); const p = X.text_buffer(), b = enc.encode(String(t).slice(0, 62)); mem8.set(b, p); mem8[p + b.length] = 0; }

class Pet {
  constructor(code, seed) { this.p = X.pet_new(seed || (Math.random() * 2 ** 32) >>> 0 || 1); if (code) this.code = code; this.acc = 0; }
  get code() { X.pet_get_code(this.p); return readText(); }
  set code(c) { writeText(c); if (!X.pet_set_code(this.p)) throw new Error("bad code"); }
  get(i) { return X.pet_get(this.p, i); }
  set(i, v) { X.pet_set(this.p, i, v); }
  // s: { motion:[x,y,z], temp, loud, touch:[x,y], face:[x,y], gesture, battery, power (0 no cable, 1 charging, 2 full), light }
  update(ms, s = {}) {
    X.sense_reset();
    if (s.motion) X.sense_motion(...s.motion);
    if (s.temp != null) X.sense_temp(s.temp);
    if (s.loud) X.sense_loud(s.loud);
    if (s.touch) X.sense_touch(...s.touch);
    if (s.face) X.sense_face(...s.face);
    X.sense_gesture(s.gesture == null ? NONE : s.gesture);
    X.sense_battery(s.battery == null ? -1 : s.battery); X.sense_power(s.power || 0); if (s.light != null) X.sense_light(s.light);
    X.pet_update(this.p, ms);
  }
  /** round: only the circle of the screen, with nothing around it. */
  draw(canvas, round = false) {
    const n = canvas.width, c = canvas.ctx || (canvas.ctx = canvas.getContext("2d"));
    round ? X.pet_draw_round(this.p, n) : X.pet_draw(this.p, n); views();
    if (!canvas.img) canvas.img = c.createImageData(n, n);
    const at = X.frame_buffer();
    canvas.img.data.set(mem32.subarray(at, at + n * n * 4));
    c.putImageData(canvas.img, 0, 0);
  }
  react(r) { X.pet_react(this.p, r); }
  trigger(e) { X.pet_trigger(this.p, e); }
  /** Six digits, as big as they go: what a phone types to be let in. */
  code6(n, seconds = 20) { X.pet_code(this.p, n, seconds); }
  meet(o) { X.pet_meet(this.p, o.p); }
  get reaction() { return X.pet_reaction(this.p); }
  get asleep() { return X.pet_asleep(this.p); }
  get buzz() { return X.pet_buzz(this.p); }
  /** 0 common, 1 rare, 2 very rare, 3 legendary, 4 one of a kind. */
  get rarity() { return X.pet_rarity(this.p); }
  /** Position in the gallery, or -1 when he has something of his own. */
  get look() { return X.pet_look(this.p); }
  /** One in how many newborns has this look. 0: nobody. */
  get odds() { return X.pet_odds(this.p) >>> 0; }
  fx(n, seconds = 5.5) { X.pet_fx(this.p, n, seconds); }
  get effect() { return X.pet_fx_now(this.p); }
  /** Seconds between chances of a rare effect by itself. 0: never. */
  set rare(s) { X.pet_rare(this.p, s); }
  tune({ shake = 0.75, loud = 0.55, cold = 10, doze = 30, sleep = 75 } = {}) { X.pet_tune(this.p, shake, loud, cold, doze, sleep); }
  get steps() { return X.pet_steps(this.p) >>> 0; }
  set steps(n) { X.pet_set_steps(this.p, n); }
  get walking() { return !!X.pet_walking(this.p); }
  free() { X.pet_free(this.p); }
}

export const Engine = {
  Pet,
  // Every look he can have, in the order of the names in core/src. The position is his gene's number.
  LOOKS: {
    pupil: "auto dot big slit donut plus star moon heart toon gem spark goat pixel clover none".split(" "),
    finish: "solid glow ring split stripes sparkle holo pixels target hollow plasma rays swirl checker comic iris".split(" "),
    shine: "auto none bubble window crescent star double heart".split(" "),
    wear: "none lashes eyeliner glasses square shades monocle patch scar hearts stars visor bandaid goggles mask cinema".split(" "),
    head: "none halo horns cat bunny crown antenna bow flower party cap beanie unicorn sprout flame headphones".split(" "),
    brow: "none soft thick angry worried raised flat notched".split(" "),
    cheek: "none blush freckles hearts stars whiskers tear lines".split(" "),
    mouth: "none smile cat fang open tongue grin oh flat wobble smirk frown beak moustache kiss stitches".split(" "),
  },
  G: Object.fromEntries("palette face pupil finish shine wear head brow cheek mouth body hi ink back trim size gap tilt tall pupilSize odd trait".split(" ").map((n, i) => [n, i]).concat([["react", 27]])),
  // The gallery: every palette with every face and every extra. Look number = ((palette * FACES) + face) * EXTRAS + extra
  PALETTES: 80, FACES: 24, EXTRAS: 16, FX: 23,
  name(kind, i) { X.name_get({ palette: 0, face: 1, extra: 2, fx: 3 }[kind], i); return readText(); },
  palette(i) { const [body, hi, pupL, pupR, finish, tier] = [0, 1, 2, 3, 4, 5].map((k) => X.palette_get(i, k)); return { body, hi, pupL, pupR, finish, tier }; },
  lookCode(i) { X.code_look(i); return readText(); },
  lookOdds: (i) => X.look_odds(i) >>> 0,
  REACTIONS: "nothing dizzy shiver startled happy love angry sad laugh wink party cool shy yawn curious battery".split(" "),
  SIGNS: { ok: 20, call: 21, three: 22, four: 23 },
  EVENTS: "shake tap stroke loud cold face like dislike palm peace one peer".split(" "),
  TRAITS: "energy courage affection temper curiosity sleepy".split(" "),
  defaultCode() { X.code_default(); return readText(); },
  rollCode(seed) { X.code_roll(seed >>> 0); return readText(); },
  mixCode(a, b, seed) { X.code_mix(a.p, b.p, seed >>> 0); return readText(); },
  valid(code) { const p = new Pet(null, 1); try { p.code = code; return p.code; } catch (e) { return null; } finally { p.free(); } },
  /** Loads once, however many parts of the page ask: every pet lives in the same memory. */
  load(bytes) {
    return (loading ||= (async () => {
      const buf = bytes || await (await fetch(new URL("../stargotchi.wasm", import.meta.url))).arrayBuffer();
      X = (await WebAssembly.instantiate(buf, {})).instance.exports;
      if (X._initialize) X._initialize();
      return Engine;
    })());
  },
};
