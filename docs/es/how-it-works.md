# Cómo funciona

← [Todas las guías](README.md)

```mermaid
flowchart LR
  A[cámara, táctil, micrófono,<br>movimiento, frío] --> S[Sentidos]
  B[otra estrella] -->|ADN por Bluetooth| S
  H[tu teléfono] <-->|firmado, por Bluetooth| S
  S --> P[Mascota<br>humor, reacciones, resortes]
  D[ADN<br>26 bytes] --> P
  P --> R[Dibujo<br>fila por fila]
  R --> W[canvas en el navegador]
  R --> L[pantalla redonda]
```

**Un solo motor.** Todo lo que está en `core/` es C++17 puro, sin sistema operativo, sin hardware y sin pedir memoria. El sitio lo compila a WebAssembly, 132 KB, y las placas compilan los mismos archivos. No hay nada que mantener igual a mano.

**Sentidos.** `firmware/main/sensors.cpp` llena una estructura chiquita treinta veces por segundo. El sonido es un número: cuántos decibeles estuvo el último instante por encima del ambiente. La inclinación se mide contra cómo cuelga normalmente, así una estrella en una mochila igual se duerme.

**Sentimientos.** Cada evento tiene una reacción en su ADN. Los rasgos tuercen las reglas: uno valiente se asusta menos, uno calentón se enoja con menos toques, uno dormilón cabecea antes.

**Movimiento.** Nunca salta de una pose a otra. Dieciséis valores, como hacia dónde mira o cuánto sonríe, son resortes que persiguen un objetivo.

**Dibujo.** Un ojo es un óvalo cortado por párpados, que son rectas con pendiente, así que en cada fila alcanza con saber dónde empieza y dónde termina. Cada fila se muestrea cuatro veces para que los bordes sean suaves. Las filas van a la pantalla en tiras finas, así nunca necesita la imagen entera en memoria, y solo se mandan las filas que ocupa.

**Vista.** Los modelos de Espressif buscan la cara más cercana, después una mano, y después qué está haciendo la mano. Todo en el chip.

**La batería.** La placa AMOLED tiene un chip que mide la carga y avisa cuando está el cable. La de la cámara solo da un voltaje, así que el resto lo deduce: un salto de golpe es que lo enchufaron, y una línea quieta arriba de todo es que está lleno. Si se despierta casi sin batería no pudo ver el salto, así que se porta como si estuviera cargando hasta que el voltaje diga otra cosa, y un voltaje que sube minuto tras minuto solo puede ser un cargador: [`power.h`](../../core/include/stargotchi/power.h). En las dos se llena como un vaso, del rojo al verde, en [`core/src/render.cpp`](../../core/src/render.cpp).

**Para no calentarse.** Una batería de litio no se tiene que cargar caliente, y el cerebro está justo delante de ella. Por eso, mientras carga o si el chip pasa los 75 °C, apaga la cámara, deja de buscar otras estrellas y baja el brillo. El teléfono le puede seguir hablando. Vuelve a lo normal cuando está lleno o lo desenchufás. La regla está en [`cool.h`](../../core/include/stargotchi/cool.h). Eso es todo lo que puede hacer un programa: el cargador de la pantalla de la estrella con cámara no tiene cómo sentir la temperatura de la batería, así que nada corta la carga si se calienta de más. Por eso el manual pide entre 5 y 25 °C, y alguien cerca.

**Día y noche.** La imagen de la cámara tiene un brillo promedio. Si sigue oscuro se le agrandan las pupilas y se duerme antes, y entrecierra los ojos cuando vuelve la luz.

**Cabeza abajo.** Aprende cómo cuelga normalmente, y si lo das vuelta se ofende una vez.

**Notar una sacudida sin sensor de movimiento.** La misma imagen se corta en 64 cuadrados. Si casi todos cambian a la vez, varias veces seguidas, no se mueve el mundo: se mueve él. Alguien que pasa solo cambia algunos, y una lámpara los cambia una sola vez. Son 40 líneas en [`core/include/stargotchi/shake.h`](../../core/include/stargotchi/shake.h), con tests.

**Contar pasos.** Un paso es un rebote después de una bajada, y ninguno cuenta hasta que vienen seis con ritmo parejo, así moverlo en la mano nunca suma una caminata. Necesita el sensor de movimiento. [`core/include/stargotchi/steps.h`](../../core/include/stargotchi/steps.h).

**El cuerpo.** [`web/js/shell.js`](../../web/js/shell.js) es una fórmula: para cualquier punto del espacio dice a qué distancia está el plástico. La web la convierte en el cuerpo que ves y en el archivo que imprimís, y `npm run shell` escribe los de `hardware/stl`.

**Por qué parece inflado.** Porque lo está: el frente resuelve la ecuación de una piel estirada con aire atrás (la de Poisson) sobre el contorno, y eso da la altura en cada punto. Un globo no tiene caras planas, que es lo que hace lucir al cromo, y se imprime apoyado sobre su lado abierto.

**Cualquier forma sirve.** El contorno es una línea, y no importa quién la dibujó. La fórmula prueba miles de puntos adentro y pone los cuatro tornillos y los agujeros del micrófono donde hay más lugar, lejos de la batería y del cable. Si el contorno queda muy justo alrededor de la pantalla, la cámara o un tornillo, se infla ahí y en ningún otro lado. `tools/check_bodies.mjs` construye 48, algunos absurdos a propósito, y mide el aire alrededor de cada pieza y la pared más fina.

## ADN

26 bytes: 195 bits que dicen quién es, y una suma de control que detecta errores de tipeo. Escrito en base 32, sin I, L, O ni U, queda en 42 letras.

| Bits | Qué |
|---|---|
| 4 | versión |
| 24 | los ojos: paleta, mirada, pupilas, estampado, brillo, y si la pupila derecha va de otro color |
| 19 | lo que lleva puesto: en los ojos, en la cabeza, cejas, cachetes, boca |
| 60 | cinco colores propios, para cuando ninguna paleta alcanza |
| 20 | tamaño, separación, inclinación, alto, pupilas |
| 24 | rasgos |
| 48 | la reacción a cada evento |

Nace con una de 30.720 caras, de 80 paletas, 24 miradas y 16 accesorios, y a veces con boca. Las comunes salen más seguido que las raras; qué tan raro salió se calcula con las mismas tablas, en [`core/src/dna.cpp`](../../core/src/dna.cpp). Mezclando a mano hay más de un billón, antes de elegir colores.

## Encuentros

Cada estrella repite un aviso Bluetooth de 31 bytes, lo máximo que entra: una marca, `S` y su ADN. Escucha a las demás más o menos el 6% del tiempo. Si hay una más o menos al alcance del brazo, se saludan, se cambian la cara por un cuarto de minuto, y cada una se queda con un toque del color de la otra por diez minutos.

Las estrellas no se emparejan ni se conectan entre ellas, y nada de lo que recibe se guarda como propio. Lo único que queda es un número por cada estrella conocida, para contar amigos.

## Tu teléfono

La app manda las mismas palabras que escribirías en la consola, por una conexión Bluetooth. Cualquiera se puede conectar, pero no le hace caso a nadie que no demuestre ser suyo:

1. Le tocás la cara, y por un minuto acepta conocer un teléfono nuevo.
2. El teléfono y la estrella acuerdan un secreto (ECDH, con la curva P-256) que nunca viaja por el aire. Los dos lo convierten en seis números. Él muestra los suyos, vos los escribís, y a un teléfono metido en el medio le darían otros.
3. Desde ahí, cada lado demuestra que sabe el secreto con un número al azar distinto cada vez (HMAC-SHA256). El teléfono guarda su mitad en un lugar que ni la propia web puede leer.

El lado de la estrella es [`firmware/main/phone.cpp`](../../firmware/main/phone.cpp) y el del teléfono, [`web/js/air.js`](../../web/js/air.js). Lo que se dicen después no va cifrado: alguien al lado tuyo con un equipo de radio podría leer su nombre, su humor y sus pasos.

**Privacidad.** Cualquiera que esté cerca con un escáner Bluetooth puede ver que hay una estrella y leer su ADN. Hasta que vincules un teléfono, la dirección cambia cada vez que se reinicia; después queda fija, para que el teléfono lo encuentre. Con `meet off` y `phone off` se queda callado. Las imágenes y el sonido nunca salen del chip, y no usa Wi-Fi.
