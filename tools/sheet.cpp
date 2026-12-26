// Draws the pet on a computer, no board needed.
//   g++ -O2 -std=c++17 -Icore/include tools/sheet.cpp core/src/*.cpp -o build/sheet
//   build/sheet <gene> out.ppm                             every value of one gene: palette face pupil finish shine wear head brow cheek mouth
//   build/sheet reactions|effects|rolls|looks out.ppm [columns rows seed]
//   build/sheet frames <reaction> <count> <size> <dir>     one PPM per frame, 30 fps
#include "stargotchi/pet.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
using namespace sg;

static void ppm(const char *path, const std::vector<uint32_t> &px, int w, int h) {
  FILE *f = fopen(path, "wb");
  if (!f) { perror(path); exit(1); }
  fprintf(f, "P6 %d %d 255\n", w, h);
  for (auto c : px) { uint8_t b[3] = {(uint8_t)c, (uint8_t)(c >> 8), (uint8_t)(c >> 16)}; fwrite(b, 1, 3, f); }
  fclose(f);
}
static void still(Pet &p, float s) { Senses q; for (int i = 0; i < s * 60; i++) p.update(q, 16); }

int main(int argc, char **argv) {
  if (argc < 3) { puts("see the top of tools/sheet.cpp"); return 1; }
  const std::string mode = argv[1];
  if (mode == "frames") {
    if (argc < 6) { puts("frames <reaction> <count> <size> <dir>"); return 1; }
    const int n = atoi(argv[3]), S = atoi(argv[4]);
    static Pet p; p.begin(defaultDna(), 7); still(p, 1.2f);
    std::vector<uint32_t> px(S * S);
    for (int r = 0; r < RE_COUNT; r++) if (!strcmp(argv[2], reactionName(r))) p.react((Reaction)r);
    Senses q; q.battery = 0.7f;
    for (int i = 0; i < n; i++) {
      p.update(q, 33); p.prepare(S); p.renderRGBA(px.data(), 0, S);
      char f[512]; snprintf(f, sizeof f, "%s/%04d.ppm", argv[5], i); ppm(f, px, S, S);
    }
    return 0;
  }
  static const struct { const char *name; uint8_t Dna::*gene; int n; } GENES[] = {
    {"palette", &Dna::palette, NUM_PALETTES}, {"face", &Dna::face, NUM_FACES}, {"pupil", &Dna::pupil, NUM_PUPILS}, {"finish", &Dna::finish, FI_COUNT}, {"shine", &Dna::shine, NUM_SHINES},
    {"wear", &Dna::wear, NUM_WEARS}, {"head", &Dna::head, NUM_HEADS}, {"brow", &Dna::brow, NUM_BROWS}, {"cheek", &Dna::cheek, NUM_CHEEKS}, {"mouth", &Dna::mouth, NUM_MOUTHS}};
  uint8_t Dna::*gene = nullptr;
  int n = 16;
  for (auto &g : GENES) if (mode == g.name) { gene = g.gene; n = g.n; }
  const int S = 240, C = argc > 3 ? atoi(argv[3]) : 8, R = argc > 4 ? atoi(argv[4]) : (n + C - 1) / C, seed = argc > 5 ? atoi(argv[5]) : 1000;
  std::vector<uint32_t> out(S * C * S * R, 0xFFB4501E), px(S * S);
  for (int i = 0; i < C * R; i++) {
    Dna d = mode == "rolls" ? rollDna(seed + i) : mode == "looks" ? lookDna((uint32_t)i * 7919 + seed) : defaultDna();
    if (gene == &Dna::palette) d = lookDna((i % n) * NUM_FACES * NUM_GALLERY_EXTRAS + 16); else if (gene) d.*gene = i % n;
    static Pet p; p.begin(d, 7); still(p, 1.2f);
    Senses q; q.battery = 0.7f;
    if (mode == "effects") { p.tune.rareS = 0; p.playFx((Fx)(1 + i % (FX_COUNT - 1)), 9); for (int k = 0; k < 40; k++) p.update(q, 33); }
    if (mode == "reactions") { p.react((Reaction)(i % RE_COUNT)); for (int k = 0; k < 30; k++) p.update(q, 33); }
    p.prepare(S); p.renderRGBA(px.data(), 0, S);
    for (int y = 0; y < S; y++) for (int x = 0; x < S; x++) {
      const int dx = x - S / 2, dy = y - S / 2;
      if (dx * dx + dy * dy < 119 * 119) out[(i / C * S + y) * S * C + i % C * S + x] = px[y * S + x];
    }
  }
  ppm(argv[2], out, S * C, S * R);
}
