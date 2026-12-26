// Who he is and who he knows, kept in flash. Updating the firmware does not touch it.
#include "app.h"
#include "esp_random.h"
#include "nvs_flash.h"
#include <string.h>

Settings cfg;
static uint32_t known[64];
static int knownN;
static uint8_t own[4][32];                                               // the phones he trusts
static int ownN;

static void defaults() {
  cfg = {};
  strcpy(cfg.name, "stargotchi");
  cfg.shakeG = 0.75f; cfg.loud = 0.55f; cfg.coldC = 10; cfg.dozeS = 30; cfg.sleepS = 75;
  cfg.bright = 90; cfg.camera = cfg.meet = cfg.motor = cfg.phone = true;
}

void store::load() {
  esp_err_t e = nvs_flash_init();
  if (e == ESP_ERR_NVS_NO_FREE_PAGES || e == ESP_ERR_NVS_NEW_VERSION_FOUND) { nvs_flash_erase(); e = nvs_flash_init(); }
  ESP_ERROR_CHECK(e);
  defaults();
  nvs_handle_t h;
  bool born = true;
  if (nvs_open("star", NVS_READONLY, &h) == ESP_OK) {
    uint8_t d[sg::DNA_BYTES]; size_t n = sizeof d;
    if (nvs_get_blob(h, "dna", d, &n) == ESP_OK && n == sizeof d && sg::unpackDna(d, cfg.dna)) born = false;
    n = sizeof cfg.name; nvs_get_str(h, "name", cfg.name, &n);
    struct { char k[3]; float *v; } f[] = {{"sh", &cfg.shakeG}, {"lo", &cfg.loud}, {"co", &cfg.coldC}, {"to", &cfg.tempOffset}, {"do", &cfg.dozeS}, {"sl", &cfg.sleepS}};
    for (auto &x : f) { uint32_t u; if (nvs_get_u32(h, x.k, &u) == ESP_OK) memcpy(x.v, &u, 4); }
    uint8_t b;
    if (nvs_get_u8(h, "ro", &b) == ESP_OK) cfg.rotate = b & 3;
    if (nvs_get_u8(h, "ir", &b) == ESP_OK) cfg.imuRotate = b & 3;
    if (nvs_get_u8(h, "br", &b) == ESP_OK) cfg.bright = b;
    if (nvs_get_u8(h, "fl", &b) == ESP_OK) { cfg.camera = b & 1; cfg.meet = b & 2; cfg.motor = b & 4; cfg.phone = !(b & 8); }
    nvs_get_u32(h, "st", &cfg.steps);
    n = sizeof known; if (nvs_get_blob(h, "known", known, &n) == ESP_OK) knownN = n / 4;
    n = sizeof cfg.addr; nvs_get_blob(h, "ad", cfg.addr, &n);
    n = sizeof own; if (nvs_get_blob(h, "own", own, &n) == ESP_OK) ownN = n / 32;
    nvs_close(h);
  }
  if (born) { cfg.dna = sg::rollDna(esp_random()); save(); }          // first time awake: he rolls his own looks
}

void store::save() {
  nvs_handle_t h;
  if (nvs_open("star", NVS_READWRITE, &h) != ESP_OK) return;
  uint8_t d[sg::DNA_BYTES]; sg::packDna(cfg.dna, d);
  nvs_set_blob(h, "dna", d, sizeof d);
  nvs_set_str(h, "name", cfg.name);
  struct { char k[3]; float v; } f[] = {{"sh", cfg.shakeG}, {"lo", cfg.loud}, {"co", cfg.coldC}, {"to", cfg.tempOffset}, {"do", cfg.dozeS}, {"sl", cfg.sleepS}};
  for (auto &x : f) { uint32_t u; memcpy(&u, &x.v, 4); nvs_set_u32(h, x.k, u); }
  nvs_set_u32(h, "st", cfg.steps);
  nvs_set_u8(h, "ro", cfg.rotate); nvs_set_u8(h, "ir", cfg.imuRotate); nvs_set_u8(h, "br", cfg.bright);
  nvs_set_u8(h, "fl", cfg.camera | cfg.meet << 1 | cfg.motor << 2 | !cfg.phone << 3);
  if (knownN) nvs_set_blob(h, "known", known, knownN * 4);
  nvs_set_blob(h, "ad", cfg.addr, sizeof cfg.addr);
  if (ownN) nvs_set_blob(h, "own", own, ownN * 32); else nvs_erase_key(h, "own");
  nvs_commit(h); nvs_close(h);
}

void store::factoryReset() { nvs_flash_erase(); }
int  store::friends() { return knownN; }
int  store::owners() { return ownN; }
const uint8_t *store::owner(int i) { return own[i]; }
void store::addOwner(const uint8_t key[32]) { if (ownN == 4) { memmove(own, own + 1, 96); ownN--; } memcpy(own[ownN++], key, 32); save(); }   // the oldest one makes room
void store::forgetOwners() { ownN = 0; save(); }
bool store::addFriend(uint32_t id) {
  for (int i = 0; i < knownN; i++) if (known[i] == id) return false;
  if (knownN == 64) { memmove(known, known + 1, sizeof known - 4); knownN--; }
  known[knownN++] = id;
  save();
  return true;
}
