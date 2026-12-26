// Talk to him over the USB cable, from any serial monitor or from the web editor.
#include "app.h"
#include "board.h"
#include "driver/usb_serial_jtag.h"
#include "driver/usb_serial_jtag_vfs.h"
#include "esp_app_desc.h"
#include "esp_random.h"
#include "esp_system.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
using namespace sg;

static void help() {
  puts("status            what he is feeling and what he can sense\n"
       "dna [code]        show his DNA, or give him a new one from the editor\n"
       "roll              a surprise new look\n"
       "name <text>       up to 16 letters\n"
       "look <n>          one of the 30720 faces of the gallery, by its number\n"
       "do <reaction>     nothing dizzy shiver startled happy love angry sad laugh wink party cool shy yawn curious battery\n"
       "fx <effect>       rainbow hearts stars glitch hypno loading error derp cry laugh shocked dead galaxy heartbeat fire rgb matrix warp ice dream disco static\n"
       "demo [off]        everything he can do, one after another\n"
       "hw                checks every part\n"
       "battery           shows how much he has left\n"
       "pretend temp <C>  or: sound <0..1>, walk <seconds>, battery <0..100>, cable, off\n"
       "steps [n]         how far he has walked with you\n"
       "set <key> <n>     shake loud cold tempoffset doze sleep bright rotate imurotate\n"
       "camera on|off     meet on|off     motor on|off     phone on|off\n"
       "phones [forget]   how many phones he trusts\n"
       "defaults          forget everything, friends included, and start again");
}

static void status() {
  char code[DNA_CODE_LEN + 1];
  petLock(); const Reaction r = pet.reaction(); const float joy = pet.joy(); const bool zz = pet.asleep(); dnaToCode(cfg.dna, code); petUnlock();
  printf("STARGOTCHI %s %s\nname     %s\ndna      %s\ndoing    %s%s\njoy      %d%%\nfriends  %d\nsteps    %lu\n", esp_app_get_description()->version, board::NAME, cfg.name, code, reactionName(r), zz ? " (asleep)" : "", (int)(joy * 100), store::friends(), (unsigned long)pet.steps.today);
  sensors::report();
  printf("camera   %s\nmeet     %s\nmotor    %s\n", vision::state(), cfg.meet ? "on" : "off", cfg.motor ? "on" : "off");
  printf("set      shake %.2f  loud %.2f  cold %.1f  tempoffset %.1f  doze %.0f  sleep %.0f  bright %d  rotate %d  imurotate %d\n",
         cfg.shakeG, cfg.loud, cfg.coldC, cfg.tempOffset, cfg.dozeS, cfg.sleepS, cfg.bright, cfg.rotate, cfg.imuRotate);
}

static float limit(float v, float a, float b) { return v < a ? a : v > b ? b : v; }

static void newDna(const Dna &d) {
  petLock(); cfg.dna = d; pet.setDna(d); pet.react(RE_HAPPY); petUnlock();
  store::save(); meet::refresh();
  char code[DNA_CODE_LEN + 1]; dnaToCode(d, code);
  printf("OK dna %s\n", code);
}

/** Everything the app needs to know, in one line. */
static void json() {
  char code[DNA_CODE_LEN + 1]; dnaToCode(cfg.dna, code);
  petLock(); const Senses s = pet.senses(); const char *mood = reactionName(pet.reaction()); const bool zz = pet.asleep(); const int joy = pet.joy() * 100; const unsigned long n = pet.steps.today; petUnlock();
  printf("{\"version\":\"%s\",\"board\":\"%s\",\"name\":\"%s\",\"dna\":\"%s\",\"battery\":%d,\"power\":%d,\"mood\":\"%s\",\"asleep\":%d,\"joy\":%d,\"steps\":%lu,\"friends\":%d,\"phones\":%d,", esp_app_get_description()->version, board::NAME, cfg.name, code,
         s.battery < 0 ? -1 : (int)(s.battery * 100 + 0.5f), s.power, mood, zz, joy, n, store::friends(), store::owners());
  printf("\"set\":{\"shake\":%.2f,\"loud\":%.2f,\"cold\":%.1f,\"doze\":%.0f,\"sleep\":%.0f,\"bright\":%d},", cfg.shakeG, cfg.loud, cfg.coldC, cfg.dozeS, cfg.sleepS, cfg.bright);
  printf("\"on\":{\"camera\":%d,\"meet\":%d,\"motor\":%d},\"has\":{\"camera\":%d,\"motion\":%d,\"temp\":%d,\"touch\":%d,\"mic\":%d,\"motor\":%d}}\n", cfg.camera, cfg.meet, cfg.motor, strcmp(vision::state(), "none on this build") != 0, sensors::hasMotion(), sensors::hasTemp(), sensors::hasTouch(), sensors::hasMic(), CONFIG_SG_MOTOR_PIN >= 0);
}
/** The part that changes, once a second. */
void console::live() {
  petLock(); const Senses s = pet.senses(); const char *mood = reactionName(pet.reaction()); const bool zz = pet.asleep(); const int joy = pet.joy() * 100; const unsigned long n = pet.steps.today; petUnlock();
  printf("~{\"battery\":%d,\"power\":%d,\"mood\":\"%s\",\"asleep\":%d,\"joy\":%d,\"steps\":%lu,\"friends\":%d,\"loud\":%d,\"face\":%d", s.battery < 0 ? -1 : (int)(s.battery * 100 + 0.5f), s.power, mood, zz, joy, n, store::friends(), (int)(s.loud * 100), s.face);
  if (s.hasTemp) printf(",\"temp\":%.1f", s.tempC);
  puts("}");
}

void console::run(char *line) {
  char *cmd = strtok(line, " \t"), *arg = strtok(nullptr, "");
  while (arg && *arg == ' ') arg++;
  if (!cmd) return;
  if (!strcasecmp(cmd, "status")) status();
  else if (!strcasecmp(cmd, "roll")) newDna(rollDna(esp_random()));
  else if (!strcasecmp(cmd, "dna")) {
    Dna d;
    if (!arg) { char code[DNA_CODE_LEN + 1]; dnaToCode(cfg.dna, code); puts(code); }
    else if (codeToDna(arg, d)) newDna(d);
    else puts("ERR that code has a typo in it");
  } else if (!strcasecmp(cmd, "name") && arg) {
    for (char *q = arg; *q; q++) if (*q == '"' || *q == '\\') *q = '\'';
    strncpy(cfg.name, arg, 16); cfg.name[16] = 0; store::save(); meet::refresh(); printf("OK name %s\n", cfg.name);
  } else if (!strcasecmp(cmd, "do") && arg) {
    for (int i = 0; i < RE_COUNT; i++) if (!strcasecmp(arg, reactionName(i))) { petLock(); pet.react((Reaction)i); petUnlock(); printf("OK %s\n", arg); return; }
    puts("ERR he doesn't know that one, try: help");
  } else if (!strcasecmp(cmd, "fx") && arg) {
    for (int i = 0; i < FX_COUNT; i++) if (!strcasecmp(arg, fxName(i))) { petLock(); pet.playFx((Fx)i, 6); petUnlock(); printf("OK %s\n", arg); return; }
    puts("ERR he doesn't know that one, try: help");
  } else if (!strcasecmp(cmd, "look") && arg) {
    const long n = atol(arg);
    if (n < 1 || n > (long)NUM_LOOKS) printf("ERR a number from 1 to %lu\n", (unsigned long)NUM_LOOKS); else newDna(lookDna(n - 1));
  } else if (!strcasecmp(cmd, "demo")) { pretend.demo = arg && !strcasecmp(arg, "off") ? 0 : 1; puts("OK demo");
  } else if (!strcasecmp(cmd, "battery")) { petLock(); pet.react(RE_BATTERY); const Senses s = pet.senses(); petUnlock(); if (s.battery < 0) puts("OK battery unknown"); else printf("OK battery %d%% %s\n", (int)(s.battery * 100 + 0.5f), s.power == 2 ? "full" : s.power ? "charging" : "");
  } else if (!strcasecmp(cmd, "json")) json();
  else if (!strcasecmp(cmd, "phones")) { if (arg && !strcasecmp(arg, "forget")) store::forgetOwners(); printf("OK phones %d\n", store::owners());
  } else if (!strcasecmp(cmd, "hw")) { sensors::parts(); puts("OK hw");
  } else if (!strcasecmp(cmd, "steps")) {
    petLock(); if (arg) { pet.steps.today = cfg.steps = strtoul(arg, nullptr, 10); } const unsigned long n = pet.steps.today; petUnlock();
    if (arg) store::save();
    printf("OK steps %lu\n", n);
  } else if (!strcasecmp(cmd, "pretend") && arg) {
    char *what = strtok(arg, " "), *val = strtok(nullptr, " ");
    if (!strcasecmp(what, "off")) pretend = {NAN, -1, 0, 0, -1, -1};
    else if (!strcasecmp(what, "temp") && val) pretend.temp = limit(atof(val), -40, 85);
    else if (!strcasecmp(what, "sound") && val) pretend.loud = limit(atof(val), 0, 1);
    else if (!strcasecmp(what, "battery") && val) pretend.battery = limit(atof(val), 0, 100) / 100;
    else if (!strcasecmp(what, "cable")) { pretend.power = val && !strcasecmp(val, "off") ? 0 : 1; if (pretend.battery < 0) pretend.battery = 0.4f; }
    else if (!strcasecmp(what, "walk")) pretend.walkMs = limit(val ? atof(val) : 10, 1, 600) * 1000;
    else { puts("ERR like this: pretend temp -5"); return; }
    printf("OK pretend %s\n", what);
  } else if (!strcasecmp(cmd, "set") && arg) {
    char *key = strtok(arg, " "), *val = strtok(nullptr, " ");
    if (!key || !val) { puts("ERR like this: set loud 0.6"); return; }
    const float v = atof(val);
    bool boot = false;
    if (!strcasecmp(key, "shake")) cfg.shakeG = limit(v, 0.2f, 4);
    else if (!strcasecmp(key, "loud")) cfg.loud = limit(v, 0.1f, 1);
    else if (!strcasecmp(key, "cold")) cfg.coldC = limit(v, -20, 30);
    else if (!strcasecmp(key, "tempoffset")) cfg.tempOffset = limit(v, -20, 20);
    else if (!strcasecmp(key, "doze")) cfg.dozeS = limit(v, 5, 3600);
    else if (!strcasecmp(key, "sleep")) cfg.sleepS = limit(v, 10, 7200);
    else if (!strcasecmp(key, "bright")) cfg.bright = limit(v, 5, 100);
    else if (!strcasecmp(key, "rotate")) { cfg.rotate = (int)v & 3; boot = true; }
    else if (!strcasecmp(key, "imurotate")) cfg.imuRotate = (int)v & 3;
    else { puts("ERR unknown key, try: help"); return; }
    if (cfg.sleepS <= cfg.dozeS) cfg.sleepS = cfg.dozeS + 10;
    store::save(); printf("OK %s\n", key);
    if (boot) esp_restart();
  } else if ((!strcasecmp(cmd, "camera") || !strcasecmp(cmd, "meet") || !strcasecmp(cmd, "motor") || !strcasecmp(cmd, "phone")) && arg) {
    const bool on = !strcasecmp(arg, "on");
    if (!strcasecmp(cmd, "camera")) cfg.camera = on;
    else if (!strcasecmp(cmd, "motor")) cfg.motor = on;
    else { (!strcasecmp(cmd, "phone") ? cfg.phone : cfg.meet) = on; meet::refresh(); }
    store::save(); printf("OK %s %s\n", cmd, on ? "on" : "off");
  } else if (!strcasecmp(cmd, "defaults")) { store::factoryReset(); puts("OK goodbye, hello"); fflush(stdout); vTaskDelay(pdMS_TO_TICKS(200)); esp_restart(); }
  else help();
}

static void task(void *) {
  static char line[128];
  int n = 0;
  for (;;) {
    uint8_t c;
    if (usb_serial_jtag_read_bytes(&c, 1, portMAX_DELAY) != 1) continue;
    if (c == '\n' || c == '\r') { line[n] = 0; if (n) console::run(line); n = 0; fflush(stdout); }
    else if (n < (int)sizeof line - 1 && c >= 32) line[n++] = c;
  }
}

void console::begin() {
  usb_serial_jtag_driver_config_t c = USB_SERIAL_JTAG_DRIVER_CONFIG_DEFAULT();
  ESP_ERROR_CHECK(usb_serial_jtag_driver_install(&c));
  usb_serial_jtag_vfs_use_driver();
  xTaskCreate(task, "console", 5 * 1024, nullptr, 3, nullptr);
}
