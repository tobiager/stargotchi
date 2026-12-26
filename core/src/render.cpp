// Drawing: one scanline at a time, integer maths only per pixel, so a frame takes
// a few milliseconds on the board.
//
// Every shape is a table of 65 rows. Each row says how far the shape reaches to
// the left, to the right, and how wide the hole in the middle is. To add a shape
// you only describe its outline: see profileAt().
#include "stargotchi/pet.h"
#include <math.h>
#include <string.h>

namespace sg {

static inline float clampf(float v, float a, float b) { return v < a ? a : v > b ? b : v; }
static inline float mixf(float a, float b, float t) { return a + (b - a) * t; }
static inline uint32_t mixc(uint32_t a, uint32_t b, int t) {          // t 0..256
  const uint32_t rb = ((a & 0xFF00FF) * (256 - t) + (b & 0xFF00FF) * t) >> 8;
  const uint32_t g  = ((a & 0x00FF00) * (256 - t) + (b & 0x00FF00) * t) >> 8;
  return (rb & 0xFF00FF) | (g & 0x00FF00);
}
static uint32_t hue(int h) {                                          // h 0..1535
  h %= 1536; if (h < 0) h += 1536;
  const int s = h >> 8, f = h & 255;
  switch (s) {
    case 0: return 0xFF0000 | f << 8;            case 1: return (255 - f) << 16 | 0xFF00;
    case 2: return 0x00FF00 | f;                 case 3: return (255 - f) << 8 | 0xFF;
    case 4: return f << 16 | 0x0000FF;           default: return 0xFF0000 | (255 - f);
  }
}

static int sinTab(int a) {                                          // -256..256, a full turn is 1024
  a &= 1023; const int h = a & 511, v = h * (512 - h) >> 8;
  return a < 512 ? v : -v;
}

enum Prof : uint8_t {
  // 0..15 are the eye shapes, in the same order as the DNA
  PF_ORB, PF_PILL, PF_BLOCK, PF_GUMDROP, PF_BEAN, PF_ALMOND, PF_KITE, PF_HEX, PF_DROP, PF_SHIELD,
  PF_STAR5, PF_HEART, PF_MOON, PF_SLIM, PF_WIDE, PF_PIXEL,
  PF_SPARK, PF_PLUS, PF_TRI, PF_DOME, PF_TOON, PF_SMILE, PF_FROWN, PF_BOW, PF_LEAF, PF_FLAME, PF_COUNT
};
constexpr int PN = 65;
struct Profile { int16_t l[PN], r[PN], g[PN]; };                       // 256 = the radius
static Profile PROF[PF_COUNT];
static bool profReady = false;

static float se(float v, float n) { const float a = 1 - powf(fabsf(v), n); return a <= 0 ? 0 : powf(a, 1 / n); }
static float unit(float v) { return clampf(v, 0, 1); }

// v goes from -1 (top) to 1 (bottom). l and r are how far it reaches, g is half the hole.
static void profileAt(int id, float v, float &l, float &r, float &g) {
  float w = 0; g = 0;
  switch (id) {
    case PF_ORB:     w = se(v, 2); break;
    case PF_PILL:    w = se(v, 3.1f); break;
    case PF_BLOCK:   w = se(v, 7); break;
    case PF_GUMDROP: w = v < 0.35f ? sqrtf(unit(1 - powf((0.35f - v) / 1.35f, 2))) : powf(unit(1 - powf((v - 0.35f) / 0.65f, 5)), 0.2f); break;
    case PF_BEAN:    l = unit(se(v, 2.2f) * (1 + 0.12f * v)); r = se(v, 2.2f) * unit(0.92f - 0.22f * v); return;
    case PF_ALMOND:  l = se(v, 2.1f) * 0.92f; r = powf(1 - powf(fabsf(v), 1.35f), 1.15f); return;
    case PF_KITE:    w = se(v, 1.25f); break;
    case PF_HEX:     w = unit(1.32f - fabsf(v) * 0.75f) * (fabsf(v) > 0.96f ? 0.93f : 1); break;
    case PF_DROP:    w = v < 0.25f ? powf(unit((v + 1) / 1.25f), 0.85f) : sqrtf(unit(1 - powf((v - 0.25f) / 0.75f, 2))); break;
    case PF_SHIELD:  w = v < -0.2f ? powf(unit(1 - powf((-0.2f - v) / 0.8f, 6)), 1 / 6.f) : sqrtf(unit(1 - powf((v + 0.2f) / 1.2f, 2))); break;
    case PF_STAR5: {
      const float y = (v + 1) * 0.5f;                                 // 0 top .. 1 bottom
      if (y < 0.36f) w = y / 0.36f * 0.27f;
      else if (y < 0.62f) w = mixf(1.0f, 0.42f, (y - 0.36f) / 0.26f);
      else { w = mixf(0.42f, 0.66f, (y - 0.62f) / 0.38f); g = y > 0.80f ? (y - 0.80f) / 0.20f * 0.60f : 0; }
      break; }
    case PF_HEART:
      if (v < -0.45f) { const float a = sqrtf(unit(1 - powf((v + 0.45f) / 0.55f, 2))) * 0.5f; w = 0.5f + a; g = 0.5f - a; }
      else w = powf(unit(1 - powf((v + 0.45f) / 1.45f, 1.45f)), 0.92f);
      break;
    case PF_MOON: {                                                   // a disc with a bite out of one side
      const float a = se(v, 2), c = 0.45f, k = 0.80f;
      l = a; r = fabsf(v) < k ? c - sqrtf(k * k - v * v) : a;
      if (r > a) r = a;
      return; }
    case PF_SLIM:    w = se(v, 2.4f) * 0.62f; break;
    case PF_WIDE:    w = fabsf(v) < 0.66f ? se(v / 0.66f, 2.6f) : 0; break;
    case PF_PIXEL: { const float a = fabsf(v); w = a < 0.34f ? 1 : a < 0.67f ? 0.84f : 0.5f; break; }
    case PF_SPARK:   w = powf(unit(1 - fabsf(v)), 2.1f); break;
    case PF_PLUS:    w = fabsf(v) < 0.34f ? 1 : 0.34f; break;
    case PF_TRI:     w = (v + 1) * 0.5f; break;
    case PF_DOME:    w = v < 0 ? se(v, 2) : 0; break;
    case PF_TOON:    l = r = se(v, 2); if (v < 0 && v > -0.80f && -v * 0.75f < r) r = -v * 0.75f; return;   // a pie with a slice missing
    case PF_SMILE: case PF_FROWN: {                                   // half a ring
      const float t = ((id == PF_SMILE ? v : -v) + 1) * 0.5f;
      w = se(t, 2); g = t < 0.66f ? 0.80f * se(t / 0.66f, 2) : 0;
      break; }
    case PF_BOW:     w = 1; g = powf(fabsf(v), 1.4f) * 0.98f; break;
    case PF_LEAF:    l = powf(unit(1 - fabsf(v)), 0.75f); r = powf(unit(1 - fabsf(v)), 0.45f); return;
    case PF_FLAME:   w = v < 0.35f ? powf(unit((v + 1) / 1.35f), 1.5f) : sqrtf(unit(1 - powf((v - 0.35f) / 0.65f, 2))); break;
  }
  l = r = w;
}

static void initProfiles() {
  for (int p = 0; p < PF_COUNT; p++)
    for (int i = 0; i < PN; i++) {
      float l = 0, r = 0, g = 0;
      profileAt(p, clampf((i - 32) / 32.0f, -0.9995f, 0.9995f), l, r, g);
      PROF[p].l[i] = (int16_t)(l * 256); PROF[p].r[i] = (int16_t)(r * 256); PROF[p].g[i] = (int16_t)(g * 256);
    }
  profReady = true;
}

static inline void lookup(int id, int32_t dy, int32_t ry, int32_t &l, int32_t &r, int32_t &g) {
  int32_t t = (int32_t)(((int64_t)(dy + ry) << 13) / (2 * ry));        // 0..8192 over the 64 gaps
  if (t < 0) t = 0;
  if (t > 8191) t = 8191;
  const int i = t >> 7, f = t & 127;
  const Profile &p = PROF[id];
  l = p.l[i] + ((p.l[i + 1] - p.l[i]) * f >> 7);
  r = p.r[i] + ((p.r[i + 1] - p.r[i]) * f >> 7);
  g = p.g[i] + ((p.g[i + 1] - p.g[i]) * f >> 7);
}

// Adds one quarter-row from x0 to x1 (1/256 px) to a coverage row. A full pixel ends at 256.
static inline void span(uint16_t *cov, int w, int32_t x0, int32_t x1) {
  if (x0 < 0) x0 = 0;
  if (x1 > (w << 8)) x1 = w << 8;
  if (x1 <= x0) return;
  int a = x0 >> 8;
  const int b = x1 >> 8;
  if (a == b) { cov[a] += (x1 - x0) >> 2; return; }
  cov[a++] += (256 - (x0 & 255)) >> 2;
  while (a < b) cov[a++] += 64;
  if (b < w) cov[b] += (x1 & 255) >> 2;
}

static inline int32_t q8(float v) { return (int32_t)lrintf(v * 256); }
static inline int32_t mul8(int32_t a, int32_t b) { return (int32_t)((int64_t)a * b >> 8); }

void Pet::addBlob(uint8_t layer, uint8_t prof, float cx, float cy, float rx, float ry, uint32_t color, float alpha, float shear, float inner) {
  if (blobs_ >= (int)(sizeof blob_ / sizeof blob_[0]) || alpha <= 0.01f || rx < 0.3f || ry < 0.3f) return;
  Blob &b = blob_[blobs_++];
  b.cx = q8(cx); b.cy = q8(cy); b.rx = q8(rx); b.ry = q8(ry); b.shear = q8(shear); b.slope = 0;
  b.y0 = (int16_t)floorf(cy - ry); b.y1 = (int16_t)ceilf(cy + ry);
  b.prof = prof; b.inner = (uint8_t)clampf(inner * 255, 0, 250); b.alpha = (uint8_t)clampf(alpha * 255, 0, 255);
  b.layer = layer; b.color = color; b.bar = false;
}

void Pet::addBar(uint8_t layer, float cx, float cy, float rx, float ry, float slope, uint32_t color, float alpha) {
  if (blobs_ >= (int)(sizeof blob_ / sizeof blob_[0]) || alpha <= 0.01f || rx < 0.3f) return;
  Blob &b = blob_[blobs_++];
  const float reach = ry + fabsf(slope) * rx;
  b.cx = q8(cx); b.cy = q8(cy); b.rx = q8(rx); b.ry = q8(ry); b.shear = 0; b.slope = q8(slope);
  b.y0 = (int16_t)floorf(cy - reach); b.y1 = (int16_t)ceilf(cy + reach);
  b.prof = 0; b.inner = 0; b.alpha = (uint8_t)clampf(alpha * 255, 0, 255); b.layer = layer; b.color = color; b.bar = true;
}

enum { L_BACK, L_PUPIL, L_GLINT, L_FRONT };

// His face when nothing is going on. Everything else he does is played on top of this.
struct Look {
  float openL, openR;      // how open each eye is
  float lid;               // slant of the upper lids: + angry, - sad
  float lowL, lowR;        // how far the lower lids come up
  float lean, slant;       // tilt of the lower lids: lean is the same on both, slant is mirrored
  float gx, gy;            // where he likes to look
  float puL, puR;          // pupil size
  float lx, ly, rx, ry;    // each pupil's own way
};
static const Look LOOK[NUM_LIDS] = {
  {1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0},                                  // open
  {.50f, .50f, 0, 0, 0, 0, 0, 0, .10f, 1, 1, 0, 0, 0, 0},                         // sleepy
  {1, 1, .92f, 0, 0, 0, 0, 0, .12f, .92f, .92f, .12f, 0, -.12f, 0},               // grumpy
  {1, 1, -.80f, 0, 0, 0, 0, 0, .12f, 1.18f, 1.18f, 0, 0, 0, 0},                   // puppy
  {1, 1, 0, .40f, .40f, -.26f, 0, .30f, -.10f, 1, 1, 0, 0, 0, 0},                 // sly
  {1, 1, 0, .50f, .50f, 0, 0, 0, -.22f, 1.10f, 1.10f, 0, 0, 0, 0},                // smug
  {.52f, 1.05f, 0, 0, 0, 0, 0, .10f, .05f, 1, .92f, 0, 0, 0, 0},                  // skeptic
  {.60f, .60f, 0, .36f, .36f, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0},                      // squint
  {.96f, .96f, .72f, .34f, .34f, 0, -.36f, 0, .06f, 1, 1, 0, 0, 0, 0},            // feline
  {.56f, .56f, 0, 0, 0, 0, 0, .85f, .10f, 1, 1, 0, 0, 0, 0},                      // sideeye
  {1.12f, 1.12f, 0, 0, 0, 0, 0, 0, 0, .40f, .40f, 0, 0, 0, 0},                    // shock
  {1.04f, 1, 0, 0, 0, 0, 0, 0, 0, 1.12f, .72f, -.55f, -.50f, .40f, .62f},         // derp
  {.68f, .40f, 0, 0, 0, 0, 0, 0, .30f, 1, 1, 0, 0, 0, 0},                         // drowsy
  {1.04f, .74f, 0, 0, .40f, 0, 0, 0, -.05f, 1.05f, .95f, 0, 0, 0, 0},             // cheeky
  {1, 1, 0, 0, 0, 0, 0, 0, .05f, .80f, .80f, .75f, .10f, -.75f, .10f},            // crossed
  {.76f, .76f, -.15f, .14f, .14f, 0, 0, .10f, -.42f, 1.22f, 1.22f, 0, 0, 0, 0},   // dreamy
};

// Things around his eyes. u is 1/240 of the screen.
void Pet::addWear(const Eye &l, const Eye &r, float u) {
  const float mid = (l.cx + r.cx) * 0.5f, W = r.cx + r.rx - mid, bridge = clampf((r.cx - r.rx) - (l.cx + l.rx), 2 * u, 90 * u) * 0.5f;
  const Eye *es[2] = {&l, &r};
  const uint32_t skin = trim(mixc(cBody_, cAcc_, 128));
  switch (dna_.wear) {
    case 1:                                                           // lashes
      for (int k = 0; k < 2; k++) for (int i = 0; i < 3; i++) {
        const Eye &e = *es[k];
        const float a = 0.42f + i * 0.33f, sx = e.side * sinf(a), cy = -cosf(a);
        addBar(L_FRONT, e.cx + sx * (e.rx + 6.5f * u), e.cy + cy * (e.ry + 6.5f * u), 5.5f * u * fabsf(sx) + 0.8f * u, 2.4f * u, clampf(cy / sx, -2.4f, 2.4f), skin);
      }
      break;
    case 2:                                                           // eyeliner with a wing
      for (int k = 0; k < 2; k++) {
        const Eye &e = *es[k];
        addBlob(L_BACK, PF_ORB, e.cx, e.cy - 3 * u, e.rx + 3.5f * u, e.ry + 3 * u, trim(cAcc_));
        addBar(L_BACK, e.cx + e.side * (e.rx + 5 * u), e.cy - e.ry * 0.42f, 9 * u, 4 * u, e.side * -0.75f, trim(cAcc_));
      }
      break;
    case 3: case 4: {                                                 // glasses, round or square
      const int pf = dna_.wear == 3 ? PF_ORB : PF_BLOCK;
      const uint32_t c = trim(0xF4F5FA);
      for (auto e : es) {
        addBlob(L_FRONT, pf, e->cx, e->cy, e->rx + 4 * u, e->ry + 5 * u, c, 1, 0, dna_.wear == 3 ? 0.915f : 0.90f);
        addBar(L_FRONT, e->cx + e->side * (e->rx + 10 * u), e->cy - 7 * u, 7 * u, 2.2f * u, e->side * -0.25f, c);
      }
      addBar(L_FRONT, mid, l.cy - 5 * u, bridge, 2.4f * u, 0, c);
      break; }
    case 6: {                                                         // monocle, with its chain
      const uint32_t c = trim(0xFFC93D);
      addBlob(L_FRONT, PF_ORB, r.cx, r.cy, r.rx + 5 * u, r.ry + 6 * u, c, 1, 0, 0.915f);
      for (int i = 0; i < 6; i++) addBlob(L_FRONT, PF_ORB, r.cx + r.rx * 0.88f - i * 4.5f * u + sinf(time_ * 2 + i * 0.5f) * i * 0.5f * u, r.cy + r.ry * 0.72f + i * 7 * u, 2 * u, 2 * u, c);
      break; }
    case 7:                                                           // eyepatch
      addBar(L_FRONT, mid, r.cy - r.ry * 0.80f, W + 40 * u, 2.8f * u, -0.14f, mixc(trim(0x4A4E60), 0, 60));
      addBlob(L_FRONT, PF_SHIELD, r.cx, r.cy, r.rx + 4 * u, r.ry + 1 * u, trim(0x34384A));
      addBlob(L_FRONT, PF_SHIELD, r.cx, r.cy, r.rx - 3 * u, r.ry - 5 * u, mixc(trim(0x34384A), 0xFFFFFF, 50), 1, 0, 0.94f);
      break;
    case 8:                                                           // scar
      addBlob(L_FRONT, PF_PILL, l.cx - l.rx * 0.12f, l.cy, 2.4f * u, l.ry * 1.06f, trim(0xFF9C8F), 1, 0.13f);
      for (int i = -1; i <= 1; i++) addBar(L_FRONT, l.cx - l.rx * 0.12f + i * l.ry * 0.075f, l.cy + i * l.ry * 0.58f, 8.5f * u, 1.9f * u, -0.22f, trim(0xFF9C8F));
      break;
    case 9: case 10: {                                                // hearts or stars for lenses
      const int pf = dna_.wear == 9 ? PF_HEART : PF_STAR5;
      const float k = dna_.wear == 9 ? 1.22f : 1.50f, dy = dna_.wear == 9 ? 3 * u : 1 * u;
      const uint32_t c = trim(dna_.wear == 9 ? 0xFF4D79 : 0xFFD23F);
      for (auto e : es) { addBlob(L_FRONT, pf, e->cx, e->cy + dy, e->rx * k, e->rx * k, c, 0.36f); addBlob(L_FRONT, pf, e->cx, e->cy + dy, e->rx * k, e->rx * k, c, 1, 0, 0.88f); }
      addBar(L_FRONT, mid, l.cy - 9 * u, bridge + 3 * u, 2.6f * u, 0, c);
      break; }
    case 11: {                                                        // visor
      const uint32_t c = trim(0x35E0FF);
      addBlob(L_FRONT, PF_BLOCK, mid, l.cy - 2 * u, W + 9 * u, l.ry * 0.62f, c, 0.38f);
      addBlob(L_FRONT, PF_BLOCK, mid, l.cy - 2 * u, W + 9 * u, l.ry * 0.62f, c, 1, 0, 0.94f);
      addBar(L_FRONT, mid - W * 0.55f, l.cy - l.ry * 0.28f, 16 * u, 3 * u, -0.3f, 0xFFFFFF, 0.7f);
      break; }
    case 12: {                                                        // plaster
      const float x = mid + W * 0.62f, y = r.cy + r.ry * 0.88f; const uint32_t c = trim(0xF0B98D);
      addBar(L_FRONT, x, y, 17 * u, 7.5f * u, -0.42f, c); addBar(L_FRONT, x, y, 6 * u, 7.5f * u, -0.42f, mixc(c, 0xFFFFFF, 110));
      for (int i = -1; i <= 1; i += 2) addBlob(L_FRONT, PF_ORB, x + i * 11 * u, y - i * 4.6f * u, 1.5f * u, 1.5f * u, mixc(c, 0, 90));
      break; }
    case 13: {                                                        // goggles
      const uint32_t c = trim(0xFF8A3D);
      addBar(L_BACK, mid, l.cy, 119 * u, 11 * u, 0, mixc(c, 0, 130));
      for (auto e : es) { addBlob(L_FRONT, PF_ORB, e->cx, e->cy, e->rx + 7 * u, e->ry + 8 * u, c, 1, 0, 0.87f);
                          addBar(L_FRONT, e->cx - e->rx * 0.42f, e->cy - e->ry * 0.46f, 9 * u, 3.4f * u, -0.8f, 0xFFFFFF, 0.65f); }
      break; }
    case 14:                                                          // a burglar's mask
      addBlob(L_BACK, PF_PILL, mid, l.cy, W + 12 * u, l.ry * 0.92f, trim(0x3B3F55));
      for (int k = -1; k <= 1; k += 2) addBlob(L_BACK, PF_BOW, mid + k * (W + 14 * u), l.cy - 4 * u, 13 * u, 12 * u, trim(0x3B3F55));
      break;
    case 15:                                                          // cinema glasses, one red and one blue
      for (auto e : es) { const uint32_t c = e->side < 0 ? 0xFF2D3F : 0x18C8FF;
        addBlob(L_FRONT, PF_BLOCK, e->cx, e->cy, e->rx + 3 * u, e->ry * 0.86f, c, 0.55f);
        addBlob(L_FRONT, PF_BLOCK, e->cx, e->cy, e->rx + 5 * u, e->ry * 0.86f + 4 * u, trim(0xF4F5FA), 1, 0, 0.90f); }
      break;
    default: break;
  }
  // sunglasses: part of the "cool" reaction, or permanent if they're in his DNA
  const float sh = dna_.wear == 5 ? 1 : p_[P_SHADES];
  if (sh > 0.02f) {
    const float y = l.cy - 3 * u - (1 - sh) * 170 * u;
    const uint32_t c = trim(0x15171F);
    for (auto e : es) {
      addBlob(L_FRONT, PF_SHIELD, e->cx, y, e->rx + 5 * u, e->ry * 0.80f, c);
      addBlob(L_FRONT, PF_SHIELD, e->cx, y, e->rx + 5 * u, e->ry * 0.80f, mixc(c, 0xFFFFFF, 80), 1, 0, 0.93f);
      addBar(L_FRONT, e->cx - e->rx * 0.30f, y - e->ry * 0.18f, 9 * u, 4 * u, -0.9f, 0xFFFFFF, 0.8f);
    }
    addBar(L_FRONT, mid, y - l.ry * 0.66f, W + 9 * u, 4 * u, 0, mixc(c, 0xFFFFFF, 80));
  }

  // ── brows: they move with his mood ──
  const float top = l.cy - l.ry, mood = p_[P_LID] * 0.35f, up = (clampf(p_[P_OPENL], 0, 1.15f) - 1) * l.ry * 0.35f;
  if (dna_.brow) for (auto e : es) {
    const float in = e->side < 0 ? 1.f : -1.f, y = top - 8 * u - up;
    const uint32_t c = trim(mixc(cBody_, cAcc_, 170));
    float sl = in * mood, th = 3 * u, w = e->rx * 0.62f, dy = 0;
    switch (dna_.brow) {
      case 1: addBlob(L_FRONT, PF_FROWN, e->cx, y + 1 * u, w * 1.12f, 8 * u, c, 1, 0); continue;                                   // soft
      case 2: th = 6 * u; dy = -2 * u; break;                                                                                       // thick
      case 3: sl += in * 0.42f; dy = 5 * u; th = 4 * u; break;                                                                      // angry
      case 4: sl -= in * 0.42f; dy = 1 * u; break;                                                                                  // worried
      case 5: if (e->side > 0) { addBlob(L_FRONT, PF_FROWN, e->cx, y - 5 * u, w * 1.12f, 11 * u, c, 1, 0); continue; } dy = 4 * u; break;   // raised
      case 6: th = 3.6f * u; w = e->rx * 0.86f; dy = 5 * u; sl = in * mood * 0.5f; break;                                           // flat
      case 7: addBar(L_FRONT, e->cx - w * 0.38f, y + sl * -w * 0.38f, w * 0.55f, 4 * u, sl, c);                                     // notched
              addBar(L_FRONT, e->cx + w * 0.68f, y + sl * w * 0.68f, w * 0.28f, 4 * u, sl, c); continue;
    }
    addBar(L_FRONT, e->cx, y + dy, w, th, sl, c);
  }

  // ── cheeks ──
  for (auto e : es) {
    const float x = e->cx + e->side * e->rx * 0.62f, y = e->cy + e->ry * 0.98f + 3 * u, s = (float)e->side;
    switch (dna_.cheek) {
      case 1: addBlob(L_FRONT, PF_ORB, x, y, 13 * u, 6 * u, trim(0xFF6F9C), 0.95f); break;
      case 2: for (int i = 0; i < 3; i++) addBlob(L_FRONT, PF_ORB, x + (i - 1) * 9 * u, y + (i == 1 ? 6 : 0) * u, 2.6f * u, 2.6f * u, trim(0xD9915A)); break;
      case 3: addBlob(L_FRONT, PF_HEART, x, y + 1 * u, 9 * u, 8 * u, trim(0xFF5C86), 1, s * 0.15f); break;
      case 4: addBlob(L_FRONT, PF_STAR5, x, y + 1 * u, 9 * u, 9 * u, trim(0xFFD23F), 1, s * 0.12f); break;
      case 5: for (int i = -1; i <= 1; i++) addBar(L_FRONT, x + s * 9 * u, y - 4 * u + i * 7 * u, 14 * u, 1.5f * u, s * i * 0.22f, trim(0xE9ECF5)); break;
      case 6: if (e->side > 0) { const float f = fmodf(time_ * 0.35f, 1); addBlob(L_FRONT, PF_DROP, e->cx + 8 * u, e->cy + e->ry + (2 + f * 22) * u, 6 * u, 8.5f * u, trim(0x63C7FF), unit((1 - f) * 4) * unit(f * 8)); } break;
      case 7: for (int i = -1; i <= 1; i++) addBar(L_FRONT, x + i * 7 * u, y, 3.6f * u, 1.5f * u, -1.9f, trim(0xFF6F9C)); break;
      default: break;
    }
  }
  if (p_[P_BLUSH] > 0.05f && dna_.cheek != 1)
    for (auto e : es) addBlob(L_FRONT, PF_ORB, e->cx + e->side * e->rx * 0.62f, e->cy + e->ry * 0.96f, 13 * u, 6.5f * u, 0xFF5C86, unit(p_[P_BLUSH]) * 0.8f);
}

// What he has on his head. top is the top of his eyes, and the round screen leaves about 60 units above it.
void Pet::addHead(float m, float top, float u) {
  const float lag = (p_[P_LOOKX] * -6 + v_[P_X] * -0.05f) * u;        // loose things lag behind
  switch (dna_.head) {
    case 1: addBlob(L_BACK, PF_ORB, m + lag * 0.6f, top - 15 * u + sinf(time_ * 2) * 2 * u, 37 * u, 10 * u, trim(0xFFD23F), 1, 0, 0.78f); break;
    case 2: for (int s = -1; s <= 1; s += 2) addBlob(L_BACK, PF_TRI, m + s * 56 * u, top + 1 * u, 12 * u, 20 * u, trim(0xFF3B3B), 1, s * -0.42f); break;
    case 3: for (int s = -1; s <= 1; s += 2) {                        // cat
              addBlob(L_BACK, PF_TRI, m + s * 54 * u, top - 1 * u, 23 * u, 22 * u, trim(cBody_), 1, s * -0.30f);
              addBlob(L_BACK, PF_TRI, m + s * 54 * u, top + 4 * u, 13 * u, 14 * u, 0xFF9DB5, 1, s * -0.30f); } break;
    case 4: for (int s = -1; s <= 1; s += 2) {                        // bunny
              const float sw = s * -0.16f + lag * 0.004f;
              addBlob(L_BACK, PF_PILL, m + s * 27 * u, top - 19 * u, 12 * u, 33 * u, trim(0xFFFFFF), 1, sw);
              addBlob(L_BACK, PF_PILL, m + s * 27 * u, top - 16 * u, 6 * u, 25 * u, 0xFFA6BE, 1, sw); } break;
    case 5: { const uint32_t c = trim(0xFFC928);                      // crown
              for (int i = -1; i <= 1; i++) { addBlob(L_BACK, PF_TRI, m + i * 24 * u, top - (i ? 20 : 25) * u, 14 * u, (i ? 13 : 18) * u, c);
                                              addBlob(L_BACK, PF_ORB, m + i * 26 * u, top - (i ? 33 : 43) * u, 4 * u, 4 * u, i ? 0x5FD8FF : 0xFF4D79); }
              addBar(L_BACK, m, top - 6 * u, 39 * u, 7 * u, 0, c); addBar(L_BACK, m, top - 5 * u, 39 * u, 2 * u, 0, mixc(c, 0, 70)); break; }
    case 6: for (int i = 0; i < 4; i++) addBlob(L_BACK, PF_ORB, m + lag * i * 0.28f, top + (3 - i * 8) * u, 2.2f * u, 6 * u, trim(cBody_));   // antenna
          addBlob(L_BACK, PF_ORB, m + lag, top - 30 * u, 9 * u, 9 * u, cAcc_, 0.7f + 0.3f * sinf(time_ * 3)); break;
    case 7: { const uint32_t c = trim(0xFF4D79);                      // bow
              addBlob(L_FRONT, PF_BOW, m + 40 * u, top - 1 * u, 27 * u, 16 * u, c); addBlob(L_FRONT, PF_ORB, m + 40 * u, top - 1 * u, 8 * u, 8 * u, mixc(c, 0xFFFFFF, 90)); break; }
    case 8: for (int i = 0; i < 5; i++) { const float a = i * 1.2566f - 1.5708f + sinf(time_) * 0.1f;                                         // flower
              addBlob(L_FRONT, PF_ORB, m - 44 * u + cosf(a) * 11 * u, top - 1 * u + sinf(a) * 11 * u, 8.5f * u, 8.5f * u, trim(0xFFFFFF)); }
            addBlob(L_FRONT, PF_ORB, m - 44 * u, top - 1 * u, 7.5f * u, 7.5f * u, 0xFFC928); break;
    case 9: { const uint32_t c = trim(0x7C5CFF);                      // party hat
              addBlob(L_BACK, PF_TRI, m, top - 18 * u, 26 * u, 28 * u, c);
              for (int i = 0; i < 4; i++) addBlob(L_BACK, PF_ORB, m + (i & 1 ? 8 : -7) * (0.35f + i * 0.25f) * u, top + (-32 + i * 11) * u, 3.4f * u, 3.4f * u, i & 1 ? 0xFFD23F : 0x5FF0D0);
              addBlob(L_BACK, PF_SPARK, m, top - 46 * u, 11 * u, 11 * u, 0xFFD23F); addBlob(L_BACK, PF_ORB, m, top - 46 * u, 6 * u, 6 * u, 0xFFD23F); break; }
    case 10: { const uint32_t c = trim(0x2F6BFF);                     // cap
              addBlob(L_BACK, PF_DOME, m - 4 * u, top + 10 * u, 52 * u, 44 * u, c); addBlob(L_BACK, PF_ORB, m - 4 * u, top - 33 * u, 5 * u, 4 * u, mixc(c, 0xFFFFFF, 90));
              addBar(L_BACK, m + 32 * u, top - 2 * u, 52 * u, 5.5f * u, 0.06f, mixc(c, 0, 80)); break; }
    case 11: { const uint32_t c = trim(0xE5484D);                     // beanie
              addBlob(L_BACK, PF_DOME, m, top + 4 * u, 62 * u, 43 * u, c); addBlob(L_BACK, PF_ORB, m, top - 41 * u, 11 * u, 10 * u, 0xFFFFFF);
              for (int i = -4; i <= 4; i++) addBlob(L_BACK, PF_PILL, m + i * 14.5f * u, top - 1 * u, 7.4f * u, 9.5f * u, mixc(c, i & 1 ? 0 : 0xFFFFFF, i & 1 ? 40 : 50));
              break; }
    case 12: { const uint32_t c = trim(0xFFE3F4);                     // unicorn
              addBlob(L_BACK, PF_TRI, m, top - 20 * u, 11 * u, 31 * u, c);
              for (int i = 0; i < 4; i++) addBar(L_BACK, m, top + (3 - i * 12) * u, (9 - i * 2.2f) * u, 1.8f * u, -0.45f, mixc(c, 0xC04DFF, 130));
              break; }
    case 13: addBar(L_BACK, m + lag * 0.3f, top - 9 * u, 2 * u, 15 * u, 0, 0x3FB24F);                                                          // sprout
             addBlob(L_BACK, PF_LEAF, m - 15 * u + lag * 0.5f, top - 24 * u, 16 * u, 11 * u, trim(0x5BE06A), 1, 0.5f);
             addBlob(L_BACK, PF_LEAF, m + 15 * u + lag * 0.5f, top - 27 * u, 16 * u, 11 * u, trim(0x8CF07A), 1, -0.5f); break;
    case 14: { const float f = sinf(time_ * 9) * 2.5f * u, h = sinf(time_ * 13) * 3 * u;                                                       // on fire
             addBlob(L_BACK, PF_FLAME, m - 17 * u, top - 8 * u, 15 * u, 22 * u + h, trim(0xFF4B1F), 1, f * 0.02f); addBlob(L_BACK, PF_FLAME, m + 18 * u, top - 10 * u, 15 * u, 24 * u - h, trim(0xFF4B1F), 1, f * -0.02f);
             addBlob(L_BACK, PF_FLAME, m + f, top - 17 * u, 21 * u, 33 * u + h, trim(0xFF7A1F)); addBlob(L_BACK, PF_FLAME, m + f * 0.5f, top - 6 * u, 12 * u, 20 * u - h, 0xFFE14D); break; }
    case 15: { const uint32_t c = trim(0x20C997);                     // headphones
             addBlob(L_BACK, PF_FROWN, m, top + 12 * u, 111 * u, 41 * u, c);
             for (int s = -1; s <= 1; s += 2) { addBlob(L_FRONT, PF_PILL, m + s * 108 * u, top + 54 * u, 10 * u, 25 * u, mixc(c, 0, 90)); addBlob(L_FRONT, PF_PILL, m + s * 113 * u, top + 54 * u, 7 * u, 19 * u, c); } break; }
    default: break;
  }
}

// A mouth, if he has one. It opens when he yawns, laughs or gets a fright.
void Pet::addMouth(float m, float y, float u) {
  const uint32_t c = trim(mixc(cBody_, cAcc_, 150)), red = 0xD9304C;
  int k = dna_.mouth;
  if (!k) return;
  if (cur_ == RE_YAWN || cur_ == RE_STARTLED) k = 7;
  else if (cur_ == RE_LAUGH || cur_ == RE_PARTY || cur_ == RE_HAPPY) k = 4;
  else if (cur_ == RE_SAD || cur_ == RE_ANGRY) k = 11;
  const float w = 17 * u;
  switch (k) {
    case 1: addBlob(L_FRONT, PF_SMILE, m, y, w, 8 * u, c); break;
    case 2: for (int s = -1; s <= 1; s += 2) addBlob(L_FRONT, PF_SMILE, m + s * 9.5f * u, y, 11 * u, 6.5f * u, c); break;
    case 3: addBlob(L_FRONT, PF_SMILE, m, y, w, 8 * u, c); addBlob(L_FRONT, PF_SHIELD, m + 9 * u, y + 5 * u, 3.6f * u, 6 * u, 0xFFFFFF); break;
    case 4: addBlob(L_FRONT, PF_DROP, m, y, 1, 1, c, 0); addBlob(L_FRONT, PF_SHIELD, m, y + 1 * u, w * 0.95f, 11 * u, red); addBar(L_FRONT, m, y - 8 * u, w * 0.80f, 2.4f * u, 0, 0xFFFFFF); addBlob(L_FRONT, PF_ORB, m, y + 8 * u, 8 * u, 4 * u, 0xFF8FA3); break;
    case 5: addBlob(L_FRONT, PF_GUMDROP, m + 5 * u, y + 9 * u, 6.5f * u, 9 * u, 0xFF6F8E); addBlob(L_FRONT, PF_SMILE, m, y, w, 8 * u, c); break;
    case 6: addBlob(L_FRONT, PF_PILL, m, y + 1 * u, w * 1.1f, 8.5f * u, c); addBlob(L_FRONT, PF_PILL, m, y + 1 * u, w * 0.94f, 6 * u, 0xFFFFFF);
            for (int i = -1; i <= 1; i++) addBar(L_FRONT, m + i * 8 * u, y + 1 * u, 0.8f * u, 6 * u, 0, c);
            addBar(L_FRONT, m, y + 1 * u, w * 0.94f, 0.8f * u, 0, c); break;
    case 7: { const float o = cur_ == RE_YAWN ? 1.35f : 1; addBlob(L_FRONT, PF_ORB, m, y + 1 * u, 8 * u * o, 9.5f * u * o, red, 1); addBlob(L_FRONT, PF_ORB, m, y + 1 * u, 8 * u * o, 9.5f * u * o, c, 1, 0, 0.68f); break; }
    case 8: addBar(L_FRONT, m, y, w * 0.85f, 2 * u, 0, c); break;
    case 9: for (int i = -1; i <= 1; i++) addBlob(L_FRONT, i ? PF_FROWN : PF_SMILE, m + i * 13 * u, y + (i ? 0 : 3.5f) * u, 8.2f * u, 5 * u, c); break;
    case 10: addBar(L_FRONT, m - 3 * u, y + 2 * u, 11 * u, 2 * u, -0.10f, c); addBlob(L_FRONT, PF_SMILE, m + 11 * u, y - 1.5f * u, 7 * u, 5 * u, c); break;
    case 11: addBlob(L_FRONT, PF_FROWN, m, y + 1 * u, w * 0.9f, 7 * u, c); break;
    case 12: addBlob(L_FRONT, PF_KITE, m, y - 2 * u, 13 * u, 11 * u, trim(0xFFA32E)); addBar(L_FRONT, m, y - 1 * u, 12 * u, 1.2f * u, 0, mixc(trim(0xFFA32E), 0, 110)); break;
    case 13: for (int s = -1; s <= 1; s += 2) { addBlob(L_FRONT, PF_ORB, m + s * 9 * u, y - 1 * u, 11 * u, 6.5f * u, trim(cBody_), 1, s * 0.6f); addBar(L_FRONT, m + s * 23 * u, y - 4 * u, 8 * u, 2.4f * u, s * -0.6f, trim(cBody_)); } break;
    case 14: for (int s = -1; s <= 1; s += 2) addBlob(L_FRONT, PF_ORB, m + s * 5 * u, y - 2.5f * u, 6.5f * u, 4 * u, trim(0xFF4D79)); addBlob(L_FRONT, PF_ORB, m, y + 2 * u, 9 * u, 5 * u, trim(0xFF4D79)); addBar(L_FRONT, m, y - 0.3f * u, 9 * u, 0.9f * u, 0, mixc(trim(0xFF4D79), 0, 120)); break;
    case 15: addBar(L_FRONT, m, y, w, 1.6f * u, 0, c); for (int i = -2; i <= 2; i++) addBar(L_FRONT, m + i * 7 * u, y, 1.1f * u, 5 * u, 0, c); break;
    default: break;
  }
}

void Pet::prepare(int size) {
  if (!profReady) initProfiles();
  size_ = size > MAX_W ? MAX_W : size;
  buildFrame();
}

void Pet::buildFrame() {
  const float u = size_ / 240.0f;
  blobs_ = 0;
  phase_ = (int)(time_ * 220);
  cBody_ = rgb12to24(dna_.body); cAcc_ = rgb12to24(dna_.accent); cInk_ = rgb12to24(dna_.ink); cBack_ = rgb12to24(dna_.back);
  if (friendMs_ > 0) cAcc_ = rgb12to24(friend_.body);                 // the bit of his friend he's wearing
  const int tint = (int)(unit(p_[P_TINT]) * 256);
  if (tint > 0) { cBody_ = mixc(cBody_, tint_, tint); cAcc_ = mixc(cAcc_, tint_, tint * 3 / 4); }
  if (cur_ == RE_PARTY) { const int k = (int)(unit((curLen_ - curT_) * 2) * 256); cBody_ = mixc(cBody_, mixc(hue(phase_ * 4), 0xFFFFFF, 60), k); }

  // ── the two eyes: big, and close enough to nearly touch ──
  static const float ASPECT[NUM_SHAPES] = {1, 1, .90f, .92f, 1, .84f, 1, .88f, 1.05f, .94f, .92f, .88f, 1, 1.08f, .92f, .88f};
  const Look &lk = LOOK[dna_.lid & 15];
  const float at = clampf(p_[P_LOOK], 0, 1.1f);                       // how much of his resting look shows right now
  float rx = 25 + dna_.size * 1.75f, gap = 0.6f + dna_.gap * 1.5f;
  const float reach = 2 * rx + gap;
  if (reach > 104) { rx *= 104 / reach; gap *= 104 / reach; }         // always inside the round screen
  float room = 1, shift = 0;                                          // make room for a hat or a mouth
  if (dna_.head) { room -= 0.07f; shift += 9; }
  if (dna_.mouth) { room -= 0.06f; shift -= 11; }
  const float sc = p_[P_SCALE] * u * room, sq = clampf(p_[P_SQUASH], -0.4f, 0.4f);
  rx *= sc; gap *= sc;
  float ry = rx * ASPECT[dna_.shape & 15] * (0.77f + dna_.tall * 0.048f);
  if (ry > 82 * u * room) ry = 82 * u * room;
  // how much of the iris and how big a pupil each shape has room for
  static const float IRIS[NUM_SHAPES] = {1, .80f, .66f, .78f, .98f, 1, 1.1f, .78f, .82f, .74f, 1, .70f, 1, .95f, 1, .76f};
  static const float ROOM[NUM_SHAPES] = {1, 1, 1, 1, 1, .88f, .92f, 1, .88f, 1, .58f, .84f, .62f, .74f, .80f, .92f};
  const float hx = size_ * 0.5f + (p_[P_X] + p_[P_LOOKX] * 5) * u, hy = size_ * 0.5f + (p_[P_Y] + p_[P_LOOKY] * 4 + shift) * u;
  const float roll = p_[P_ROLL], tiltS = (dna_.tilt - 7.5f) / 7.5f * 0.26f;
  Eye e[2];
  for (int i = 0; i < 2; i++) {
    const int side = i ? 1 : -1;
    const float per = (1 + side * p_[P_LOOKX] * 0.04f) * (i && dna_.duo == 3 ? 0.74f : 1);    // the eye on that side comes closer
    EyeQ &q = eq_[i];
    q.body = cBody_; q.acc = cAcc_; q.ink = cInk_; q.finish = dna_.finish;
    e[i].pupil = dna_.pupil; e[i].ps = (0.60f + dna_.pupilSize * 0.055f) * ROOM[dna_.shape & 15]; q.iris = (int32_t)(IRIS[dna_.shape & 15] * 256);
    if (i) switch (dna_.duo) {                                        // the right eye goes its own way
      case 1: q.body = cAcc_; q.acc = cBody_; break;
      case 2: q.body = (cBody_ >> 8 | cBody_ << 16) & 0xFFFFFF; q.acc = (cAcc_ >> 8 | cAcc_ << 16) & 0xFFFFFF; q.ink = (cInk_ >> 8 | cInk_ << 16) & 0xFFFFFF; break;
      case 4: e[i].ps *= 0.42f; break;
      case 6: q.finish = q.finish == 10 ? 8 : 10; break;
      case 7: e[i].pupil = (dna_.pupil + 5) & 15; q.finish = (dna_.finish + 7) & 15; q.body = cAcc_; q.acc = cBody_; break;
      default: break;
    }
    e[i].side = side;
    e[i].rx = rx * (1 + sq) * per; e[i].ry = ry * (1 - sq) * per;
    e[i].cx = hx + side * (gap + rx * (1 + sq)); e[i].cy = hy + side * (gap + rx) * roll;
    const float keep = mixf(1, (i ? lk.openR : lk.openL) * (i && dna_.duo == 5 ? 0.55f : 1), at);
    const float open = clampf(p_[P_OPENL + i] * keep, 0, 1.15f), er = e[i].ry * (open > 1 ? 1 + (open - 1) * 0.5f : 1);
    const float o = unit(open), rest = e[i].cy + e[i].ry * 0.22f, th = 2.8f * u;
    const float smile = clampf(p_[P_SMILE], 0, 1.15f), lid = clampf(p_[P_LID] + lk.lid * at, -1, 1);
    const float topY = mixf(rest - th, e[i].cy - er - 1, o), botY = mixf(rest + th, e[i].cy + er + 1, unit(o * 1.9f));   // the lower lid only joins in when he really closes them
    q.cx = q8(e[i].cx); q.cy = q8(e[i].cy); q.rx = q8(e[i].rx); q.ry = q8(er); q.side = side;
    q.shear = q8(-side * tiltS + roll * 0.9f);
    q.top = q8(topY + fabsf(lid) * 0.55f * e[i].ry * o); q.slope = q8(-side * lid * 0.62f);
    const float lift = 0.55f * smile * e[i].ry * o;
    q.botC = q8(botY - 0.72f * smile * er * o - lift);
    q.botQ = lift > 0.5f ? lift / (e[i].rx * e[i].rx) : 0;
    const float low = unit((i ? lk.lowR : lk.lowL) * at) * (1 - unit(smile * 2));
    q.low = low > 0.02f ? q8(e[i].cy + er * (1 - low * 1.25f * (0.5f + 0.5f * o))) : 1 << 28; q.lowS = q8((lk.lean + side * lk.slant) * at);
    q.y0 = (int16_t)floorf(e[i].cy - er); q.y1 = (int16_t)ceilf(e[i].cy + er);
    const float ex = e[i].rx + fabsf(q.shear / 256.0f) * er + 2;
    q.x0 = (int16_t)clampf(e[i].cx - ex, 0, size_ - 1); q.x1 = (int16_t)clampf(e[i].cx + ex, 0, size_ - 1);
  }

  // ── pupils ──
  static const uint8_t PPROF[NUM_PUPILS] = {PF_ORB, PF_ORB, PF_KITE, PF_PILL, PF_SPARK, PF_STAR5, PF_HEART, PF_KITE, PF_ORB, PF_PLUS, PF_MOON, PF_ORB, PF_PIXEL, PF_TOON, PF_DOME, PF_ORB};
  static const float PW[NUM_PUPILS] = {.42f, .54f, .15f, .56f, .62f, .52f, .48f, .38f, .46f, .42f, .46f, 0, .40f, .46f, .56f, .17f};
  static const float PH[NUM_PUPILS] = {.44f, .58f, .72f, .20f, .66f, .52f, .46f, .56f, .48f, .42f, .48f, 0, .40f, .56f, .60f, .18f};
  for (int i = 0; i < 2; i++) {
    const Eye &k = e[i]; const EyeQ &q = eq_[i];
    int pk = k.pupil & 15;
    uint32_t ink = q.finish == 10 ? q.acc : q.finish == 11 ? mixc(q.acc, 0xFFFFFF, 170) : q.ink;
    if (cur_ == RE_LOVE)  { pk = 6; ink = 0xE8174F; }
    if (cur_ == RE_PARTY) pk = 5;
    if (cur_ == RE_DIZZY) pk = 8;
    if (cur_ == RE_STARTLED) pk = 0;
    const float r = k.rx < k.ry ? k.rx : k.ry, ps = clampf(p_[P_PUPIL] * mixf(1, i ? lk.puR : lk.puL, at), 0.2f, 1.8f) * k.ps;
    const float pw = r * PW[pk] * ps, ph = r * PH[pk] * ps * (k.ry > k.rx ? 1 + (k.ry / k.rx - 1) * 0.6f : 1);
    const float gx = clampf(p_[P_LOOKX] + (lk.gx + (i ? lk.rx : lk.lx)) * at, -1.15f, 1.15f), gy = clampf(p_[P_LOOKY] + (lk.gy + (i ? lk.ry : lk.ly)) * at, -1.15f, 1.15f);
    const float px = k.cx + gx * (k.rx - pw * 0.72f) * 0.55f * (dna_.shape == 12 ? 0.35f : 1) + (dna_.shape == 12 ? k.side * k.rx * 0.56f : 0);   // in a crescent he looks out of the thick part
    const float py = k.cy + gy * (k.ry - ph * 0.72f) * 0.5f - unit(p_[P_SMILE]) * k.ry * 0.25f;
    const float vis = 1 - unit((p_[P_SMILE] - 0.62f) * 5);           // happy arcs have no pupils
    if (vis > 0.05f) {
      if (PW[pk] > 0) {
        addBlob(L_PUPIL, PPROF[pk], px, py, pw, ph, ink, vis, 0, pk == 8 ? 0.55f : 0);
        if (cur_ == RE_DIZZY) addBlob(L_PUPIL, PF_ORB, px, py, pw * 0.3f, ph * 0.3f, ink);
      }
      // the light in his eyes sits on the edge of the pupil, up and to the left
      const float g = r * 0.135f, fx = pw < r * 0.26f ? r * 0.26f : pw, fy = ph < r * 0.28f ? r * 0.28f : ph;
      const float ax = px - fx * 0.62f, ay = py - (fy > r * 0.62f ? r * 0.62f : fy) * 0.66f, bx = px + fx * 0.50f, by = py + (fy > r * 0.62f ? r * 0.62f : fy) * 0.62f;
      if (cur_ != RE_DIZZY) switch (dna_.shine) {
        case 0: addBlob(L_GLINT, PF_ORB, ax, ay, g, g, 0xFFFFFF, vis); break;
        case 2: addBlob(L_GLINT, PF_ORB, ax, ay, g * 1.25f, g * 1.25f, 0xFFFFFF, vis); addBlob(L_GLINT, PF_ORB, bx, by, g * 0.55f, g * 0.55f, 0xFFFFFF, vis * 0.9f); break;
        case 3: for (int n = 0; n < 4; n++) addBar(L_GLINT, ax + (n & 1 ? 0.80f : -0.80f) * g, ay + (n & 2 ? 0.85f : -0.85f) * g, g * 0.62f, g * 0.66f, 0.06f, 0xFFFFFF, vis); break;
        case 4: addBlob(L_GLINT, PF_FROWN, k.cx - k.rx * 0.10f, k.cy - k.ry * 0.58f, k.rx * 0.52f, k.ry * 0.17f, 0xFFFFFF, vis * 0.92f, 0); break;
        case 5: addBlob(L_GLINT, PF_SPARK, ax, ay, g * 2.1f, g * 2.1f, 0xFFFFFF, vis); break;
        case 6: addBlob(L_GLINT, PF_ORB, ax, ay, g * 1.1f, g * 1.1f, 0xFFFFFF, vis); addBlob(L_GLINT, PF_ORB, ax + g * 2.5f, ay - g * 0.5f, g * 0.7f, g * 0.7f, 0xFFFFFF, vis); addBlob(L_GLINT, PF_ORB, bx, by, g * 0.8f, g * 0.8f, 0xFFFFFF, vis * 0.55f); break;
        case 7: addBlob(L_GLINT, PF_HEART, ax, ay, g * 1.7f, g * 1.6f, 0xFFFFFF, vis); break;
        default: break;
      }
    }
    if (q.finish == 5)                                                // galaxy: specks that twinkle
      for (int n = 0; n < 9; n++) {
        const float a = n * 2.4f + i, d = 0.30f + 0.065f * n, tw = 0.5f + 0.5f * sinf(time_ * (2.2f + n * 0.4f) + n * 2 + i), s = r * (n % 3 ? 0.055f : 0.20f) * (0.5f + tw * 0.6f);
        addBlob(L_GLINT, n % 3 ? PF_ORB : PF_SPARK, k.cx + cosf(a) * k.rx * d, k.cy + sinf(a) * k.ry * d, s, s, mixc(q.acc, 0xFFFFFF, 110), 0.35f + 0.65f * tw);
      }
  }
  const float mid = (e[0].cx + e[1].cx) * 0.5f, topY = (e[0].cy + e[1].cy) * 0.5f - ry;
  addHead(mid, topY, u);
  addWear(e[0], e[1], u);
  addMouth(mid + p_[P_LOOKX] * 3 * u, (e[0].cy + e[1].cy) * 0.5f + ry + 13 * u, u);

  // ── things floating around him ──
  const float c = size_ * 0.5f;
  for (auto &q : part_) if (q.life > 0) {
    const float a = unit(q.life / q.max * 3) * unit((q.max - q.life) * 6), x = c + q.x * u, y = c + q.y * u, s = q.size * u;
    switch (q.kind) {
      case 0: addBlob(L_FRONT, PF_STAR5, x, y, s, s, q.color, a); break;
      case 1: addBlob(L_FRONT, PF_HEART, x, y, s, s, q.color, a); break;
      case 2: addBlob(L_FRONT, PF_SPARK, x, y, s, s, q.color, a);
              addBar(L_FRONT, x, y, s * .5f, s * .14f, 1, q.color, a); addBar(L_FRONT, x, y, s * .5f, s * .14f, -1, q.color, a); break;
      case 3: addBlob(L_FRONT, PF_DROP, x, y, s * 0.75f, s, q.color, a); break;
      case 4: {
        const float z = s * (0.6f + (q.max - q.life) * 0.18f);
        addBar(L_FRONT, x, y - z, z * 0.8f, z * 0.17f, 0, q.color, a); addBar(L_FRONT, x, y + z, z * 0.8f, z * 0.17f, 0, q.color, a);
        addBar(L_FRONT, x, y, z * 0.66f, z * 0.24f, -1.35f, q.color, a); break; }
      default: addBlob(L_FRONT, PF_SPARK, x, y, s, s, q.color, a); break;
    }
  }
  if (cur_ == RE_BATTERY) {                                           // twelve dots around the edge
    const float lvl = battery_ < 0 ? 1 : battery_, k = unit(curT_ * 2) * unit((curLen_ - curT_) * 3);
    for (int i = 0; i < 12; i++) {
      const float a = i * 0.5236f - 1.5708f;
      const bool lit = i < lvl * 12 - 0.01f && i < curT_ * 9;
      addBlob(L_FRONT, PF_ORB, c + cosf(a) * 104 * u, c + sinf(a) * 104 * u, 6.5f * u, 6.5f * u,
              !lit ? 0x2A2D38 : lvl < 0.2f ? 0xFF4B3E : lvl < 0.5f ? 0xFFC93D : 0x44E58C, k);
    }
  }
}

// Paints one row of every blob that belongs to a layer.
void Pet::rowLayer(int which, int y) {
  const int W = size_;
  const int32_t Y0 = (y << 8) + 32;
  for (int i = 0; i < blobs_; i++) {
    const Blob &b = blob_[i];
    if (b.layer != which || y < b.y0 || y > b.y1) continue;
    const int32_t reach = b.bar ? b.rx : b.rx + mul8(b.shear < 0 ? -b.shear : b.shear, b.ry);
    int x0 = (b.cx - reach) >> 8, x1 = ((b.cx + reach) >> 8) + 1;
    if (x0 < 0) x0 = 0;
    if (x1 >= W) x1 = W - 1;
    if (x1 < x0) continue;
    memset(covB_ + x0, 0, (x1 - x0 + 1) * sizeof(uint16_t));
    for (int s = 0; s < 4; s++) {                                     // four sample lines per row
      const int32_t dy = Y0 + s * 64 - b.cy;
      if (b.bar) {
        int32_t a = -b.rx, c = b.rx;
        if (b.slope == 0) { if (dy < -b.ry || dy > b.ry) continue; }
        else {
          int32_t p = (int32_t)(((int64_t)(dy - b.ry) * 256) / b.slope), q = (int32_t)(((int64_t)(dy + b.ry) * 256) / b.slope);
          if (p > q) { const int32_t t = p; p = q; q = t; }
          if (p > a) a = p;
          if (q < c) c = q;
        }
        span(covB_, W, b.cx + a, b.cx + c);
        continue;
      }
      if (dy <= -b.ry || dy >= b.ry) continue;
      int32_t l, r, g;
      lookup(b.prof, dy, b.ry, l, r, g);
      const int32_t cx = b.cx + mul8(b.shear, dy);
      l = mul8(l, b.rx); r = mul8(r, b.rx); g = mul8(g, b.rx);
      if (b.inner) {
        const int32_t iry = (int32_t)((int64_t)b.ry * b.inner / 255), irx = (int32_t)((int64_t)b.rx * b.inner / 255);
        if (dy > -iry && dy < iry) {
          int32_t il, ir, ig;
          lookup(b.prof, dy, iry, il, ir, ig);
          span(covB_, W, cx - l, cx - mul8(il, irx)); span(covB_, W, cx + mul8(ir, irx), cx + r);
          continue;
        }
      }
      if (g > 0) { span(covB_, W, cx - l, cx - g); span(covB_, W, cx + g, cx + r); }
      else span(covB_, W, cx - l, cx + r);
    }
    const bool clip = which == L_PUPIL || which == L_GLINT;
    for (int x = x0; x <= x1; x++) {
      int c = covB_[x];
      if (!c) continue;
      if (clip) c = c * covA_[x] >> 8;
      c = c * (b.alpha + 1) >> 8;
      if (c > 256) c = 256;
      if (c > 0) row_[x] = c == 256 ? b.color : mixc(row_[x], b.color, c);
    }
  }
}

// The angle of a point around the centre, 0..1023, without trigonometry. Close enough for a pattern.
static inline int turn(int32_t x, int32_t y) {
  const int32_t ax = x < 0 ? -x : x, ay = y < 0 ? -y : y;
  const int t = ax + ay ? (int)((ay << 8) / (ax + ay)) : 0;
  return x >= 0 ? (y >= 0 ? t : 1023 - t) : (y >= 0 ? 511 - t : 512 + t);
}

void Pet::rowEye(const EyeQ &q, int y) {
  const int W = size_, fin = q.finish;
  const int32_t Y0 = (y << 8) + 32;
  const bool rim = fin == 2 || fin == 10;
  if (rim) memset(covB_ + q.x0, 0, (q.x1 - q.x0 + 1) * sizeof(uint16_t));
  memset(covE_ + q.x0, 0, (q.x1 - q.x0 + 1) * sizeof(uint16_t));
  for (int pass = 0; pass < (rim ? 2 : 1); pass++) {
    const int32_t in = pass ? q.rx / 6 : 0, rx = q.rx - in, ry = q.ry - in;
    uint16_t *cov = pass ? covB_ : covE_;
    for (int s = 0; s < 4; s++) {
      const int32_t yy = Y0 + s * 64, dy = yy - q.cy;
      if (dy <= -ry || dy >= ry) continue;
      int32_t l, r, g;
      lookup(dna_.shape, dy, ry, l, r, g);
      if (q.side < 0) { const int32_t t = l; l = r; r = t; }          // the left eye is a mirror image
      int32_t a = -mul8(l, rx), b = mul8(r, rx);
      g = mul8(g, rx);
      const int32_t sh = mul8(q.shear, dy);
      // upper lid: a straight, sloped edge
      const int32_t under = yy - q.top;
      if (q.slope == 0) { if (under < 0) continue; }
      else {
        const int32_t lim = (int32_t)(((int64_t)under * 256) / q.slope) - sh;
        if (q.slope > 0) { if (lim < b) b = lim; } else if (lim > a) a = lim;
      }
      // lower lid at rest: the same thing from below
      const int32_t above = q.low - yy;
      if (q.lowS == 0) { if (above < 0) continue; }
      else if (q.low < 1 << 27) {
        const int32_t lim = (int32_t)(((int64_t)-above * 256) / q.lowS) - sh;
        if (q.lowS > 0) { if (lim > a) a = lim; } else if (lim < b) b = lim;
      }
      if (b <= a) continue;
      // when he smiles the lower lid bulges up and leaves an arc
      const int32_t over = yy - q.botC;
      int32_t d = 0;
      if (over > 0) {
        if (q.botQ <= 0) continue;
        d = (int32_t)(sqrtf(over / 256.0f / q.botQ) * 256);
      }
      const int32_t cx = q.cx + sh;
      if (d > 0 || g > 0) {
        const int32_t left = -(d + sh > g ? d + sh : g), right = d - sh > g ? d - sh : g;
        span(cov, W, cx + a, cx + (left < b ? left : b));
        span(cov, W, cx + (right > a ? right : a), cx + b);
      } else span(cov, W, cx + a, cx + b);
    }
  }
  // ── paint it ──
  const uint32_t body = q.body, acc = q.acc, deep = mixc(body, 0, 84), mid = mixc(body, acc, 120), dark = mixc(body, 0, 212);
  int v = (int)((int64_t)((y << 8) - q.cy + q.ry) * 256 / (2 * q.ry));
  v = v < 0 ? 0 : v > 256 ? 256 : v;
  const int du = (size_ << 8) / 240;                                  // one design unit, 1/256 px
  const int32_t ny = (int32_t)((int64_t)((y << 8) + 128 - q.cy) * 256 / q.ry), ix = (int32_t)((256u << 16) / (uint32_t)q.rx);   // -256..256 across the eye
  const int px = q.rx >> 8;                                           // the radius in pixels, to keep inner edges one pixel wide
  const int32_t shx = mul8(q.shear, (y << 8) + 128 - q.cy);
  auto edge = [px](int32_t d, int32_t r2) { const int t = 128 + (int)((r2 - d) * px >> 8); return t < 0 ? 0 : t > 256 ? 256 : t; };   // 256 inside a circle, 0 outside
  uint32_t base = body;
  switch (fin) {
    case 1: base = mixc(acc, body, v * 5 / 4 > 256 ? 256 : v * 5 / 4); break;
    case 2: base = acc; break;
    case 3: base = v > 138 ? acc : body; break;
    case 4: { const int st = ((y << 8) + phase_ * 5) / (10 * du); base = st & 1 ? body : mixc(body, acc, 200); break; }
    case 5: base = mixc(mixc(body, 0, 110), body, v); break;
    case 10: base = body; break;
  }
  const int cell = (7 * du) >> 8 ? (7 * du) >> 8 : 1;
  for (int x = q.x0; x <= q.x1; x++) {
    int c = covE_[x];
    if (!c) continue;
    if (c > 256) c = 256;
    covA_[x] = covA_[x] + c > 256 ? 256 : covA_[x] + c;
    uint32_t col = base;
    if (rim) { int k = covB_[x]; if (k > 256) k = 256; if (k) col = mixc(col, fin == 2 ? body : dark, k); }
    else if (fin >= 6) {
      const int32_t nx = (int32_t)(((x << 8) + 128 - q.cx - shx) * ix >> 16);
      const int32_t d = (nx * nx + ny * ny) * q.iris >> 8;             // 65536 at the edge
      switch (fin) {
        case 6: col = mixc(hue((nx + ny * 2) * 2 + phase_ * 2 + q.side * 160), 0xFFFFFF, 56); break;                  // holo
        case 7: { const int gx = x / cell, gy = y / cell; const int32_t mx = ((gx * cell + cell / 2) * 256 - q.cx) / (q.rx >> 8 ? q.rx >> 8 : 1);
                  col = x % cell == 0 || y % cell == 0 ? mixc(body, 0, 170) : (gx * 7 + gy * 5 + (mx > 0)) % 4 == 0 ? mid : (gx * 3 + gy * 11) % 5 == 0 ? acc : body; break; }   // pixels
        case 8: { const int32_t m = (nx * nx + (ny - 10) * (ny - 10)) * q.iris >> 8, n = (nx + 14) * (nx + 14) + (ny - 34) * (ny - 34);                       // iris
                  col = mixc(deep, body, edge(d, 54000)); col = mixc(col, mid, edge(m, 37000)); col = mixc(col, acc, edge(n, 15500)); break; }
        case 9: col = mixc(acc, deep, edge(d, 50500)); col = mixc(col, acc, edge(d, 33500)); col = mixc(col, body, edge(d, 23500)); break;    // target
        case 11: { const int k = (int)(d >> 8) + (int)(sinTab(phase_) >> 4);                                                                  // glow
                   col = k < 70 ? mixc(0xFFFFFF, acc, k < 0 ? 0 : k * 256 / 70) : k < 170 ? mixc(acc, body, (k - 70) * 256 / 100) : mixc(body, deep, k > 256 ? 256 : (k - 170) * 3); break; }
        case 12: { const int a = turn(nx, ny), z = (a * 11 >> 5) & 31, tri = z < 16 ? z : 31 - z;                                               // rays
                   col = mixc(body, acc, tri * 15); col = mixc(mixc(deep, 0, 40), col, edge(d, 52000)); col = mixc(col, acc, edge(d, 16500)); break; }
        case 13: { const int z = (turn(nx, ny) + (int)(d >> 6) - phase_) & 255; col = z < 128 ? body : acc; break; }                           // swirl
        case 14: { const int32_t tx = nx * 5 / 128 + 40, ty = ny * 5 / 128 + 40; col = (tx + ty) & 1 ? body : acc; break; }                    // checker
        case 15: { const int32_t s1 = ny + 92 - (nx * nx >> 9), up = nx * nx + (ny + 50) * (ny + 50);                                          // comic
                   col = mixc(acc, body, edge(up, 62000)); const int sh = 128 + (int)(s1 * px >> 7); col = mixc(mixc(body, 0, 116), col, sh < 0 ? 0 : sh > 256 ? 256 : sh); break; }
      }
    }
    row_[x] = c == 256 ? col : mixc(row_[x], col, c);
  }
}

void Pet::rowRGB(int y) {
  for (int x = 0; x < size_; x++) row_[x] = cBack_;
  memset(covA_, 0, size_ * sizeof(uint16_t));
  rowLayer(L_BACK, y);
  for (const EyeQ &q : eq_) if (y >= q.y0 && y <= q.y1) rowEye(q, y);
  rowLayer(L_PUPIL, y); rowLayer(L_GLINT, y); rowLayer(L_FRONT, y);
}

void Pet::rows(int &top, int &end) const {
  int a = size_, b = 0;
  for (const EyeQ &q : eq_) { if (q.y0 < a) a = q.y0; if (q.y1 + 1 > b) b = q.y1 + 1; }
  for (int i = 0; i < blobs_; i++) { if (blob_[i].y0 < a) a = blob_[i].y0; if (blob_[i].y1 + 1 > b) b = blob_[i].y1 + 1; }
  top = a < 0 ? 0 : a; end = b > size_ ? size_ : b;
  if (top > end) top = end;
}

void Pet::render565(uint16_t *px, int y0, int rows, bool swapBytes) {
  static const uint8_t BAYER[4][4] = {{0, 8, 2, 10}, {12, 4, 14, 6}, {3, 11, 1, 9}, {15, 7, 13, 5}};
  for (int y = y0; y < y0 + rows; y++) {
    rowRGB(y);
    const uint8_t *by = BAYER[y & 3];
    for (int x = 0; x < size_; x++) {
      const uint32_t c = row_[x];
      if (!c) { *px++ = 0; continue; }
      const int d = by[x & 3];
      int r = (c >> 16 & 255) + (d >> 1), g = (c >> 8 & 255) + (d >> 2), b = (c & 255) + (d >> 1);
      r = r > 255 ? 31 : r >> 3; g = g > 255 ? 63 : g >> 2; b = b > 255 ? 31 : b >> 3;
      const uint16_t v = r << 11 | g << 5 | b;
      *px++ = swapBytes ? (uint16_t)(v << 8 | v >> 8) : v;
    }
  }
}

void Pet::renderRGBA(uint32_t *px, int y0, int rows) {
  for (int y = y0; y < y0 + rows; y++) {
    rowRGB(y);
    for (int x = 0; x < size_; x++) {
      const uint32_t c = row_[x];
      *px++ = 0xFF000000u | (c & 0xFF) << 16 | (c & 0xFF00) | c >> 16;
    }
  }
}
}  // namespace sg
