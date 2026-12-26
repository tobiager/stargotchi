// Sends the pet to the screen in thin strips: one is drawn while the last one travels over DMA.
#include "app.h"
#include "board.h"
#include "driver/ledc.h"
#include "driver/spi_master.h"
#include "esp_check.h"
#include "esp_heap_caps.h"
#include "esp_lcd_panel_io.h"
#include "esp_lcd_panel_ops.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#if CONFIG_SG_BOARD_AMOLED
#include "esp_lcd_co5300.h"
#else
#include "esp_lcd_gc9a01.h"
#endif

static esp_lcd_panel_handle_t panel;
static uint16_t *strip[2];
static SemaphoreHandle_t freeStrips;
static int lastTop = 0, lastEnd = board::SCREEN;

static bool IRAM_ATTR sent(esp_lcd_panel_io_handle_t, esp_lcd_panel_io_event_data_t *, void *) {
  BaseType_t woke = pdFALSE;
  xSemaphoreGiveFromISR(freeStrips, &woke);
  return woke == pdTRUE;
}

void display::begin() {
  const size_t bytes = board::SCREEN * board::STRIP * 2;
  freeStrips = xSemaphoreCreateCounting(2, 2);
  for (auto &s : strip) { s = (uint16_t *)heap_caps_malloc(bytes, MALLOC_CAP_DMA | MALLOC_CAP_INTERNAL); assert(s); }

  spi_bus_config_t bus = {};
  bus.sclk_io_num = board::LCD_SCLK;
  bus.data0_io_num = board::LCD_D0; bus.data1_io_num = board::LCD_D1;
  bus.data2_io_num = board::LCD_D2; bus.data3_io_num = board::LCD_D3;
  bus.data4_io_num = bus.data5_io_num = bus.data6_io_num = bus.data7_io_num = -1;
  bus.max_transfer_sz = bytes;
  ESP_ERROR_CHECK(spi_bus_initialize(SPI2_HOST, &bus, SPI_DMA_CH_AUTO));

  esp_lcd_panel_io_spi_config_t io = {};
  io.cs_gpio_num = (gpio_num_t)board::LCD_CS; io.dc_gpio_num = (gpio_num_t)board::LCD_DC;
  io.pclk_hz = 40 * 1000 * 1000; io.trans_queue_depth = 4;
  io.on_color_trans_done = sent;
  io.lcd_cmd_bits = board::QSPI ? 32 : 8; io.lcd_param_bits = 8;
  io.flags.quad_mode = board::QSPI;
  esp_lcd_panel_io_handle_t handle;
  ESP_ERROR_CHECK(esp_lcd_new_panel_io_spi((esp_lcd_spi_bus_handle_t)SPI2_HOST, &io, &handle));

  esp_lcd_panel_dev_config_t dev = {};
  dev.reset_gpio_num = (gpio_num_t)board::LCD_RST; dev.bits_per_pixel = 16;
#if CONFIG_SG_BOARD_AMOLED
  co5300_vendor_config_t vendor = {};
  vendor.flags.use_qspi_interface = 1;
  dev.rgb_ele_order = LCD_RGB_ELEMENT_ORDER_RGB; dev.vendor_config = &vendor;
  ESP_ERROR_CHECK(esp_lcd_new_panel_co5300(handle, &dev, &panel));
#else
  dev.rgb_ele_order = LCD_RGB_ELEMENT_ORDER_BGR;
  ESP_ERROR_CHECK(esp_lcd_new_panel_gc9a01(handle, &dev, &panel));
#endif
  ESP_ERROR_CHECK(esp_lcd_panel_reset(panel));
  ESP_ERROR_CHECK(esp_lcd_panel_init(panel));
#if CONFIG_SG_BOARD_AMOLED
  // The controller has 480 columns and the glass 466, so upside down the spare ones are on the other side.
  // This panel can't do quarter turns.
  const bool flip = cfg.rotate == 2;
  esp_lcd_panel_set_gap(panel, flip ? 480 - board::SCREEN - board::X_GAP : board::X_GAP, 0);
  if (flip) esp_lcd_panel_mirror(panel, true, true);
#else
  esp_lcd_panel_invert_color(panel, true);
  esp_lcd_panel_swap_xy(panel, cfg.rotate & 1);
  esp_lcd_panel_mirror(panel, cfg.rotate == 1 || cfg.rotate == 2, cfg.rotate >= 2);
#endif
  esp_lcd_panel_disp_on_off(panel, true);

  if (board::LCD_BL >= 0) {
    ledc_timer_config_t t = {};
    t.speed_mode = LEDC_LOW_SPEED_MODE; t.duty_resolution = LEDC_TIMER_8_BIT; t.timer_num = LEDC_TIMER_0; t.freq_hz = 5000; t.clk_cfg = LEDC_AUTO_CLK;
    ledc_timer_config(&t);
    ledc_channel_config_t c = {};
    c.gpio_num = board::LCD_BL; c.speed_mode = LEDC_LOW_SPEED_MODE; c.channel = LEDC_CHANNEL_0; c.timer_sel = LEDC_TIMER_0;
    ledc_channel_config(&c);
  }
  brightness(1);
}

void display::brightness(float v) {
  static int last = -1;
  int b = (int)(v * cfg.bright);                                       // 0..100
  b = b < 1 ? 1 : b > 100 ? 100 : b;
  if (b == last) return;
  last = b;
#if CONFIG_SG_BOARD_AMOLED
  esp_lcd_panel_co5300_set_brightness(panel, b);
#else
  if (board::LCD_BL >= 0) { ledc_set_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0, b * 255 / 100); ledc_update_duty(LEDC_LOW_SPEED_MODE, LEDC_CHANNEL_0); }
#endif
}

void display::show(sg::Pet &p) {
  // Only the rows he covers now, plus the ones he covered a moment ago, need sending.
  int top, end;
  p.rows(top, end);
  int a = top < lastTop ? top : lastTop, b = end > lastEnd ? end : lastEnd;
  lastTop = top; lastEnd = end;
  a &= ~1; b = (b + 1) & ~1;                                           // the AMOLED wants even rows
  if (b > board::SCREEN) b = board::SCREEN;
  static int which = 0;
  for (int y = a; y < b; y += board::STRIP) {
    const int n = y + board::STRIP > b ? b - y : board::STRIP;
    xSemaphoreTake(freeStrips, portMAX_DELAY);
    p.render565(strip[which], y, n, true);
    if (esp_lcd_panel_draw_bitmap(panel, 0, y, board::SCREEN, y + n, strip[which]) != ESP_OK) xSemaphoreGive(freeStrips);
    which ^= 1;
  }
}
