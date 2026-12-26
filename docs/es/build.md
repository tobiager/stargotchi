# Armalo, paso a paso

La misma guía, con dibujos que se mueven y giran, está en la web: **[tobiager.github.io/stargotchi/](https://tobiager.github.io/stargotchi/#/build)**

> **Todavía nadie armó una.** El programa compila y las piezas encajan en la computadora. Si sos de los primeros, imprimí el anillo antes que el resto y [contanos cómo te fue](https://github.com/tobiager/stargotchi/discussions).

## Comprá las piezas

*10 minutos, y a esperar el correo*

Cinco cosas. Los precios están en dólares, sin envío, revisados el 25 de diciembre de 2026. Marcá lo que ya tengas.

| Qué | USD | Para tener en cuenta |
|---|---|---|
| [XIAO ESP32S3 Sense, pre-soldered (con patitas)](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html) | $20.99 | “Sense” es la que trae cámara y micrófono. “Pre-soldered” ya tiene las patitas: sin eso habría que soldar 14. |
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | $18 | Pantalla, táctil, cargador de batería e interruptor en un disco de 39 mm. |
| Cámara OV2640, 24 pines, cable de 75 mm | ~$6 | La cámara que trae la placa tiene un cable muy corto para llegar a la punta de arriba. También sirve una OV3660 con el mismo cable. Buscá `OV2640 24 pin 75mm ESP32`. |
| Batería LiPo 3,7 V, 400 mAh, ficha JST 1.25 | ~$7 | Con plaquita de protección. Hasta 35 × 25 × 6 mm. Buscá `LiPo 3.7V 400mAh 502535 JST 1.25`. |
| El cuerpo impreso y cuatro tornillos M2 × 8 | ~$2 | 23 cm³ de plástico. ¿No tenés impresora? Mandá los archivos a una casa de impresión 3D. |
| **Total** | **~$54** | sin envío ni impuestos |

Opcional:

| Qué | USD | Para qué |
|---|---|---|
| Sensor de movimiento (placa QMI8658 o MPU6050) | ~$4 | Inclinación, y nota las sacudidas aunque esté oscuro. Lleva 4 soldaduras. |
| Placa con motor de vibración | ~$2 | Ronronea en tu mano. Lleva 3 soldaduras. |
| Sensor de temperatura SHT40 | ~$5 | Tirita cuando hace frío. Lleva 4 soldaduras. |
| Llavero o mosquetón | ~$1 | De hasta 4,8 mm de grosor. |

También vas a necesitar un destornillador Phillips chico, un cable USB-C que transmita datos, un poco de cinta de espuma y, para revisar la batería, un multímetro.

## 1. Imprimí el cuerpo

*una noche de impresión*

<img src="../steps/print.png" width="720" alt="Imprimí el cuerpo">

Tres archivos. Empezá por el anillo: tarda minutos y te dice si la pantalla entra antes de gastar una noche en el resto. Estos son los de la estrella; para un gato, un fantasma o uno que dibujes, bajá los tres en [la página de la carcasa](https://tobiager.github.io/stargotchi/#/shell).

Archivos: [anillo](../../hardware/stl/camera_fit.stl) · [frente](../../hardware/stl/camera_front.stl) · [tapa](../../hardware/stl/camera_back.stl)

1. Imprimí **el anillo**. La pantalla tiene que entrar sin forzar y sin bailar.
2. ¿Muy justo o muy flojo? Cambiá la medida de la pantalla en [la página de la carcasa](https://tobiager.github.io/stargotchi/#/shell) y bajalo de nuevo.
3. Imprimí **el frente** y **la tapa**, apoyados como vienen. PLA o PETG, capas de 0,2 mm, 3 paredes, 15% de relleno, sin soportes.

> [!TIP]
> ¿Lo querés transparente? Usá PETG cristal, secalo antes, imprimí lento y caliente. Sale esmerilado, no como vidrio.

[Los ajustes de Bambu Lab para PETG cristal (en inglés)](https://wiki.bambulab.com/en/knowledge-sharing/transparent-petg)

## 2. Ponele un ojo más largo

*5 minutos*

<img src="../steps/eye.png" width="720" alt="Ponele un ojo más largo">

La cámara que trae la placa tiene un cable muy cortito. Cambiala por la del cable de 75 mm, así llega a la punta de arriba.

1. Levantá con la uña la trabita negra del conector. Se inclina, no se saca.
2. Sacá el cable corto. Fijate para qué lado miraban los contactos metálicos.
3. Meté el cable largo, derecho y hasta el fondo, **con los contactos para el mismo lado**. Cerrá la trabita.

> [!WARNING]
> Si el cable nuevo trae los contactos del otro lado, no lo conectes: puede dañar la placa. Pedile el correcto a la tienda.

[Mirá cómo se coloca un cable igual (video corto, en inglés)](https://www.youtube.com/watch?v=aYP1Oo1V4EY)

## 3. Enchufá el cerebro en la cara

*2 minutos*

<img src="../steps/brain.png" width="720" alt="Enchufá el cerebro en la cara">

La placa entra en las dos hileras de agujeros de atrás de la pantalla. Va en una sola posición.

1. Girá la placa para que el **puerto USB-C mire hacia afuera**, hacia el borde del disco.
2. Fijate que cada patita tenga su agujero enfrente y apretá parejo hasta que asiente.
3. Buscá la llavecita marcada **KE**, al lado de los pines, y ponela en **ON**. Sirve para bajar el brillo y leer la batería.

> [!WARNING]
> Mirá dos veces antes de apretar. Seeed dice que la pantalla aguanta estar enchufada al revés, pero no por mucho tiempo.

[La página de Seeed sobre la pantalla (en inglés)](https://wiki.seeedstudio.com/get_start_round_display/)

## 4. Despertalo

*5 minutos*

<img src="../steps/wake.png" width="720" alt="Despertalo">

Antes de cerrar nada, asegurate de que esté vivo. Esta es la parte linda.

1. Prendé el interruptor de la pantalla y conectalo a una computadora con el cable USB-C.
2. Abrí [la página de instalación](https://tobiager.github.io/stargotchi/#/install) en Chrome o Edge y apretá el botón. Tarda un par de minutos.
3. Abre los ojos con una cara que nadie más tiene. Mostrale la tuya, tocalo, aplaudí.

> [!TIP]
> ¿No aparece nada? Revisá la llavecita KE y volvé a apretar la placa en sus agujeros.

## 5. Ponele el corazón

*10 minutos*

<img src="../steps/heart.png" width="720" alt="Ponele el corazón">

La batería va en la fichita blanca de atrás de la pantalla. Es el único paso donde apurarse puede romper algo.

1. **Revisá la polaridad con un multímetro.** El rojo tiene que ir del lado marcado con **+** en la placa. Hay fichas iguales que vienen cableadas al revés.
2. Con el interruptor apagado, enchufá la batería.
3. Prendé y desenchufá el USB. Tiene que seguir despierto.

> [!WARNING]
> Una batería de litio no es un juguete. No la pinches, aplastes ni pongas en corto, y dejá de usarla si se hincha o se calienta. Si el rojo quedó del lado equivocado, no la enchufes: pedí una con la polaridad correcta.

## 6. Metelo en el cuerpo

*10 minutos*

<img src="../steps/body.png" width="720" alt="Metelo en el cuerpo">

Apoyá la mitad de adelante boca abajo sobre algo blando y trabajá desde atrás.

1. Meté la cámara en su cunita de la punta de arriba, con el lente primero, hasta que asome por el agujero. Un puntito de pegamento caliente la deja quieta.
2. Apoyá la pantalla en el hueco redondo, con el puerto USB-C hacia la ranura de abajo.
3. Doblá con cuidado el cable que sobra de la cámara, sin marcar el pliegue.

> [!TIP]
> Poné un pedazo de cinta de espuma entre la placa y la batería, así nada filoso la toca.

## 7. Cerrá la estrella

*5 minutos*

<img src="../steps/close.png" width="720" alt="Cerrá la estrella">

La tapa tiene un bordecito fino que encaja dentro del frente. Si hay que forzarla, algo está molestando.

1. Dejá el interruptor prendido: una vez cerrado no lo alcanzás. Se duerme solo para cuidar la batería.
2. Apoyá la batería sobre la espuma, cerrá la tapa y fijate que no quede ningún cable apretado.
3. Poné los cuatro tornillos M2 × 8 con suavidad. Hacen su propia rosca: frená apenas los sientas firmes.

> [!TIP]
> ¿Le falta un milímetro o dos para cerrar? Las placas y baterías varían. Medí lo que va adentro, poné esa profundidad en [la página de la carcasa](https://tobiager.github.io/stargotchi/#/shell) y volvé a imprimir las dos mitades.

## 8. Saludalo

*el resto de su vida*

<img src="../steps/meet.png" width="720" alt="Saludalo">

Colgalo de la mochila y sacalo a pasear. Estos son los últimos retoques.

1. Ponele nombre y cara en [la página de tu mascota](https://tobiager.github.io/stargotchi/#/studio) y mandáselos por el cable.
2. ¿Mira de costado? Escribí `set rotate 1` en la consola de la página de tu mascota. O 2, o 3.
3. Sacale una foto y [mostráselo a todo el mundo](https://github.com/tobiager/stargotchi/discussions).

> [!TIP]
> ¿Querés más? El sensor de movimiento, el ronroneo y el frío están explicados en los extras.

Sigue: [extras](extras.md) · [la consola y los ajustes](install.md#la-consola)
