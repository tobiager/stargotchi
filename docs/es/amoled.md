# La estrella AMOLED, paso a paso

Una placa y una batería: pantalla más nítida y cuenta pasos de entrada. A cambio no tiene cámara, así que no te ve. [La que tiene cámara está acá](build.md).

La misma guía, con dibujos que se mueven y giran, está en la web: **[stargotchi-six.vercel.app/#/build/amoled](https://stargotchi-six.vercel.app/#/build/amoled)**

> **Todavía nadie armó una.** El programa compila y las piezas encajan en la computadora. Si sos de los primeros, imprimí el anillo antes que el resto y [contanos cómo te fue](https://github.com/tobiager/stargotchi/discussions).

## Comprá las piezas

*10 minutos, y a esperar el correo*

Tres cosas. La placa ya trae la pantalla, el táctil, el micrófono, el sensor de movimiento y el cargador. Precios en dólares, sin envío, revisados el 25 de diciembre de 2026.

| Qué | USD | Para tener en cuenta |
|---|---|---|
| [Waveshare ESP32-S3-Touch-AMOLED-1.75, con carcasa](https://www.waveshare.com/esp32-s3-touch-amoled-1.75.htm) | $31.99 | SKU 31262, de 51 mm. La placa pelada (31261) es más chica: medila y cambiá el hueco de la pantalla en la página de la carcasa. |
| Batería LiPo 3,7 V, 500 mAh, ficha MX1.25 | ~$7 | Con plaquita de protección. Hasta 6 × 30 × 40 mm. Buscá `LiPo 3.7V 500mAh 503040 MX1.25`. |
| El cuerpo impreso y cuatro tornillos M2 × 8 | ~$2 | 30 cm³ de plástico, menos con 15% de relleno. ¿No tenés impresora? Mandá los archivos a una casa de impresión 3D. |
| **Total** | **~$41** | sin envío ni impuestos |

Opcional:

| Qué | USD | Para qué |
|---|---|---|
| Placa con motor de vibración | ~$2 | Ronronea. Con él abierto sobre la mesa: todavía no entra en el cuerpo cerrado. Lleva 3 soldaduras. |
| Llavero o mosquetón | ~$1 | Un aro de unos 19 mm con alambre de hasta 2 mm, o un mosquetón de hasta 3,5 mm. |
| Sensor de temperatura DS18B20 y una resistencia de 4,7 kΩ | ~$2 | Tirita cuando hace frío. Lleva 4 soldaduras. |

También vas a necesitar un destornillador Phillips chico, un cable USB-C que transmita datos, cinta de espuma de 2 mm, tijera, una tirita de cinta doble faz fina, un poco de cinta de poliimida (Kapton), pistola de pegamento caliente, calibre y, para revisar la batería, un multímetro.

## 1. Imprimí el cuerpo

*una noche de impresión*

<img src="../steps/amoled_print.png" width="720" alt="Imprimí el cuerpo">

Tres archivos. Empezá por el anillo: tarda minutos y te dice si la pantalla entra antes de gastar una noche en el resto. Estos son los de la estrella; para un gato, un fantasma o uno que dibujes, bajá los tres en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell).

Archivos: [anillo](../../hardware/stl/amoled_fit.stl) · [frente](../../hardware/stl/amoled_front.stl) · [tapa](../../hardware/stl/amoled_back.stl)

1. Imprimí **el anillo**. La placa tiene que entrar sin forzar y sin bailar. El hueco es para la versión **con carcasa**, de 51 mm.
2. ¿Muy justo o muy flojo? Cambiá la medida de la pantalla en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell) y bajalo de nuevo.
3. Imprimí **el frente** y **la tapa** como vienen: el frente apoyado sobre su lado abierto, la tapa acostada. PETG si podés, porque la placa se calienta y el PLA se ablanda antes. 3 paredes, 15% de relleno, sin soportes. Capas de 0,12 mm para el frente, que es lo que se ve, y de 0,2 para la tapa.

> [!WARNING]
> Antes de la impresión larga, medí la placa con su carcasa, desde el vidrio hasta atrás. Hasta 10,5 mm entra, con la batería y la espuma detrás. Si la tuya es más gruesa, sumale esa diferencia de profundidad en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell).

> [!TIP]
> ¿Lo querés cromado? [Pintá las dos mitades ahora](https://stargotchi-six.vercel.app/#/build/metal), antes de meterle nada. Si lo querés transparente, usá PETG cristal, secalo antes e imprimí lento y caliente: sale esmerilado, no como vidrio.

[Los ajustes de Bambu Lab para PETG cristal (en inglés)](https://wiki.bambulab.com/en/knowledge-sharing/transparent-petg)

## 2. Despertalo

*5 minutos*

<img src="../steps/amoled_wake.png" width="720" alt="Despertalo">

Hacé esto primero: si la placa se va a quejar, que sea antes de tener el cuerpo puesto.

1. Conectá la placa a una computadora con el cable USB-C.
2. Abrí [la página de instalación](https://stargotchi-six.vercel.app/#/install) en Chrome o Edge, elegí **AMOLED** y apretá el botón.
3. Abre los ojos. Apretá **Revisar las piezas**: tienen que contestar el movimiento, el táctil y el micrófono. Sacudilo, se lo merece.

> [!TIP]
> ¿No aparece nada? Mantené apretado el botón **BOOT** mientras enchufás el cable e instalá otra vez.

## 3. Ponele el corazón

*10 minutos*

<img src="../steps/amoled_heart.png" width="720" alt="Ponele el corazón">

La batería va en la fichita de atrás de la placa, una MX1.25. Es el único paso donde apurarse puede romper algo.

1. **Revisá la polaridad con un multímetro.** El rojo tiene que ir del lado marcado con **+** en la placa. Hay fichas iguales que vienen cableadas al revés. ¿No hay ningún +? Con todo desenchufado, el contacto que pita con la carcasa de metal del USB-C debería ser el negativo.
2. Enchufá la batería, con el cable USB desconectado.
3. Apretá el botón de encendido del borde de la placa. Dejale el dedo quieto en la cara: el líquido te muestra cuánta tiene.

> [!WARNING]
> Una batería de litio no es un juguete. No la pinches, dobles, aplastes ni pongas en corto, y dejá de usarla si se hincha o se calienta. Si el rojo quedó del lado equivocado, no la enchufes: pedí una con la polaridad correcta. ¿No pasa nada, o algo se calienta? Apagalo, desenchufala y revisá otra vez la polaridad.

## 4. Metelo en el cuerpo

*5 minutos*

<img src="../steps/amoled_body.png" width="720" alt="Metelo en el cuerpo">

Apoyá la mitad de adelante boca abajo sobre algo blando y trabajá desde atrás.

1. Apoyá la placa en el hueco redondo, con la pantalla primero y el puerto USB-C hacia la ranura de abajo.
2. Miralo de frente: la imagen tiene que quedar centrada en la ventana.

> [!TIP]
> Cortá un pedazo de cinta de espuma del tamaño de la batería y pegala del lado que va a mirar a la placa. Está para que nada filoso se le clave. Este cuerpo no tiene postes atrás de la pantalla, así que tocalo con suavidad.

## 5. Cerrá la estrella

*5 minutos*

<img src="../steps/amoled_close.png" width="720" alt="Cerrá la estrella">

La tapa tiene un bordecito fino que encaja dentro del frente. Tiene que cerrar con dos dedos. Si hay que forzarla, algo está molestando.

1. Apoyá la batería sobre la placa, con la espuma hacia abajo, cerrá la tapa y fijate que no quede ningún cable apretado.
2. Poné los cuatro tornillos M2 × 8 con suavidad, y que no sean más largos. Hacen su propia rosca: frená apenas los sientas firmes.

> [!TIP]
> ¿Le falta un milímetro o dos para cerrar? Nunca lo cierres a la fuerza. Las placas y baterías varían: medí lo que va adentro, poné esa profundidad en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell) y volvé a imprimir las dos mitades.

## 6. Saludalo

*el resto de su vida*

<img src="../steps/amoled_meet.png" width="720" alt="Saludalo">

Colgalo de la mochila y sacalo a pasear. Estos son los últimos retoques.

1. Instalá [la app](https://stargotchi-six.vercel.app/#/app) en el teléfono y vinculalo: batería, humor y pasos, y una cara nueva cuando quieras, sin cable.
2. ¿Está cabeza abajo? Escribí `set rotate 2` en [la consola](https://stargotchi-six.vercel.app/#/install/console). Esta pantalla solo gira media vuelta, así que el puerto va arriba o abajo.
3. Sacale una foto y [mostráselo a todo el mundo](https://github.com/tobiager/stargotchi/discussions).

> [!WARNING]
> Cargalo siempre donde lo veas: a la sombra y sobre algo que no se queme, nunca en la mochila, tapado, en la cama ni de noche, y solo entre 5 y 25 °C: la batería se entibia mientras se llena y nada en él corta la carga si se calienta de más. No lo dejes en un auto al sol, y una batería vieja va a un punto de reciclaje, nunca a la basura. Colgalo de una mochila, no junto con llaves: una podría entrar por la ranura del USB. No es un juguete para chicos chiquitos.

> [!TIP]
> ¿Querés más? El sensor de movimiento, el ronroneo y el frío están en [el último paso](https://stargotchi-six.vercel.app/#/build/extras).

## 7. Pasalo a metal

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

## 8. Dale más sentidos

*opcional: media hora con un soldador*

Lo único que lleva soldadura. Al arrancar busca todos los sensores, así que no hay nada que configurar: ponelo, prendelo y apretá **Revisar las piezas** en [la página de instalación](https://stargotchi-six.vercel.app/#/install). En el cuerpo cerrado solo hay lugar para **una plaquita chica, de hasta 13 × 10 × 3 mm**, en la punta de arriba. Las más grandes andan con él abierto, sobre la mesa.

> [!WARNING]
> Desenchufá la batería y el USB antes de soldar. Siempre. Ninguna plaquita, soldadura pelada ni punta de cable va entre la batería y las placas: una punta ahí puede pincharla.

### Un ronroneo

| Placa del motor | Conector de 8 pines |
|---|---|
| VCC | 3 · 3V3 |
| GND | 2 · GND |
| IN | 6 · GPIO17 |

1. Conseguí una **placa** con motor de vibración de tres pines, de unos USD 2. La placa trae el transistor que el motor necesita: nunca conectes un motor pelado a un pin.
2. Conectala como en el dibujo. La común, de unos 20 × 15 × 5 mm, todavía no entra en el cuerpo cerrado: sentilo ronronear sobre la mesa, y nunca la metas a la fuerza al lado de la batería.

### Sentir el frío

| DS18B20 | Conector de 8 pines |
|---|---|
| VDD | 3 · 3V3 |
| GND | 2 · GND |
| DQ | 7 · GPIO18 |

4,7 kΩ entre DQ y 3V3.

1. Conseguí un **DS18B20**, de unos USD 2, y una resistencia de 4,7 kΩ.
2. Envolvé en cinta Kapton todo menos el sensor y pegalo en la punta de arriba, lejos de la batería, que es tibia.
3. Compará con un termómetro de verdad y corregí la diferencia con `set tempoffset -3`.

Sigue: [la consola y los ajustes](install.md#la-consola) · [cambiarle lo que quieras](change.md)
