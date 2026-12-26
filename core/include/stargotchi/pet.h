// The pet itself: senses in, pixels out. No OS, no hardware, no allocation.
// The same file runs in the browser (WebAssembly) and on the boards.
#pragma once
#include "stargotchi/dna.h"
#include "stargotchi/steps.h"

namespace sg {

constexpr int MAX_W = 480;

struct Senses {                 // what the board (or the web page) knows right now
  bool  hasMotion = false;  float ax = 0, ay = 0, az = 1;   // in g, screen facing you: x right, y down
  bool  hasTemp = false;    float tempC = 21;
  float loud = 0;                                           // 0 quiet .. 1 very loud
  bool  touch = false;      float tx = 0, ty = 0;           // -1..1 from the centre
  bool  face = false;       float fx = 0, fy = 0;           // where the face is, -1..1
  uint8_t gesture = EV_COUNT;                               // EV_LIKE..EV_ONE, or EV_COUNT for none
  float battery = -1;                                       // 0..1, or -1 if unknown
  uint8_t power = 0;                                        // 0 on his battery, 1 charging, 2 plugged in and full
  float light = -1;                                         // 0 dark .. 1 bright, or -1 without a camera
};

// Hand signs that don't live in his DNA: everybody answers these the same way.
enum Sign : uint8_t { SIGN_OK = 20, SIGN_CALL, SIGN_THREE, SIGN_FOUR };

struct Tuning {
  float shakeG = 0.75f, loud = 0.55f, coldC = 10.0f;
  float dozeS = 30, sleepS = 75;    // multiplied by how sleepy he is
  float rareS = 90;                 // how often a rare effect gets its chance; 0 for never
};

enum Param : uint8_t {
  P_LOOKX, P_LOOKY, P_OPENL, P_OPENR, P_LID, P_SMILE, P_SQUASH, P_SCALE, P_PUPIL,
  P_X, P_Y, P_ROLL, P_SHADES, P_BLUSH, P_TINT, P_LOOK, P_COUNT      // P_LOOK: how much of his resting look shows
};

struct Particle { float x, y, vx, vy, life, max, size; uint8_t kind; uint32_t color; };

class Pet {
 public:
  void begin(const Dna &d, uint32_t seed);
  void setDna(const Dna &d) { dna_ = d; clampDna(dna_); }
  const Dna &dna() const { return dna_; }

  void update(const Senses &s, uint32_t dtMs);
  void trigger(Event e);                 // make something happen by hand
  void react(Reaction r, float strength = 1);
  void meet(const Dna &other);           // another pet is close by
  void playFx(Fx f, float seconds = 5.5f);
  void showCode(uint32_t sixDigits, float seconds);   // the number a phone has to type to be let in
  void hideCode() { codeS_ = 0; }
  uint8_t power() const { return power_; }
  const Senses &senses() const { return now_; }       // what he knew the last time he was updated
  float touchedAgo() const { return touchAgo_; }      // seconds since somebody touched his face
  Fx   fx() const { return fx_; }
  void wakeUp();

  Reaction reaction() const { return cur_; }
  bool  asleep() const { return sleep_ > 0.9f; }
  bool  dozing() const { return sleep_ > 0.3f; }
  float joy() const { return joy_; }
  float buzz() const;                    // 0..1, for a vibration motor
  bool  wearingFriend() const { return friendMs_ > 0; }                                  // a touch of the friend's colour, for ten minutes
  bool  lentEyes() const { return friendMs_ <= LEND_FROM && friendMs_ > LEND_TO; }        // and at first, the friend's whole face

  // Draws rows [y0, y0+rows) of a size x size screen. Call once with the whole
  // screen or many times with thin strips: the result is identical.
  void prepare(int size);
  void render565(uint16_t *px, int y0, int rows, bool swapBytes);
  void renderRGBA(uint32_t *px, int y0, int rows);
  void rows(int &top, int &end) const;   // the part of the screen he covers right now

  Tuning tune;
  StepCounter steps;                     // needs a motion sensor

 private:
  struct Eye {                           // where an eye ended up, for the things around it
    float cx, cy, rx, ry, k, pivot, open, lid, lidM, px, py; int side; uint32_t acc, ink;
  };
  struct Blob {                          // everything that isn't an eye body
    int32_t cx, cy, rx, ry, shear, slope; // 1/256 px; shear and slope are 1/256
    int16_t y0, y1, pt, n; uint8_t kind, prof, inner, innerY, alpha, layer; uint32_t color;   // kind: 0 profile, 1 bar, 2 polygon
  };
  struct EyeQ {                          // an eye, ready to be drawn row by row. All in pixels
    float ex, ey, rx, ry, c, s, open, pivot, top, topM, low, lowM, mood, moodM, smileY, smileK, px, py, R, asp;
    int16_t y0, y1, x0, x1; int8_t side; uint8_t finish, kind, poly; bool pupil, shine; uint32_t body, hi, ink;
  };

  void idle(uint32_t dt);
  void pose(float t);
  void blink(uint32_t dt);
  void emit(uint8_t kind, float x, float y, float vx, float vy, float life, float size, uint32_t color);
  void particles(float dt);
  void addBlob(uint8_t layer, uint8_t prof, float cx, float cy, float rx, float ry, uint32_t color,
               float alpha = 1, float shear = 0, float inner = 0);
  void addBar(uint8_t layer, float cx, float cy, float rx, float ry, float slope, uint32_t color, float alpha = 1);
  void addPoly(uint8_t layer, const float (*p)[2], int n, float ox, float oy, float sx, float sy, float turn, uint32_t color, float alpha = 1);
  void addLine(uint8_t layer, float x0, float y0, float x1, float y1, float w, uint32_t color);
  void addRing(uint8_t layer, float cx, float cy, float rx, float ry, float t, uint32_t color);
  float edgeTop(const Eye &e, float x) const;
  void addFx(const Eye &e, float u);
  void addWear(const Eye &l, const Eye &r, float u);
  void addHead(float mid, float top, float u);
  void addMouth(float mid, float y, float u);
  uint32_t trim(uint32_t own) const { return dna_.trim ? rgb12to24(dna_.trim) : own; }
  void addNumber(uint32_t n, int digits, bool percent, float cx, float cy, float h, uint32_t color, uint32_t edge);
  void addTank(float u);
  void rowTank(int y);
  void feelPower(const Senses &s, float dt);
  void buildFrame();
  void rowRGB(int y);
  void rowLayer(int which, int y);
  void rowEye(const EyeQ &q, int y);
  void rowScreen(int y);

  static constexpr int32_t FRIEND_MS = 600000, LEND_FROM = FRIEND_MS - 2600, LEND_TO = FRIEND_MS - 17000;
  Senses now_{};
  Dna   dna_{};
  Dna   friend_{};
  Rng   rng_{1};
  float p_[P_COUNT]{}, v_[P_COUNT]{}, t_[P_COUNT]{};
  Reaction cur_ = RE_NOTHING;
  float curT_ = 0, curLen_ = 0, strength_ = 1;
  float joy_ = 0.6f, stress_ = 0, sleep_ = 0, idleS_ = 0, time_ = 0, battery_ = -1, lowIn_ = 3;
  float gazeX_ = 0, gazeY_ = 0, gazeIn_ = 1, actIn_ = 6, blinkIn_ = 2, blinkT_ = -1;
  int   act_ = 0; float actT_ = 0;
  bool  again_ = false;
  float cool_[EV_COUNT]{};
  float anger_ = 0;
  // sense memory
  float lpx_ = 0, lpy_ = 0, lpz_ = 1, shake_ = 0, shakeS_ = 0, restX_ = 0, restY_ = 0, leanX_ = 0, leanY_ = 0;
  bool  motionInit_ = false, touch_ = false, stroked_ = false, cold_ = false, face_ = false;
  float touchS_ = 0, travel_ = 0, ltx_ = 0, lty_ = 0, faceGone_ = 99, gestS_ = 0;
  uint8_t gest_ = EV_COUNT;
  int32_t friendMs_ = 0;
  uint32_t tint_ = 0;
  Particle part_[14]{};

  int   size_ = 240;
  EyeQ  eq_[2];
  Blob  blob_[128]; int blobs_ = 0;
  float pt_[900][2]; int pts_ = 0;
  uint32_t cBody_ = 0, cAcc_ = 0, cInk_ = 0, cInk2_ = 0, cBack_ = 0;
  // The liquid that shows his battery: how high it is, how much it splashes, how long the number stays
  float tank_ = 0, tankV_ = 0, slosh_ = 0, sayS_ = 0, codeS_ = 0; uint32_t code_ = 0, cTank_ = 0;
  uint8_t power_ = 0; bool powerInit_ = false, tankOn_ = false;
  float tankY_ = 0, tankM_ = 0, tankA_ = 0;          // this frame's surface, slope and waves, in pixels
  float upside_ = 0, dark_ = 0, glare_ = 0, noise_ = 0, napS_ = 0, touchAgo_ = 9999; bool held_ = false, inDark_ = false, homed_ = false; float homeY_ = 0;
  Fx    fx_ = FX_NONE; float fxT_ = 0, fxLen_ = 0, rareIn_ = 90;
  uint16_t covA_[MAX_W], covB_[MAX_W];
  int16_t  lay_[6][MAX_W + 2];
  uint32_t row_[MAX_W];
  int   phase_ = 0;
};

const char *pupilName(int i);  const char *finishName(int i); const char *shineName(int i);
const char *wearName(int i);   const char *headName(int i);   const char *browName(int i);
const char *cheekName(int i);  const char *mouthName(int i);  const char *reactionName(int i);  const char *eventName(int i);
}  // namespace sg
