# Troubleshooting

← [All guides](README.md)

Start with `hw` in the [console](install.md#the-console), or the *Check the parts* button on [the install page](https://stargotchi-six.vercel.app/#/install): it says which parts answer.

| What happens | Look at |
|---|---|
| Black screen, `status` answers | KE switch on ON, power switch on, board plugged in the right way round and all the way |
| Black screen, no answer | A cable that only charges. Try another, then hold BOOT and plug it in again |
| Colours swapped or negative | You chose the wrong build when installing |
| Picture sideways | `set rotate 1`, `2` or `3` |
| `camera not found` | The camera cable: latch closed, contacts on the right side, fully in |
| He sees me badly | Light on your face, half a metre to a metre away. He looks for one hand at a time, so hold the sign for a second |
| He looks away from me | The camera is mounted upside down. Turn it |
| `touch not found` | Push the board fully into the screen |
| `motion not found` | Normal on the camera star without the [extra](extras.md#movement). He still feels shaking through the camera |
| He is dizzy all the time | With a motion sensor, `set shake 1.2`. Without one, something is moving in front of the camera all the time |
| The star doesn't close | Boards and batteries vary. Measure what goes inside and set that depth on [the body page](https://stargotchi-six.vercel.app/#/shell) |
| The screen is loose, or doesn't go in | Change the hole for the screen on the same page, 0.2 mm at a time, and print only the ring until it fits |
| He never sleeps | A noisy room: `set loud 0.8` |
| Two stars ignore each other | Is the little antenna clipped onto the board? Then bring them together, check `meet on` on both. They greet once every ten minutes |
| `ERR that code has a typo in it` | Copy it again. |
| `battery unknown` | KE switch on ON |
| The app doesn't find him | Bluetooth on, Chrome or Edge, and `phone on` in the console. On iPhone it can't be done |
| The app asks for the digits again | He forgets the oldest phone when a fifth one arrives, and all of them after `defaults` |
| He says he is charging and he isn't | On the camera star that is a guess from the voltage. Tell us what `status` says |
| He ignores my face while he charges | On purpose: he rests the camera so the battery stays cooler. Unplug him. If he woke up nearly flat he does it too, for a minute, until he is sure there's no cable |
| He warms up | Some warmth while charging or with the camera on is expected. If you can't keep a finger on him, unplug him and look for a short |

Still stuck? Open an issue with a photo and the whole output of `status` and `hw`.
