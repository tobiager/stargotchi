<p align="center">
  <a href="https://tobiager.github.io/stargotchi/"><img src="media/banner.gif" width="100%" alt="The word stargotchi with a chrome star in place of the o. He looks left and right, the letters squeeze to make room, and he spins into gold, pearl and black"></a>
</p>

<h3 align="center">Build a star that looks back at you.</h3>

<p align="center">
  An open-source pocket pet with a screen for a face, a camera for an eye and a temper of his own.<br>
  About $55 in parts. No soldering. No account, no internet.
</p>

<p align="center">
  <a href="https://github.com/tobiager/stargotchi/actions/workflows/ci.yml"><img src="https://github.com/tobiager/stargotchi/actions/workflows/ci.yml/badge.svg" alt="tests"></a>
  <img src="https://img.shields.io/badge/faces-30%2C720-3df2b0?labelColor=07080c" alt="30,720 faces">
  <img src="https://img.shields.io/badge/solder_joints-0-3df2b0?labelColor=07080c" alt="0 solder joints">
  <img src="https://img.shields.io/badge/chip-ESP32--S3-1646d6?labelColor=07080c" alt="ESP32-S3">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-1646d6?labelColor=07080c" alt="MIT licence"></a>
</p>

<p align="center">
  <a href="https://tobiager.github.io/stargotchi/"><b>Website</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/#/build"><b>Build him</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/#/eyes"><b>Faces</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/#/studio"><b>Design yours</b></a> ·
  <a href="https://github.com/tobiager/stargotchi/discussions"><b>Show and tell</b></a> ·
  <a href="README.es.md">Español</a>
</p>

<details>
<summary><b>Contents</b></summary>

- [He notices](#he-notices)
- [He has moods](#he-has-moods)
- [30,720 faces](#30720-faces)
- [Two of them](#two-of-them)
- [Any body you can draw](#any-body-you-can-draw)
- [Make him out of metal](#make-him-out-of-metal)
- [Build him](#build-him)
- [Camera or AMOLED](#camera-or-amoled)
- [Try him before you buy anything](#try-him-before-you-buy-anything)
- [Talk to him](#talk-to-him)
- [Under the hood](#under-the-hood)
- [Where this is](#where-this-is)
- [Questions](#questions)
- [Help him grow](#help-him-grow)

</details>

## He notices

Nothing here needs a phone or a network. Everything happens inside the star.

| You | Him | With |
|---|---|---|
| Come close | finds your face and follows it with his eyes | camera |
| Thumbs up, thumbs down, a V, an open palm, one finger | reads the sign, and each one means something different to him | camera |
| Shake him | gets dizzy, and if you keep going, angry | camera |
| Poke or stroke his face | flinches, or melts | touch screen |
| Shout | jumps | microphone |
| Ignore him | dozes off after half a minute, and then falls asleep | |
| Bring another star close | they say hello and swap faces | Bluetooth |
| Let the battery run low | complains, once a minute | battery |
| Tilt him, go for a walk | looks where he is falling, counts your steps and throws a party every thousand | [motion sensor, optional](docs/en/extras.md#movement) |
| Stroke him again, with a motor inside | purrs in your hand | [vibration motor, optional](docs/en/extras.md#purring) |
| Take him out in the cold | shivers | [temperature sensor, optional](docs/en/extras.md#cold) |

## He has moods

Fifteen of them, and he never jumps from one to the next: every eyelid is on a spring.

<p align="center"><img src="media/reactions.gif" width="820" alt="Fifteen moods, each on a different face: dizzy, cold, startled, happy, in love, angry, sad, laughing, winking, party, cool, shy, yawning, curious and low battery"></p>

**Which mood comes out is up to him.** Each star has six traits (energy, courage, affection, temper, curiosity and sleepiness) and his own answer to each of twelve things that can happen. A brave one shrugs at a shout. A hot-headed one won't take a second poke. You can leave that to luck, or [write his character yourself](https://tobiager.github.io/stargotchi/#/studio).

And once in a while, for no reason, something rare comes over him. There are 22:

<p align="center"><img src="media/effects.gif" width="860" alt="Twenty-two rare effects: rainbow, hearts, stars, glitch, hypnosis, loading, error 404, derp, tears, laughing fit, shock, game over, galaxy, heartbeat, on fire, RGB split, matrix, hyperspace, ice cold, daydream, disco and no signal"></p>

## 30,720 faces

The first time he wakes up, he is born with one of them: 80 palettes, 24 looks from dreamy to grumpy, and 16 things to wear. They come in five rarities, from common to one of a kind, and the rarest turn up once in more than a million births.

<p align="center"><a href="https://tobiager.github.io/stargotchi/#/eyes"><img src="media/eyes.gif" width="100%" alt="Forty-five faces turning over like a station board: cat eyes, swirls, star pupils, sunglasses, crowns, halos and more"></a></p>

Don't like the one you got? Browse [all of them](https://tobiager.github.io/stargotchi/#/eyes), or mix your own: 14 pupils, 16 patterns, 15 things over the eyes, 15 for the head, 15 mouths, eyebrows, cheeks and any colours you want. That's over a trillion before you touch the colours. His looks and his character fit in a 42-character code you can send to a friend.

## Two of them

Each star whispers who he is over Bluetooth. When another one passes within arm's reach they greet, swap faces for a quarter of a minute, and each keeps a touch of the other's colour for the next ten.

<p align="center"><img src="media/meet.gif" width="680" alt="A gold cat with pink swirl eyes meets a chrome star with mint eyes. They fall for each other, swap eyes and leave wearing each other's face"></p>

No pairing, no phone, no server. He remembers how many friends he has made.

## Any body you can draw

Star, heart, cat, ghost, bunny or flower, in chrome, gold, clear plastic or whatever is on your printer.

<p align="center"><img src="media/bodies.gif" width="780" alt="Six bodies turning around and changing finish: star, heart, cat, ghost, bunny and flower, in chrome, gold, pearl, black, clear and coloured plastic"></p>

Or **draw one with your finger, trace a picture of your cat, or use an emoji**. The website blows the outline up like a foil balloon and finds room for the screen, the camera, the battery and the screws by itself, so what you draw can be built. Choose the size, engrave a name on the back and download files that print without supports.

<p align="center"><a href="https://tobiager.github.io/stargotchi/#/shell"><img src="media/maker.gif" width="880" alt="Somebody draws half a bear in the browser. It becomes a chrome bear with a face, comes apart to show the pieces inside, and turns around to show the name engraved on the back"></a></p>

The star comes ready to print in [`hardware/stl`](hardware/stl).

## Make him out of metal

A balloon has no flat faces, which is what makes chrome look like chrome.

<p align="center"><img src="media/metal.gif" width="760" alt="The same star going from printed plastic to sanded, primed, gloss black and finally chrome"></p>

- **Paint it.** Print, sand, prime, gloss black, chrome from a can. An afternoon and a day to dry.
- **Have it made.** A hollow version of the same body, about 170 g in stainless steel or 60 g in aluminium, ready to upload to a metal printing service.

Both are in [the guide](docs/en/build.md#9-turn-him-into-metal).

## Build him

Five things to buy. They click into each other.

<p align="center"><a href="https://tobiager.github.io/stargotchi/#/build"><img src="media/blueprint.gif" width="100%" alt="A chrome star turns into his own blueprint, comes apart into body, screen, board, camera, battery and back, and goes back together"></a></p>

| Part | | About |
|---|---|---|
| [XIAO ESP32S3 Sense, pre-soldered](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html) | the brain | $21 |
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | the face | $18 |
| OV2640 camera, 24 pins, 75 mm cable | the eye | $6 |
| LiPo battery 3.7 V, 400 mAh, JST 1.25 plug | the heart | $7 |
| The body, 3D printed, and four M2 × 8 screws | | $2 |

<sub>US dollars, without shipping or taxes, checked on 25 December 2026. No printer? Send the files to a print shop or a makerspace.</sub>

Then eight steps:

<table>
<tr>
<td width="50%"><a href="docs/en/build.md#1-print-the-body"><img src="docs/steps/print.png" alt=""><br><b>1. Print the body</b></a></td>
<td width="50%"><a href="docs/en/build.md#2-fit-the-eye-and-the-antenna"><img src="docs/steps/eye.png" alt=""><br><b>2. Fit the eye and the antenna</b></a></td>
</tr>
<tr>
<td><a href="docs/en/build.md#3-click-the-brain-onto-the-face"><img src="docs/steps/brain.png" alt=""><br><b>3. Click the brain onto the face</b></a></td>
<td><a href="docs/en/build.md#4-wake-him-up"><img src="docs/steps/wake.png" alt=""><br><b>4. Wake him up</b></a></td>
</tr>
<tr>
<td><a href="docs/en/build.md#5-give-him-a-heart"><img src="docs/steps/heart.png" alt=""><br><b>5. Give him a heart</b></a></td>
<td><a href="docs/en/build.md#6-put-him-in-his-body"><img src="docs/steps/body.png" alt=""><br><b>6. Put him in his body</b></a></td>
</tr>
<tr>
<td><a href="docs/en/build.md#7-close-the-star"><img src="docs/steps/close.png" alt=""><br><b>7. Close the star</b></a></td>
<td><a href="docs/en/build.md#8-say-hello"><img src="docs/steps/meet.png" alt=""><br><b>8. Say hello</b></a></td>
</tr>
</table>

**[Open the manual](https://tobiager.github.io/stargotchi/#/build)**, where every drawing moves and turns with your finger, or [read it here](docs/en/build.md).

> [!IMPORTANT]
> The battery is the one part that asks for care. Before you connect it, check with a multimeter that red goes to plus: the same plug is sold wired both ways round. [How to check](docs/en/build.md#5-give-him-a-heart).

## Camera or AMOLED

One program, two stars. The one with the camera is the main one.

| | Camera star | [AMOLED star](docs/en/amoled.md) |
|---|---|---|
| Board | XIAO ESP32S3 Sense + Round Display | Waveshare ESP32-S3-Touch-AMOLED-1.75 |
| Sees your face and your hands | yes | no |
| Touch, sound, Bluetooth | yes | yes |
| Movement and steps | with a $4 sensor | built in |
| Screen | 240 × 240 | 466 × 466, sharper and brighter |
| Put together | five parts that click | one board and a battery |
| About | $55 | $41 |

## Try him before you buy anything

The website runs the same program as the star, compiled for the browser. Freeze him, shout at him, shake him, roll the dice.

<p align="center"><a href="https://tobiager.github.io/stargotchi/#/studio"><img src="media/sandbox.gif" width="840" alt="The sandbox: somebody drags the temperature down and he shivers, shakes him and he gets dizzy, shouts and he jumps, and rolls the dice for new eyes"></a></p>

| Page | What for |
|---|---|
| [Build it](https://tobiager.github.io/stargotchi/#/build) | the shopping list and the manual, in 3D |
| [Eyes](https://tobiager.github.io/stargotchi/#/eyes) | the 30,720 faces, by colour, rarity, number or code |
| [Your pet](https://tobiager.github.io/stargotchi/#/studio) | sandbox, face, character, friends, and sending him over USB |
| [Body](https://tobiager.github.io/stargotchi/#/shell) | shapes, drawing, size, engraving and the files to print |
| [Install](https://tobiager.github.io/stargotchi/#/install) | put the program in him, check every part, and a live console |

To run it on your computer, with [Node](https://nodejs.org) installed. There is nothing to build:

```bash
git clone https://github.com/tobiager/stargotchi
cd stargotchi
npm start
```

## Talk to him

Plug him in, open [the console](https://tobiager.github.io/stargotchi/#/install/console) in Chrome or Edge, and type. Any serial monitor at 115200 works too.

| Type | What it does |
|---|---|
| `status` | his mood, his code and what every sense is reading |
| `hw` | checks every part and says which ones answer |
| `roll` · `look 1234` · `dna <code>` | new looks: a surprise, one from the gallery, or the one you designed |
| `name Tito` | up to 16 letters |
| `do party` · `fx galaxy` · `demo` | a mood, a rare effect, or everything he can do |
| `pretend temp -5` | makes up a sense, to see what he does |
| `set loud 0.7` · `set sleep 120` · `set bright 60` | how jumpy, how sleepy, how bright |
| `camera off` · `meet off` · `motor off` | switches a sense off |

[The whole list](docs/en/install.md#the-console).

## Under the hood

```mermaid
flowchart LR
  A[camera, touch, mic,<br>motion, cold] --> S[Senses]
  B[another star] -->|DNA over Bluetooth| S
  S --> P[Pet<br>mood, reactions, springs]
  D[DNA<br>26 bytes] --> P
  P --> R[Renderer<br>one row at a time]
  R --> W[canvas in the browser]
  R --> L[round screen]
```

- **One engine.** Plain C++17, no memory allocation, no hardware. The browser runs it as less than 120 KB of WebAssembly, and the star runs the same files.
- **Drawn, not played back.** There isn't a single picture or video in him. Eyes are ovals cut by eyelids, row by row, in thin strips sent straight to the screen.
- **Dizzy without a motion sensor.** The camera image is cut into 64 squares. If nearly all of them change at once, several times in a row, the world isn't moving: he is.
- **The body is a formula.** The front solves the equation of a stretched skin with air behind it. That is why it looks inflated, and why any outline works.

```
core/       who he is: mood, reactions, drawing. The same files in the browser and on the star
firmware/   screen, camera, touch, microphone and Bluetooth for the ESP32-S3
web/        the website, with no build step
hardware/   the body, ready to print
docs/       every guide, in English and Spanish
tools/      tests, and everything that makes the files above, these films included
```

[How it works](docs/en/how-it-works.md) · [Change him](docs/en/change.md) · [All the guides](docs/en/README.md)

## Where this is

| | |
|---|---|
| Engine | works, with tests |
| Website | works |
| Program for the star | compiles for both boards. **Not yet run on a real one** |
| Bodies | 48 shapes and sizes checked on the computer on every push: closed, in one piece, room for the parts, no thin walls. **Not yet printed, in plastic or metal** |

Everything moving on this page is drawn by the real engine, on a computer. If you go first, print [the ring](hardware/stl/camera_fit.stl) before the rest and [tell us what happened](https://github.com/tobiager/stargotchi/discussions): a photo of a real one is worth more than any code right now.

## Questions

<details>
<summary><b>Do I need to know electronics or code?</b></summary>

No. The pieces plug in, and the website installs the program through a USB cable once there is a published version. Until then, [you build it from the code](docs/en/install.md#from-the-code), which does take a terminal.
</details>

<details>
<summary><b>Does the camera send pictures anywhere?</b></summary>

No. Each picture is looked at inside the chip and forgotten. He never joins your Wi-Fi, and `camera off` turns it off.
</details>

<details>
<summary><b>What does he give away over Bluetooth?</b></summary>

That he is there, and his looks: anyone nearby with a scanner can read his DNA. He doesn't accept connections, and nothing he receives is stored as his own. `meet off` keeps him quiet.
</details>

<details>
<summary><b>How long does the battery last?</b></summary>

Nobody has measured it yet. The camera is what uses the most, so `camera off` and `set bright 60` are the first things to try.
</details>

<details>
<summary><b>Can I change him, or sell them?</b></summary>

Yes. Program, body and website are under the MIT licence. Do what you like, keeping the licence notices.
</details>

## Help him grow

Things he could do with a bit of help, from easy to hard:

- [ ] A new body, palette, hat or rare effect: [one line of a table, most of the time](docs/en/change.md)
- [ ] More hand signs. The camera model already knows three, four, OK and call me
- [ ] A voice on the AMOLED star. The board has the amplifier and the plug, the code is missing
- [ ] Growing up: a character that drifts with how you treat him
- [ ] A phone app to dress him without a cable
- [ ] A charging stand, a solar back

[How to contribute](CONTRIBUTING.md). And if he made you smile, give him a star. He would do the same.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/logo/wordmark-dark.svg">
    <img src="media/logo/wordmark-light.svg" width="420" alt="stargotchi, with an o that blinks">
  </picture>
</p>

<p align="center"><sub>MIT licence. An independent project, inspired by the Tamagotchi and by the current wave of pocket pets, and not affiliated with any brand that sells them.<br>Libraries and fonts: <a href="THIRD_PARTY.md">THIRD_PARTY.md</a>. Made in Argentina.</sub></p>
