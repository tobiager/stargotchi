# The AMOLED star

← [All guides](README.md)

One board, one battery and a sharper, brighter screen. In exchange he has no camera, so he can't see you.

## What to buy

| Part | About | Notes |
|---|---|---|
| [Waveshare ESP32-S3-Touch-AMOLED-1.75](https://www.waveshare.com/esp32-s3-touch-amoled-1.75.htm) | $31.99 | $29.99 to $39.99 depending on version |
| LiPo 3.7 V, about 500 mAh, MX1.25 plug, with protection | ~$7 | up to 6 × 30 × 40 mm |
| Printed shell and four M2 × 8 self-tapping screws | ~$2 | PLA or PETG |

The shell pocket is sized for the version **with case** (SKU 31262, 51 mm). A bare board (31261) is smaller: measure it and change the hole for the screen on [the body page](https://tobiager.github.io/stargotchi/#/shell), or centre it with foam tape.

## Put him together

1. Plug the board in and [install the software](install.md). He should open his eyes.
2. In the console, type `status`. You want `motion QMI8658`, `touch ok` and `sound ok`. Shake him.
3. **Check the battery plug with a multimeter** against the `+` mark on the board before connecting it. Same-looking plugs are wired both ways round. Read [the battery step](build.md#5-give-him-a-heart) too.
4. Print [the ring](../../hardware/stl/amoled_fit.stl) and check that the board drops in, then [the front](../../hardware/stl/amoled_front.stl) and [the back](../../hardware/stl/amoled_back.stl), the way they come, no supports.
5. Lay the board in with USB-C at the bottom valley, foam tape, battery, back, four screws.
6. If he comes out upside down, type `set rotate 2`. This screen can only turn half way, so mount it with USB-C at the top or the bottom.

Next: [install and tune](install.md), and then the [extras](extras.md).
