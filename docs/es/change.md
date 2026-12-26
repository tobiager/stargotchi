# Cambialo

← [Todas las guías](README.md)

De lo más fácil a lo más profundo. Frená donde ya te guste.

## Sin código

El aspecto, el carácter, las reacciones y el nombre están en la [página de tu mascota](https://stargotchi-six.vercel.app/#/studio). La sensibilidad está en la [consola](install.md#ajustalo-a-tu-vida).

## El cuerpo

En [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell) elegís una de seis formas, dibujás la tuya, calcás una foto o usás un emoji. También elegís el tamaño, le grabás un nombre y escribís las medidas de tus piezas. Te da los archivos para imprimir, y un link que le lleva el cuerpo a otra persona.

Para sumar una forma para todos, abrí [`web/js/bodies.js`](../../web/js/bodies.js). Cada una es una línea hecha con discos, óvalos y cajas, en milímetros, con la pantalla en el medio. Este es un oso, una cabeza y dos orejas:

```js
bear: { f: join(3, oval(0, -2, 36, 33.5), pair(disc(25.5, 25, 11.5))) },
```

Solo dibujás el contorno. [`shell.js`](../../web/js/shell.js) lo infla como un globo y lo convierte en dos mitades con lugar para todo. Después:

```bash
node tools/check_bodies.mjs 0.8 bear      # cerrado, de una pieza, y las partes entran
node tools/make_web_star.mjs              # lo calcula para la web (antes, npm install)
```

Poné su nombre en `NAMES`, en [`web/js/maker.js`](../../web/js/maker.js) y en [`web/js/shelf.js`](../../web/js/shelf.js). Para generar los archivos desde una terminal:

```bash
npm install                                             # una sola vez
node tools/make_shell.mjs mia board=camera shape=cat size=1.2 text=LUNA depth=20.5
node tools/make_shell.mjs acero board=camera metal=true    # hueco, para encargar en metal
```

## Una mirada, una paleta o un accesorio nuevo

La galería está en [`core/src/looks.cpp`](../../core/src/looks.cpp), en tablas que se leen solas. Una paleta es una línea: nombre, color, lado claro, pupila izquierda, pupila derecha, estampado y qué tan rara es, de 0 a 3.

```cpp
{"mint", 0x3DF2B0, 0xB8FFE4, 0x03130D, 0x03130D, FI_GLOW, 0},
```

Una mirada dice cómo descansan los párpados y dónde van las pupilas: es `FACES`, en el mismo archivo. Todo se mide en radios de ojo, así sirve para cualquier pantalla.

Después reconstruí el sitio y miralo. Las placas usan los mismos archivos.

```bash
pip install ziglang
tools/build_web.sh          # genera web/stargotchi.wasm
tools/test.sh               # revisa que no se haya roto nada, rarezas incluidas
```

Los estampados están en `rowEye()`, los gorros en `addHead()`, los anteojos, cejas y cachetes en `addWear()`, las bocas en `addMouth()` y los efectos raros en `addFx()`, todo en [`core/src/render.cpp`](../../core/src/render.cpp). Los nombres en español van en [`web/js/names.js`](../../web/js/names.js). Para ver todos los valores de un gen juntos:

```bash
g++ -O2 -std=c++17 -Icore/include tools/sheet.cpp core/src/*.cpp -o build/sheet
build/sheet head gorros.ppm       # o palette, face, pupil, finish, wear, mouth, effects, looks…
```

## Una reacción nueva

1. En [`core/src/pet.cpp`](../../core/src/pet.cpp), buscá `Pet::pose` y el `case` que quieras reemplazar.
2. Decí a dónde va cada cosa y los resortes hacen el resto: `t_[P_SMILE] = 1` sonríe, `t_[P_Y] = sinf(T * 6) * 8` rebota, `t_[P_ROLL]` inclina la cabeza, `emit(PK_HEART, ...)` tira corazones.
3. La duración está en la tabla `LENGTH`, y el nombre en la línea `reactionName`, `web/js/engine.js` y `web/js/studio.js`.

Hay dieciséis reacciones, y todos los lugares están ocupados. Los efectos raros no tienen ese límite: sumá el tuyo a la lista `Fx`. Reemplazá una, o agrandá el ADN y subí `DNA_VERSION`, sabiendo que los códigos viejos van a dejar de andar.

## Una seña nueva

Conoce nueve: pulgar arriba, pulgar abajo, V, palma abierta, un dedo, OK, llamame, tres y cuatro. La tabla que convierte señas en eventos está al principio de [`firmware/main/vision.cpp`](../../firmware/main/vision.cpp). Una seña fuera de esas nueve necesita otro modelo: se empieza por [ESP-DL](https://github.com/espressif/esp-dl).

## Otra placa

Sumá sus pines en [`firmware/main/board.h`](../../firmware/main/board.h), una opción en `Kconfig.projbuild` y un archivo `sdkconfig.board.latuya`. Cualquier pantalla redonda GC9A01 o CO5300 funciona tal cual.

## Tu propia versión, publicada

1. Hacé un fork y cambiá `REPO`, en `web/js/lang.js`, por el tuyo, y `SG_REPO` en los ajustes de Vercel por `vos/tu-fork`.
2. Importalo en [Vercel](https://vercel.com/new) y apretá *Deploy*. [`vercel.json`](../../vercel.json) ya dice todo lo que necesita. Cualquier otro hosting también sirve: corré `node tools/make_site.mjs firmware` y subí la carpeta `web`.
3. Publicá una release en GitHub. El robot compila los dos programas y los adjunta, y el próximo deploy los pone en la página de instalación.
