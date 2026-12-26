# Cambialo

← [Todas las guías](README.md)

De lo más fácil a lo más profundo. Frená donde ya te guste.

## Sin código

El aspecto, el carácter, las reacciones y el nombre están en el [página de tu mascota](https://tobiager.github.io/stargotchi/#/studio). La sensibilidad está en la [consola](install.md#ajustalo-a-tu-vida).

## El cuerpo

En [la página de la carcasa](https://tobiager.github.io/stargotchi/#/shell) elegís una de 22 formas, dibujás la tuya, calcás una foto o usás un emoji. También elegís el tamaño, le grabás un nombre y escribís las medidas de tus piezas. Te da los archivos para imprimir, y un link que le lleva el cuerpo a otra persona.

Para sumar una forma para todos, abrí [`web/js/bodies.js`](../../web/js/bodies.js). Cada una es una línea hecha con discos, óvalos y cajas, en milímetros, con la pantalla en el medio. Este es el oso, una cabeza y dos orejas:

```js
bear: { f: join(3, oval(0, -2, 36, 33.5), pair(disc(25.5, 25, 11.5))) },
```

Solo dibujás el contorno. [`shell.js`](../../web/js/shell.js) lo convierte en dos mitades con lugar para todo. Después:

```bash
node tools/check_bodies.mjs 0.8 bear      # cerrado, de una pieza, y las partes entran
node tools/make_web_star.mjs              # lo dibuja para la multitud de la portada
```

Poné su nombre en `NAMES`, en [`web/js/maker.js`](../../web/js/maker.js). Para generar los archivos desde una terminal:

```bash
npm install                                             # una sola vez
node tools/make_shell.mjs mia board=camera shape=cat size=1.2 text=LUNA depth=20.5
```

## Una forma de ojo nueva

Una forma es una línea en `profileAt()`, en [`core/src/render.cpp`](../../core/src/render.cpp). Para cada altura `v`, desde -1 arriba hasta 1 abajo, decís qué tan ancho es el ojo. Esto convierte `hex` en una campana:

```cpp
case PF_HEX: w = v < 0.7f ? 0.35f + 0.5f * powf((v + 1) / 1.7f, 2) : 1; break;
```

Después reconstruí el sitio y miralo. Las placas usan el mismo archivo.

```bash
pip install ziglang
tools/build_web.sh          # genera web/stargotchi.wasm
tools/test.sh               # revisa que no se haya roto nada
```

Cambiale el nombre en `core/src/pet.cpp`, en `web/js/engine.js` y, para el español, en `web/js/studio.js`.

Los estampados están en `rowEye()`, los gorros en `addHead()`, los anteojos, cejas y cachetes en `addWear()`, las bocas en `addMouth()` y las dieciséis miradas en la tabla `LOOK`, todo en el mismo archivo. Para ver todos los valores de un gen juntos:

```bash
g++ -O2 -std=c++17 -Icore/include tools/sheet.cpp core/src/*.cpp -o build/sheet
build/sheet head gorros.ppm       # o shape, pupil, finish, lid, wear, mouth, rolls…
```

## Una reacción nueva

1. En [`core/src/pet.cpp`](../../core/src/pet.cpp), buscá `Pet::pose` y el `case` que quieras reemplazar.
2. Decí a dónde va cada cosa y los resortes hacen el resto: `t_[P_SMILE] = 1` sonríe, `t_[P_Y] = sinf(T * 6) * 8` rebota, `t_[P_ROLL]` inclina la cabeza, `emit(PK_HEART, ...)` tira corazones.
3. La duración está en la tabla `LENGTH`, y el nombre en la línea `reactionName`, `web/js/engine.js` y `web/js/studio.js`.

Hay dieciséis formas, pupilas, extras y reacciones, y todos los lugares están ocupados. Reemplazá una, o agrandá el ADN y subí `DNA_VERSION`, sabiendo que los códigos viejos van a dejar de andar.

## Una seña nueva

El modelo de cámara de la estrella también conoce `three`, `four`, `ok` y `call`. La tabla que convierte señas en eventos está al principio de [`firmware/main/vision.cpp`](../../firmware/main/vision.cpp).

## Otra placa

Sumá sus pines en [`firmware/main/board.h`](../../firmware/main/board.h), una opción en `Kconfig.projbuild` y un archivo `sdkconfig.board.latuya`. Cualquier pantalla redonda GC9A01 o CO5300 funciona tal cual.

## Tu propia versión, publicada

1. Hacé un fork y cambiá `REPO`, en `web/js/lang.js`, por el tuyo.
2. En GitHub, *Settings → Pages → Source: GitHub Actions*.
3. Hacé push. El sitio sube solo, y cuando publiques una release aparece el instalador con tu firmware.
