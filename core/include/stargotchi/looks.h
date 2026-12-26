// The looks he can be born with: a palette, a face and an extra. 80 x 24 x 16 = 30,720 of them.
// Based in part on MIT-licensed work. See THIRD_PARTY.md.
#pragma once
#include <stdint.h>

namespace sg {

enum Finish : uint8_t {
  FI_SOLID, FI_GLOW, FI_RING, FI_SPLIT, FI_STRIPES, FI_SPARKLE, FI_HOLO,
  FI_PIXELS, FI_TARGET, FI_HOLLOW, FI_PLASMA, FI_RAYS, FI_SWIRL, FI_CHECKER, FI_COMIC, FI_IRIS, FI_COUNT
};
struct Palette { const char *name; uint32_t body, hi, pupL, pupR; uint8_t finish, tier; };   // tier: 0 common .. 3 legendary
constexpr int NUM_PALETTES = 80, NUM_FACES = 24, NUM_GALLERY_EXTRAS = 16;
constexpr uint32_t NUM_LOOKS = (uint32_t)NUM_PALETTES * NUM_FACES * NUM_GALLERY_EXTRAS;
extern const Palette PALETTES[NUM_PALETTES];
extern const uint8_t TIER_WEIGHT[4], FACE_WEIGHT[NUM_FACES], EXTRA_WEIGHT[NUM_GALLERY_EXTRAS];

// How a face holds one eye. Lids are measured in eye radii from the middle (-2 and 2 mean no lid),
// and their slopes tip towards the nose.
struct Hold { float top, topSlope, low, lowSlope, right, down, pupil; };
struct Face { float w, h; bool shine; Hold l, r; };
extern const Face FACES[NUM_FACES];

// Pupils: u points at the nose and v down, as fractions of the eye. size is the radius over the eye's
// width, asp its height over its width.
enum PupilKind : uint8_t { PK_OVAL, PK_DONUT, PK_MOON, PK_POLY, PK_NONE };
enum PolyShape : uint8_t { PO_STAR, PO_PLUS, PO_HEART, PO_PIE, PO_GEM, PO_SPARK, PO_SQUARE, PO_CLOVER, PO_BOLT, PO_PIXEL, PO_COUNT };
struct Pupil { uint8_t kind, poly; float u, v, size, asp; };
extern const Pupil FACE_PUPIL[NUM_FACES];
constexpr int NUM_PUPILS = 16;                       // 0 is "whatever goes with the face"
extern const Pupil PUPILS[NUM_PUPILS];
struct Poly { uint8_t n; float p[28][2]; };
const Poly &poly(int shape);                         // unit outlines, built the first time

enum Fx : uint8_t {                                  // rare effects: one might play every couple of minutes
  FX_NONE, FX_RAINBOW, FX_HEARTS, FX_STARS, FX_GLITCH, FX_HYPNO, FX_LOADING, FX_ERROR, FX_DERP, FX_CRY, FX_LAUGH, FX_SHOCKED,
  FX_DEAD, FX_GALAXY, FX_HEARTBEAT, FX_FIRE, FX_RGB, FX_MATRIX, FX_WARP, FX_ICE, FX_DREAM, FX_DISCO, FX_STATIC, FX_COUNT
};
const char *fxName(int i);
const char *paletteName(int i);
const char *faceName(int i);
const char *galleryExtraName(int i);
}  // namespace sg
