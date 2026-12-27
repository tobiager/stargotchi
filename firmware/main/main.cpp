// Stargotchi: sense, feel, draw, about thirty times a second.
#include "app.h"
#include "board.h"
#include "esp_log.h"
#include "esp_random.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "freertos/task.h"
#include "stargotchi/cool.h"

#include <math.h>

sg::Pet pet;
Rehearsal pretend = {NAN, -1, 0, 0, -1, -1};
static SemaphoreHandle_t lock;
void petLock()   { xSemaphoreTake(lock, portMAX_DELAY); }
void petUnlock() { xSemaphoreGive(lock); }

#if !CONFIG_SG_CAMERA
bool vision::begin() { return false; }
Seen vision::latest() { return {false, 0, 0, sg::EV_COUNT}; }
bool vision::takeShake() { return false; }
void vision::pace(bool) {}
void vision::rest(bool) {}
const char *vision::state() { return "none on this build"; }
#endif

static uint32_t dnaId(const sg::Dna &d) {
  uint8_t b[sg::DNA_BYTES]; sg::packDna(d, b);
  uint32_t h = 2166136261u;
  for (auto v : b) h = (h ^ v) * 16777619u;
  return h;
}

static void live(void *) {
  sg::Senses s; sg::Cool cool;
  int64_t last = esp_timer_get_time();
  for (;;) {
    const int64_t now = esp_timer_get_time();
    const uint32_t ms = (now - last) / 1000;
    last = now;
    sensors::read(s, ms);
    const Seen v = vision::latest();
    s.face = v.face; s.fx = v.x; s.fy = v.y; s.gesture = v.gesture; s.light = v.light;

    if (!isnan(pretend.temp)) { s.hasTemp = true; s.tempC = pretend.temp; }
    if (pretend.loud >= 0) s.loud = pretend.loud;
    if (pretend.battery >= 0) s.battery = pretend.battery;
    if (pretend.power >= 0) s.power = pretend.power;
    if (pretend.walkMs) {
      static float t = 0; t += ms * 0.001f; s.hasMotion = true; s.ax = 0; s.ay = 1 + 0.32f * sinf(6.2832f * 1.85f * t); s.az = 0;
      pretend.walkMs = pretend.walkMs > ms ? pretend.walkMs - ms : 0;
    }

    const bool rest = cool.feed(s.power == 0 && sensors::wary() ? 1 : s.power, sensors::chip());   // charging, perhaps charging, or hot: see cool.h and power.h
    vision::rest(rest); meet::rest(rest);

    petLock();
    if (pretend.demo) {                                                    // everything he can do, one after another
      static uint32_t t = 9999; t += ms;
      if (t > 3400) { const int k = pretend.demo++; t = 0; if (k < sg::RE_COUNT) pet.react((sg::Reaction)k); else if (k - sg::RE_COUNT + 1 < sg::FX_COUNT) pet.playFx((sg::Fx)(k - sg::RE_COUNT + 1), 3.2f); else { pretend.demo = 0; t = 9999; } }
    }
    pet.tune.shakeG = cfg.shakeG; pet.tune.loud = cfg.loud; pet.tune.coldC = cfg.coldC; pet.tune.dozeS = cfg.dozeS; pet.tune.sleepS = cfg.sleepS;
    sg::Dna d;
    if (meet::take(d)) { pet.meet(d); store::addFriend(dnaId(d)); }
    if (vision::takeShake() && !s.hasMotion) pet.trigger(sg::EV_SHAKE);     // no motion sensor: he sees the room spin
    pet.update(s, ms);
    pet.prepare(board::SCREEN);
    const uint32_t walked = pet.steps.today;
    const float buzz = pet.buzz();
    const bool asleep = pet.asleep(), dozing = pet.dozing();
    display::show(pet);
    petUnlock();

    if (walked < cfg.steps || walked >= cfg.steps + 200) { cfg.steps = walked; store::save(); }        // now and then, so flash memory lasts
    sensors::buzz(buzz);
    display::brightness(asleep ? 0.08f : dozing ? 0.35f : rest ? 0.45f : 1);
    vision::pace(dozing);
    const int target = asleep ? 100 : dozing ? 60 : rest ? 50 : 32;        // slower frames while he sleeps save battery, and while he charges, heat
    const int used = (esp_timer_get_time() - now) / 1000;
    vTaskDelay(pdMS_TO_TICKS(used < target - 1 ? target - used : 1));
  }
}

extern "C" void app_main() {
  lock = xSemaphoreCreateMutex();
  store::load();
  console::begin();
  display::begin();
  sensors::begin();
  pet.begin(cfg.dna, esp_random()); pet.steps.today = cfg.steps;
  meet::begin();
  if (vision::begin()) ESP_LOGI("main", "camera on");
  xTaskCreatePinnedToCore(live, "live", 8 * 1024, nullptr, 5, nullptr, CONFIG_FREERTOS_NUMBER_OF_CORES - 1);
}
