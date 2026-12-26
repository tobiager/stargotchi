# Instalar y ajustar

← [Todas las guías](README.md)

## La forma fácil

Abrí [la página de instalación](https://stargotchi-six.vercel.app/#/install) en Chrome o Edge desde una computadora y apretá el botón. Aparece ahí cuando el proyecto publica una versión. Al actualizar conserva el aspecto, el nombre, los amigos y los pasos.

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

- en [su página](https://stargotchi-six.vercel.app/#/studio), *Llevártelo* → *Mandar por USB*, o
- vinculalo con [la app](https://stargotchi-six.vercel.app/?lang=es#/app) y mandáselo por el aire, o
- abrí cualquier monitor serie a 115200 y escribí `dna` y el código.

## La app

[La app](https://stargotchi-six.vercel.app/?lang=es#/app) es la misma web, instalada en el teléfono. Te muestra la batería, el humor y los pasos, y lo viste sin cable.

1. Abrila en Chrome, en un Android o una computadora, apretá **Conectar mi estrella** y elegilo de la lista.
2. **Tocale la cara.** Nadie puede vincularlo sin tenerlo en la mano.
3. Te muestra seis números. Escribilos, y desde ahí ese teléfono es suyo. Confía en hasta cuatro.

En un iPhone podés instalarla y usar todo lo demás, pero Safari no deja que las webs usen Bluetooth, así que para cambiarlo hace falta una computadora y un cable. Para que se olvide de todos los teléfonos escribí `phones forget`; para que deje de escuchar, `phone off`.

## La consola

Hay una [en la web](https://stargotchi-six.vercel.app/?lang=es#/install/console), con un botón que revisa las piezas. ¿Todavía no tenés una? **Probar sin tener una** contesta como una de verdad. También sirve cualquier monitor serie a 115200.

| Escribí | Qué hace |
|---|---|
| `status` | humor, código y lo que lee cada sensor |
| `dna <código>` | le da el aspecto y el carácter del editor |
| `roll` | una sorpresa |
| `name Tito` | hasta 16 letras |
| `look 1234` | le da esa cara de [la galería](https://stargotchi-six.vercel.app/?lang=es#/eyes) |
| `do party` | cualquier reacción, por su nombre en inglés |
| `fx galaxy` | cualquier efecto raro, por su nombre en inglés |
| `demo` | todo lo que sabe hacer, uno atrás de otro |
| `hw` | revisa cada pieza y dice cuáles contestan |
| `pretend temp -5` / `sound 0.9` / `walk 20` / `off` | inventa un sentido, para ver qué hace |
| `pretend battery 30` / `cable` | lo mismo, para la batería y el cargador |
| `battery` | llena la pantalla hasta lo que le queda |
| `steps` | cuánto caminó con vos |
| `phones` / `phones forget` | en cuántos teléfonos confía, o en ninguno |
| `camera off` / `meet off` / `motor off` / `phone off` | apaga un sentido hasta que lo vuelvas a prender |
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
