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
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | $18 | Pantalla, táctil, cargador de batería e interruptor atrás de un vidrio redondo de 43 mm. |
| Cámara OV2640, 24 pines, cable de 75 mm | ~$6 | La cámara que trae la placa tiene un cable muy corto para llegar a la punta de arriba. También sirve una OV3660 con el mismo cable. Buscá `OV2640 24 pin 75mm ESP32`. |
| Batería LiPo 3,7 V, 500 mAh, ficha JST 1.25 | ~$7 | Con plaquita de protección, de hasta 35 × 25 × 6 mm. No menos de 500 mAh, y que admita carga a 1C: la pantalla la carga a unos 485 mA. Buscá `LiPo 3.7V 500mAh 602535 JST 1.25`. |
| El cuerpo impreso y cuatro tornillos M2 × 8 | ~$2 | 41 cm³ de plástico, menos con 15% de relleno. ¿No tenés impresora? Mandá los archivos a una casa de impresión 3D. |
| **Total** | **~$54** | sin envío ni impuestos |

Opcional:

| Qué | USD | Para qué |
|---|---|---|
| Sensor de movimiento (placa QMI8658 o MPU6050) | ~$4 | Inclinación, contar pasos y notar las sacudidas aunque esté oscuro. Adentro solo entra una de hasta 13 × 10 mm. Lleva 4 soldaduras. |
| Placa con motor de vibración | ~$2 | Ronronea. Con él abierto sobre la mesa: todavía no entra en el cuerpo cerrado. Lleva 3 soldaduras. |
| Sensor de temperatura SHT40 | ~$5 | Tirita cuando hace frío. Lleva 4 soldaduras. |
| Llavero o mosquetón | ~$1 | Un aro de unos 19 mm con alambre de hasta 2 mm, o un mosquetón de hasta 3,5 mm. |

También vas a necesitar un destornillador Phillips chico, un cable USB-C que transmita datos, cinta de espuma de 2 mm, tijera, una tirita de cinta doble faz fina, un poco de cinta de poliimida (Kapton), pistola de pegamento caliente, calibre y, para revisar la batería, un multímetro.

## 1. Imprimí el cuerpo

*una noche de impresión*

<img src="../steps/print.png" width="720" alt="Imprimí el cuerpo">

Tres archivos. Empezá por el anillo: tarda minutos y te dice si la pantalla entra antes de gastar una noche en el resto. Estos son los de la estrella; para un gato, un fantasma o uno que dibujes, bajá los tres en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell).

Archivos: [anillo](../../hardware/stl/camera_fit.stl) · [frente](../../hardware/stl/camera_front.stl) · [tapa](../../hardware/stl/camera_back.stl)

1. Imprimí **el anillo**. La pantalla tiene que entrar sin forzar y sin bailar. Su vidrio mide 43 mm.
2. ¿Muy justo o muy flojo? Cambiá la medida de la pantalla en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell) y bajalo de nuevo.
3. Imprimí **el frente** y **la tapa** como vienen: el frente apoyado sobre su lado abierto, la tapa acostada. PETG si podés, porque la placa se calienta y el PLA se ablanda antes. 3 paredes, 15% de relleno, sin soportes. Capas de 0,12 mm para el frente, que es lo que se ve, y de 0,2 para la tapa.

> [!WARNING]
> Antes de la impresión larga, armalo hasta el paso 3 y medí desde el vidrio hasta el punto más lejano de la placa de la cámara. Hasta 20,5 mm entra. Si el tuyo es más grueso, sumale esa diferencia de profundidad en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell).

> [!TIP]
> ¿Lo querés cromado? [Pintá las dos mitades ahora](https://stargotchi-six.vercel.app/#/build/metal), antes de meterle nada. Si lo querés transparente, usá PETG cristal, secalo antes e imprimí lento y caliente: sale esmerilado, no como vidrio.

[Los ajustes de Bambu Lab para PETG cristal (en inglés)](https://wiki.bambulab.com/en/knowledge-sharing/transparent-petg)

## 2. Ponele el ojo y la antena

*5 minutos*

<img src="../steps/eye.png" width="720" alt="Ponele el ojo y la antena">

La placa de la cámara viene en la misma bolsa que el cerebro, con una cámara de cable muy cortito. Cambiala por la del cable de 75 mm, así llega a la punta de arriba.

1. Apretá la **placa de la cámara** sobre el cerebro: se juntan dos conectores chiquitos en el medio, y hace clic. Para sacarla, deslizala de costado. Nunca hagas palanca hacia arriba.
2. Levantá con la uña la trabita negra de su conector. Se inclina, no se saca.
3. Sacá el cable corto. Fijate para qué lado miraban los contactos metálicos.
4. Meté el cable largo, derecho y hasta el fondo, **con los contactos para el mismo lado**. Cerrá la trabita.
5. Enganchá la **antenita** plana que vino en la bolsa de la placa. Su ficha redonda va en el conector dorado chiquito de la punta opuesta al USB-C: apoyá un lado y apretá el otro hasta que haga clic. Sin ella casi no escucha a otras mascotas.

> [!WARNING]
> Si el cable nuevo trae los contactos del otro lado, no lo conectes: puede dañar la placa. Pedile el correcto a la tienda.

[Mirá cómo se coloca un cable igual (video corto, en inglés)](https://www.youtube.com/watch?v=aYP1Oo1V4EY)

## 3. Enchufá el cerebro en la cara

*2 minutos*

<img src="../steps/brain.png" width="720" alt="Enchufá el cerebro en la cara">

La placa entra en las dos hileras de agujeros de atrás de la pantalla. Va en una sola posición. Esta vez es solo para probar: la vas a sacar una vez más, porque el conector de la batería queda escondido debajo.

1. Girá la placa para que el **puerto USB-C mire hacia afuera**, sobre el borde del disco.
2. Fijate que cada una de las 14 patitas tenga su agujero enfrente y apretá parejo hasta que asiente.
3. Buscá la llavecita marcada **KE**, al lado del cerebro, y ponela en **ON**. Sirve para bajar el brillo y leer la batería.

> [!WARNING]
> Mirá dos veces antes de apretar. Seeed dice que la pantalla aguanta estar enchufada al revés, pero no por mucho tiempo.

[La página de Seeed sobre la pantalla (en inglés)](https://wiki.seeedstudio.com/get_start_round_display/)

## 4. Despertalo

*5 minutos*

<img src="../steps/wake.png" width="720" alt="Despertalo">

Antes de cerrar nada, asegurate de que esté vivo. Esta es la parte linda. Todavía sin batería.

1. Prendé el interruptor de la pantalla y conectalo a una computadora con el cable USB-C.
2. Abrí [la página de instalación](https://stargotchi-six.vercel.app/#/install) en Chrome o Edge y apretá el botón. Tarda un par de minutos.
3. Abre los ojos con una cara propia. Apretá **Revisar las piezas** en esa misma página: te dice si contestan la cámara, el micrófono y la pantalla táctil.
4. Desenchufá el cable, apagá el interruptor y **sacá el cerebro**: agarralo de sus dos lados largos y tirá derecho hacia arriba, de a poquito, para no doblar ninguna patita.

> [!TIP]
> ¿No aparece nada? Revisá la llavecita KE y volvé a apretar la placa en sus agujeros.

## 5. Pegale el ojo

*5 minutos*

<img src="../steps/lens.png" width="720" alt="Pegale el ojo">

El pegamento caliente va primero, mientras la batería sigue en su bolsa. Que esté bien lejos de la pistola.

1. Apoyá la mitad de adelante boca abajo sobre algo blando, para que no se raye.
2. Meté la cámara en su cunita de la punta de arriba, con el lente primero, hasta que asome por el agujero.
3. Sostenela con un puntito de pegamento caliente atrás. Que no toque el cable, y guardá la pistola antes de sacar la batería.

## 6. Ponele el corazón

*10 minutos*

<img src="../steps/heart.png" width="720" alt="Ponele el corazón">

La batería va en la fichita blanca de atrás de la pantalla, entre las dos hileras de agujeros. Es el único paso donde apurarse puede romper algo.

1. **Revisá la polaridad con un multímetro.** El rojo tiene que ir del lado marcado con **+** en la placa. Hay fichas iguales que vienen cableadas al revés. ¿No hay ningún +? Antes de enchufar nada, el contacto que pita con el agujero de la patita GND del cerebro debería ser el negativo.
2. Con el interruptor apagado, enchufá la batería, desde el centro de la pantalla. Acostá los cables planos y derechos hacia arriba, para el lado contrario al USB, y tapá la ficha y los contactos de metal de atrás con una tirita de cinta de poliimida (Kapton).
3. Volvé a poner el cerebro. Los cables pasan por debajo, entre las dos filas de patitas: fijate que ninguno quede bajo una patita.
4. Prendé el interruptor: tiene que despertarse sin el cable. Volvé a apagarlo.

> [!WARNING]
> Una batería de litio no es un juguete. No la pinches, dobles, aplastes ni pongas en corto, y dejá de usarla si se hincha o se calienta. Si el rojo quedó del lado equivocado, no la enchufes: pedí una con la polaridad correcta. ¿No pasa nada, o algo se calienta? Apagalo, desenchufala y revisá otra vez la polaridad.

## 7. Metelo en el cuerpo

*10 minutos*

<img src="../steps/body.png" width="720" alt="Metelo en el cuerpo">

La pantalla va en el frente, la batería en la tapa, y los cables las unen. Adentro de la tapa hay tres postes: están para sostener la pantalla desde atrás, así un empujón en el vidrio no llega a la batería.

1. Apoyá la pantalla en el hueco redondo, con el puerto USB-C hacia la ranura de abajo. Doblá con cuidado el cable que sobra de la cámara, sin marcar el pliegue.
2. Sacale el papelito a la **antena** y apretala plana contra el plástico, por adentro del hueco, lejos de la batería.
3. Cortá tres puntos de cinta de espuma, de 3 mm, y pegá uno en **la punta de cada poste** de la tapa. Cada uno tiene que dar con una tuerquita de bronce de la pantalla. ¿Hay columnas altas en su lugar? Cortá ese poste lo mismo que sobresale la columna.
4. Acostá la **batería** en la tapa, entre las costillas bajas, con los cables hacia la punta de arriba. Una tirita de cinta doble faz fina la deja quieta. Tiene que entrar sin forzar.
5. Cortá la **espuma** de 32 × 22 mm y pegala sobre la batería. Dejale el papelito del lado que va a mirar a las placas. Está para que ninguna patita ni soldadura se le clave.

## 8. Cerrá la estrella

*5 minutos*

<img src="../steps/close.png" width="720" alt="Cerrá la estrella">

La tapa tiene un bordecito fino que encaja dentro del frente. Tiene que cerrar con dos dedos. Si hay que forzarla, algo está molestando.

1. Dejá el interruptor prendido: una vez cerrado no lo alcanzás. Se duerme solo para cuidar la batería.
2. Cerrá la tapa. Fijate que no quede ningún cable apretado ni debajo de un poste.
3. Poné los cuatro tornillos M2 × 8 con suavidad, y que no sean más largos. Hacen su propia rosca: frená apenas los sientas firmes.

> [!TIP]
> ¿Le falta un milímetro o dos para cerrar? Nunca lo cierres a la fuerza. Las placas y baterías varían: medí lo que va adentro, poné esa profundidad en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell) y volvé a imprimir las dos mitades.

## 9. Saludalo

*el resto de su vida*

<img src="../steps/meet.png" width="720" alt="Saludalo">

Colgalo de la mochila y sacalo a pasear. Estos son los últimos retoques.

1. Instalá [la app](https://stargotchi-six.vercel.app/#/app) en el teléfono y vinculalo: batería, humor y pasos, y una cara nueva cuando quieras, sin cable.
2. ¿Mira de costado? Escribí `set rotate 1` en [la consola](https://stargotchi-six.vercel.app/#/install/console). O 2, o 3.
3. Sacale una foto y [mostráselo a todo el mundo](https://github.com/tobiager/stargotchi/discussions).

> [!WARNING]
> Cargalo siempre donde lo veas: a la sombra y sobre algo que no se queme, nunca en la mochila, tapado, en la cama ni de noche, y solo entre 5 y 25 °C: la batería se entibia mientras se llena y nada en él corta la carga si se calienta de más. No lo dejes en un auto al sol, y una batería vieja va a un punto de reciclaje, nunca a la basura. Colgalo de una mochila, no junto con llaves. La pared de adentro está para frenar una llave que entre por la ranura del USB, pero nadie la probó todavía en uno de verdad. No es un juguete para chicos chiquitos.

> [!TIP]
> ¿Querés más? El sensor de movimiento, el ronroneo y el frío están en [el último paso](https://stargotchi-six.vercel.app/#/build/extras).

## 10. Pasalo a metal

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
2. Subí los dos archivos a un servicio que imprima metal por láser (SLM o DMLS). Pedí **aluminio AlSi10Mg** si lo querés liviano, unos 85 g (60 g el AMOLED), o **acero inoxidable 316L** si querés que pese, unos 250 g (180 g el AMOLED). Los precios cambian mucho de un servicio a otro: pedí dos o tres presupuestos.
3. Llega áspero, como una lija fina. Pedilo pulido, o hacelo vos: grano 220, 400, 800 y 1500, y después pasta para metales.
4. Hacé la rosca de los cuatro agujeros con un macho M2 y una gota de aceite. En el acero, el tornillo solo no puede.
5. Limá cada borde filoso y forrá todo el interior con cinta de poliimida (Kapton) antes de meter nada: paredes, costillas y las puntas de los postes.

> [!WARNING]
> Metal pelado tocando la placa o la batería es un cortocircuito, y con litio eso significa fuego. Primero la cinta, siempre. El metal también tapa el Bluetooth: pegá la antena justo detrás del vidrio y esperá que note a otros solo cuando estén muy cerca. Nadie armó todavía esta versión: imprimila antes en plástico y fijate que entre todo.

Servicios que imprimen metal, como ejemplo: [Craftcloud](https://craftcloud3d.com/en/lp/metal-3d-printing), [JLC3DP](https://jlc3dp.com/capabilities/3d-printing-service/selective-laser-melting), [Sculpteo](https://sculpteo.com/en/services/metal-3d-printing-service/).

## 11. Dale más sentidos

*opcional: media hora con un soldador*

Lo único que lleva soldadura. Al arrancar busca todos los sensores, así que no hay nada que configurar: ponelo, prendelo y apretá **Revisar las piezas** en [la página de instalación](https://stargotchi-six.vercel.app/#/install). En el cuerpo cerrado solo hay lugar para **una plaquita chica, de hasta 13 × 10 × 3 mm**, en la punta de arriba. Las más grandes andan con él abierto, sobre la mesa.

> [!WARNING]
> Desenchufá la batería y el USB antes de soldar. Siempre. Ninguna plaquita, soldadura pelada ni punta de cable va entre la batería y las placas: una punta ahí puede pincharla.

### Equilibrio: inclinación y pasos

| MPU6050 / QMI8658 | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

1. Conseguí una plaquita **MPU6050** o **QMI8658**, de unos USD 4.
2. Soldá cuatro cables finos en la parte de arriba de los pines de la XIAO, como en el dibujo. La pantalla usa los mismos dos cables de datos, y está bien así.
3. Las comunes, de unos 21 × 16 mm, no entran con la tapa puesta: buscá una de hasta 13 × 10 mm, envolvela en cinta Kapton y pegala en la punta de arriba. Si mira para el lado equivocado cuando lo inclinás, escribí `set imurotate 1`. O 2, o 3.

### Un ronroneo

| Placa del motor | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| IN | D2 |

1. Conseguí una **placa** con motor de vibración de tres pines, de unos USD 2. La placa trae el transistor que el motor necesita: nunca conectes un motor pelado a un pin.
2. Conectala como en el dibujo. La común, de unos 20 × 15 × 5 mm, todavía no entra en el cuerpo cerrado: sentilo ronronear sobre la mesa, y nunca la metas a la fuerza al lado de la batería.
3. Ese pin es también el de la tarjeta de memoria de la pantalla: dejá la ranura vacía.

### Sentir el frío

| SHT40 | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

1. Conseguí una placa **SHT40**, de unos USD 5. Comparte los cables de datos con la pantalla.
2. Envolvé en cinta Kapton todo menos el sensor y pegalo en la punta de arriba, lejos de la batería, que es tibia.
3. Compará con un termómetro de verdad y corregí la diferencia con `set tempoffset -3`.

Sigue: [la consola y los ajustes](install.md#la-consola) · [cambiarle lo que quieras](change.md)
