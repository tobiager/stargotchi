# Ayudalo a crecer

[English](CONTRIBUTING.md)

No hace falta saber electrónica ni programar. Elegí un tamaño:

| Tiempo | Qué | Dónde |
|---|---|---|
| **2 minutos** | Poner tu estrella en el muro | [La página de la familia](https://stargotchi-six.vercel.app/?lang=es#/people) te escribe el archivo |
| **5 minutos** | Corregir un error o una frase que se lee mal | El lápiz de cualquier archivo, acá en GitHub |
| **15 minutos** | Una paleta nueva para los ojos | [Una línea de una tabla](docs/es/change.md#una-mirada-una-paleta-o-un-accesorio-nuevo) |
| **Una hora** | Un cuerpo nuevo | [Una línea hecha con círculos y cajas](docs/es/change.md#el-cuerpo) |
| **Una noche** | Un gorro, un estampado, un efecto raro | [`core/src/render.cpp`](docs/es/change.md#una-mirada-una-paleta-o-un-accesorio-nuevo) |
| **Un fin de semana** | **Armar uno y contarnos** | [El manual](https://stargotchi-six.vercel.app/?lang=es#/build). Es lo más útil que se puede hacer hoy |

## Trabajos que esperan a alguien

- **El primero de verdad.** El programa compila y las piezas encajan en la computadora. Todavía nadie tuvo uno en la mano.
- **La primera impresión.** Aunque sea solo [el anillo](hardware/stl/camera_fit.stl), con tu impresora y tu material: ¿entró la pantalla?
- **Una voz.** La placa AMOLED trae amplificador y ficha para un parlante. Falta el código.
- **Más señas.** El modelo que lee las manos conoce nueve. Una que no conozca hay que entrenarla, con [ESP-DL](https://github.com/espressif/esp-dl).
- **Que crezca.** Un carácter que cambie según cómo lo tratás.
- **Otro idioma.** Los textos viven uno al lado del otro en `web/js`, como `t("English", "Español")`. Un tercero hay que pensarlo un poco: abrí un issue primero.
- **Otra placa.** Cualquier pantalla redonda GC9A01 o CO5300 está [cerca de andar](docs/es/change.md#otra-placa).
- **Una base de carga, una tapa solar, una correa.**

¿Querés uno? Abrí un issue y avisá, así no lo hacen dos personas a la vez.

## Para trabajar

La web no se compila:

```bash
git clone https://github.com/tobiager/stargotchi && cd stargotchi
npm start                    # http://localhost:8080
```

Antes de mandarlo, corré lo que corresponda a lo que tocaste. El robot corre todo igual.

| Tocaste | Corré |
|---|---|
| algo del sitio o de las guías | `python3 tools/check_site.py` |
| `core/` | `tools/test.sh`, después `tools/build_web.sh`, y subí `web/stargotchi.wasm` |
| `web/js/bodies.js` | `node tools/check_bodies.mjs` y `node tools/make_web_star.mjs` |
| `web/js/steps.js` o `parts.js` | `node tools/make_docs.mjs`, y si un paso ahora se hace distinto, su video: `python3 tools/film.py manual /tmp/films camera/heart` |
| `community/` | `node tools/make_site.mjs check` |
| `firmware/` | `firmware/build.sh camera` y `firmware/build.sh amoled` |

Los textos van en inglés y español, uno al lado del otro. Si hablás uno solo, escribí ese y avisá. Si adaptaste código de otra persona, sumá su aviso a [THIRD_PARTY.md](THIRD_PARTY.md).

Los pull requests chicos se aceptan más rápido que los grandes. [Cómo nos tratamos](CODE_OF_CONDUCT.md).
