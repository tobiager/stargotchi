# La estrella AMOLED

← [Todas las guías](README.md)

Una placa, una batería y una pantalla más nítida y brillante. A cambio no tiene cámara, así que no te ve.

## Qué comprar

| Pieza | Aprox. | Notas |
|---|---|---|
| [Waveshare ESP32-S3-Touch-AMOLED-1.75](https://www.waveshare.com/esp32-s3-touch-amoled-1.75.htm) | USD 31,99 | de 29,99 a 39,99 según la versión |
| LiPo de 3,7 V, unos 500 mAh, ficha MX1.25, con protección | ~USD 7 | de hasta 6 × 30 × 40 mm |
| Carcasa impresa y cuatro tornillos autorroscantes M2 × 8 | ~USD 2 | PLA o PETG |

El hueco de la carcasa está pensado para la versión **con estuche** (SKU 31262, 51 mm). La placa sola (31261) es más chica: medila y cambiá el hueco de la pantalla en [la página de la carcasa](https://tobiager.github.io/stargotchi/#/shell), o centrala con cinta de espuma.

## Armalo

1. Conectá la placa e [instalá el software](install.md). Tendría que abrir los ojos.
2. En la consola escribí `status`. Tiene que decir `motion QMI8658`, `touch ok` y `sound ok`. Sacudilo.
3. **Revisá la ficha de la batería con un multímetro** contra la marca `+` de la placa antes de enchufarla. Hay fichas iguales cableadas al revés. Leé también [el paso de la batería](build.md#5-ponele-el-corazón).
4. Imprimí [el anillo](../../hardware/stl/amoled_fit.stl) y fijate que la placa entre. Después [el frente](../../hardware/stl/amoled_front.stl) y [la tapa](../../hardware/stl/amoled_back.stl), apoyados sobre el lado plano, sin soportes.
5. Apoyá la placa con el USB-C en el valle de abajo, cinta de espuma, batería, tapa y cuatro tornillos.
6. Si quedó cabeza abajo, escribí `set rotate 2`. Esta pantalla solo gira media vuelta, así que montala con el USB-C arriba o abajo.

Sigue: [instalar y ajustar](install.md), y después los [extras](extras.md).
