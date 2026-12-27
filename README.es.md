<p align="center">
  <a href="https://stargotchi-six.vercel.app/?lang=es"><img src="media/banner.es.gif" width="100%" alt="Stargotchi: armá una estrella que te devuelve la mirada. Unos USD 55 en piezas, sin soldar, código abierto. Una estrella mitad plano y mitad cromo, con grandes ojos verdes, mientras una línea de luz convierte una en la otra"></a>
</p>

<p align="center">
  Una mascota de bolsillo con una pantalla de cara, una cámara de ojo y carácter propio.<br>
  Comprás las piezas, imprimís el cuerpo y las enchufás. Sin cuenta y sin internet.
</p>

<p align="center">
  <a href="https://github.com/tobiager/stargotchi/actions/workflows/ci.yml"><img src="https://github.com/tobiager/stargotchi/actions/workflows/ci.yml/badge.svg" alt="pruebas"></a>
  <img src="https://img.shields.io/badge/caras-30.720-3df2b0?labelColor=07080c" alt="30.720 caras">
  <img src="https://img.shields.io/badge/soldaduras-0-3df2b0?labelColor=07080c" alt="0 soldaduras">
  <img src="https://img.shields.io/badge/chip-ESP32--S3-1646d6?labelColor=07080c" alt="ESP32-S3">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-1646d6?labelColor=07080c" alt="licencia MIT"></a>
</p>

<p align="center">
  <a href="https://stargotchi-six.vercel.app/?lang=es"><b>Web</b></a> ·
  <a href="https://stargotchi-six.vercel.app/?lang=es#/build"><b>Armalo</b></a> ·
  <a href="https://stargotchi-six.vercel.app/?lang=es#/eyes"><b>Caras</b></a> ·
  <a href="https://stargotchi-six.vercel.app/?lang=es#/studio"><b>Diseñá el tuyo</b></a> ·
  <a href="https://stargotchi-six.vercel.app/?lang=es#/app"><b>App</b></a> ·
  <a href="#la-familia"><b>Sumá el tuyo</b></a> ·
  <a href="README.md">English</a>
</p>

<details>
<summary><b>Contenido</b></summary>

- [Se da cuenta de todo](#se-da-cuenta-de-todo)
- [Te muestra cuánto le queda](#te-muestra-cuánto-le-queda)
- [Tiene humores](#tiene-humores)
- [30.720 caras](#30720-caras)
- [La familia](#la-familia)
- [De a dos](#de-a-dos)
- [El cuerpo que puedas dibujar](#el-cuerpo-que-puedas-dibujar)
- [Hacelo de metal](#hacelo-de-metal)
- [En la mochila y en el teléfono](#en-la-mochila-y-en-el-teléfono)
- [Armalo](#armalo)
- [Cámara o AMOLED](#cámara-o-amoled)
- [Probalo antes de comprar nada](#probalo-antes-de-comprar-nada)
- [Hablale](#hablale)
- [Por dentro](#por-dentro)
- [En qué está](#en-qué-está)
- [Preguntas](#preguntas)
- [Ayudalo a crecer](#ayudalo-a-crecer)

</details>

## Se da cuenta de todo

Nada de esto necesita un teléfono ni una red. Todo pasa adentro de la estrella.

| Vos | Él | Con |
|---|---|---|
| Te acercás | encuentra tu cara y la sigue con los ojos | cámara |
| Pulgar arriba | te muestra la batería | cámara |
| Pulgar abajo, una V, la palma, un dedo | entiende la seña, y cada una le significa algo distinto | cámara |
| OK, llamame, tres dedos, cuatro | te guiña, arma una fiesta, te sorprende, te da las buenas noches | cámara |
| Apagás la luz | se le agrandan las pupilas y le da sueño, y entrecierra los ojos cuando vuelve | cámara |
| Lo sacudís | se marea | cámara |
| Le acariciás la cara | se derrite | pantalla táctil |
| Lo tocás | te guiña, se ríe o te pone mala cara, según cómo sea. Si seguís, se enoja | pantalla táctil |
| Gritás | salta | micrófono |
| Lo ignorás | cabecea al medio minuto, y después se duerme | |
| Le acercás otra estrella | se saludan y se cambian la cara | Bluetooth |
| Lo enchufás, o le dejás un dedo en la cara | se llena de color hasta el nivel que tiene | batería |
| Se le acaba la batería | se queja, una vez por minuto | batería |
| Lo colgás cabeza abajo | se ofende | [sensor de movimiento, opcional](docs/es/extras.md#movimiento) |
| Lo inclinás, salís a caminar | mira para donde se cae, cuenta tus pasos y hace una fiesta cada mil | [sensor de movimiento, opcional](docs/es/extras.md#movimiento) |
| Lo volvés a acariciar, con un motor conectado | ronronea | [motor de vibración, opcional](docs/es/extras.md#ronroneo) |
| Lo sacás al frío | tirita | [sensor de temperatura, opcional](docs/es/extras.md#frío) |

**[Mirá las 28 cosas que hace](https://stargotchi-six.vercel.app/?lang=es#/studio/all)**, con un botón para cada una, sin tener una.

## Te muestra cuánto le queda

El color es el nivel: rojo es casi nada, amarillo la mitad, y verde hasta arriba es lleno. Se inclina cuando lo inclinás, hace burbujas mientras carga y los ojos le flotan adentro. Hasta llenarse descansa la cámara y baja el brillo, así la batería se calienta menos.

<p align="center"><img src="media/battery.gif" width="880" alt="Cuatro estrellas cargando. Una cromada con un poquito de líquido rojo en el fondo, una negra con naranja hasta la mitad, una dorada con verde lima y una coral llena de verde hasta arriba, con burbujas que suben"></p>

## Tiene humores

Son quince, y nunca salta de uno a otro: cada párpado cuelga de un resorte.

<p align="center"><img src="media/reactions.gif" width="820" alt="Quince humores, cada uno en una cara distinta: mareado, con frío, asustado, contento, enamorado, enojado, triste, riéndose, guiñando, de fiesta, canchero, tímido, bostezando, curioso y sin batería"></p>

**Cuál le sale lo decide él.** Cada estrella tiene seis rasgos (energía, valentía, cariño, mal genio, curiosidad y sueño) y su propia respuesta a cada una de las doce cosas que le pueden pasar. Una valiente ni se inmuta con un grito. Una malhumorada no te aguanta el segundo toque. Lo podés dejar en manos de la suerte, o [escribirle el carácter vos](https://stargotchi-six.vercel.app/?lang=es#/studio).

Y cada tanto, sin motivo, le agarra algo raro. Hay 22:

<p align="center"><img src="media/effects.gif" width="860" alt="Veintidós efectos raros: arcoíris, corazones, estrellas, glitch, hipnosis, cargando, error 404, derp, lágrimas, ataque de risa, shock, game over, galaxia, latidos, en llamas, RGB, matrix, hiperespacio, congelado, soñando, disco y sin señal"></p>

## 30.720 caras

La primera vez que se despierta nace con una de ellas: 80 paletas, 24 miradas, de soñadora a gruñona, y 16 accesorios. Hay cinco rarezas, de común a única, y las más raras salen una vez cada más de un millón de nacimientos.

<p align="center"><a href="https://stargotchi-six.vercel.app/?lang=es#/eyes"><img src="media/eyes.gif" width="100%" alt="Cuarenta y cinco caras que van cambiando como un cartel de estación: ojos de gato, espirales, pupilas de estrella, anteojos de sol, coronas, aureolas y más"></a></p>

¿No te gustó la que te tocó? Mirá [todas](https://stargotchi-six.vercel.app/?lang=es#/eyes), o mezclá la tuya: 14 pupilas, 16 texturas, 15 cosas sobre los ojos, 15 para la cabeza, 15 bocas, cejas, cachetes y los colores que quieras. Da más de un billón antes de tocar los colores. Su aspecto y su carácter entran en un código de 42 caracteres que le podés mandar a un amigo.

**Y después filmalo.** Un botón en [su página](https://stargotchi-six.vercel.app/?lang=es#/studio) hace un video vertical de ocho segundos con el tuyo, del plano al metal, listo para publicar. Se arma en tu navegador y no se sube a ningún lado.

## La familia

Acá están todos los que se sumaron, con la cara que diseñó cada uno. **La verde es para vos.**

<p align="center"><a href="https://stargotchi-six.vercel.app/?lang=es#/people"><img src="media/wall.png" width="880" alt="Las estrellas de la gente que se sumó al proyecto, y un contorno vacío con un más para la próxima"></a></p>

Son dos minutos y nada de código: [diseñá la tuya](https://stargotchi-six.vercel.app/?lang=es#/studio), apretá **Sumarlo en GitHub** en [la página de la familia](https://stargotchi-six.vercel.app/?lang=es#/people), y cuando se acepta un robot la dibuja en esta imagen. [Cómo funciona](community/README.md#en-español). Si armás una de verdad, su foto también va [a la web](https://stargotchi-six.vercel.app/?lang=es#/people).

## De a dos

Cada estrella va susurrando quién es por Bluetooth. Cuando otra pasa al alcance del brazo se saludan, se cambian la cara por un cuarto de minuto, y cada una se queda con un toque del color de la otra por los próximos diez.

<p align="center"><img src="media/meet.gif" width="680" alt="Un gato dorado con ojos de espiral rosa se encuentra con una estrella cromada de ojos menta. Se enamoran, se cambian los ojos y cada uno se va con la cara del otro"></p>

Sin emparejar, sin teléfono, sin servidor. Se acuerda de cuántos amigos hizo.

## El cuerpo que puedas dibujar

Estrella, corazón, gato, fantasma, conejo o flor, en cromo, dorado, plástico transparente o lo que tengas puesto en la impresora.

<p align="center"><img src="media/bodies.gif" width="780" alt="Seis cuerpos que giran y cambian de acabado: estrella, corazón, gato, fantasma, conejo y flor, en cromo, dorado, nacarado, negro, transparente y plásticos de colores"></p>

O **dibujá uno con el dedo, calcá una foto de tu gato o usá un emoji**. La web infla el contorno como un globo metálico y le busca lugar sola a la pantalla, la cámara, la batería y los tornillos, así que lo que dibujes se puede armar. Elegís el tamaño, le grabás un nombre atrás y te bajás los archivos, que se imprimen sin soportes.

<p align="center"><a href="https://stargotchi-six.vercel.app/?lang=es#/shell"><img src="media/maker.gif" width="880" alt="Alguien dibuja medio oso en el navegador. Se convierte en un oso cromado con cara, se desarma para mostrar las piezas y se da vuelta para mostrar el nombre grabado"></a></p>

La estrella viene lista para imprimir en [`hardware/stl`](hardware/stl).

## Hacelo de metal

Un globo no tiene caras planas, y eso es lo que hace que el cromo parezca cromo.

<p align="center"><img src="media/metal.gif" width="760" alt="La misma estrella pasando de plástico impreso a lijada, con imprimación, negro brillante y por último cromo"></p>

- **Pintalo.** Imprimir, lijar, imprimación, negro brillante, cromo en aerosol. Una tarde y un día de secado.
- **Mandalo a hacer.** Una versión hueca del mismo cuerpo, de unos 250 g en acero inoxidable u 85 g en aluminio, lista para subir a un servicio de impresión en metal.

Las dos están en [la guía](docs/es/build.md#10-pasalo-a-metal).

## En la mochila y en el teléfono

<img src="media/app.gif" align="right" width="250" alt="La app en un teléfono: lo enchufan y se llena de verde, después le piden una fiesta y un beso, y le toca una cara sorpresa">

No necesita un teléfono. Pero [la web se instala como una app](https://stargotchi-six.vercel.app/?lang=es#/app), y desde ahí podés:

- ver la batería, el humor, los pasos y los amigos, en vivo
- cambiarle la cara sin cable
- mandarle un beso, una fiesta o algo raro
- elegir qué tan dormilón, asustadizo y brillante es
- leer el manual sin internet, con el destornillador en la mano

**Nadie te lo puede manejar desde la mesa de al lado.** Para vincular un teléfono hay que tocarle la cara, y después escribir los seis números que muestra. Sin cuenta y sin servidor: va del teléfono a la estrella por Bluetooth.

Vincularlo anda en Chrome y Edge, en Android y en computadoras. Apple no deja que las webs usen Bluetooth en el iPhone: ahí la app se instala y todo lo demás anda, pero para cambiarlo hace falta una computadora y un cable.

[Probá la app sin tener una estrella](https://stargotchi-six.vercel.app/?lang=es#/app).

<br clear="right">

## Armalo

Cinco cosas para comprar. Se enchufan una con otra.

<p align="center"><a href="https://stargotchi-six.vercel.app/?lang=es#/build"><img src="media/blueprint.gif" width="100%" alt="Una estrella cromada se convierte en su propio plano, se separa en cuerpo, pantalla, placa, cámara, batería y tapa, y se vuelve a armar"></a></p>

| Pieza | | Aprox. |
|---|---|---|
| [XIAO ESP32S3 Sense, pre-soldered](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html) | el cerebro | USD 21 |
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | la cara | USD 18 |
| Cámara OV2640, 24 pines, cable de 75 mm | el ojo | USD 6 |
| Batería LiPo 3,7 V, 500 mAh, ficha JST 1.25 | el corazón | USD 7 |
| El cuerpo impreso en 3D y cuatro tornillos M2 × 8 | | USD 2 |

<sub>En dólares, sin envío ni impuestos, revisado el 25 de diciembre de 2026. ¿No tenés impresora? Mandá los archivos a una casa de impresión 3D.</sub>

Después, nueve pasos:

<table>
<tr>
<td width="33%"><a href="docs/es/build.md#1-imprimí-el-cuerpo"><img src="docs/steps/print.png" alt=""><br><b>1. Imprimí el cuerpo</b></a></td>
<td width="33%"><a href="docs/es/build.md#2-ponele-el-ojo-y-la-antena"><img src="docs/steps/eye.png" alt=""><br><b>2. Ponele el ojo y la antena</b></a></td>
<td width="33%"><a href="docs/es/build.md#3-enchufá-el-cerebro-en-la-cara"><img src="docs/steps/brain.png" alt=""><br><b>3. Enchufá el cerebro en la cara</b></a></td>
</tr>
<tr>
<td><a href="docs/es/build.md#4-despertalo"><img src="docs/steps/wake.png" alt=""><br><b>4. Despertalo</b></a></td>
<td><a href="docs/es/build.md#5-pegale-el-ojo"><img src="docs/steps/lens.png" alt=""><br><b>5. Pegale el ojo</b></a></td>
<td><a href="docs/es/build.md#6-ponele-el-corazón"><img src="docs/steps/heart.png" alt=""><br><b>6. Ponele el corazón</b></a></td>
</tr>
<tr>
<td><a href="docs/es/build.md#7-metelo-en-el-cuerpo"><img src="docs/steps/body.png" alt=""><br><b>7. Metelo en el cuerpo</b></a></td>
<td><a href="docs/es/build.md#8-cerrá-la-estrella"><img src="docs/steps/close.png" alt=""><br><b>8. Cerrá la estrella</b></a></td>
<td><a href="docs/es/build.md#9-saludalo"><img src="docs/steps/meet.png" alt=""><br><b>9. Saludalo</b></a></td>
</tr>
</table>

**[Abrí el manual](https://stargotchi-six.vercel.app/?lang=es#/build)**, donde cada paso es un video corto con subtítulos y cada dibujo lo girás con el dedo, o [leelo acá](docs/es/build.md).

> [!IMPORTANT]
> La batería es lo único que pide cuidado. Antes de conectarla, revisá con un multímetro que el rojo vaya con el más: la misma ficha se vende cableada de las dos formas. [Cómo se revisa](docs/es/build.md#6-ponele-el-corazón). Y cargalo donde lo veas, entre 5 y 25 °C.

## Cámara o AMOLED

Un solo programa, dos estrellas. La principal es la de la cámara.

| | Estrella con cámara | [Estrella AMOLED](docs/es/amoled.md) |
|---|---|---|
| Placa | XIAO ESP32S3 Sense + Round Display | Waveshare ESP32-S3-Touch-AMOLED-1.75 |
| Te ve la cara y las manos | sí | no |
| Tacto, sonido, Bluetooth | sí | sí |
| Movimiento y pasos | con un sensor de USD 4 | incluido |
| Nivel de batería | lo deduce del voltaje | lo mide su propio chip |
| Pantalla | 240 × 240 | 466 × 466, más nítida y brillante |
| Armado | cinco piezas que se enchufan | una placa y una batería |
| Aprox. | USD 55 | USD 41 |
| Paso a paso | [guía](docs/es/build.md) | [guía](docs/es/amoled.md) |

## Probalo antes de comprar nada

La web corre el mismo programa que la estrella, compilado para el navegador. Congelalo, gritale, sacudilo, tirá los dados, escribile en la consola.

<p align="center"><a href="https://stargotchi-six.vercel.app/?lang=es#/studio"><img src="media/sandbox.gif" width="840" alt="El simulador: alguien baja la temperatura y él tirita, lo sacude y se marea, le grita y salta, y tira los dados para cambiarle los ojos"></a></p>

| Página | Para qué |
|---|---|
| [Armalo](https://stargotchi-six.vercel.app/?lang=es#/build) | la lista de compras y el manual de las dos estrellas, filmado paso a paso y en 3D |
| [Ojos](https://stargotchi-six.vercel.app/?lang=es#/eyes) | las 30.720 caras, por color, rareza, número o código |
| [Tu mascota](https://stargotchi-six.vercel.app/?lang=es#/studio) | todo lo que hace con un botón para cada cosa, cara, carácter, amigos, su video y mandárselo por USB |
| [Carcasa](https://stargotchi-six.vercel.app/?lang=es#/shell) | formas, dibujo, tamaño, grabado y los archivos para imprimir |
| [App](https://stargotchi-six.vercel.app/?lang=es#/app) | vincularlo a tu teléfono, o jugar sin tener uno |
| [Familia](https://stargotchi-six.vercel.app/?lang=es#/people) | el muro, y los que alguien armó |
| [Instalar](https://stargotchi-six.vercel.app/?lang=es#/install) | ponerle el programa, revisar cada pieza y una consola en vivo. ¿Todavía no tenés una? Probala con una de mentira |

Para correrla en tu computadora, con [Node](https://nodejs.org) instalado. No hay nada que compilar:

```bash
git clone --depth 1 https://github.com/tobiager/stargotchi
cd stargotchi
npm start
```

## Hablale

Enchufalo, abrí [la consola](https://stargotchi-six.vercel.app/?lang=es#/install/console) en Chrome o Edge, y escribí. También sirve cualquier monitor serie a 115200.

| Escribí | Qué hace |
|---|---|
| `status` | su humor, su código y lo que lee cada sentido |
| `hw` | revisa cada pieza y dice cuáles contestan |
| `roll` · `look 1234` · `dna <código>` | otra cara: una sorpresa, una de la galería o la que diseñaste |
| `name Tito` | hasta 16 letras |
| `do party` · `fx galaxy` · `demo` | un humor, un efecto raro o todo lo que sabe hacer |
| `pretend temp -5` | inventa un sentido, para ver qué hace |
| `set loud 0.7` · `set sleep 120` · `set bright 60` | qué tan asustadizo, qué tan dormilón, cuánto brillo |
| `camera off` · `meet off` · `motor off` · `phone off` | apaga un sentido |

[La lista completa](docs/es/install.md#la-consola).

## Por dentro

```mermaid
flowchart LR
  A[cámara, tacto, micrófono,<br>movimiento, frío] --> S[Sentidos]
  B[otra estrella] -->|ADN por Bluetooth| S
  H[tu teléfono] <-->|por Bluetooth| S
  S --> P[Mascota<br>humor, reacciones, resortes]
  D[ADN<br>26 bytes] --> P
  P --> R[Dibujo<br>de a una fila]
  R --> W[lienzo en el navegador]
  R --> L[pantalla redonda]
```

- **Un solo motor.** C++17 puro, sin reservar memoria y sin nada de hardware. El navegador lo corre como WebAssembly, en 130 KB, y la estrella corre los mismos archivos.
- **Dibujado, no grabado.** No lleva ni una imagen ni un video adentro. Los ojos son óvalos cortados por párpados, fila por fila, en tiras finitas que van derecho a la pantalla.
- **Se marea sin sensor de movimiento.** La imagen de la cámara se corta en 64 cuadraditos. Si cambian casi todos a la vez, varias veces seguidas, no se mueve el mundo: se mueve él.
- **El cuerpo es una fórmula.** El frente resuelve la ecuación de una piel estirada con aire atrás. Por eso parece inflado, y por eso sirve cualquier contorno.

```
core/       quién es: humor, reacciones, dibujo. Los mismos archivos en el navegador y en la estrella
firmware/   pantalla, cámara, tacto, micrófono y Bluetooth para el ESP32-S3
web/        la web, sin paso de compilación
hardware/   el cuerpo, listo para imprimir
docs/       todas las guías, en inglés y español
community/  la gente: sus estrellas y sus fotos
tools/      las pruebas y todo lo que genera los archivos de arriba, estas películas incluidas
```

[Cómo funciona](docs/es/how-it-works.md) · [Cambialo](docs/es/change.md) · [Todas las guías](docs/es/README.md)

## En qué está

| | |
|---|---|
| Motor | anda, con pruebas |
| Web | anda, y se instala como una app que abre sin internet |
| Vincular un teléfono | el código de la estrella y la app se hablan en una computadora, con pruebas. **Todavía no por Bluetooth de verdad** |
| Programa de la estrella | compila para las dos placas. **Todavía no corrió en una de verdad** |
| Cuerpos | 48 formas y tamaños revisados en la computadora en cada cambio: cerrados, de una pieza, con lugar para todo y sin paredes finas. **Todavía sin imprimir, ni en plástico ni en metal** |

Todo lo que se mueve en esta página lo dibuja el motor de verdad, en una computadora. Si vas primero, imprimí [el anillo](hardware/stl/camera_fit.stl) antes que el resto y [contanos cómo te fue](https://github.com/tobiager/stargotchi/discussions): hoy una foto de una real vale más que cualquier código.

## Preguntas

<details>
<summary><b>¿Hay que saber electrónica o programar?</b></summary>

No. Las piezas se enchufan, y la web instala el programa por un cable USB en cuanto haya una versión publicada. Hasta entonces [se compila desde el código](docs/es/install.md#desde-el-código), y para eso sí hace falta usar una terminal.
</details>

<details>
<summary><b>¿La cámara manda fotos a algún lado?</b></summary>

No. Mira cada imagen adentro del chip y la olvida. Nunca se conecta a tu Wi-Fi, y con `camera off` la apagás.
</details>

<details>
<summary><b>¿Qué cuenta por Bluetooth?</b></summary>

Que está ahí, y cómo es: cualquiera que esté cerca con un escáner puede leer su ADN. Cualquier teléfono puede golpear la puerta, pero solo les hace caso a los que vinculaste tocándole la cara. Una vez vinculado, su dirección queda fija para que tu teléfono lo encuentre, y lo que se dicen no va cifrado. `meet off` y `phone off` lo dejan callado.
</details>

<details>
<summary><b>¿Anda con un iPhone?</b></summary>

La web y el manual sí, y los podés instalar. Vincularlo no: Safari no les da Bluetooth a las webs. Usá una computadora, con Bluetooth o con cable.
</details>

<details>
<summary><b>¿Cuánto dura la batería?</b></summary>

Todavía no lo midió nadie. Lo que más gasta es la cámara, así que lo primero para probar es `camera off` y `set bright 60`.
</details>

<details>
<summary><b>¿Lo puedo cambiar, o vender?</b></summary>

Sí. Programa, cuerpo y web tienen licencia MIT. Hacé lo que quieras, dejando los avisos de licencia.
</details>

## Ayudalo a crecer

| Tenés | Podrías |
|---|---|
| **2 minutos** | [poner tu estrella en el muro](https://stargotchi-six.vercel.app/?lang=es#/people) |
| **15 minutos** | [sumar una paleta](docs/es/change.md#una-mirada-una-paleta-o-un-accesorio-nuevo): es una línea |
| **una hora** | [dibujar un cuerpo nuevo](docs/es/change.md#el-cuerpo): son círculos y cajas |
| **una noche** | hacer un gorro, una textura o un efecto raro |
| **un fin de semana** | **ser el primero en armar uno**, y contarles a todos cómo te fue |

Hay trabajos más grandes esperando a alguien: una voz, señas nuevas, un carácter que crezca, una base de carga. [Todos, y cómo empezar](CONTRIBUTING.es.md).

Y si te sacó una sonrisa, dejale una estrella. Él haría lo mismo.

<p align="center"><sub>Licencia MIT. Un proyecto independiente, inspirado en el Tamagotchi y en la ola actual de mascotas de bolsillo, sin relación con ninguna marca que las venda.<br>Bibliotecas y fuentes: <a href="THIRD_PARTY.md">THIRD_PARTY.md</a>. Hecho en Argentina.</sub></p>

<p align="center">
  <a href="https://stargotchi-six.vercel.app/?lang=es"><img src="media/lens.gif" width="100%" alt="La palabra stargotchi con una estrella cromada en lugar de la o. Le pasa por encima una lupa, y a través del vidrio se ven el plano y las piezas de adentro"></a>
</p>
