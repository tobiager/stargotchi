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
       "pretend temp <C>  or: sound <0..1>, walk <seconds>, off\n"
       "steps [n]         how far he has walked with you\n"
       "set <key> <n>     shake loud cold tempoffset doze sleep bright rotate imurotate\n"
       "camera on|off     meet on|off     motor on|off\n"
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

static void run(char *line) {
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
    strncpy(cfg.name, arg, 16); cfg.name[16] = 0; store::save(); printf("OK name %s\n", cfg.name);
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
  } else if (!strcasecmp(cmd, "hw")) { sensors::parts(); puts("OK hw");
  } else if (!strcasecmp(cmd, "steps")) {
    petLock(); if (arg) { pet.steps.today = cfg.steps = strtoul(arg, nullptr, 10); } const unsigned long n = pet.steps.today; petUnlock();
    if (arg) store::save();
    printf("OK steps %lu\n", n);
  } else if (!strcasecmp(cmd, "pretend") && arg) {
    char *what = strtok(arg, " "), *val = strtok(nullptr, " ");
    if (!strcasecmp(what, "off")) pretend = {NAN, -1, 0, 0};
    else if (!strcasecmp(what, "temp") && val) pretend.temp = limit(atof(val), -40, 85);
    else if (!strcasecmp(what, "sound") && val) pretend.loud = limit(atof(val), 0, 1);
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
  } else if ((!strcasecmp(cmd, "camera") || !strcasecmp(cmd, "meet") || !strcasecmp(cmd, "motor")) && arg) {
    const bool on = !strcasecmp(arg, "on");
    if (!strcasecmp(cmd, "camera")) cfg.camera = on;
    else if (!strcasecmp(cmd, "motor")) cfg.motor = on;
    else { cfg.meet = on; meet::refresh(); }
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
    if (c == '\n' || c == '\r') { line[n] = 0; if (n) run(line); n = 0; fflush(stdout); }
    else if (n < (int)sizeof line - 1 && c >= 32) line[n++] = c;
  }
}

void console::begin() {
  usb_serial_jtag_driver_config_t c = USB_SERIAL_JTAG_DRIVER_CONFIG_DEFAULT();
  ESP_ERROR_CHECK(usb_serial_jtag_driver_install(&c));
  usb_serial_jtag_vfs_use_driver();
  xTaskCreate(task, "console", 5 * 1024, nullptr, 3, nullptr);
}
