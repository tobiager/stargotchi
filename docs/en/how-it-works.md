# How it works

← [All guides](README.md)

```mermaid
flowchart LR
  A[camera, touch, mic,<br>motion, cold] --> S[Senses]
  B[another star] -->|DNA over Bluetooth| S
  H[your phone] <-->|signed, over Bluetooth| S
  S --> P[Pet<br>mood, reactions, springs]
  D[DNA<br>26 bytes] --> P
  P --> R[Renderer<br>one row at a time]
  R --> W[canvas in the browser]
  R --> L[round screen]
```

**One engine.** Everything in `core/` is plain C++17 with no operating system, no hardware and no memory allocation. The site compiles it to WebAssembly, 132 KB, and the boards compile the same files. There is nothing to keep in step by hand.

**Senses.** `firmware/main/sensors.cpp` fills one small struct thirty times a second. Sound is a number: how many decibels the last instant was above the room. Tilt is measured against how he usually hangs, so a star on a bag still falls asleep.

**Feelings.** Every event has a reaction in his DNA. Traits bend the rules: a brave one jumps less, a hot-headed one gets angry after fewer pokes, a sleepy one dozes sooner.

**Movement.** He never jumps from one pose to another. Sixteen values, such as where he looks or how much he smiles, are springs that chase a target.

**Drawing.** An eye is an oval, cut by eyelids that are straight lines with a slope, so for each row it's enough to know where it starts and where it ends. Each row is sampled four times for smooth edges. Rows go to the screen in thin strips, so he never needs a full picture in memory, and only the rows he covers are sent.

**Seeing.** Espressif's models find the closest face, then a hand, then what the hand is doing. All on the chip.

**The battery.** The AMOLED board has a chip that measures the charge and says when the cable is in. The camera board only gives a voltage, so he works the rest out: a sudden jump means somebody plugged him in, and a flat line at the top means he is full. If he wakes up nearly flat he can't have seen the jump, so he behaves as if he were charging until the voltage says otherwise, and a voltage that climbs for minutes on end can only be a charger: [`power.h`](../../core/include/stargotchi/power.h). Either way he fills up like a glass, from red to green, in [`core/src/render.cpp`](../../core/src/render.cpp).

**Keeping cool.** A lithium battery must not be charged hot, and his brain sits right in front of it. So while he charges, or if the chip passes 75 °C, he turns the camera off, stops looking for other stars and dims the screen. Your phone can still talk to him. He goes back to normal when he is full or you unplug him. The rule is in [`cool.h`](../../core/include/stargotchi/cool.h). That is all a program can do: the charger on the camera star's screen has no way to feel the battery's temperature, so nothing stops the charge if it gets too hot. That's why the manual asks for between 5 and 25 °C, and for somebody nearby.

**Day and night.** The camera picture has an average brightness. When it stays dark his pupils open and he dozes sooner, and he squints when the light comes back.

**Upside down.** He learns which way he usually hangs, and sulks once if you turn him over.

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

Stars don't pair or connect to each other, and nothing received is ever stored as his own. The only thing kept is a number for each star met, so he can count friends.

## Your phone

The app sends the same words you would type in the console, over a Bluetooth connection. Anybody can connect, but nobody is listened to until they prove they are yours:

1. You touch his face, and for a minute he agrees to meet a new phone.
2. The phone and the star agree on a secret (ECDH, on the P-256 curve) that never travels through the air. Both turn it into six digits. He shows his, you type them, and a phone in the middle would get different ones.
3. From then on each side proves it knows the secret with a fresh random number every time (HMAC-SHA256). The phone keeps its half in a place the website itself can't read back.

The star's side is [`firmware/main/phone.cpp`](../../firmware/main/phone.cpp) and the phone's is [`web/js/air.js`](../../web/js/air.js). What they say after that isn't encrypted: somebody next to you with radio equipment could read his name, his mood and his steps.

**Privacy.** Anyone nearby with a Bluetooth scanner can see that a star is there and read its DNA. Until you link a phone his address changes every time he restarts; after that it stays, so the phone can find him again. `meet off` and `phone off` keep him quiet. Pictures and sound never leave the chip, and he has no Wi-Fi.
