<p align="center">
  <a href="https://tobiager.github.io/stargotchi/"><img src="media/banner.gif" width="100%" alt="Stargotchi: a chrome star with a round screen for a face turns into its own blueprint, comes apart and wakes up again"></a>
</p>

<h3 align="center">Build a star that looks back at you.</h3>

<p align="center">
  An open-source pocket pet with a screen for a face, a camera for an eye and a temper of his own.<br>
  About $55 in parts. No soldering. No app, no account, no internet.
</p>

<p align="center">
  <a href="https://tobiager.github.io/stargotchi/"><b>Website</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/#/build"><b>Build him</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/#/eyes"><b>30,720 faces</b></a> ·
  <a href="https://tobiager.github.io/stargotchi/#/studio"><b>Design yours</b></a> ·
  <a href="https://github.com/tobiager/stargotchi/discussions"><b>Show and tell</b></a> ·
  <a href="README.es.md">Español</a>
</p>

<p align="center">
  <a href="https://github.com/tobiager/stargotchi/actions/workflows/ci.yml"><img src="https://github.com/tobiager/stargotchi/actions/workflows/ci.yml/badge.svg" alt="tests"></a>
  <img src="https://img.shields.io/badge/chip-ESP32--S3-1646d6" alt="ESP32-S3">
  <img src="https://img.shields.io/badge/solder_joints-0-3df2b0" alt="0 solder joints">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-07080c" alt="MIT licence"></a>
</p>

## He notices

| You | Him |
|---|---|
| Come close | finds your face and follows it |
| Give him a thumbs up, a V, an open palm | reads the sign and answers in his own way |
| Shake him | gets dizzy, and after a while, angry |
| Shout | jumps |
| Stroke his screen | melts |
| Walk with him | counts your steps and throws a party every thousand ([with a motion sensor](docs/en/extras.md#movement)) |
| Ignore him | dozes off |
| Pass near somebody else's | they greet over Bluetooth and borrow each other's eyes |

And every few minutes, something rare: galaxy eyes, a glitch, hearts, the Matrix. There are 22.

## 30,720 faces

The first time he wakes up he is born with one of them: 80 palettes, 24 looks from grumpy to dreamy and 16 things to wear. Some come up once in millions. [See them all](https://tobiager.github.io/stargotchi/#/eyes), or [mix your own](https://tobiager.github.io/stargotchi/#/studio) with more pupils, patterns, hats and mouths, try him out in the browser and send him over USB.

<p align="center"><img src="media/eyes.png" width="100%" alt="Fifty-five faces: cat eyes, hollow eyes, star pupils, sunglasses, crowns, scars and more"></p>

<p align="center"><img src="media/reactions.gif" width="820" alt="Twelve pets, each with a different face, reacting: happy, in love, dizzy, galaxy, matrix, disco and more"><br><sub>Drawn by the same code that runs on the star.</sub></p>

## Build him

Five things to buy, eight steps, and a drawing for each one that you can turn with your finger.

<p align="center"><a href="https://tobiager.github.io/stargotchi/#/build"><img src="docs/steps/brain.png" width="80%" alt="Step 3: the board clicks onto the back of the round screen"></a></p>

| | About |
|---|---|
| [XIAO ESP32S3 Sense, pre-soldered](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32S3-Sense-Pre-Soldered-p-6335.html) | $21 |
| [Seeed Round Display for XIAO](https://www.seeedstudio.com/Seeed-Studio-Round-Display-for-XIAO-p-5638.html) | $18 |
| OV2640 camera with a 75 mm cable | $6 |
| LiPo battery, 400 mAh | $7 |
| The body, 3D printed, and four screws | $2 |

**[Open the manual →](https://tobiager.github.io/stargotchi/#/build)** or [read it here](docs/en/build.md). Prefer a sharper screen to a camera? There is [an AMOLED star](docs/en/amoled.md) too.

## Make him out of metal

The body swells like a foil balloon, so chrome looks like chrome. Two ways to get there, both in [the guide](docs/en/build.md#9-turn-him-into-metal):

- **Paint it**: print it, sand it, prime it, gloss black, chrome from a can.
- **Have it made**: a hollow version of the same body, about 170 g in stainless steel or 60 g in aluminium, ready to upload to a metal printing service.

## Six bodies, or yours

Star, heart, cat, ghost, bunny or flower. Or **draw one with your finger, use an emoji, or trace a picture of your cat** [in the browser](https://tobiager.github.io/stargotchi/#/shell). Choose the size, engrave a name on the back, and download files that print with no supports.

The page keeps room for the screen, the camera, the battery and the screws by itself, so whatever you draw can be built. [How that works](docs/en/how-it-works.md). The star is ready made in [`hardware/stl`](hardware/stl).

<p align="center"><img src="media/bodies.png" width="100%" alt="Six metal bodies: a chrome star, a rose gold heart, an iridescent cat, a black ghost, a gold bunny and a steel flower"></p>

## Where this is

| | |
|---|---|
| Engine | works, with tests |
| Website | works |
| Program for the star | compiles for both boards, **not yet run on a real one** |
| Bodies | 48 shapes and sizes checked on the computer on every push: closed, in one piece, with room for the parts and no thin walls. **Not yet printed, in plastic or metal** |

If you go first, print the ring before the rest and [tell us what happened](https://github.com/tobiager/stargotchi/discussions): a photo of a real one is worth more than any code right now.

## Look inside

```
core/       who he is: mood, reactions, drawing. Plain C++, the same file in the browser and on the star
firmware/   screen, camera, touch, microphone and Bluetooth for the ESP32-S3
web/        the website. No build step: open it with  npm start
hardware/   the body, ready to print
docs/       every guide, in English and Spanish
```

[How it works](docs/en/how-it-works.md) · [Change him](docs/en/change.md) · [Contribute](CONTRIBUTING.md)

<sub>MIT licence. An independent project, inspired by the Tamagotchi and by the current wave of pocket pets, and not affiliated with any brand that sells them. Libraries and fonts: [THIRD_PARTY.md](THIRD_PARTY.md).</sub>
