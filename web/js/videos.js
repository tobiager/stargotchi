// A film for a step, when there is one. The manual shows it above the drawing, and nothing changes for the steps without one.
//   "camera/print": { src: "videos/print.mp4" }     a file of ours, next to this page (its poster: videos/print.webp)
//   "amoled/wake":  { youtube: "VIDEO_ID" }         or one on YouTube, loaded only when somebody presses play
// "any/metal" is for the steps both stars share.
export const VIDEOS = {
  "camera/print": { src: "videos/camera-print.mp4?a401cd4e", seconds: 13.8, cues: [
    [0, 0, "Print the ring first. It takes minutes, and the screen has to drop in by itself.", "Imprimí primero el anillo. Tarda minutos, y la pantalla tiene que entrar sola."],
    [4.6, 1, "Too tight, or loose? Change the size on the website and print another.", "¿Entra justa o baila? Cambiá la medida en la web e imprimí otro."],
    [8.2, 2, "Then the front and the back, just as they come. No supports.", "Después el frente y la tapa, así como vienen. Sin soportes."],
  ] },
  "camera/eye": { src: "videos/camera-eye.mp4?24073019", seconds: 17.6, cues: [
    [0, 0, "Press the camera board onto the brain, until it clicks.", "Apretá la placa de la cámara sobre el cerebro, hasta el clic."],
    [3.4, 1, "Lift the black latch with a fingernail.", "Levantá la trabita negra con la uña."],
    [6.2, 2, "Pull the short camera out. Remember which side its contacts faced.", "Sacá la cámara corta. Acordate para qué lado miraban los contactos."],
    [9.2, 3, "Slide the long one in, contacts on the same side, and close the latch.", "Meté la larga, con los contactos para el mismo lado, y cerrá la trabita."],
    [13.6, 4, "Clip the flat antenna on: one side first, then press until it clicks.", "Enganchá la antenita: primero un lado, después apretá hasta el clic."],
  ] },
  "camera/brain": { src: "videos/camera-brain.mp4?2dc67d05", seconds: 10.8, cues: [
    [0, 0, "Turn the board: the USB-C port looks outwards.", "Girá la placa: el puerto USB-C mira hacia afuera."],
    [3.8, 1, "Line up every pin with its hole, and press evenly.", "Cada patita frente a su agujero, y apretá parejo."],
    [7.4, 2, "Set the tiny switch marked KE to ON.", "Poné la llavecita marcada KE en ON."],
  ] },
  "camera/wake": { src: "videos/camera-wake.mp4?a0a13d7d", seconds: 17.6, cues: [
    [0, 0, "Turn the screen's switch on, and plug him into a computer.", "Prendé el interruptor de la pantalla y conectalo a una computadora."],
    [3.4, 1, "On the website, press Install. It takes a couple of minutes.", "En la web, apretá Instalar. Tarda un par de minutos."],
    [7.6, 2, "He opens his eyes. Check that every part answers.", "Abre los ojos. Revisá que contesten todas las piezas."],
    [12.6, 3, "Unplug the cable, switch off, and lift the brain straight off.", "Desenchufá el cable, apagalo y sacá el cerebro derecho hacia arriba."],
  ] },
  "camera/lens": { src: "videos/camera-lens.mp4?8ea62953", seconds: 9.4, cues: [
    [0, 0, "Lay the front half face down, on something soft.", "Apoyá la mitad de adelante boca abajo, sobre algo blando."],
    [2.6, 1, "The camera goes into the top point, lens first.", "La cámara va en la punta de arriba, con el lente primero."],
    [6, 2, "A dot of hot glue behind it. Then put the gun away.", "Un puntito de pegamento caliente atrás. Después guardá la pistola."],
  ] },
  "camera/heart": { src: "videos/camera-heart.mp4?4e4e5c54", seconds: 21.2, cues: [
    [0, 0, "First, the multimeter. Red has to go to plus.", "Primero, el multímetro. El rojo tiene que ir al más."],
    [5, 1, "Switch off. The plug goes in from the middle, and its wires lie flat towards the top.", "Apagado. La ficha entra desde el centro, y los cables quedan planos hacia arriba."],
    [9.6, 1, "A strip of insulating tape over the plug and its contacts.", "Una tirita de cinta aislante sobre la ficha y sus contactos."],
    [12.6, 2, "The brain again, over the wires. None of them under a pin.", "Otra vez el cerebro, sobre los cables. Que ninguno quede bajo una patita."],
    [16.6, 3, "Switch on: he wakes up without the cable. Switch off again.", "Prendelo: se despierta sin el cable. Volvé a apagarlo."],
  ] },
  "camera/body": { src: "videos/camera-body.mp4?20a0701d", seconds: 18.6, cues: [
    [0, 0, "Drop the screen in, with the USB-C port towards the slot.", "Apoyá la pantalla, con el puerto USB-C hacia la ranura."],
    [4, 1, "The antenna sticks flat to the wall, away from the battery.", "La antena va pegada a la pared, plana, lejos de la batería."],
    [7.6, 2, "Now the back. A dot of foam on the tip of each post.", "Ahora la tapa. Un punto de espuma en la punta de cada poste."],
    [11.6, 3, "The battery lies between the ribs, its wires towards the top point.", "La batería va entre las costillas, con los cables hacia la punta de arriba."],
    [15.4, 4, "And the foam on top, so that no pin presses into it.", "Y la espuma arriba, para que ninguna patita se le clave."],
  ] },
  "camera/close": { src: "videos/camera-close.mp4?b2f38b80", seconds: 12.4, cues: [
    [0, 0, "Leave the switch on: you won't reach it later.", "Dejá el interruptor prendido: después no lo alcanzás."],
    [3.4, 1, "Close the back. Check that no cable is pinched or under a post.", "Cerrá la tapa. Fijate que no quede ningún cable apretado ni bajo un poste."],
    [7.6, 2, "Four screws, gently. Stop as soon as they feel firm.", "Cuatro tornillos, con suavidad. Frená apenas los sientas firmes."],
  ] },
  "camera/meet": { src: "videos/camera-meet.mp4?5973e061", seconds: 14.6, cues: [
    [0, 0, "Install the app and touch his face. Type the six numbers he shows you.", "Instalá la app y tocale la cara. Escribí los seis números que te muestra."],
    [6.4, 1, "Looking sideways? Turn the picture from the console.", "¿Mira de costado? Girá la imagen desde la consola."],
    [10, 2, "Hang him from your bag, and show him to everybody.", "Colgalo de la mochila y mostráselo a todo el mundo."],
  ] },
  "amoled/print": { src: "videos/amoled-print.mp4?8a26c9c9", seconds: 13.8, cues: [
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
  "amoled/body": { src: "videos/amoled-body.mp4?7625d469", seconds: 7.6, cues: [
    [0, 0, "Drop the board in, screen first, with the USB-C port towards the gap.", "Apoyá la placa, con la pantalla primero y el puerto USB-C hacia la ranura."],
    [4, 1, "Look at him from the front: the picture sits in the middle of the window.", "Miralo de frente: la imagen queda centrada en la ventana."],
  ] },
  "amoled/close": { src: "videos/amoled-close.mp4?f0ee0c39", seconds: 9.4, cues: [
    [0, 0, "The battery, foam side down, and the back. Check that no cable is pinched.", "La batería, con la espuma hacia abajo, y la tapa. Fijate que no quede ningún cable apretado."],
    [4.6, 1, "Four screws, gently. Stop as soon as they feel firm.", "Cuatro tornillos, con suavidad. Frená apenas los sientas firmes."],
  ] },
  "amoled/meet": { src: "videos/amoled-meet.mp4?2f12afda", seconds: 14.6, cues: [
    [0, 0, "Install the app and touch his face. Type the six numbers he shows you.", "Instalá la app y tocale la cara. Escribí los seis números que te muestra."],
    [6.4, 1, "Upside down? Turn the picture from the console.", "¿Está cabeza abajo? Girá la imagen desde la consola."],
    [10, 2, "Hang him from your bag, and show him to everybody.", "Colgalo de la mochila y mostráselo a todo el mundo."],
  ] },
};
export const videoFor = (version, step) => VIDEOS[`${version}/${step}`] || VIDEOS[`any/${step}`];
