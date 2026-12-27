# Build him, step by step

This is the one with camera: he sees your face and your hands. [The simpler one, with an AMOLED screen, is here](amoled.md).

The same guide, with drawings that move and turn, is on the website: **[stargotchi-six.vercel.app/#/build](https://stargotchi-six.vercel.app/#/build)**

> **Nobody has built one yet.** The software compiles and the pieces fit on the computer. If you go first, print the ring before the rest and [tell us how it went](https://github.com/tobiager/stargotchi/discussions).

## Buy the parts

*10 minutes, then wait for the post*

Five things. The prices are in US dollars, without shipping, and checked on 25 December 2026. Tick what you already have.

| What | USD | Good to know |
|---|---|---|
| [XIAO ESP32S3 Sense, pre-soldered](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html) | $20.99 | “Sense” is the one with camera and microphone. “Pre-soldered” has the pins on: without them you would have to solder 14. |
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | $18 | Screen, touch, battery charger and on/off switch on one 39 mm disc. |
| OV2640 camera, 24 pins, 75 mm cable | ~$6 | The camera that comes with the board is on a cable too short to reach the top of the star. An OV3660 with the same cable works too. Search for `OV2640 24 pin 75mm ESP32`. |
| LiPo battery 3.7 V, 500 mAh, JST 1.25 plug | ~$7 | With protection board, up to 35 × 25 × 6 mm. No smaller than 500 mAh, and rated to charge at 1C: the screen charges it at about 485 mA. Search for `LiPo 3.7V 500mAh 602535 JST 1.25`. |
| The body, printed, and four M2 × 8 screws | ~$2 | 27 cm³ of plastic, less with 15% infill. No printer? Send the files to a print shop or a makerspace. |
| **Total** | **~$54** | without shipping or taxes |

Optional:

| What | USD | What for |
|---|---|---|
| Motion sensor (QMI8658 or MPU6050 board) | ~$4 | Tilting, counting steps, and feeling a shake even in the dark. Needs 4 solder joints. |
| Vibration motor board | ~$2 | He purrs in your hand. Needs 3 solder joints. |
| SHT40 temperature sensor | ~$5 | He shivers when it is cold. Needs 4 solder joints. |
| Key ring or carabiner | ~$1 | Up to 3.5 mm thick. |

You will also need a small Phillips screwdriver, a USB-C cable that carries data, a bit of foam tape and, to check the battery, a multimeter.

## 1. Print the body

*an evening of printing*

<img src="../steps/print.png" width="720" alt="Print the body">

Three files. Start with the ring: it takes minutes and tells you whether the screen fits before you spend an evening on the rest. These are the star; for a cat, a ghost or one you draw, get all three on [the body page](https://stargotchi-six.vercel.app/#/shell).

Files: [ring](../../hardware/stl/camera_fit.stl) · [front](../../hardware/stl/camera_front.stl) · [back](../../hardware/stl/camera_back.stl)

1. Print **the ring**. The screen has to drop in without force and without rattling.
2. Too tight or too loose? Change the screen size on [the body page](https://stargotchi-six.vercel.app/#/shell) and download it again.
3. Print **the front** and **the back** the way they come: the front stands on its open side, the back lies flat. PETG if you can, because the board gets warm and PLA softens sooner. 3 walls, 15% infill, no supports. Use 0.12 mm layers for the front, because all of it shows, and 0.2 for the back.

> [!TIP]
> Going for chrome? [Paint both halves now](https://stargotchi-six.vercel.app/#/build/metal), before anything goes inside. For a see-through one use clear PETG, dry it first and print slowly and hot: it comes out frosted, not like glass.

[Bambu Lab's settings for clear PETG](https://wiki.bambulab.com/en/knowledge-sharing/transparent-petg)

## 2. Fit the eye and the antenna

*5 minutes*

<img src="../steps/eye.png" width="720" alt="Fit the eye and the antenna">

The camera that comes with the board has a very short cable. Swap it for the one with the 75 mm cable, so it reaches the top of the star.

1. Lift the thin black latch of the connector with a fingernail. It tilts up, it doesn't come off.
2. Pull the short cable out. Look at which side its metal contacts were facing.
3. Slide the long cable in, straight and all the way, **with its contacts facing the same side**. Close the latch.
4. Clip on the little flat **antenna** that came in the board's bag. Rest one side of its round plug on the socket marked for it, then press the other side down until it clicks. Without it he can hardly hear other pets.

> [!WARNING]
> If the contacts of the new cable are on the other side, don't connect it: it can damage the board. Ask the shop for the right one.

[Watch someone fit the same kind of cable (1 min video)](https://www.youtube.com/watch?v=aYP1Oo1V4EY)

## 3. Click the brain onto the face

*2 minutes*

<img src="../steps/brain.png" width="720" alt="Click the brain onto the face">

The board plugs into the two rows of holes on the back of the round screen. It only works one way round.

1. Turn the board so that its **USB-C port looks outwards**, towards the edge of the disc.
2. Check that every pin has its hole in front of it, then press evenly until it sits flat.
3. Find the tiny switch marked **KE** next to the pins and set it to **ON**. It lets him dim the screen and read the battery.

> [!WARNING]
> Look twice before pressing. Seeed says the screen survives being plugged in backwards, but not for long.

[Seeed's page about the screen](https://wiki.seeedstudio.com/get_start_round_display/)

## 4. Wake him up

*5 minutes*

<img src="../steps/wake.png" width="720" alt="Wake him up">

Before closing anything, make sure he is alive. This is the good part.

1. Turn the screen's power switch on and plug him into a computer with the USB-C cable.
2. Open [the install page](https://stargotchi-six.vercel.app/#/install) in Chrome or Edge and press the button. It takes a couple of minutes.
3. He opens his eyes with a face of his own. Press **Check the parts** on the same page: it tells you whether the camera, the microphone and the touch screen answer.

> [!TIP]
> Nothing on the screen? Check the KE switch and press the board into its holes again.

## 5. Give him a heart

*10 minutes*

<img src="../steps/heart.png" width="720" alt="Give him a heart">

The battery plugs into the small white socket on the back of the screen. This is the only step where hurrying can break something.

1. **Check the polarity with a multimeter.** Red must go to the side marked **+** on the board. Plugs that look the same are sold wired both ways. No + there? With everything unplugged, the contact that beeps against the brain’s GND pin should be the negative one.
2. With the power switch off, plug the battery in.
3. Switch on and unplug the USB cable. He should stay awake. Then switch off and unplug the battery until he is in his body: hot glue comes first.

> [!WARNING]
> A lithium battery is not a toy. Never pierce, crush or short it, and stop using it if it swells or gets hot. If red is on the wrong side, don't plug it in: ask the shop for one with the right polarity.

## 6. Put him in his body

*10 minutes*

<img src="../steps/body.png" width="720" alt="Put him in his body">

Lay the front half face down on something soft and work from behind.

1. Slide the camera into its cradle in the top point, lens first, until it looks out of its hole. A dot of hot glue behind it keeps it there.
2. Drop the screen into the round pocket, with the USB-C port towards the gap at the bottom.
3. Fold the spare camera cable gently, no sharp creases, and let the antenna lie flat against the plastic, away from the battery.

> [!TIP]
> Put a piece of foam tape between the board and the battery, so nothing sharp can touch it.

## 7. Close the star

*5 minutes*

<img src="../steps/close.png" width="720" alt="Close the star">

The back has a thin lip that finds its place inside the front. If you have to force it, something is in the way.

1. Plug the battery in again, the same way round, and turn the power switch on: once he is closed you can't reach it. He sleeps by himself to save battery.
2. Rest the battery on the foam, close the back and check that no cable is pinched.
3. Drive the four M2 × 8 screws in gently. They cut their own thread, so stop as soon as they feel firm.

> [!TIP]
> It doesn't close by a millimetre or two? Boards and batteries vary. Measure what is inside, set that depth on [the body page](https://stargotchi-six.vercel.app/#/shell) and reprint only the back and front.

## 8. Say hello

*the rest of his life*

<img src="../steps/meet.png" width="720" alt="Say hello">

Hang him from your bag and take him out. These are the finishing touches.

1. Install [the app](https://stargotchi-six.vercel.app/#/app) on your phone and link him: battery, mood and steps, and a new face whenever you like, without a cable.
2. Is he looking sideways? Type `set rotate 1` in [the console](https://stargotchi-six.vercel.app/#/install/console). Or 2, or 3.
3. Take a photo and [show him to everybody](https://github.com/tobiager/stargotchi/discussions).

> [!WARNING]
> Charge him where you can see him, every time: in the shade, on something that doesn’t burn, never in a bag, in bed, overnight or on a day over 30 °C. Hang him from a bag, not together with keys: one could get in through the USB opening and reach the battery. He is not a toy for small children.

> [!TIP]
> Want more? A motion sensor, a purr and a sense of cold are [the last step](https://stargotchi-six.vercel.app/#/build/extras).

## 9. Turn him into metal

*optional: an afternoon and a day to dry, or a courier*

Two ways. Paint that looks like a mirror, on the body you printed. Or the same body in real steel or aluminium, made by a metal printing service.

### Chrome from a can

1. **Sand** both halves: 220 grit until the layer lines disappear, then 400. Don't sand the edge where the halves meet, or they will stop fitting.
2. **Prime** with two or three thin coats of filler primer. Sand each one with 400, the last one with 800, wet. Any scratch you can feel now will show in the mirror.
3. **Gloss black**, two or three thin coats, and let it harden for a full day. It has to look like wet glass: chrome only copies what is underneath.
4. **Chrome**, from 20 cm, in passes so light that the first one hardly shows. Stop as soon as it turns into a mirror. More paint makes it grey.
5. Don't touch it for a day, and use gloves after that. Most clear coats dull chrome, so try yours on the test ring first.

> [!WARNING]
> Paint both halves empty, before the parts go in, with the window, the lens hole and the seam covered with tape. Spray outdoors, with a mask for organic vapours, far from any flame.

### Real metal

1. On [the body page](https://stargotchi-six.vercel.app/#/shell) choose **For real metal** and download the front and the back. That version is hollow, with a little more air around the parts, because metal comes back up to 0.3 mm off.
2. Upload both files to a service that prints metal by laser (SLM or DMLS). Ask for **aluminium AlSi10Mg** if you want him light, about 60 g, or **316L stainless steel** if you want the weight, about 170 g. Prices change a lot between services, so get two or three quotes.
3. It arrives rough, like fine sandpaper. Ask for polishing, or do it yourself: 220, 400, 800 and 1500 grit, then metal polish.
4. Cut the thread of the four screw holes with an M2 tap and a drop of oil. Steel won't let the screw do it.
5. Cover the whole inside with polyimide (Kapton) tape and file down every sharp edge before the battery goes in.

> [!WARNING]
> Bare metal touching the board or the battery is a short circuit, and with lithium that means fire. Tape first, always. Metal also muffles Bluetooth: stick the antenna right behind the glass and expect him to notice others only when they are very close. Nobody has built this version yet, so print it in plastic first and check that everything fits.

Services that print metal, as examples: [Craftcloud](https://craftcloud3d.com/en/lp/metal-3d-printing), [JLC3DP](https://jlc3dp.com/capabilities/3d-printing-service/selective-laser-melting), [Sculpteo](https://sculpteo.com/en/services/metal-3d-printing-service/).

## 10. Give him more senses

*optional: half an hour with a soldering iron*

The only part with soldering. He looks for every sensor when he starts, so there is nothing to set up: fit it, switch him on and press **Check the parts** on [the install page](https://stargotchi-six.vercel.app/#/install).

> [!WARNING]
> Unplug the battery and the USB cable before you solder. Every time.

### Balance: tilting and counting steps

| MPU6050 / QMI8658 | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

1. Get a small **MPU6050** or **QMI8658** board, about $4.
2. Solder four thin wires to the top of the XIAO's pins, as in the drawing. The screen uses the same two data wires, and that's fine.
3. Tape it flat to the back, so it moves with him. If he looks the wrong way when you tilt him, type `set imurotate 1`. Or 2, or 3.

### A purr

| Motor board | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| IN | D2 |

1. Get a vibration motor **board** with three pins, about $2. The board has the transistor a motor needs: never wire a bare motor to a pin.
2. Wire it as in the drawing and stick it inside the back with foam tape.
3. That pin is also the display's memory card: leave the slot empty.

### Feeling the cold

| SHT40 | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

1. Get an **SHT40** board, about $5. It shares its data wires with the screen.
2. Put it by the three small holes in the side point, away from the battery, which is warm.
3. Compare with a real thermometer and fix the difference with `set tempoffset -3`.

Next: [the console and the settings](install.md#the-console) · [change anything](change.md)
