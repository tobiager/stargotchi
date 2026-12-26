# Instalar y ajustar

← [Todas las guías](README.md)

## La forma fácil

Abrí [la página de instalación](https://tobiager.github.io/stargotchi/#/install) en Chrome o Edge desde una computadora y apretá el botón. Aparece ahí cuando el proyecto publica una versión. Al actualizar conserva el aspecto, el nombre, los amigos y los pasos.

## Desde el código

Necesitás [ESP-IDF 5.5](https://docs.espressif.com/projects/esp-idf/en/v5.5/esp32s3/get-started/index.html). Abrí su terminal en este proyecto y corré:

```bash
cd firmware
./build.sh camera flash      # o: amoled
```

La primera vez baja las bibliotecas de cámara y visión, así que tarda. En Windows, corré el script desde Git Bash con ESP-IDF cargado, o escribí la línea de `idf.py` que está adentro.

**¿No acepta el programa?** Mantené BOOT, tocá y soltá RESET (o conectá el cable mientras mantenés BOOT), soltá y probá de nuevo.

## Ponele su aspecto

La primera vez que despierta sortea el suyo. Para darle el que diseñaste:

- en [su página](https://tobiager.github.io/stargotchi/#/studio), *Llevártelo* → *Mandar por USB*, o
- abrí cualquier monitor serie a 115200 y escribí `dna` y el código.

## La consola

Hay una [en la web](https://tobiager.github.io/stargotchi/?lang=es#/install/console), con un botón que revisa las piezas. También sirve cualquier monitor serie a 115200.

| Escribí | Qué hace |
|---|---|
| `status` | humor, código y lo que lee cada sensor |
| `dna <código>` | le da el aspecto y el carácter del editor |
| `roll` | una sorpresa |
| `name Tito` | hasta 16 letras |
| `look 1234` | le da esa cara de [la galería](https://tobiager.github.io/stargotchi/?lang=es#/eyes) |
| `do party` | cualquier reacción, por su nombre en inglés |
| `fx galaxy` | cualquier efecto raro, por su nombre en inglés |
| `demo` | todo lo que sabe hacer, uno atrás de otro |
| `hw` | revisa cada pieza y dice cuáles contestan |
| `pretend temp -5` / `sound 0.9` / `walk 20` / `off` | inventa un sentido, para ver qué hace |
| `steps` | cuánto caminó con vos |
| `camera off` / `meet off` / `motor off` | apaga un sentido hasta que lo vuelvas a prender |
| `defaults` | se olvida de todo y empieza de cero |

## Ajustalo a tu vida

Escribí `status` varias veces mientras hacés lo que querés que note.

| Escribí | Rango | Cambialo cuando |
|---|---|---|
| `set loud 0.55` | 0.1 a 1 | se asusta de nada (subilo) o ignora tus gritos (bajalo) |
| `set shake 0.75` | en g | se marea cuando caminás (subilo). Solo con sensor de movimiento |
| `set cold 10` | °C | vivís en un lugar más frío o más caluroso |
| `set tempoffset -3` | °C | el termómetro marca de más, algo normal al lado de una batería |
| `set doze 30`, `set sleep 75` | segundos | se duerme muy rápido. Su carácter estira o acorta estos tiempos |
| `set bright 90` | 5 a 100 | querés que dure más la batería |
| `set rotate 1` | cuartos de vuelta | la imagen está de costado |
| `set imurotate 1` | cuartos de vuelta | mira para el lado equivocado cuando lo inclinás |

Los decimales van con punto. Todo se guarda en el momento.
