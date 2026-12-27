# Problemas y soluciones

← [Todas las guías](README.md)

Empezá por `hw` en la [consola](install.md#la-consola), o por el botón *Revisar las piezas* de [la página de instalación](https://stargotchi-six.vercel.app/?lang=es#/install): dice qué piezas contestan.

| Qué pasa | Qué mirar |
|---|---|
| Pantalla negra, pero `status` contesta | Llavecita KE en ON, interruptor prendido, placa enchufada para el lado correcto y hasta el fondo |
| Pantalla negra y no contesta | Un cable que solo carga. Probá otro, y después conectalo manteniendo BOOT |
| Colores cambiados o en negativo | Elegiste mal la versión al instalar |
| Imagen de costado | `set rotate 1`, `2` o `3` |
| `camera not found` | El cable de la cámara: traba cerrada, contactos del lado correcto, bien adentro |
| Me ve mal | Luz en tu cara, entre medio metro y un metro. Busca una mano por vez, así que sostené la seña un segundo |
| Mira para otro lado | La cámara quedó al revés. Girala |
| `touch not found` | Empujá la placa hasta el fondo en la pantalla |
| `motion not found` | Es normal en la estrella con cámara sin el [extra](extras.md#movimiento). Igual nota las sacudidas por la cámara |
| Está siempre mareado | Con sensor de movimiento, `set shake 1.2`. Sin sensor, algo se mueve todo el tiempo frente a la cámara |
| La estrella no cierra | Las placas y las baterías varían. Medí lo que va adentro y poné esa profundidad en [la página de la carcasa](https://stargotchi-six.vercel.app/#/shell) |
| La pantalla baila o no entra | Cambiá el hueco de la pantalla en esa misma página, de a 0,2 mm, e imprimí solo el anillo hasta que ande |
| Nunca se duerme | Hay mucho ruido: `set loud 0.8` |
| Dos estrellas se ignoran | ¿Está enganchada la antenita en la placa? Después acercalas y revisá que las dos tengan `meet on`. Se saludan una vez cada diez minutos |
| `ERR that code has a typo in it` | Copialo de nuevo. |
| `battery unknown` | Llavecita KE en ON |
| La app no lo encuentra | Bluetooth prendido, Chrome o Edge, y `phone on` en la consola. En iPhone no se puede |
| La app pide los números de nuevo | Se olvida del teléfono más viejo cuando llega el quinto, y de todos después de `defaults` |
| Dice que está cargando y no | En la estrella con cámara es una deducción por el voltaje. Contanos qué dice `status` |
| No me mira mientras carga | Es a propósito: descansa la cámara para que la batería se caliente menos. Desenchufalo. Si se despertó casi sin batería también lo hace, un minuto, hasta estar seguro de que no hay cable |
| Se calienta | Algo de calor al cargar o con la cámara prendida es esperable. Si no podés dejar el dedo apoyado, desconectalo y buscá un corto |

¿Sigue sin andar? Abrí un issue con una foto y todo lo que muestran `status` y `hw`.
