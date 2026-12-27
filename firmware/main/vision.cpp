// Eyes that see: finds the nearest face and reads hand signs, all on the chip.
// Pictures are looked at and forgotten. Nothing is stored and nothing is sent anywhere.
#include "app.h"
#include "dl_image_define.hpp"
#include "esp_camera.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "hand_detect.hpp"
#include "hand_gesture_recognition.hpp"
#include "human_face_detect.hpp"
#include "stargotchi/shake.h"
#include <string.h>

static const char *TAG = "vision";
static portMUX_TYPE mux = portMUX_INITIALIZER_UNLOCKED;
static Seen seen = {false, 0, 0, sg::EV_COUNT};
static volatile bool relaxed, resting;
static const char *status = "off";
static volatile bool shaken;

static uint8_t eventFor(const char *name) {
  static const struct { const char *n; uint8_t e; } M[] = {
    {"like", sg::EV_LIKE}, {"dislike", sg::EV_DISLIKE}, {"five", sg::EV_PALM}, {"two", sg::EV_PEACE}, {"one", sg::EV_ONE},
    {"ok", sg::SIGN_OK}, {"call", sg::SIGN_CALL}, {"three", sg::SIGN_THREE}, {"four", sg::SIGN_FOUR}};
  for (auto &m : M) if (!strcmp(m.n, name)) return m.e;
  return sg::EV_COUNT;
}

// The average brightness of 8 x 8 squares, from every fifth pixel of the picture.
static void squares(const camera_fb_t *fb, uint8_t out[64]) {
  uint32_t sum[64] = {}, n[64] = {};
  for (size_t y = 2; y < fb->height; y += 5) for (size_t x = 2; x < fb->width; x += 5) {
    const uint8_t *p = fb->buf + (y * fb->width + x) * 2, i = y * 8 / fb->height * 8 + x * 8 / fb->width;
    sum[i] += (p[0] & 0xF8) + ((p[0] & 7) << 5 | (p[1] & 0xE0) >> 3) * 2 + ((p[1] & 0x1F) << 3); n[i]++;
  }
  for (int i = 0; i < 64; i++) out[i] = sum[i] / (n[i] * 4);
}

static esp_err_t openEye() {
  camera_config_t c = {};
  c.pin_pwdn = -1; c.pin_reset = -1; c.pin_xclk = 10; c.pin_sccb_sda = 40; c.pin_sccb_scl = 39;
  c.pin_d7 = 48; c.pin_d6 = 11; c.pin_d5 = 12; c.pin_d4 = 14; c.pin_d3 = 16; c.pin_d2 = 18; c.pin_d1 = 17; c.pin_d0 = 15;
  c.pin_vsync = 38; c.pin_href = 47; c.pin_pclk = 13;
  c.xclk_freq_hz = 20000000; c.ledc_timer = LEDC_TIMER_2; c.ledc_channel = LEDC_CHANNEL_2;
  c.pixel_format = PIXFORMAT_RGB565; c.frame_size = FRAMESIZE_240X240; c.fb_count = 2; c.fb_location = CAMERA_FB_IN_PSRAM; c.grab_mode = CAMERA_GRAB_LATEST;
  c.sccb_i2c_port = 1;
  return esp_camera_init(&c);
}

static void look(void *) {
  static sg::ShakeEye eye;
  int64_t before = 0;
  auto *faces = new HumanFaceDetect();
  auto *hands = new HandDetect();
  auto *signs = new HandGestureCls();
  int64_t faceAt = 0, handAt = 0;
  bool eyeOpen = true;                                                    // begin() opened it
  Seen s = {false, 0, 0, sg::EV_COUNT};
  status = "looking";
  for (int n = 0;; n++) {
    if (!cfg.camera || resting) {                                         // switched off for real, so it doesn't warm him or eat battery
      if (eyeOpen) { esp_camera_deinit(); eyeOpen = false; }
      portENTER_CRITICAL(&mux); seen = {false, 0, 0, sg::EV_COUNT}; portEXIT_CRITICAL(&mux);
      s = {false, 0, 0, sg::EV_COUNT}; faceAt = handAt = before = 0;
      status = resting ? "resting while he charges or cools down" : "paused"; vTaskDelay(pdMS_TO_TICKS(500)); continue;
    }
    if (!eyeOpen) {
      if (openEye() != ESP_OK) { status = "not found"; vTaskDelay(pdMS_TO_TICKS(5000)); continue; }
      eyeOpen = true;
    }
    status = "looking";
    camera_fb_t *fb = esp_camera_fb_get();
    if (!fb) { vTaskDelay(pdMS_TO_TICKS(100)); continue; }
    dl::image::img_t img = {};
    img.data = fb->buf; img.width = fb->width; img.height = fb->height; img.pix_type = dl::image::DL_IMAGE_PIX_TYPE_RGB565BE;
    const int64_t now = esp_timer_get_time();

    uint8_t sq[64]; squares(fb, sq);
    if (relaxed || now - before > 600000) eye.forget();                   // too far apart to compare
    if (eye.feed(sq, (now - before) / 1000)) shaken = true;
    before = now;
    uint32_t sum = 0; for (uint8_t v : sq) sum += v;
    s.light = sum / (64 * 255.0f);

    int best = 0;
    for (const auto &r : faces->run(img)) {                               // the biggest face is the closest one
      const int area = (r.box[2] - r.box[0]) * (r.box[3] - r.box[1]);
      if (area <= best) continue;
      best = area; faceAt = now;
      s.x = -((r.box[0] + r.box[2]) / (float)fb->width - 1);              // mirrored: he looks at you, not away
      s.y = (r.box[1] + r.box[3]) / (float)fb->height - 1;
    }
    if (n & 1 && !relaxed) {                                              // hands take longer, so every other picture
      for (const auto &r : hands->run(img)) {
        const auto res = signs->run_crop(img, {r.box[0], r.box[1], r.box[2], r.box[3]});
        if (!res.empty() && res[0].score > 0.75f && eventFor(res[0].cat_name) != sg::EV_COUNT) { s.gesture = eventFor(res[0].cat_name); handAt = now; break; }
      }
    }
    esp_camera_fb_return(fb);
    s.face = now - faceAt < 700000 && faceAt;
    if (now - handAt > 900000) s.gesture = sg::EV_COUNT;
    portENTER_CRITICAL(&mux); seen = s; portEXIT_CRITICAL(&mux);
    vTaskDelay(pdMS_TO_TICKS(relaxed ? 900 : 10));                         // asleep: one look a second is plenty
  }
}

bool vision::begin() {
  const esp_err_t e = openEye();
  if (e != ESP_OK) { ESP_LOGW(TAG, "no camera (%s), carrying on without it", esp_err_to_name(e)); status = "not found"; return false; }
  status = "starting";
  return xTaskCreatePinnedToCore(look, "vision", 12 * 1024, nullptr, 2, nullptr, 0) == pdPASS;
}
Seen vision::latest() { portENTER_CRITICAL(&mux); const Seen s = seen; portEXIT_CRITICAL(&mux); return s; }
bool vision::takeShake() { const bool s = shaken; shaken = false; return s; }
void vision::pace(bool r) { relaxed = r; }
void vision::rest(bool on) { resting = on; }
const char *vision::state() { return status; }
