# Change him

← [All guides](README.md)

From easiest to deepest. Stop wherever you're happy.

## Without code

Looks, traits, reactions and name all live in the [pet page](https://tobiager.github.io/stargotchi/#/studio). Sensitivity lives in the [console](install.md#tune-him-to-your-life).

## The body

On [the body page](https://tobiager.github.io/stargotchi/#/shell) you choose one of 22 shapes, draw your own, trace a picture or use an emoji. You also choose the size, engrave a name and type the measurements of your parts. It gives you the files to print, and a link that carries the body to somebody else.

To add a shape for everybody, open [`web/js/bodies.js`](../../web/js/bodies.js). Each one is a line made of discs, ovals and boxes, in millimetres, with the screen in the middle. This is the bear, a head and two ears:

```js
bear: { f: join(3, oval(0, -2, 36, 33.5), pair(disc(25.5, 25, 11.5))) },
```

You only draw the outline. [`shell.js`](../../web/js/shell.js) turns it into two halves with room for everything. Then:

```bash
node tools/check_bodies.mjs 0.8 bear      # closed, in one piece, and the parts go in
node tools/make_web_star.mjs              # draws it for the crowd on the home page
```

Put its name in `NAMES`, in [`web/js/maker.js`](../../web/js/maker.js). To write the files from a terminal:

```bash
npm install                                             # once
node tools/make_shell.mjs mine board=camera shape=cat size=1.2 text=LUNA depth=20.5
```

## A new eye shape

A shape is one line in `profileAt()`, in [`core/src/render.cpp`](../../core/src/render.cpp). For each height `v`, from -1 at the top to 1 at the bottom, you say how wide the eye is. This turns `hex` into a bell:

```cpp
case PF_HEX: w = v < 0.7f ? 0.35f + 0.5f * powf((v + 1) / 1.7f, 2) : 1; break;
```

Then rebuild the site and look at it. The boards use the same file.

```bash
pip install ziglang
tools/build_web.sh          # makes web/stargotchi.wasm
tools/test.sh               # checks that nothing broke
```

Change its name in `core/src/pet.cpp`, in `web/js/engine.js` and, for Spanish, in `web/js/studio.js`.

Patterns are in `rowEye()`, hats in `addHead()`, glasses, brows and cheeks in `addWear()`, mouths in `addMouth()` and the sixteen resting looks in the `LOOK` table, all in the same file. To see every value of one gene at once:

```bash
g++ -O2 -std=c++17 -Icore/include tools/sheet.cpp core/src/*.cpp -o build/sheet
build/sheet head heads.ppm        # or shape, pupil, finish, lid, wear, mouth, rolls…
```

## A new reaction

1. In [`core/src/pet.cpp`](../../core/src/pet.cpp), find `Pet::pose` and the `case` you want to replace.
2. Set where things should go, and the springs do the rest: `t_[P_SMILE] = 1` smiles, `t_[P_Y] = sinf(T * 6) * 8` bobs, `t_[P_ROLL]` tilts his head, `emit(PK_HEART, ...)` throws hearts.
3. Its length is in the `LENGTH` table, its name in the `reactionName` line, `web/js/engine.js` and `web/js/studio.js`.

There are sixteen shapes, pupils, extras and reactions, and all the slots are taken. Replace one, or widen the DNA and raise `DNA_VERSION`, knowing that old codes will stop working.

## A new hand sign

The camera model on the star also knows `three`, `four`, `ok` and `call`. The table that turns signs into events is at the top of [`firmware/main/vision.cpp`](../../firmware/main/vision.cpp).

## Another board

Add its pins to [`firmware/main/board.h`](../../firmware/main/board.h), a choice in `Kconfig.projbuild` and a `sdkconfig.board.yours`. Any round GC9A01 or CO5300 screen works as it is.

## Your own version, published

1. Fork the project and change `REPO` in `web/js/lang.js` to yours.
2. In GitHub, *Settings → Pages → Source: GitHub Actions*.
3. Push. The site goes up, and when you publish a release the installer appears on it with your firmware.
