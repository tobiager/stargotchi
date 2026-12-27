# Armalo, paso a paso

Esta es la que tiene cámara: te ve la cara y las manos. [La más simple, con pantalla AMOLED, está acá](amoled.md).

La misma guía, con dibujos que se mueven y giran, está en la web: **[stargotchi-six.vercel.app/#/build](https://stargotchi-six.vercel.app/#/build)**

> **Todavía nadie armó una.** El programa compila y las piezas encajan en la computadora. Si sos de los primeros, imprimí el anillo antes que el resto y [contanos cómo te fue](https://github.com/tobiager/stargotchi/discussions).

## Comprá las piezas

*10 minutos, y a esperar el correo*

Cinco cosas. Los precios están en dólares, sin envío, revisados el 25 de diciembre de 2026. Marcá lo que ya tengas.

| Qué | USD | Para tener en cuenta |
|---|---|---|
| [XIAO ESP32S3 Sense, pre-soldered (con patitas)](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html) | $20.99 | “Sense” es la que trae cámara y micrófono. “Pre-soldered” ya tiene las patitas: sin eso habría que soldar 14. |
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | $18 | Pantalla, táctil, cargador de batería e interruptor en un disco de 39 mm. |
| Cámara OV2640, 24 pines, cable de 75 mm | ~$6 | La cámara que trae la placa tiene un cable muy corto para llegar a la punta de arriba. También sirve una OV3660 con el mismo cable. Buscá `OV2640 24 pin 75mm ESP32`. |
| Batería LiPo 3,7 V, 500 mAh, ficha JST 1.25 | ~$7 | Con plaquita de protección, de hasta 35 × 25 × 6 mm. No menos de 500 mAh, y que admita carga a 1C: la pantalla la carga a unos 485 mA. Buscá `LiPo 3.7V 500mAh 602535 JST 1.25`. |
| El cuerpo impreso y cuatro tornillos M2 × 8 | ~$2 | 27 cm³ de plástico, menos con 15% de relleno. ¿No tenés impresora? Mandá los archivos a una casa de impresión 3D. |
| **Total** | **~$54** | sin envío ni impuestos |

Opcional:

| Qué | USD | Para qué |
|---|---|---|
| Sensor de movimiento (placa QMI8658 o MPU6050) | ~$4 | Inclinación, contar pasos y notar las sacudidas aunque esté oscuro. Lleva 4 soldaduras. |
| Placa con motor de vibración | ~$2 | Ronronea en tu mano. Lleva 3 soldaduras. |
| Sensor de temperatura SHT40 | ~$5 | Tirita cuando hace frío. Lleva 4 soldaduras. |
| Llavero o mosquetón | ~$1 | De hasta 3,5 mm de grosor. |

También vas a necesitar un destornillador Phillips chico, un cable USB-C que transmita datos, un poco de cinta de espuma y, para revisar la batería, un multímetro.

## 1. Imprimí el cuerpo

*una noche de impresión*

<img src="../steps/print.png" width="720" alt="Imprimí el cuerpo">

Tres archivos. Empezá por el anillo: tarda minutos y te dice si la pantalla entra antes de gastar una noche en el resto. Estos son los de la estrella; para un gato, un fantasma o uno que dibujes, bajá los tres en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell).

Archivos: [anillo](../../hardware/stl/camera_fit.stl) · [frente](../../hardware/stl/camera_front.stl) · [tapa](../../hardware/stl/camera_back.stl)

1. Imprimí **el anillo**. La pantalla tiene que entrar sin forzar y sin bailar.
2. ¿Muy justo o muy flojo? Cambiá la medida de la pantalla en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell) y bajalo de nuevo.
3. Imprimí **el frente** y **la tapa** como vienen: el frente apoyado sobre su lado abierto, la tapa acostada. PETG si podés, porque la placa se calienta y el PLA se ablanda antes. 3 paredes, 15% de relleno, sin soportes. Capas de 0,12 mm para el frente, que es lo que se ve, y de 0,2 para la tapa.

> [!TIP]
> ¿Lo querés cromado? [Pintá las dos mitades ahora](https://stargotchi-six.vercel.app/#/build/metal), antes de meterle nada. Si lo querés transparente, usá PETG cristal, secalo antes e imprimí lento y caliente: sale esmerilado, no como vidrio.

[Los ajustes de Bambu Lab para PETG cristal (en inglés)](https://wiki.bambulab.com/en/knowledge-sharing/transparent-petg)

## 2. Ponele el ojo y la antena

*5 minutos*

<img src="../steps/eye.png" width="720" alt="Ponele el ojo y la antena">

La cámara que trae la placa tiene un cable muy cortito. Cambiala por la del cable de 75 mm, así llega a la punta de arriba.

1. Levantá con la uña la trabita negra del conector. Se inclina, no se saca.
2. Sacá el cable corto. Fijate para qué lado miraban los contactos metálicos.
3. Meté el cable largo, derecho y hasta el fondo, **con los contactos para el mismo lado**. Cerrá la trabita.
4. Enganchá la **antenita** plana que vino en la bolsa de la placa. Apoyá un lado de su ficha redonda en el conector que le toca y apretá el otro hasta que haga clic. Sin ella casi no escucha a otras mascotas.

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
2. Abrí [la página de instalación](https://stargotchi-six.vercel.app/#/install) en Chrome o Edge y apretá el botón. Tarda un par de minutos.
3. Abre los ojos con una cara propia. Apretá **Revisar las piezas** en esa misma página: te dice si contestan la cámara, el micrófono y la pantalla táctil.

> [!TIP]
> ¿No aparece nada? Revisá la llavecita KE y volvé a apretar la placa en sus agujeros.

## 5. Ponele el corazón

*10 minutos*

<img src="../steps/heart.png" width="720" alt="Ponele el corazón">

La batería va en la fichita blanca de atrás de la pantalla. Es el único paso donde apurarse puede romper algo.

1. **Revisá la polaridad con un multímetro.** El rojo tiene que ir del lado marcado con **+** en la placa. Hay fichas iguales que vienen cableadas al revés. ¿No hay ningún +? Con todo desenchufado, el contacto que pita con la patita GND del cerebro debería ser el negativo.
2. Con el interruptor apagado, enchufá la batería.
3. Prendé y desenchufá el USB. Tiene que seguir despierto. Después apagalo y desenchufá la batería hasta que esté en el cuerpo: antes va el pegamento caliente.

> [!WARNING]
> Una batería de litio no es un juguete. No la pinches, aplastes ni pongas en corto, y dejá de usarla si se hincha o se calienta. Si el rojo quedó del lado equivocado, no la enchufes: pedí una con la polaridad correcta.

## 6. Metelo en el cuerpo

*10 minutos*

<img src="../steps/body.png" width="720" alt="Metelo en el cuerpo">

Apoyá la mitad de adelante boca abajo sobre algo blando y trabajá desde atrás.

1. Meté la cámara en su cunita de la punta de arriba, con el lente primero, hasta que asome por el agujero. Un puntito de pegamento caliente la deja quieta.
2. Apoyá la pantalla en el hueco redondo, con el puerto USB-C hacia la ranura de abajo.
3. Doblá con cuidado el cable que sobra de la cámara, sin marcar el pliegue, y dejá la antena plana contra el plástico, lejos de la batería.

> [!TIP]
> Poné un pedazo de cinta de espuma entre la placa y la batería, así nada filoso la toca.

## 7. Cerrá la estrella

*5 minutos*

<img src="../steps/close.png" width="720" alt="Cerrá la estrella">

La tapa tiene un bordecito fino que encaja dentro del frente. Si hay que forzarla, algo está molestando.

1. Volvé a enchufar la batería, del mismo lado, y dejá el interruptor prendido: una vez cerrado no lo alcanzás. Se duerme solo para cuidar la batería.
2. Apoyá la batería sobre la espuma, cerrá la tapa y fijate que no quede ningún cable apretado.
3. Poné los cuatro tornillos M2 × 8 con suavidad. Hacen su propia rosca: frená apenas los sientas firmes.

> [!TIP]
> ¿Le falta un milímetro o dos para cerrar? Las placas y baterías varían. Medí lo que va adentro, poné esa profundidad en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell) y volvé a imprimir las dos mitades.

## 8. Saludalo

*el resto de su vida*

<img src="../steps/meet.png" width="720" alt="Saludalo">

Colgalo de la mochila y sacalo a pasear. Estos son los últimos retoques.

1. Instalá [la app](https://stargotchi-six.vercel.app/#/app) en el teléfono y vinculalo: batería, humor y pasos, y una cara nueva cuando quieras, sin cable.
2. ¿Mira de costado? Escribí `set rotate 1` en [la consola](https://stargotchi-six.vercel.app/#/install/console). O 2, o 3.
3. Sacale una foto y [mostráselo a todo el mundo](https://github.com/tobiager/stargotchi/discussions).

> [!WARNING]
> Cargalo siempre donde lo veas: a la sombra y sobre algo que no se queme, nunca en la mochila, en la cama, de noche ni con más de 30 °C. Colgalo de una mochila, no junto con llaves: una podría entrar por la ranura del USB y llegar a la batería. No es un juguete para chicos chiquitos.

> [!TIP]
> ¿Querés más? El sensor de movimiento, el ronroneo y el frío están en [el último paso](https://stargotchi-six.vercel.app/#/build/extras).

## 9. Pasalo a metal

*opcional: una tarde y un día de secado, o un correo*

Dos caminos. Pintura que parece un espejo, sobre el cuerpo que imprimiste. O el mismo cuerpo en acero o aluminio de verdad, hecho por un servicio de impresión en metal.

### Cromo en aerosol

1. **Lijá** las dos mitades: grano 220 hasta que desaparezcan las líneas de las capas, después 400. No lijes el borde donde se juntan, o dejan de encajar.
2. **Imprimación**: dos o tres manos finas de primer de relleno. Lijá cada una con 400 y la última con 800 al agua. Cada raya que sientas ahora se va a ver en el espejo.
3. **Negro brillante**, dos o tres manos finas, y un día entero para que endurezca. Tiene que parecer vidrio mojado: el cromo solo copia lo que tiene abajo.
4. **Cromo**, desde 20 cm, en pasadas tan livianas que la primera casi no se nota. Frená en cuanto se vuelva espejo. Con más pintura se pone gris.
5. No lo toques por un día, y después usá guantes. La mayoría de los barnices apagan el cromo: probá el tuyo antes en el anillo.

> [!WARNING]
> Pintá las dos mitades vacías, antes de meter las piezas, con la ventana, el agujero del lente y la unión tapados con cinta. Pintá al aire libre, con máscara para vapores orgánicos y lejos de cualquier llama.

### Metal de verdad

1. En [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell) elegí **Para metal de verdad** y bajá el frente y la tapa. Esa versión es hueca y tiene un poco más de aire alrededor de las piezas, porque el metal vuelve con hasta 0,3 mm de diferencia.
2. Subí los dos archivos a un servicio que imprima metal por láser (SLM o DMLS). Pedí **aluminio AlSi10Mg** si lo querés liviano, unos 60 g, o **acero inoxidable 316L** si querés que pese, unos 170 g. Los precios cambian mucho de un servicio a otro: pedí dos o tres presupuestos.
3. Llega áspero, como una lija fina. Pedilo pulido, o hacelo vos: grano 220, 400, 800 y 1500, y después pasta para metales.
4. Hacé la rosca de los cuatro agujeros con un macho M2 y una gota de aceite. En el acero, el tornillo solo no puede.
5. Forrá todo el interior con cinta de poliimida (Kapton) y limá cada borde filoso antes de poner la batería.

> [!WARNING]
> Metal pelado tocando la placa o la batería es un cortocircuito, y con litio eso significa fuego. Primero la cinta, siempre. El metal también tapa el Bluetooth: pegá la antena justo detrás del vidrio y esperá que note a otros solo cuando estén muy cerca. Nadie armó todavía esta versión: imprimila antes en plástico y fijate que entre todo.

Servicios que imprimen metal, como ejemplo: [Craftcloud](https://craftcloud3d.com/en/lp/metal-3d-printing), [JLC3DP](https://jlc3dp.com/capabilities/3d-printing-service/selective-laser-melting), [Sculpteo](https://sculpteo.com/en/services/metal-3d-printing-service/).

## 10. Dale más sentidos

*opcional: media hora con un soldador*

Lo único que lleva soldadura. Al arrancar busca todos los sensores, así que no hay nada que configurar: ponelo, prendelo y apretá **Revisar las piezas** en [la página de instalación](https://stargotchi-six.vercel.app/#/install).

> [!WARNING]
> Desenchufá la batería y el USB antes de soldar. Siempre.

### Equilibrio: inclinación y pasos

| MPU6050 / QMI8658 | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

1. Conseguí una plaquita **MPU6050** o **QMI8658**, de unos USD 4.
2. Soldá cuatro cables finos en la parte de arriba de los pines de la XIAO, como en el dibujo. La pantalla usa los mismos dos cables de datos, y está bien así.
3. Pegala plana en la tapa, para que se mueva con él. Si mira para el lado equivocado cuando lo inclinás, escribí `set imurotate 1`. O 2, o 3.

### Un ronroneo

| Placa del motor | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| IN | D2 |

1. Conseguí una **placa** con motor de vibración de tres pines, de unos USD 2. La placa trae el transistor que el motor necesita: nunca conectes un motor pelado a un pin.
2. Conectala como en el dibujo y pegala adentro de la tapa con cinta de espuma.
3. Ese pin es también el de la tarjeta de memoria de la pantalla: dejá la ranura vacía.

### Sentir el frío

| SHT40 | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

1. Conseguí una placa **SHT40**, de unos USD 5. Comparte los cables de datos con la pantalla.
2. Ponelo al lado de los tres agujeritos de la punta del costado, lejos de la batería, que es tibia.
3. Compará con un termómetro de verdad y corregí la diferencia con `set tempoffset -3`.

Sigue: [la consola y los ajustes](install.md#la-consola) · [cambiarle lo que quieras](change.md)
