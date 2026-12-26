# Install and tune

← [All guides](README.md)

## The easy way

Open [the install page](https://stargotchi-six.vercel.app/#/install) in Chrome or Edge on a computer and press the button. It appears there once the project has published a version. Updating keeps his looks, his name, his friends and his steps.

## From the code

You need [ESP-IDF 5.5](https://docs.espressif.com/projects/esp-idf/en/v5.5/esp32s3/get-started/index.html). Open its terminal in this project and run:

```bash
cd firmware
./build.sh camera flash      # or: amoled
```

The first build downloads the camera and vision libraries, so it takes a while. On Windows, run the script from Git Bash with ESP-IDF loaded, or type the `idf.py` line that is inside it.

**He won't take the program?** Hold BOOT, press and release RESET (or plug in the cable while holding BOOT), let go, and try again.

## Give him his looks

The first time he wakes up he rolls his own. To give him the one you designed:

- on [his page](https://stargotchi-six.vercel.app/#/studio), *Take him home* → *Send over USB*, or
- link him to [the app](https://stargotchi-six.vercel.app/#/app) and send it through the air, or
- open any serial monitor at 115200 and type `dna` and the code.

## The app

[The app](https://stargotchi-six.vercel.app/#/app) is the same website, installed on your phone. It shows his battery, his mood and his steps, and dresses him without a cable.

1. Open it in Chrome on an Android phone or a computer, press **Connect my star** and choose him from the list.
2. **Touch his face.** Nobody can link him without having him in their hand.
3. He shows six digits. Type them in, and that phone is his from then on. He trusts up to four.

On an iPhone you can install it and use everything else, but Safari doesn't let websites use Bluetooth, so changing him takes a computer and a cable. To make him forget every phone type `phones forget`; to stop him from listening, `phone off`.

## The console

There is one [on the website](https://stargotchi-six.vercel.app/#/install/console), with a button that checks the parts. No star yet? **Try it without a star** answers like a real one. Any serial monitor at 115200 works too.

| Type | What it does |
|---|---|
| `status` | mood, code, and what every sensor reads |
| `dna <code>` | gives him the looks and character from the editor |
| `roll` | a surprise |
| `name Tito` | up to 16 letters |
| `look 1234` | gives him that face from [the gallery](https://stargotchi-six.vercel.app/#/eyes) |
| `do party` | any reaction, by name |
| `fx galaxy` | any rare effect, by name |
| `demo` | everything he can do, one after another |
| `hw` | checks every part and says which ones answer |
| `pretend temp -5` / `sound 0.9` / `walk 20` / `off` | makes up a sense, to see what he does |
| `pretend battery 30` / `cable` | the same, for the battery and the charger |
| `battery` | fills his screen up to the level he has left |
| `steps` | how far he has walked with you |
| `phones` / `phones forget` | how many phones he trusts, or none |
| `camera off` / `meet off` / `motor off` / `phone off` | switches a sense off until you turn it back on |
| `defaults` | forgets everything and starts again |

## Tune him to your life

Type `status` a few times while you do the thing you want him to notice.

| Type | Default | Change it when |
|---|---|---|
| `set loud 0.55` | 0.1 to 1 | he jumps at nothing (raise it) or ignores your shouting (lower it) |
| `set shake 0.75` | in g | walking makes him dizzy (raise it). Only with a motion sensor |
| `set cold 10` | °C | you live somewhere colder or warmer |
| `set tempoffset -3` | °C | his thermometer reads high, which is normal next to a battery |
| `set doze 30`, `set sleep 75` | seconds | he falls asleep too soon. His character stretches or shortens these |
| `set bright 90` | 5 to 100 | you want more battery |
| `set rotate 1` | quarter turns | the picture is sideways |
| `set imurotate 1` | quarter turns | he looks the wrong way when you tilt him |

Everything is saved at once.
