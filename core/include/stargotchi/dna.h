// DNA: everything that makes one pet different from another, in 26 bytes.
// Small enough to fit in a single Bluetooth advertisement and in a link.
#pragma once
#include <stdint.h>

namespace sg {

enum Event : uint8_t {   // things that can happen to him
  EV_SHAKE, EV_TAP, EV_STROKE, EV_LOUD, EV_COLD, EV_FACE,
  EV_LIKE, EV_DISLIKE, EV_PALM, EV_PEACE, EV_ONE, EV_PEER, EV_COUNT
};
enum Reaction : uint8_t {  // things he can do about it
  RE_NOTHING, RE_DIZZY, RE_SHIVER, RE_STARTLED, RE_HAPPY, RE_LOVE, RE_ANGRY, RE_SAD,
  RE_LAUGH, RE_WINK, RE_PARTY, RE_COOL, RE_SHY, RE_YAWN, RE_CURIOUS, RE_BATTERY, RE_COUNT
};
enum Trait : uint8_t { TR_ENERGY, TR_COURAGE, TR_AFFECTION, TR_TEMPER, TR_CURIOSITY, TR_SLEEPY, TR_COUNT };

constexpr int NUM_SHAPES = 16, NUM_PUPILS = 16, NUM_FINISHES = 16, NUM_LIDS = 16, NUM_SHINES = 8, NUM_DUOS = 8;
constexpr int NUM_WEARS = 16, NUM_HEADS = 16, NUM_MOUTHS = 16, NUM_BROWS = 8, NUM_CHEEKS = 8;
constexpr int DNA_BYTES = 26, DNA_CODE_LEN = 42;
constexpr uint8_t DNA_VERSION = 1;

struct Dna {
  uint8_t  shape, pupil, finish;         // the eyes
  uint8_t  lid, shine, duo;              // his resting look, the light in his eyes, how the right eye differs
  uint8_t  wear, head, brow, cheek, mouth;     // what he has on: one of each, all at once if you like
  uint16_t body, accent, ink, back, trim;      // 0xRGB, 4 bits per channel. trim colours what he wears; 0 means its own colours
  uint8_t  size, gap, tilt, tall, pupilSize;   // 0..15
  uint8_t  trait[TR_COUNT];       // 0..15
  uint8_t  react[EV_COUNT];       // a Reaction for every Event
};

struct Rng {                      // xorshift32: same sequence on web and board
  uint32_t s;
  explicit Rng(uint32_t seed = 1) : s(seed ? seed : 0x9E3779B9u) {}
  uint32_t next() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return s; }
  uint32_t below(uint32_t n) { return n ? (next() >> 8) % n : 0; }
  float    unit() { return (next() >> 8) * (1.0f / 16777216.0f); }
  float    range(float a, float b) { return a + (b - a) * unit(); }
};

Dna  defaultDna();                               // the one on the cover
Dna  rollDna(uint32_t seed);                     // same seed, same pet
Dna  mixDna(const Dna &a, const Dna &b, uint32_t seed);   // a child of two pets
void packDna(const Dna &d, uint8_t out[DNA_BYTES]);
bool unpackDna(const uint8_t in[DNA_BYTES], Dna &d);      // false if damaged
void dnaToCode(const Dna &d, char out[DNA_CODE_LEN + 1]);
bool codeToDna(const char *code, Dna &d);        // ignores spaces, dashes and case
void clampDna(Dna &d);
int  rarer(const Dna &d);                        // rarer than this many out of 1000 newborns; -1 if somebody designed him
int  rarity(const Dna &d);                       // 0 common .. 3 legendary

int  palette(int i, int k);                      // colour k (body, accent, ink) of palette i, or -1 past the last one

inline uint32_t rgb12to24(uint16_t c) {
  uint32_t r = (c >> 8) & 15, g = (c >> 4) & 15, b = c & 15;
  return (r * 17) << 16 | (g * 17) << 8 | (b * 17);
}
}  // namespace sg
