file(GLOB core "${CMAKE_CURRENT_LIST_DIR}/../../core/src/dna.cpp" "${CMAKE_CURRENT_LIST_DIR}/../../core/src/looks.cpp" "${CMAKE_CURRENT_LIST_DIR}/../../core/src/pet.cpp" "${CMAKE_CURRENT_LIST_DIR}/../../core/src/render.cpp")
set(srcs main.cpp display.cpp sensors.cpp meet.cpp phone.cpp store.cpp console.cpp)
set(reqs nvs_flash bt mbedtls esp_lcd esp_adc esp_driver_i2c esp_driver_i2s esp_driver_gpio esp_driver_spi esp_driver_ledc esp_driver_tsens esp_driver_usb_serial_jtag esp_timer esp_app_format)

# Whatever a board does not use is dropped by the linker.
list(APPEND reqs esp_lcd_gc9a01 esp_lcd_co5300 esp32-camera human_face_detect hand_detect hand_gesture_recognition)
if(CONFIG_SG_CAMERA)
    list(APPEND srcs vision.cpp)
endif()

idf_component_register(SRCS ${srcs} ${core} INCLUDE_DIRS . ../../core/include PRIV_REQUIRES ${reqs})
target_compile_options(${COMPONENT_LIB} PRIVATE -O2 -Wno-missing-field-initializers)
