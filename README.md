# Reloop Buddy mapping for Mixxx

A controller mapping for using the [Reloop Buddy](https://www.reloop.com/reloop-buddy)
with [Mixxx](https://mixxx.org). It makes the Buddy behave as closely as possible
to the way it works with Algoriddim djay.

This project is based on
[mixxx.controller.reloopBuddy](https://github.com/Andymann/mixxx.controller.reloopBuddy)
by Andymann ("Crocodile Andy"). See [Credits](#credits).

## Requirements

- Reloop Buddy
- Mixxx 2.5 (tested on Linux; newer versions have not been tested yet)

## Installation

1. Download these two files:
   - `Reloop-Buddy.midi.xml`
   - `Reloop-Buddy.scripts.js`
2. In Mixxx, open **Preferences → Controllers** and click
   **Open User Mapping Folder**. Copy both files into that folder.
3. Connect the Buddy and restart Mixxx.
4. In **Preferences → Controllers**, select the Buddy, enable it and choose the
   mapping **Reloop Buddy**.

When updating, always replace both files and restart Mixxx.

### Installing with Task or Make (Linux)

If you have cloned this repository, [Task](https://taskfile.dev) or `make` can
copy both files into your Mixxx user folder for you:

```sh
task install
# or
make install
```

Both also offer `pack`, which puts the two files into
`reloop_mixxx_mapping.7z` (requires `7z`), and `clean`, which deletes that
archive.

The files are copied into each of these folders that belongs to an existing Mixxx
installation, so start Mixxx at least once before:

- `~/.mixxx` (native package, or Flatpak with access to your home folder)
- `~/.var/app/org.mixxx.Mixxx/.mixxx` (Flatpak without that access)

## Controls

### Decks

| Control | Function |
|---|---|
| PLAY | Play / pause |
| CUE, deck playing | Stop and return to the cue point |
| CUE, deck paused | Set the cue point here |
| CUE held at the cue point | Play while held; press PLAY to keep playing |
| SYNC | Match tempo and beats with the other deck, press again to turn off |
| Jog wheel | Touch the top to scratch, otherwise pitch bend |
| SHIFT + jog wheel | Move through the track |
| Loop encoder | Press: loop on/off, turn: halve/double the loop size |
| SHIFT + loop encoder | Change the star rating of the track |

SYNC needs tracks that have been analyzed and have a beatgrid. It also turns on
quantize for the deck and restores the previous setting when you turn it off.
After syncing, the pitch fader takes effect again once it passes the current tempo.

### Pads

Hold **MODE** and press a pad to choose what the pads do. You can also tap MODE
and press the pad within 5 seconds. Loading a track switches back to hot cues.

| MODE + pad | Mode | Pads 1–8 |
|---|---|---|
| 1 | Hot cue | Set a hot cue, or jump to it and keep playing. SHIFT + pad deletes it. |
| 2 | Auto loop | Loop of 1/16 to 8 beats, with SHIFT 1/4 to 32 beats |
| 3 | Touch FX | Play an effect on this deck while the pad is held |
| 4 | Sampler | Play sampler 1–8, SHIFT + pad stops it |
| 6 | Bounce loop | Like auto loop, but only while the pad is held |

### Mixer and effects

| Control | Function |
|---|---|
| HIGH / LOW | Equalizer |
| FILTER | Strength of the effect on this deck |
| FX SELECT | Previous/next effect for both decks |
| FX PARAM | Strength of the effect on both decks |
| FX switch | ON: effect stays on, HOLD: effect is on while held (one switch per deck) |
| Main volume | Main output gain, unity gain in the center position |
| Headphone volume | Headphone gain, unity gain in the center position |
| Headphone mix | Balance between cue and main signal in the headphones |

The effects are Mixxx' **quick effects**. FILTER and FX PARAM can only be heard
while the FX switch is on or a Touch FX pad is held.

You can choose and sort the quick effect presets in the Mixxx preferences. Touch
FX uses the first eight presets after `---`.

### Library

| Control | Function |
|---|---|
| Browse encoder | Scroll, faster with SHIFT |
| Press the browse encoder | Move the focus to another part of the library |
| LOAD | Load the selected track and turn on headphone cueing for the deck |

## Limitations

- Only decks 1 and 2 are supported.
- **Neural Mix** (MODE + pad 7) and **Looper** (MODE + pad 8) have no equivalent
  in Mixxx 2.5.
- **Slicer** (MODE + pad 5) is not implemented.
- Touch FX uses the effects of Mixxx, not those of djay.
- There is no control for the mid EQ band, because the Buddy has no knob for it.

## Troubleshooting

Start Mixxx from a terminal with `--controller-debug`:

```sh
mixxx --controller-debug
# Flatpak:
flatpak run org.mixxx.Mixxx --controller-debug
```

The log then shows the version of the mapping (`Reloop Buddy mapping version …`)
and every message from the Buddy (`incoming: …`). Please include both when you
report a problem.

## Credits

- **[Andymann](https://github.com/Andymann)** ("Crocodile Andy") created the
  original [Reloop Buddy mapping](https://github.com/Andymann/mixxx.controller.reloopBuddy)
  that this project is based on.
- **DJ Phatso** wrote the Mixxx script for the Hercules DJControl Starlight, which
  the original mapping was derived from.

This is an unofficial project. It is not affiliated with Reloop, Algoriddim or the
Mixxx project. All product names belong to their respective owners.
