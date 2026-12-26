# How it works

← [All guides](README.md)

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

**One engine.** Everything in `core/` is plain C++17 with no operating system, no hardware and no memory allocation. The site compiles it to WebAssembly, 118 KB, and the boards compile the same files. There is nothing to keep in step by hand.

**Senses.** `firmware/main/sensors.cpp` fills one small struct thirty times a second. Sound is a number: how many decibels the last instant was above the room. Tilt is measured against how he usually hangs, so a star on a bag still falls asleep.

**Feelings.** Every event has a reaction in his DNA. Traits bend the rules: a brave one jumps less, a hot-headed one gets angry after fewer pokes, a sleepy one dozes sooner.

**Movement.** He never jumps from one pose to another. Sixteen values, such as where he looks or how much he smiles, are springs that chase a target.

**Drawing.** An eye is an oval, cut by eyelids that are straight lines with a slope, so for each row it's enough to know where it starts and where it ends. Each row is sampled four times for smooth edges. Rows go to the screen in thin strips, so he never needs a full picture in memory, and only the rows he covers are sent.

**Seeing.** Espressif's models find the closest face, then a hand, then what the hand is doing. All on the chip.

**Feeling a shake with no motion sensor.** The same picture is cut into 64 squares. If nearly all of them change at once, several times in a row, the world isn't moving: he is. Somebody walking past only changes some of them, and a lamp only changes them once. It is 40 lines in [`core/include/stargotchi/shake.h`](../../core/include/stargotchi/shake.h), with tests.

**Counting steps.** A step is a bounce after a dip, and none count until six come in a steady rhythm, so fidgeting never adds up to a walk. It needs the motion sensor. [`core/include/stargotchi/steps.h`](../../core/include/stargotchi/steps.h).

**The body.** [`web/js/shell.js`](../../web/js/shell.js) is a formula: for any point in space it says how far the plastic is. The website turns it into the body you see and into the file you print, and `npm run shell` writes the ones in `hardware/stl`.

**Why it looks inflated.** Because it is: the front solves the equation of a stretched skin with air behind it (Poisson's) over the outline, and that gives the height at each point. A balloon has no flat faces, which is what makes chrome look good, and it prints standing on its open side.

**Any shape works.** The outline is a line, and it doesn't matter who drew it. The formula tries thousands of spots inside it and puts the four screws and the microphone holes where there is most room, away from the battery and the cable. If the outline is too tight around the screen, the camera or a screw, it bulges there and nowhere else. `tools/check_bodies.mjs` builds 48 of them, some of them deliberately absurd, and measures the air around each part and the thinnest wall.

## DNA

26 bytes: 195 bits that say who he is, and a checksum that catches typos. Written in base 32 without I, L, O and U, it becomes 42 letters.

| Bits | What |
|---|---|
| 4 | version |
| 24 | the eyes: palette, look, pupils, pattern, the light in them, whether the right pupil has another colour |
| 19 | what he wears: on his eyes, on his head, eyebrows, cheeks, mouth |
| 60 | five colours of your own, for when no palette will do |
| 20 | size, distance, tilt, height, pupils |
| 24 | traits |
| 48 | the reaction to each event |

He is born with one of 30,720 looks, from 80 palettes, 24 faces and 16 things to wear, and sometimes with a mouth. Common ones come up more often than rare ones; how rare he turned out is worked out from the same tables, in [`core/src/dna.cpp`](../../core/src/dna.cpp). Mixing by hand there are over a trillion, before choosing colours.

## Meeting

Each star repeats a 31-byte Bluetooth advertisement, the most that fits: a marker, `S` and its DNA. It listens for others about 6% of the time. If one is within roughly arm's length, they greet, swap faces for a quarter of a minute, and each keeps a touch of the other's colour for ten minutes.

There is no pairing and no connection, and nothing received is ever stored as his own. The only thing kept is a number for each star met, so he can count friends.

**Privacy.** Anyone nearby with a Bluetooth scanner can see that a star is there and read its DNA. The address changes every time he restarts, but the DNA doesn't. Turn it off with `meet off`. Pictures and sound never leave the chip, and he has no Wi-Fi.
