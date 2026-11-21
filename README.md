# Strudel

Hard techno & trance tracks made by coding in [Strudel](https://strudel.cc).

## How to play a track

1. Open https://strudel.cc
2. Paste the contents of a file from `tracks/` into the editor
3. Press **Ctrl+Enter** to play/update, **Ctrl+.** to stop
4. Drag the inline sliders while it runs

## Tracks

| File | BPM | Key | Notes |
|------|-----|-----|-------|
| `tracks/01_hard_techno.js` | 155 | C minor | 909 kick, rumble bass, acid, supersaw stabs |
| `tracks/02_roller.js` | 152 | C minor | Drum on/off panel, 6 basslines, 3 switchable synths, sidechain |
| `tracks/03_warehouse.js` | 158 | F minor | Everything from 02 + MODE slider: drop / breakdown / pre-drop build |
| `tracks/04_overtone.js` | 140 | A (just intonation) | Oscillators only. Harmonic-series arps, overtone/undertone (major/minor) switch, JI to piano-tuning slider, comma pump |
| `tracks/05_polymeter.js` | 148 | A minor pentatonic | Oscillators only. 3/4/5-step arp lanes (realign every 60 steps), scale tension switch, euclid pluck |
| `tracks/06_screech.js` | 150 | F phrygian | Oscillators only. Dark screech: 28 Hz twin-osc beating, b2/tritone voice, ladder scream, FM metal, vowels, MODE drop/breakdown/build |
| `tracks/07_reverse.js` | 150 | G | Oscillators only. Kick + reverse bass only: 4-layer tuned kick (click/punch/tail/sub), reverse bass with pitch scoop, filter swell and air |

## Slider conventions

- `slider(x, 0, 1, 1)` = on/off switch
- `slider(x, 0, N, 1)` = picks a pattern or sound from a list (see the comment next to it)
- everything else = a normal knob

## Theory

- `docs/sound-math.md`: consonance, roughness per waveform, just intonation vs 12-TET, melody and rhythm rules
- `tools/roughness.py`: the script that computes the roughness tables (`python tools/roughness.py`)
