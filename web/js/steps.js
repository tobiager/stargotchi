// The manual, one page per step. docs/ is written from this same file (tools/make_docs.mjs).
//   scene: how the 3D drawing moves. show: which pieces. from: where the moving ones start, in mm.
//          hot: pieces painted yellow. turn: angle. box: width, height and centre of what must fit.
import { t } from "./lang.js";

const HALF = Math.PI;
export const STEPS = () => [
  {
    id: "buy", title: t("Buy the parts", "Comprá las piezas"), time: t("10 minutes, then wait for the post", "10 minutos, y a esperar el correo"), list: true,
    lead: t("Five things. The prices are in US dollars, without shipping, and checked on 25 December 2026. Tick what you already have.", "Cinco cosas. Los precios están en dólares, sin envío, revisados el 25 de diciembre de 2026. Marcá lo que ya tengas."),
    tools: t("You will also need a small Phillips screwdriver, a USB-C cable that carries data, a bit of foam tape and, to check the battery, a multimeter.", "También vas a necesitar un destornillador Phillips chico, un cable USB-C que transmita datos, un poco de cinta de espuma y, para revisar la batería, un multímetro."),
  },
  {
    id: "print", title: t("Print the body", "Imprimí el cuerpo"), time: t("an evening of printing", "una noche de impresión"),
    lead: t("Three files. Start with the ring: it takes minutes and tells you whether the screen fits before you spend an evening on the rest. These are the star; for a cat, a ghost or one you draw, get all three on <a href='#/shell'>the body page</a>.", "Tres archivos. Empezá por el anillo: tarda minutos y te dice si la pantalla entra antes de gastar una noche en el resto. Estos son los de la estrella; para un gato, un fantasma o uno que dibujes, bajá los tres en <a href='#/shell'>la página de la carcasa</a>."),
    scene: { print: true, turn: [-0.95, 0, 0.5], box: [186, 122, 0, 2] },
    files: true,
    does: [
      t("Print <b>the ring</b>. The screen has to drop in without force and without rattling.", "Imprimí <b>el anillo</b>. La pantalla tiene que entrar sin forzar y sin bailar."),
      t("Too tight or too loose? Change the screen size on <a href='#/shell'>the body page</a> and download it again.", "¿Muy justo o muy flojo? Cambiá la medida de la pantalla en <a href='#/shell'>la página de la carcasa</a> y bajalo de nuevo."),
      t("Print <b>the front</b> and <b>the back</b> the way they come: the front stands on its open side, the back lies flat. PLA or PETG, 3 walls, 15% infill, no supports. Use 0.12 mm layers for the front, because all of it shows, and 0.2 for the back.", "Imprimí <b>el frente</b> y <b>la tapa</b> como vienen: el frente apoyado sobre su lado abierto, la tapa acostada. PLA o PETG, 3 paredes, 15% de relleno, sin soportes. Capas de 0,12 mm para el frente, que es lo que se ve, y de 0,2 para la tapa."),
    ],
    tip: t("Going for chrome? <a href='#/build/metal'>Paint both halves now</a>, before anything goes inside. For a see-through one use clear PETG, dry it first and print slowly and hot: it comes out frosted, not like glass.", "¿Lo querés cromado? <a href='#/build/metal'>Pintá las dos mitades ahora</a>, antes de meterle nada. Si lo querés transparente, usá PETG cristal, secalo antes e imprimí lento y caliente: sale esmerilado, no como vidrio."),
    link: [t("Bambu Lab's settings for clear PETG", "Los ajustes de Bambu Lab para PETG cristal (en inglés)"), "https://wiki.bambulab.com/en/knowledge-sharing/transparent-petg"],
  },
  {
    id: "eye", title: t("Fit the eye and the antenna", "Ponele el ojo y la antena"), time: t("5 minutes", "5 minutos"),
    lead: t("The camera that comes with the board has a very short cable. Swap it for the one with the 75 mm cable, so it reaches the top of the star.", "La cámara que trae la placa tiene un cable muy cortito. Cambiala por la del cable de 75 mm, así llega a la punta de arriba."),
    scene: { show: ["sense", "brain", "camera", "ribbon"], from: { camera: [0, 17, -3], ribbon: [0, 17, -3] }, hot: ["camera", "ribbon"], turn: [0.5, HALF - 0.5, 0], box: [84, 76, 0, 15] },
    does: [
      t("Lift the thin black latch of the connector with a fingernail. It tilts up, it doesn't come off.", "Levantá con la uña la trabita negra del conector. Se inclina, no se saca."),
      t("Pull the short cable out. Look at which side its metal contacts were facing.", "Sacá el cable corto. Fijate para qué lado miraban los contactos metálicos."),
      t("Slide the long cable in, straight and all the way, <b>with its contacts facing the same side</b>. Close the latch.", "Meté el cable largo, derecho y hasta el fondo, <b>con los contactos para el mismo lado</b>. Cerrá la trabita."),
      t("Clip on the little flat <b>antenna</b> that came in the board's bag. Rest one side of its round plug on the socket marked for it, then press the other side down until it clicks. Without it he can hardly hear other pets.", "Enganchá la <b>antenita</b> plana que vino en la bolsa de la placa. Apoyá un lado de su ficha redonda en el conector que le toca y apretá el otro hasta que haga clic. Sin ella casi no escucha a otras mascotas."),
    ],
    care: t("If the contacts of the new cable are on the other side, don't connect it: it can damage the board. Ask the shop for the right one.", "Si el cable nuevo trae los contactos del otro lado, no lo conectes: puede dañar la placa. Pedile el correcto a la tienda."),
    link: [t("Watch someone fit the same kind of cable (1 min video)", "Mirá cómo se coloca un cable igual (video corto, en inglés)"), "https://www.youtube.com/watch?v=aYP1Oo1V4EY"],
  },
  {
    id: "brain", title: t("Click the brain onto the face", "Enchufá el cerebro en la cara"), time: t("2 minutes", "2 minutos"),
    lead: t("The board plugs into the two rows of holes on the back of the round screen. It only works one way round.", "La placa entra en las dos hileras de agujeros de atrás de la pantalla. Va en una sola posición."),
    scene: { show: ["screen", "brain", "sense", "camera", "ribbon"], from: { brain: [0, 0, -24], sense: [0, 0, -24], camera: [0, 0, -24], ribbon: [0, 0, -24] }, hot: ["brain", "sense"], turn: [0.42, HALF - 0.62, 0], box: [76, 68, -2, 7] },
    does: [
      t("Turn the board so that its <b>USB-C port looks outwards</b>, towards the edge of the disc.", "Girá la placa para que el <b>puerto USB-C mire hacia afuera</b>, hacia el borde del disco."),
      t("Check that every pin has its hole in front of it, then press evenly until it sits flat.", "Fijate que cada patita tenga su agujero enfrente y apretá parejo hasta que asiente."),
      t("Find the tiny switch marked <b>KE</b> next to the pins and set it to <b>ON</b>. It lets him dim the screen and read the battery.", "Buscá la llavecita marcada <b>KE</b>, al lado de los pines, y ponela en <b>ON</b>. Sirve para bajar el brillo y leer la batería."),
    ],
    care: t("Look twice before pressing. Seeed says the screen survives being plugged in backwards, but not for long.", "Mirá dos veces antes de apretar. Seeed dice que la pantalla aguanta estar enchufada al revés, pero no por mucho tiempo."),
    link: [t("Seeed's page about the screen", "La página de Seeed sobre la pantalla (en inglés)"), "https://wiki.seeedstudio.com/get_start_round_display/"],
  },
  {
    id: "wake", title: t("Wake him up", "Despertalo"), time: t("5 minutes", "5 minutos"),
    lead: t("Before closing anything, make sure he is alive. This is the good part.", "Antes de cerrar nada, asegurate de que esté vivo. Esta es la parte linda."),
    scene: { show: ["screen", "brain", "sense", "camera", "ribbon", "cable"], from: { cable: [0, -26, 0] }, hot: ["cable"], turn: [0.16, -0.5, 0], box: [92, 92, 0, -8], eyes: true },
    does: [
      t("Turn the screen's power switch on and plug him into a computer with the USB-C cable.", "Prendé el interruptor de la pantalla y conectalo a una computadora con el cable USB-C."),
      t("Open <a href='#/install'>the install page</a> in Chrome or Edge and press the button. It takes a couple of minutes.", "Abrí <a href='#/install'>la página de instalación</a> en Chrome o Edge y apretá el botón. Tarda un par de minutos."),
      t("He opens his eyes with a face of his own. Press <b>Check the parts</b> on the same page: it tells you whether the camera, the microphone and the touch screen answer.", "Abre los ojos con una cara propia. Apretá <b>Revisar las piezas</b> en esa misma página: te dice si contestan la cámara, el micrófono y la pantalla táctil."),
    ],
    tip: t("Nothing on the screen? Check the KE switch and press the board into its holes again.", "¿No aparece nada? Revisá la llavecita KE y volvé a apretar la placa en sus agujeros."),
  },
  {
    id: "heart", title: t("Give him a heart", "Ponele el corazón"), time: t("10 minutes", "10 minutos"),
    lead: t("The battery plugs into the small white socket on the back of the screen. This is the only step where hurrying can break something.", "La batería va en la fichita blanca de atrás de la pantalla. Es el único paso donde apurarse puede romper algo."),
    scene: { show: ["screen", "brain", "sense", "camera", "ribbon", "battery"], from: { battery: [0, -6, -30] }, hot: ["battery"], turn: [0.42, HALF - 0.66, 0], box: [98, 84, 0, 4] },
    does: [
      t("<b>Check the polarity with a multimeter.</b> Red must go to the side marked <b>+</b> on the board. Plugs that look the same are sold wired both ways.", "<b>Revisá la polaridad con un multímetro.</b> El rojo tiene que ir del lado marcado con <b>+</b> en la placa. Hay fichas iguales que vienen cableadas al revés."),
      t("With the power switch off, plug the battery in.", "Con el interruptor apagado, enchufá la batería."),
      t("Switch on and unplug the USB cable. He should stay awake.", "Prendé y desenchufá el USB. Tiene que seguir despierto."),
    ],
    care: t("A lithium battery is not a toy. Never pierce, crush or short it, and stop using it if it swells or gets hot. If red is on the wrong side, don't plug it in: ask the shop for one with the right polarity.", "Una batería de litio no es un juguete. No la pinches, aplastes ni pongas en corto, y dejá de usarla si se hincha o se calienta. Si el rojo quedó del lado equivocado, no la enchufes: pedí una con la polaridad correcta."),
  },
  {
    id: "body", title: t("Put him in his body", "Metelo en el cuerpo"), time: t("10 minutes", "10 minutos"),
    lead: t("Lay the front half face down on something soft and work from behind.", "Apoyá la mitad de adelante boca abajo sobre algo blando y trabajá desde atrás."),
    scene: { show: ["front", "screen", "brain", "sense", "camera", "ribbon"], from: { screen: [0, 0, -44], brain: [0, 0, -44], sense: [0, 0, -44], camera: [0, 0, -30], ribbon: [0, 0, -38] }, hot: ["screen", "camera"], turn: [0.5, HALF - 0.5, 0], box: [118, 104, 0, 4] },
    does: [
      t("Slide the camera into its cradle in the top point, lens first, until it looks out of its hole. A dot of hot glue behind it keeps it there.", "Meté la cámara en su cunita de la punta de arriba, con el lente primero, hasta que asome por el agujero. Un puntito de pegamento caliente la deja quieta."),
      t("Drop the screen into the round pocket, with the USB-C port towards the gap at the bottom.", "Apoyá la pantalla en el hueco redondo, con el puerto USB-C hacia la ranura de abajo."),
      t("Fold the spare camera cable gently, no sharp creases, and let the antenna lie flat against the plastic, away from the battery.", "Doblá con cuidado el cable que sobra de la cámara, sin marcar el pliegue, y dejá la antena plana contra el plástico, lejos de la batería."),
    ],
    tip: t("Put a piece of foam tape between the board and the battery, so nothing sharp can touch it.", "Poné un pedazo de cinta de espuma entre la placa y la batería, así nada filoso la toca."),
  },
  {
    id: "close", title: t("Close the star", "Cerrá la estrella"), time: t("5 minutes", "5 minutos"),
    lead: t("The back has a thin lip that finds its place inside the front. If you have to force it, something is in the way.", "La tapa tiene un bordecito fino que encaja dentro del frente. Si hay que forzarla, algo está molestando."),
    scene: { show: ["front", "screen", "brain", "sense", "camera", "ribbon", "battery", "back", "screws"], from: { back: [0, 0, -40], battery: [0, 0, -22], screws: [0, 0, -66] }, hot: ["back", "screws"], turn: [0.42, HALF - 0.7, 0], box: [138, 108, 0, 4] },
    does: [
      t("Turn the power switch on: once he is closed you can't reach it. He sleeps by himself to save battery.", "Dejá el interruptor prendido: una vez cerrado no lo alcanzás. Se duerme solo para cuidar la batería."),
      t("Rest the battery on the foam, close the back and check that no cable is pinched.", "Apoyá la batería sobre la espuma, cerrá la tapa y fijate que no quede ningún cable apretado."),
      t("Drive the four M2 × 8 screws in gently. They cut their own thread, so stop as soon as they feel firm.", "Poné los cuatro tornillos M2 × 8 con suavidad. Hacen su propia rosca: frená apenas los sientas firmes."),
    ],
    tip: t("It doesn't close by a millimetre or two? Boards and batteries vary. Measure what is inside, set that depth on <a href='#/shell'>the body page</a> and reprint only the back and front.", "¿Le falta un milímetro o dos para cerrar? Las placas y baterías varían. Medí lo que va adentro, poné esa profundidad en <a href='#/shell'>la página de la carcasa</a> y volvé a imprimir las dos mitades."),
  },
  {
    id: "meet", title: t("Say hello", "Saludalo"), time: t("the rest of his life", "el resto de su vida"),
    lead: t("Hang him from your bag and take him out. These are the finishing touches.", "Colgalo de la mochila y sacalo a pasear. Estos son los últimos retoques."),
    scene: { show: "all", from: { ring: [0, 26, 0] }, hot: ["ring"], turn: [0.1, -0.35, -0.04], box: [92, 104, 0, 8], eyes: true },
    does: [
      t("Give him a name and a face on <a href='#/studio'>the pet page</a>, and send them over the cable.", "Ponele nombre y cara en <a href='#/studio'>la página de tu mascota</a> y mandáselos por el cable."),
      t("Is he looking sideways? Type <code>set rotate 1</code> in <a href='#/install/console'>the console</a>. Or 2, or 3.", "¿Mira de costado? Escribí <code>set rotate 1</code> en <a href='#/install/console'>la consola</a>. O 2, o 3."),
      t("Take a photo and <a href='https://github.com/tobiager/stargotchi/discussions'>show him to everybody</a>.", "Sacale una foto y <a href='https://github.com/tobiager/stargotchi/discussions'>mostráselo a todo el mundo</a>."),
    ],
    tip: t("Want more? A motion sensor, a purr and a sense of cold are described in the extras.", "¿Querés más? El sensor de movimiento, el ronroneo y el frío están explicados en los extras."),
    extras: true,
  },
  {
    id: "metal", title: t("Turn him into metal", "Pasalo a metal"), time: t("optional: an afternoon and a day to dry, or a courier", "opcional: una tarde y un día de secado, o un correo"),
    lead: t("Two ways. Paint that looks like a mirror, on the body you printed. Or the same body in real steel or aluminium, made by a metal printing service.", "Dos caminos. Pintura que parece un espejo, sobre el cuerpo que imprimiste. O el mismo cuerpo en acero o aluminio de verdad, hecho por un servicio de impresión en metal."),
    parts: [
      { title: t("Chrome from a can", "Cromo en aerosol"), does: [
        t("<b>Sand</b> both halves: 220 grit until the layer lines disappear, then 400. Don't sand the edge where the halves meet, or they will stop fitting.", "<b>Lijá</b> las dos mitades: grano 220 hasta que desaparezcan las líneas de las capas, después 400. No lijes el borde donde se juntan, o dejan de encajar."),
        t("<b>Prime</b> with two or three thin coats of filler primer. Sand each one with 400, the last one with 800, wet. Any scratch you can feel now will show in the mirror.", "<b>Imprimación</b>: dos o tres manos finas de primer de relleno. Lijá cada una con 400 y la última con 800 al agua. Cada raya que sientas ahora se va a ver en el espejo."),
        t("<b>Gloss black</b>, two or three thin coats, and let it harden for a full day. It has to look like wet glass: chrome only copies what is underneath.", "<b>Negro brillante</b>, dos o tres manos finas, y un día entero para que endurezca. Tiene que parecer vidrio mojado: el cromo solo copia lo que tiene abajo."),
        t("<b>Chrome</b>, from 20 cm, in passes so light that the first one hardly shows. Stop as soon as it turns into a mirror. More paint makes it grey.", "<b>Cromo</b>, desde 20 cm, en pasadas tan livianas que la primera casi no se nota. Frená en cuanto se vuelva espejo. Con más pintura se pone gris."),
        t("Don't touch it for a day, and use gloves after that. Most clear coats dull chrome, so try yours on the test ring first.", "No lo toques por un día, y después usá guantes. La mayoría de los barnices apagan el cromo: probá el tuyo antes en el anillo."),
      ], care: t("Paint both halves empty, before the parts go in, with the window, the lens hole and the seam covered with tape. Spray outdoors, with a mask for organic vapours, far from any flame.", "Pintá las dos mitades vacías, antes de meter las piezas, con la ventana, el agujero del lente y la unión tapados con cinta. Pintá al aire libre, con máscara para vapores orgánicos y lejos de cualquier llama.") },
      { title: t("Real metal", "Metal de verdad"), does: [
        t("On <a href='#/shell'>the body page</a> choose <b>For real metal</b> and download the front and the back. That version is hollow, with a little more air around the parts, because metal comes back up to 0.3 mm off.", "En <a href='#/shell'>la página de la carcasa</a> elegí <b>Para metal de verdad</b> y bajá el frente y la tapa. Esa versión es hueca y tiene un poco más de aire alrededor de las piezas, porque el metal vuelve con hasta 0,3 mm de diferencia."),
        t("Upload both files to a service that prints metal by laser (SLM or DMLS). Ask for <b>aluminium AlSi10Mg</b> if you want him light, about 60 g, or <b>316L stainless steel</b> if you want the weight, about 170 g. Prices change a lot between services, so get two or three quotes.", "Subí los dos archivos a un servicio que imprima metal por láser (SLM o DMLS). Pedí <b>aluminio AlSi10Mg</b> si lo querés liviano, unos 60 g, o <b>acero inoxidable 316L</b> si querés que pese, unos 170 g. Los precios cambian mucho de un servicio a otro: pedí dos o tres presupuestos."),
        t("It arrives rough, like fine sandpaper. Ask for polishing, or do it yourself: 220, 400, 800 and 1500 grit, then metal polish.", "Llega áspero, como una lija fina. Pedilo pulido, o hacelo vos: grano 220, 400, 800 y 1500, y después pasta para metales."),
        t("Cut the thread of the four screw holes with an M2 tap and a drop of oil. Steel won't let the screw do it.", "Hacé la rosca de los cuatro agujeros con un macho M2 y una gota de aceite. En el acero, el tornillo solo no puede."),
        t("Cover the whole inside with polyimide (Kapton) tape and file down every sharp edge before the battery goes in.", "Forrá todo el interior con cinta de poliimida (Kapton) y limá cada borde filoso antes de poner la batería."),
      ], care: t("Bare metal touching the board or the battery is a short circuit, and with lithium that means fire. Tape first, always. Metal also muffles Bluetooth: stick the antenna right behind the glass and expect him to notice others only when they are very close. Nobody has built this version yet, so print it in plastic first and check that everything fits.", "Metal pelado tocando la placa o la batería es un cortocircuito, y con litio eso significa fuego. Primero la cinta, siempre. El metal también tapa el Bluetooth: pegá la antena justo detrás del vidrio y esperá que note a otros solo cuando estén muy cerca. Nadie armó todavía esta versión: imprimila antes en plástico y fijate que entre todo.") },
    ],
    links: [["Craftcloud", "https://craftcloud3d.com/en/lp/metal-3d-printing"], ["JLC3DP", "https://jlc3dp.com/capabilities/3d-printing-service/selective-laser-melting"], ["Sculpteo", "https://sculpteo.com/en/services/metal-3d-printing-service/"]],
  },
];
