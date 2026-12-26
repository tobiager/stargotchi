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
  // s: { motion:[x,y,z], temp, loud, touch:[x,y], face:[x,y], gesture, battery }
  update(ms, s = {}) {
    X.sense_reset();
    if (s.motion) X.sense_motion(...s.motion);
    if (s.temp != null) X.sense_temp(s.temp);
    if (s.loud) X.sense_loud(s.loud);
    if (s.touch) X.sense_touch(...s.touch);
    if (s.face) X.sense_face(...s.face);
    X.sense_gesture(s.gesture == null ? NONE : s.gesture);
    X.sense_battery(s.battery == null ? -1 : s.battery);
    X.pet_update(this.p, ms);
  }
  draw(canvas) {
    const n = canvas.width, c = canvas.ctx || (canvas.ctx = canvas.getContext("2d"));
    X.pet_draw(this.p, n); views();
    if (!canvas.img) canvas.img = c.createImageData(n, n);
    const at = X.frame_buffer();
    canvas.img.data.set(mem32.subarray(at, at + n * n * 4));
    c.putImageData(canvas.img, 0, 0);
  }
  react(r) { X.pet_react(this.p, r); }
  trigger(e) { X.pet_trigger(this.p, e); }
  meet(o) { X.pet_meet(this.p, o.p); }
  get reaction() { return X.pet_reaction(this.p); }
  get asleep() { return X.pet_asleep(this.p); }
  get buzz() { return X.pet_buzz(this.p); }
  get rarity() { return X.pet_rarity(this.p); }
  get rarer() { return X.pet_rarer(this.p); }
  free() { X.pet_free(this.p); }
}

export const Engine = {
  Pet,
  // Every look he can have, in the order of the names in core/src/pet.cpp. The position is his gene's number.
  LOOKS: {
    shape: "orb pill block gumdrop bean almond kite hex drop shield star heart moon slim wide pixel".split(" "),
    pupil: "dot big slit goat spark star heart gem ring plus moon none pixel toon half tiny".split(" "),
    finish: "flat fade rim split stripes galaxy holo pixels iris target hollow glow rays swirl checker comic".split(" "),
    lid: "open sleepy grumpy puppy sly smug skeptic squint feline sideeye shock derp drowsy cheeky crossed dreamy".split(" "),
    shine: "dot none bubble window crescent star double heart".split(" "),
    duo: "twins swap opposite small pinhole lazy hollow odd".split(" "),
    wear: "none lashes eyeliner glasses square shades monocle patch scar hearts stars visor bandaid goggles mask cinema".split(" "),
    head: "none halo horns cat bunny crown antenna bow flower party cap beanie unicorn sprout flame headphones".split(" "),
    brow: "none soft thick angry worried raised flat notched".split(" "),
    cheek: "none blush freckles hearts stars whiskers tear lines".split(" "),
    mouth: "none smile cat fang open tongue grin oh flat wobble smirk frown beak moustache kiss stitches".split(" "),
  },
  G: Object.fromEntries("shape pupil finish lid shine duo wear head brow cheek mouth body accent ink back trim size gap tilt tall pupilSize trait".split(" ").map((n, i) => [n, i]).concat([["react", 27]])),
  palettes() { const out = []; for (let i = 0; X.palette_get(i, 0) >= 0; i++) out.push([0, 1, 2].map((k) => X.palette_get(i, k))); return out; },
  REACTIONS: "nothing dizzy shiver startled happy love angry sad laugh wink party cool shy yawn curious battery".split(" "),
  EVENTS: "shake tap stroke loud cold face like dislike palm peace one peer".split(" "),
  TRAITS: "energy courage affection temper curiosity sleepy".split(" "),
  defaultCode() { X.code_default(); return readText(); },
  rollCode(seed) { X.code_roll(seed >>> 0); return readText(); },
  mixCode(a, b, seed) { X.code_mix(a.p, b.p, seed >>> 0); return readText(); },
  valid(code) { const p = new Pet(null, 1); try { p.code = code; return p.code; } catch (e) { return null; } finally { p.free(); } },
  /** Loads once, however many parts of the page ask: every pet lives in the same memory. */
  load(bytes) {
    return (loading ||= (async () => {
      const buf = bytes || await (await fetch("stargotchi.wasm")).arrayBuffer();
      X = (await WebAssembly.instantiate(buf, {})).instance.exports;
      if (X._initialize) X._initialize();
      return Engine;
    })());
  },
};
