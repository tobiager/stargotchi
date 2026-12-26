// The thin layer between the web page and the engine. Not used on the boards.
#ifdef __wasm__
#include <math.h>
#include "stargotchi/pet.h"
#include <new>
#include <stdlib.h>
#include <string.h>
using namespace sg;
#define API extern "C" __attribute__((visibility("default")))

static Senses S;
static uint32_t frame[MAX_W * MAX_W];
static char text[64];
static Dna tmp;

API Pet *pet_new(uint32_t seed) { Pet *p = new (malloc(sizeof(Pet))) Pet(); p->begin(defaultDna(), seed); return p; }
API void pet_free(Pet *p) { free(p); }
API char *text_buffer() { return text; }
API uint32_t *frame_buffer() { return frame; }
API int pet_set_code(Pet *p) { if (!codeToDna(text, tmp)) return 0; p->setDna(tmp); return 1; }
API void pet_get_code(Pet *p) { dnaToCode(p->dna(), text); }
API void pet_restart(Pet *p, uint32_t seed) { const Dna d = p->dna(); p->begin(d, seed); }
API void code_default() { dnaToCode(defaultDna(), text); }
API void code_roll(uint32_t seed) { dnaToCode(rollDna(seed), text); }
API int  code_mix(Pet *a, Pet *b, uint32_t seed) { dnaToCode(mixDna(a->dna(), b->dna(), seed), text); return 1; }
API int  pet_rarity(Pet *p) { return rarity(p->dna()); }
API uint32_t pet_odds(Pet *p) { return odds(p->dna()); }
API int  pet_look(Pet *p) { return lookOf(p->dna()); }
API void code_look(uint32_t look) { dnaToCode(lookDna(look), text); }
API uint32_t look_odds(uint32_t look) { return lookOdds(look); }
API void pet_fx(Pet *p, int fx, float seconds) { p->playFx((Fx)fx, seconds); }
API int  pet_fx_now(Pet *p) { return p->fx(); }
API void pet_rare(Pet *p, float s) { p->tune.rareS = s; }
API void pet_tune(Pet *p, float shake, float loud, float cold, float doze, float sleep) { p->tune.shakeG = shake; p->tune.loud = loud; p->tune.coldC = cold; p->tune.dozeS = doze; p->tune.sleepS = sleep; }
API uint32_t pet_steps(Pet *p) { return p->steps.today; }
API void pet_set_steps(Pet *p, uint32_t n) { p->steps.today = n; }
API int  pet_walking(Pet *p) { return p->steps.walking(); }

// One number per gene, in the order of G in web/js/engine.js:
// 0-9 looks, 10-14 colours, 15-19 size/gap/tilt/tall/pupil size, 20 odd, 21-26 traits, 27-38 reactions
static uint8_t *small(Dna &d, int i) {
  uint8_t *const g[] = {&d.palette, &d.face, &d.pupil, &d.finish, &d.shine, &d.wear, &d.head, &d.brow, &d.cheek, &d.mouth};
  uint8_t *const n[] = {&d.size, &d.gap, &d.tilt, &d.tall, &d.pupilSize, &d.odd};
  if (i < 10) return g[i];
  if (i < 21) return n[i - 15];
  if (i < 27) return &d.trait[i - 21];
  return i < 39 ? &d.react[i - 27] : nullptr;
}
static uint16_t *colour(Dna &d, int i) { uint16_t *const c[] = {&d.body, &d.hi, &d.ink, &d.back, &d.trim}; return i > 9 && i < 15 ? c[i - 10] : nullptr; }
API int pet_get(Pet *p, int i) {
  Dna d = p->dna();
  if (auto c = colour(d, i)) return *c;
  if (auto v = small(d, i)) return *v;
  return 0;
}
API void pet_set(Pet *p, int i, int v) {
  Dna d = p->dna();
  if (auto c = colour(d, i)) *c = v; else if (auto s = small(d, i)) *s = v;
  p->setDna(d);
}
// Colour k of a palette: body, light side, left pupil, right pupil, then its finish and tier
API int palette_get(int i, int k) {
  if (i < 0 || i >= NUM_PALETTES) return -1;
  const Palette &p = PALETTES[i];
  switch (k) { case 0: return p.body; case 1: return p.hi; case 2: return p.pupL; case 3: return p.pupR; case 4: return p.finish; default: return p.tier; }
}
API void name_get(int kind, int i) { strncpy(text, kind == 0 ? paletteName(i) : kind == 1 ? faceName(i) : kind == 2 ? galleryExtraName(i) : fxName(i), 63); }
API void sense_reset() { S = Senses(); }
API void sense_motion(float x, float y, float z) { S.hasMotion = true; S.ax = x; S.ay = y; S.az = z; }
API void sense_temp(float c) { S.hasTemp = true; S.tempC = c; }
API void sense_loud(float v) { S.loud = v; }
API void sense_touch(float x, float y) { S.touch = true; S.tx = x; S.ty = y; }
API void sense_face(float x, float y) { S.face = true; S.fx = x; S.fy = y; }
API void sense_gesture(int e) { S.gesture = e; }
API void sense_battery(float v) { S.battery = v; }
API void sense_power(int v) { S.power = (uint8_t)v; }
API void sense_light(float v) { S.light = v; }
API void pet_code(Pet *p, uint32_t n, float seconds) { p->showCode(n, seconds); }
API void pet_update(Pet *p, uint32_t ms) { p->update(S, ms); }
API void pet_draw(Pet *p, int size) { p->prepare(size); p->renderRGBA(frame, 0, size > MAX_W ? MAX_W : size); }
/** The same, cut to a circle with a soft edge: what's outside is transparent. */
API void pet_draw_round(Pet *p, int size) {
  if (size > MAX_W) size = MAX_W;
  pet_draw(p, size);
  const float c = size * 0.5f, r = c - 0.5f;
  for (int y = 0; y < size; y++) {
    const float dy = y + 0.5f - c; uint32_t *row = frame + y * size;
    for (int x = 0; x < size / 2 + 1; x++) {
      const float dx = c - x - 0.5f, a = r + 0.5f - sqrtf(dx * dx + dy * dy);
      if (a >= 1) break;
      const uint32_t k = (uint32_t)((a <= 0 ? 0 : a) * 255) << 24;
      row[x] = (row[x] & 0xFFFFFF) | k; row[size - 1 - x] = (row[size - 1 - x] & 0xFFFFFF) | k;
    }
  }
}
API void pet_trigger(Pet *p, int e) { p->trigger((Event)e); }
API void pet_react(Pet *p, int r) { p->react((Reaction)r); }
API void pet_meet(Pet *p, Pet *other) { p->meet(other->dna()); }
API int  pet_reaction(Pet *p) { return p->reaction(); }
API float pet_joy(Pet *p) { return p->joy(); }
API float pet_buzz(Pet *p) { return p->buzz(); }
API int  pet_asleep(Pet *p) { return p->asleep() ? 2 : p->dozing() ? 1 : 0; }
#endif
