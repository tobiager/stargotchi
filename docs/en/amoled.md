# The AMOLED star, step by step

One board and a battery: a sharper screen and steps from day one. In exchange he has no camera, so he can't see you. [The one with camera is here](build.md).

The same guide, with drawings that move and turn, is on the website: **[stargotchi-six.vercel.app/#/build/amoled](https://stargotchi-six.vercel.app/#/build/amoled)**

> **Nobody has built one yet.** The software compiles and the pieces fit on the computer. If you go first, print the ring before the rest and [tell us how it went](https://github.com/tobiager/stargotchi/discussions).

## Buy the parts

*10 minutes, then wait for the post*

Three things. The board brings the screen, the touch, the microphone, the motion sensor and the charger. Prices in US dollars, without shipping, checked on 25 December 2026.

| What | USD | Good to know |
|---|---|---|
| [Waveshare ESP32-S3-Touch-AMOLED-1.75, with case](https://www.waveshare.com/esp32-s3-touch-amoled-1.75.htm) | $31.99 | SKU 31262, 51 mm across. The bare board (31261) is smaller: measure it and change the hole for the screen on the body page. |
| LiPo battery 3.7 V, 500 mAh, MX1.25 plug | ~$7 | With protection board. Up to 6 × 30 × 40 mm. Search for `LiPo 3.7V 500mAh 503040 MX1.25`. |
| The body, printed, and four M2 × 8 screws | ~$2 | 30 cm³ of plastic, less with 15% infill. No printer? Send the files to a print shop or a makerspace. |
| **Total** | **~$41** | without shipping or taxes |

Optional:

| What | USD | What for |
|---|---|---|
| Vibration motor board | ~$2 | He purrs. With him open on the table: it doesn’t fit in the closed body yet. Needs 3 solder joints. |
| Key ring or carabiner | ~$1 | A ring about 19 mm across with wire of up to 2 mm, or a carabiner up to 3.5 mm thick. |
| DS18B20 temperature sensor and a 4.7 kΩ resistor | ~$2 | He shivers when it is cold. Needs 4 solder joints. |

You will also need a small Phillips screwdriver, a USB-C cable that carries data, 2 mm foam tape, scissors, a strip of thin double-sided tape, a bit of polyimide (Kapton) tape, a hot glue gun, calipers and, to check the battery, a multimeter.

## 1. Print the body

*an evening of printing*

<img src="../steps/amoled_print.png" width="720" alt="Print the body">

Three files. Start with the ring: it takes minutes and tells you whether the screen fits before you spend an evening on the rest. These are the star; for a cat, a ghost or one you draw, get all three on [the body page](https://stargotchi-six.vercel.app/#/shell).

Files: [ring](../../hardware/stl/amoled_fit.stl) · [front](../../hardware/stl/amoled_front.stl) · [back](../../hardware/stl/amoled_back.stl)

1. Print **the ring**. The board has to drop in without force and without rattling. The pocket is made for the version **with case**, 51 mm across.
2. Too tight or too loose? Change the screen size on [the body page](https://stargotchi-six.vercel.app/#/shell) and download it again.
3. Print **the front** and **the back** the way they come: the front stands on its open side, the back lies flat. PETG if you can, because the board gets warm and PLA softens sooner. 3 walls, 15% infill, no supports. Use 0.12 mm layers for the front, because all of it shows, and 0.2 for the back.

> [!WARNING]
> Before the long print, measure the board with its case, from the glass to the back. Up to 10.5 mm fits, with the battery and the foam behind it. If yours is thicker, give him that much more depth on [the body page](https://stargotchi-six.vercel.app/#/shell).

> [!TIP]
> Going for chrome? [Paint both halves now](https://stargotchi-six.vercel.app/#/build/metal), before anything goes inside. For a see-through one use clear PETG, dry it first and print slowly and hot: it comes out frosted, not like glass.

[Bambu Lab's settings for clear PETG](https://wiki.bambulab.com/en/knowledge-sharing/transparent-petg)

## 2. Wake him up

*5 minutes*

<img src="../steps/amoled_wake.png" width="720" alt="Wake him up">

Do this first: if the board is going to complain, let it be before the body is around it.

1. Plug the board into a computer with the USB-C cable.
2. Open [the install page](https://stargotchi-six.vercel.app/#/install) in Chrome or Edge, choose **AMOLED** and press the button.
3. He opens his eyes. Press **Check the parts**: motion, touch and microphone should answer. Shake him, he deserves it.

> [!TIP]
> Nothing on the screen? Hold the **BOOT** button while you plug the cable in, and install again.

## 3. Give him a heart

*10 minutes*

<img src="../steps/amoled_heart.png" width="720" alt="Give him a heart">

The battery plugs into the small socket on the back of the board, an MX1.25. This is the only step where hurrying can break something.

1. **Check the polarity with a multimeter.** Red must go to the side marked **+** on the board. Plugs that look the same are sold wired both ways. No + there? With everything unplugged, the contact that beeps against the metal shell of the USB-C port should be the negative one.
2. Plug the battery in, with the USB cable out.
3. Press the power button on the edge of the board. Hold your finger still on his face: the liquid shows how much he has.

> [!WARNING]
> A lithium battery is not a toy. Never pierce, bend, crush or short it, and stop using it if it swells or gets hot. If red is on the wrong side, don't plug it in: ask the shop for one with the right polarity. Nothing happens, or something gets warm? Switch off, unplug it and check the polarity again.

## 4. Put him in his body

*5 minutes*

<img src="../steps/amoled_body.png" width="720" alt="Put him in his body">

Lay the front half face down on something soft and work from behind.

1. Drop the board into the round pocket, screen first, with the USB-C port towards the gap at the bottom.
2. Look at him from the front: the picture should be centred in the window.

> [!TIP]
> Cut a piece of foam tape as big as the battery and stick it on the side that will face the board. It is there so that nothing sharp presses into it. This body has no posts behind the screen, so poke him gently.

## 5. Close the star

*5 minutes*

<img src="../steps/amoled_close.png" width="720" alt="Close the star">

The back has a thin lip that finds its place inside the front. It should close with two fingers. If you have to force it, something is in the way.

1. Rest the battery on the board, foam side down, close the back and check that no cable is pinched.
2. Drive the four M2 × 8 screws in gently, and none longer. They cut their own thread, so stop as soon as they feel firm.

> [!TIP]
> It doesn't close by a millimetre or two? Never squeeze it shut. Boards and batteries vary: measure what is inside, set that depth on [the body page](https://stargotchi-six.vercel.app/#/shell) and print the back and front again.

## 6. Say hello

*the rest of his life*

<img src="../steps/amoled_meet.png" width="720" alt="Say hello">

Hang him from your bag and take him out. These are the finishing touches.

1. Install [the app](https://stargotchi-six.vercel.app/#/app) on your phone and link him: battery, mood and steps, and a new face whenever you like, without a cable.
2. Is he upside down? Type `set rotate 2` in [the console](https://stargotchi-six.vercel.app/#/install/console). This screen only turns half way, so the port goes at the top or at the bottom.
3. Take a photo and [show him to everybody](https://github.com/tobiager/stargotchi/discussions).

> [!WARNING]
> Charge him where you can see him, every time: in the shade, on something that doesn’t burn, never in a bag, under a cloth, in bed or overnight, and only between 5 and 25 °C: his battery warms up while it fills and nothing in him stops the charge if it gets too hot. Don’t leave him in a hot car or in the sun, and take an old battery to a recycling point, never to the bin. Hang him from a bag, not together with keys: one could get in through the USB opening. He is not a toy for small children.

> [!TIP]
> Want more? A motion sensor, a purr and a sense of cold are [the last step](https://stargotchi-six.vercel.app/#/build/extras).

## 7. Turn him into metal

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

## 8. Give him more senses

*optional: half an hour with a soldering iron*

The only part with soldering. He looks for every sensor when he starts, so there is nothing to set up: fit it, switch him on and press **Check the parts** on [the install page](https://stargotchi-six.vercel.app/#/install). The closed body only has room for **one small board, up to 13 × 10 × 3 mm**, in the top point. Bigger ones work with him open on the table.

> [!WARNING]
> Unplug the battery and the USB cable before you solder. Every time. No board, bare joint or wire end goes between the battery and the boards: a sharp point there can pierce it.

### A purr

| Motor board | 8-pin header |
|---|---|
| VCC | 3 · 3V3 |
| GND | 2 · GND |
| IN | 6 · GPIO17 |

1. Get a vibration motor **board** with three pins, about $2. The board has the transistor a motor needs: never wire a bare motor to a pin.
2. Wire it as in the drawing. The usual board, about 20 × 15 × 5 mm, doesn't fit in the closed body yet: feel him purr on the table, and never force it in next to the battery.

### Feeling the cold

| DS18B20 | 8-pin header |
|---|---|
| VDD | 3 · 3V3 |
| GND | 2 · GND |
| DQ | 7 · GPIO18 |

4.7 kΩ between DQ and 3V3.

1. Get a **DS18B20**, about $2, and a 4.7 kΩ resistor.
2. Wrap everything but the sensor itself in Kapton tape and stick it in the top point, away from the battery, which is warm.
3. Compare with a real thermometer and fix the difference with `set tempoffset -3`.

Next: [the console and the settings](install.md#the-console) · [change anything](change.md)
