// Is he plugged in? Boards with a power chip just say so. The Round Display only lets us read the battery's
// voltage, so this works it out: a charger lifts it at once, and taking it away drops it at once, while
// using or filling a battery only moves it slowly.
// Two cases have no jump to see, because the cable was there before he woke up. If he wakes up nearly flat he takes
// it for granted that he is charging, and rests, until the voltage says otherwise. And whatever the hour, a voltage
// that climbs minute after minute can only be a charger.
#pragma once
#include <stdint.h>

namespace sg {

class PowerGuess {
 public:
  /** volts of the battery every so many seconds. usb: a computer is talking on the cable. Gives 0 battery, 1 charging, 2 full. */
  uint8_t feed(float volts, float dt, bool usb) {
    if (volts < 2.8f) { started_ = false; return state_ = 0; }                       // switched off, or no battery
    if (!started_) { started_ = true; fast_ = slow_ = mid_ = volts; plugged_ = usb || volts > 4.23f; full_ = age_ = 0; settle_ = 3; wary_ = !plugged_ && volts < LOW; climbs_ = 0; guessed_ = false; sum_ = n_ = clock_ = minute_ = 0; }
    fast_ += (volts - fast_) * k(dt, 0.8f); slow_ += (volts - slow_) * k(dt, 12);
    if (settle_ > 0) settle_ -= dt;
    else if (!plugged_ && fast_ - slow_ > JUMP) { plugged_ = true; guessed_ = false; slow_ = fast_; settle_ = 3; }
    else if (plugged_ && !usb && slow_ - fast_ > JUMP) { plugged_ = false; slow_ = fast_; settle_ = 3; }
    if (usb) plugged_ = true;
    drift(volts, dt);
    if (plugged_ && fast_ > 4.17f) full_ += dt; else if (fast_ < 4.12f) full_ = 0;     // at the top for ten minutes: the charger has let go
    return state_ = !plugged_ ? 0 : full_ > 600 ? 2 : 1;
  }
  uint8_t state() const { return state_; }
  /** He woke up nearly flat and can't tell yet if it is on a charger: better to rest as if it were. */
  bool wary() const { return wary_; }
  /** How full it is. A charger makes the voltage read high, so that part is taken off. */
  static float level(float volts, bool charging) {
    static const float V[] = {3.30f, 3.55f, 3.68f, 3.74f, 3.79f, 3.86f, 3.95f, 4.05f, 4.16f}, P[] = {0, 0.05f, 0.15f, 0.30f, 0.45f, 0.60f, 0.75f, 0.88f, 1};
    if (charging) volts -= 0.06f * (volts < 4.1f ? 1 : (4.2f - volts) * 10 < 0 ? 0 : (4.2f - volts) * 10);
    if (volts <= V[0]) return 0;
    for (int i = 1; i < 9; i++) if (volts < V[i]) return P[i - 1] + (P[i] - P[i - 1]) * (volts - V[i - 1]) / (V[i] - V[i - 1]);
    return 1;
  }
 private:
  void supposed() { plugged_ = guessed_ = true; top_ = 0; slow_ = fast_; settle_ = 3; }
  static constexpr float JUMP = 0.045f, LOW = 3.60f, SURE = 0.010f;
  void drift(float volts, float dt) {
    mid_ += (volts - mid_) * k(dt, 8); age_ += dt;
    if (plugged_) wary_ = false;
    if (wary_) {                                                                      // nearly flat, a battery moves fast: a minute is enough
      if (age_ < 20) ref_ = mid_;                                                     // let it settle after switching on
      else if (mid_ > ref_ + SURE) { wary_ = false; supposed(); }
      else if (mid_ < ref_ - SURE) wary_ = false;
    }
    sum_ += volts; n_++; clock_ += dt;
    if (clock_ < 60) return;
    const float now = sum_ / n_, up = minute_ ? now - minute_ : 0; sum_ = n_ = clock_ = 0;
    if (up >= 0.002f && up < 0.06f) { climbs_++; climbed_ = climbs_ == 1 ? up : climbed_ + up; } else climbs_ = 0;
    minute_ = now;
    if (!plugged_ && climbs_ >= 4 && climbed_ >= 0.012f) supposed();
    if (guessed_ && plugged_) { if (now > top_) top_ = now; else if (now < top_ - 0.012f && now < 4.1f) plugged_ = guessed_ = false; }   // it only looked like it
  }
  static float k(float dt, float tau) { const float v = dt / tau; return v > 1 ? 1 : v; }
  float fast_ = 0, slow_ = 0, settle_ = 0, full_ = 0, mid_ = 0, ref_ = 0, age_ = 0, sum_ = 0, n_ = 0, clock_ = 0, minute_ = 0, climbed_ = 0, top_ = 0; int climbs_ = 0; bool started_ = false, plugged_ = false, wary_ = false, guessed_ = false; uint8_t state_ = 0;
};

}  // namespace sg
