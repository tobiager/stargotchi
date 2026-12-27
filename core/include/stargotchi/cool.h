// When he should take it easy. A lithium battery must not be charged hot, and his brain sits right in front of it.
// So while he charges, or whenever the chip itself gets hot, he rests what warms him most: the camera, the search
// for other stars and the bright screen. A battery that is full, or a chip that has cooled down, wakes them up.
#pragma once
#include <stdint.h>

namespace sg {

class Cool {
 public:
  static constexpr float HOT_C = 75, FINE_C = 62;                       // of the chip, which runs much warmer than the battery
  /** power: 0 battery, 1 charging, 2 full. chipC: NAN when there's no telling. Gives true while he should rest. */
  bool feed(uint8_t power, float chipC) {
    if (chipC >= HOT_C) hot_ = true; else if (chipC <= FINE_C) hot_ = false;
    return power == 1 || hot_;
  }
  bool hot() const { return hot_; }
 private:
  bool hot_ = false;
};

}  // namespace sg
