// A film for a step, when there is one. The manual shows it above the drawing, and nothing changes for the steps without one.
//   "camera/print": { src: "videos/print.mp4" }     a file of ours, next to this page (its poster: videos/print.webp)
//   "amoled/wake":  { youtube: "VIDEO_ID" }         or one on YouTube, loaded only when somebody presses play
// "any/metal" is for the steps both stars share.
export const VIDEOS = {
  "camera/print": { src: "videos/camera-print.mp4?761ff1e8", seconds: 13.8, cues: [
    [0, 0, "Print the ring first. It takes minutes, and the screen has to drop in by itself.", "Imprimí primero el anillo. Tarda minutos, y la pantalla tiene que entrar sola."],
    [4.6, 1, "Too tight, or loose? Change the size on the website and print another.", "¿Entra justa o baila? Cambiá la medida en la web e imprimí otro."],
    [8.2, 2, "Then the front and the back, just as they come. No supports.", "Después el frente y la tapa, así como vienen. Sin soportes."],
  ] },
  "camera/eye": { src: "videos/camera-eye.mp4?9639b8ef", seconds: 14.2, cues: [
    [0, 0, "Lift the black latch with a fingernail.", "Levantá la trabita negra con la uña."],
    [2.8, 1, "Pull the short camera out. Remember which side its contacts faced.", "Sacá la cámara corta. Acordate para qué lado miraban los contactos."],
    [5.8, 2, "Slide the long one in, contacts on the same side, and close the latch.", "Meté la larga, con los contactos para el mismo lado, y cerrá la trabita."],
    [10.2, 3, "Clip the flat antenna on: one side first, then press until it clicks.", "Enganchá la antenita: primero un lado, después apretá hasta el clic."],
  ] },
  "camera/brain": { src: "videos/camera-brain.mp4?d444a33a", seconds: 10.8, cues: [
    [0, 0, "Turn the board: the USB-C port looks outwards.", "Girá la placa: el puerto USB-C mira hacia afuera."],
    [3.8, 1, "Line up every pin with its hole, and press evenly.", "Cada patita frente a su agujero, y apretá parejo."],
    [7.4, 2, "Set the tiny switch marked KE to ON.", "Poné la llavecita marcada KE en ON."],
  ] },
  "camera/wake": { src: "videos/camera-wake.mp4?6ed271bd", seconds: 12.6, cues: [
    [0, 0, "Turn the screen's switch on, and plug him into a computer.", "Prendé el interruptor de la pantalla y conectalo a una computadora."],
    [3.4, 1, "On the website, press Install. It takes a couple of minutes.", "En la web, apretá Instalar. Tarda un par de minutos."],
    [7.6, 2, "He opens his eyes. Check that every part answers.", "Abre los ojos. Revisá que contesten todas las piezas."],
  ] },
  "camera/heart": { src: "videos/camera-heart.mp4?728d8091", seconds: 13.2, cues: [
    [0, 0, "First, the multimeter. Red has to go to plus.", "Primero, el multímetro. El rojo tiene que ir al más."],
    [5, 1, "With the switch off, plug the battery in.", "Con el interruptor apagado, enchufá la batería."],
    [8.8, 2, "Switch on, and take the USB cable out. He should stay awake.", "Prendé y sacá el cable USB. Tiene que seguir despierto."],
  ] },
  "camera/body": { src: "videos/camera-body.mp4?8771d285", seconds: 12, cues: [
    [0, 0, "Front half face down. The camera goes into the top point, with a dot of hot glue behind.", "La mitad de adelante, boca abajo. La cámara va en la punta de arriba, con un puntito de pegamento atrás."],
    [4.4, 1, "Drop the screen in, with the USB-C port towards the gap.", "Apoyá la pantalla, con el puerto USB-C hacia la ranura."],
    [8.2, 2, "Fold the spare cable without a crease. The antenna lies flat, away from the battery.", "Doblá el cable que sobra sin marcarlo. La antena va plana, lejos de la batería."],
  ] },
  "camera/close": { src: "videos/camera-close.mp4?952a02b7", seconds: 12.2, cues: [
    [0, 0, "Leave the switch on: you won't reach it later.", "Dejá el interruptor prendido: después no lo alcanzás."],
    [2.8, 1, "Foam, battery and back. Check that no cable is pinched.", "Espuma, batería y tapa. Fijate que no quede ningún cable apretado."],
    [7.4, 2, "Four screws, gently. Stop as soon as they feel firm.", "Cuatro tornillos, con suavidad. Frená apenas los sientas firmes."],
  ] },
  "camera/meet": { src: "videos/camera-meet.mp4?2e3c75dd", seconds: 14.6, cues: [
    [0, 0, "Install the app and touch his face. Type the six numbers he shows you.", "Instalá la app y tocale la cara. Escribí los seis números que te muestra."],
    [6.4, 1, "Looking sideways? Turn the picture from the console.", "¿Mira de costado? Girá la imagen desde la consola."],
    [10, 2, "Hang him from your bag, and show him to everybody.", "Colgalo de la mochila y mostráselo a todo el mundo."],
  ] },
  "amoled/print": { src: "videos/amoled-print.mp4?f487096c", seconds: 13.8, cues: [
    [0, 0, "Print the ring first. It takes minutes, and the screen has to drop in by itself.", "Imprimí primero el anillo. Tarda minutos, y la pantalla tiene que entrar sola."],
    [4.6, 1, "Too tight, or loose? Change the size on the website and print another.", "¿Entra justa o baila? Cambiá la medida en la web e imprimí otro."],
    [8.2, 2, "Then the front and the back, just as they come. No supports.", "Después el frente y la tapa, así como vienen. Sin soportes."],
  ] },
  "amoled/wake": { src: "videos/amoled-wake.mp4?3118b5b9", seconds: 12.6, cues: [
    [0, 0, "Plug the board into a computer.", "Conectá la placa a una computadora."],
    [3.4, 1, "On the website, choose AMOLED and press Install.", "En la web, elegí AMOLED y apretá Instalar."],
    [7.6, 2, "He opens his eyes. Check that every part answers.", "Abre los ojos. Revisá que contesten todas las piezas."],
  ] },
  "amoled/heart": { src: "videos/amoled-heart.mp4?24838def", seconds: 14, cues: [
    [0, 0, "First, the multimeter. Red has to go to plus.", "Primero, el multímetro. El rojo tiene que ir al más."],
    [5, 1, "With the USB cable out, plug the battery in.", "Con el USB desconectado, enchufá la batería."],
    [8.8, 2, "Press the button on the edge. Leave a finger on his face: the colour is what he has left.", "Apretá el botón del borde. Dejale el dedo en la cara: el color es lo que le queda."],
  ] },
  "amoled/body": { src: "videos/amoled-body.mp4?f5fbb0a9", seconds: 7.6, cues: [
    [0, 0, "Drop the board in, screen first, with the USB-C port towards the gap.", "Apoyá la placa, con la pantalla primero y el puerto USB-C hacia la ranura."],
    [4, 1, "Look at him from the front: the picture sits in the middle of the window.", "Miralo de frente: la imagen queda centrada en la ventana."],
  ] },
  "amoled/close": { src: "videos/amoled-close.mp4?a3c992bd", seconds: 9.4, cues: [
    [0, 0, "Foam, battery and back. Check that no cable is pinched.", "Espuma, batería y tapa. Fijate que no quede ningún cable apretado."],
    [4.6, 1, "Four screws, gently. Stop as soon as they feel firm.", "Cuatro tornillos, con suavidad. Frená apenas los sientas firmes."],
  ] },
  "amoled/meet": { src: "videos/amoled-meet.mp4?82f8b154", seconds: 14.6, cues: [
    [0, 0, "Install the app and touch his face. Type the six numbers he shows you.", "Instalá la app y tocale la cara. Escribí los seis números que te muestra."],
    [6.4, 1, "Upside down? Turn the picture from the console.", "¿Está cabeza abajo? Girá la imagen desde la consola."],
    [10, 2, "Hang him from your bag, and show him to everybody.", "Colgalo de la mochila y mostráselo a todo el mundo."],
  ] },
};
export const videoFor = (version, step) => VIDEOS[`${version}/${step}`] || VIDEOS[`any/${step}`];
