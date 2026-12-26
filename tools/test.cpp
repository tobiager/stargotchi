// Tests for the engine. Run them with tools/test.sh
#include "stargotchi/pet.h"
#include "stargotchi/shake.h"
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
using namespace sg;

static int fails = 0, checks = 0;
#define CHECK(c, ...) do { checks++; if (!(c)) { fails++; printf("FAIL %s:%d  ", __FILE__, __LINE__); printf(__VA_ARGS__); puts(""); } } while (0)

static void run(Pet &p, const Senses &s, float sec, int ms = 33) { for (float t = 0; t < sec; t += ms / 1000.f) p.update(s, ms); }
static bool same(const Dna &a, const Dna &b) { uint8_t x[DNA_BYTES], y[DNA_BYTES]; packDna(a, x); packDna(b, y); return !memcmp(x, y, DNA_BYTES); }
static Pet P;

int main() {
  // ── DNA ──
  for (int i = 0; i < 20000; i++) {
    const Dna d = rollDna(i); Dna e; char code[DNA_CODE_LEN + 1]; dnaToCode(d, code);
    CHECK(strlen(code) == DNA_CODE_LEN, "code length %zu", strlen(code));
    CHECK(codeToDna(code, e) && same(d, e), "seed %d does not survive the round trip", i);
    CHECK(same(d, rollDna(i)), "seed %d is not repeatable", i);
  }
  char code[DNA_CODE_LEN + 1]; dnaToCode(defaultDna(), code); Dna d;
  std::string messy = std::string("  ") + code; for (auto &c : messy) c = tolower(c);
  messy.insert(8, "-"); messy.insert(15, " ");
  CHECK(codeToDna(messy.c_str(), d) && same(d, defaultDna()), "lower case, dashes and spaces should be fine");
  int caught = 0;
  for (int i = 0; i < DNA_CODE_LEN - 1; i++) { std::string t = code; t[i] = t[i] == '7' ? '8' : '7'; if (t != code && codeToDna(t.c_str(), d)) caught++; }
  CHECK(caught == 0, "%d typos were accepted", caught);
  CHECK(!codeToDna("", d) && !codeToDna("hello", d) && !codeToDna((std::string(code) + "A").c_str(), d), "junk was accepted");
  for (int i = 0; i < 2000; i++) {
    const Dna a = rollDna(i), b = rollDna(i + 5000), c = mixDna(a, b, i);
    CHECK((c.shape == a.shape || c.shape == b.shape) && (c.wear == a.wear || c.wear == b.wear) && (c.head == a.head || c.head == b.head), "a child took a look from neither parent");
  }

  // ── how rare he is: the steps in dna.cpp must match what is really born ──
  { int r[4] = {}, odd = 0; const int N = 200000;
    for (int i = 0; i < N; i++) { const Dna q = rollDna(i * 7919u); r[rarity(q)]++; odd += rarer(q) < 0; }
    CHECK(odd == 0, "%d newborns have colours that aren't in the list", odd);
    const float want[4] = {0.55f, 0.30f, 0.12f, 0.03f};
    for (int k = 0; k < 4; k++) CHECK(std::fabs(r[k] / (float)N - want[k]) < 0.015f, "rarity %d comes up %.3f of the time, should be %.2f", k, r[k] / (float)N, want[k]);
    Dna q = rollDna(4); q.body = 0x123; CHECK(rarer(q) == -1 && rarity(q) == 3, "a colour of your own makes him one of a kind"); }

  // ── drawing: strips and whole frames must match, and nothing may leave the buffer ──
  for (int size : {240, 360, 466}) {
    std::vector<uint16_t> whole(size * size + 64, 0xBEEF), strips(size * size + 64, 0xBEEF);
    for (int i = 0; i < 60; i++) {
      Dna look = rollDna(i * 7 + size);     // and every look at least once, on a plain or a coloured background
      look.shape = i & 15; look.pupil = i * 3 & 15; look.finish = i * 5 & 15; look.lid = i * 7 & 15; look.shine = i & 7; look.duo = i / 8 & 7;
      look.wear = i * 11 & 15; look.head = i * 13 & 15; look.brow = i / 4 & 7; look.cheek = i / 2 & 7; look.mouth = i * 9 & 15; look.trim = i & 1 ? 0xF0A : 0;
      P.begin(look, i + 1); Senses s; s.battery = 0.4f; run(P, s, 0.8f);
      P.react((Reaction)(i % RE_COUNT)); run(P, s, 0.1f * (i % 23));
      P.prepare(size); P.render565(whole.data(), 0, size, true);
      for (int y = 0; y < size; y += 20) P.render565(strips.data() + y * size, y, y + 20 > size ? size - y : 20, true);
      CHECK(!memcmp(whole.data(), strips.data(), size * size * 2), "strips differ at %d px, pet %d", size, i);
      for (int k = 0; k < 64; k++) CHECK(whole[size * size + k] == 0xBEEF, "drew past the end");
      long lit = 0, out = 0; int top, end; P.rows(top, end);
      for (int y = 0; y < size; y++) for (int x = 0; x < size; x++) if (whole[y * size + x]) { lit++; if (y < top || y >= end) out++; }
      CHECK(lit > size * size / 200, "pet %d is invisible (%ld px)", i, lit);
      CHECK(out == 0, "pet %d drew %ld px outside the rows it promised", i, out);
    }
  }

  // ── a shake seen by the camera ──
  auto watch = [](int kind) {             // 0 still, 1 shaken, 2 someone walks past, 3 a lamp, 4 a dark room shaken
    ShakeEye e; Rng r(5); int hits = 0;
    for (int f = 0; f < 60; f++) {
      uint8_t q[64];
      for (int i = 0; i < 64; i++) {
        const float x = i % 8, y = i / 8, s = kind == 1 || kind == 4 ? f * 2.1f : 0;
        float v = 110 + 70 * std::sin(x * 1.3f + s) * std::cos(y * 0.9f + s * 0.7f);
        if (kind == 4) v = v * 0.35f;
        if (kind == 2 && std::fabs(x - f % 12) < 1.6f) v = 30;
        if (kind == 3 && f > 30) v += 50;
        q[i] = (uint8_t)std::fmin(255, std::fmax(0, v + r.range(-2, 2)));
      }
      hits += e.feed(q, 160);
    }
    return hits;
  };
  CHECK(watch(0) == 0, "felt a shake while lying still");
  CHECK(watch(1) >= 2 && watch(1) <= 4, "ten seconds of shaking felt %d times", watch(1));
  CHECK(watch(2) == 0, "someone walking past felt like a shake");
  CHECK(watch(3) == 0, "a lamp felt like a shake");
  CHECK(watch(4) >= 1, "didn't feel a shake in a dim room");

  // ── behaviour ──
  Senses calm; calm.hasMotion = true;
  P.begin(defaultDna(), 3); run(P, calm, 5);
  CHECK(P.reaction() == RE_NOTHING, "calm pet is doing '%s'", reactionName(P.reaction()));
  run(P, calm, 200); CHECK(P.asleep(), "should be asleep after three minutes alone");
  Senses loud = calm; loud.loud = 0.9f; run(P, loud, 0.2f);
  CHECK(P.reaction() == RE_STARTLED, "a loud noise should startle him, got '%s'", reactionName(P.reaction()));
  run(P, calm, 1); CHECK(!P.asleep(), "a loud noise should wake him");

  P.begin(defaultDna(), 3); run(P, calm, 2);
  for (int i = 0; i < 40; i++) { Senses s = calm; s.ax = i & 1 ? 2.2f : -2.2f; s.ay = i & 2 ? 1 : -1; P.update(s, 33); }
  CHECK(P.reaction() == RE_DIZZY, "shaking should make him dizzy, got '%s'", reactionName(P.reaction()));

  // hanging upside down from a keyring is normal, not "tilted for ever"
  P.begin(defaultDna(), 3); Senses hang = calm; hang.ay = -1; hang.az = 0; run(P, calm, 2); run(P, hang, 200);
  CHECK(P.asleep(), "should still fall asleep hanging from a bag");

  P.begin(defaultDna(), 3); run(P, calm, 2);
  { Senses s = calm; s.touch = true; run(P, s, 0.1f); run(P, calm, 0.1f); }
  CHECK(P.reaction() == RE_WINK, "a poke gives '%s'", reactionName(P.reaction()));
  run(P, calm, 4);
  for (int i = 0; i < 20; i++) { Senses s = calm; s.touch = true; s.tx = sinf(i * 0.6f) * 0.6f; P.update(s, 33); }
  CHECK(P.reaction() == RE_LOVE, "petting gives '%s'", reactionName(P.reaction()));

  auto pokesUntilAngry = [&](int temper) { Dna t = defaultDna(); t.trait[TR_TEMPER] = temper; P.begin(t, 3); run(P, calm, 1);
    for (int n = 1; n < 60; n++) { P.trigger(EV_TAP); if (P.reaction() == RE_ANGRY) return n; run(P, calm, 0.4f); } return 60; };
  CHECK(pokesUntilAngry(15) < pokesUntilAngry(0), "a hot temper should snap sooner (%d vs %d)", pokesUntilAngry(15), pokesUntilAngry(0));

  P.begin(defaultDna(), 3); run(P, calm, 2);
  { Senses s = calm; s.face = true; s.fx = 0.8f; run(P, s, 0.2f); CHECK(P.reaction() == RE_HAPPY, "a face gives '%s'", reactionName(P.reaction())); }
  for (int g = EV_LIKE; g <= EV_ONE; g++) {
    P.begin(defaultDna(), 3); run(P, calm, 1); Senses s = calm; s.gesture = g;
    P.update(s, 33); CHECK(P.reaction() == RE_NOTHING, "one frame of a gesture is not enough");
    run(P, s, 0.3f); CHECK(P.reaction() == P.dna().react[g], "%s gives '%s'", eventName(g), reactionName(P.reaction()));
  }
  P.begin(defaultDna(), 3); run(P, calm, 1); P.meet(rollDna(9));
  CHECK(P.wearingFriend() && P.reaction() == P.dna().react[EV_PEER], "meeting someone gives '%s'", reactionName(P.reaction()));
  CHECK(same(P.dna(), defaultDna()), "meeting someone must never overwrite who he is");
  run(P, calm, 601, 100); CHECK(!P.wearingFriend(), "the souvenir should fade after ten minutes");

  Senses cold = calm; cold.hasTemp = true; cold.tempC = 3; P.begin(defaultDna(), 3); run(P, cold, 0.2f);
  CHECK(P.reaction() == RE_SHIVER, "cold gives '%s'", reactionName(P.reaction()));

  // ── a week of nonsense: nothing may blow up ──
  Rng r(99); std::vector<uint32_t> px(240 * 240);
  P.begin(rollDna(1), 5);
  for (int i = 0; i < 60000; i++) {
    Senses s; s.hasMotion = r.below(9); s.ax = r.range(-8, 8); s.ay = r.range(-8, 8); s.az = r.range(-8, 8); s.loud = r.unit();
    s.hasTemp = r.below(2); s.tempC = r.range(-40, 80); s.touch = r.below(2); s.tx = r.range(-1, 1); s.ty = r.range(-1, 1);
    s.face = r.below(2); s.fx = r.range(-1, 1); s.fy = r.range(-1, 1); s.gesture = r.below(14); s.battery = r.range(-1, 1);
    if (r.below(200) == 0) P.setDna(rollDna(r.next()));
    if (r.below(50) == 0) P.react((Reaction)r.below(RE_COUNT), r.range(0, 2));
    P.update(s, r.below(250));
    if (i % 20 == 0) { P.prepare(240); P.renderRGBA(px.data(), 0, 240); }
    CHECK(P.joy() >= 0 && P.joy() <= 1 && !std::isnan(P.joy()), "joy is %f", P.joy());
  }
  printf("%d checks, %d failed\n", checks, fails);
  return fails != 0;
}
