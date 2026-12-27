# Extras

← [All guides](README.md)

The same three, with a drawing of the wires, are [the last step of the manual](https://stargotchi-six.vercel.app/#/build/extras).

He looks for every sensor when he starts. Add one, restart him, type `status`, and it should be there. No settings to change.

**Unplug the battery and the USB before you solder.**

> [!WARNING]
> The closed body has room for one small board, up to 13 × 10 × 3 mm, in the top point, wrapped in polyimide (Kapton) tape. The usual motion and motor boards are bigger: they work with him open on the table, and don't fit inside yet. Never put a board, a bare joint or a wire end between the battery and the boards. A body with room for more would be a welcome pull request.

## Movement

*For the camera star; the AMOLED one already has it.* He already gets dizzy without this: when you shake him, he sees the whole room move. A **QMI8658** or **MPU6050** module, about $4, adds tilting, counts your steps and makes shaking work in the dark.

| Module | XIAO |
|---|---|
| VCC / 3V3 | 3V3 |
| GND | GND |
| SDA | D4 |
| SCL | D5 |

Solder thin wires to the top of the XIAO's pins. The display uses the same two data wires, and that's fine.

## Purring

A small vibration motor **module** with three pins, about $2. The module has the transistor a motor needs: never connect a bare motor to a pin.

| Module | Camera star | AMOLED star, 8-pin header |
|---|---|---|
| VCC | 3V3 | pin 3 (3V3) |
| GND | GND | pin 2 |
| IN | D2 | pin 6 (GPIO17) |

The usual module, about 20 × 15 × 5 mm, doesn't fit in the closed body yet. On the camera star that pin is also the display's memory card, so leave the slot empty. He may buzz for an instant when you switch him on.

## Cold

| | Camera star | AMOLED star |
|---|---|---|
| Sensor | **SHT40** module, about $5 | **DS18B20**, about $2 with a 4.7 kΩ resistor |
| Power | 3V3 and GND | header pins 3 and 2 |
| Data | SDA to D4, SCL to D5 | data to pin 7 (GPIO18), resistor between data and 3V3 |

Stick it in the top point, away from the battery. Then compare with a real thermometer and fix the difference with `set tempoffset`.

## Ideas nobody has done yet

- A speaker on the AMOLED: the board has the amplifier and a plug, the code is missing.
- Growing up: a personality that drifts with how you treat him.
- A solar back, a charging stand, a hat. The body is a formula: [change it](change.md#the-body).

If you make one, open a pull request with a photo.
