// Pets that pass each other say hello. Each one whispers its DNA in a Bluetooth advertisement
// (31 bytes, no pairing) and listens for others. A stranger can make him blush, never change who he is:
// only the phones he trusts can do that, and those come in through phone.cpp.
#include "app.h"
#include "freertos/FreeRTOS.h"
#include "freertos/queue.h"
#include "sdkconfig.h"
#include <string.h>
#if CONFIG_SG_MEET
#include "esp_log.h"
#include "esp_timer.h"
#include "host/ble_hs.h"
#include "nimble/nimble_port.h"
#include "nimble/nimble_port_freertos.h"

static const char *TAG = "meet";
static QueueHandle_t inbox;
static uint8_t addrType;
static bool ready;
static volatile bool resting;                                            // charging or hot: no whispering, no listening. The phone can still come in
constexpr int NEAR_DBM = -68;                                            // roughly arm's length
constexpr int64_t AGAIN_US = 10LL * 60 * 1000000;
static struct { uint32_t id; int64_t at; } recent[8];

// company 0xFFFF (reserved for tests and hobby projects), "S", then the DNA
static int called(ble_gap_event *e, void *);
static void advertise() {
  uint8_t mfg[3 + sg::DNA_BYTES] = {0xFF, 0xFF, 'S'};
  static_assert(2 + sizeof mfg <= 31, "a Bluetooth advertisement holds 31 bytes");
  petLock(); sg::packDna(cfg.dna, mfg + 3); petUnlock();
  const bool door = cfg.phone && !phone::connected(), whisper = cfg.meet && !resting;   // one phone at a time; the others see him, and that's all
  if (!door && !whisper) return;
  ble_hs_adv_fields f = {};
  if (whisper) { f.mfg_data = mfg; f.mfg_data_len = sizeof mfg; }        // no flags: he needs all 31 bytes
  else f.flags = BLE_HS_ADV_F_DISC_GEN | BLE_HS_ADV_F_BREDR_UNSUP;
  if (ble_gap_adv_set_fields(&f) != 0) return;
  if (door) {                                                             // a phone that asks gets his name and what he understands
    ble_hs_adv_fields r = {}; r.uuids128 = (const ble_uuid128_t *)phone::service(); r.num_uuids128 = 1; r.uuids128_is_complete = 1;
    r.name = (const uint8_t *)cfg.name; r.name_len = strnlen(cfg.name, 11); r.name_is_complete = strlen(cfg.name) <= 11;
    ble_gap_adv_rsp_set_fields(&r);
  }
  ble_gap_adv_params p = {};
  p.conn_mode = door ? BLE_GAP_CONN_MODE_UND : BLE_GAP_CONN_MODE_NON; p.disc_mode = door ? BLE_GAP_DISC_MODE_GEN : BLE_GAP_DISC_MODE_NON;
  p.itvl_min = BLE_GAP_ADV_ITVL_MS(400); p.itvl_max = BLE_GAP_ADV_ITVL_MS(600);
  const int rc = ble_gap_adv_start(addrType, nullptr, BLE_HS_FOREVER, &p, called, nullptr);
  if (rc && rc != BLE_HS_EALREADY) ESP_LOGW(TAG, "advertise %d", rc);
}

static int called(ble_gap_event *e, void *) { if (phone::event(e)) advertise(); return 0; }

static int heard(ble_gap_event *e, void *) {
  if (e->type != BLE_GAP_EVENT_DISC || e->disc.rssi < NEAR_DBM) return 0;
  ble_hs_adv_fields f;
  if (ble_hs_adv_parse_fields(&f, e->disc.data, e->disc.length_data) != 0) return 0;
  if (!f.mfg_data || f.mfg_data_len != 3 + sg::DNA_BYTES || memcmp(f.mfg_data, "\xFF\xFFS", 3)) return 0;
  sg::Dna d;
  if (!sg::unpackDna(f.mfg_data + 3, d)) return 0;                     // damaged or not one of us
  uint32_t id = 2166136261u;
  for (int i = 0; i < sg::DNA_BYTES; i++) id = (id ^ f.mfg_data[3 + i]) * 16777619u;
  const int64_t now = esp_timer_get_time();
  int slot = 0;
  for (int i = 0; i < 8; i++) {
    if (recent[i].at && recent[i].id == id && now - recent[i].at < AGAIN_US) return 0;
    if (recent[i].at < recent[slot].at) slot = i;
  }
  recent[slot] = {id, now};
  xQueueSend(inbox, &d, 0);
  return 0;
}

static void listen() {
  ble_gap_disc_params p = {};
  p.passive = 1; p.filter_duplicates = 0;
  p.itvl = BLE_GAP_SCAN_ITVL_MS(640); p.window = BLE_GAP_SCAN_WIN_MS(40);  // awake 6% of the time
  const int rc = ble_gap_disc(addrType, BLE_HS_FOREVER, &p, heard, nullptr);
  if (rc && rc != BLE_HS_EALREADY) ESP_LOGW(TAG, "scan %d", rc);
}

static void onSync() {
  // A new random address every time he boots, so he can't be followed by it. Once somebody links a phone
  // it stays the same: that is how the phone finds him again.
  ble_addr_t a; const bool gen = ble_hs_id_gen_rnd(1, &a) == 0;
  if (store::owners() && cfg.addr[5]) memcpy(a.val, cfg.addr, 6); else memcpy(cfg.addr, a.val, 6);
  if (gen && ble_hs_id_set_rnd(a.val) == 0) addrType = BLE_OWN_ADDR_RANDOM;
  else ble_hs_id_infer_auto(0, &addrType);
  ready = true;
  advertise();
  if (cfg.meet && !resting) listen();
}

void meet::begin() {
  inbox = xQueueCreate(2, sizeof(sg::Dna));
  if (nimble_port_init() != ESP_OK) { ESP_LOGE(TAG, "no Bluetooth"); return; }
  ble_hs_cfg.sync_cb = onSync;
  phone::begin();
  nimble_port_freertos_init([](void *) { nimble_port_run(); nimble_port_freertos_deinit(); });
}
void meet::refresh() {
  if (!ready) return;
  ble_gap_adv_stop(); ble_gap_disc_cancel();
  advertise();
  if (cfg.meet && !resting) listen();
}
void meet::rest(bool on) { if (on == resting) return; resting = on; refresh(); }
bool meet::take(sg::Dna &d) { return inbox && xQueueReceive(inbox, &d, 0) == pdTRUE; }
#else
void meet::begin() {}
void meet::refresh() {}
void meet::rest(bool) {}
bool meet::take(sg::Dna &) { return false; }
#endif
