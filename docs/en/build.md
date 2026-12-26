# Build him, step by step

The same guide, with drawings that move and turn, is on the website: **[tobiager.github.io/stargotchi/](https://tobiager.github.io/stargotchi/#/build)**

> **Nobody has built one yet.** The software compiles and the pieces fit on the computer. If you go first, print the ring before the rest and [tell us how it went](https://github.com/tobiager/stargotchi/discussions).

## Buy the parts

*10 minutes, then wait for the post*

Five things. The prices are in US dollars, without shipping, and checked on 25 December 2026. Tick what you already have.

| What | USD | Good to know |
|---|---|---|
| [XIAO ESP32S3 Sense, pre-soldered](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html) | $20.99 | “Sense” is the one with camera and microphone. “Pre-soldered” has the pins on: without them you would have to solder 14. |
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | $18 | Screen, touch, battery charger and on/off switch on one 39 mm disc. |
| OV2640 camera, 24 pins, 75 mm cable | ~$6 | The camera that comes with the board is on a cable too short to reach the top of the star. An OV3660 with the same cable works too. Search for `OV2640 24 pin 75mm ESP32`. |
| LiPo battery 3.7 V, 400 mAh, JST 1.25 plug | ~$7 | With protection board. Up to 35 × 25 × 6 mm. Search for `LiPo 3.7V 400mAh 502535 JST 1.25`. |
| The body, printed, and four M2 × 8 screws | ~$2 | 23 cm³ of plastic. No printer? Send the files to a print shop or a makerspace. |
| **Total** | **~$54** | without shipping or taxes |

Optional:

| What | USD | What for |
|---|---|---|
| Motion sensor (QMI8658 or MPU6050 board) | ~$4 | Tilting, and he feels a shake even in the dark. Needs 4 solder joints. |
| Vibration motor board | ~$2 | He purrs in your hand. Needs 3 solder joints. |
| SHT40 temperature sensor | ~$5 | He shivers when it is cold. Needs 4 solder joints. |
| Key ring or carabiner | ~$1 | Up to 4.8 mm thick. |

You will also need a small Phillips screwdriver, a USB-C cable that carries data, a bit of foam tape and, to check the battery, a multimeter.

## 1. Print the body

*an evening of printing*

<img src="../steps/print.png" width="720" alt="Print the body">

Three files. Start with the ring: it takes minutes and tells you whether the screen fits before you spend an evening on the rest. These are the star; for a cat, a ghost or one you draw, get all three on [the body page](https://tobiager.github.io/stargotchi/#/shell).

Files: [ring](../../hardware/stl/camera_fit.stl) · [front](../../hardware/stl/camera_front.stl) · [back](../../hardware/stl/camera_back.stl)

1. Print **the ring**. The screen has to drop in without force and without rattling.
2. Too tight or too loose? Change the screen size on [the body page](https://tobiager.github.io/stargotchi/#/shell) and download it again.
3. Print **the front** and **the back**, flat side down as they come. PLA or PETG, 0.2 mm layers, 3 walls, 15% infill, no supports.

> [!TIP]
> Want him see-through? Use clear PETG, dry it first, print slowly and hot. It comes out frosted, not like glass.

[Bambu Lab's settings for clear PETG](https://wiki.bambulab.com/en/knowledge-sharing/transparent-petg)

## 2. Give him a longer eye

*5 minutes*

<img src="../steps/eye.png" width="720" alt="Give him a longer eye">

The camera that comes with the board has a very short cable. Swap it for the one with the 75 mm cable, so it reaches the top of the star.

1. Lift the thin black latch of the connector with a fingernail. It tilts up, it doesn't come off.
2. Pull the short cable out. Look at which side its metal contacts were facing.
3. Slide the long cable in, straight and all the way, **with its contacts facing the same side**. Close the latch.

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
2. Open [the install page](https://tobiager.github.io/stargotchi/#/install) in Chrome or Edge and press the button. It takes a couple of minutes.
3. He opens his eyes with a face nobody else has. Show him yours, tap him, clap.

> [!TIP]
> Nothing on the screen? Check the KE switch and press the board into its holes again.

## 5. Give him a heart

*10 minutes*

<img src="../steps/heart.png" width="720" alt="Give him a heart">

The battery plugs into the small white socket on the back of the screen. This is the only step where hurrying can break something.

1. **Check the polarity with a multimeter.** Red must go to the side marked **+** on the board. Plugs that look the same are sold wired both ways.
2. With the power switch off, plug the battery in.
3. Switch on and unplug the USB cable. He should stay awake.

> [!WARNING]
> A lithium battery is not a toy. Never pierce, crush or short it, and stop using it if it swells or gets hot. If red is on the wrong side, don't plug it in: ask the shop for one with the right polarity.

## 6. Put him in his body

*10 minutes*

<img src="../steps/body.png" width="720" alt="Put him in his body">

Lay the front half face down on something soft and work from behind.

1. Slide the camera into its cradle in the top point, lens first, until it looks out of its hole. A dot of hot glue behind it keeps it there.
2. Drop the screen into the round pocket, with the USB-C port towards the gap at the bottom.
3. Fold the spare camera cable gently. No sharp creases.

> [!TIP]
> Put a piece of foam tape between the board and the battery, so nothing sharp can touch it.

## 7. Close the star

*5 minutes*

<img src="../steps/close.png" width="720" alt="Close the star">

The back has a thin lip that finds its place inside the front. If you have to force it, something is in the way.

1. Turn the power switch on: once he is closed you can't reach it. He sleeps by himself to save battery.
2. Rest the battery on the foam, close the back and check that no cable is pinched.
3. Drive the four M2 × 8 screws in gently. They cut their own thread, so stop as soon as they feel firm.

> [!TIP]
> It doesn't close by a millimetre or two? Boards and batteries vary. Measure what is inside, set that depth on [the body page](https://tobiager.github.io/stargotchi/#/shell) and reprint only the back and front.

## 8. Say hello

*the rest of his life*

<img src="../steps/meet.png" width="720" alt="Say hello">

Hang him from your bag and take him out. These are the finishing touches.

1. Give him a name and a face on [the pet page](https://tobiager.github.io/stargotchi/#/studio), and send them over the cable.
2. Is he looking sideways? Type `set rotate 1` in the console of the pet page. Or 2, or 3.
3. Take a photo and [show him to everybody](https://github.com/tobiager/stargotchi/discussions).

> [!TIP]
> Want more? A motion sensor, a purr and a sense of cold are described in the extras.

Next: [extras](extras.md) · [the console and the settings](install.md#the-console)
