# Change him

← [All guides](README.md)

From easiest to deepest. Stop wherever you're happy.

## Without code

Looks, traits, reactions and name all live in the [pet page](https://stargotchi-six.vercel.app/#/studio). Sensitivity lives in the [console](install.md#tune-him-to-your-life).

## The body

On [the body page](https://stargotchi-six.vercel.app/#/shell) you choose one of six shapes, draw your own, trace a picture or use an emoji. You also choose the size, engrave a name and type the measurements of your parts. It gives you the files to print, and a link that carries the body to somebody else.

To add a shape for everybody, open [`web/js/bodies.js`](../../web/js/bodies.js). Each one is a line made of discs, ovals and boxes, in millimetres, with the screen in the middle. This is a bear, a head and two ears:

```js
bear: { f: join(3, oval(0, -2, 36, 33.5), pair(disc(25.5, 25, 11.5))) },
```

You only draw the outline. [`shell.js`](../../web/js/shell.js) blows it up like a balloon and turns it into two halves with room for everything. Then:

```bash
node tools/check_bodies.mjs 0.8 bear      # closed, in one piece, and the parts go in
node tools/make_web_star.mjs              # computes it for the website (npm install first)
```

Put its name in `NAMES`, in [`web/js/maker.js`](../../web/js/maker.js) and [`web/js/shelf.js`](../../web/js/shelf.js). To write the files from a terminal:

```bash
npm install                                             # once
node tools/make_shell.mjs mine board=camera shape=cat size=1.2 text=LUNA depth=20.5
node tools/make_shell.mjs steel board=camera metal=true     # hollow, to order in metal
```

## A new look, palette or thing to wear

The gallery lives in [`core/src/looks.cpp`](../../core/src/looks.cpp), as tables anybody can read. A palette is one line: name, body, light side, left pupil, right pupil, pattern and how rare it is, from 0 to 3.

```cpp
{"mint", 0x3DF2B0, 0xB8FFE4, 0x03130D, 0x03130D, FI_GLOW, 0},
```

A look says how the eyelids rest and where the pupils sit: `FACES`, in the same file. Everything is measured in eye radii, so it works on any screen.

Then rebuild the site and look at it. The boards use the same files.

```bash
pip install ziglang
tools/build_web.sh          # makes web/stargotchi.wasm
tools/test.sh               # checks that nothing broke, rarities included
```

Patterns are in `rowEye()`, hats in `addHead()`, glasses, brows and cheeks in `addWear()`, mouths in `addMouth()` and rare effects in `addFx()`, all in [`core/src/render.cpp`](../../core/src/render.cpp). Names in Spanish go in [`web/js/names.js`](../../web/js/names.js). To see every value of one gene at once:

```bash
g++ -O2 -std=c++17 -Icore/include tools/sheet.cpp core/src/*.cpp -o build/sheet
build/sheet head heads.ppm        # or palette, face, pupil, finish, wear, mouth, effects, looks…
```

## A new reaction

1. In [`core/src/pet.cpp`](../../core/src/pet.cpp), find `Pet::pose` and the `case` you want to replace.
2. Set where things should go, and the springs do the rest: `t_[P_SMILE] = 1` smiles, `t_[P_Y] = sinf(T * 6) * 8` bobs, `t_[P_ROLL]` tilts his head, `emit(PK_HEART, ...)` throws hearts.
3. Its length is in the `LENGTH` table, its name in the `reactionName` line, `web/js/engine.js` and `web/js/studio.js`.

There are sixteen reactions, and all the slots are taken. Rare effects have no such limit: add yours to the `Fx` list. Replace one, or widen the DNA and raise `DNA_VERSION`, knowing that old codes will stop working.

## A new hand sign

He knows nine: thumbs up, thumbs down, V, open palm, one finger, OK, call me, three and four. The table that turns signs into events is at the top of [`firmware/main/vision.cpp`](../../firmware/main/vision.cpp). A sign outside those nine needs a new model: [ESP-DL](https://github.com/espressif/esp-dl) is where to start.

## Another board

Add its pins to [`firmware/main/board.h`](../../firmware/main/board.h), a choice in `Kconfig.projbuild` and a `sdkconfig.board.yours`. Any round GC9A01 or CO5300 screen works as it is.

## Your own version, published

1. Fork the project and change `REPO` in `web/js/lang.js` to yours, and `SG_REPO` in Vercel's settings to `you/your-fork`.
2. Import it in [Vercel](https://vercel.com/new) and press *Deploy*. [`vercel.json`](../../vercel.json) already says everything it needs. Any other host works too: run `node tools/make_site.mjs firmware` and upload the `web` folder.
3. Publish a release on GitHub. The robot builds both programs and attaches them, and the next deploy puts them on the install page.
