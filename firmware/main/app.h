#pragma once
#include "stargotchi/pet.h"
#include <stdint.h>

struct Settings {                     // saved on the pet, survives updates
  sg::Dna dna;
  char    name[17];
  float   shakeG, loud, coldC, tempOffset;
  float   dozeS, sleepS;
  uint8_t rotate, imuRotate, bright;  // rotations are quarter turns
  bool    camera, meet, motor, phone;
  uint8_t  addr[6];                   // his Bluetooth address, kept once he trusts a phone
  uint32_t steps;                     // all the steps he has walked with you
};
struct Rehearsal { float temp, loud; uint32_t walkMs; int demo; float battery = -1; int power = -1; };   // senses you make up from the console, to see what he does
struct Seen { bool face; float x, y; uint8_t gesture; float light = -1; };

extern Settings cfg;
extern Rehearsal pretend;
extern sg::Pet pet;
void petLock();
void petUnlock();

namespace store   { void load(); void save(); void factoryReset(); int friends(); bool addFriend(uint32_t id); int owners(); const uint8_t *owner(int i); void addOwner(const uint8_t key[32]); void forgetOwners(); }
namespace display { void begin(); void show(sg::Pet &p); void brightness(float v); }
namespace sensors { void begin(); void read(sg::Senses &s, uint32_t ms); void buzz(float v); void report(); void parts(); bool hasMotion(); bool hasTemp(); bool hasTouch(); bool hasMic(); float temp(); float chip(); bool wary(); }
namespace meet    { void begin(); void refresh(); void rest(bool on); bool take(sg::Dna &d); }
namespace phone   { void begin(); const void *service(); bool connected(); bool trusted(); bool event(void *gapEvent); }   // over Bluetooth, once he trusts it
namespace console { void begin(); void run(char *line); void live(); }
namespace vision  { bool begin(); Seen latest(); bool takeShake(); void pace(bool relaxed); void rest(bool on); const char *state(); }
