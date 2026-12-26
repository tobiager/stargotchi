// Behaviour: turns senses into a pose. Every pose value is a spring, so nothing ever snaps.
#include "stargotchi/pet.h"
#include <math.h>
#include <string.h>

namespace sg {

static inline float clampf(float v, float a, float b) { return v < a ? a : v > b ? b : v; }
static inline float ease(float x) { x = clampf(x, 0, 1); return x * x * (3 - 2 * x); }
static inline float bump(float x, float a, float b, float c, float d) {   // up from a to b, down from c to d
  return x < b ? ease((x - a) / (b - a)) : 1 - ease((x - c) / (d - c));
}

enum { PK_STAR, PK_HEART, PK_SNOW, PK_TEAR, PK_Z, PK_SPARK, PK_NOTE };

//                          lookX lookY opL opR lid smile squash scale pupil x  y  roll shades blush tint look
static const float FREQ[P_COUNT] = {16, 16, 26, 26, 14, 14, 18, 12, 13, 15, 15, 13, 9, 6, 7, 9};
static const float DAMP[P_COUNT] = {.72f, .72f, .95f, .95f, .7f, .75f, .42f, .5f, .5f, .5f, .5f, .45f, .55f, 1, 1, .9f};
static const float REST[P_COUNT] = {0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1};
//                                  none dizzy shiver start happy love angry sad laugh wink party cool shy yawn curious batt
// How much of his resting look he keeps while something is going on: a sleepy one still jumps with his eyes wide open.
static const float KEEP[RE_COUNT] = {1, .3f, .5f, 0, .1f, .3f, 0, 0, 0, .3f, .2f, .7f, .3f, .6f, .2f, .5f};
static const float LENGTH[RE_COUNT] = {0, 3.4f, 3.0f, 1.5f, 2.6f, 3.4f, 3.0f, 3.8f, 2.4f, 1.0f, 4.4f, 4.0f, 3.0f, 2.8f, 2.4f, 4.6f};

void Pet::begin(const Dna &d, uint32_t seed) {
  *this = Pet();
  setDna(d);
  rng_ = Rng(seed);
  memcpy(p_, REST, sizeof p_);
  memcpy(t_, REST, sizeof t_);
  p_[P_OPENL] = p_[P_OPENR] = 0;      // he opens his eyes for the first time
  p_[P_SCALE] = 0.6f;
}

void Pet::wakeUp() {
  if (sleep_ > 0.5f) { v_[P_SQUASH] -= 4; napS_ = 0; }                   // whoever is woken up stays up
  idleS_ = 0;
}

float Pet::buzz() const {
  if (cur_ == RE_LOVE)   return 0.35f + 0.25f * sinf(time_ * 26);       // purring
  if (cur_ == RE_SHIVER) return 0.5f + 0.5f * sinf(time_ * 60);
  if (cur_ == RE_STARTLED && curT_ < 0.12f) return 1;
  if (cur_ == RE_LAUGH)  return sinf(time_ * 24) > 0.4f ? 0.6f : 0;
  return 0;
}

void Pet::react(Reaction r, float strength) {
  if (r == RE_NOTHING) return;
  wakeUp(); fx_ = FX_NONE;
  if (r == cur_) { strength_ = clampf(strength_ + 0.15f, 0, 1.4f); curT_ = curT_ > 0.5f ? 0.5f : curT_; again_ = true; return; }
  cur_ = r; curT_ = 0; curLen_ = LENGTH[r]; strength_ = strength; act_ = 0;
  switch (r) {
    case RE_HAPPY: case RE_LAUGH: case RE_PARTY: joy_ += 0.12f; break;
    case RE_LOVE:  joy_ += 0.2f; stress_ *= 0.5f; break;
    case RE_ANGRY: case RE_SAD: joy_ -= 0.18f; break;
    case RE_STARTLED: stress_ += 0.35f; v_[P_SCALE] += 3.5f; v_[P_Y] -= 260; break;
    default: break;
  }
  joy_ = clampf(joy_, 0, 1); stress_ = clampf(stress_, 0, 1);
}

void Pet::trigger(Event e) {
  if (e >= EV_COUNT || cool_[e] > 0) return;
  static const float COOL[EV_COUNT] = {1.2f, 0.25f, 0.6f, 1.5f, 14, 6, 2.5f, 2.5f, 2.5f, 2.5f, 2.5f, 8};
  cool_[e] = COOL[e];
  bool rough = e == EV_SHAKE || e == EV_TAP || e == EV_LOUD || e == EV_DISLIKE;
  if (rough) {
    // Everyone has a limit. With a hot temper it's about two pokes, with a cool one it's a dozen.
    anger_ += e == EV_SHAKE ? 1.6f : 1;
    if (anger_ > 2.0f + (15 - dna_.trait[TR_TEMPER]) * 0.7f) { anger_ *= 0.55f; cur_ = RE_NOTHING; react(RE_ANGRY, 1.2f); return; }
  } else if (anger_ > 0) anger_ -= 1.5f;
  float s = 1;
  if (e == EV_LOUD || e == EV_SHAKE) s = 1.25f - dna_.trait[TR_COURAGE] * 0.035f;
  if (e == EV_STROKE || e == EV_FACE || e == EV_PEER) s = 0.75f + dna_.trait[TR_AFFECTION] * 0.035f;
  react((Reaction)dna_.react[e], s);
}

void Pet::playFx(Fx f, float seconds) {
  if (f >= FX_COUNT) return;
  fx_ = f; fxT_ = 0; fxLen_ = seconds; act_ = 0;
  if (f) wakeUp();
}

void Pet::meet(const Dna &other) {
  friend_ = other; clampDna(friend_);
  friendMs_ = FRIEND_MS;
  gazeX_ = rng_.below(2) ? 0.9f : -0.9f; gazeY_ = 0; gazeIn_ = 2;
  cool_[EV_PEER] = 0;
  trigger(EV_PEER);
}

// A broken sensor (or a browser) can hand over "not a number", and one of those never leaves the averages below. What makes no sense wasn't felt.
static Senses sane(Senses s) {
  if (!isfinite(s.ax) || !isfinite(s.ay) || !isfinite(s.az)) s.hasMotion = false;
  if (!isfinite(s.tempC)) s.hasTemp = false;
  if (!isfinite(s.tx) || !isfinite(s.ty)) s.touch = false;
  if (!isfinite(s.fx) || !isfinite(s.fy)) s.face = false;
  if (!isfinite(s.loud)) s.loud = 0;
  if (!isfinite(s.battery)) s.battery = -1;
  if (!isfinite(s.light)) s.light = -1;
  return s;
}
void Pet::update(const Senses &felt, uint32_t dtMs) {
  const Senses s = sane(felt);
  if (dtMs > 200) dtMs = 200;
  now_ = s;
  const float dt = dtMs * 0.001f;
  time_ += dt; idleS_ += dt; battery_ = s.battery;
  if (time_ > 3600) time_ -= 3600;
  if (friendMs_ > 0) {                     // the faces change behind a blink
    const int32_t was = friendMs_; friendMs_ -= dtMs;
    const auto passes = [&](int32_t at) { return was > at + 110 && friendMs_ <= at + 110; };
    if ((passes(LEND_FROM) || passes(LEND_TO)) && !dozing()) blinkT_ = 0;
  }
  for (auto &c : cool_) if (c > 0) c -= dt;
  anger_ = clampf(anger_ - dt * 0.12f, 0, 99);
  stress_ = clampf(stress_ - dt * (0.02f + dna_.trait[TR_COURAGE] * 0.004f), 0, 1);
  joy_ += (0.55f - joy_) * dt * 0.01f;
  feelPower(s, dt);
  if (!power_ && battery_ >= 0 && battery_ < 0.15f && cur_ == RE_NOTHING && !fx_ && !dozing() && (lowIn_ -= dt) <= 0) {   // hungry: he says so once a minute, and still goes to sleep on time
    const float idle = idleS_; lowIn_ = 60; react(RE_BATTERY); idleS_ = idle;
  }

  // ── motion ──
  if (s.hasMotion) {
    if (!motionInit_) { lpx_ = restX_ = s.ax; lpy_ = restY_ = s.ay; lpz_ = s.az; motionInit_ = true; }
    const float k = clampf(dt * 6, 0, 1);
    lpx_ += (s.ax - lpx_) * k; lpy_ += (s.ay - lpy_) * k; lpz_ += (s.az - lpz_) * k;
    const float dx = s.ax - lpx_, dy = s.ay - lpy_, dz = s.az - lpz_;
    shake_ += (sqrtf(dx * dx + dy * dy + dz * dz) - shake_) * clampf(dt * 9, 0, 1);
    if (shake_ > tune.shakeG) { shakeS_ += dt; idleS_ = 0; } else shakeS_ = clampf(shakeS_ - dt * 2, 0, 9);
    if (shakeS_ > 0.35f) { trigger(EV_SHAKE); shakeS_ = 0; }
    if (const uint32_t n = steps.feed(dtMs, s.ax, s.ay, s.az, shake_ > tune.shakeG)) {
      idleS_ = 0; v_[P_Y] += 55; joy_ = clampf(joy_ + 0.002f * n, 0, 1);
      if (steps.today / 1000 != (steps.today - n) / 1000) { react(RE_PARTY); playFx(FX_STARS, 6); }      // another thousand: a party
    }
    // Lean is measured against how he usually hangs, so a keychain isn't "tilted" forever.
    const float r = clampf(dt / 6, 0, 1);
    restX_ += (lpx_ - restX_) * r; restY_ += (lpy_ - restY_) * r;
    leanX_ = clampf(lpx_ - restX_, -1, 1); leanY_ = clampf(lpy_ - restY_, -1, 1);
    if (fabsf(leanX_) + fabsf(leanY_) > 0.35f) idleS_ = 0;
    // Hanging by his feet, compared with how he usually hangs: he puts up with it for a second, then sulks. Once.
    if (fabsf(homeY_) < 0.4f && fabsf(lpy_) > 0.75f && !homed_) { homeY_ = lpy_; homed_ = true; }
    homeY_ += (lpy_ - homeY_) * clampf(dt / 90, 0, 1);
    if (lpy_ * homeY_ < -0.3f && fabsf(lpy_) > 0.75f && fabsf(lpz_) < 0.6f) { if (upside_ < 1.2f && (upside_ += dt) >= 1.2f) react(RE_SAD); } else upside_ = 0;
  } else leanX_ = leanY_ = 0;

  // ── touch: a quick press is a poke, moving your finger is petting, holding it still asks how his battery is ──
  touchAgo_ = s.touch ? 0 : touchAgo_ + dt;
  if (s.touch) {
    if (!touch_) { touch_ = true; touchS_ = travel_ = 0; stroked_ = held_ = false; }
    else travel_ += fabsf(s.tx - ltx_) + fabsf(s.ty - lty_);
    ltx_ = s.tx; lty_ = s.ty; touchS_ += dt; idleS_ = 0;
    if (travel_ > 0.7f) { trigger(EV_STROKE); stroked_ = true; travel_ = 0; }
    if (!stroked_ && !held_ && touchS_ > 1.1f && travel_ < 0.35f) { held_ = true; react(RE_BATTERY); }
  } else if (touch_) {
    touch_ = false;
    if (!stroked_ && touchS_ < 0.6f) { v_[P_SQUASH] += 3.5f; trigger(EV_TAP); }
  }

  if (s.loud > tune.loud) { idleS_ = 0; trigger(EV_LOUD); }
  // A loud place, and not just a bang: it gets on his nerves, unless parties are his thing.
  noise_ += (s.loud - noise_) * clampf(dt / 4, 0, 1);
  if (noise_ > tune.loud * 0.55f) { if (dna_.react[EV_LOUD] == RE_PARTY) joy_ = clampf(joy_ + dt * 0.03f, 0, 1); else stress_ = clampf(stress_ + dt * (0.16f - dna_.trait[TR_COURAGE] * 0.005f), 0, 1); }

  // ── light: in the dark his pupils open and he gets sleepy, and he squints when it comes back ──
  if (s.light >= 0) {
    if (s.light < 0.10f) dark_ = clampf(dark_ + dt, 0, 3); else if (s.light > 0.22f) { if (inDark_) { glare_ = 1.6f; idleS_ = 0; } dark_ = 0; }
    inDark_ = dark_ > 2.5f; if (inDark_) idleS_ += dt;
  } else { dark_ = 0; inDark_ = false; }
  if (glare_ > 0) glare_ -= dt;

  if (s.hasTemp) {
    if (s.tempC < tune.coldC) cold_ = true; else if (s.tempC > tune.coldC + 1.5f) cold_ = false;
    if (cold_ && !asleep()) trigger(EV_COLD);
  } else cold_ = false;

  // ── camera ──
  if (s.face) {
    if (!face_ && faceGone_ > 5) { trigger(EV_FACE); joy_ = clampf(joy_ + 0.05f, 0, 1); }
    face_ = true; faceGone_ = 0; idleS_ = 0;
  } else { face_ = false; faceGone_ += dt; }
  if (s.gesture < EV_COUNT) {
    gestS_ = s.gesture == gest_ ? gestS_ + dt : 0; gest_ = s.gesture; idleS_ = 0;
    if (gestS_ > 0.15f) trigger((Event)s.gesture);        // held for a moment, not a passing hand
  } else if (s.gesture >= SIGN_OK && s.gesture <= SIGN_FOUR) {
    gestS_ = s.gesture == gest_ ? gestS_ + dt : 0; gest_ = s.gesture; idleS_ = 0;
    if (gestS_ > 0.15f && gestS_ - dt <= 0.15f) switch (s.gesture) {
      case SIGN_OK:    react(RE_WINK); break;
      case SIGN_CALL:  react(RE_PARTY); break;
      case SIGN_THREE: playFx((Fx)(1 + rng_.below(FX_COUNT - 1))); break;             // surprise me
      default:         react(RE_YAWN); napS_ = 25; break;                              // good night
    }
  } else { gest_ = EV_COUNT; gestS_ = 0; }

  // ── falling asleep ──
  const float lazy = 1.7f - dna_.trait[TR_SLEEPY] * 0.09f;   // 1.7x .. 0.35x
  if (napS_ > 0 && cur_ == RE_NOTHING) { napS_ -= dt; if (idleS_ > 0.3f) idleS_ = fmaxf(idleS_, tune.sleepS * lazy + 1); }
  const float want = idleS_ > tune.sleepS * lazy ? 1 : idleS_ > tune.dozeS * lazy ? 0.5f : 0;
  sleep_ += clampf(want - sleep_, -dt * 3, dt * 0.35f);

  if (cur_ != RE_NOTHING && (curT_ += dt) > curLen_) { cur_ = RE_NOTHING; actIn_ = rng_.range(2, 4); }
  if (fx_ && (fxT_ += dt) > fxLen_) fx_ = FX_NONE;
  if (tune.rareS > 0 && (rareIn_ -= dt) <= 0) {
    rareIn_ = tune.rareS * rng_.range(0.6f, 1.4f);
    if (cur_ == RE_NOTHING && !fx_ && !dozing() && rng_.below(3) == 0) playFx((Fx)(1 + rng_.below(FX_ICE - 1)));
  }
  idle(dtMs);
  if (s.face && cur_ != RE_DIZZY) { gazeX_ = clampf(s.fx, -1, 1); gazeY_ = clampf(s.fy, -1, 1); gazeIn_ = 0.8f; }
  pose(curT_);
  if (glare_ > 0) { t_[P_OPENL] = t_[P_OPENR] = 0.28f; t_[P_PUPIL] = 0.6f; t_[P_LID] = 0.3f; }
  blink(dtMs);

  // ── springs ──
  int steps = 1 + (int)(dtMs / 9);
  const float h = dt / steps;
  for (int n = 0; n < steps; n++)
    for (int i = 0; i < P_COUNT; i++) {
      const float w = FREQ[i];
      v_[i] += ((t_[i] - p_[i]) * w * w - 2 * DAMP[i] * w * v_[i]) * h;
      p_[i] += v_[i] * h;
    }
  particles(dt);
}

// Being plugged in, being full, being unplugged. The liquid stays as long as the cable, and a moment after.
void Pet::feelPower(const Senses &s, float dt) {
  if (!powerInit_) { powerInit_ = true; power_ = s.power; if (power_) sayS_ = 4; }
  if (s.power != power_) {
    const uint8_t was = power_; power_ = s.power; slosh_ = 1; sayS_ = 4.5f;
    if (!was) { v_[P_SCALE] += 2.4f; const float idle = idleS_; react(power_ == 2 ? RE_HAPPY : RE_WINK); idleS_ = idle; }
    else if (power_ == 2) react(RE_PARTY);
    else if (!power_) react(RE_BATTERY);
  }
  if (sayS_ > 0) sayS_ -= dt;
  if (codeS_ > 0) { codeS_ -= dt; idleS_ = 0; }
  const bool on = power_ || cur_ == RE_BATTERY || sayS_ > 0;
  if (on && !tankOn_) { slosh_ = 1; if (tank_ < 0.02f) tankV_ = 0; }
  tankOn_ = on;
  const float want = on ? (battery_ < 0 ? 0 : power_ == 2 ? 1 : fmaxf(battery_, 0.04f)) : -0.03f;
  for (int i = 0; i < 4; i++) { const float h = dt / 4; tankV_ += ((want - tank_) * 14 - tankV_ * 6.2f) * h; tank_ += tankV_ * h; }
  if (tank_ < -0.02f) tank_ = -0.02f;
  slosh_ = clampf(slosh_ - dt * 0.45f + shake_ * dt * 2, 0, 1.6f);
}

// What he does when nobody is bothering him.
void Pet::idle(uint32_t dtMs) {
  const float dt = dtMs * 0.001f;
  const float energy = dna_.trait[TR_ENERGY] / 15.0f, curious = dna_.trait[TR_CURIOSITY] / 15.0f;
  gazeIn_ -= dt;
  if (gazeIn_ <= 0) {
    if (rng_.unit() < 0.45f) { gazeX_ = gazeY_ = 0; gazeIn_ = rng_.range(0.8f, 3.2f - energy); }
    else {
      const float reach = 0.35f + 0.6f * curious;
      gazeX_ = rng_.range(-reach, reach); gazeY_ = rng_.range(-reach, reach) * 0.7f;
      gazeIn_ = rng_.range(0.4f, 2.4f - energy);
    }
  }
  if (act_) { if ((actT_ += dt) > 2.2f) act_ = 0; return; }
  if (cur_ != RE_NOTHING || fx_ || dozing()) return;
  actIn_ -= dt;
  if (actIn_ <= 0) {
    actIn_ = rng_.range(5, 16 - 9 * energy); actT_ = 0;
    act_ = 1 + rng_.below(8);
    if (act_ == 8 && joy_ < 0.5f) act_ = 3;
  }
}

void Pet::showCode(uint32_t n, float seconds) { code_ = n % 1000000; codeS_ = seconds; wakeUp(); fx_ = FX_NONE; }

void Pet::pose(float t) {
  for (int i = 0; i < P_COUNT; i++) t_[i] = REST[i];
  const float T = time_;
  t_[P_LOOK] = KEEP[cur_];
  t_[P_LOOKX] = clampf(gazeX_ + leanX_ * 0.9f, -1.1f, 1.1f);
  t_[P_LOOKY] = clampf(gazeY_ + leanY_ * 0.7f, -1.1f, 1.1f);
  t_[P_Y] = sinf(T * 1.7f) * 1.6f;                                  // breathing
  t_[P_SCALE] = 1 + sinf(T * 1.7f + 0.6f) * 0.008f;
  if (joy_ > 0.7f) t_[P_SMILE] = (joy_ - 0.7f) * 1.1f;
  if (joy_ < 0.35f) t_[P_LID] = -(0.35f - joy_) * 1.4f;
  if (inDark_) t_[P_PUPIL] = 1.45f;
  if (tank_ > 0.05f && !asleep()) { t_[P_Y] = -13 + sinf(T * 1.9f) * 3; t_[P_ROLL] = sinf(T * 1.3f) * 0.035f; }                          // he floats
  if (stress_ > 0.3f) { t_[P_PUPIL] = 1 - stress_ * 0.35f; t_[P_X] += sinf(T * 23) * stress_ * 1.4f; }
  if (cold_) { tint_ = 0x4FA8FF; t_[P_TINT] = 0.62f; t_[P_OPENL] = t_[P_OPENR] = 0.72f; }

  if (steps.walking() && cur_ == RE_NOTHING) { t_[P_SMILE] = 0.35f; t_[P_LOOKX] = sinf(T * 1.1f) * 0.4f; t_[P_LOOKY] = -0.2f; }

  // the face that goes with each rare effect
  if (fx_ && cur_ == RE_NOTHING) {
    t_[P_LOOK] = 0; t_[P_LOOKX] *= 0.4f; t_[P_LOOKY] *= 0.4f; t_[P_SMILE] = 0; t_[P_LID] = 0;
    switch (fx_) {
      case FX_RAINBOW: t_[P_SMILE] = 0.45f; t_[P_PUPIL] = 1.2f; break;
      case FX_HEARTS: case FX_HEARTBEAT: t_[P_BLUSH] = 0.8f; t_[P_SMILE] = 0.2f; break;
      case FX_STARS: t_[P_SCALE] = 1.05f; t_[P_Y] = -fabsf(sinf(T * 5)) * 6; break;
      case FX_GLITCH: case FX_RGB: case FX_STATIC: t_[P_X] = sinf(T * 41) * 1.6f; break;
      case FX_HYPNO: case FX_LOADING: case FX_GALAXY: t_[P_LOOKX] = t_[P_LOOKY] = 0; t_[P_OPENL] = t_[P_OPENR] = 1.05f; break;
      case FX_DERP: t_[P_LOOKX] = 0; t_[P_LOOKY] = -0.2f; t_[P_ROLL] = sinf(T * 3) * 0.06f; break;
      case FX_CRY: t_[P_LID] = -0.8f; t_[P_LOOKY] = 0.4f; t_[P_PUPIL] = 1.25f; break;
      case FX_LAUGH: t_[P_SMILE] = 1.05f; t_[P_Y] = sinf(T * 22) * 5; break;
      case FX_SHOCKED: t_[P_PUPIL] = 0.45f; t_[P_OPENL] = t_[P_OPENR] = 1.12f; t_[P_LOOKX] = t_[P_LOOKY] = 0; break;
      case FX_DISCO: t_[P_ROLL] = sinf(T * 7) * 0.1f; t_[P_Y] = -fabsf(sinf(T * 7)) * 7; break;
      default: break;
    }
  }

  // little idle habits
  if (act_) {
    const float a = actT_ / 2.2f;
    switch (act_) {
      case 1: t_[P_LOOKX] = a < 0.4f ? -0.95f : a < 0.8f ? 0.95f : 0; break;                       // checks both sides
      case 2: t_[P_OPENL] = t_[P_OPENR] = 0.42f; t_[P_LOOKX] = sinf(a * 6.3f) * 0.7f; break;        // suspicious
      case 3: t_[P_ROLL] = 0.16f * bump(a, 0, 0.2f, 0.7f, 1); t_[P_PUPIL] = 1.15f; break;           // tilts his head
      case 4: t_[P_Y] += sinf(a * 25) * 5 * (1 - a); t_[P_SMILE] = 0.45f; break;                    // hums and bounces
      case 5: t_[P_LOOKY] = -0.9f; t_[P_LOOKX] = 0.25f; t_[P_SCALE] = 1.03f; break;                 // daydreams
      case 6: t_[P_SQUASH] = bump(a, 0, 0.35f, 0.45f, 0.8f) * -0.16f; t_[P_OPENL] = t_[P_OPENR] = a < 0.45f ? 0.25f : 1.05f; break;  // stretches
      case 7: t_[P_LOOKX] = sinf(a * 12.6f) * 0.7f; t_[P_LOOKY] = -cosf(a * 12.6f) * 0.55f; break;  // follows a fly
      case 8: t_[P_OPENR] = a < 0.35f ? 0 : 1; t_[P_SMILE] = 0.4f; break;                           // winks at nobody
    }
  }

  if (sleep_ > 0.02f && cur_ == RE_NOTHING) {
    const float nod = sleep_ < 0.9f ? fabsf(sinf(T * 0.7f)) : 1;
    const float o = 1 - clampf(sleep_ * 1.15f, 0, 1) * (0.55f + 0.45f * nod);
    t_[P_OPENL] = t_[P_OPENR] = o; t_[P_LOOKX] *= 1 - sleep_; t_[P_LOOKY] = 0.5f * sleep_;
    t_[P_Y] = 6 * sleep_ + sinf(T * 1.1f) * 3; t_[P_SMILE] = 0;
    if (asleep() && rng_.unit() < 0.012f) emit(PK_Z, 34, -34, 9, -15, 3.2f, 9, 0xFFFFFF);
  }

  const float q = curLen_ > 0 ? t / curLen_ : 0;
  const float on = clampf((curLen_ - t) * 3, 0, 1) * strength_;
  switch (cur_) {
    case RE_DIZZY: {
      const float a = T * 9, r = 0.85f * on;
      t_[P_LOOKX] = cosf(a) * r; t_[P_LOOKY] = sinf(a) * r;
      t_[P_ROLL] = sinf(T * 5) * 0.2f * on; t_[P_X] = sinf(T * 5) * 7 * on;
      t_[P_OPENL] = 1; t_[P_OPENR] = 0.8f; t_[P_PUPIL] = 0.95f;
      if (rng_.unit() < 0.12f) emit(PK_STAR, rng_.range(-70, 70), -66, rng_.range(-14, 14), rng_.range(-10, 14), 0.9f, 6, 0xFFE14D);
      break; }
    case RE_SHIVER:
      tint_ = 0x4FA8FF; t_[P_TINT] = 0.55f * on; t_[P_X] = sinf(T * 62) * 4.5f * on;
      t_[P_OPENL] = t_[P_OPENR] = 0.55f; t_[P_LID] = -0.35f; t_[P_SCALE] = 0.92f; t_[P_LOOKY] = 0.2f;
      if (rng_.unit() < 0.10f) emit(PK_SNOW, rng_.range(-85, 85), -100, rng_.range(-6, 6), 34, 3, rng_.range(4, 7), 0xDFF3FF);
      break;
    case RE_STARTLED:
      t_[P_OPENL] = t_[P_OPENR] = 1.12f; t_[P_PUPIL] = 0.48f; t_[P_SCALE] = 1.08f * strength_; t_[P_SQUASH] = -0.08f;
      t_[P_LOOKX] = t_[P_LOOKY] = 0; t_[P_X] = sinf(T * 48) * 1.5f;
      if (strength_ > 1) t_[P_Y] = 8;                               // ducks
      break;
    case RE_HAPPY:
      t_[P_SMILE] = 1; t_[P_Y] = -fabsf(sinf(t * 7.5f)) * 13 * on; t_[P_BLUSH] = 0.6f; t_[P_LOOKX] *= 0.4f; t_[P_LOOKY] = 0;
      break;
    case RE_LOVE:
      t_[P_PUPIL] = 1.32f + sinf(T * 9) * 0.12f; t_[P_BLUSH] = 1; t_[P_SMILE] = 0.18f; t_[P_ROLL] = sinf(T * 2.4f) * 0.07f;
      if (rng_.unit() < 0.09f) emit(PK_HEART, rng_.range(-75, 75), 70, rng_.range(-8, 8), -42, 2.2f, rng_.range(6, 10), 0xFF4D79);
      break;
    case RE_ANGRY:
      tint_ = 0xFF2A1F; t_[P_TINT] = 0.8f * on; t_[P_LID] = 0.75f * on; t_[P_OPENL] = t_[P_OPENR] = 0.74f; t_[P_PUPIL] = 0.75f;
      t_[P_X] = sinf(T * 40) * 2.2f * clampf(1 - q * 1.5f, 0, 1); t_[P_LOOKX] = 0; t_[P_LOOKY] = 0.1f; t_[P_SQUASH] = 0.06f;
      break;
    case RE_SAD:
      t_[P_LID] = -0.75f * on; t_[P_OPENL] = t_[P_OPENR] = 0.78f; t_[P_LOOKY] = 0.75f; t_[P_LOOKX] = 0; t_[P_Y] = 9; t_[P_PUPIL] = 1.2f;
      if (t > 0.8f && rng_.unit() < 0.05f) emit(PK_TEAR, rng_.below(2) ? 44 : -44, 34, 0, 26, 1.5f, 7, 0x6FC8FF);
      break;
    case RE_LAUGH:
      t_[P_SMILE] = 1.05f; t_[P_Y] = sinf(T * 24) * 6 * on; t_[P_SQUASH] = sinf(T * 24) * 0.05f; t_[P_BLUSH] = 0.4f; t_[P_LOOKY] = -0.2f;
      break;
    case RE_WINK:
      t_[P_OPENR] = t > 0.12f && t < 0.55f ? 0 : 1; t_[P_SMILE] = 0.35f; t_[P_ROLL] = -0.08f; t_[P_LOOKX] = 0; t_[P_LOOKY] = 0;
      if (t > 0.28f && t < 0.34f) emit(PK_SPARK, 78, -40, 16, -18, 0.8f, 9, 0xFFFFFF);
      break;
    case RE_PARTY:
      t_[P_ROLL] = sinf(T * 7) * 0.16f * on; t_[P_X] = sinf(T * 7) * 10 * on; t_[P_Y] = -fabsf(sinf(T * 7)) * 10 * on;
      t_[P_SMILE] = sinf(T * 3.5f) > 0 ? 0.8f : 0.1f; t_[P_PUPIL] = 1.2f;
      if (rng_.unit() < 0.3f) {
        static const uint32_t C[] = {0xFF4D79, 0xFFE14D, 0x3EF2B5, 0x5FA8FF, 0xC48BFF};
        emit(rng_.below(2) ? PK_STAR : PK_SPARK, rng_.range(-95, 95), -95, rng_.range(-10, 10), rng_.range(50, 90), 2, rng_.range(5, 9), C[rng_.below(5)]);
      }
      break;
    case RE_COOL:
      t_[P_SHADES] = t < curLen_ - 0.6f ? 1 : 0; t_[P_Y] = t > 0.7f ? sinf((t - 0.7f) * 6) * 4 : -4; t_[P_LOOKX] = 0; t_[P_LOOKY] = 0;
      if (t > 0.62f && t < 0.68f) emit(PK_SPARK, 58, -26, 0, 0, 0.7f, 12, 0xFFFFFF);
      break;
    case RE_SHY:
      t_[P_BLUSH] = 1.2f; t_[P_LOOKX] = q < 0.72f ? 0.85f : 0; t_[P_LOOKY] = q < 0.72f ? 0.65f : 0; t_[P_OPENL] = t_[P_OPENR] = q < 0.72f ? 0.6f : 0.9f;
      t_[P_SCALE] = 0.93f; t_[P_LID] = -0.2f; t_[P_ROLL] = 0.07f;
      break;
    case RE_YAWN: {
      const float y = bump(q, 0.1f, 0.4f, 0.6f, 0.85f);
      t_[P_OPENL] = t_[P_OPENR] = 1 - y * 0.95f; t_[P_SQUASH] = -0.15f * y; t_[P_Y] = -7 * y + (q > 0.85f ? 4 : 0); t_[P_LOOKY] = -0.3f * y;
      break; }
    case RE_CURIOUS:
      t_[P_ROLL] = 0.17f; t_[P_PUPIL] = 1.3f; t_[P_OPENL] = 1.08f; t_[P_OPENR] = 0.9f; t_[P_SCALE] = 1.06f; t_[P_LOOKX] = sinf(t * 3) * 0.6f; t_[P_LOOKY] = -0.2f;
      break;
    case RE_BATTERY: {                                             // he looks down at it, then at you, and has an opinion
      t_[P_LOOKY] = q < 0.45f ? 0.75f : 0; t_[P_LOOKX] = 0;
      if (battery_ >= 0 && q > 0.45f) { if (battery_ > 0.6f) t_[P_SMILE] = 0.55f; else if (battery_ < 0.2f) { t_[P_LID] = -0.75f; t_[P_OPENL] = t_[P_OPENR] = 0.75f; } }
      break; }
    default: break;
  }
}

void Pet::blink(uint32_t dtMs) {
  const float dt = dtMs * 0.001f;
  if (blinkT_ >= 0) {
    blinkT_ += dt;
    if (blinkT_ < 0.10f) { t_[P_OPENL] = t_[P_OPENR] = 0; }
    else {
      const bool twice = again_; again_ = false;
      blinkT_ = -1; blinkIn_ = twice || rng_.below(6) == 0 ? 0.16f : rng_.range(1.6f, 5.5f);
    }
    return;
  }
  if (dozing() || cur_ == RE_WINK || cur_ == RE_YAWN || cur_ == RE_STARTLED || p_[P_SMILE] > 0.6f) return;
  blinkIn_ -= dt;
  if (blinkIn_ <= 0) blinkT_ = 0;
}

void Pet::emit(uint8_t kind, float x, float y, float vx, float vy, float life, float size, uint32_t color) {
  for (auto &q : part_) if (q.life <= 0) { q = {x, y, vx, vy, life, life, size, kind, color}; return; }
}

void Pet::particles(float dt) {
  for (auto &q : part_) if (q.life > 0) {
    q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.kind == PK_TEAR) q.vy += 90 * dt;
    if (q.kind == PK_HEART || q.kind == PK_Z) q.x += sinf(q.life * 5) * 10 * dt;
  }
}

#define NAMES(fn, mask, ...) const char *fn(int i) { static const char *N[] = {__VA_ARGS__}; return N[i & mask]; }
NAMES(pupilName, 15, "auto","dot","big","slit","donut","plus","star","moon","heart","toon","gem","spark","goat","pixel","clover","none")
NAMES(finishName, 15, "solid","glow","ring","split","stripes","sparkle","holo","pixels","target","hollow","plasma","rays","swirl","checker","comic","iris")
NAMES(shineName, 7, "auto","none","bubble","window","crescent","star","double","heart")
NAMES(wearName, 15, "none","lashes","eyeliner","glasses","square","shades","monocle","patch","scar","hearts","stars","visor","bandaid","goggles","mask","cinema")
NAMES(headName, 15, "none","halo","horns","cat","bunny","crown","antenna","bow","flower","party","cap","beanie","unicorn","sprout","flame","headphones")
NAMES(browName, 7, "none","soft","thick","angry","worried","raised","flat","notched")
NAMES(cheekName, 7, "none","blush","freckles","hearts","stars","whiskers","tear","lines")
NAMES(mouthName, 15, "none","smile","cat","fang","open","tongue","grin","oh","flat","wobble","smirk","frown","beak","moustache","kiss","stitches")
NAMES(reactionName, 15, "nothing","dizzy","shiver","startled","happy","love","angry","sad","laugh","wink","party","cool","shy","yawn","curious","battery")
const char *eventName(int i) { static const char *N[] = {"shake","tap","stroke","loud","cold","face","like","dislike","palm","peace","one","peer"}; return i >= 0 && i < EV_COUNT ? N[i] : "?"; }
#undef NAMES
}  // namespace sg
