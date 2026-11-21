# Sound math: why some arps sound good

Working notes behind tracks 04 and 05. The numbers come from `roughness.py`:
the Plomp–Levelt (1965) roughness curve, using Sethares' (1993) formula,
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

## Myths

- *"Golden-ratio tuning sounds best."* There's no psychoacoustic evidence
  for this. Consonance tracks small-integer ratios and roughness, not φ.
- *"432 Hz sounds better."* This is a global transposition. Every ratio
  stays the same, so consonance is identical.
