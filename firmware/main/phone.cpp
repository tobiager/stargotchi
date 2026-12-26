// Lets one phone or computer in over Bluetooth: the same words as the USB console, sent through the air.
//
// Who may come in: somebody touches his face, he shows six digits, and that person types them in the app.
//   pair              ->  pair commit <hash of his key and salt>
//   pair <phone key>  ->  pair key <his key> <salt>, and the six digits on his screen
//   hello             ->  hello <version> <board> <nonce> <name>
//   auth <proof>      ->  auth ok <his proof>, and from there on every console word works
// Both sides work out the same secret without ever sending it (ECDH on P-256). The digits come from both keys and
// the salt he had already committed to, so nobody in the middle can fake them. He remembers up to four people.
#include "app.h"
#include "sdkconfig.h"
#if CONFIG_SG_MEET
#include "board.h"
#include "esp_app_desc.h"
#include "esp_log.h"
#include "esp_random.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"
#include "freertos/queue.h"
#include "freertos/task.h"
#include "host/ble_hs.h"
#include "mbedtls/ecdh.h"
#include "mbedtls/ecp.h"
#include "mbedtls/md.h"
#include "mbedtls/sha256.h"
#include "services/gap/ble_svc_gap.h"
#include "services/gatt/ble_svc_gatt.h"
#include <stdio.h>
#include <string.h>

// 57a26074-c4b1-4e5a-9d3e-57a2607400xx: 01 the service, 02 what you say, 03 what he answers
#define SG_UUID(n) BLE_UUID128_INIT(n, 0x00, 0x74, 0x60, 0xa2, 0x57, 0x3e, 0x9d, 0x5a, 0x4e, 0xb1, 0xc4, 0x74, 0x60, 0xa2, 0x57)
static const ble_uuid128_t SVC = SG_UUID(1), RX = SG_UUID(2), TX = SG_UUID(3);
constexpr int KEY = 32, PUB = 65;
struct Line { char t[232]; };
static QueueHandle_t lines;
static uint16_t conn = BLE_HS_CONN_HANDLE_NONE, txHandle;
static volatile bool open, liveOn; static bool heard_;
static uint8_t nonce[16], fresh[KEY]; static bool haveFresh; static int64_t freshAt;
static struct { mbedtls_mpi d; uint8_t pub[PUB], salt[16]; bool ready; } mine;

// ── small tools ──
static void hex(const uint8_t *b, int n, char *out) { for (int i = 0; i < n; i++) sprintf(out + i * 2, "%02x", b[i]); }
static bool unhex(const char *s, uint8_t *out, int n) { if (!s || strlen(s) != (size_t)n * 2) return false; for (int i = 0; i < n; i++) { unsigned v; if (sscanf(s + i * 2, "%2x", &v) != 1) return false; out[i] = v; } return true; }
static int rnd(void *, unsigned char *b, size_t n) { esp_fill_random(b, n); return 0; }        // the radio is on, so this is real noise
static void proof(const uint8_t key[KEY], const char *who, uint8_t out[32]) {
  uint8_t m[sizeof nonce + 8]; const size_t n = strlen(who); memcpy(m, nonce, sizeof nonce); memcpy(m + sizeof nonce, who, n);
  mbedtls_md_hmac(mbedtls_md_info_from_type(MBEDTLS_MD_SHA256), key, KEY, m, sizeof nonce + n, out);
}
static bool same(const uint8_t *a, const uint8_t *b, int n) { uint8_t d = 0; for (int i = 0; i < n; i++) d |= a[i] ^ b[i]; return !d; }

// ── his voice ── whatever this task prints goes out in pieces the phone puts back together
static int speak(void *, const char *b, int n) {
  for (int at = 0; at < n && conn != BLE_HS_CONN_HANDLE_NONE;) {
    const int mtu = ble_att_mtu(conn), k = n - at < mtu - 3 ? n - at : mtu - 3;
    os_mbuf *m = ble_hs_mbuf_from_flat(b + at, k);
    if (!m || ble_gatts_notify_custom(conn, txHandle, m) != 0) { vTaskDelay(pdMS_TO_TICKS(15)); static int tries; if (++tries < 40) continue; tries = 0; break; }
    at += k;
  }
  return n;
}

// ── being let in ──
static void newKey() {
  mbedtls_ecp_group g; mbedtls_ecp_point q; mbedtls_ecp_group_init(&g); mbedtls_ecp_point_init(&q); mbedtls_mpi_free(&mine.d); mbedtls_mpi_init(&mine.d); size_t n = 0;
  mine.ready = !mbedtls_ecp_group_load(&g, MBEDTLS_ECP_DP_SECP256R1) && !mbedtls_ecp_gen_keypair(&g, &mine.d, &q, rnd, nullptr) && !mbedtls_ecp_point_write_binary(&g, &q, MBEDTLS_ECP_PF_UNCOMPRESSED, &n, mine.pub, PUB) && n == PUB;
  esp_fill_random(mine.salt, sizeof mine.salt); mbedtls_ecp_point_free(&q); mbedtls_ecp_group_free(&g);
}
static bool agree(const uint8_t theirs[PUB], uint8_t key[KEY]) {
  mbedtls_ecp_group g; mbedtls_ecp_point q; mbedtls_mpi z; mbedtls_ecp_group_init(&g); mbedtls_ecp_point_init(&q); mbedtls_mpi_init(&z); uint8_t x[10 + 32] = "stargotchi";
  const bool ok = !mbedtls_ecp_group_load(&g, MBEDTLS_ECP_DP_SECP256R1) && !mbedtls_ecp_point_read_binary(&g, &q, theirs, PUB) && !mbedtls_ecp_check_pubkey(&g, &q) && !mbedtls_ecdh_compute_shared(&g, &z, &q, &mine.d, rnd, nullptr) && !mbedtls_mpi_write_binary(&z, x + 10, 32);
  mbedtls_sha256(x, sizeof x, key, 0); mbedtls_mpi_free(&z); mbedtls_ecp_point_free(&q); mbedtls_ecp_group_free(&g); return ok;
}
static void pair(const char *arg) {
  char a[2 * PUB + 1], b[33];
  if (!arg || !*arg) {
    petLock(); const bool touched = pet.touchedAgo() < 60; petUnlock();
    if (!touched && esp_timer_get_time() > 120000000LL) { puts("pair touch"); return; }           // two minutes of grace after switching him on
    newKey(); if (!mine.ready) { puts("ERR pair"); return; }
    uint8_t m[PUB + 16], h[32]; memcpy(m, mine.pub, PUB); memcpy(m + PUB, mine.salt, 16); mbedtls_sha256(m, sizeof m, h, 0);
    char c[65]; hex(h, 32, c); printf("pair commit %s\n", c); return;
  }
  uint8_t theirs[PUB];
  if (!mine.ready || !unhex(arg, theirs, PUB) || !agree(theirs, fresh)) { puts("ERR pair"); return; }
  mine.ready = false; haveFresh = true; freshAt = esp_timer_get_time();
  uint8_t m[2 * PUB + 16], h[32]; memcpy(m, mine.pub, PUB); memcpy(m + PUB, theirs, PUB); memcpy(m + 2 * PUB, mine.salt, 16); mbedtls_sha256(m, sizeof m, h, 0);
  petLock(); pet.showCode(((uint32_t)h[0] << 24 | h[1] << 16 | h[2] << 8 | h[3]) % 1000000, 60); petUnlock();
  hex(mine.pub, PUB, a); hex(mine.salt, 16, b); printf("pair key %s %s\n", a, b);
}
static void hello() {
  esp_fill_random(nonce, sizeof nonce); heard_ = true; char n[33]; hex(nonce, 16, n);
  printf("hello %s %s %s %s\n", esp_app_get_description()->version, board::NAME, n, cfg.name);
}
static void auth(const char *arg) {
  uint8_t theirs[32], ours[32], me[32]; const uint8_t *key = nullptr;
  if (!heard_ || !unhex(arg, theirs, 32)) { puts("auth no"); return; }
  if (haveFresh && esp_timer_get_time() - freshAt < 90000000LL) { proof(fresh, "phone", ours); if (same(ours, theirs, 32)) { store::addOwner(fresh); key = fresh; haveFresh = false; meet::refresh(); } }
  for (int i = 0; !key && i < store::owners(); i++) { proof(store::owner(i), "phone", ours); if (same(ours, theirs, 32)) key = store::owner(i); }
  heard_ = false;                                                                                 // one try for each hello
  if (!key) { vTaskDelay(pdMS_TO_TICKS(400)); puts("auth no"); return; }
  proof(key, "star", me); char c[65]; hex(me, 32, c); printf("auth ok %s\n", c); open = true;
  petLock(); pet.hideCode(); pet.react(sg::RE_HAPPY); petUnlock();
}

static void task(void *) {
  stdout = fwopen(nullptr, speak); setvbuf(stdout, nullptr, _IOFBF, 1024);
  static Line l; int64_t told = 0;
  for (;;) {
    if (xQueueReceive(lines, &l, pdMS_TO_TICKS(250)) == pdTRUE) {
      char *arg = strchr(l.t, ' '); if (arg) *arg++ = 0;
      if (!strcmp(l.t, "hello")) hello();
      else if (!strcmp(l.t, "pair")) pair(arg);
      else if (!strcmp(l.t, "auth")) auth(arg);
      else if (!open) puts("ERR locked");
      else if (!strcmp(l.t, "live")) { liveOn = !arg || strcmp(arg, "off"); puts("OK live"); }
      else { if (arg) arg[-1] = ' '; console::run(l.t); }
      fflush(stdout);
    }
    if (open && liveOn && esp_timer_get_time() - told > 900000) { told = esp_timer_get_time(); console::live(); fflush(stdout); }
  }
}

// ── the radio's side ──
static int written(uint16_t, uint16_t, ble_gatt_access_ctxt *c, void *) {
  static Line l; static int n;
  if (c->op != BLE_GATT_ACCESS_OP_WRITE_CHR) return c->op == BLE_GATT_ACCESS_OP_READ_CHR ? 0 : BLE_ATT_ERR_UNLIKELY;
  for (os_mbuf *m = c->om; m; m = SLIST_NEXT(m, om_next)) for (int i = 0; i < m->om_len; i++) {
    const char ch = m->om_data[i];
    if (ch == '\n') { l.t[n] = 0; if (n) xQueueSend(lines, &l, 0); n = 0; } else if (n < (int)sizeof l.t - 1 && ch >= 32) l.t[n++] = ch;
  }
  return 0;
}
static const ble_gatt_chr_def CHRS[] = {
  {.uuid = &RX.u, .access_cb = written, .flags = BLE_GATT_CHR_F_WRITE | BLE_GATT_CHR_F_WRITE_NO_RSP},
  {.uuid = &TX.u, .access_cb = written, .flags = BLE_GATT_CHR_F_NOTIFY, .val_handle = &txHandle}, {}};
static const ble_gatt_svc_def SVCS[] = {{.type = BLE_GATT_SVC_TYPE_PRIMARY, .uuid = &SVC.u, .characteristics = CHRS}, {}};

void phone::begin() {
  lines = xQueueCreate(6, sizeof(Line)); mbedtls_mpi_init(&mine.d);
  ble_svc_gap_init(); ble_svc_gatt_init(); ble_gatts_count_cfg(SVCS); ble_gatts_add_svcs(SVCS); ble_svc_gap_device_name_set("Stargotchi"); ble_att_set_preferred_mtu(247);
  xTaskCreate(task, "phone", 9 * 1024, nullptr, 3, nullptr);
}
const void *phone::service() { return &SVC; }
bool phone::connected() { return conn != BLE_HS_CONN_HANDLE_NONE; }
bool phone::trusted() { return open; }
/** Connecting and hanging up. Gives true when the star should start calling again. */
bool phone::event(void *e_) {
  auto *e = (ble_gap_event *)e_;
  if (e->type == BLE_GAP_EVENT_CONNECT) { if (e->connect.status == 0) conn = e->connect.conn_handle; open = false; liveOn = false; heard_ = false; return true; }
  if (e->type == BLE_GAP_EVENT_DISCONNECT) { conn = BLE_HS_CONN_HANDLE_NONE; open = false; liveOn = false; heard_ = haveFresh = false; petLock(); pet.hideCode(); petUnlock(); return true; }
  return e->type == BLE_GAP_EVENT_ADV_COMPLETE;
}
#endif
