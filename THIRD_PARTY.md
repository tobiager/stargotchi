# Other people's work in this repo

| What | From | Licence |
|---|---|---|
| The way eyes are drawn, 50 of the 80 palettes, 20 of the 24 looks, 10 of the 16 things to wear, most of the 22 rare effects and the step counter. Ported to C++ and extended, in `core/src/looks.cpp`, `core/src/render.cpp`, `core/src/pet.cpp`, `core/include/stargotchi/looks.h`, `core/include/stargotchi/steps.h` and `web/stargotchi.wasm` | [starboy-diy](https://github.com/nadellasripad11/starboy-diy), Sripad Nadella | MIT, below |
| Face, hand and gesture models, fetched when the firmware is built | [esp-dl](https://github.com/espressif/esp-dl), Espressif | MIT |
| Camera and display drivers, fetched when the firmware is built | [esp32-camera](https://github.com/espressif/esp32-camera), [esp-bsp](https://github.com/espressif/esp-bsp), [esp-iot-solution](https://github.com/espressif/esp-iot-solution), Espressif | Apache-2.0 |
| Start-up values for the ES7210 microphone chip, in `firmware/main/sensors.cpp` | [es7210](https://github.com/espressif/esp-bsp/tree/master/components/es7210), Espressif | Apache-2.0 |
| 3D on the website, in `web/vendor/three.js` | [three.js](https://github.com/mrdoob/three.js) | MIT, below |
| Animation on the website, in `web/vendor/motion.js` | [GSAP](https://gsap.com) 3.15 with ScrollTrigger and SplitText, GreenSock | [GSAP standard licence](https://gsap.com/standard-license): free to use, but not an open-source licence |
| Smooth scrolling, in `web/vendor/motion.js` | [Lenis](https://github.com/darkroomengineering/lenis), darkroom.engineering | MIT, below |
| Vision in the browser, loaded only if you switch the camera on. Pinned to 0.10.21: newer versions send usage metrics to Google | [MediaPipe](https://github.com/google-ai-edge/mediapipe), Google | Apache-2.0 |
| Installer in the browser, in `web/vendor/installer/`, version 10.5.2 | [ESP Web Tools](https://github.com/esphome/esp-web-tools) | [Apache-2.0](web/vendor/installer/LICENSE.txt) |
| Anybody, Instrument Sans, Martian Mono, in `web/fonts/` | The Anybody, Instrument Sans and Martian Mono project authors | [OFL 1.1](web/fonts/LICENSES.txt) |

## starboy-diy

```
MIT License

Copyright (c) 2026 Sripad Nadella

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Lenis

```
The MIT License

Copyright (c) 2024 darkroom.engineering

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## three.js

```
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```
