# Extras

← [Todas las guías](README.md)

Los mismos tres, con un dibujo de los cables, son [el último paso del manual](https://stargotchi-six.vercel.app/?lang=es#/build/extras).

Al arrancar busca todos los sensores. Sumá uno, reinicialo, escribí `status` y tiene que aparecer. No hay que configurar nada.

**Desconectá la batería y el USB antes de soldar.**

> [!WARNING]
> En el cuerpo cerrado hay lugar para una sola plaquita, de hasta 13 × 10 × 3 mm, en la punta de arriba y envuelta en cinta de poliimida (Kapton). Las de movimiento y de motor más comunes son más grandes: andan con él abierto sobre la mesa, y todavía no entran adentro. Nunca pongas una plaquita, una soldadura pelada ni una punta de cable entre la batería y las placas. Un cuerpo con lugar para más sería un pull request bienvenido.

## Movimiento

*Para la estrella con cámara; la AMOLED ya lo trae.* Sin esto igual se marea: cuando lo sacudís, ve moverse toda la habitación. Un módulo **QMI8658** o **MPU6050**, unos USD 4, le suma la inclinación, cuenta tus pasos y hace que note las sacudidas a oscuras.

| Módulo | XIAO |
|---|---|
| VCC / 3V3 | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

Soldá cables finos en la parte de arriba de las patitas de la XIAO. La pantalla usa los mismos dos cables de datos, y está bien.

## Ronroneo

Un **módulo** con motorcito de vibración de tres pines, unos USD 2. El módulo trae el transistor que el motor necesita: nunca conectes un motor suelto a un pin.

| Módulo | Estrella con cámara | Estrella AMOLED, conector de 8 pines |
|---|---|---|
| VCC | 3V3 | pin 3 (3V3) |
| GND | GND | pin 2 |
| IN | D2 | pin 6 (GPIO17) |

El módulo común, de unos 20 × 15 × 5 mm, todavía no entra en el cuerpo cerrado. En la estrella con cámara ese pin también es el de la tarjeta de memoria de la pantalla, así que dejá esa ranura vacía. Puede vibrar un instante al encender.

## Frío

| | Estrella con cámara | Estrella AMOLED |
|---|---|---|
| Sensor | módulo **SHT40**, unos USD 5 | **DS18B20**, unos USD 2 con una resistencia de 4,7 kΩ |
| Alimentación | 3V3 y GND | pines 3 y 2 del conector |
| Datos | SDA a D4, SCL a D5 | datos al pin 7 (GPIO18), resistencia entre datos y 3V3 |

Pegalo en la punta de arriba, lejos de la batería. Después comparalo con un termómetro y corregí la diferencia con `set tempoffset`.

## Ideas que nadie hizo todavía

- Un parlante en la AMOLED: la placa ya trae amplificador y ficha, falta el código.
- Que crezca: una personalidad que cambie según cómo lo tratás.
- Una tapa solar, una base de carga, un gorro. El cuerpo es una fórmula: [cambialo](change.md#el-cuerpo).

Si hacés alguna, abrí un pull request con una foto.
