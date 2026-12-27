// Reads whatever sensors are really there. Each one is looked for at start-up, and he
// simply does without the ones that don't answer, so a half-finished build still runs.
#include "app.h"
#include "board.h"
#include "driver/gpio.h"
#include "driver/i2c_master.h"
#include "driver/i2s_pdm.h"
#include "driver/i2s_std.h"
#include "driver/ledc.h"
#include "driver/temperature_sensor.h"
#include "driver/usb_serial_jtag.h"
#include "esp_adc/adc_oneshot.h"
#include "esp_log.h"
#include "esp_rom_sys.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "stargotchi/power.h"
#include <initializer_list>
#include <math.h>
#include <string.h>

static const char *TAG = "sensors";
static i2c_master_bus_handle_t bus;
static i2c_master_dev_handle_t imu, touchDev, pmu, sht;
static enum { NO_IMU, QMI8658, MPU6050 } imuKind = NO_IMU;
static bool haveDs18, haveMic;
static float tempNow = NAN, battNow = -1, loudNow, micFloor = 0;
static float lastMicLevel;
static uint8_t powerNow;
static temperature_sensor_handle_t chipSensor; static float chipNow = NAN;    // the one inside the chip
static sg::PowerGuess guess;

static i2c_master_dev_handle_t find(uint8_t addr, uint32_t hz = 400000) {
  if (i2c_master_probe(bus, addr, 30) != ESP_OK) return nullptr;
  i2c_device_config_t c = {};
  c.dev_addr_length = I2C_ADDR_BIT_LEN_7; c.device_address = addr; c.scl_speed_hz = hz;
  i2c_master_dev_handle_t d = nullptr;
  return i2c_master_bus_add_device(bus, &c, &d) == ESP_OK ? d : nullptr;
}
static bool put(i2c_master_dev_handle_t d, uint8_t reg, uint8_t v) { uint8_t b[2] = {reg, v}; return i2c_master_transmit(d, b, 2, 30) == ESP_OK; }
static bool get(i2c_master_dev_handle_t d, uint8_t reg, uint8_t *b, int n) { return i2c_master_transmit_receive(d, &reg, 1, b, n, 30) == ESP_OK; }

// ── motion ───────────────────────────────────────────────────────────────────
static void imuBegin() {
  uint8_t id = 0;
  for (uint8_t a : {0x6B, 0x6A}) if (!imu && (imu = find(a))) {
    if (get(imu, 0x00, &id, 1) && id == 0x05) {
      put(imu, 0x02, 0x40);      // registers auto-increment
      put(imu, 0x03, 0x26);      // accelerometer: +-8 g, 125 Hz
      put(imu, 0x06, 0x07);      // low-pass filter on
      put(imu, 0x08, 0x01);      // accelerometer only, the gyroscope would just eat battery
      imuKind = QMI8658;
      return;
    }
    i2c_master_bus_rm_device(imu); imu = nullptr;
  }
  if ((imu = find(0x68))) {
    if (get(imu, 0x75, &id, 1) && id != 0 && id != 0xFF && put(imu, 0x6B, 0x00)) {
      put(imu, 0x1A, 0x04); put(imu, 0x1C, 0x10);                      // 21 Hz filter, +-8 g
      imuKind = MPU6050;
      return;
    }
    i2c_master_bus_rm_device(imu); imu = nullptr;
  }
}
static bool imuRead(float &x, float &y, float &z) {
  uint8_t b[6];
  if (imuKind == NO_IMU || !get(imu, imuKind == QMI8658 ? 0x35 : 0x3B, b, 6)) return false;
  int16_t v[3];
  for (int i = 0; i < 3; i++) v[i] = imuKind == QMI8658 ? (int16_t)(b[i * 2 + 1] << 8 | b[i * 2]) : (int16_t)(b[i * 2] << 8 | b[i * 2 + 1]);
  float a = v[0] / 4096.0f, c = v[1] / 4096.0f;
  for (int i = 0; i < (cfg.imuRotate & 3); i++) { const float t = a; a = -c; c = t; }
  x = a; y = c; z = v[2] / 4096.0f;
  return true;
}

// ── touch ────────────────────────────────────────────────────────────────────
static void touchBegin() {
  if (board::TOUCH_INT < 0) return;
  gpio_set_direction((gpio_num_t)board::TOUCH_INT, GPIO_MODE_INPUT);
  gpio_pullup_en((gpio_num_t)board::TOUCH_INT);
  if (board::TOUCH_RST >= 0) {
    gpio_set_direction((gpio_num_t)board::TOUCH_RST, GPIO_MODE_OUTPUT);
    gpio_set_level((gpio_num_t)board::TOUCH_RST, 0); vTaskDelay(pdMS_TO_TICKS(20));
    gpio_set_level((gpio_num_t)board::TOUCH_RST, 1); vTaskDelay(pdMS_TO_TICKS(80));
  }
  touchDev = find(board::TOUCH_RST >= 0 ? 0x5A : 0x2E);
}
static bool touchRead(float &x, float &y) {
  static float lx, ly; static int64_t until;
  const int64_t now = esp_timer_get_time();
  if (!touchDev) return false;
  if (gpio_get_level((gpio_num_t)board::TOUCH_INT) == 0) {
#if CONFIG_SG_BOARD_AMOLED
    uint8_t cmd[3] = {0xD0, 0x00, 0xAB}, b[15] = {};
    if (i2c_master_transmit_receive(touchDev, cmd, 2, b, sizeof b, 30) == ESP_OK) {
      i2c_master_transmit(touchDev, cmd, 3, 30);
      if (b[6] == 0xAB && (b[5] & 0x7F) >= 1 && (b[0] & 0x0F) == 0x06) {
        lx = ((b[1] << 4) | (b[3] >> 4)) / (board::SCREEN / 2.0f) - 1; ly = ((b[2] << 4) | (b[3] & 0x0F)) / (board::SCREEN / 2.0f) - 1;
        until = now + 60000;
      }
    }
#else
    uint8_t b[5] = {};
    if (i2c_master_receive(touchDev, b, 5, 30) == ESP_OK && b[0] == 0x01) {
      lx = b[2] / 120.0f - 1; ly = b[4] / 120.0f - 1;
      until = now + 60000;
    }
#endif
  }
  if (now > until) return false;
  float a = lx, c = ly;
  for (int i = 0; i < (cfg.rotate & 3); i++) { const float t = a; a = c; c = -t; }
  x = a; y = c;
  return true;
}

// ── sound: how much louder it is than the room usually is ────────────────────
static i2s_chan_handle_t rx;
static adc_oneshot_unit_handle_t adc1;
static adc_channel_t batCh;
static bool haveBatAdc;

#if CONFIG_SG_BOARD_AMOLED
static bool es7210Begin() {
  auto d = find(0x40, 100000);
  if (!d) return false;
  // Register sequence from Espressif's es7210 driver (Apache-2.0): 16 kHz, 16 bit, I2S, 30 dB.
  static const uint8_t R[][2] = {{0x00, 0xFF}, {0x00, 0x32}, {0x09, 0x30}, {0x0A, 0x30}, {0x23, 0x2A}, {0x22, 0x0A}, {0x21, 0x2A}, {0x20, 0x0A},
    {0x11, 0x60}, {0x12, 0x00}, {0x40, 0xC3}, {0x41, 0x70}, {0x42, 0x70}, {0x43, 0x1A}, {0x44, 0x1A}, {0x45, 0x1A}, {0x46, 0x1A},
    {0x47, 0x08}, {0x48, 0x08}, {0x49, 0x08}, {0x4A, 0x08}, {0x07, 0x20}, {0x02, 0xC1}, {0x04, 0x01}, {0x05, 0x00}, {0x06, 0x04}, {0x4B, 0x0F}, {0x4C, 0x0F}, {0x00, 0x71}, {0x00, 0x41}};
  for (auto &r : R) if (!put(d, r[0], r[1])) return false;
  i2s_chan_config_t cc = I2S_CHANNEL_DEFAULT_CONFIG(I2S_NUM_0, I2S_ROLE_MASTER);
  if (i2s_new_channel(&cc, nullptr, &rx) != ESP_OK) return false;
  i2s_std_config_t sc = {};
  sc.clk_cfg = I2S_STD_CLK_DEFAULT_CONFIG(16000);
  sc.slot_cfg = I2S_STD_PHILIPS_SLOT_DEFAULT_CONFIG(I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO);
  sc.gpio_cfg.mclk = GPIO_NUM_42; sc.gpio_cfg.bclk = GPIO_NUM_9; sc.gpio_cfg.ws = GPIO_NUM_45; sc.gpio_cfg.dout = I2S_GPIO_UNUSED; sc.gpio_cfg.din = GPIO_NUM_10;
  return i2s_channel_init_std_mode(rx, &sc) == ESP_OK && i2s_channel_enable(rx) == ESP_OK;
}
#endif
#if CONFIG_SG_BOARD_CAMERA
static bool pdmBegin() {
  i2s_chan_config_t cc = I2S_CHANNEL_DEFAULT_CONFIG(I2S_NUM_0, I2S_ROLE_MASTER);
  if (i2s_new_channel(&cc, nullptr, &rx) != ESP_OK) return false;
  i2s_pdm_rx_config_t pc = {};
  pc.clk_cfg = I2S_PDM_RX_CLK_DEFAULT_CONFIG(16000);
  pc.slot_cfg = I2S_PDM_RX_SLOT_DEFAULT_CONFIG(I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
  pc.gpio_cfg.clk = (gpio_num_t)board::PDM_CLK; pc.gpio_cfg.din = (gpio_num_t)board::PDM_DATA;
  return i2s_channel_init_pdm_rx_mode(rx, &pc) == ESP_OK && i2s_channel_enable(rx) == ESP_OK;
}
#endif
static bool adcPin(int gpio, adc_channel_t &ch) {
  if (gpio < 0) return false;
  adc_unit_t unit;
  if (adc_oneshot_io_to_channel(gpio, &unit, &ch) != ESP_OK || unit != ADC_UNIT_1) return false;
  if (!adc1) { adc_oneshot_unit_init_cfg_t u = {}; u.unit_id = ADC_UNIT_1; if (adc_oneshot_new_unit(&u, &adc1) != ESP_OK) return false; }
  adc_oneshot_chan_cfg_t c = {}; c.atten = ADC_ATTEN_DB_12; c.bitwidth = ADC_BITWIDTH_DEFAULT;
  return adc_oneshot_config_channel(adc1, ch, &c) == ESP_OK;
}

static float micLevel() {          // RMS, 0..1 of full scale; negative if there was nothing to read
  if (rx) {
    static int16_t b[512]; size_t got = 0;
    float sum = 0; int n = 0; float mean = 0;
    if (i2s_channel_read(rx, b, sizeof b, &got, 0) != ESP_OK && !got) return -1;
    n = got / 2; if (n < 32) return -1;
    for (int i = 0; i < n; i++) mean += b[i];
    mean /= n;
    for (int i = 0; i < n; i++) { const float d = b[i] - mean; sum += d * d; }
    return sqrtf(sum / n) / 32768.0f;
  }
  return -1;
}
static void micUpdate(float dt) {
  if (!haveMic) return;
  const float v = micLevel();
  loudNow *= 1 - (dt * 4 > 1 ? 1 : dt * 4);
  if (v < 0) return;
  lastMicLevel = v;
  if (micFloor == 0) micFloor = v + 0.001f;
  micFloor += (v - micFloor) * (v > micFloor ? dt * 0.08f : dt * 1.5f);  // learns the room: slow up, quick down
  const float over = 20 * log10f((v + 0.0005f) / (micFloor + 0.0005f));   // dB above the room
  const float l = (over - 8) / 30;
  if (l > loudNow) loudNow = l > 1 ? 1 : l;
}

// ── temperature ──────────────────────────────────────────────────────────────
static portMUX_TYPE wire = portMUX_INITIALIZER_UNLOCKED;
#define OW ((gpio_num_t)CONFIG_SG_DS18B20_PIN)
static bool owReset() {
  gpio_set_level(OW, 0); esp_rom_delay_us(480);
  portENTER_CRITICAL(&wire); gpio_set_level(OW, 1); esp_rom_delay_us(70); const bool there = !gpio_get_level(OW); portEXIT_CRITICAL(&wire);
  esp_rom_delay_us(410);
  return there;
}
static int owBit(int out) {
  portENTER_CRITICAL(&wire);
  gpio_set_level(OW, 0); esp_rom_delay_us(out ? 4 : 62); gpio_set_level(OW, 1); esp_rom_delay_us(out ? 9 : 2);
  const int in = gpio_get_level(OW);
  portEXIT_CRITICAL(&wire);
  if (out) esp_rom_delay_us(52);
  return in;
}
static uint8_t owByte(uint8_t v) { uint8_t r = 0; for (int i = 0; i < 8; i++) r |= owBit(v >> i & 1) << i; return r; }
static bool ds18Read(float &t) {                                          // reads the last conversion and starts another
  if (!owReset()) return false;
  owByte(0xCC); owByte(0xBE);
  uint8_t s[9], crc = 0;
  for (auto &b : s) b = owByte(0xFF);
  for (int i = 0; i < 8; i++) { uint8_t b = s[i]; for (int k = 0; k < 8; k++) { const uint8_t m = (crc ^ b) & 1; crc >>= 1; if (m) crc ^= 0x8C; b >>= 1; } }
  owReset(); owByte(0xCC); owByte(0x44);
  if (crc != s[8]) return false;
  const float v = (int16_t)(s[1] << 8 | s[0]) / 16.0f;
  if (v > 84.9f) return false;                                           // 85 is what it says before its first reading
  t = v;
  return true;
}
static bool shtRead(float &t) {
  uint8_t b[6];
  const bool ok = i2c_master_receive(sht, b, 6, 30) == ESP_OK;
  uint8_t c = 0xFD; i2c_master_transmit(sht, &c, 1, 30);
  if (ok) t = -45 + 175 * ((b[0] << 8 | b[1]) / 65535.0f);
  return ok;
}

static float battery() {
  if (pmu) {                                                              // AXP2101: it knows about the cable by itself
    uint8_t v, st[2] = {0, 0};
    if (get(pmu, 0x00, &st[0], 1) && get(pmu, 0x01, &st[1], 1)) powerNow = !(st[0] & 0x20) ? 0 : (st[1] & 7) == 4 ? 2 : 1;
    return get(pmu, 0xA4, &v, 1) && v <= 100 ? v / 100.0f : -1;
  }
  if (haveBatAdc) {
    int sum = 0, v;
    for (int i = 0; i < 8; i++) if (adc_oneshot_read(adc1, batCh, &v) == ESP_OK) sum += v;
    const float volts = sum / 8.0f / 4095 * 3.1f * 2;                    // the Round Display halves it
    static int64_t last; const int64_t now = esp_timer_get_time(); const float dt = last ? (now - last) / 1e6f : 1; last = now;
    powerNow = guess.feed(volts, dt, usb_serial_jtag_is_connected());
    static float smooth = -1;
    if (volts < 2.8f) return smooth = -1;                                // switch off, or no battery
    const float p = powerNow == 2 ? 1 : sg::PowerGuess::level(volts, powerNow == 1);
    return smooth = smooth < 0 ? p : smooth + (p - smooth) * 0.05f;      // one reading a second, so the number doesn't dance
  }
  return -1;
}

// ── together ─────────────────────────────────────────────────────────────────
void sensors::begin() {
  i2c_master_bus_config_t c = {};
  c.i2c_port = I2C_NUM_0; c.sda_io_num = (gpio_num_t)board::I2C_SDA; c.scl_io_num = (gpio_num_t)board::I2C_SCL;
  c.clk_source = I2C_CLK_SRC_DEFAULT; c.glitch_ignore_cnt = 7; c.flags.enable_internal_pullup = true;
  ESP_ERROR_CHECK(i2c_new_master_bus(&c, &bus));
  touchBegin();
  imuBegin();
  if (board::AXP2101) pmu = find(0x34);
  if ((sht = find(0x44))) { uint8_t m = 0xFD; i2c_master_transmit(sht, &m, 1, 30); }
  if (CONFIG_SG_DS18B20_PIN >= 0) {
    gpio_config_t g = {};
    g.pin_bit_mask = 1ULL << (CONFIG_SG_DS18B20_PIN & 63); g.mode = GPIO_MODE_INPUT_OUTPUT_OD; g.pull_up_en = GPIO_PULLUP_ENABLE;
    gpio_config(&g); gpio_set_level(OW, 1); vTaskDelay(1);
    haveDs18 = owReset();
    if (haveDs18) { owByte(0xCC); owByte(0x44); }
  }
#if CONFIG_SG_BOARD_AMOLED
  haveMic = es7210Begin();
#else
  haveMic = pdmBegin();
#endif
  haveBatAdc = adcPin(board::BAT_ADC_GPIO, batCh);
  const temperature_sensor_config_t hot = TEMPERATURE_SENSOR_CONFIG_DEFAULT(20, 100);
  if (temperature_sensor_install(&hot, &chipSensor) != ESP_OK || temperature_sensor_enable(chipSensor) != ESP_OK) chipSensor = nullptr;
  if (CONFIG_SG_MOTOR_PIN >= 0) {
    ledc_timer_config_t t = {};
    t.speed_mode = LEDC_LOW_SPEED_MODE; t.duty_resolution = LEDC_TIMER_8_BIT; t.timer_num = LEDC_TIMER_1; t.freq_hz = 20000; t.clk_cfg = LEDC_AUTO_CLK;
    ledc_timer_config(&t);
    ledc_channel_config_t ch = {};
    ch.gpio_num = CONFIG_SG_MOTOR_PIN; ch.speed_mode = LEDC_LOW_SPEED_MODE; ch.channel = LEDC_CHANNEL_1; ch.timer_sel = LEDC_TIMER_1;
    ledc_channel_config(&ch);
  }
  report();
}

void sensors::read(sg::Senses &s, uint32_t ms) {
  static uint32_t slow = 0;
  s.hasMotion = imuRead(s.ax, s.ay, s.az);
  s.touch = touchRead(s.tx, s.ty);
  micUpdate(ms * 0.001f);
  s.loud = loudNow;
  if ((slow += ms) > 1000) {
    slow = 0;
    float t;
    if (haveDs18 ? ds18Read(t) : sht ? shtRead(t) : false) tempNow = t + cfg.tempOffset;
    battNow = battery();
    if (!chipSensor || temperature_sensor_get_celsius(chipSensor, &t) != ESP_OK) chipNow = NAN; else chipNow = t;
  }
  s.hasTemp = !isnan(tempNow); s.tempC = tempNow; s.battery = battNow; s.power = powerNow;
}
bool sensors::hasMotion() { return imu; }
bool sensors::hasTemp() { return haveDs18 || sht; }
bool sensors::hasTouch() { return touchDev; }
bool sensors::hasMic() { return haveMic; }
float sensors::temp() { return tempNow; }
float sensors::chip() { return chipNow; }
bool sensors::wary() { return guess.wary(); }

void sensors::buzz(float v) {
  if (CONFIG_SG_MOTOR_PIN < 0) return;
  const int d = cfg.motor && v > 0 ? (int)(v * 255) : 0;
  ledc_set_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_1, d > 255 ? 255 : d);
  ledc_update_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_1);
}

/** One line per part, easy to read for people and for the website: "part <name> ok|missing|none <detail>". */
void sensors::parts() {
  float x = 0, y = 0, z = 0; const bool m = imuRead(x, y, z);
  printf("part screen ok if you can see him\n");
  printf("part touch %s\n", touchDev ? "ok" : board::TOUCH_INT < 0 ? "none" : "missing");
  printf("part camera %s\n", vision::state());
  printf("part microphone %s level %.4f\n", !haveMic ? "missing" : lastMicLevel > 0 ? "ok" : "silent", lastMicLevel);
  if (battNow >= 0) printf("part battery ok %d%%%s\n", (int)(battNow * 100 + 0.5f), powerNow == 2 ? " full" : powerNow ? " charging" : ""); else printf("part battery none\n");
  if (m) printf("part motion ok x %.2f y %.2f z %.2f g\n", x, y, z); else printf("part motion none\n");
  if (haveDs18 || sht) printf("part temperature ok %.1f C\n", tempNow); else printf("part temperature none\n");
  printf("part motor %s\n", CONFIG_SG_MOTOR_PIN >= 0 ? "ok" : "none");
}

void sensors::report() {
  float x = 0, y = 0, z = 0;
  const bool m = imuRead(x, y, z);
  printf("board    %s\n", board::NAME);
  printf("motion   %s", imuKind == QMI8658 ? "QMI8658" : imuKind == MPU6050 ? "MPU6050" : "not found");
  if (m) printf("  x %.2f  y %.2f  z %.2f g", x, y, z);
  printf("\ntouch    %s\n", touchDev ? "ok" : board::TOUCH_INT < 0 ? "none on this build" : "not found");
  printf("sound    %s", haveMic ? "ok" : "not found");
  if (haveMic) printf("  level %.4f  room %.4f  loud %.2f", lastMicLevel, micFloor, loudNow);
  printf("\ntemp     %s", haveDs18 ? "DS18B20" : sht ? "SHT4x" : "not found");
  if (!isnan(tempNow)) printf("  %.1f C", tempNow);
  if (!isnan(chipNow)) printf("\nchip     %.0f C", chipNow);
  printf("\nbattery  ");
  if (battNow >= 0) printf("%d%%%s\n", (int)(battNow * 100 + 0.5f), powerNow == 2 ? "  full, unplug him when you like" : powerNow ? "  charging" : ""); else printf("unknown\n");
  ESP_LOGI(TAG, "done");
}
