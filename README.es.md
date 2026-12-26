<p align="center">
  <a href="https://tobiager.github.io/stargotchi/?lang=es"><img src="media/banner.gif" width="100%" alt="Stargotchi: un llavero estrella transparente con pantalla redonda, dos ojos que brillan y una cámara"></a>
</p>

<h3 align="center">Armá una estrella que te devuelve la mirada.</h3>

<p align="center">
  Una mascota de bolsillo de código abierto, con una pantalla de cara, una cámara de ojo y carácter propio.<br>
  Unos USD 55 en piezas. Sin soldar. Sin app, sin cuenta, sin internet.
</p>

<p align="center">
  <a href="https://tobiager.github.io/stargotchi/?lang=es"><b>Web</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/?lang=es#/build"><b>Armalo</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/?lang=es#/studio"><b>Diseñá el tuyo</b></a> ·
  <a href="https://github.com/tobiager/stargotchi/discussions"><b>Mostrá el tuyo</b></a> ·
  <a href="README.md">English</a>
</p>

## Se da cuenta de todo

| Vos | Él |
|---|---|
| Te acercás | encuentra tu cara y la sigue |
| Le hacés pulgar arriba, una V o la palma | entiende la seña y contesta a su manera |
| Lo sacudís | se marea y, si seguís, se enoja |
| Gritás | pega un salto |
| Le acariciás la pantalla | se derrite |
| Lo ignorás | se va durmiendo |
| Pasás cerca de otra estrella | se saludan por Bluetooth y se prestan los ojos |

Cada uno inventa su cara la primera vez que despierta. Hay más de un billón, antes de los colores: 16 formas de ojos, 16 estampados, 16 miradas que van de gruñón a soñador, gorros, anteojos, cejas, bocas. También podés [diseñarla vos](https://tobiager.github.io/stargotchi/?lang=es#/studio), conocerlo en el navegador y mandarlo por USB.

<p align="center"><img src="media/eyes.png" width="100%" alt="Cuarenta caras: ojos de gato, ojos huecos, pupilas de corazón, anteojos, gorros, cicatrices y más"></p>

<p align="center"><img src="media/reactions.gif" width="720" alt="Ocho mascotas con caras distintas, reaccionando"><br><sub>Dibujado por el mismo código que corre en la estrella.</sub></p>

## Armalo

Cinco compras, ocho pasos y un dibujo para cada uno que podés girar con el dedo.

<p align="center"><a href="https://tobiager.github.io/stargotchi/?lang=es#/build"><img src="docs/steps/brain.png" width="80%" alt="Paso 3: la placa se enchufa atrás de la pantalla redonda"></a></p>

| | Aprox. |
|---|---|
| [XIAO ESP32S3 Sense, pre-soldered](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html) | USD 21 |
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | USD 18 |
| Cámara OV2640 con cable de 75 mm | USD 6 |
| Batería LiPo de 400 mAh | USD 7 |
| El cuerpo impreso en 3D y cuatro tornillos | USD 2 |

**[Abrir el manual →](https://tobiager.github.io/stargotchi/?lang=es#/build)** o [leerlo acá](docs/es/build.md). ¿Preferís una pantalla más nítida antes que la cámara? También hay [una estrella AMOLED](docs/es/amoled.md).

## Hacé tuyo el cuerpo

No tiene por qué ser una estrella. Elegí uno de los 22 cuerpos [en el navegador](https://tobiager.github.io/stargotchi/?lang=es#/shell), **dibujá uno con el dedo, usá un emoji o calcá una foto de tu gato**. Elegí el tamaño y el plástico, grabale un nombre en la tapa y bajá archivos que se imprimen sin soportes.

La página guarda sola el lugar para la pantalla, la cámara, la batería y los tornillos, así que todo lo que dibujes se puede armar. [Cómo lo hace](docs/es/how-it-works.md). La estrella ya está lista en [`hardware/stl`](hardware/stl).

<p align="center"><img src="media/bodies.png" width="100%" alt="Cuerpos en distintos plásticos: estrella, gato, fantasma, corazón, rana y más"></p>

## En qué estado está

| | |
|---|---|
| Motor | funciona, con tests |
| Web | funciona |
| Programa de la estrella | compila para las dos placas, **todavía no corrió en una de verdad** |
| Cuerpos | 106 formas y tamaños revisados en la computadora con cada cambio: cerrados, de una sola pieza y con lugar para todo. **Todavía sin imprimir** |

El primero está en camino. Si te animás antes, imprimí el anillo antes que el resto y [contanos qué pasó](https://github.com/tobiager/stargotchi/discussions): hoy una foto de uno real vale más que cualquier código.

[Todas las guías](docs/es/README.md) · [Cómo funciona](docs/es/how-it-works.md) · [Cambialo](docs/es/change.md) · [Contribuir](CONTRIBUTING.md)

<sub>Licencia MIT. Proyecto independiente, inspirado en el Tamagotchi y en la nueva ola de mascotas de bolsillo, sin relación con las marcas que las venden. Bibliotecas y tipografías: [THIRD_PARTY.md](THIRD_PARTY.md).</sub>
