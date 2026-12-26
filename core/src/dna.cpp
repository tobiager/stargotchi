#include "stargotchi/dna.h"
#include <string.h>

namespace sg {

static const uint8_t MOUTH_W[NUM_MOUTHS] = {86, 2, 2, 2, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 0};
template <int N> constexpr int sum(const uint8_t (&w)[N]) { int t = 0; for (auto v : w) t += v; return t; }
static int paletteTotal() { int t = 0; for (auto &p : PALETTES) t += TIER_WEIGHT[p.tier]; return t; }

static int weighted(Rng &r, const uint8_t *w, int n) {
  int total = 0;
  for (int i = 0; i < n; i++) total += w[i];
  int pick = (int)r.below(total);
  for (int i = 0; i < n; i++) { if (pick < w[i]) return i; pick -= w[i]; }
  return 0;
}

Dna defaultDna() {
  Dna d = {};
  d.palette = 1; d.face = 1; d.finish = FI_GLOW;
  d.size = 8; d.gap = 4; d.tilt = 10; d.tall = 8; d.pupilSize = 8;
  const uint8_t t[TR_COUNT] = {9, 9, 11, 6, 11, 6};
  memcpy(d.trait, t, sizeof t);
  const uint8_t r[EV_COUNT] = {RE_DIZZY, RE_WINK, RE_LOVE, RE_STARTLED, RE_SHIVER, RE_HAPPY,
                               RE_BATTERY, RE_SAD, RE_LAUGH, RE_COOL, RE_CURIOUS, RE_LOVE};     // a thumbs up shows how much battery he has
  memcpy(d.react, r, sizeof r);
  return d;
}

// Each extra of the gallery is one thing he wears.
enum Slot : uint8_t { SL_NONE, SL_WEAR, SL_HEAD, SL_BROW, SL_CHEEK };
static const uint8_t EXTRA_SLOT[NUM_GALLERY_EXTRAS][2] = {
  {SL_NONE, 0}, {SL_WEAR, 1}, {SL_CHEEK, 1}, {SL_BROW, 1}, {SL_CHEEK, 2}, {SL_WEAR, 3}, {SL_WEAR, 8}, {SL_HEAD, 2}, {SL_WEAR, 6}, {SL_HEAD, 1},
  {SL_HEAD, 3}, {SL_WEAR, 5}, {SL_HEAD, 5}, {SL_CHEEK, 5}, {SL_HEAD, 15}, {SL_HEAD, 4},
};
static void setLook(Dna &d, int palette, int face, int extra) {
  d.palette = palette + 1; d.face = face; d.finish = PALETTES[palette].finish;
  d.pupil = d.shine = d.odd = 0; d.wear = d.head = d.brow = d.cheek = 0;
  const uint8_t v = EXTRA_SLOT[extra][1];
  switch (EXTRA_SLOT[extra][0]) { case SL_WEAR: d.wear = v; break; case SL_HEAD: d.head = v; break; case SL_BROW: d.brow = v; break; case SL_CHEEK: d.cheek = v; break; default: break; }
}
Dna lookDna(uint32_t look) {
  Dna d = defaultDna();
  look %= NUM_LOOKS;
  setLook(d, look / (NUM_FACES * NUM_GALLERY_EXTRAS), look / NUM_GALLERY_EXTRAS % NUM_FACES, look % NUM_GALLERY_EXTRAS);
  return d;
}
int32_t lookOf(const Dna &d) {
  if (!d.palette || d.palette > NUM_PALETTES || d.face >= NUM_FACES || d.finish != PALETTES[d.palette - 1].finish || d.pupil || d.shine || d.back || d.trim) return -1;
  if (d.size != 8 || d.gap != 4 || d.tilt != 10 || d.tall != 8 || d.pupilSize != 8) return -1;
  for (int x = 0; x < NUM_GALLERY_EXTRAS; x++) {
    const uint8_t s = EXTRA_SLOT[x][0], v = EXTRA_SLOT[x][1];
    if (d.wear == (s == SL_WEAR ? v : 0) && d.head == (s == SL_HEAD ? v : 0) && d.brow == (s == SL_BROW ? v : 0) && d.cheek == (s == SL_CHEEK ? v : 0))
      return ((d.palette - 1) * NUM_FACES + d.face) * NUM_GALLERY_EXTRAS + x;
  }
  return -1;
}
uint32_t lookOdds(uint32_t look) {
  look %= NUM_LOOKS;
  const float a = (float)paletteTotal() / TIER_WEIGHT[PALETTES[look / (NUM_FACES * NUM_GALLERY_EXTRAS)].tier];
  const float b = (float)sum(FACE_WEIGHT) / FACE_WEIGHT[look / NUM_GALLERY_EXTRAS % NUM_FACES], c = (float)sum(EXTRA_WEIGHT) / EXTRA_WEIGHT[look % NUM_GALLERY_EXTRAS];
  return (uint32_t)(a * b * c + 0.5f);
}
uint32_t odds(const Dna &d) {
  const int32_t look = lookOf(d);
  if (look < 0 || !MOUTH_W[d.mouth & 15]) return 0;
  return (uint32_t)((float)lookOdds(look) * sum(MOUTH_W) / MOUTH_W[d.mouth & 15] + 0.5f);
}
int rarity(const Dna &d) {                                            // the steps are checked in tools/test.cpp
  const uint32_t n = odds(d);
  return n == 0 ? 4 : n < 30000 ? 0 : n < 180000 ? 1 : n < 4600000 ? 2 : 3;
}

Dna rollDna(uint32_t seed) {
  Rng r(seed * 2654435761u ^ 0x5BD1E995u);
  for (int i = 0; i < 4; i++) r.next();
  Dna d = defaultDna();
  int pick = (int)r.below(paletteTotal()), pal = 0;
  while (pick >= TIER_WEIGHT[PALETTES[pal].tier]) pick -= TIER_WEIGHT[PALETTES[pal++].tier];
  const int face = weighted(r, FACE_WEIGHT, NUM_FACES), extra = weighted(r, EXTRA_WEIGHT, NUM_GALLERY_EXTRAS);
  setLook(d, pal, face, extra);
  d.mouth = weighted(r, MOUTH_W, NUM_MOUTHS);
  for (int i = 0; i < TR_COUNT; i++) d.trait[i] = 2 + r.below(13);
  // Reactions stay sensible, with one or two quirks that make him his own person.
  if (r.below(3) == 0) d.react[EV_TAP]    = r.below(2) ? RE_LAUGH : RE_ANGRY;
  if (r.below(4) == 0) d.react[EV_LOUD]   = r.below(2) ? RE_PARTY : RE_ANGRY;
  if (r.below(4) == 0) d.react[EV_FACE]   = r.below(2) ? RE_SHY : RE_CURIOUS;
  if (r.below(5) == 0) d.react[EV_DISLIKE] = RE_ANGRY;
  if (r.below(5) == 0) d.react[EV_PEER]   = r.below(2) ? RE_SHY : RE_PARTY;
  return d;
}

Dna mixDna(const Dna &a, const Dna &b, uint32_t seed) {
  Rng r(seed ^ 0xA5A5F00Du);
  for (int i = 0; i < 4; i++) r.next();
  auto from = [&]() -> const Dna & { return r.below(2) ? a : b; };
  Dna d = a;
  { const Dna &c = from(); d.palette = c.palette; d.body = c.body; d.hi = c.hi; d.ink = c.ink; d.odd = c.odd; }
  d.finish = from().finish; d.face = from().face; d.pupil = from().pupil; d.shine = from().shine;
  d.wear = from().wear; d.head = from().head; d.brow = from().brow; d.cheek = from().cheek; d.mouth = from().mouth;
  d.back = from().back; d.trim = from().trim;
  d.size = (a.size + b.size + r.below(2)) / 2;
  d.gap  = (a.gap + b.gap + r.below(2)) / 2;
  d.tall = (a.tall + b.tall + r.below(2)) / 2;
  d.pupilSize = (a.pupilSize + b.pupilSize + r.below(2)) / 2;
  d.tilt = from().tilt;
  for (int i = 0; i < TR_COUNT; i++) {
    int t = (a.trait[i] + b.trait[i]) / 2 + (int)r.below(5) - 2;
    d.trait[i] = t < 0 ? 0 : t > 15 ? 15 : t;
  }
  for (int i = 0; i < EV_COUNT; i++) d.react[i] = from().react[i];
  return d;
}

void clampDna(Dna &d) {
  if (d.palette > NUM_PALETTES) d.palette = 0;
  if (d.face >= NUM_FACES) d.face = 0;
  d.pupil &= 15; d.finish &= 15; d.shine &= 7; d.odd &= 1;
  d.wear &= 15; d.head &= 15; d.brow &= 7; d.cheek &= 7; d.mouth &= 15;
  d.body &= 0xFFF; d.hi &= 0xFFF; d.ink &= 0xFFF; d.back &= 0xFFF; d.trim &= 0xFFF;
  d.size &= 15; d.gap &= 15; d.tilt &= 15; d.tall &= 15; d.pupilSize &= 15;
  for (auto &t : d.trait) t &= 15;
  for (auto &r : d.react) r &= 15;
}

static uint8_t crc8(const uint8_t *p, int n) {
  uint8_t c = 0x5A;
  while (n--) { c ^= *p++; for (int i = 0; i < 8; i++) c = c & 0x80 ? (c << 1) ^ 0x31 : c << 1; }
  return c;
}

// 200 bits: 4 of version, 195 of him and one to spare, then a checksum.
template <class D, class F> static void eachGene(D &d, F f) {         // the one place that knows the order
  f(d.palette, 7); f(d.face, 5); f(d.pupil, 4); f(d.finish, 4); f(d.shine, 3); f(d.odd, 1);
  f(d.wear, 5); f(d.head, 4); f(d.brow, 3); f(d.cheek, 3); f(d.mouth, 4);
  f(d.body, 12); f(d.hi, 12); f(d.ink, 12); f(d.back, 12); f(d.trim, 12);
  f(d.size, 4); f(d.gap, 4); f(d.tilt, 4); f(d.tall, 4); f(d.pupilSize, 4);
  for (auto &t : d.trait) f(t, 4);
  for (auto &r : d.react) f(r, 4);
}

void packDna(const Dna &in, uint8_t out[DNA_BYTES]) {
  Dna d = in; clampDna(d);
  memset(out, 0, DNA_BYTES);
  int at = 0;
  auto put = [&](uint32_t v, int bits) { while (bits--) { if (v >> bits & 1) out[at >> 3] |= 0x80 >> (at & 7); at++; } };
  put(DNA_VERSION, 4);
  eachGene(static_cast<const Dna &>(d), put);
  out[DNA_BYTES - 1] = crc8(out, DNA_BYTES - 1);
}

bool unpackDna(const uint8_t in[DNA_BYTES], Dna &d) {
  if (in[0] >> 4 != DNA_VERSION || crc8(in, DNA_BYTES - 1) != in[DNA_BYTES - 1]) return false;
  int at = 4;
  eachGene(d, [&](auto &v, int bits) { uint32_t x = 0; while (bits--) { x = x << 1 | (in[at >> 3] >> (7 - (at & 7)) & 1); at++; } v = x; });
  clampDna(d);
  return true;
}

static const char B32[] = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";   // Crockford: no I, L, O or U

void dnaToCode(const Dna &d, char out[DNA_CODE_LEN + 1]) {
  uint8_t b[DNA_BYTES]; packDna(d, b);
  uint32_t acc = 0; int bits = 0, k = 0;
  for (int i = 0; i < DNA_BYTES; i++) {
    acc = acc << 8 | b[i]; bits += 8;
    while (bits >= 5) { bits -= 5; out[k++] = B32[(acc >> bits) & 31]; }
  }
  if (bits) out[k++] = B32[(acc << (5 - bits)) & 31];
  out[k] = 0;
}

bool codeToDna(const char *s, Dna &d) {
  uint8_t b[DNA_BYTES]; uint32_t acc = 0; int bits = 0, k = 0, chars = 0;
  for (; *s; s++) {
    char c = *s;
    if (c == '-' || c == ' ' || c == '\n' || c == '\r') continue;
    if (c >= 'a' && c <= 'z') c -= 32;
    if (c == 'O') c = '0';
    if (c == 'I' || c == 'L') c = '1';
    const char *p = c ? strchr(B32, c) : nullptr;
    if (!p || ++chars > DNA_CODE_LEN) return false;
    acc = acc << 5 | (uint32_t)(p - B32); bits += 5;
    if (bits >= 8) { bits -= 8; if (k < DNA_BYTES) b[k++] = (acc >> bits) & 255; }
  }
  return chars == DNA_CODE_LEN && k == DNA_BYTES && unpackDna(b, d);
}
}  // namespace sg
