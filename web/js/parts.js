// What to buy. Prices in US dollars without shipping, checked on 25 December 2026.
// "about" marks a usual price seen in several shops, not a quote.
export const PARTS = [
  { id: "brain", price: 20.99, url: "https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html",
    en: "XIAO ESP32S3 Sense, pre-soldered", es: "XIAO ESP32S3 Sense, pre-soldered (con patitas)",
    noteEn: "“Sense” is the one with camera and microphone. “Pre-soldered” has the pins on: without them you would have to solder 14.", noteEs: "“Sense” es la que trae cámara y micrófono. “Pre-soldered” ya tiene las patitas: sin eso habría que soldar 14." },
  { id: "screen", price: 18, url: "https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html",
    en: "Seeed Round Display for XIAO", es: "Seeed Round Display for XIAO",
    noteEn: "Screen, touch, battery charger and on/off switch behind one round glass, 43 mm across.", noteEs: "Pantalla, táctil, cargador de batería e interruptor atrás de un vidrio redondo de 43 mm." },
  { id: "camera", price: 6, about: true, search: "OV2640 24 pin 75mm ESP32",
    en: "OV2640 camera, 24 pins, 75 mm cable", es: "Cámara OV2640, 24 pines, cable de 75 mm",
    noteEn: "The camera that comes with the board is on a cable too short to reach the top of the star. An OV3660 with the same cable works too.", noteEs: "La cámara que trae la placa tiene un cable muy corto para llegar a la punta de arriba. También sirve una OV3660 con el mismo cable." },
  { id: "battery", price: 7, about: true, search: "LiPo 3.7V 500mAh 602535 JST 1.25",
    en: "LiPo battery 3.7 V, 500 mAh, JST 1.25 plug", es: "Batería LiPo 3,7 V, 500 mAh, ficha JST 1.25",
    noteEn: "With protection board, up to 35 × 25 × 6 mm. No smaller than 500 mAh, and rated to charge at 1C: the screen charges it at about 485 mA.", noteEs: "Con plaquita de protección, de hasta 35 × 25 × 6 mm. No menos de 500 mAh, y que admita carga a 1C: la pantalla la carga a unos 485 mA." },
  { id: "body", price: 2, about: true, inside: "#/shell",
    en: "The body, printed, and four M2 × 8 screws", es: "El cuerpo impreso y cuatro tornillos M2 × 8",
    noteEn: "41 cm³ of plastic, less with 15% infill. No printer? Send the files to a print shop or a makerspace.", noteEs: "41 cm³ de plástico, menos con 15% de relleno. ¿No tenés impresora? Mandá los archivos a una casa de impresión 3D." },
];
export const PARTS_AMOLED = [
  { id: "board", price: 31.99, url: "https://www.waveshare.com/esp32-s3-touch-amoled-1.75.htm",
    en: "Waveshare ESP32-S3-Touch-AMOLED-1.75, with case", es: "Waveshare ESP32-S3-Touch-AMOLED-1.75, con carcasa",
    noteEn: "SKU 31262, 51 mm across. The bare board (31261) is smaller: measure it and change the hole for the screen on the body page.", noteEs: "SKU 31262, de 51 mm. La placa pelada (31261) es más chica: medila y cambiá el hueco de la pantalla en la página de la carcasa." },
  { id: "battery2", price: 7, about: true, search: "LiPo 3.7V 500mAh 503040 MX1.25",
    en: "LiPo battery 3.7 V, 500 mAh, MX1.25 plug", es: "Batería LiPo 3,7 V, 500 mAh, ficha MX1.25",
    noteEn: "With protection board. Up to 6 × 30 × 40 mm.", noteEs: "Con plaquita de protección. Hasta 6 × 30 × 40 mm." },
  { ...PARTS.find((p) => p.id === "body"), id: "body2", noteEn: PARTS.find((p) => p.id === "body").noteEn.replace("41 cm³", "30 cm³"), noteEs: PARTS.find((p) => p.id === "body").noteEs.replace("41 cm³", "30 cm³") },
];
export const partsFor = (v) => (v === "amoled" ? PARTS_AMOLED : PARTS), extrasFor = (v) => EXTRAS.filter((e) => v !== "amoled" || (e.id !== "motion" && e.id !== "temp")).concat(v === "amoled" ? [{ id: "temp2", price: 2, about: true, solder: 4, en: "DS18B20 temperature sensor and a 4.7 kΩ resistor", es: "Sensor de temperatura DS18B20 y una resistencia de 4,7 kΩ", noteEn: "He shivers when it is cold.", noteEs: "Tirita cuando hace frío." }] : []);
export const EXTRAS = [
  { id: "motion", price: 4, about: true, solder: 4, en: "Motion sensor (QMI8658 or MPU6050 board)", es: "Sensor de movimiento (placa QMI8658 o MPU6050)", noteEn: "Tilting, counting steps, and feeling a shake even in the dark. Only one of up to 13 × 10 mm fits inside.", noteEs: "Inclinación, contar pasos y notar las sacudidas aunque esté oscuro. Adentro solo entra una de hasta 13 × 10 mm." },
  { id: "buzz", price: 2, about: true, solder: 3, en: "Vibration motor board", es: "Placa con motor de vibración", noteEn: "He purrs. With him open on the table: it doesn’t fit in the closed body yet.", noteEs: "Ronronea. Con él abierto sobre la mesa: todavía no entra en el cuerpo cerrado." },
  { id: "temp", price: 5, about: true, solder: 4, en: "SHT40 temperature sensor", es: "Sensor de temperatura SHT40", noteEn: "He shivers when it is cold.", noteEs: "Tirita cuando hace frío." },
  { id: "ring", price: 1, about: true, solder: 0, en: "Key ring or carabiner", es: "Llavero o mosquetón", noteEn: "A ring about 19 mm across with wire of up to 2 mm, or a carabiner up to 3.5 mm thick.", noteEs: "Un aro de unos 19 mm con alambre de hasta 2 mm, o un mosquetón de hasta 3,5 mm." },
];
export const price = (p) => (p.about ? "~" : "") + "$" + (Number.isInteger(p.price) ? p.price : p.price.toFixed(2));
export const total = (ids = [], v = "camera") => partsFor(v).concat(extrasFor(v).filter((e) => ids.includes(e.id))).reduce((a, p) => a + p.price, 0);
