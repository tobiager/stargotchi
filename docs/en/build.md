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
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | $18 | Screen, touch, battery charger and on/off switch behind one round glass, 43 mm across. |
| OV2640 camera, 24 pins, 75 mm cable | ~$6 | The camera that comes with the board is on a cable too short to reach the top of the star. An OV3660 with the same cable works too. Search for `OV2640 24 pin 75mm ESP32`. |
| LiPo battery 3.7 V, 500 mAh, JST 1.25 plug | ~$7 | With protection board, up to 35 × 25 × 6 mm. No smaller than 500 mAh, and rated to charge at 1C: the screen charges it at about 485 mA. Search for `LiPo 3.7V 500mAh 602535 JST 1.25`. |
| The body, printed, and four M2 × 8 screws | ~$2 | 41 cm³ of plastic, less with 15% infill. No printer? Send the files to a print shop or a makerspace. |
| **Total** | **~$54** | without shipping or taxes |

Optional:

| What | USD | What for |
|---|---|---|
| Motion sensor (QMI8658 or MPU6050 board) | ~$4 | Tilting, counting steps, and feeling a shake even in the dark. Only one of up to 13 × 10 mm fits inside. Needs 4 solder joints. |
| Vibration motor board | ~$2 | He purrs. With him open on the table: it doesn’t fit in the closed body yet. Needs 3 solder joints. |
| SHT40 temperature sensor | ~$5 | He shivers when it is cold. Needs 4 solder joints. |
| Key ring or carabiner | ~$1 | A ring about 19 mm across with wire of up to 2 mm, or a carabiner up to 3.5 mm thick. |

You will also need a small Phillips screwdriver, a USB-C cable that carries data, 2 mm foam tape, scissors, a strip of thin double-sided tape, a bit of polyimide (Kapton) tape, a hot glue gun, calipers and, to check the battery, a multimeter.

## 1. Print the body

*an evening of printing*

<img src="../steps/print.png" width="720" alt="Print the body">

Three files. Start with the ring: it takes minutes and tells you whether the screen fits before you spend an evening on the rest. These are the star; for a cat, a ghost or one you draw, get all three on [the body page](https://stargotchi-six.vercel.app/#/shell).

Files: [ring](../../hardware/stl/camera_fit.stl) · [front](../../hardware/stl/camera_front.stl) · [back](../../hardware/stl/camera_back.stl)

1. Print **the ring**. The screen has to drop in without force and without rattling. Its glass is 43 mm across.
2. Too tight or too loose? Change the screen size on [the body page](https://stargotchi-six.vercel.app/#/shell) and download it again.
3. Print **the front** and **the back** the way they come: the front stands on its open side, the back lies flat. PETG if you can, because the board gets warm and PLA softens sooner. 3 walls, 15% infill, no supports. Use 0.12 mm layers for the front, because all of it shows, and 0.2 for the back.

> [!WARNING]
> Before the long print, put him together up to step 3 and measure from the glass to the farthest point of the camera board. Up to 20.5 mm fits. If yours is thicker, give him that much more depth on [the body page](https://stargotchi-six.vercel.app/#/shell).

> [!TIP]
> Going for chrome? [Paint both halves now](https://stargotchi-six.vercel.app/#/build/metal), before anything goes inside. For a see-through one use clear PETG, dry it first and print slowly and hot: it comes out frosted, not like glass.

[Bambu Lab's settings for clear PETG](https://wiki.bambulab.com/en/knowledge-sharing/transparent-petg)

## 2. Fit the eye and the antenna

*5 minutes*

<img src="../steps/eye.png" width="720" alt="Fit the eye and the antenna">

The camera board comes in the same bag as the brain, with a camera on a very short cable. Swap it for the one with the 75 mm cable, so it reaches the top of the star.

1. Press the little **camera board** onto the brain: two small connectors meet in the middle, and it clicks. To take it off, slide it sideways. Never pry it straight up.
2. Lift the thin black latch of its connector with a fingernail. It tilts up, it doesn't come off.
3. Pull the short cable out. Look at which side its metal contacts were facing.
4. Slide the long cable in, straight and all the way, **with its contacts facing the same side**. Close the latch.
5. Clip on the little flat **antenna** that came in the board's bag. Its round plug goes on the small gold socket at the end opposite the USB-C port: rest one side on it, then press the other side down until it clicks. Without it he can hardly hear other pets.

> [!WARNING]
> If the contacts of the new cable are on the other side, don't connect it: it can damage the board. Ask the shop for the right one.

[Watch someone fit the same kind of cable (1 min video)](https://www.youtube.com/watch?v=aYP1Oo1V4EY)

## 3. Click the brain onto the face

*2 minutes*

<img src="../steps/brain.png" width="720" alt="Click the brain onto the face">

The board plugs into the two rows of holes on the back of the round screen. It only works one way round. This time it's just for a test: it comes off once more, because the battery's socket hides under it.

1. Turn the board so that its **USB-C port looks outwards**, over the edge of the disc.
2. Check that each of the 14 pins has its hole in front of it, then press evenly until it sits flat.
3. Find the tiny switch marked **KE**, beside the brain, and set it to **ON**. It lets him dim the screen and read the battery.

> [!WARNING]
> Look twice before pressing. Seeed says the screen survives being plugged in backwards, but not for long.

[Seeed's page about the screen](https://wiki.seeedstudio.com/get_start_round_display/)

## 4. Wake him up

*5 minutes*

<img src="../steps/wake.png" width="720" alt="Wake him up">

Before closing anything, make sure he is alive. This is the good part. No battery yet.

1. Turn the screen's power switch on and plug him into a computer with the USB-C cable.
2. Open [the install page](https://stargotchi-six.vercel.app/#/install) in Chrome or Edge and press the button. It takes a couple of minutes.
3. He opens his eyes with a face of his own. Press **Check the parts** on the same page: it tells you whether the camera, the microphone and the touch screen answer.
4. Unplug the cable, turn the switch off and **lift the brain off**: hold it by its two long sides and pull it straight up, a little at a time, so that no pin bends.

> [!TIP]
> Nothing on the screen? Check the KE switch and press the board into its holes again.

## 5. Glue his eye in

*5 minutes*

<img src="../steps/lens.png" width="720" alt="Glue his eye in">

The hot glue goes first, while the battery is still in its bag. Keep it far from the glue gun.

1. Lay the front half face down on something soft, so that it doesn't scratch.
2. Slide the camera into its cradle in the top point, lens first, until it looks out of its hole.
3. Hold it with a small dot of hot glue behind it. Keep the glue off the cable, and put the gun away before you take out the battery.

## 6. Give him a heart

*10 minutes*

<img src="../steps/heart.png" width="720" alt="Give him a heart">

The battery plugs into the small white socket on the back of the screen, between the two rows of holes. This is the only step where hurrying can break something.

1. **Check the polarity with a multimeter.** Red must go to the side marked **+** on the board. Plugs that look the same are sold wired both ways. No + there? Before you plug anything in, the contact that beeps against the hole for the brain’s GND pin should be the negative one.
2. With the power switch off, plug the battery in, from the middle of the screen. Lay its wires flat and straight towards the top, away from the USB side, and cover the plug and the metal contacts behind the socket with a strip of polyimide (Kapton) tape.
3. Press the brain in again. The wires pass under it, between the two rows of pins: check that none is under a pin.
4. Turn the switch on: he should wake up without the cable. Turn it off again.

> [!WARNING]
> A lithium battery is not a toy. Never pierce, bend, crush or short it, and stop using it if it swells or gets hot. If red is on the wrong side, don't plug it in: ask the shop for one with the right polarity. Nothing happens, or something gets warm? Switch off, unplug it and check the polarity again.

## 7. Put him in his body

*10 minutes*

<img src="../steps/body.png" width="720" alt="Put him in his body">

The screen goes into the front, the battery into the back, and their wires join them. Three posts inside the back are meant to hold the screen from behind, so that a push on the glass doesn't reach the battery.

1. Drop the screen into the round pocket, with the USB-C port towards the slot at the bottom. Fold the spare camera cable gently, with no sharp creases.
2. Peel the **antenna** and press it flat against the plastic, round the inside of the pocket, away from the battery.
3. Cut three dots of foam tape, 3 mm wide, and stick one on **the tip of each post** in the back. Each should meet a small brass nut on the screen. Tall brass pillars there instead? Cut that post shorter, by as much as the pillar sticks out.
4. Lay the **battery** in the back, between the low ribs, with its wires towards the top point. A small strip of thin double-sided tape keeps it still. It has to drop in without force.
5. Cut the **foam** to 32 × 22 mm and stick it on the battery. Leave the paper on the side that will face the boards. It is there so that no pin or solder point presses into the battery.

## 8. Close the star

*5 minutes*

<img src="../steps/close.png" width="720" alt="Close the star">

The back has a thin lip that finds its place inside the front. It should close with two fingers. If you have to force it, something is in the way.

1. Turn the power switch on: once he is closed you can't reach it. He sleeps by himself to save battery.
2. Close the back. Check that no cable is pinched or lies under a post.
3. Drive the four M2 × 8 screws in gently, and none longer. They cut their own thread, so stop as soon as they feel firm.

> [!TIP]
> It doesn't close by a millimetre or two? Never squeeze it shut. Boards and batteries vary: measure what is inside, set that depth on [the body page](https://stargotchi-six.vercel.app/#/shell) and print the back and front again.

## 9. Say hello

*the rest of his life*

<img src="../steps/meet.png" width="720" alt="Say hello">

Hang him from your bag and take him out. These are the finishing touches.

1. Install [the app](https://stargotchi-six.vercel.app/#/app) on your phone and link him: battery, mood and steps, and a new face whenever you like, without a cable.
2. Is he looking sideways? Type `set rotate 1` in [the console](https://stargotchi-six.vercel.app/#/install/console). Or 2, or 3.
3. Take a photo and [show him to everybody](https://github.com/tobiager/stargotchi/discussions).

> [!WARNING]
> Charge him where you can see him, every time: in the shade, on something that doesn’t burn, never in a bag, under a cloth, in bed or overnight, and only between 5 and 25 °C: his battery warms up while it fills and nothing in him stops the charge if it gets too hot. Don’t leave him in a hot car or in the sun, and take an old battery to a recycling point, never to the bin. Hang him from a bag, not together with keys. The wall inside is meant to stop a key that gets in through the USB opening, but nobody has tried it on a real one yet. He is not a toy for small children.

> [!TIP]
> Want more? A motion sensor, a purr and a sense of cold are [the last step](https://stargotchi-six.vercel.app/#/build/extras).

## 10. Turn him into metal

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
2. Upload both files to a service that prints metal by laser (SLM or DMLS). Ask for **aluminium AlSi10Mg** if you want him light, about 85 g (60 g the AMOLED one), or **316L stainless steel** if you want the weight, about 250 g (180 g the AMOLED one). Prices change a lot between services, so get two or three quotes.
3. It arrives rough, like fine sandpaper. Ask for polishing, or do it yourself: 220, 400, 800 and 1500 grit, then metal polish.
4. Cut the thread of the four screw holes with an M2 tap and a drop of oil. Steel won't let the screw do it.
5. File down every sharp edge, and cover the whole inside with polyimide (Kapton) tape before anything goes in: walls, ribs and the tips of the posts.

> [!WARNING]
> Bare metal touching the board or the battery is a short circuit, and with lithium that means fire. Tape first, always. Metal also muffles Bluetooth: stick the antenna right behind the glass and expect him to notice others only when they are very close. Nobody has built this version yet, so print it in plastic first and check that everything fits.

Services that print metal, as examples: [Craftcloud](https://craftcloud3d.com/en/lp/metal-3d-printing), [JLC3DP](https://jlc3dp.com/capabilities/3d-printing-service/selective-laser-melting), [Sculpteo](https://sculpteo.com/en/services/metal-3d-printing-service/).

## 11. Give him more senses

*optional: half an hour with a soldering iron*

The only part with soldering. He looks for every sensor when he starts, so there is nothing to set up: fit it, switch him on and press **Check the parts** on [the install page](https://stargotchi-six.vercel.app/#/install). The closed body only has room for **one small board, up to 13 × 10 × 3 mm**, in the top point. Bigger ones work with him open on the table.

> [!WARNING]
> Unplug the battery and the USB cable before you solder. Every time. No board, bare joint or wire end goes between the battery and the boards: a sharp point there can pierce it.

### Balance: tilting and counting steps

| MPU6050 / QMI8658 | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

1. Get a small **MPU6050** or **QMI8658** board, about $4.
2. Solder four thin wires to the top of the XIAO's pins, as in the drawing. The screen uses the same two data wires, and that's fine.
3. The usual boards, about 21 × 16 mm, don't fit with the back on: look for one of up to 13 × 10 mm, wrap it in Kapton tape and stick it in the top point. If he looks the wrong way when you tilt him, type `set imurotate 1`. Or 2, or 3.

### A purr

| Motor board | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| IN | D2 |

1. Get a vibration motor **board** with three pins, about $2. The board has the transistor a motor needs: never wire a bare motor to a pin.
2. Wire it as in the drawing. The usual board, about 20 × 15 × 5 mm, doesn't fit in the closed body yet: feel him purr on the table, and never force it in next to the battery.
3. That pin is also the display's memory card: leave the slot empty.

### Feeling the cold

| SHT40 | XIAO |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

1. Get an **SHT40** board, about $5. It shares its data wires with the screen.
2. Wrap everything but the sensor itself in Kapton tape and stick it in the top point, away from the battery, which is warm.
3. Compare with a real thermometer and fix the difference with `set tempoffset -3`.

Next: [the console and the settings](install.md#the-console) · [change anything](change.md)
