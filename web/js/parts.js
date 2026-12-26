// What to buy. Prices in US dollars without shipping, checked on 25 December 2026.
// "about" marks a usual price seen in several shops, not a quote.
export const PARTS = [
  { id: "brain", price: 20.99, url: "https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html",
    en: "XIAO ESP32S3 Sense, pre-soldered", es: "XIAO ESP32S3 Sense, pre-soldered (con patitas)",
    noteEn: "“Sense” is the one with camera and microphone. “Pre-soldered” has the pins on: without them you would have to solder 14.", noteEs: "“Sense” es la que trae cámara y micrófono. “Pre-soldered” ya tiene las patitas: sin eso habría que soldar 14." },
  { id: "screen", price: 18, url: "https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html",
    en: "Seeed Round Display for XIAO", es: "Seeed Round Display for XIAO",
    noteEn: "Screen, touch, battery charger and on/off switch on one 39 mm disc.", noteEs: "Pantalla, táctil, cargador de batería e interruptor en un disco de 39 mm." },
  { id: "camera", price: 6, about: true, search: "OV2640 24 pin 75mm ESP32",
    en: "OV2640 camera, 24 pins, 75 mm cable", es: "Cámara OV2640, 24 pines, cable de 75 mm",
    noteEn: "The camera that comes with the board is on a cable too short to reach the top of the star. An OV3660 with the same cable works too.", noteEs: "La cámara que trae la placa tiene un cable muy corto para llegar a la punta de arriba. También sirve una OV3660 con el mismo cable." },
  { id: "battery", price: 7, about: true, search: "LiPo 3.7V 400mAh 502535 JST 1.25",
    en: "LiPo battery 3.7 V, 400 mAh, JST 1.25 plug", es: "Batería LiPo 3,7 V, 400 mAh, ficha JST 1.25",
    noteEn: "With protection board. Up to 35 × 25 × 6 mm.", noteEs: "Con plaquita de protección. Hasta 35 × 25 × 6 mm." },
  { id: "body", price: 2, about: true, inside: "#/shell",
    en: "The body, printed, and four M2 × 8 screws", es: "El cuerpo impreso y cuatro tornillos M2 × 8",
    noteEn: "27 cm³ of plastic, less with 15% infill. No printer? Send the files to a print shop or a makerspace.", noteEs: "27 cm³ de plástico, menos con 15% de relleno. ¿No tenés impresora? Mandá los archivos a una casa de impresión 3D." },
];
export const EXTRAS = [
  { id: "motion", price: 4, about: true, solder: 4, en: "Motion sensor (QMI8658 or MPU6050 board)", es: "Sensor de movimiento (placa QMI8658 o MPU6050)", noteEn: "Tilting, counting steps, and feeling a shake even in the dark.", noteEs: "Inclinación, contar pasos y notar las sacudidas aunque esté oscuro." },
  { id: "buzz", price: 2, about: true, solder: 3, en: "Vibration motor board", es: "Placa con motor de vibración", noteEn: "He purrs in your hand.", noteEs: "Ronronea en tu mano." },
  { id: "temp", price: 5, about: true, solder: 4, en: "SHT40 temperature sensor", es: "Sensor de temperatura SHT40", noteEn: "He shivers when it is cold.", noteEs: "Tirita cuando hace frío." },
  { id: "ring", price: 1, about: true, solder: 0, en: "Key ring or carabiner", es: "Llavero o mosquetón", noteEn: "Up to 3.5 mm thick.", noteEs: "De hasta 3,5 mm de grosor." },
];
export const price = (p) => (p.about ? "~" : "") + "$" + (Number.isInteger(p.price) ? p.price : p.price.toFixed(2));
export const total = (ids = []) => PARTS.concat(EXTRAS.filter((e) => ids.includes(e.id))).reduce((a, p) => a + p.price, 0);
