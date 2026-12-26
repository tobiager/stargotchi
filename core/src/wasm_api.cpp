// The thin layer between the web page and the engine. Not used on the boards.
#ifdef __wasm__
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

// One number per gene, in the order of GENES in web/js/engine.js:
// 0-10 looks, 11-15 colours, 16-20 size/gap/tilt/tall/pupil size, 21-26 traits, 27-38 reactions
static uint8_t *small(Dna &d, int i) {
  uint8_t *const g[] = {&d.shape, &d.pupil, &d.finish, &d.lid, &d.shine, &d.duo, &d.wear, &d.head, &d.brow, &d.cheek, &d.mouth};
  uint8_t *const n[] = {&d.size, &d.gap, &d.tilt, &d.tall, &d.pupilSize};
  if (i < 11) return g[i];
  if (i < 21) return n[i - 16];
  if (i < 27) return &d.trait[i - 21];
  return i < 39 ? &d.react[i - 27] : nullptr;
}
static uint16_t *colour(Dna &d, int i) { uint16_t *const c[] = {&d.body, &d.accent, &d.ink, &d.back, &d.trim}; return i > 10 && i < 16 ? c[i - 11] : nullptr; }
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
API int  pet_rarer(Pet *p) { return rarer(p->dna()); }
API int  palette_get(int i, int k) { return palette(i, k); }
API void sense_reset() { S = Senses(); }
API void sense_motion(float x, float y, float z) { S.hasMotion = true; S.ax = x; S.ay = y; S.az = z; }
API void sense_temp(float c) { S.hasTemp = true; S.tempC = c; }
API void sense_loud(float v) { S.loud = v; }
API void sense_touch(float x, float y) { S.touch = true; S.tx = x; S.ty = y; }
API void sense_face(float x, float y) { S.face = true; S.fx = x; S.fy = y; }
API void sense_gesture(int e) { S.gesture = e; }
API void sense_battery(float v) { S.battery = v; }
API void pet_update(Pet *p, uint32_t ms) { p->update(S, ms); }
API void pet_draw(Pet *p, int size) { p->prepare(size); p->renderRGBA(frame, 0, size > MAX_W ? MAX_W : size); }
API void pet_trigger(Pet *p, int e) { p->trigger((Event)e); }
API void pet_react(Pet *p, int r) { p->react((Reaction)r); }
API void pet_meet(Pet *p, Pet *other) { p->meet(other->dna()); }
API int  pet_reaction(Pet *p) { return p->reaction(); }
API float pet_joy(Pet *p) { return p->joy(); }
API float pet_buzz(Pet *p) { return p->buzz(); }
API int  pet_asleep(Pet *p) { return p->asleep() ? 2 : p->dozing() ? 1 : 0; }
#endif
