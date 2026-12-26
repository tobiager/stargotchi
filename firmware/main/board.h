// Everything that differs between the two builds lives in this file.
// To port him to another board, add a block here and a choice in Kconfig.projbuild.
#pragma once
#include "sdkconfig.h"

namespace board {
#if CONFIG_SG_BOARD_CAMERA
// Seeed XIAO ESP32S3 Sense plugged into the Seeed Round Display for XIAO.
constexpr const char *NAME = "camera";
constexpr int  SCREEN = 240, STRIP = 24;
constexpr bool QSPI = false;
constexpr int  LCD_CS = 2, LCD_DC = 4, LCD_SCLK = 7, LCD_D0 = 9, LCD_D1 = -1, LCD_D2 = -1, LCD_D3 = -1, LCD_RST = -1, LCD_BL = 43;
constexpr int  X_GAP = 0;
constexpr int  I2C_SDA = 5, I2C_SCL = 6, TOUCH_INT = 44, TOUCH_RST = -1;   // CHSC6X
constexpr int  PDM_CLK = 42, PDM_DATA = 41;
constexpr int  BAT_ADC_GPIO = 1;                        // battery / 2, needs the KE switch on
constexpr bool ES7210_MIC = false, AXP2101 = false;
#elif CONFIG_SG_BOARD_AMOLED
// Waveshare ESP32-S3-Touch-AMOLED-1.75: everything is already on it.
constexpr const char *NAME = "amoled";
constexpr int  SCREEN = 466, STRIP = 24;
constexpr bool QSPI = true;
constexpr int  LCD_CS = 12, LCD_DC = -1, LCD_SCLK = 38, LCD_D0 = 4, LCD_D1 = 5, LCD_D2 = 6, LCD_D3 = 7, LCD_RST = 39, LCD_BL = -1;
constexpr int  X_GAP = 6;
constexpr int  I2C_SDA = 15, I2C_SCL = 14, TOUCH_INT = 11, TOUCH_RST = 40;  // CST9217
constexpr int  PDM_CLK = -1, PDM_DATA = -1;
constexpr int  BAT_ADC_GPIO = -1;
constexpr bool ES7210_MIC = true, AXP2101 = true;
#endif
}  // namespace board
