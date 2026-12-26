// Feels a shake with nothing but the camera, for builds without a motion sensor.
// The picture is cut into 8 x 8 squares. When he is shaken every square changes at once, again and again.
// When somebody walks past only some of them change, and when a lamp is switched on they change only once.
#pragma once
#include <stdint.h>

namespace sg {
class ShakeEye {
 public:
  float level = 0;                      // 0 still .. 1 being shaken
  bool feed(const uint8_t luma[64], uint32_t ms) {        // the average brightness of each square; true once per shake
    int moved = 0;
    for (int i = 0; i < 64; i++) {
      const int d = luma[i] > last_[i] ? luma[i] - last_[i] : last_[i] - luma[i];
      if (seen_ && d > 5 + last_[i] / 16) moved++;        // darker rooms change less
      last_[i] = luma[i];
    }
    seen_ = true;
    rest_ = rest_ > ms ? rest_ - ms : 0;
    const float k = ms / 900.0f > 1 ? 1 : ms / 900.0f;
    level += ((moved > 46 ? 1.0f : 0.0f) - level) * k;    // about a second of it, not a single jump
    if (level < 0.62f || rest_) return false;
    rest_ = 3000; level = 0;
    return true;
  }
  void forget() { seen_ = false; level = 0; }
 private:
  uint8_t last_[64] = {}; bool seen_ = false; uint32_t rest_ = 0;
};
}  // namespace sg
