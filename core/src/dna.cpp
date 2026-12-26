#include "stargotchi/dna.h"
#include <math.h>
#include <string.h>
#include <initializer_list>

namespace sg {

// A palette is body / accent / ink: the eye, its light side and the pupil. Rolls pick from these; the editor can use any colour.
static const uint16_t PALETTES[][3] = {
  {0xFB2,0xFE9,0x210}, {0xF93,0xFD8,0x310}, {0xF64,0xFB9,0x301}, {0xF45,0xF9A,0x302}, {0xF5A,0xFBD,0x413}, {0xE4C,0xFAE,0x315},
  {0xB5F,0xDBF,0x204}, {0x85F,0xBAF,0x103}, {0x64D,0xA9F,0x013}, {0x57F,0xADF,0x014}, {0x39F,0x9DF,0x013}, {0x3CF,0xAEF,0x023},
  {0x2DD,0x9FF,0x022}, {0x2D9,0x9FD,0x021}, {0x4D6,0xAFB,0x120}, {0x8E3,0xCF8,0x120}, {0xBE2,0xEF9,0x220}, {0xDE4,0xFFB,0x220},
  {0xFE5,0xFFC,0x310}, {0xEB7,0xFEC,0x311}, {0xC96,0xEDB,0x210}, {0xEEF,0xFFF,0x124}, {0xBCD,0xEFF,0x013}, {0x9AB,0xDEE,0x012},
  {0xFFF,0x4AF,0x001}, {0xFFF,0xF57,0x101}, {0xFFE,0xFB2,0x210}, {0xF70,0xFE3,0x300}, {0xE22,0xF84,0x200}, {0xF2A,0xFC5,0x302},
  {0x0EF,0xF4C,0x102}, {0x3F9,0x36F,0x013}, {0xF6C,0x6DF,0x203}, {0xFC4,0xF4A,0x302}, {0x74F,0x3FD,0x003}, {0xD2F,0xFD4,0x204},
  {0x5B8,0xCE9,0x021}, {0x7A4,0xDD8,0x120}, {0xA63,0xFB8,0x210}, {0x86A,0xCAE,0x103}, {0xF9B,0xFEE,0x401}, {0xACF,0xFDE,0x113},
};
constexpr int NPAL = sizeof PALETTES / sizeof PALETTES[0];
// How often each thing turns up when he makes up his own face, out of the sum of its row.
static const uint8_t SHAPE_W[NUM_SHAPES]    = {52, 10, 2, 3, 9, 6, 2, 1, 4, 2, 2, 3, 2, 7, 1, 3};
static const uint8_t PUPIL_W[NUM_PUPILS]    = {13, 17, 10, 4, 5, 6, 6, 2, 5, 5, 5, 1, 2, 11, 3, 5};
static const uint8_t FINISH_W[NUM_FINISHES] = {7, 9, 9, 10, 9, 5, 2, 2, 24, 10, 7, 2, 5, 3, 2, 8};
static const uint8_t LID_W[NUM_LIDS]        = {38, 8, 8, 8, 7, 6, 6, 4, 4, 5, 3, 4, 4, 5, 2, 6};
static const uint8_t SHINE_W[NUM_SHINES]    = {34, 6, 28, 8, 9, 6, 6, 3};
static const uint8_t DUO_W[NUM_DUOS]        = {88, 3, 3, 3, 3, 2, 2, 1};
static const uint8_t WEAR_W[NUM_WEARS]      = {52, 9, 5, 7, 4, 3, 5, 3, 5, 2, 2, 1, 3, 2, 2, 1};
static const uint8_t HEAD_W[NUM_HEADS]      = {62, 4, 6, 6, 3, 2, 3, 3, 3, 1, 2, 3, 1, 4, 1, 2};
static const uint8_t BROW_W[NUM_BROWS]      = {80, 6, 3, 3, 3, 3, 2, 1};
static const uint8_t CHEEK_W[NUM_CHEEKS]    = {70, 12, 8, 2, 2, 3, 2, 3};
static const uint8_t MOUTH_W[NUM_MOUTHS]    = {82, 3, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1};
template <int N> constexpr int sum(const uint8_t (&w)[N]) { int t = 0; for (auto v : w) t += v; return t; }

static int weighted(Rng &r, const uint8_t *w, int n) {
  int total = 0;
  for (int i = 0; i < n; i++) total += w[i];
  int pick = (int)r.below(total);
  for (int i = 0; i < n; i++) { if (pick < w[i]) return i; pick -= w[i]; }
  return 0;
}

Dna defaultDna() {
  Dna d = {};
  d.shape = 0; d.pupil = 1; d.finish = 8;
  d.lid = 0; d.shine = 2; d.duo = 0;
  d.body = 0xFB2; d.accent = 0xFE9; d.ink = 0x210; d.back = 0;
  d.size = 14; d.gap = 2; d.tilt = 7; d.tall = 8; d.pupilSize = 7;
  const uint8_t t[TR_COUNT] = {9, 9, 11, 6, 11, 6};
  memcpy(d.trait, t, sizeof t);
  const uint8_t r[EV_COUNT] = {RE_DIZZY, RE_WINK, RE_LOVE, RE_STARTLED, RE_SHIVER, RE_HAPPY,
                               RE_PARTY, RE_SAD, RE_LAUGH, RE_COOL, RE_CURIOUS, RE_LOVE};
  memcpy(d.react, r, sizeof r);
  return d;
}

Dna rollDna(uint32_t seed) {
  Rng r(seed * 2654435761u ^ 0x5BD1E995u);
  for (int i = 0; i < 4; i++) r.next();
  Dna d = defaultDna();
  d.shape = weighted(r, SHAPE_W, NUM_SHAPES);
  d.pupil = weighted(r, PUPIL_W, NUM_PUPILS);
  d.finish = weighted(r, FINISH_W, NUM_FINISHES);
  d.lid = weighted(r, LID_W, NUM_LIDS);
  d.shine = weighted(r, SHINE_W, NUM_SHINES);
  d.duo = weighted(r, DUO_W, NUM_DUOS);
  d.wear = weighted(r, WEAR_W, NUM_WEARS);
  d.head = weighted(r, HEAD_W, NUM_HEADS);
  d.brow = weighted(r, BROW_W, NUM_BROWS);
  d.cheek = weighted(r, CHEEK_W, NUM_CHEEKS);
  d.mouth = weighted(r, MOUTH_W, NUM_MOUTHS);
  const uint16_t *p = PALETTES[r.below(NPAL)];
  d.body = p[0]; d.accent = p[1]; d.ink = p[2];
  d.size = 11 + r.below(5); d.gap = r.below(5); d.tilt = 5 + r.below(6);
  d.tall = 5 + r.below(8); d.pupilSize = 5 + r.below(6);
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
  d.shape = from().shape; d.pupil = from().pupil; d.finish = from().finish;
  d.lid = from().lid; d.shine = from().shine; d.duo = from().duo;
  d.wear = from().wear; d.head = from().head; d.brow = from().brow; d.cheek = from().cheek; d.mouth = from().mouth;
  d.back = from().back; d.trim = from().trim;
  { const Dna &c = from(); d.body = c.body; d.ink = c.ink; }
  d.accent = from().accent;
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
  d.shape &= 15; d.pupil &= 15; d.finish &= 15; d.lid &= 15; d.shine &= 7; d.duo &= 7;
  d.wear &= 15; d.head &= 15; d.brow &= 7; d.cheek &= 7; d.mouth &= 15;
  d.body &= 0xFFF; d.accent &= 0xFFF; d.ink &= 0xFFF; d.back &= 0xFFF; d.trim &= 0xFFF;
  d.size &= 15; d.gap &= 15; d.tilt &= 15; d.tall &= 15; d.pupilSize &= 15;
  for (auto &t : d.trait) t &= 15;
  for (auto &r : d.react) r &= 15;
}

static float clamp01(float v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
int rarer(const Dna &d) {
  bool known = false;
  if (d.back == 0 && d.trim == 0) for (auto &p : PALETTES) known |= p[0] == d.body && p[1] == d.accent && p[2] == d.ink;
  if (!known) return -1;                                              // nobody is born with colours that aren't in the list
  const float rare = -log10f((float)SHAPE_W[d.shape] / sum(SHAPE_W) * PUPIL_W[d.pupil] / sum(PUPIL_W) * FINISH_W[d.finish] / sum(FINISH_W)
                   * LID_W[d.lid] / sum(LID_W) * DUO_W[d.duo] / sum(DUO_W)) - log10f((float)WEAR_W[d.wear] / sum(WEAR_W) * HEAD_W[d.head] / sum(HEAD_W)
                   * BROW_W[d.brow] / sum(BROW_W) * CHEEK_W[d.cheek] / sum(CHEEK_W) * MOUTH_W[d.mouth] / sum(MOUTH_W));
  // How that spreads over newborns: one step for every 5%, measured by tools/test.cpp on 200,000 of them.
  static const float STEP[21] = {3.242f, 4.853f, 5.331f, 5.684f, 5.969f, 6.221f, 6.454f, 6.678f, 6.894f, 7.106f, 7.313f, 7.528f, 7.746f, 7.973f, 8.224f, 8.496f, 8.800f, 9.162f, 9.623f, 10.324f, 15.258f};
  int i = 0;
  while (i < 20 && rare > STEP[i + 1]) i++;
  if (i == 20) return 999;
  float t = clamp01((rare - STEP[i]) / (STEP[i + 1] - STEP[i]));
  if (i == 19) t = 1 - powf(1 - t, 5.5f);                             // the last ones thin out
  const int n = (int)((i + t) * 50);
  return n > 999 ? 999 : n;
}
int rarity(const Dna &d) {
  const int n = rarer(d);
  return n < 0 ? 3 : n < 550 ? 0 : n < 850 ? 1 : n < 970 ? 2 : 3;
}

int palette(int i, int k) { return i < 0 || i >= NPAL ? -1 : PALETTES[i][k & 3]; }

static uint8_t crc8(const uint8_t *p, int n) {
  uint8_t c = 0x5A;
  while (n--) { c ^= *p++; for (int i = 0; i < 8; i++) c = c & 0x80 ? (c << 1) ^ 0x31 : c << 1; }
  return c;
}

// 50 nibbles: version, 11 looks, 15 colour, 5 geometry, 6 traits, 12 reactions
constexpr int NIB = (DNA_BYTES - 1) * 2;
template <class D, class F> static void eachNibble(D &d, F f) {       // the one place that knows the order
  f(d.shape); f(d.pupil); f(d.finish); f(d.lid); f(d.shine); f(d.duo); f(d.wear); f(d.head); f(d.brow); f(d.cheek); f(d.mouth);
  for (auto c : {&d.body, &d.accent, &d.ink, &d.back, &d.trim}) f(*c);
  f(d.size); f(d.gap); f(d.tilt); f(d.tall); f(d.pupilSize);
  for (auto &t : d.trait) f(t);
  for (auto &r : d.react) f(r);
}
struct Writer { uint8_t n[NIB]; int k = 0;
  void operator()(const uint8_t &v) { n[k++] = v; }
  void operator()(const uint16_t &c) { n[k++] = c >> 8 & 15; n[k++] = c >> 4 & 15; n[k++] = c & 15; } };
struct Reader { uint8_t n[NIB]; int k = 0;
  void operator()(uint8_t &v) { v = n[k++]; }
  void operator()(uint16_t &c) { c = n[k] << 8 | n[k + 1] << 4 | n[k + 2]; k += 3; } };

void packDna(const Dna &in, uint8_t out[DNA_BYTES]) {
  Dna d = in; clampDna(d);
  Writer w; w.n[w.k++] = DNA_VERSION;
  eachNibble(static_cast<const Dna &>(d), [&](auto &v) { w(v); });
  static_assert(NIB == 50, "count the nibbles again");
  for (int i = 0; i < DNA_BYTES - 1; i++) out[i] = w.n[i * 2] << 4 | w.n[i * 2 + 1];
  out[DNA_BYTES - 1] = crc8(out, DNA_BYTES - 1);
}

bool unpackDna(const uint8_t in[DNA_BYTES], Dna &d) {
  if (in[0] >> 4 != DNA_VERSION || crc8(in, DNA_BYTES - 1) != in[DNA_BYTES - 1]) return false;
  Reader r;
  for (int i = 0; i < DNA_BYTES - 1; i++) { r.n[i * 2] = in[i] >> 4; r.n[i * 2 + 1] = in[i] & 15; }
  r.k = 1;
  eachNibble(d, [&](auto &v) { r(v); });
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
