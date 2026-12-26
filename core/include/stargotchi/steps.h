// Counts footsteps from an accelerometer, however the pet hangs. Plain C++, so the tests run it too.
// A step is a bounce above gravity after a dip, at least 270 ms after the last one, and none of them
// count until six come in a steady rhythm: fidgeting never adds up to a walk.
// Adapted from MIT-licensed work. See THIRD_PARTY.md.
#pragma once
#include <math.h>
#include <stdint.h>

namespace sg {
class StepCounter {
 public:
  uint32_t total = 0, today = 0, walk = 0;     // ever, since the day began, on this walk
  float    cadence = 0;                        // steps a minute

  // Acceleration in g, every 15-40 ms. Returns how many steps this reading added.
  uint32_t feed(uint32_t dtMs, float ax, float ay, float az, bool shaking) {
    float dt = dtMs < 1 ? 1 : dtMs > 200 ? 200 : dtMs;
    now_ += dtMs;
    const float mag = sqrtf(ax * ax + ay * ay + az * az) * 9.81f;
    if (!started_) { grav_ = mag; started_ = true; }
    grav_ += (mag - grav_) * (1 - expf(-dt / 1000));            // follows gravity, not steps
    smooth_ += (mag - grav_ - smooth_) * (1 - expf(-dt / 45));
    if (shaking) { streak_ = 0; armed_ = false; return 0; }
    uint32_t added = 0;
    if (smooth_ < -0.4f) armed_ = true;
    if (armed_ && smooth_ > 1.2f && now_ - candidate_ >= 270) {
      armed_ = false;
      const uint32_t gap = candidate_ ? now_ - candidate_ : 0;
      candidate_ = now_;
      const bool steady = gap > 0 && gap <= 2000 && (streak_ < 2 || fabsf((float)gap - gap_) <= gap_ * 0.45f);
      if (!steady) { streak_ = 1; gap_ = 0; }
      else {
        gap_ = streak_ < 2 ? (float)gap : gap_ * 0.75f + gap * 0.25f;
        if (streak_ < 255) streak_++;
        if (streak_ == 6) added = 6; else if (streak_ > 6) added = 1;
      }
      if (added) {
        if (!walking()) walk = 0;
        total += added; today += added; walk += added; last_ = now_;
        cadence = gap_ > 0 ? 60000 / gap_ : 0;
      }
    }
    return added;
  }
  bool walking() const { return last_ && now_ - last_ < 3000; }

 private:
  bool started_ = false, armed_ = false;
  float grav_ = 9.81f, smooth_ = 0, gap_ = 0;
  uint32_t now_ = 1, candidate_ = 0, last_ = 0;
  uint8_t streak_ = 0;
};
}  // namespace sg
