# Help him grow

[Español](CONTRIBUTING.es.md)

You don't need to know electronics, or how to code. Pick a size:

| Time | What | Where |
|---|---|---|
| **2 minutes** | Put your star on the wall | [The family page](https://stargotchi-six.vercel.app/#/people) writes the file for you |
| **5 minutes** | Fix a typo or a sentence that reads badly | The pencil on any file, right here on GitHub |
| **15 minutes** | A new palette for his eyes | [One line of a table](docs/en/change.md#a-new-look-palette-or-thing-to-wear) |
| **An hour** | A new body | [One line made of circles and boxes](docs/en/change.md#the-body) |
| **An evening** | A hat, a pattern, a rare effect | [`core/src/render.cpp`](docs/en/change.md#a-new-look-palette-or-thing-to-wear) |
| **A weekend** | **Build one and tell us** | [The manual](https://stargotchi-six.vercel.app/#/build). This is the most useful thing anybody can do right now |

## Jobs waiting for somebody

- **The first real one.** The program compiles and the pieces fit on a computer. Nobody has held one yet.
- **The first print.** Even only [the ring](hardware/stl/camera_fit.stl), with your printer and your material: did the screen go in?
- **A voice.** The AMOLED board has an amplifier and a plug for a speaker. The code is missing.
- **More signs.** The model that reads hands knows nine. One he doesn't know has to be trained, with [ESP-DL](https://github.com/espressif/esp-dl).
- **Growing up.** A character that drifts with how you treat him.
- **Another language.** Texts live next to each other in `web/js`, as `t("English", "Español")`. A third one needs a bit of thought: open an issue first.
- **Another board.** Any round GC9A01 or CO5300 screen is [close to working](docs/en/change.md#another-board).
- **A charging stand, a solar back, a strap.**

Want one? Open an issue saying so, so two people don't make the same thing.

## Working on it

The website has no build step:

```bash
git clone https://github.com/tobiager/stargotchi && cd stargotchi
npm start                    # http://localhost:8080
```

Before you send it, run what matches what you touched. The robot runs all of it anyway.

| You touched | Run |
|---|---|
| anything on the site or the guides | `python3 tools/check_site.py` |
| `core/` | `tools/test.sh`, then `tools/build_web.sh` and commit `web/stargotchi.wasm` |
| `web/js/bodies.js` | `node tools/check_bodies.mjs` and `node tools/make_web_star.mjs` |
| `web/js/steps.js` or `parts.js` | `node tools/make_docs.mjs`, and if a step works differently now, its film: `python3 tools/film.py manual /tmp/films camera/heart` |
| `community/` | `node tools/make_site.mjs check` |
| `firmware/` | `firmware/build.sh camera` and `firmware/build.sh amoled` |

Texts go in English and Spanish, side by side. If you only speak one, write that one and say so. If you adapted somebody else's code, add its notice to [THIRD_PARTY.md](THIRD_PARTY.md).

Small pull requests are merged faster than big ones. [How we treat each other](CODE_OF_CONDUCT.md).
