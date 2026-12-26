// Based in part on MIT-licensed work. See THIRD_PARTY.md.
#include "stargotchi/looks.h"
#include <math.h>

namespace sg {

const Palette PALETTES[NUM_PALETTES] = {
  {"mint", 0x3EF2B5, 0xB9FFE6, 0x05261B, 0x05261B, FI_GLOW, 0}, {"comet", 0x7CC8FF, 0xDFF3FF, 0x081A36, 0x081A36, FI_GLOW, 0},
  {"ember", 0xFF7B2E, 0xFFC98A, 0x2B0C00, 0x2B0C00, FI_GLOW, 0}, {"bubblegum", 0xFF86C3, 0xFFD6EC, 0x3B0A24, 0x3B0A24, FI_GLOW, 0},
  {"lime", 0xAEF03A, 0xEAFFB0, 0x1A2600, 0x1A2600, FI_GLOW, 0}, {"marigold", 0xFFB627, 0xFFF0B8, 0x3A2400, 0x3A2400, FI_GLOW, 0},
  {"lilac", 0xB79CFF, 0xECE3FF, 0x1D0F45, 0x1D0F45, FI_GLOW, 0}, {"seafoam", 0x59E0C8, 0x1B8F7F, 0x04201B, 0x04201B, FI_RING, 0},
  {"cherry", 0xFF4D5E, 0xFFB3BA, 0x2E0006, 0x2E0006, FI_GLOW, 0}, {"denim", 0x4C7DFF, 0xA8C1FF, 0x060F33, 0x060F33, FI_RING, 0},
  {"peach", 0xFFAB8A, 0xFFE2D6, 0x3D1206, 0x3D1206, FI_SOLID, 0}, {"snow", 0xF2F6FF, 0xF2F6FF, 0x1B2A4A, 0x1B2A4A, FI_SOLID, 0},
  {"jade", 0x22C97E, 0x8FF0C2, 0x02261A, 0x02261A, FI_GLOW, 0}, {"cobalt", 0x2F6BFF, 0x7FD0FF, 0xFFFFFF, 0xFFFFFF, FI_GLOW, 0},
  {"tomato", 0xFF5A36, 0xFFD23F, 0x2A0800, 0x2A0800, FI_RING, 0}, {"plum", 0x9B4DFF, 0xD9B8FF, 0x15003A, 0x15003A, FI_GLOW, 0},
  {"sunset", 0xFF6F61, 0xFFC65C, 0x2A0A1A, 0x2A0A1A, FI_SPLIT, 0}, {"ocean", 0x1FB6FF, 0x0A5CFF, 0xE9FBFF, 0xE9FBFF, FI_SPLIT, 0},
  {"matcha", 0xA8D672, 0xE6F5C9, 0x2F3D12, 0x2F3D12, FI_SOLID, 0}, {"rose", 0xFF8FAB, 0xFF4D79, 0x3A0016, 0x3A0016, FI_RING, 0},
  {"glacier", 0xBFF4FF, 0x5CC8FF, 0x06324A, 0x06324A, FI_RING, 0}, {"amber", 0xFFB000, 0xFFE08A, 0x301B00, 0x301B00, FI_GLOW, 0},
  {"scanline", 0x39FF9F, 0x0C7A4A, 0x002612, 0x002612, FI_STRIPES, 1}, {"candy", 0xFF7AD9, 0xFFF1A8, 0x2A0030, 0x2A0030, FI_STRIPES, 1},
  {"tiger", 0xFF9A1F, 0x2A1400, 0x2A1400, 0x2A1400, FI_STRIPES, 1}, {"twilight", 0x6A5CFF, 0xFF7AB6, 0xFFF3C4, 0xFFF3C4, FI_SPLIT, 1},
  {"reef", 0x00D1C1, 0xFF8A5B, 0x00262A, 0x00262A, FI_SPLIT, 1}, {"berry", 0xE0218A, 0x6A0DAD, 0xFFD1EC, 0xFFD1EC, FI_RING, 1},
  {"ufo", 0x8CFF3A, 0xF6FFD9, 0x2A0038, 0x2A0038, FI_GLOW, 1}, {"synth", 0xFF5FD2, 0x5FF2FF, 0x1D0033, 0x1D0033, FI_SPLIT, 1},
  {"bumblebee", 0xFFD21F, 0x1B1400, 0x1B1400, 0x1B1400, FI_STRIPES, 1}, {"mantis", 0x6DFF6D, 0x1B4D00, 0xFF3D7F, 0xFF3D7F, FI_RING, 1},
  {"ink", 0x1B2440, 0x7AA2FF, 0x9EC1FF, 0x9EC1FF, FI_RING, 1}, {"static", 0xE8E8E8, 0x9A9A9A, 0x111111, 0x111111, FI_STRIPES, 1},
  {"lava", 0xFF3B1F, 0xFFD000, 0x260000, 0x260000, FI_GLOW, 1}, {"frostbite", 0xDFF8FF, 0x7FD8FF, 0x0B3D91, 0x0B3D91, FI_SPLIT, 1},
  {"stardust", 0x3A2A8C, 0xFFF6C9, 0xFFD36B, 0xFFD36B, FI_SPARKLE, 2}, {"nebula", 0x6B2FD6, 0xFFD1F5, 0x140033, 0x140033, FI_SPARKLE, 2},
  {"aurora", 0x2FFFA8, 0x8A5CFF, 0x04201A, 0x04201A, FI_SPLIT, 2}, {"opal", 0xFFE6F7, 0x9FF5FF, 0x6B3AA8, 0x6B3AA8, FI_SPARKLE, 2},
  {"oddball", 0xF4F4F4, 0xFFFFFF, 0xFF3B5C, 0x2F7BFF, FI_SOLID, 2}, {"koi", 0xFFFFFF, 0xFF6A2B, 0x111111, 0xFF6A2B, FI_RING, 2},
  {"firework", 0x2B1055, 0xFF5EC4, 0xFFE14D, 0xFFE14D, FI_SPARKLE, 2}, {"toxic", 0xC6FF00, 0x1F2B00, 0xFF00B8, 0xFF00B8, FI_STRIPES, 2},
  {"ghost", 0xE9F0FF, 0xFFFFFF, 0x6F7FA8, 0x6F7FA8, FI_GLOW, 2}, {"holo", 0xC0C0FF, 0xFFFFFF, 0x101020, 0x101020, FI_HOLO, 3},
  {"prism", 0xFFFFFF, 0xFFFFFF, 0xFF2BD6, 0x00E5FF, FI_HOLO, 3}, {"supernova", 0xFF4E1A, 0xFFF3B0, 0xFFF8E0, 0xFFF8E0, FI_GLOW, 3},
  {"eclipse", 0x050505, 0xFFB347, 0xFFE6B3, 0xFFE6B3, FI_RING, 3}, {"goldrush", 0xFFCF33, 0xFFFFFF, 0x3A2200, 0x3A2200, FI_SPARKLE, 3},
  {"honey", 0xFFBB22, 0xFFEE99, 0x221100, 0x221100, FI_RAYS, 0}, {"bubble", 0x57B8FF, 0xD6F1FF, 0x04203A, 0x04203A, FI_COMIC, 0},
  {"brick", 0xE4572E, 0xFFB38A, 0x2A0A00, 0x2A0A00, FI_COMIC, 0}, {"moss", 0x6FAE3D, 0xD6F0A0, 0x16240A, 0x16240A, FI_RAYS, 0},
  {"grape", 0x7A45E0, 0xCDB4FF, 0x160033, 0x160033, FI_RAYS, 0}, {"lagoon", 0x14B8A6, 0x99F6E4, 0x03211E, 0x03211E, FI_COMIC, 0},
  {"sand", 0xE0B27A, 0xFFF0D6, 0x2B1A08, 0x2B1A08, FI_TARGET, 0}, {"coral", 0xFF6B6B, 0xFFE0D6, 0x330508, 0x330508, FI_TARGET, 0},
  {"steel", 0x9FB3C8, 0xEEF4FA, 0x101A26, 0x101A26, FI_COMIC, 0}, {"icecap", 0xC4ECFF, 0x6DB8FF, 0x0A2A4A, 0x0A2A4A, FI_IRIS, 0},
  {"arcade", 0x22E06A, 0x0B5A2A, 0x021A0C, 0x021A0C, FI_PIXELS, 1}, {"pocket", 0xA9C92B, 0x4D7A2A, 0x14300F, 0x14300F, FI_PIXELS, 1},
  {"flag", 0xFFFFFF, 0x23232B, 0xFF2B4A, 0xFF2B4A, FI_CHECKER, 1}, {"taxi", 0xFFD400, 0x1C1A10, 0x1C1A10, 0x1C1A10, FI_CHECKER, 1},
  {"lollipop", 0xFF5FA2, 0xFFE3F0, 0x3A0020, 0x3A0020, FI_SWIRL, 1}, {"hypno", 0x7C3AED, 0xF5D0FE, 0x12002B, 0x12002B, FI_SWIRL, 1},
  {"peppermint", 0xFF3344, 0xFFFFFF, 0x2B0006, 0x2B0006, FI_SWIRL, 1}, {"solar", 0xFF9500, 0xFFF1A8, 0x3A1200, 0x3A1200, FI_PLASMA, 1},
  {"reactor", 0x00E5A0, 0xEAFFF6, 0x003322, 0x003322, FI_PLASMA, 1}, {"magma", 0xFF3D00, 0xFFE08A, 0x2B0000, 0x2B0000, FI_PLASMA, 2},
  {"abyss", 0x1F6BFF, 0x37D6FF, 0xC8F6FF, 0xC8F6FF, FI_HOLLOW, 2}, {"neon", 0xFF2BD6, 0xFFD0F7, 0xFFE0FB, 0xFFE0FB, FI_HOLLOW, 2},
  {"circuit", 0x17E36B, 0xB8FFD6, 0xD5FFE6, 0xD5FFE6, FI_HOLLOW, 2}, {"vinyl", 0x26262E, 0xE6E6EE, 0xFF5A36, 0xFF5A36, FI_TARGET, 2},
  {"zebra", 0xF2F2F2, 0x3A3A40, 0x0A0A0A, 0x0A0A0A, FI_RAYS, 2}, {"pearl", 0xFFF4EA, 0xD9C8FF, 0x4A3A5A, 0x4A3A5A, FI_IRIS, 2},
  {"chrome", 0xA9B7C9, 0xFFFFFF, 0x10141C, 0x10141C, FI_IRIS, 2}, {"rosegold", 0xF2B8A0, 0xFFF0E6, 0x4A1D14, 0x4A1D14, FI_IRIS, 2},
  {"phantom", 0x8A7BFF, 0xD8D0FF, 0xF0ECFF, 0xF0ECFF, FI_HOLLOW, 3}, {"dragon", 0xD4FF00, 0xFF3B00, 0x1A0A00, 0xFF3B00, FI_RAYS, 3}
};
const uint8_t TIER_WEIGHT[4] = {28, 17, 12, 6};
const uint8_t FACE_WEIGHT[NUM_FACES] = {8, 8, 6, 5, 4, 4, 4, 3, 8, 8, 7, 6, 6, 6, 4, 4, 3, 2, 2, 2, 4, 1, 4, 3};
const uint8_t EXTRA_WEIGHT[NUM_GALLERY_EXTRAS] = {40, 12, 10, 10, 8, 7, 5, 4, 2, 2, 4, 4, 2, 4, 3, 3};

const Face FACES[NUM_FACES] = {   // width, height, shine, then the left eye and the right one
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // orb
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // button
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // slit
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // donut
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // plus
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // star
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // moon
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // heart
  {1.0f, 1.04f, false, {-2.0f, 0.0f, 0.42f, -0.16f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 0.34f, 0.3f, 0.0f, -0.06f, 0.92f}},  // sly
  {1.0f, 0.96f, false, {0.02f, 0.05f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {0.02f, 0.05f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // sleepy
  {1.0f, 1.0f, false, {-0.18f, 0.52f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-0.18f, 0.52f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // grumpy
  {1.0f, 1.0f, true, {-0.38f, -0.42f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-0.38f, -0.42f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // puppy
  {1.0f, 1.05f, false, {-2.0f, 0.0f, 0.18f, 0.0f, 0.0f, -0.18f, 1.0f}, {-2.0f, 0.0f, 0.18f, 0.0f, 0.0f, -0.18f, 1.0f}},  // beam
  {1.0f, 0.96f, false, {-0.2f, 0.0f, 2.0f, 0.0f, 0.52f, 0.0f, 1.0f}, {-0.2f, 0.0f, 2.0f, 0.0f, 0.52f, 0.0f, 1.0f}},  // sideeye
  {1.0f, 1.0f, false, {0.02f, 0.14f, 2.0f, 0.0f, 0.0f, 0.12f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, -0.08f, 0.85f}},  // skeptic
  {1.0f, 1.12f, false, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // shock
  {1.0f, 0.95f, false, {-0.26f, 0.14f, 0.44f, -0.1f, 0.0f, 0.0f, 1.0f}, {-0.26f, 0.14f, 0.44f, -0.1f, 0.0f, 0.0f, 1.0f}},  // squint
  {1.0f, 0.94f, false, {-0.42f, 0.46f, 0.62f, 0.34f, 0.0f, 0.0f, 1.0f}, {-0.42f, 0.46f, 0.62f, 0.34f, 0.0f, 0.0f, 1.0f}},  // feline
  {1.0f, 1.0f, false, {-2.0f, 0.0f, 2.0f, 0.0f, -0.34f, -0.34f, 1.25f}, {-2.0f, 0.0f, 2.0f, 0.0f, -0.18f, 0.4f, 0.75f}},  // derp
  {0.8f, 1.14f, false, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.0f}},  // toon
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.0f, 0.0f, 1.05f}, {-0.42f, 0.1f, 0.46f, -0.12f, 0.0f, 0.0f, 1.0f}},  // cheeky
  {1.0f, 1.0f, true, {-2.0f, 0.0f, 2.0f, 0.0f, 0.22f, 0.02f, 0.9f}, {-2.0f, 0.0f, 2.0f, 0.0f, -0.22f, 0.02f, 0.9f}},  // crossed
  {1.0f, 1.02f, true, {-0.46f, -0.1f, 2.0f, 0.0f, 0.0f, -0.2f, 1.15f}, {-0.46f, -0.1f, 2.0f, 0.0f, 0.0f, -0.2f, 1.15f}},  // dreamy
  {1.0f, 0.98f, false, {-0.22f, 0.05f, 2.0f, 0.0f, 0.0f, 0.1f, 1.0f}, {0.24f, 0.06f, 2.0f, 0.0f, 0.0f, 0.14f, 1.0f}},  // drowsy
};
const Pupil FACE_PUPIL[NUM_FACES] = {
  {PK_OVAL, PO_STAR, 0.3f, 0.02f, 0.3f, 1.0f}, {PK_OVAL, PO_STAR, 0.22f, 0.04f, 0.52f, 1.04f},
  {PK_OVAL, PO_STAR, 0.3f, 0.0f, 0.15f, 4.2f}, {PK_DONUT, PO_STAR, 0.27f, 0.02f, 0.44f, 1.0f},
  {PK_POLY, PO_PLUS, 0.27f, 0.02f, 0.4f, 1.0f}, {PK_POLY, PO_STAR, 0.25f, 0.03f, 0.5f, 1.0f},
  {PK_MOON, PO_STAR, 0.27f, 0.02f, 0.42f, 1.0f}, {PK_POLY, PO_HEART, 0.25f, 0.04f, 0.46f, 1.0f},
  {PK_OVAL, PO_STAR, 0.34f, 0.1f, 0.4f, 1.0f}, {PK_OVAL, PO_STAR, 0.1f, 0.22f, 0.42f, 1.0f},
  {PK_OVAL, PO_STAR, 0.34f, 0.2f, 0.34f, 1.0f}, {PK_OVAL, PO_STAR, 0.16f, 0.16f, 0.6f, 1.04f},
  {PK_OVAL, PO_STAR, 0.16f, 0.0f, 0.44f, 1.1f}, {PK_OVAL, PO_STAR, 0.0f, 0.1f, 0.4f, 1.0f},
  {PK_OVAL, PO_STAR, 0.18f, 0.1f, 0.36f, 1.0f}, {PK_OVAL, PO_STAR, 0.12f, 0.0f, 0.16f, 1.0f},
  {PK_OVAL, PO_STAR, 0.24f, 0.06f, 0.42f, 1.0f}, {PK_OVAL, PO_STAR, 0.16f, 0.04f, 0.13f, 4.6f},
  {PK_OVAL, PO_STAR, 0.0f, 0.0f, 0.34f, 1.0f}, {PK_POLY, PO_PIE, 0.18f, 0.16f, 0.5f, 1.35f},
  {PK_OVAL, PO_STAR, 0.24f, 0.04f, 0.46f, 1.04f}, {PK_OVAL, PO_STAR, 0.42f, 0.02f, 0.3f, 1.0f},
  {PK_OVAL, PO_STAR, 0.18f, 0.0f, 0.54f, 1.04f}, {PK_OVAL, PO_STAR, 0.1f, 0.18f, 0.4f, 1.0f}
};
const Pupil PUPILS[NUM_PUPILS] = {
  {PK_OVAL, 0, 0.30f, 0.02f, 0.30f, 1.0f},                                                              // 0: the face decides
  {PK_OVAL, 0, 0.30f, 0.02f, 0.30f, 1.0f},  {PK_OVAL, 0, 0.22f, 0.04f, 0.54f, 1.04f},                   // dot, big
  {PK_OVAL, 0, 0.30f, 0.00f, 0.15f, 4.2f},  {PK_DONUT, 0, 0.27f, 0.02f, 0.44f, 1.0f},                   // slit, donut
  {PK_POLY, PO_PLUS, 0.27f, 0.02f, 0.40f, 1.0f},  {PK_POLY, PO_STAR, 0.25f, 0.03f, 0.50f, 1.0f},        // plus, star
  {PK_MOON, 0, 0.27f, 0.02f, 0.42f, 1.0f},  {PK_POLY, PO_HEART, 0.25f, 0.04f, 0.46f, 1.0f},             // moon, heart
  {PK_POLY, PO_PIE, 0.18f, 0.16f, 0.50f, 1.35f},  {PK_POLY, PO_GEM, 0.25f, 0.03f, 0.40f, 1.25f},        // toon, gem
  {PK_POLY, PO_SPARK, 0.24f, 0.03f, 0.58f, 1.12f},  {PK_OVAL, 0, 0.18f, 0.06f, 0.52f, 0.36f},           // spark, goat
  {PK_POLY, PO_PIXEL, 0.25f, 0.03f, 0.40f, 1.0f},  {PK_POLY, PO_CLOVER, 0.24f, 0.03f, 0.48f, 1.0f},     // pixel, clover
  {PK_NONE, 0, 0, 0, 0.3f, 1.0f},                                                                       // none
};

const Poly &poly(int shape) {
  static Poly P[PO_COUNT];
  static bool ready = false;
  if (!ready) {
    ready = true;
    constexpr float PI_ = 3.14159265f;
    auto put = [](Poly &q, float x, float y) { q.p[q.n][0] = x; q.p[q.n][1] = y; q.n++; };
    for (int i = 0; i < 10; i++) { const float a = -PI_ / 2 + i * PI_ / 5, r = i & 1 ? 0.46f : 1.0f; put(P[PO_STAR], r * cosf(a), r * sinf(a)); }
    const float w = 0.36f, plus[12][2] = {{-w, -1}, {w, -1}, {w, -w}, {1, -w}, {1, w}, {w, w}, {w, 1}, {-w, 1}, {-w, w}, {-1, w}, {-1, -w}, {-w, -w}};
    for (auto &q : plus) put(P[PO_PLUS], q[0], q[1]);
    for (int i = 0; i < 24; i++) { const float t = i * 2 * PI_ / 24, s = sinf(t); put(P[PO_HEART], 16 * s * s * s / 17, -(13 * cosf(t) - 5 * cosf(2 * t) - 2 * cosf(3 * t) - cosf(4 * t)) / 17 - 0.12f); }
    put(P[PO_PIE], 0, 0);
    for (int i = 0; i < 20; i++) { const float a = -0.35f + i * (2 * PI_ - 0.80f) / 19; put(P[PO_PIE], cosf(a), sinf(a)); }
    const float gem[6][2] = {{-0.55f, -0.75f}, {0.55f, -0.75f}, {1, -0.25f}, {0, 1}, {-1, -0.25f}, {-0.55f, -0.75f}};
    for (auto &q : gem) put(P[PO_GEM], q[0], q[1]);
    for (int i = 0; i < 24; i++) { const float a = i * 2 * PI_ / 24, c = fabsf(cosf(a)), s = fabsf(sinf(a)), r = powf(powf(c, 0.62f) + powf(s, 0.62f), -1 / 0.62f); put(P[PO_SPARK], r * cosf(a), r * sinf(a)); }
    const float sq[4][2] = {{-0.8f, -0.8f}, {0.8f, -0.8f}, {0.8f, 0.8f}, {-0.8f, 0.8f}};
    for (auto &q : sq) put(P[PO_SQUARE], q[0], q[1]);
    for (int i = 0; i < 28; i++) { const float a = i * 2 * PI_ / 28, r = 0.62f + 0.38f * fabsf(sinf(2 * a)); put(P[PO_CLOVER], r * cosf(a), r * sinf(a)); }
    const float bolt[6][2] = {{0.25f, -1}, {-0.6f, 0.15f}, {-0.05f, 0.15f}, {-0.25f, 1}, {0.6f, -0.2f}, {0.05f, -0.2f}};
    for (auto &q : bolt) put(P[PO_BOLT], q[0], q[1]);
    const float px[20][2] = {{-0.4f, -1}, {0.4f, -1}, {0.4f, -0.7f}, {0.7f, -0.7f}, {0.7f, -0.4f}, {1, -0.4f}, {1, 0.4f}, {0.7f, 0.4f}, {0.7f, 0.7f}, {0.4f, 0.7f},
                             {0.4f, 1}, {-0.4f, 1}, {-0.4f, 0.7f}, {-0.7f, 0.7f}, {-0.7f, 0.4f}, {-1, 0.4f}, {-1, -0.4f}, {-0.7f, -0.4f}, {-0.7f, -0.7f}, {-0.4f, -0.7f}};
    for (auto &q : px) put(P[PO_PIXEL], q[0], q[1]);
  }
  return P[shape < PO_COUNT ? shape : 0];
}

const char *paletteName(int i) { return i >= 0 && i < NUM_PALETTES ? PALETTES[i].name : "yours"; }
const char *faceName(int i) {
  static const char *N[NUM_FACES] = {"orb", "button", "slit", "donut", "plus", "star", "moon", "heart", "sly", "sleepy", "grumpy", "puppy", "beam", "sideeye", "skeptic", "shock", "squint", "feline", "derp", "toon", "cheeky", "crossed", "dreamy", "drowsy"};
  return i >= 0 && i < NUM_FACES ? N[i] : "?";
}
const char *galleryExtraName(int i) {
  static const char *N[NUM_GALLERY_EXTRAS] = {"plain", "lashes", "blush", "brows", "freckles", "specs", "scar", "horns", "monocle", "halo", "cat ears", "shades", "crown", "whiskers", "headphones", "bunny ears"};
  return i >= 0 && i < NUM_GALLERY_EXTRAS ? N[i] : "?";
}
const char *fxName(int i) {
  static const char *N[FX_COUNT] = {"none", "rainbow", "hearts", "stars", "glitch", "hypno", "loading", "error", "derp", "cry", "laugh", "shocked", "dead", "galaxy", "heartbeat", "fire", "rgb", "matrix", "warp", "ice", "dream", "disco", "static"};
  return i >= 0 && i < FX_COUNT ? N[i] : "?";
}
}  // namespace sg
