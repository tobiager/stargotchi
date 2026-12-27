// Tests for the engine. Run them with tools/test.sh
#include "stargotchi/cool.h"
#include "stargotchi/pet.h"
#include "stargotchi/power.h"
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
    CHECK((c.face == a.face || c.face == b.face) && (c.palette == a.palette || c.palette == b.palette) && (c.wear == a.wear || c.wear == b.wear) && (c.head == a.head || c.head == b.head), "a child took a look from neither parent");
  }

  // ── the 30,720 looks ──
  for (uint32_t i = 0; i < NUM_LOOKS; i++) { const Dna q = lookDna(i); Dna e; uint8_t b[DNA_BYTES]; packDna(q, b); CHECK(lookOf(q) == (int32_t)i && unpackDna(b, e) && lookOf(e) == (int32_t)i, "look %u comes back as %d", i, lookOf(q)); }
  { int r[5] = {}, odd = 0; const int N = 200000; double first = 0;
    for (int i = 0; i < N; i++) { const Dna q = rollDna(i * 7919u); r[rarity(q)]++; odd += lookOf(q) < 0; first += lookOf(q) == 256; }
    CHECK(odd == 0, "%d newborns have a look that isn't in the gallery", odd);
    CHECK(std::fabs(first / N * lookOdds(256) - 1) < 0.35, "look 256 should be one in %u, came up %.0f times in %d", lookOdds(256), first, N);
    const float want[4] = {0.55f, 0.30f, 0.13f, 0.02f};
    for (int k = 0; k < 4; k++) CHECK(std::fabs(r[k] / (float)N - want[k]) < 0.03f, "rarity %d comes up %.3f of the time, should be %.2f", k, r[k] / (float)N, want[k]);
    Dna q = rollDna(4); q.palette = 0; q.body = 0x123; CHECK(odds(q) == 0 && rarity(q) == 4, "colours of your own make him one of a kind"); }

  // ── drawing: strips and whole frames must match, and nothing may leave the buffer ──
  for (int size : {240, 360, 466}) {
    std::vector<uint16_t> whole(size * size + 64, 0xBEEF), strips(size * size + 64, 0xBEEF);
    for (int i = 0; i < 90; i++) {
      Dna look = rollDna(i * 7 + size);     // and everything he can wear at least once, on a plain or a coloured background
      look.face = i % NUM_FACES; look.palette = i % (NUM_PALETTES + 1); look.pupil = i * 3 & 15; look.finish = i * 5 & 15; look.shine = i & 7;
      look.wear = i * 11 & 15; look.head = i * 13 & 15; look.brow = i / 4 & 7; look.cheek = i / 2 & 7; look.mouth = i * 9 & 15; look.trim = i & 1 ? 0xF0A : 0;
      P.begin(look, i + 1); Senses s; s.battery = 0.4f; run(P, s, 0.8f);
      if (i & 1) P.react((Reaction)(i / 2 % RE_COUNT)); else P.playFx((Fx)(i / 2 % FX_COUNT)); run(P, s, 0.1f * (i % 23));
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
  CHECK(!P.lentEyes(), "he keeps his own eyes while they say hello"); run(P, calm, 6); CHECK(P.lentEyes() && same(P.dna(), defaultDna()), "then they swap faces, and he is still himself");
  run(P, calm, 14); CHECK(!P.lentEyes() && P.wearingFriend(), "he gives the eyes back and keeps a touch of colour");
  run(P, calm, 601, 100); CHECK(!P.wearingFriend(), "the souvenir should fade after ten minutes");

  { P.begin(defaultDna(), 3); Senses low = calm; low.battery = 0.5f; run(P, low, 5); CHECK(P.reaction() == RE_NOTHING, "half a battery is nothing to complain about");
    low.battery = 0.1f; run(P, low, 3.2f); CHECK(P.reaction() == RE_BATTERY, "a low battery gives '%s'", reactionName(P.reaction())); run(P, low, 200); CHECK(P.asleep(), "a hungry star should still fall asleep"); }

  // ── the cable, the dark, the noise, being hung by the feet ──
  { P.begin(defaultDna(), 3); Senses s = calm; s.battery = 0.42f; run(P, s, 3); CHECK(P.reaction() == RE_NOTHING, "calm");
    int top, end; P.prepare(240); P.rows(top, end); CHECK(end < 239, "no liquid while nobody asks");
    s.power = 1; run(P, s, 3); P.prepare(240); P.rows(top, end); CHECK(end == 240 && top < 140, "plugged in, the liquid stays");
    run(P, s, 240); CHECK(P.asleep(), "he falls asleep while he charges"); P.prepare(240); P.rows(top, end); CHECK(end == 240, "and the liquid is still there");
    s.power = 2; s.battery = 1; run(P, s, 0.2f); CHECK(P.reaction() == RE_PARTY, "a full battery gives '%s'", reactionName(P.reaction()));
    s.power = 0; run(P, s, 0.2f); CHECK(P.reaction() == RE_BATTERY, "unplugged he shows what he has"); run(P, s, 9); P.prepare(240); P.rows(top, end); CHECK(end < 239, "and it drains away"); }
  { P.begin(defaultDna(), 3); Senses s = calm; run(P, s, 1); s.touch = true; run(P, s, 1.3f); CHECK(P.reaction() == RE_BATTERY, "a finger held still gives '%s'", reactionName(P.reaction())); CHECK(P.touchedAgo() == 0, "he knows he's being touched"); }
  { P.begin(defaultDna(), 3); Senses s = calm; s.hasMotion = true; s.ay = 1; s.az = 0; run(P, s, 2); s.ay = -1; run(P, s, 2.0f); CHECK(P.reaction() == RE_SAD, "upside down gives '%s'", reactionName(P.reaction())); }
  { P.begin(defaultDna(), 3); Senses s = calm; s.light = 0.02f; run(P, s, 27); CHECK(P.dozing(), "in the dark he dozes off sooner"); s.light = 0.8f; run(P, s, 3); CHECK(!P.dozing(), "and the light wakes him"); }
  for (int g = SIGN_OK; g <= SIGN_FOUR; g++) { P.begin(defaultDna(), 3); run(P, calm, 1); Senses s = calm; s.gesture = g; run(P, s, 0.4f); CHECK(P.reaction() != RE_NOTHING || P.fx(), "sign %d does nothing", g); if (g == SIGN_FOUR) { run(P, calm, 9); CHECK(P.dozing(), "good night means good night"); P.trigger(EV_TAP); run(P, calm, 6); CHECK(!P.dozing(), "a poke ends the night"); } }
  { P.begin(defaultDna(), 3); P.showCode(123456, 2); run(P, calm, 0.1f); int top, end; P.prepare(466); P.rows(top, end); CHECK(top == 0 && end == 466, "the code takes the whole screen"); run(P, calm, 3); P.prepare(466); P.rows(top, end); CHECK(end < 465, "and goes away"); }

  { Cool c; CHECK(!c.feed(0, 50), "nothing to rest from"); CHECK(c.feed(1, 50) && !c.hot(), "charging: he rests"); CHECK(!c.feed(2, 50), "full: he wakes up"); CHECK(c.feed(0, 76) && c.feed(0, 70) && c.hot(), "hot, and until he has really cooled down"); CHECK(!c.feed(0, 61), "cool again"); CHECK(!c.feed(0, NAN) && c.feed(1, NAN), "without a thermometer the cable still counts"); }
  { PowerGuess g; Rng r(5); auto feed = [&](float from, float to, float secs, bool usb) { uint8_t st = 0; for (float t = 0; t < secs; t += 0.5f) st = g.feed(from + (to - from) * t / secs + r.range(-0.008f, 0.008f), 0.5f, usb); return st; };
    CHECK(feed(4.0f, 3.7f, 3600, false) == 0, "an hour of use is not a cable"); CHECK(feed(3.79f, 3.79f, 12, false) == 1, "a wall charger lifts the voltage at once"); CHECK(feed(3.79f, 4.19f, 5400, false) == 1, "he's still charging");
    CHECK(feed(4.20f, 4.20f, 900, false) == 2, "and then he's full"); CHECK(feed(4.10f, 4.09f, 20, false) == 0, "unplugged"); CHECK(feed(4.09f, 4.09f, 20, true) == 1, "a computer on the cable is enough");
    CHECK(feed(1, 1, 5, false) == 0, "no battery"); CHECK(PowerGuess::level(3.3f, false) == 0 && PowerGuess::level(4.2f, false) == 1 && PowerGuess::level(3.8f, false) > 0.4f && PowerGuess::level(3.8f, true) < PowerGuess::level(3.8f, false), "how full"); }
  // he wakes up with the cable already in: no jump to see. rate: volts an hour
  { auto rests = [&](float from, float rate, float secs, bool usb, float &when) { PowerGuess g; Rng r(8); int n = 0, on = 0; when = -1; for (float t = 0; t < secs; t++) { const uint8_t st = g.feed(from + rate * t / 3600 + 0.03f * expf(-t / 6) * (rate < 0) + r.range(-0.008f, 0.008f), 1, usb); if (st == 1 && when < 0) when = t; n++; on += st == 1 || g.wary(); } return (float)on / n; };
    float when, q = rests(3.35f, 1.2f, 1200, false, when); CHECK(q > 0.999f && when < 120, "flat and on a wall charger he rests %.2f of the time, sure after %.0f s", q, when);
    q = rests(3.52f, 0.7f, 1200, false, when); CHECK(q > 0.999f, "nearly flat and on a wall charger he rests %.2f of the time", q);
    q = rests(3.70f, 0.27f, 3600, false, when); CHECK(q > 0.85f && when > 0 && when < 480, "half full and on a wall charger he notices after %.0f s", when);
    q = rests(3.50f, -1.2f, 1200, false, when); CHECK(q < 0.12f && when < 0, "nearly flat and off the charger he rests %.2f of the time", q);
    q = rests(3.80f, -0.2f, 7200, false, when); CHECK(q == 0 && when < 0, "in use he rests %.2f of the time", q);
    PowerGuess g; Rng r(3); uint8_t st = 0; int on = 0; for (int t = 0; t < 5400; t++) { st = g.feed(3.80f - 0.16f * t / 3600 + (t > 600 ? 0.03f * (1 - expf(-(t - 600) / 150.0f)) : 0) + r.range(-0.008f, 0.008f), 1, false); on += st == 1; }
    CHECK(st == 0 && on < 900, "a battery that recovers when he dozes off passed for a charger during %d s", on); }

  Senses cold = calm; cold.hasTemp = true; cold.tempC = 3; P.begin(defaultDna(), 3); run(P, cold, 0.2f);
  CHECK(P.reaction() == RE_SHIVER, "cold gives '%s'", reactionName(P.reaction()));

  // ── walking: steady steps count, fidgeting doesn't, and a thousand is a party ──
  { auto bounce = [&](Pet &p, float hz, float g, float sec) { for (float t = 0; t < sec; t += 0.025f) { Senses s = calm; s.ay = 1 + g * sinf(6.2832f * hz * t); s.az = 0; p.update(s, 25); } };
    P.begin(defaultDna(), 3); bounce(P, 1.85f, 0.32f, 60);
    CHECK(P.steps.today > 95 && P.steps.today < 125, "a minute at 111 steps a minute counted %u", P.steps.today);
    P.begin(defaultDna(), 3); Rng q(4); for (int i = 0; i < 4000; i++) { Senses s = calm; s.ax = q.range(-0.05f, 0.05f); s.ay = (i / 37) % 9 == 0 ? q.range(-0.4f, 0.4f) : 0; P.update(s, 25); }
    CHECK(P.steps.total < 14, "fidgeting counted %u steps", P.steps.total);
    P.begin(defaultDna(), 3); P.tune.rareS = 0; bounce(P, 1.85f, 0.32f, 10); P.steps.today = 995; bool party = false; for (int i = 0; i < 12 && !party; i++) { bounce(P, 1.85f, 0.32f, 0.54f); party = P.fx() == FX_STARS && P.reaction() == RE_PARTY; }
    CHECK(party, "a thousand steps should bring both the party and the stars"); }

  // ── a sensor that says "not a number": he ignores it, and goes on ──
  { const float bad[3] = {NAN, INFINITY, -INFINITY}; P.begin(defaultDna(), 3); run(P, calm, 1); std::vector<uint32_t> is(120 * 120);
    for (float x : bad) { Senses s; s.hasMotion = s.hasTemp = s.touch = s.face = true; s.ax = s.ay = s.az = s.tempC = s.tx = s.ty = s.fx = s.fy = s.loud = s.battery = s.light = x; run(P, s, 0.5f); s = calm; s.ax = x; s.hasMotion = true; run(P, s, 0.5f); }
    run(P, calm, 6); P.prepare(120); P.renderRGBA(is.data(), 0, 120); int lit = 0; for (uint32_t c : is) lit += (c & 0xFFFFFF) != 0;
    CHECK(lit > 1500, "after nonsense from the sensors only %d pixels of his face are left", lit); }

  // ── a week of nonsense: nothing may blow up ──
  Rng r(99); std::vector<uint32_t> px(240 * 240);
  P.begin(rollDna(1), 5);
  for (int i = 0; i < 60000; i++) {
    Senses s; s.hasMotion = r.below(9); s.ax = r.range(-8, 8); s.ay = r.range(-8, 8); s.az = r.range(-8, 8); s.loud = r.unit();
    s.hasTemp = r.below(2); s.tempC = r.range(-40, 80); s.touch = r.below(2); s.tx = r.range(-1, 1); s.ty = r.range(-1, 1);
    s.face = r.below(2); s.fx = r.range(-1, 1); s.fy = r.range(-1, 1); s.gesture = r.below(28); s.battery = r.range(-1, 1); s.power = r.below(3); s.light = r.range(-1, 1);
    if (r.below(200) == 0) P.setDna(rollDna(r.next()));
    if (r.below(60) == 0) P.playFx((Fx)r.below(FX_COUNT), 3);
    if (r.below(50) == 0) P.react((Reaction)r.below(RE_COUNT), r.range(0, 2));
    P.update(s, r.below(250));
    if (i % 20 == 0) { P.prepare(240); P.renderRGBA(px.data(), 0, 240); }
    CHECK(P.joy() >= 0 && P.joy() <= 1 && !std::isnan(P.joy()), "joy is %f", P.joy());
  }
  printf("%d checks, %d failed\n", checks, fails);
  return fails != 0;
}
