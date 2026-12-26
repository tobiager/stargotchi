#pragma once
#include "stargotchi/pet.h"
#include <stdint.h>

struct Settings {                     // saved on the pet, survives updates
  sg::Dna dna;
  char    name[17];
  float   shakeG, loud, coldC, tempOffset;
  float   dozeS, sleepS;
  uint8_t rotate, imuRotate, bright;  // rotations are quarter turns
  bool    camera, meet, motor;
  uint32_t steps;                     // all the steps he has walked with you
};
struct Rehearsal { float temp, loud; uint32_t walkMs; int demo; };   // senses you make up from the console, to see what he does
struct Seen { bool face; float x, y; uint8_t gesture; };

extern Settings cfg;
extern Rehearsal pretend;
extern sg::Pet pet;
void petLock();
void petUnlock();

namespace store   { void load(); void save(); void factoryReset(); int friends(); bool addFriend(uint32_t id); }
namespace display { void begin(); void show(sg::Pet &p); void brightness(float v); }
namespace sensors { void begin(); void read(sg::Senses &s, uint32_t ms); void buzz(float v); void report(); void parts(); }
namespace meet    { void begin(); void refresh(); bool take(sg::Dna &d); }
namespace console { void begin(); }
namespace vision  { bool begin(); Seen latest(); bool takeShake(); void pace(bool relaxed); const char *state(); }
