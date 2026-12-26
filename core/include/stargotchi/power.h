// Is he plugged in? Boards with a power chip just say so. The Round Display only lets us read the battery's
// voltage, so this works it out: a charger lifts it at once, and taking it away drops it at once, while
// using or filling a battery only moves it slowly.
#pragma once
#include <stdint.h>

namespace sg {

class PowerGuess {
 public:
  /** volts of the battery every so many seconds. usb: a computer is talking on the cable. Gives 0 battery, 1 charging, 2 full. */
  uint8_t feed(float volts, float dt, bool usb) {
    if (volts < 2.8f) { started_ = false; return state_ = 0; }                       // switched off, or no battery
    if (!started_) { started_ = true; fast_ = slow_ = volts; plugged_ = usb || volts > 4.23f; full_ = 0; settle_ = 3; }
    fast_ += (volts - fast_) * k(dt, 0.8f); slow_ += (volts - slow_) * k(dt, 12);
    if (settle_ > 0) settle_ -= dt;
    else if (!plugged_ && fast_ - slow_ > JUMP) { plugged_ = true; slow_ = fast_; settle_ = 3; }
    else if (plugged_ && !usb && slow_ - fast_ > JUMP) { plugged_ = false; slow_ = fast_; settle_ = 3; }
    if (usb) plugged_ = true;
    if (plugged_ && fast_ > 4.17f) full_ += dt; else if (fast_ < 4.12f) full_ = 0;     // at the top for ten minutes: the charger has let go
    return state_ = !plugged_ ? 0 : full_ > 600 ? 2 : 1;
  }
  uint8_t state() const { return state_; }
  /** How full it is. A charger makes the voltage read high, so that part is taken off. */
  static float level(float volts, bool charging) {
    static const float V[] = {3.30f, 3.55f, 3.68f, 3.74f, 3.79f, 3.86f, 3.95f, 4.05f, 4.16f}, P[] = {0, 0.05f, 0.15f, 0.30f, 0.45f, 0.60f, 0.75f, 0.88f, 1};
    if (charging) volts -= 0.06f * (volts < 4.1f ? 1 : (4.2f - volts) * 10 < 0 ? 0 : (4.2f - volts) * 10);
    if (volts <= V[0]) return 0;
    for (int i = 1; i < 9; i++) if (volts < V[i]) return P[i - 1] + (P[i] - P[i - 1]) * (volts - V[i - 1]) / (V[i] - V[i - 1]);
    return 1;
  }
 private:
  static constexpr float JUMP = 0.045f;
  static float k(float dt, float tau) { const float v = dt / tau; return v > 1 ? 1 : v; }
  float fast_ = 0, slow_ = 0, settle_ = 0, full_ = 0; bool started_ = false, plugged_ = false; uint8_t state_ = 0;
};

}  // namespace sg
