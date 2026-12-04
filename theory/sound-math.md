# Sound math: why some arps sound good

Working notes behind the tracks, from 04 (tuning) to 10 (deep garage). The roughness numbers come from
`tools/roughness.py`: the Plomp–Levelt (1965) roughness curve, using Sethares' (1993) formula,
summed over every pair of partials.

## 1. Pitch is ratios, not notes

The ear judges two notes by the **ratio** of their frequencies. Every
oscillator except a pure sine contains a stack of partials at f, 2f, 3f, 4f…
(the harmonic series). Two notes sound smooth when their partials **land on
the same frequencies**, and that happens when the ratio uses small whole
numbers.

| Interval | Pure ratio | Cents (pure) | Piano (12-TET) | Error |
|---|---|---|---|---|
| Octave | 2:1 | 1200 | 1200 | 0 |
| Fifth | 3:2 | 702.0 | 700 | −2.0 |
| Fourth | 4:3 | 498.0 | 500 | +2.0 |
| Major third | 5:4 | 386.3 | 400 | **+13.7** |
| Minor third | 6:5 | 315.6 | 300 | **−15.6** |
| Major sixth | 5:3 | 884.4 | 900 | +15.6 |
| Harmonic 7th | 7:4 | 968.8 | 1000 | **+31.2** (a piano can't play it) |
| Minor second | 16:15 | 111.7 | 100 | −11.7 |

**Rule:** the simpler the ratio (small p and q in p:q), the more consonant
the interval.

## 2. Roughness: where "ugly" comes from

When two partials are close but not equal, they beat. Beats slower than a
few Hz sound like a gentle wobble. Beats around 20–30 Hz sound **rough**:
roughness peaks at about ¼ of the ear's critical bandwidth. Beats much wider
than the critical band sound smooth again.

Added roughness at C4, from the computed table (higher = harsher):

| Interval | Saw (all harmonics) | Square (odd only) | Triangle | Sine |
|---|---|---|---|---|
| m2 16:15 | 0.267 | 0.202 | 0.178 | 0.176 |
| M2 9:8 | 0.225 | 0.178 | 0.168 | 0.167 |
| m3 6:5 | 0.155 | 0.118 | 0.113 | 0.113 |
| M3 5:4 | 0.117 | 0.085 | 0.081 | 0.080 |
| P4 4:3 | 0.076 | 0.050 | 0.043 | 0.042 |
| P5 3:2 | **0.032** | 0.018 | 0.011 | 0.010 |
| M6 5:3 | 0.059 | **0.004** | 0.002 | 0.002 |
| h7 7:4 | 0.081 | 0.016 | 0.002 | 0.001 |
| M7 15:8 | 0.126 | **0.007** | 0.001 | 0.000 |

What this teaches for arp sound design:

- **The timbre decides which intervals work.** A saw punishes anything
  except simple ratios, so give a saw arp roots, fifths, octaves and
  triads. A sine or triangle only cares about seconds, so it can leap
  around freely and sevenths and ninths stay sweet. That's why bell and
  pluck arps can be "jazzier" than supersaw arps.
- **Square waves have an inverted taste.** Because the even harmonics are
  missing, sixths and major sevenths come out smoother than thirds. Hollow,
  wide-interval arps suit a square.
- **Register matters.** On a saw, a major third rooted at 110 Hz is about
  4× rougher than the same third rooted at 440 Hz, and even a fifth gets
  rough rooted at 55 Hz. That's why **bass stays on the root/octave** and
  chords belong above about C3.

## 3. Piano tuning beats (12-TET vs pure)

Equal temperament spreads the 12 semitones evenly (each is 2^(1/12)), so
every key works the same. The price is that only octaves are pure. Beat
rates at A3 = 220 Hz:

- Fifth: 0.74 Hz (barely a wobble)
- Fourth: 0.99 Hz
- Major third: **8.73 Hz** (the shimmer you hear on piano thirds)
- Minor third: **11.9 Hz**
- Major sixth: 10.0 Hz

The harmonic series against piano keys:
h3 +2, h5 −14, h7 −31, h9 +4, h11 −49, h13 +41, h15 −12 cents.
Harmonics 7, 11 and 13 sit **between the keys**: that's the "alien"
flavour of the overtone scale.

## 4. Major and minor are mirror images

- **Overtones** 4:5:6 (multiplying up from one root) give a **major**
  triad.
- **Undertones** 1/4 : 1/5 : 1/6 (dividing down) give a **minor** triad
  (10:12:15).

The POLAR switch in track 04 flips every note between the two, so the same
arp pattern turns from bright to dark.

## 5. The comma: why pure tuning can't loop

Play I–vi–ii–V–I with every step a pure interval:
5/6 · 4/3 · 2/3 · 4/3 = **80/81**, so you land 21.5 cents flat. Each loop
drifts further. That is the syntonic comma, and it's the historical reason
equal temperament exists. Hear it in track 04: PROG = 3 with TEMPER = 0
drifts, and with TEMPER = 1 it doesn't.

## 6. Melody rules that come from how we listen

These are statistical tendencies found across a lot of music, mostly from
David Huron's research (Huron, *Sweet Anticipation*, 2006; von Hippel &
Huron, 2000):

1. **Pitch proximity.** Most steps are small. Small steps let the ear track
   the line as one voice.
2. **Leap, then step back (gap-fill).** After a big leap, turn around and
   move by step.
3. **Repetition plus variation.** Repeat a motif, then shift it (a
   sequence: the same shape a step higher). The brain rewards predictions
   that come true, and a little surprise keeps it interesting.
4. **Pedal point.** Bouncing off a fixed note gives stability under a
   moving line (the trance-gate pattern).
5. **Tension wants release.** Rough intervals (seconds, tritones) pull
   towards smooth ones. Pentatonic has no semitones and no tritone, so
   nothing can clash, which is why any pentatonic combination "works".

## 7. Rhythm is slow pitch

- A 3:2 polyrhythm sped up to 220 Hz vs 330 Hz **is** a perfect fifth.
  Rhythm ratios feel stable or tense for the same reason pitch ratios do.
- **Euclidean rhythms** (Toussaint, 2005) spread K hits over N steps as
  evenly as possible. E(3,8) is the tresillo, E(5,8) the cinquillo, and
  E(7,16) is found everywhere in techno grooves.
- **Polymeter:** loops of 3, 4 and 5 steps only realign every
  lcm(3,4,5) = 60 steps. You get long-form variation from tiny loops
  (track 05).

## 8. FM harmonicity

In FM synthesis, a modulator at a **whole-number ratio** to the carrier
(1, 2, 3…) creates sidebands that sit on the harmonic series, so the tone
stays sweet. **Non-integer ratios** (1.41, 3.5) create inharmonic partials:
bells, metal, clangs. Use integers for melodic bells and non-integers for
percussion.

## 9. Using it in reverse: screech design (track 06)

A screech is roughness on purpose, so the rules above get flipped:

- **Twin-oscillator beating:** a second oscillator offset by 20–35 Hz sits
  right in the maximum-roughness zone (about ¼ of the critical band). Below
  about 8 Hz the beating reads as a wobble; around 30 Hz it reads as a
  growl or scream. On a saw, the n-th harmonics beat at n × that rate, so
  the top end gets even harsher.
- **The roughest interval on purpose:** a third voice a ♭2 above (16:15)
  is the top of the roughness table. The tritone is unstable but less
  rough. Use a fifth (3:2) when you want "big" instead of "nasty".
- **Inharmonic FM:** a √2 ≈ 1.414 modulator ratio puts partials between
  the harmonics, which gives a metallic sound.
- **Resonance near self-oscillation:** Strudel's ladder filter
  self-oscillates around `lpq` ≈ 30 (k = 0.13·q, which reaches 4). Around
  20–28 plus `drive` gives the classic acid or hard-techno scream.
- **Formants:** `vowel()` adds throat-like resonances. Cycling a → e → i → o
  makes it "talk".
- **Pitch "yelp":** `penv` starts the note a few semitones off and dives
  in, so every note gets a vocal-like attack.
- **Dark key:** phrygian has a ♭2 right above the root. It's the darkest
  common mode, and i ↔ ♭II is the classic dark-techno chord move.

## 10. Kick + reverse bass (track 07)

- **Build the kick from layers by job.** A 2–8 ms noise click is the
  transient the ear locks on to. The punch is a sine falling about 4
  octaves in about 35 ms; an exponential pitch drop reads as "impact".
  The tail is the same pitch distorted. The sub is a clean sine for weight.
- **Tune the kick.** A waveshaper on a periodic tone only adds whole-number
  multiples of that tone, so a distorted tail tuned to the root is just a
  bright version of the root's harmonic series. It agrees with a bass on
  the same root (1:1 or 2:1). Detune it by 30 cents and the two beat
  against each other.
- **The reverse bass is a time-reversed envelope:** slow attack over the
  gap, hold, then an instant release just before the next kick (here
  cut at 92% of the gap). Kick and bass take turns in time instead of
  fighting over the same frequencies, a built-in sidechain. Every beat
  becomes build-up → release, the expectation-reward loop from §6 at the
  scale of one beat.
- **Make it sound backwards.** Pitch (scoop up a few semitones), filter
  (opening) and volume all rise *together* during the swell, which is
  what a reversed decaying sound does.

## 11. UK garage: swing, space, swell and wobble (tracks 08–10)

- **Swing is a timing ratio.** Every second 16th is delayed. Strudel's
  `swingBy(s, 8)` puts the off-16th at (1+s)/2 of the 8th: s = 0.12 gives
  56 %, 0.16 gives 58 %, and 0.33 gives about 66 % (triplet shuffle). UKG
  lives around 55–62 %. The ear hears it as "groove" because it sits
  between the straight (1:1) and triplet (2:1) ratios.
- **2-step = taking kicks away.** A kick on 1 and on the "and" of 3, with
  snares on 2 and 4. The empty beats give the bassline room to speak.
- **Extended chords without mud.** In a minor 9th (1 ♭3 5 ♭7 9), the 9th
  sits a perfect fifth (3:2) above the 5th and the ♭7 a minor third above
  the 5th. Voice every third above about C3 and spread the notes, and the
  chord is rich but smooth (§2: thirds get rough in low registers).
  Minor 11th voicing: root, 5, ♭7, ♭3 up an octave, 11.
- **Wobble = an LFO on the filter cutoff.** In Strudel `lpsync(n)` gives
  n sweeps per bar (n/4 per beat), and the phase follows the clock, so it
  stays locked to the grid across notes. 4 = quarters, 8 = 8ths, 6 and 12
  = triplets. `lpdepthfrequency` is how many Hz it opens. With `lpdc(0)`
  it sweeps upward from the cutoff only. Higher `lpq` puts a resonant
  peak on the sweep, which sounds like a vowel ("wow / yoi").
- **Swell = attack time plus a filter envelope opening together.** The
  same principle as the reverse bass (§10), stretched across whole notes.
- **Reese = deliberate slow beating.** Two saws Δ Hz apart: at 0.3–3 Hz
  it's a phase swirl, around 5–8 Hz a growl, and past about 15 Hz it turns
  rough (§2). A third oscillator drifting at a different rate keeps the
  swirl from repeating exactly.
- **Keep the sub clean.** Wobble and detune the mid layer, never the
  sine sub. Modulating the lowest octave causes level and phase swings
  that make the low end feel weak on big systems. Keep the bass
  fundamentals at about 41–82 Hz (E1–E2).
- **Garage and dub tricks.** Use FM at whole-number ratios for organ and
  e-piano tones (§8). A saw through `vowel()` gives synth "vocal chops".
  `tremolosync` puts a tempo-synced volume pulse on pads. Dub stabs are a
  single chord with delay feedback around 0.6–0.8, high-passed so the
  echoes don't muddy the bass.

## 12. Club arrangement: phrases, builds and drops (tracks 11–12)

- **Think in phrases of 8, 16 and 32 bars.** DJs mix and dancers expect
  changes on those boundaries. Every section length in tracks 11 and 12 is
  a multiple of 8, so every change lands where people feel it coming.
- **Drums-only intro and outro.** 16–32 bars of kick, hats and percussion
  at each end gives a DJ room to beatmatch and blend without two basslines
  or melodies clashing.
- **The song is one pattern.** A timeline like `"<0!32 1!16 2!32 ...>"`
  steps once per bar, and each layer asks `on(…)` whether it should play
  in the current section. Holding MODE on a section is the live override.
- **Builds double.** Rolls go 4 → 8 → 16 → 32 hits per bar, every two
  bars. Each step doubles the rate, the rhythmic version of going up an
  octave. A riser's high-pass sweeps upward at the same time.
- **Climb an octave.** Multiplying a frequency by 2^x while x ramps 0 → 1
  raises it exactly one octave, evenly in pitch (track 12's builds).
- **Contrast makes the drop.** Take the kick and bass away in the break,
  thin them in the build, then bring everything back on bar 1 of a
  32-bar section, marked by a crash.

## 13. Dynamics and bass design (tracks 13–16)

- **An energy curve beats on/off switching.** Give every section a start
  and end energy and let it drive the details: hat density (offbeats →
  8ths → 16ths), filter openings, shaker level. The track then rises and
  falls inside sections too, not only at their edges.
- **Develop one motif instead of adding new ones.** State it, invert it
  (turn every interval upside down), fragment it, answer it, double it.
  The ear recognizes the shape each time, so changes feel earned.
- **Surprise needs expectation first.** A fake-out drop only works after
  a normal build has promised a drop. Half-time keeps the tempo but
  halves the pulse, so it feels heavier without slowing down.
- **Silence is the loudest moment.** Half a bar of nothing before a drop
  resets the ear. A key lift (+1 or +2 semitones) in the last drop raises
  every frequency by 6–12 %, which reads as "even more".
- **Move inside the note.** Wobble (low-pass LFO), talk (band-pass LFO)
  and gating (tremolo) all change a held note over time. Chopping a note
  into 16th steps with `segment` lets per-event values like FM amount,
  vowel and `coarse` change on every step: the neuro growl.
- **Keep the sub separate.** Every bass lab has a clean sine sub on the
  root, so the chaos in the mids never costs the low end.

## 14. Clean low-mids and low-pass control (tracks 17–18)

- **Give every layer its own band.** The kick body owns roughly
  60–200 Hz, and the rumble sits under it, low-passed below about
  250 Hz. Synths are high-passed above the 200–800 Hz zone, and claps
  above about 450 Hz. Mud comes from several layers piling energy into
  the same low-mid band, not from any one layer being loud.
- **Low-pass sweeps sound even when they're exponential.** The ear
  hears frequency in ratios (§1), so `from · (to / from)^p` moves at a
  steady musical rate, where a linear sweep rushes through the lows and
  crawls at the top.
- **The master filter is a DJ filter.** Strudel's `djf` works on each
  output bus. A cutoff in Hz maps to it as `djf = Hz^¼ / 22` (0.5 =
  open). Driven from the song timeline, it closes breaks, opens builds
  and fades the outro, and a knob caps it for live use.
- **The reverb rumble.** Copy the kick, delay it a 16th, low-pass it and
  send it into a long reverb: the hard-techno rumble that follows the
  kick exactly, with none of its mids.
- **A low-pass drop is contrast too.** Pushing the whole mix down to
  about 500 Hz after a drop makes the kick feel physical and the
  reopening feel like a second drop.

## Myths

- *"Golden-ratio tuning sounds best."* There's no psychoacoustic evidence
  for this. Consonance tracks small-integer ratios and roughness, not φ.
- *"432 Hz sounds better."* This is a global transposition. Every ratio
  stays the same, so consonance is identical.
