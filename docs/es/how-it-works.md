# Cómo funciona

← [Todas las guías](README.md)

```mermaid
flowchart LR
  A[cámara, táctil, micrófono,<br>movimiento, frío] --> S[Sentidos]
  B[otra estrella] -->|ADN por Bluetooth| S
  S --> P[Mascota<br>humor, reacciones, resortes]
  D[ADN<br>26 bytes] --> P
  P --> R[Dibujo<br>fila por fila]
  R --> W[canvas en el navegador]
  R --> L[pantalla redonda]
```

**Un solo motor.** Todo lo que está en `core/` es C++17 puro, sin sistema operativo, sin hardware y sin pedir memoria. El sitio lo compila a WebAssembly, 104 KB, y las placas compilan los mismos archivos. No hay nada que mantener igual a mano.

**Sentidos.** `firmware/main/sensors.cpp` llena una estructura chiquita treinta veces por segundo. El sonido es un número: cuántos decibeles estuvo el último instante por encima del ambiente. La inclinación se mide contra cómo cuelga normalmente, así una estrella en una mochila igual se duerme.

**Sentimientos.** Cada evento tiene una reacción en su ADN. Los rasgos tuercen las reglas: uno valiente se asusta menos, uno calentón se enoja con menos toques, uno dormilón cabecea antes.

**Movimiento.** Nunca salta de una pose a otra. Dieciséis valores, como hacia dónde mira o cuánto sonríe, son resortes que persiguen un objetivo.

**Dibujo.** Una forma es una tabla con el ancho del ojo a cada altura. Cada fila se muestrea cuatro veces para que los bordes sean suaves, con números enteros por píxel, porque el chip es mucho más rápido así. Las filas van a la pantalla en tiras finas, así nunca necesita la imagen entera en memoria, y solo se mandan las filas que ocupa.

**Vista.** Los modelos de Espressif buscan la cara más cercana, después una mano, y después qué está haciendo la mano. Todo en el chip.

**Notar una sacudida sin sensor de movimiento.** La misma imagen se corta en 64 cuadrados. Si casi todos cambian a la vez, varias veces seguidas, no se mueve el mundo: se mueve él. Alguien que pasa solo cambia algunos, y una lámpara los cambia una sola vez. Son 40 líneas en [`core/include/stargotchi/shake.h`](../../core/include/stargotchi/shake.h), con tests.

**El cuerpo.** [`web/js/shell.js`](../../web/js/shell.js) es una fórmula: para cualquier punto del espacio dice a qué distancia está el plástico. La web la convierte en el cuerpo que ves y en el archivo que imprimís, y `npm run shell` escribe los de `hardware/stl`.

**Cualquier forma sirve.** El contorno es una línea, y no importa quién la dibujó. La fórmula prueba miles de puntos adentro y pone los cuatro tornillos y los agujeros del micrófono donde hay más lugar, lejos de la batería y del cable. Si el contorno queda muy justo alrededor de la pantalla, la cámara o un tornillo, se infla ahí y en ningún otro lado. `tools/check_bodies.mjs` construye 106, algunos absurdos a propósito, y mide el aire alrededor de cada pieza.

## ADN

26 bytes: 50 medios bytes y una suma de control que detecta errores de tipeo. Escrito en base 32, sin I, L, O ni U, queda en 42 letras.

| Medios bytes | Qué |
|---|---|
| 1 | versión |
| 6 | los ojos: forma, pupila, estampado, mirada, brillo, en qué se diferencia el derecho |
| 5 | lo que lleva puesto: en los ojos, en la cabeza, cejas, cachetes, boca |
| 15 | cinco colores, 4 bits por canal |
| 5 | tamaño, separación, inclinación, alto, pupilas |
| 6 | rasgos |
| 12 | la reacción a cada evento |

Eso da 16⁷ × 8⁴ caras, alrededor de 1,1 billones, antes de los colores y los tamaños. Cuando nace, lo común sale más seguido que lo raro; qué tan raro salió se calcula con las mismas tablas, en [`core/src/dna.cpp`](../../core/src/dna.cpp).

## Encuentros

Cada estrella repite un aviso Bluetooth de 31 bytes, lo máximo que entra: una marca, `S` y su ADN. Escucha a las demás más o menos el 6% del tiempo. Si hay una más o menos al alcance del brazo, se saludan, y cada una se pone el color de la otra por diez minutos.

No hay emparejamiento ni conexión, y nada de lo que recibe se guarda como propio. Lo único que queda es un número por cada estrella conocida, para contar amigos.

**Privacidad.** Cualquiera que esté cerca con un escáner Bluetooth puede ver que hay una estrella y leer su ADN. La dirección cambia cada vez que se reinicia, pero el ADN no. Se apaga con `meet off`. Las imágenes y el sonido nunca salen del chip, y no usa Wi-Fi.
