// Based in part on MIT-licensed work. See THIRD_PARTY.md.
// Drawing: one scanline at a time, integer maths only per pixel, so a frame takes
// a few milliseconds on the board.
//
// Every shape is a table of 65 rows. Each row says how far the shape reaches to
// the left, to the right, and how wide the hole in the middle is. To add a shape
// you only describe its outline: see profileAt().
#include "stargotchi/pet.h"
#include "digits.h"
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

// The same rainbow, softer: three sines a third of a turn apart.
static uint32_t wave(float p) { return (uint32_t)(128 + 127 * sinf(p)) << 16 | (uint32_t)(128 + 127 * sinf(p + 2.094f)) << 8 | (uint32_t)(128 + 127 * sinf(p + 4.189f)); }
static inline int luma(uint32_t c) { return 2 * (c >> 16 & 255) + 5 * (c >> 8 & 255) + (c & 255); }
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

// Coverage is kept as differences: a row costs the same however wide the shape is.
// Adds one quarter-row from x0 to x1 (1/256 px). A pixel covered by all four is worth 256.
static inline void span(int16_t *d, int w, int32_t x0, int32_t x1) {
  if (x0 < 0) x0 = 0;
  if (x1 > (w << 8)) x1 = w << 8;
  if (x1 <= x0) return;
  const int a = x0 >> 8, b = x1 >> 8, f = (x0 & 255) >> 2, g = (x1 & 255) >> 2;
  d[a] += 64 - f; d[a + 1] += f; d[b] -= 64 - g; d[b + 1] -= g;
}
static inline void span(int16_t *d, int w, float x0, float x1) {
  if (x1 <= 0 || x0 >= w || x1 <= x0) return;
  span(d, w, (int32_t)(clampf(x0, 0, (float)w) * 256), (int32_t)(clampf(x1, 0, (float)w) * 256));
}

static inline int32_t q8(float v) { return (int32_t)lrintf(v * 256); }
static inline int32_t mul8(int32_t a, int32_t b) { return (int32_t)((int64_t)a * b >> 8); }

void Pet::addBlob(uint8_t layer, uint8_t prof, float cx, float cy, float rx, float ry, uint32_t color, float alpha, float shear, float inner) {
  if (blobs_ >= (int)(sizeof blob_ / sizeof blob_[0]) || alpha <= 0.01f || rx < 0.3f || ry < 0.3f) return;
  Blob &b = blob_[blobs_++];
  b.cx = q8(cx); b.cy = q8(cy); b.rx = q8(rx); b.ry = q8(ry); b.shear = q8(shear); b.slope = 0;
  b.y0 = (int16_t)floorf(cy - ry); b.y1 = (int16_t)ceilf(cy + ry);
  b.prof = prof; b.inner = b.innerY = (uint8_t)clampf(inner * 255, 0, 250); b.alpha = (uint8_t)clampf(alpha * 255, 0, 255);
  b.layer = layer; b.color = color; b.kind = 0;
}

void Pet::addBar(uint8_t layer, float cx, float cy, float rx, float ry, float slope, uint32_t color, float alpha) {
  if (blobs_ >= (int)(sizeof blob_ / sizeof blob_[0]) || alpha <= 0.01f || rx < 0.3f) return;
  Blob &b = blob_[blobs_++];
  const float reach = ry + fabsf(slope) * rx;
  b.cx = q8(cx); b.cy = q8(cy); b.rx = q8(rx); b.ry = q8(ry); b.shear = 0; b.slope = q8(slope);
  b.y0 = (int16_t)floorf(cy - reach); b.y1 = (int16_t)ceilf(cy + reach);
  b.prof = 0; b.inner = b.innerY = 0; b.alpha = (uint8_t)clampf(alpha * 255, 0, 255); b.layer = layer; b.color = color; b.kind = 1;
}

/** Any outline, scaled, turned and moved. */
void Pet::addPoly(uint8_t layer, const float (*p)[2], int n, float ox, float oy, float sx, float sy, float turn, uint32_t color, float alpha) {
  if (blobs_ >= (int)(sizeof blob_ / sizeof blob_[0]) || pts_ + n > (int)(sizeof pt_ / sizeof pt_[0]) || alpha <= 0.01f) return;
  Blob &b = blob_[blobs_++];
  const float c = cosf(turn), s = sinf(turn);
  float x0 = 1e9f, x1 = -1e9f, y0 = 1e9f, y1 = -1e9f;
  b.pt = pts_; b.n = n;
  for (int i = 0; i < n; i++) {
    const float x = p[i][0] * sx, y = p[i][1] * sy, X = ox + x * c - y * s, Y = oy + x * s + y * c;
    pt_[pts_][0] = X; pt_[pts_][1] = Y; pts_++;
    if (X < x0) x0 = X;
    if (X > x1) x1 = X;
    if (Y < y0) y0 = Y;
    if (Y > y1) y1 = Y;
  }
  b.cx = q8((x0 + x1) / 2); b.rx = q8((x1 - x0) / 2); b.cy = b.ry = b.shear = b.slope = 0;
  b.y0 = (int16_t)clampf(floorf(y0), -999, 9999); b.y1 = (int16_t)clampf(ceilf(y1), -999, 9999);
  b.prof = b.inner = b.innerY = 0; b.alpha = (uint8_t)clampf(alpha * 255, 0, 255); b.layer = layer; b.color = color; b.kind = 2;
}

/** A thick line with round ends. */
void Pet::addLine(uint8_t layer, float x0, float y0, float x1, float y1, float w, uint32_t color) {
  const float dx = x1 - x0, dy = y1 - y0, len = sqrtf(dx * dx + dy * dy);
  if (len < 0.01f) return;
  const float nx = -dy / len * w * 0.5f, ny = dx / len * w * 0.5f, q[4][2] = {{x0 + nx, y0 + ny}, {x1 + nx, y1 + ny}, {x1 - nx, y1 - ny}, {x0 - nx, y0 - ny}};
  addPoly(layer, q, 4, 0, 0, 1, 1, 0, color);
  addBlob(layer, PF_ORB, x0, y0, w * 0.5f, w * 0.5f, color); addBlob(layer, PF_ORB, x1, y1, w * 0.5f, w * 0.5f, color);
}

/** The outline of an ellipse, t thick, inwards. */
void Pet::addRing(uint8_t layer, float cx, float cy, float rx, float ry, float t, uint32_t color) {
  addBlob(layer, PF_ORB, cx, cy, rx, ry, color);
  if (blobs_) { Blob &b = blob_[blobs_ - 1]; b.inner = (uint8_t)clampf((rx - t) / rx * 255, 0, 254); b.innerY = (uint8_t)clampf((ry - t) / ry * 255, 0, 254); }
}

enum { L_BACK, L_PUPIL, L_GLINT, L_FRONT };

/** Screen y of the top of the visible eye at x, lids and blink included. */
float Pet::edgeTop(const Eye &e, float x) const {
  const float q = clampf((x - e.cx) / e.rx, -1, 1), y = fmaxf(e.cy - e.ry * sqrtf(1 - q * q), e.lid + e.lidM * (x - e.cx));
  return e.pivot + (y - e.pivot) * e.open;
}

// Things around his eyes. u is 1/240 of the screen.
void Pet::addWear(const Eye &l, const Eye &r, float u) {
  u *= l.k;                                                           // everything he wears shrinks with him
  const float mid = (l.cx + r.cx) * 0.5f, W = r.cx + r.rx - mid, bridge = clampf((r.cx - r.rx) - (l.cx + l.rx), 2 * u, 90 * u) * 0.5f;
  const Eye *es[2] = {&l, &r};
    switch (dna_.wear) {
    case 1:                                                           // lashes: three on the outer half of the top lid
      for (auto e : es) for (int i = 0; i < 3; i++) {
        const float x = e->cx + e->side * (0.36f + 0.25f * i) * e->rx, y = edgeTop(*e, x) + 1 * u;
        addLine(L_FRONT, x, y, x + e->side * (5 + 4 * i) * u, y - (14 - 3 * i) * u, 5 * u, trim(e->acc));
      }
      break;
    case 2:                                                           // eyeliner with a wing
      for (int k = 0; k < 2; k++) {
        const Eye &e = *es[k];
        addBlob(L_BACK, PF_ORB, e.cx, e.cy - 3 * u, e.rx + 3.5f * u, e.ry + 3 * u, trim(cAcc_));
        addBar(L_BACK, e.cx + e.side * (e.rx + 5 * u), e.cy - e.ry * 0.42f, 9 * u, 4 * u, e.side * -0.75f, trim(cAcc_));
      }
      break;
    case 3:                                                           // round glasses with a stub of the arm
      for (auto e : es) {
        addRing(L_FRONT, e->cx, e->cy, 48 * u, 57 * u, 3 * u, 0);
        addRing(L_FRONT, e->cx, e->cy, 52 * u, 61 * u, 5 * u, trim(0xFFFFFF));
        addLine(L_FRONT, e->cx + e->side * 51 * u, e->cy - 8 * u, e->cx + e->side * 64 * u, e->cy - 12 * u, 5 * u, trim(0xFFFFFF));
      }
      break;
    case 4: {                                                         // square glasses
      const uint32_t c = trim(0xF4F5FA);
      for (auto e : es) {
        addBlob(L_FRONT, PF_BLOCK, e->cx, e->cy, e->rx + 4 * u, e->ry * 0.92f, c, 1, 0, 0.90f);
        addBar(L_FRONT, e->cx + e->side * (e->rx + 10 * u), e->cy - 7 * u, 7 * u, 2.2f * u, e->side * -0.25f, c);
      }
      addBar(L_FRONT, mid, l.cy - 5 * u, bridge, 2.4f * u, 0, c);
      break; }
    case 6:                                                           // monocle, with its chain
      addRing(L_FRONT, r.cx, r.cy, 48 * u, 57 * u, 3 * u, 0);
      addRing(L_FRONT, r.cx, r.cy, 52 * u, 61 * u, 5 * u, trim(0xFFC83D));
      for (int i = 0; i < 5; i++) addBlob(L_FRONT, PF_ORB, r.cx + (38 - 6 * i) * u, r.cy + (54 + 8 * i) * u, 2.4f * u, 2.4f * u, trim(0xFFC83D));
      break;
    case 7:                                                           // eyepatch
      addBar(L_FRONT, mid, r.cy - r.ry * 0.80f, W + 40 * u, 2.8f * u, -0.14f, mixc(trim(0x4A4E60), 0, 60));
      addBlob(L_FRONT, PF_SHIELD, r.cx, r.cy, r.rx + 4 * u, r.ry + 1 * u, trim(0x34384A));
      addBlob(L_FRONT, PF_SHIELD, r.cx, r.cy, r.rx - 3 * u, r.ry - 5 * u, mixc(trim(0x34384A), 0xFFFFFF, 50), 1, 0, 0.94f);
      break;
    case 8:                                                           // scar, over the left eye
      addLine(L_FRONT, l.cx - 16 * u, l.cy - 64 * u, l.cx + 6 * u, l.cy + 62 * u, 9 * u, 0);
      addLine(L_FRONT, l.cx - 16 * u, l.cy - 64 * u, l.cx + 6 * u, l.cy + 62 * u, 5 * u, trim(0xFF9D9D));
      for (int i = 0; i < 3; i++) { const float x = l.cx + (-12 + 7 * i) * u, y = l.cy + (-40 + 40 * i) * u; addLine(L_FRONT, x - 8 * u, y + 2 * u, x + 8 * u, y - 2 * u, 5 * u, trim(0xFF9D9D)); }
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
    const uint32_t c = trim(e->acc);
    float sl = in * mood, th = 3 * u, w = e->rx * 0.62f, dy = 0;
    switch (dna_.brow) {
      case 1: {                                                       // soft: they ride on the top lid
        const float s = -e->side, xi = e->cx + s * 0.60f * e->rx, xm = e->cx - s * 0.05f * e->rx, xo = e->cx - s * 0.70f * e->rx;
        const float yi = edgeTop(*e, xi) - 12 * u, ym = edgeTop(*e, xm) - 12 * u, yo = edgeTop(*e, xo) - 12 * u;
        addLine(L_FRONT, xi, yi, xm, ym, 7 * u, trim(e->acc)); addLine(L_FRONT, xm, ym, xo, yo, 7 * u, trim(e->acc)); continue; }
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
      case 1: addBlob(L_FRONT, PF_ORB, e->cx + s * 24 * u, e->cy + 67 * u, 13 * u, 7 * u, trim(0xFF6F9C)); break;
      case 2: { static const float F[3][2] = {{34, 58}, {22, 68}, {9, 63}}; for (auto &f : F) addBlob(L_FRONT, PF_ORB, e->cx + s * f[0] * u, e->cy + f[1] * u, 3.4f * u, 3.4f * u, trim(0xD9935F)); break; }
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
    case 1: addRing(L_FRONT, m + lag * 0.4f, top - 31 * u + 2 * sinf(time_ * 2) * u, 40 * u, 11 * u, 5 * u, trim(0xFFD84A)); break;
    case 2: { static const float H[3][2] = {{-2, -5}, {28, 6}, {20, -32}}; for (int s = -1; s <= 1; s += 2) addPoly(L_BACK, H, 3, m + s * 52 * u, top, s * u, u, 0, trim(0xFF3030)); break; }
    case 3: for (int s = -1; s <= 1; s += 2) {                        // cat
              addBlob(L_BACK, PF_TRI, m + s * 52 * u, top - 4 * u, 27 * u, 27 * u, trim(cBody_), 1, s * -0.28f);
              addBlob(L_BACK, PF_TRI, m + s * 52 * u, top + 2 * u, 15 * u, 18 * u, 0xFF9DB5, 1, s * -0.28f); } break;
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
  const uint32_t c = trim(luma(cBody_) >= luma(cAcc_) ? cBody_ : cAcc_), red = 0xD9304C;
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
  if (!lentEyes()) return buildFrame();
  const Dna own = dna_; dna_ = friend_; buildFrame(); dna_ = own;      // only what he looks like; who he is never changes
}

// The rare effects that sit on the eyes. p runs at the pace of a slow breath.
void Pet::addFx(const Eye &e, float u) {
  const float p = fxT_ * 1.5f, cx = e.cx, cy = e.pivot + (e.cy - e.pivot) * e.open, px = e.px, py = e.py, in = -e.side, ry = e.ry * e.open, r = fmaxf(4 * u, e.rx * 0.42f);
  if (e.open < 0.3f && fx_ != FX_DREAM) return;
  switch (fx_) {
    case FX_HEARTS: { const float k = r * (1 + 0.15f * fmaxf(0, sinf(p * 4))); addPoly(L_FRONT, poly(PO_HEART).p, poly(PO_HEART).n, px, py + k * 0.1f, k * 1.12f, k * 1.12f, 0, 0xFF1431); break; }
    case FX_STARS: addPoly(L_FRONT, poly(PO_STAR).p, poly(PO_STAR).n, px, py, r * 1.15f, r * 1.15f, p * 0.6f * in, 0xFFCE00); break;
    case FX_HYPNO: {
      const float R = fminf(e.rx, ry) * 0.78f, off = fmodf(p * 10, 12) * u;
      for (float q = R + 12 * u; q > 2 * u; q -= 6 * u) { const float rr = q - off; if (rr < 2 * u || rr > R) continue; addBlob(L_FRONT, PF_ORB, cx, cy, rr, rr, (int)(q / (6 * u)) & 1 ? e.ink : cBody_); }
      break; }
    case FX_LOADING: {
      const int head = (int)(p * 8) & 7;
      for (int i = 0; i < 8; i++) { const float a = i * 0.7854f * in - 1.5708f; addBlob(L_FRONT, PF_ORB, cx + e.rx * 0.48f * cosf(a), cy + ry * 0.48f * sinf(a), fmaxf(3 * u, e.rx * 0.09f), fmaxf(3 * u, e.rx * 0.09f), mixc(e.ink, cBody_, ((head - i + 8) & 7) * 32)); }
      break; }
    case FX_ERROR: if (((int)(p * 6) & 1) == 0) addBar(L_FRONT, px, py, r * 0.6f, r * 0.6f, 0, e.ink); break;
    case FX_ICE: {
      static const float S[3][2] = {{-0.35f, -0.40f}, {0.30f, -0.10f}, {-0.10f, 0.45f}}, D[4][2] = {{0, -1}, {1, 0}, {0, 1}, {-1, 0}};
      for (int i = 0; i < 3; i++) { const float k = (2 + 3 * fabsf(sinf(p * 0.8f + i * 2.1f))) * u * 1.2f; addPoly(L_FRONT, D, 4, cx + S[i][0] * e.rx * in, cy + S[i][1] * ry, k, k, 0, 0xDEFFFF); }
      break; }
    case FX_DREAM: for (int i = 0; i < 3; i++) { const float t = fmodf(p * 0.25f + i * 0.33f, 1); addBlob(L_FRONT, PF_ORB, cx - in * (8 - i * 8) * u, cy - ry - (6 + t * 34) * u, (2 + i) * u, (2 + i) * u, cBody_, 1 - t * 0.6f); } break;
    case FX_CRY: { const float t = fmodf(p * 0.8f, 1); addBlob(L_FRONT, PF_DROP, cx + in * e.rx * 0.45f, cy + ry * 0.55f + t * 46 * u - 3 * u, 5.5f * u, 9 * u, 0x5AA2FF, 1 - t * t * t); break; }
    case FX_DEAD: { const float R = fminf(e.rx, ry) * 0.5f, w = fmaxf(5 * u, R * 0.45f); addLine(L_FRONT, cx - R, cy - R, cx + R, cy + R, w, e.ink); addLine(L_FRONT, cx + R, cy - R, cx - R, cy + R, w, e.ink); break; }
    case FX_GALAXY:
      for (int i = 0; i < 14; i++) { const float a = p * (0.6f + 0.08f * i) * in + i * 2.4f, q = fminf(fminf(e.rx, ry) * 0.78f, e.rx * (0.10f + 0.05f * i)), k = (i % 4 ? 1.4f : 2.4f) * u; addBlob(L_FRONT, PF_ORB, cx + q * cosf(a), cy + q * sinf(a) * ry / e.rx, k, k, i % 3 ? mixc(e.ink, 0xFFFFFF, 90) : 0xFFFFFF); }
      break;
    case FX_FIRE: {
      const float a = sinf(p * 9 - e.side), b = sinf(p * 11 + e.side), y = py + r * 0.34f;
      const struct { float dy, w, h; uint32_t c; } F[3] = {{0, 0.80f, 2.2f + 0.4f * a, 0xFF0000}, {0.12f, 0.55f, 1.6f + 0.3f * b, 0xFF8200}, {0.25f, 0.30f, 1, 0xFFFF00}};
      for (auto &f : F) { const float bot = y + f.dy * r + f.w * r, top = y + f.dy * r - f.h * r; addBlob(L_FRONT, PF_FLAME, px, (bot + top) / 2, f.w * r, (bot - top) / 2, f.c); }
      break; }
    default: break;
  }
}

// A number in big round figures, centred, with a dark edge so it reads over any liquid.
void Pet::addNumber(uint32_t n, int digits, bool percent, float cx, float cy, float h, uint32_t color, uint32_t edge) {
  uint8_t g[8]; int k = 0;
  do { g[k++] = n % 10; n /= 10; } while (k < 7 && (n || k < digits));
  float w = 0; for (int i = 0; i < k; i++) w += DIGITS[g[i]].width + 0.10f;
  const float small = 0.62f; w += percent ? DIGITS[10].width * small + 0.04f : -0.10f;
  for (int pass = 0; pass < 2; pass++) {
    float x = cx - w * h / 2; const float off = pass ? 0 : h * 0.075f;
    auto put = [&](const Digit &d, float s, float y) { for (int j = 0; j < d.polys; j++) addPoly(L_FRONT, DIGIT_PTS + d.p[j].at, d.p[j].n, x, y + off, s, s, 0, pass ? color : edge, pass ? 1 : 0.55f); x += d.width * s; };
    for (int i = k - 1; i >= 0; i--) { put(DIGITS[g[i]], h, cy); x += 0.10f * h; }
    if (percent) put(DIGITS[10], h * small, cy + h * (1 - small) * 0.5f);
  }
}

// Red when he's hungry, yellow half way, green when he's full.
static uint32_t tankColor(float v) {
  static const struct { float at; uint32_t c; } K[] = {{0, 0xFF2D2D}, {0.20f, 0xFF3A2C}, {0.35f, 0xFF8A1F}, {0.50f, 0xFFC928}, {0.70f, 0xB6DC33}, {0.90f, 0x2FD96B}, {1, 0x1FD675}};
  for (int i = 1; i < 7; i++) if (v <= K[i].at) return mixc(K[i - 1].c, K[i].c, (int)((v - K[i - 1].at) / (K[i].at - K[i - 1].at) * 256));
  return K[6].c;
}
void Pet::addTank(float u) {
  const float v = clampf(tank_, 0, 1); cTank_ = tankColor(v);
  tankM_ = clampf(-leanX_, -0.6f, 0.6f) + sinf(time_ * 5.3f) * 0.16f * slosh_;                        // it stays level when he leans
  tankA_ = (1.6f + 5.5f * slosh_) * u; tankY_ = size_ - v * (size_ + 10 * u) + (1 - v) * 2 * u;
  const float top = tankY_ + 6 * u;
  if (power_ == 1) for (int i = 0; i < 9; i++) {                                                     // bubbles: he's drinking
    const float t = fmodf(time_ * (0.22f + 0.05f * (i % 4)) + i * 0.371f, 1), y = size_ - t * (size_ - top), r = (2.2f + (i * 7 % 5)) * u * unit(t * 5) * unit((1 - t) * 8);
    const float x = size_ * (0.14f + 0.09f * i) + sinf(time_ * 2 + i * 2.1f) * 4 * u;
    if (y - r > top) addBlob(L_BACK, PF_ORB, x, y, r, r, mixc(cTank_, 0xFFFFFF, 120), 0.75f);
  }
}

// The liquid: two waves, a bright line where it meets the air, darker towards the bottom.
void Pet::rowTank(int y) {
  const float reach = fabsf(tankM_) * size_ * 0.5f + tankA_ * 2, u = size_ / 240.0f, line = 2.6f * u;
  if (y + 1 < tankY_ - reach - 4 * u) return;
  const float deep = clampf((y - tankY_) / (size_ * 1.1f), 0, 1);
  const uint32_t col = mixc(cTank_, 0x001018, (int)(deep * 120)), far = mixc(cTank_, 0x000814, 120), foam = mixc(cTank_, 0xFFFFFF, 140);
  if (y > tankY_ + reach + line) { for (int x = 0; x < size_; x++) row_[x] = col; return; }
  const float a = 0.030f / u, t = time_, half = size_ * 0.5f;
  // the waves are sines, and neighbours on a row are stepped by turning, not by calling sinf 466 times
  float s1 = sinf(t * 2.3f - half * a), c1 = cosf(t * 2.3f - half * a), s2 = sinf(-t * 1.6f - half * a * 1.7f), c2 = cosf(-t * 1.6f - half * a * 1.7f);
  const float ca = cosf(a), sa = sinf(a), cb = cosf(a * 1.7f), sb = sinf(a * 1.7f);
  for (int x = 0; x < size_; x++) {
    const float base = tankY_ + tankM_ * (x - half), near = base + (s1 + 0.6f * s2) * tankA_, back = base - 3.5f * u + (0.6f * s1 - s2) * tankA_ * 0.8f, d = y + 0.5f - near, e = y + 0.5f - back;
    if (e > -0.5f) row_[x] = mixc(row_[x], far, (int)(clampf(e + 0.5f, 0, 1) * 256));
    if (d > -0.5f) row_[x] = mixc(row_[x], d < line ? foam : col, (int)(clampf(d + 0.5f, 0, 1) * 256));
    float q = s1 * ca + c1 * sa; c1 = c1 * ca - s1 * sa; s1 = q; q = s2 * cb + c2 * sb; c2 = c2 * cb - s2 * sb; s2 = q;
  }
}

void Pet::buildFrame() {
  const float u = size_ / 240.0f;
  blobs_ = pts_ = 0;
  if (codeS_ > 0) {                                                                                   // two rows of three, as big as they go
    addNumber(code_ / 1000, 3, false, size_ * 0.5f, size_ * 0.5f - 37 * u, 62 * u, 0xFFFFFF, 0x1646D6); addNumber(code_ % 1000, 3, false, size_ * 0.5f, size_ * 0.5f + 37 * u, 62 * u, 0x3DF2B0, 0x1646D6);
    return;
  }
  phase_ = (int)(time_ * 220);
  const Palette *pal = dna_.palette ? &PALETTES[dna_.palette - 1] : nullptr;
  cBody_ = pal ? pal->body : rgb12to24(dna_.body); cAcc_ = pal ? pal->hi : rgb12to24(dna_.hi);
  cInk_ = pal ? pal->pupL : rgb12to24(dna_.ink); cInk2_ = pal ? pal->pupR : dna_.odd ? cAcc_ : cInk_; cBack_ = rgb12to24(dna_.back);
  if (friendMs_ > 0 && !lentEyes()) cAcc_ = friend_.palette ? PALETTES[friend_.palette - 1].body : rgb12to24(friend_.body);   // the bit of his friend he's wearing
  uint8_t fin = dna_.finish;
  const int tint = (int)(unit(p_[P_TINT]) * 256);
  if (tint > 0) { cBody_ = mixc(cBody_, tint_, tint); cAcc_ = mixc(cAcc_, tint_, tint * 3 / 4); if (tint > 120 && fin == FI_HOLO) fin = FI_SOLID; }
  if (cur_ == RE_PARTY) { const int k = (int)(unit((curLen_ - curT_) * 2) * 256); cBody_ = mixc(cBody_, mixc(hue(phase_ * 4), 0xFFFFFF, 60), k); }
  if (tank_ > 0.005f) {                                               // over the liquid his eyes turn white, whatever colour they are
    addTank(u); const int k = (int)(unit(tank_ * 14) * 226);
    cBody_ = mixc(cBody_, 0xFFFFFF, k); cAcc_ = mixc(cAcc_, 0xF2F6FF, k); cInk_ = mixc(cInk_, 0x0A0E18, k); cInk2_ = mixc(cInk2_, 0x0A0E18, k);
  }
  if (fx_ == FX_GALAXY) { cBody_ = mixc(cBody_, 0x00004A, 205); fin = FI_SOLID; }
  if (fx_ == FX_DISCO) fin = FI_CHECKER;

  // ── the two eyes: ovals that lean on each other, with pupils that sit a little towards the nose ──
  const Face &f = FACES[dna_.face];
  const Pupil &pd = dna_.pupil ? PUPILS[dna_.pupil] : FACE_PUPIL[dna_.face];
  const float at = clampf(p_[P_LOOK], 0, 1), lift = (1 - at) * 1.5f;  // how much of his resting look shows; the lids get out of the way
  float room = 1, shift = 0;                                          // make room for a hat or a mouth
  if (dna_.head > 2) { room -= 0.08f; shift += 10; }
  if (dna_.mouth) { room -= 0.07f; shift -= 11; }
  const float sq = clampf(p_[P_SQUASH], -0.4f, 0.4f), sc = p_[P_SCALE] * room;
  float w = 48 * (0.76f + dna_.size * 0.03f), off = w + dna_.gap;
  if (off + w > 110) { const float k = 110 / (off + w); w *= k; off *= k; }     // always inside the round screen
  float h = 56 * (w / 48) * (0.72f + dna_.tall * 0.035f);
  if (h > 80) h = 80;
  const float lookX = clampf(p_[P_LOOKX], -1.15f, 1.15f) * 22 * u, lookY = clampf(p_[P_LOOKY], -1.15f, 1.15f) * 15 * u;
  const float cx0 = size_ * 0.5f + p_[P_X] * u, cy0 = size_ * 0.5f + (p_[P_Y] + shift) * u, roll = p_[P_ROLL], tilt = (dna_.tilt - 7.5f) * 0.04f;
  const float smile = unit(p_[P_SMILE]), mood = clampf(p_[P_LID], -1, 1);
  Eye e[2];
  for (int i = 0; i < 2; i++) {
    const Hold &hold = i ? f.r : f.l;
    const float in = i ? -1 : 1;                                      // towards the nose
    EyeQ &q = eq_[i];
    float rx = w * f.w * sc * (1 + sq) * u, ry = h * f.h * sc * (1 - sq) * u;
    if (fx_ == FX_HEARTBEAT) { const float a = fmaxf(0, sinf(fxT_ * 4.5f)), b = fmaxf(0, sinf(fxT_ * 4.5f - 0.7f)), beat = powf(a, 12) + 0.6f * powf(b, 12); rx *= 1 + 0.06f * beat; ry *= 1 + 0.06f * beat; }
    q.ex = cx0 - in * off * sc * (1 + sq) * u + lookX * 0.35f; q.ey = cy0 - in * off * u * roll + lookY * 0.35f;
    q.rx = rx; q.ry = ry; q.side = (int8_t)in; q.finish = fin;
    const float ang = -in * tilt + roll * 0.8f;
    q.c = cosf(ang); q.s = sinf(ang);
    const float open = clampf(p_[P_OPENL + i], 0, 1.15f);
    if (open > 1) { q.rx *= 1 + (open - 1) * 0.3f; q.ry *= 1 + (open - 1) * 0.7f; }
    q.open = 0.06f + 0.94f * unit(open); q.pivot = q.ey + q.ry * 0.45f;
    // lids: the ones that go with his face, and one that follows his mood
    const float m = in * q.ry / q.rx, k = fabsf(mood);
    q.top = q.ey + (hold.top - lift) * q.ry; q.topM = hold.topSlope * m;
    q.low = q.ey + (hold.low + lift) * q.ry; q.lowM = hold.lowSlope * m;
    q.mood = k > 0.02f ? q.ey + mixf(-1.3f, mood > 0 ? -0.18f : -0.38f, k) * q.ry : -1e6f; q.moodM = (mood > 0 ? 0.52f : -0.42f) * k * m;
    const float bot = q.pivot + (q.ey + q.ry - q.pivot) * q.open;
    const float grin = smile * (0.42f + 0.72f * smile * smile);         // a little smile lifts the lower lid, a big one leaves only an arc
    q.smileY = bot - grin * q.ry * q.open; q.smileK = grin * q.ry * q.open / (1.45f * q.rx * q.rx);
    // colours
    q.body = fx_ == FX_RAINBOW ? wave(fxT_ * 2.2f + i * 0.6f) : cBody_; q.hi = cAcc_; q.ink = i ? cInk2_ : cInk_;
    if (fin == FI_HOLLOW && luma(q.ink) < 700) q.ink = q.hi;          // a dark pupil would get lost in the hole
    // pupil
    float pu = pd.u, pv = pd.v, ps = clampf(p_[P_PUPIL], 0.3f, 1.8f) * mixf(1, hold.pupil, at) * (0.60f + dna_.pupilSize * 0.05f);
    q.kind = pd.kind; q.poly = pd.poly; q.asp = pd.asp; float size = pd.size;
    if (cur_ == RE_LOVE)  { q.kind = PK_POLY; q.poly = PO_HEART; size = 0.46f; q.asp = 1; q.ink = 0xE8174F; }
    if (cur_ == RE_PARTY) { q.kind = PK_POLY; q.poly = PO_STAR; size = 0.52f; q.asp = 1; }
    if (cur_ == RE_DIZZY) { q.kind = PK_DONUT; size = 0.46f; q.asp = 1; pu = 0; pv = 0; }
    if (cur_ == RE_STARTLED || fx_ == FX_SHOCKED) { q.kind = PK_OVAL; size = 0.34f; q.asp = 1; pu *= 0.4f; }
    if (fx_ == FX_DERP) { pu = 0.62f; pv -= 0.10f; }
    q.R = size * q.rx * ps * (1 - unit((smile - 0.72f) * 5));
    q.px = q.ex + (in * pu + hold.right * at) * q.rx + lookX * 0.65f; q.py = q.ey + (pv + hold.down * at) * q.ry + lookY * 0.55f;
    q.pupil = q.kind != PK_NONE && q.R > 0.5f && !(fx_ == FX_HEARTS || fx_ == FX_STARS || fx_ == FX_HYPNO || fx_ == FX_LOADING || fx_ == FX_ERROR || fx_ == FX_DEAD || fx_ == FX_GALAXY || fx_ == FX_FIRE);
    q.shine = q.pupil && cur_ != RE_DIZZY && (dna_.shine == 2 || (dna_.shine == 0 && (f.shine || at < 0.5f)));
    q.y0 = (int16_t)floorf(q.pivot + (q.ey - q.ry - 2 - q.pivot) * q.open); q.y1 = (int16_t)ceilf(q.pivot + (q.ey + q.ry + 2 - q.pivot) * q.open);
    const float reach = (q.rx > q.ry ? q.rx : q.ry * fabsf(q.s) + q.rx) + 12 * u;
    q.x0 = (int16_t)clampf(q.ex - reach, 0, size_ - 1); q.x1 = (int16_t)clampf(q.ex + reach, 0, size_ - 1);
    e[i] = {q.ex, q.ey, q.rx, q.ry, sc * w / 48, q.pivot, q.open, fmaxf(q.top, q.mood), q.mood > q.top ? q.moodM : q.topM, q.px, q.pivot + (q.py - q.pivot) * q.open, (int)-in, luma(q.body) >= luma(q.hi) ? q.body : q.hi, q.ink};

    // other kinds of light in his eyes
    if (q.pupil && dna_.shine > 2 && smile < 0.75f && cur_ != RE_DIZZY) {
      const float g = q.rx * 0.14f, ax = e[i].px - 0.26f * q.rx, ay = e[i].py - 0.30f * q.ry * q.open;
      switch (dna_.shine) {
        case 3: for (int n = 0; n < 4; n++) addBar(L_GLINT, ax + (n & 1 ? 0.80f : -0.80f) * g, ay + (n & 2 ? 0.85f : -0.85f) * g, g * 0.62f, g * 0.66f, 0.06f, 0xFFFFFF); break;
        case 4: addBlob(L_GLINT, PF_FROWN, q.ex - q.rx * 0.08f, q.ey - q.ry * 0.58f, q.rx * 0.52f, q.ry * 0.17f, 0xFFFFFF, 0.92f); break;
        case 5: addBlob(L_GLINT, PF_SPARK, ax, ay, g * 2, g * 2, 0xFFFFFF); break;
        case 6: addBlob(L_GLINT, PF_ORB, ax, ay, g, g, 0xFFFFFF); addBlob(L_GLINT, PF_ORB, ax + g * 2.3f, ay - g * 0.5f, g * 0.6f, g * 0.6f, 0xFFFFFF); addBlob(L_GLINT, PF_ORB, ax + g * 2.8f, ay + g * 3.4f, g * 0.7f, g * 0.7f, 0xFFFFFF, 0.55f); break;
        case 7: addBlob(L_GLINT, PF_HEART, ax, ay, g * 1.5f, g * 1.4f, 0xFFFFFF); break;
        default: break;
      }
    }
  }
  if (fx_ == FX_MATRIX || fx_ == FX_WARP) {                           // these take the whole screen
    if (fx_ == FX_WARP) for (int i = 0; i < 70; i++) {
      const float a = i * 2.4f, t = fmodf(i * 0.137f + fxT_ * (0.25f + (i % 5) * 0.05f), 1), d = 6 + t * t * 125, k = (0.5f + 2.2f * t) * u;
      addBlob(L_FRONT, PF_ORB, size_ * 0.5f + cosf(a) * d * u, size_ * 0.5f + sinf(a) * d * u, k, k, i % 4 ? 0xDDE6FF : e[0].acc, unit(t * 3));
    }
    return;
  }
  const float mid = (e[0].cx + e[1].cx) * 0.5f, topY = (e[0].cy + e[1].cy) * 0.5f - e[0].ry, hu = u * e[0].k;
  addHead(mid, topY, hu);
  if (fx_) for (auto &x : e) addFx(x, u);
  addWear(e[0], e[1], u);
  const bool telling = tank_ > 0.005f && battery_ >= 0 && (cur_ == RE_BATTERY || sayS_ > 0);        // the number goes where his mouth is
  if (!telling) addMouth(mid + p_[P_LOOKX] * 3 * u, (e[0].cy + e[1].cy) * 0.5f + e[0].ry + 14 * u, u);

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
  if (telling) addNumber((uint32_t)(clampf(battery_ < clampf(tank_, 0, 1) || power_ == 2 ? battery_ : tank_, 0, 1) * 100 + 0.5f), 1, true, c, c + 74 * u, 40 * u, 0xFFFFFF, 0x04060C);
}

// Paints one row of every blob that belongs to a layer.
void Pet::rowLayer(int which, int y) {
  const int W = size_;
  int16_t *cov = lay_[5];
  for (int i = 0; i < blobs_; i++) {
    const Blob &b = blob_[i];
    if (b.layer != which || y < b.y0 || y > b.y1) continue;
    const int32_t reach = b.kind ? b.rx : b.rx + mul8(b.shear < 0 ? -b.shear : b.shear, b.ry);
    int x0 = (b.cx - reach) >> 8, x1 = ((b.cx + reach) >> 8) + 1;
    if (x0 < 0) x0 = 0;
    if (x1 >= W) x1 = W - 1;
    if (x1 < x0) continue;
    memset(cov + x0, 0, (x1 - x0 + 3) * sizeof(int16_t));
    for (int s = 0; s < 4; s++) {                                     // four sample lines per row
      if (b.kind == 2) {
        const float Y = y + 0.125f + s * 0.25f, (*p)[2] = pt_ + b.pt;
        float xs[12]; int n = 0;
        for (int k = 0; k < b.n && n < 12; k++) {
          const float *A = p[k], *B = p[k + 1 == b.n ? 0 : k + 1];
          if ((A[1] <= Y) != (B[1] <= Y)) { float v = A[0] + (Y - A[1]) * (B[0] - A[0]) / (B[1] - A[1]); int m = n++; while (m && xs[m - 1] > v) { xs[m] = xs[m - 1]; m--; } xs[m] = v; }
        }
        for (int k = 0; k + 1 < n; k += 2) span(cov, W, xs[k], xs[k + 1]);
        continue;
      }
      const int32_t dy = (y << 8) + 32 + s * 64 - b.cy;
      if (b.kind == 1) {
        int32_t a = -b.rx, c = b.rx;
        if (b.slope == 0) { if (dy < -b.ry || dy > b.ry) continue; }
        else {
          int32_t p = (int32_t)(((int64_t)(dy - b.ry) * 256) / b.slope), q = (int32_t)(((int64_t)(dy + b.ry) * 256) / b.slope);
          if (p > q) { const int32_t t = p; p = q; q = t; }
          if (p > a) a = p;
          if (q < c) c = q;
        }
        span(cov, W, b.cx + a, b.cx + c);
        continue;
      }
      if (dy <= -b.ry || dy >= b.ry) continue;
      int32_t l, r, g;
      lookup(b.prof, dy, b.ry, l, r, g);
      const int32_t cx = b.cx + mul8(b.shear, dy);
      l = mul8(l, b.rx); r = mul8(r, b.rx); g = mul8(g, b.rx);
      if (b.inner) {
        const int32_t iry = (int32_t)((int64_t)b.ry * b.innerY / 255), irx = (int32_t)((int64_t)b.rx * b.inner / 255);
        if (dy > -iry && dy < iry) {
          int32_t il, ir, ig;
          lookup(b.prof, dy, iry, il, ir, ig);
          span(cov, W, cx - l, cx - mul8(il, irx)); span(cov, W, cx + mul8(ir, irx), cx + r);
          continue;
        }
      }
      if (g > 0) { span(cov, W, cx - l, cx - g); span(cov, W, cx + g, cx + r); }
      else span(cov, W, cx - l, cx + r);
    }
    const bool clip = which == L_PUPIL || which == L_GLINT;
    int sum = 0;
    for (int x = x0; x <= x1; x++) {
      int c = sum += cov[x];
      if (c <= 0) continue;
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

// Where row y crosses a leaning oval. c and s are the cosine and sine of its lean.
static inline bool oval(float cx, float cy, float rx, float ry, float c, float s, float y, float &x0, float &x1) {
  const float dy = y - cy, ix = 1 / (rx * rx), iy = 1 / (ry * ry);
  const float A = c * c * ix + s * s * iy, B = 2 * dy * c * s * (ix - iy), C = dy * dy * (s * s * ix + c * c * iy) - 1, d = B * B - 4 * A * C;
  if (d <= 0) return false;
  const float r = sqrtf(d), k = 0.5f / A;
  x0 = cx + (-B - r) * k; x1 = cx + (-B + r) * k;
  return true;
}

void Pet::rowEye(const EyeQ &q, int y) {
  const int W = size_;
  const float u = W / 240.0f, in = q.side;
  enum { E, A, B, P, G, R };                                          // the eye, two inner colours, pupil, shine, and the red ghost of the RGB effect
  for (int i = 0; i < 5; i++) memset(lay_[i] + q.x0, 0, (q.x1 - q.x0 + 3) * sizeof(int16_t));
  const bool rgb = fx_ == FX_RGB;
  if (rgb) memset(lay_[R], 0, (W + 2) * sizeof(int16_t));
  static const float FLECK[5][2] = {{-0.55f, -0.35f}, {0.45f, -0.55f}, {-0.35f, 0.55f}, {0.60f, 0.25f}, {0.05f, -0.75f}};
  float shift = 0; bool swapped = false;
  if (fx_ == FX_GLITCH) {                                             // bands of the picture slip sideways
    uint32_t h = (uint32_t)(int)(y / (7 * u)) * 2654435761u ^ (uint32_t)(time_ * 11) * 40503u;
    h ^= h >> 13;
    if ((h & 7) == 0) { shift = ((int)((h >> 4) % 17) - 8) * u; swapped = h >> 9 & 1; }
  }
  const int fin = q.finish;
  const float gcy = q.ey - 0.10f * q.ry;
  for (int k = 0; k < 4; k++) {
    const float Y = y + 0.125f + k * 0.25f, sy = q.pivot + (Y - q.pivot) / q.open;
    float a, b;
    if (!oval(q.ex, q.ey, q.rx, q.ry, q.c, q.s, sy, a, b)) continue;
    // lids: straight cuts, each with its own slope
    const float cut[2][2] = {{q.top, q.topM}, {q.mood, q.moodM}};
    bool gone = false;
    for (auto &c : cut) {
      const float t = sy - c[0];
      if (fabsf(c[1]) < 1e-4f) gone |= t < 0;
      else if (c[1] > 0) b = fminf(b, q.ex + t / c[1]);
      else a = fmaxf(a, q.ex + t / c[1]);
    }
    const float t = sy - q.low;
    if (fabsf(q.lowM) < 1e-4f) gone |= t > 0;
    else if (q.lowM > 0) a = fmaxf(a, q.ex + t / q.lowM);
    else b = fminf(b, q.ex + t / q.lowM);
    if (gone || b - a < 0.2f) continue;
    // what's left of the row, in one piece, or in two when he smiles
    float seg[2][2] = {{a, b}, {0, 0}}; int n = 1;
    if (q.smileK > 1e-6f && Y > q.smileY) { const float w = sqrtf((Y - q.smileY) / q.smileK); seg[0][1] = fminf(b, q.ex - w); seg[1][0] = fmaxf(a, q.ex + w); seg[1][1] = b; n = 2; }
    auto put = [&](int layer, float x0, float x1) { for (int i = 0; i < n; i++) span(lay_[layer], W, fmaxf(x0, seg[i][0]) + shift, fminf(x1, seg[i][1]) + shift); };
    put(E, a, b);
    if (rgb) for (int i = 0; i < n; i++) span(lay_[R], W, seg[i][0] - 3 * u, seg[i][1] - 3 * u);
    float x0, x1;
    switch (fin) {
      case FI_GLOW:
        if (oval(q.ex, gcy, q.rx * 0.72f, q.ry * 0.72f, q.c, q.s, sy, x0, x1)) put(A, x0, x1);
        if (oval(q.ex, gcy, q.rx * 0.42f, q.ry * 0.42f, q.c, q.s, sy, x0, x1)) put(B, x0, x1);
        break;
      case FI_RING: case FI_HOLLOW: if (oval(q.ex, q.ey, q.rx * 0.80f, q.ry * 0.82f, q.c, q.s, sy, x0, x1)) put(A, x0, x1); break;
      case FI_TARGET:
        if (oval(q.ex, q.ey, q.rx * 0.78f, q.ry * 0.80f, q.c, q.s, sy, x0, x1)) put(A, x0, x1);
        if (oval(q.ex, q.ey, q.rx * 0.54f, q.ry * 0.56f, q.c, q.s, sy, x0, x1)) put(B, x0, x1);
        break;
      case FI_SPLIT: if (sy > q.ey + 0.12f * q.ry) put(A, a, b); break;
      case FI_STRIPES: if ((int)floorf((sy - q.ey) / (9 * u) + 100) & 1) put(A, a, b); break;
      case FI_SPARKLE:
        for (int i = 0; i < 5; i++) { const float r = (1 + 2.2f * fabsf(sinf(time_ * 3 + i * 1.7f))) * u; if (oval(q.ex + in * FLECK[i][0] * q.rx, q.ey + FLECK[i][1] * q.ry, r, r, 1, 0, sy, x0, x1)) put(A, x0, x1); }
        break;
      default: break;
    }
    if (q.pupil) {
      const float py = q.R * q.asp;
      if (fabsf(sy - q.py) < fmaxf(q.R, py) * 1.1f) switch (q.kind) {
        case PK_OVAL: if (oval(q.px, q.py, q.R, py, 1, in * 0.04f, sy, x0, x1)) put(P, x0, x1); break;
        case PK_DONUT: {
          if (!oval(q.px, q.py, q.R, py, 1, 0, sy, x0, x1)) break;
          float i0, i1;
          if (oval(q.px, q.py, q.R * 0.5f, py * 0.5f, 1, 0, sy, i0, i1)) { put(P, x0, i0); put(P, i1, x1); } else put(P, x0, x1);
          break; }
        case PK_MOON: {
          if (!oval(q.px, q.py, q.R, q.R, 1, 0, sy, x0, x1)) break;
          float m0, m1;
          if (oval(q.px - in * 0.45f * q.R, q.py - 0.30f * q.R, 0.80f * q.R, 0.80f * q.R, 1, 0, sy, m0, m1)) { put(P, x0, fminf(x1, m0)); put(P, fmaxf(x0, m1), x1); } else put(P, x0, x1);
          break; }
        case PK_POLY: {
          const Poly &o = poly(q.poly);
          float xs[12]; int c = 0;
          const float v = (sy - q.py) / py;
          for (int i = 0; i < o.n && c < 12; i++) {
            const float *f = o.p[i], *g = o.p[i + 1 == o.n ? 0 : i + 1];
            if ((f[1] <= v) != (g[1] <= v)) { const float x = q.px + (f[0] + (v - f[1]) * (g[0] - f[0]) / (g[1] - f[1])) * q.R; int m = c++; while (m && xs[m - 1] > x) { xs[m] = xs[m - 1]; m--; } xs[m] = x; }
          }
          for (int i = 0; i + 1 < c; i += 2) put(P, xs[i], xs[i + 1]);
          break; }
        default: break;
      }
      if (q.shine) {                                                  // a big light up and out from the pupil, a small one below it
        if (oval(q.px - 0.26f * q.rx, q.py - 0.30f * q.ry, 0.14f * q.rx, 0.14f * q.rx, 1, 0, sy, x0, x1)) put(G, x0, x1);
        if (oval(q.px + 0.12f * q.rx, q.py + 0.16f * q.ry, 0.055f * q.rx, 0.055f * q.rx, 1, 0, sy, x0, x1)) put(G, x0, x1);
      }
    }
  }
  if (rgb) {
    int sum = 0;
    for (int x = 0; x < W; x++) { const int c = sum += lay_[R][x]; if (c > 0) row_[x] = mixc(row_[x], 0xFF0000, c > 256 ? 256 : c); }
    sum = 0;
    for (int x = 0; x < W; x++) { const int s = x - (int)(6 * u); if (s >= 0) sum += lay_[R][s]; if (sum > 0 && s >= 0) row_[x] = mixc(row_[x], 0x00FFFF, sum > 256 ? 256 : sum); }
  }

  // ── paint it ──
  const float sy = q.pivot + (y + 0.5f - q.pivot) / q.open, dy = sy - q.ey;
  uint32_t body = q.body, ca = q.hi, cb = q.hi, ink = q.ink;
  const uint32_t deep = mixc(body, 0, 84), mid = mixc(body, q.hi, 128);
  switch (fin) {
    case FI_GLOW: ca = mid; break;
    case FI_RING: ca = body; body = q.hi; break;
    case FI_HOLLOW: ca = mixc(body, 0, 214); break;
    case FI_TARGET: cb = body; break;
    case FI_HOLO: body = mixc(wave(time_ * 0.9f + (in > 0 ? 0 : 0.5f) + dy / q.ry * 1.6f), body, 64); break;
    default: break;
  }
  if (swapped) { const uint32_t t = body; body = ink; ink = t; }
  const bool wild = fin >= FI_PIXELS && fin != FI_TARGET && fin != FI_HOLLOW, snow = fx_ == FX_STATIC;
  const int cell = (int)(7 * u) > 1 ? (int)(7 * u) : 1;
  const float ux = q.c / q.rx, uy = dy * q.s / q.rx, vx = -q.s / q.ry, vy = dy * q.c / q.ry, px = q.rx;
  int s[5] = {0, 0, 0, 0, 0};
  for (int x = q.x0; x <= q.x1; x++) {
    for (int i = 0; i < 5; i++) s[i] += lay_[i][x];
    int c = s[E];
    if (c <= 0) continue;
    if (c > 256) c = 256;
    covA_[x] = covA_[x] + c > 256 ? 256 : covA_[x] + c;
    uint32_t col = body;
    if (snow) { uint32_t n = (uint32_t)(x / (cell / 2 + 1)) * 374761393u + (uint32_t)(y / (cell / 2 + 1)) * 668265263u + (uint32_t)(time_ * 24) * 2246822519u; n = (n ^ n >> 13) * 1274126177u; const uint32_t g = n >> 24; col = g << 16 | g << 8 | g; }
    else if (wild) {
      const float dx = x + 0.5f - shift - q.ex, nx = dx * ux + uy, ny = dx * vx + vy, d = nx * nx + ny * ny;
      auto edge = [px](float d, float r) { return (int)(clampf(0.5f + (r * r - d) * px / (2 * r), 0, 1) * 256); };   // 256 inside a circle, 0 outside
      switch (fin) {
        case FI_PIXELS: { const int gx = x / cell, gy = y / cell; col = x % cell == 0 || y % cell == 0 ? mixc(body, 0, 170) : (gx * 7 + gy * 5) % 4 == 0 ? mid : (gx * 3 + gy * 11) % 5 == 0 ? q.hi : body; break; }
        case FI_PLASMA: { const float k = d + 0.05f * sinf(time_ * 3); col = k < 0.27f ? mixc(0xFFFFFF, q.hi, (int)(k * 948)) : k < 0.66f ? mixc(q.hi, body, (int)((k - 0.27f) * 656)) : mixc(body, deep, (int)(clampf((k - 0.66f) * 3, 0, 1) * 256)); break; }
        case FI_RAYS: { const int a = turn((int)(nx * 256), (int)(ny * 256)), z = (a * 11 >> 5) & 31, tri = z < 16 ? z : 31 - z; col = mixc(body, q.hi, tri * 15); col = mixc(mixc(deep, 0, 40), col, edge(d, 0.89f)); col = mixc(col, q.hi, edge(d, 0.46f)); break; }
        case FI_SWIRL: { const int z = (turn((int)(nx * 256), (int)(ny * 256)) + (int)(d * 1024) - phase_) & 255; col = z < 128 ? body : q.hi; break; }
        case FI_CHECKER: { const int tx = (int)floorf(nx * 3.2f + 40), ty = (int)floorf(ny * 3.7f + 40); col = (tx + ty) & 1 ? body : q.hi; if (fx_ == FX_DISCO) col = mixc(hue((tx * 53 + ty * 97) * 41 + phase_ * 5), 0xFFFFFF, 40); break; }
        case FI_COMIC: { col = mixc(q.hi, body, edge(nx * nx + (ny + 0.19f) * (ny + 0.19f), 0.98f)); col = mixc(mixc(body, 0, 104), col, (int)(clampf(0.5f + (ny + 0.44f - nx * nx * 0.45f) * q.ry, 0, 1) * 256)); break; }
        case FI_IRIS: { col = mixc(q.hi, body, (int)(clampf(ny * 0.62f + 0.55f, 0, 1) * 256)); col = mixc(mixc(body, 0, 96), col, edge(d, 0.90f)); break; }
        default: break;
      }
    }
    row_[x] = c == 256 ? col : mixc(row_[x], col, c);
    if (snow || fx_ == FX_DISCO) s[A] = s[B] = 0;
    if (s[A] > 0) row_[x] = mixc(row_[x], ca, s[A] > 256 ? 256 : s[A]);
    if (s[B] > 0) row_[x] = mixc(row_[x], cb, s[B] > 256 ? 256 : s[B]);
    if (s[P] > 0) row_[x] = mixc(row_[x], ink, s[P] > 256 ? 256 : s[P]);
    if (s[G] > 0) row_[x] = mixc(row_[x], 0xFFFFFF, s[G] > 256 ? 256 : s[G]);
  }
}

// Green rain. A letter is 3 x 5 random dots, which at this size is all a letter ever was.
void Pet::rowScreen(int y) {
  const float u = size_ / 240.0f, cw = 12 * u, ch = 16 * u;
  const int gy = (int)(y / ch), py = (int)((y - gy * ch) / (2.4f * u));
  if (py > 4) return;
  for (int x = 0; x < size_; x++) {
    const int gx = (int)(x / cw), px = (int)((x - gx * cw) / (2.6f * u));
    if (px > 2) continue;
    const uint32_t h = (uint32_t)gx * 2654435761u;
    const int head = (int)(fxT_ * (9 + (h >> 28)) + (h >> 20 & 31)) % 24, age = head - gy;
    if (age < 0 || age > 9) continue;
    const uint32_t g = ((uint32_t)(gx * 31 + gy * 17) + (uint32_t)(fxT_ * 6 + gx) * (age == 0)) * 2246822519u;
    if (g >> (5 + py * 3 + px) & 1) row_[x] = age == 0 ? 0xD8FFE4 : mixc(0x00E060, 0x003A18, age * 26);
  }
}

void Pet::rowRGB(int y) {
  const bool whole = fx_ == FX_MATRIX || fx_ == FX_WARP;
  for (int x = 0; x < size_; x++) row_[x] = whole ? 0 : cBack_;
  if (fx_ == FX_MATRIX) { rowScreen(y); return; }
  memset(covA_, 0, size_ * sizeof(uint16_t));
  if (codeS_ > 0) { rowLayer(L_FRONT, y); return; }
  const bool wet = tank_ > 0.005f && !whole; if (wet) rowTank(y);
  if (whole) { rowLayer(L_FRONT, y); return; }
  rowLayer(L_BACK, y);
  for (const EyeQ &q : eq_) if (y >= q.y0 && y <= q.y1) rowEye(q, y);
  if (wet && y > tankY_) {                                            // what's under the surface takes its colour
    const uint32_t col = mixc(cTank_, 0xFFFFFF, 60);
    for (int x = 0; x < size_; x++) if (covA_[x]) { const float d = y - tankY_ - tankM_ * (x - size_ * 0.5f); if (d > 0) row_[x] = mixc(row_[x], col, (int)(clampf(d, 0, 1) * covA_[x]) * 64 >> 8); }
  }
  rowLayer(L_PUPIL, y); rowLayer(L_GLINT, y); rowLayer(L_FRONT, y);
}

void Pet::rows(int &top, int &end) const {
  if (fx_ == FX_MATRIX || fx_ == FX_WARP) { top = 0; end = size_; return; }
  int a = size_, b = 0;
  if (codeS_ > 0 || tank_ > 0.005f) {                                 // the liquid goes all the way down
    top = codeS_ > 0 ? 0 : (int)clampf(tankY_ - fabsf(tankM_) * size_ * 0.5f - tankA_ * 2 - 6, 0, (float)size_); end = size_;
    if (codeS_ > 0) return;
    a = top; b = size_;
  }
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
