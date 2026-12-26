<p align="center">
  <a href="https://tobiager.github.io/stargotchi/?lang=es"><img src="media/banner.gif" width="100%" alt="Stargotchi: una estrella cromada con una pantalla redonda de cara se convierte en su propio plano, se desarma y vuelve a despertar"></a>
</p>

<h3 align="center">Armá una estrella que te devuelve la mirada.</h3>

<p align="center">
  Una mascota de bolsillo de código abierto, con una pantalla de cara, una cámara de ojo y carácter propio.<br>
  Unos USD 55 en piezas. Sin soldar. Sin app, sin cuenta, sin internet.
</p>

<p align="center">
  <a href="https://tobiager.github.io/stargotchi/?lang=es"><b>Web</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/?lang=es#/build"><b>Armalo</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/?lang=es#/eyes"><b>30.720 caras</b></a> ·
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
| Caminás con él | cuenta tus pasos y hace una fiesta cada mil ([con el sensor de movimiento](docs/es/extras.md#movimiento)) |
| Lo ignorás | se va durmiendo |
| Pasás cerca de otra estrella | se saludan por Bluetooth y se prestan los ojos |

Y cada varios minutos, algo raro: ojos de galaxia, un glitch, corazones, la Matrix. Son 22.

## 30.720 caras

La primera vez que despierta nace con una de ellas: 80 paletas, 24 miradas que van de gruñón a soñador y 16 cosas para ponerse. Algunas salen una vez cada varios millones. [Miralas todas](https://tobiager.github.io/stargotchi/?lang=es#/eyes), o [mezclá la tuya](https://tobiager.github.io/stargotchi/?lang=es#/studio) con más pupilas, estampados, gorros y bocas, probalo en el navegador y mandalo por USB.

<p align="center"><img src="media/eyes.png" width="100%" alt="Cincuenta y cinco caras: ojos de gato, ojos huecos, pupilas de estrella, anteojos de sol, coronas, cicatrices y más"></p>

<p align="center"><img src="media/reactions.gif" width="820" alt="Doce mascotas con caras distintas, reaccionando: contento, enamorado, mareado, galaxia, matrix, disco y más"><br><sub>Dibujado por el mismo código que corre en la estrella.</sub></p>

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

## Hacelo de metal

El cuerpo está inflado como un globo metálico, así que el cromo parece cromo. Hay dos caminos, los dos en [la guía](docs/es/build.md#9-pasalo-a-metal):

- **Pintarlo**: imprimir, lijar, imprimación, negro brillante y cromo en aerosol.
- **Mandarlo a hacer**: una versión hueca del mismo cuerpo, unos 170 g en acero inoxidable o 60 g en aluminio, lista para subir a un servicio de impresión en metal.

## Seis cuerpos, o el tuyo

Estrella, corazón, gato, fantasma, conejo o flor. O **dibujá uno con el dedo, usá un emoji o calcá una foto de tu gato** [en el navegador](https://tobiager.github.io/stargotchi/?lang=es#/shell). Elegí el tamaño, grabale un nombre en la tapa y bajá archivos que se imprimen sin soportes.

La página guarda sola el lugar para la pantalla, la cámara, la batería y los tornillos, así que todo lo que dibujes se puede armar. [Cómo lo hace](docs/es/how-it-works.md). La estrella ya está lista en [`hardware/stl`](hardware/stl).

<p align="center"><img src="media/bodies.png" width="100%" alt="Seis cuerpos de metal: una estrella cromada, un corazón oro rosa, un gato tornasolado, un fantasma negro, un conejo dorado y una flor de acero"></p>

## En qué estado está

| | |
|---|---|
| Motor | funciona, con tests |
| Web | funciona |
| Programa de la estrella | compila para las dos placas, **todavía no corrió en una de verdad** |
| Cuerpos | 48 formas y tamaños revisados en la computadora con cada cambio: cerrados, de una sola pieza, con lugar para todo y sin paredes finas. **Todavía sin imprimir, ni en plástico ni en metal** |

Si te animás a ser el primero, imprimí el anillo antes que el resto y [contanos qué pasó](https://github.com/tobiager/stargotchi/discussions): hoy una foto de uno real vale más que cualquier código.

[Todas las guías](docs/es/README.md) · [Cómo funciona](docs/es/how-it-works.md) · [Cambialo](docs/es/change.md) · [Contribuir](CONTRIBUTING.md)

<sub>Licencia MIT. Proyecto independiente, inspirado en el Tamagotchi y en la nueva ola de mascotas de bolsillo, sin relación con las marcas que las venden. Bibliotecas y tipografías: [THIRD_PARTY.md](THIRD_PARTY.md).</sub>
