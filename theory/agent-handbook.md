# Sound Design & Music Theory Handbook for Agents

*A tool-agnostic field guide for AI agents (and humans) who make music in any production environment: a DAW (Ableton Live, FL Studio, Bitwig, Logic, Reaper), a soft synth (Vital, Serum), a code environment (Strudel, SuperCollider, Pure Data, Sonic Pi), or hardware.*

Written for the BOKK3 / Strudel-techno project, December 2026. Companion files: [sound-math.md](sound-math.md) (the worked tuning math behind the tracks) and [strudel-reference.md](strudel-reference.md) (all 481 documented Strudel functions).

---

## 0. How to use this document

Agents usually fail at music for one of three reasons: they reach for vague adjectives instead of numbers, they cannot hear the result, and they write everything at once. This handbook is built around a loop that avoids all three:

1. **Intent.** Write the target in physical terms first: tempo, key, register (in Hz), loudness role, stereo width, how it moves over time. "A dark bass" is not a spec; "sub at 41–55 Hz mono, saw layer 110–900 Hz low-passed at 600 Hz with an 8th-note envelope" is.
2. **Principle.** Pick the rule from this document that predicts the outcome (roughness, masking, phrase length, and so on).
3. **Parameter.** Translate it into the controls of *your* tool with the mapping table in section 13.
4. **Verify.** Measure what you cannot hear: render, then check spectrum, loudness, peak, mono compatibility and the arrangement map (section 15). If you have no renderer, simulate: evaluate the pattern, list the events per section, and check the numbers.
5. **Iterate small.** Change one thing per pass. Keep what you measured.

Every section ends with a **Do / Avoid** box. The numbers are starting points that working producers converge on, not laws; when a reference track disagrees with the handbook, the reference wins.

---

## 1. The physics you need

### 1.1 Frequency, pitch, cents

- Pitch is perceived on a log scale. An octave is a frequency ratio of 2:1, and one equal-tempered semitone is 2^(1/12) ≈ 1.0595.
- **Cents**: `cents = 1200 · log2(f2 / f1)`. 100 cents = 1 semitone. Trained listeners notice about 5–10 cents in the midrange; detuning by a few cents is heard as movement (chorus), not as wrong notes.
- MIDI to Hz: `f = 440 · 2^((midi − 69) / 12)`. Hz to MIDI: `69 + 12 · log2(f / 440)`.

Bass-register reference (A4 = 440 Hz), the zone where most club mistakes happen:

| Note | Hz | Note | Hz | Note | Hz |
|---|---|---|---|---|---|
| C1 | 32.7 | C2 | 65.4 | C3 | 130.8 |
| D1 | 36.7 | D2 | 73.4 | | |
| E1 | 41.2 | E2 | 82.4 | | |
| F1 | 43.7 | F2 | 87.3 | | |
| G1 | 49.0 | G2 | 98.0 | | |
| A1 | 55.0 | A2 | 110.0 | | |
| B1 | 61.7 | B2 | 123.5 | | |

Rule of thumb: a sub fundamental below ~35 Hz (lower than C#1) is felt more than heard and eats amplifier power; most club subs live between E1 and B1 (41–62 Hz).

### 1.2 The harmonic series and why waveforms sound different

A periodic sound at f contains energy only at integer multiples: f, 2f, 3f, ... The *recipe* of those harmonics is the timbre.

| Wave | Harmonics present | Amplitude of nth harmonic | Character |
|---|---|---|---|
| Sine | 1 only | — | pure, sub, "felt" |
| Triangle | odd only | 1/n² | soft, flute-like, a sine with a little edge |
| Square (50 %) | odd only | 1/n | hollow, clarinet-like, woody |
| Pulse (narrow) | all except multiples of 1/width | varies | nasal, thin, reedy |
| Sawtooth | all | 1/n | bright, buzzy, the "string/brass" raw material |
| Noise | continuous spectrum | — | air, hats, risers, breath |

Consequence: the same note on a saw reaches far higher in the spectrum than on a triangle, so it collides with more instruments (section 7) and passes through more of a filter's range.

### 1.3 Consonance is mostly physics, partly culture

Two tones sound smooth when their harmonics either coincide or sit far apart. Harmonics that land *close but not on top of each other* inside one auditory filter produce fast beating, heard as **roughness** (Plomp–Levelt; Sethares extended it to any timbre). Roughness peaks when two partials are about a quarter of a critical band apart and vanishes beyond about one critical band.

The auditory filter width (equivalent rectangular bandwidth, Glasberg & Moore 1990) is `ERB(f) = 24.7 · (4.37 · f / 1000 + 1)` Hz:

| Centre | ERB | Centre | ERB |
|---|---|---|---|
| 50 Hz | 30 Hz | 1 kHz | 133 Hz |
| 100 Hz | 36 Hz | 2 kHz | 241 Hz |
| 250 Hz | 52 Hz | 4 kHz | 457 Hz |
| 500 Hz | 79 Hz | 8 kHz | 888 Hz |

**Why low chords turn to mud:** at 100 Hz one critical band is 36 Hz wide, wider than a major third (100 → 126 Hz is 26 Hz). So a third that is sweet at C4 is rough at C2. This is the physical root of the old rule "keep wide intervals in the bass, close ones on top" and of the mixing rule "one bass note at a time."

Simple-ratio intervals and their size in cents (just) vs 12-TET:

| Interval | Ratio | Just cents | 12-TET | Error |
|---|---|---|---|---|
| Octave | 2:1 | 1200.0 | 1200 | 0 |
| Fifth | 3:2 | 702.0 | 700 | −2.0 |
| Fourth | 4:3 | 498.0 | 500 | +2.0 |
| Major third | 5:4 | 386.3 | 400 | +13.7 |
| Minor third | 6:5 | 315.6 | 300 | −15.6 |
| Major sixth | 5:3 | 884.4 | 900 | +15.6 |
| Minor sixth | 8:5 | 813.7 | 800 | −13.7 |
| Harmonic 7th | 7:4 | 968.8 | 1000 | +31.2 |
| Major 2nd | 9:8 | 203.9 | 200 | −3.9 |
| Minor 2nd | 16:15 | 111.7 | 100 | −11.7 |

The fifths and fourths of equal temperament are almost pure; the thirds and sixths are 14–16 cents off and beat. That is why long, sustained, bright major chords on saws "shimmer" (and why a fifth-only power chord sounds solid under distortion: distortion multiplies the beating of impure intervals).

### 1.4 Loudness is not level

- Loudness grows roughly as a doubling per +10 dB, not per +6 dB.
- Hearing is least sensitive in the bass and most sensitive around 2–5 kHz (ear-canal resonance). The equal-loudness contours (current standard: **ISO 226:2023**) bend hardest at low playback levels. Practical result: a mix balanced loud sounds bass-light when quiet, and vice versa. Check at two levels.
- **Masking**: a loud sound hides quieter sounds near it in frequency, much more strongly *upward* (a loud low sound masks higher ones more than the reverse) and also in time (a few ms before, up to ~100 ms after a loud hit).
- **Missing fundamental**: the brain infers a fundamental from its harmonics. A 50 Hz bass with strong 100/150/200 Hz harmonics is still heard as 50 Hz on a phone speaker. This is why bass gets a saturated upper layer.
- **Temporal modulation**: amplitude fluctuations around 4 Hz feel like "pulsing" (fluctuation strength peaks there); around 30–150 Hz they turn into roughness. Tremolo and wobble rates should be chosen with this in mind: tempo-synced 1/4 to 1/16 is "groove", ≥ 30 Hz becomes "texture/grit."

### 1.5 Time, phase and space

- **Precedence (Haas) effect**: a second copy of a sound arriving within ~1–5 ms (clicks) or up to ~40 ms (complex sounds) fuses with the first and is localized at the first arrival. Beyond that it becomes an echo. Use: short L/R delays widen without being heard as echo. Danger: those widened parts can partly cancel when summed to mono.
- **Phase cancellation**: two copies of a low sound, offset by half a period, cancel. At 50 Hz half a period is 10 ms. Layered kicks and basses must be aligned and phase-checked; stereo effects on sub frequencies cancel on mono club systems.
- **Comb filtering**: a sound mixed with a copy delayed by d ms gets notches every 1000/d Hz. Delays between ~1 and 20 ms are "flanger/chorus" territory, not "echo".

**Do:** reason in Hz and ERB; keep the low end simple; test at two volumes. **Avoid:** close intervals below ~150 Hz, stereo effects below ~120 Hz, judging bass on small speakers only.

---

## 2. Pitch systems

- **12-TET** is the default of every DAW. Everything in sections 3–4 assumes it.
- **Just intonation** (simple ratios) sounds pure for drones and sustained chords but cannot modulate freely (the syntonic comma 81:80 ≈ 21.5 cents makes stacked pure intervals drift; see sound-math.md §5). Use it in code environments for static drones, pads and arpeggios over one root.
- **Other equal divisions**: 24-TET (quarter tones, 50 cents) approximates many Arabic maqam intervals; 19, 22, 31 and 53 divisions approximate just thirds better than 12. Javanese gamelan uses *sléndro* (five roughly equal steps) and *pélog* (seven unequal steps from which five-note modes are taken), and no two gamelan are tuned identically. Indian raga and Arabic/Turkish maqam treat intonation as part of the mode itself (the exact height of a note can differ ascending vs descending).
- In practice: 12-TET + pitch bends/glides gets you most of the "world" flavour in electronic music; true microtonality needs a tuning file (Scala .scl / MTS-ESP) or a code tool (Strudel `xen("31edo")`, SuperCollider `Tuning`).

---

## 3. Harmony

### 3.1 Scales and modes, by colour

Order the seven diatonic modes from brightest to darkest (each step lowers one note):

| Mode | Formula vs major | Colour note | Typical use |
|---|---|---|---|
| Lydian | #4 | #4 | floating, cinematic, trance breakdowns |
| Ionian (major) | — | — | pop, happy hardcore, anthems |
| Mixolydian | b7 | b7 | rock, funk, festival "big room" |
| Dorian | b3 b7 | natural 6 | house, deep house, jazzy techno |
| Aeolian (natural minor) | b3 b6 b7 | b6 | trance, hard techno, most dance music |
| Phrygian | b2 b3 b6 b7 | b2 | dark techno, EBM, gabber, Spanish/Middle-Eastern feel |
| Locrian | b2 b3 b5 b6 b7 | b5 | unstable, horror, rarely as a home key |

Plus: **harmonic minor** (minor with natural 7: dramatic, the raised 7th "leads" to the root; Phrygian dominant = its 5th mode, the classic "Arabic" techno lead), **minor pentatonic** (5 notes, no semitones, nothing clashes: safest choice for riffs over droning bass), **blues** (minor pentatonic + b5).

Agent rule: in dance music, choose a **mode per track** and stay in it; colour comes from the bass pedal and from which chord tone sits on top, not from key changes. Key *lifts* (up 1–2 semitones for the last drop) are a separate, deliberate move.

### 3.2 Chords and function (acoustic and pop traditions)

- **Triads** stack thirds: major (4+3 semitones), minor (3+4), diminished (3+3), augmented (4+4). Sevenths add another third.
- **Function** (common-practice and pop): tonic (I, vi, iii) = home; subdominant (IV, ii) = away; dominant (V, vii°) = tension that wants to resolve to I. Strongest root motion: down a fifth (V→I, ii→V). Common loops: I–V–vi–IV (pop), vi–IV–I–V (same loop from minor), i–VI–III–VII (Aeolian anthem), i–VII–VI–VII (rave/trance), ii–V–I (jazz), I–IV–V (blues/rock; 12-bar blues = I I I I / IV IV I I / V IV I I).
- **Modal harmony** (much of techno, house, ambient, also folk and raga-based music): no V→I pull; a drone or pedal root, and chords chosen for colour. Moving between i and a chord a whole step down (i–bVII) is the backbone of countless rave tracks.
- **Extended chords** (7, 9, 11, 13) are the sound of deep house, jazz and garage: m7, m9, maj7, 7sus4. Voice them so the top three notes carry the colour and the bass plays only the root.
- **Stabs**: a whole chord on one short hit (house organ stab, rave stab, "chord memory"). One transposed chord shape moving in parallel is a genre signature of Detroit techno and UK garage. It breaks the classical "no parallel fifths" rule on purpose: parallel motion fuses voices into one timbre, which is exactly what a stab wants.

### 3.3 Voice leading from perception (Huron)

David Huron derived most classical voice-leading rules from six perceptual principles: **toneness** (clearer pitch in the middle register), **temporal continuity**, **minimum masking** (critical bands), **tonal fusion** (unisons, octaves and fifths fuse into one sound), **pitch proximity** (small steps keep a line coherent), and **pitch co-modulation** (voices moving together fuse). Use them in reverse:

| Goal | Do |
|---|---|
| Separate lines (counter-melody, call and response) | different registers, contrary motion, offset rhythms, avoid parallel octaves/fifths |
| One fat composite sound (stab, supersaw, layered lead) | parallel motion, unison/octave/fifth stacking, identical rhythm |
| Smooth chord changes | keep common tones, move other voices by step, wide spacing low, close spacing high |
| A melody that "leads" | approach the target by step from above or below; end phrases on chord tones |

**Do:** choose a mode first, voice wide in the bass and close on top, let one chord tone change at a time. **Avoid:** thirds below ~C3, full triads in the sub, chords that change on every beat in club music.

---

## 4. Melody

Statistical regularities found across musical cultures (Huron, *Sweet Anticipation*; Narmour):

- **Proximity**: most melodic steps are 1–2 semitones; leaps are rarer.
- **Gap fill / regression to the mean**: after a large leap, the line usually turns back by step.
- **Arch shape**: phrases tend to rise then fall; phrase endings descend.
- **Repetition with variation**: AABA, call-response (question rises / answer falls), sequence (repeat a motif transposed).
- **Pedal**: one repeated note under or over a moving line (the trance/techno arp trick).

For club music specifically:

- A hook is **2–4 bars, 3–7 distinct pitches**, repeating; memorability comes from rhythm more than pitch. Sing it: if it can't be sung or whistled, simplify.
- Put the hook in **C4–C6** (≈ 260–1050 Hz fundamental), where hearing is sensitive and the kick/bass don't mask it.
- Use **chord tones on strong beats**, passing tones on weak ones.
- Rhythmic displacement (the same 3-note cell placed against a 4/4 grid, e.g. dotted-8th patterns) generates more hypnotic motion than new notes do.
- Octave-doubling a hook and adding one fifth above makes it bigger without making it busier.

---

## 5. Rhythm, meter and groove

### 5.1 Grid and meter

- 4/4 at the bar level; 16 steps per bar is the step-sequencer default. Ternary feels (12/8, triplets) are the swing world.
- **Downbeat** (1) carries the most weight, then 3, then 2/4, then off-beats. In four-on-the-floor music the kick owns every beat, so syncopation moves to the bass, hats and stabs.
- **Off-beat 8ths** (the "and") are the most important secondary position: open hat, off-beat bass (trance, hard techno, "rolling" bass), stabs.

### 5.2 Euclidean and world timelines

Spreading k hits as evenly as possible over n steps (Toussaint 2005) regenerates many traditional timelines:

| E(k,n) | Pattern (x = hit) | Known as |
|---|---|---|
| E(3,8) | x..x..x. | tresillo / habanera, reggaeton and dembow basis |
| E(5,8) | x.xx.xx. | cinquillo (Cuba) |
| E(2,5) | x.x.. | Persian, 5/8 |
| E(3,4) | x.xx | cumbia, calypso feel |
| E(5,12) | x..x.x..x.x. | West African bell family |
| E(7,16) | x..x.x.x..x.x.x. | samba / baião flavour |
| E(5,16) | x..x..x..x..x... | bossa feel |

Son clave = tresillo bar + a two-hit answering bar ("3-2" or "2-3" depending on which bar starts). Rotating a Euclidean pattern changes its accent while keeping its evenness.

### 5.3 Polymeter and polyrhythm

- **Polyrhythm**: different subdivisions in the same span (3 against 4, 3 against 2). Felt as tension against the beat.
- **Polymeter**: loops of different lengths (a 3-step or 5-step riff over 16 steps) that drift and realign every LCM steps. The single most effective way to make a static techno loop evolve without writing new material (3 over 16 realigns every 48 steps = 3 bars).

### 5.4 Swing and microtiming

- Swing delays every second subdivision. Expressed as a ratio, 50 % = straight, ~54–58 % = house/garage "shuffle", 66.7 % = full triplet swing. In ms at tempo: one 16th at 130 BPM is 115 ms, so 58 % swing moves the off-16th ≈ 18 ms late.
- UK garage and 2-step use heavy 16th swing on hats and percussion while the kick and snare stay straight.
- Humanize: ±5–15 ms timing and ±5–15 % velocity on hats and percussion; never on the kick in club music.
- Pushing hats slightly early increases urgency; pushing snares/claps slightly late makes a "lazy" groove.

### 5.5 Delay times

`ms per beat = 60000 / BPM`. Dotted = ×1.5, triplet = ×2/3.

| BPM | 1/4 | 1/8 | dotted 1/8 | 1/16 | 1 bar |
|---|---|---|---|---|---|
| 120 | 500 | 250 | 375 | 125 | 2000 |
| 128 | 469 | 234 | 352 | 117 | 1875 |
| 130 | 462 | 231 | 346 | 115 | 1846 |
| 135 | 444 | 222 | 333 | 111 | 1778 |
| 140 | 429 | 214 | 321 | 107 | 1714 |
| 150 | 400 | 200 | 300 | 100 | 1600 |
| 160 | 375 | 188 | 281 | 94 | 1500 |
| 174 | 345 | 172 | 259 | 86 | 1379 |

Use the same numbers for compressor and sidechain release, reverb pre-delay (1/32 or 1/64) and LFO periods.

---

## 6. Form and arrangement

### 6.1 Acoustic and song forms

- **Strophic** (AAA: folk, hymns), **AABA** (32-bar standard), **verse-chorus** (pop), **12-bar blues**, **binary/ternary** (AB, ABA: Baroque dances, minuet-trio), **rondo** (ABACA), **sonata** (exposition–development–recapitulation), **theme and variations**.
- Raga performance: slow unmetered exploration (alap) before the rhythm cycle (tala) enters, then increasing density and speed. This is structurally the same as a long techno intro into a peak.
- Common to all: **contrast** (new material, register, density) and **return** (the familiar thing again, now heard as an arrival).

### 6.2 Club arrangement

Dance music is built for DJs: phrases of **8, 16 and 32 bars**; something changes at every 8-bar boundary, something big at every 16 or 32.

Typical club structure (bars, at 125–140 BPM ≈ 6–7 minutes):

| Section | Bars | What happens |
|---|---|---|
| Intro | 16–32 | kick + percussion, DJ-friendly, little harmony |
| Groove / build-in | 16–32 | bass enters, hats open up |
| Main 1 | 32 | hook appears, full drums |
| Breakdown | 16–32 | kick out, harmony and melody exposed, space |
| Build | 8–16 | risers, snare/clap rolls, filter opening, density rising |
| Drop / Main 2 | 32 | the payoff: everything at once, often a variation |
| Outro | 16–32 | strip back to drums for the next mix |

Energy tools, from small to large:

1. **Addition/subtraction**: one element in or out per 8 bars. Removing an element is as strong as adding one; a section without hats or without the clap focuses the ear on kick + bass + synths.
2. **Fills** in the last bar of each 8 (drum fill, reverse cymbal, short drop-out).
3. **The gap**: half a bar or one beat of silence before the drop. The most powerful 0-cost trick in dance music.
4. **Filter sweeps**: open a low-pass over 8–16 bars; sweep *exponentially* in Hz (linearly in octaves), otherwise most of the sweep happens at the end.
5. **Risers**: noise with a rising high-pass/band-pass, pitch risers (+12 to +24 semitones over 8 bars), snare rolls with doubling density (1/4 → 1/8 → 1/16 → 1/32).
6. **Key lift** for the final drop (+1 or +2 semitones).
7. **Sidechain depth** increasing toward the drop (the "breathing" gets stronger).

**Do:** plan the bar map before writing sounds; change something every 8 bars; plan at least one section without hats and one without clap. **Avoid:** everything playing from bar 1, breakdowns that keep the full bass, builds longer than 16 bars without a new event.

---

## 7. Frequency map and the mix

### 7.1 Where things live

| Band | Range | Contains | Typical problem |
|---|---|---|---|
| Sub | 20–60 Hz | kick fundamental, sub bass | rumble, inaudible on small speakers, eats headroom |
| Bass | 60–120 Hz | kick body, bass fundamental and 2nd harmonic | kick/bass collision |
| Low-mid | 120–400 Hz | bass harmonics, warmth of pads, snare body | **mud** (250–400 Hz), boominess |
| Mid | 400 Hz–2 kHz | the "note" of most instruments, vocals, stabs | boxiness (500–800 Hz), honk (1 kHz) |
| Upper mid | 2–5 kHz | presence, attack, clap/snare crack, leads | harshness, ear fatigue (most sensitive region) |
| High | 5–10 kHz | hats, sibilance, brightness | sizzle, sibilance |
| Air | 10–20 kHz | shimmer, cymbal air | brittle, nobody over 40 hears it well |

Practical moves:

- **High-pass everything that isn't kick or bass** at 100–200 Hz (pads, leads, hats much higher, 300–600 Hz or more).
- **Low-pass** basses and noisy layers above their useful range; techno bass layers rarely need content above 3–5 kHz.
- **Cut mud**: 2–4 dB around 250–400 Hz on pads and bass layers is the most common single fix.
- **Kick vs bass**: choose who owns the sub. Either the kick owns 40–60 Hz and the bass is side-chained/ducked under it, or the bass owns the sub and the kick is a short click+body (tuned, ~100 Hz punch) sitting *between* bass notes (off-beat bass).
- **Tune the kick** to the key: the kick's fundamental (often 45–65 Hz) should be the root or the fifth of the track's key, or at least not a semitone off.
- **Mono below ~120 Hz**; width above. Check by summing to mono: if the bass or kick gets quieter, something is out of phase.

### 7.2 Gain staging and dynamics

- Leave 6 dB of headroom on the mix bus before mastering (peaks around −6 dBFS).
- **Compressor basics**: threshold (where it starts), ratio (how hard: 2:1 glue, 4:1 control, 8:1+ limiting), attack (fast < 5 ms kills transients; 10–30 ms lets the punch through), release (time it to the groove: one 16th to one 1/4 at tempo), knee, make-up gain.
- **Sidechain/ducking**: bass, pads and reverb return ducked by the kick; attack 0–5 ms, release 1/8 to 1/4 note. Depth 3–6 dB = glue, 10+ dB = audible pumping (a stylistic choice).
- **Parallel compression**: blend a heavily squashed copy with the dry signal for density without killing transients (drum bus).
- **Saturation before limiting**: soft clipping drums by 1–3 dB gives loudness that sounds better than limiter gain reduction.

### 7.3 Loudness targets

Measure loudness in **LUFS** (ITU-R BS.1770 / EBU R128 K-weighted) and peaks as **true peak** (dBTP, oversampled):

| Destination | Integrated loudness | True peak |
|---|---|---|
| Streaming (Spotify, YouTube, Tidal) | normalized to about −14 LUFS; louder masters are turned down | ≤ −1 dBTP |
| Apple Music | about −16 LUFS normalization | ≤ −1 dBTP |
| Club master (techno, hard dance) | loudest sections commonly around −6 to −9 LUFS short-term | ≤ −1 dBTP (−0.3 at the very least) |
| Mix before mastering | whatever it is; peaks near −6 dBFS | — |

Do not chase −6 LUFS if the track only sounds right at −9: a dense, saturated mix is louder *perceptually* than a squashed one at the same LUFS. Watch the drops vs breakdowns difference (loudness range); a club track with zero contrast has no drop.

**Do:** high-pass generously, decide kick-vs-bass ownership, mono the low end, measure LUFS and true peak. **Avoid:** boosting what you could cut elsewhere, limiting to fix a mix, stereo wideners on bass.

---

## 8. Synthesis methods

| Method | Idea | Strengths | Classic instruments | Where in tools |
|---|---|---|---|---|
| **Subtractive** | bright oscillator (saw/pulse/noise) → filter → amp; envelopes and LFOs move them | basses, leads, pads, everything analog | Minimoog (1970), TB-303, Juno, SH-101 | every synth |
| **FM / PM** | one oscillator modulates another's frequency/phase; ratio sets harmonicity, index sets brightness | bells, e-piano, metallic, aggressive basses, screeches | Yamaha DX7 (1983) from John Chowning's 1967 Stanford work | Operator, Sytrus, Phase-4, Vital FM, Strudel `fm` |
| **Wavetable** | scan through a table of single-cycle waves | evolving, modern, growls | PPG Wave, Serum, Vital | Wavetable, Vital, Serum, Strudel `wt_` |
| **Additive** | sum of sines with individual envelopes | organs, precise spectra, resynthesis | Hammond drawbars (mechanically) | Harmor, Strudel `partials` |
| **Sample-based** | play/loop/stretch recordings | realism, breaks, vocals, one-shots | Fairlight, Akai MPC/S-series | Simpler, Sampler, FLEX, Strudel `s()` |
| **Granular** | play many tiny grains (10–100 ms) of a sample | textures, freezes, time-stretch | — | Granulator, GrainBuf, Strudel `chop/striate` |
| **Physical modelling** | simulate the vibrating system | plucks, strings, metal, tubes | Karplus–Strong (1983), Yamaha VL1 | Collision, Sculpture, Pluck UGen |

### 8.1 The core building blocks

- **Oscillators**: unison voices with detune (5–25 cents spread) create width and the "supersaw" (Roland JP-8000, 1996). Hard sync gives tearing leads; PWM (pulse width modulation) gives chorus-like motion on one oscillator.
- **Filters**: low-pass (LP), high-pass (HP), band-pass (BP), notch, comb, formant. Slope: 6 dB/octave per pole (12 = 2-pole, 24 = 4-pole "ladder"). **Resonance** (Q) boosts the cutoff region; at high settings a ladder filter self-oscillates into a sine. Filter character comes from saturation inside the filter as much as from slope.
- **Envelopes (ADSR)**: attack, decay, sustain level, release. Plucks: A 0, D 100–400 ms, S 0. Pads: A 0.3–2 s, long R. Bass: A 0–5 ms, short D, medium S. Exponential curves sound natural; linear ones sound "electronic".
- **Filter envelope amount** matters more than the cutoff knob: the "squelch" of acid is envelope + resonance + accent.
- **LFOs**: sync to tempo for groove (1/4, 1/8, 1/16, dotted, triplet), free-running slow (0.05–0.5 Hz) for drift. Random/sample-and-hold LFOs give the "computer" burble.
- **Pitch envelopes**: a fast downward pitch sweep (from +24…+48 semitones down to the note in 20–80 ms) is how kicks, toms and lasers are made.

### 8.2 FM in numbers

Carrier frequency fc, modulator fm = ratio · fc, index I = depth. Sidebands appear at fc ± n·fm. Integer ratios (1, 2, 3...) are harmonic; ratio 1:1 adds saw-like harmonics as I rises; 2:1 square-ish; non-integer ratios (1.41, 3.5) give bells and metal. Index 0–1 = subtle, 2–5 = bright, > 8 = noisy/screaming. Envelope the index for plucks and bells (bright attack, darker tail).

### 8.3 Karplus–Strong in one line

Fill a delay line of N samples with noise and feed it back through a two-sample average; you get a plucked string at about fs / (N + ½). Longer decay = higher feedback; darker = stronger low-pass in the loop. Many "pluck" and "string" engines are refinements of this.

---

## 9. Recipes for archetypal sounds

All numbers are starting points at 125–140 BPM. Each recipe lists **source → shape → space** so it maps to any tool.

### Drums

| Sound | Source | Shape | Notes |
|---|---|---|---|
| **Techno kick** (909-style) | sine/triangle at 45–60 Hz + pitch envelope from ~+36 semitones, decay 30–60 ms; click/noise transient 2–5 ms | amp decay 200–400 ms; soft clip or saturation | tune to key; mono; layer a 909 sample + sine sub |
| **Hard techno / industrial kick** | as above, longer body (400–700 ms) | heavy distortion then low-pass ~ 6–8 kHz; often reverb send *gated* | the "rumble": kick → reverb → distortion → low-pass → sidechained to the next kick |
| **Hardstyle/gabber kick** | sine with long pitch sweep, distorted hard | the tail itself is a pitched, distorted tone carrying the bass line | the kick *is* the bass |
| **Clap** | 3–4 noise bursts 10 ms apart + a longer tail | band-pass 1–2.5 kHz, short reverb | on 2 and 4; can be left out for whole sections |
| **Closed hat** | white noise or metallic FM (6 square oscillators at inharmonic ratios, 808/909 style) | high-pass 6–8 kHz, decay 20–60 ms | velocity variation is the groove |
| **Open hat** | same, longer decay 150–300 ms | choke it with the closed hat | the off-beat 8th is its home |
| **Ride** | metallic FM or sample | high-pass 3–5 kHz, decay 400 ms+ | drives peak sections; drop it in breakdowns |
| **Rim/clave/perc** | short sine or pulse at 400–1500 Hz with fast decay | — | space percussion: Euclidean placements, panned slightly |

### Bass

| Sound | Recipe |
|---|---|
| **Sub** | sine (or triangle low-passed) at E1–B1, mono, no effects except light saturation for audibility on small speakers |
| **Off-beat techno/trance bass** | saw → LP 300–800 Hz, filter env short, amp D 80–150 ms, on every off-beat 8th; ducked by the kick |
| **Rolling bass** (hard techno) | 16th-note bass with the downbeat 16th removed (kick slot), filter modulated per bar |
| **Acid (303-style)** | single saw or square, 4-pole/diode low-pass, high resonance (but below self-oscillation), cutoff low, **envelope amount high**, decay 100–300 ms, accents raise both volume and filter, slides (glide 50–80 ms) between tied notes; distortion *after* the filter |
| **Reese** | two or more saws detuned 5–20 cents (beating at a few Hz), low-pass 300–1500 Hz, slow LFO on cutoff or phase; named after Kevin Saunderson's Reese project (1988) |
| **Wobble / UKG swell** | saw or square through LP with resonance; LFO synced (1/4, 1/8, triplets) on cutoff; LFO *rate* automated per bar; keep a clean sine sub under it |
| **FM / growl bass** | carrier sine, modulator ratio 1 or 2, index envelope; then distortion and a band-pass sweep |
| **Reverse bass** | bass note whose amp envelope swells *into* the next kick (attack ≈ 1 beat, instant release at the kick) |

### Leads, pads, effects

| Sound | Recipe |
|---|---|
| **Supersaw lead/pad** | 7 detuned saws (10–30 cents spread), wide stereo, LP 3–8 kHz, HP 150–300 Hz, reverb and 1/8 dotted delay |
| **Rave stab** | minor chord (or minor 7) on 3–7 saws/squares, short env (D 150–300 ms), HP 200 Hz, reverb; play on off-beats or syncopated |
| **Hoover** | detuned PWM/saw stack with downward pitch bend into the note, chorus; from the Roland Alpha Juno era (Joey Beltram's "Mentasm", 1991, R&S Records, Ghent) |
| **Pluck** | saw or square, A 0, D 150–300 ms, S 0, filter env following amp env; or Karplus–Strong |
| **Screech** (hard techno) | narrow pulse or FM with high index, resonant band-pass 1.5–4 kHz, fast pitch LFO, hard distortion, then a low-pass to remove fizz above ~8 kHz |
| **Laser/zap** | sine or saw with a very fast, deep downward pitch envelope (−24…−48 semitones in 50–150 ms) |
| **Riser** | white noise, HP or BP sweeping up over 8–16 bars, rising volume, maybe +12 st pitch; end on the gap before the drop |
| **Impact/downlifter** | noise or low sine with pitch dropping over 1–2 bars, long reverb, on the drop's downbeat |
| **Pad** | 2–3 oscillators, slow attack (0.5–2 s), LP with slow LFO, chorus, long reverb; HP at 200 Hz in club tracks |
| **Bell** | FM with non-integer ratio (e.g. 3.5:1), index envelope decaying; or additive inharmonic partials |

---

## 10. Effects

| Effect | Key numbers | Use |
|---|---|---|
| **EQ** | cuts 2–6 dB narrow, boosts 1–3 dB wide; HP 12–24 dB/oct | carve space, not "improve" |
| **Distortion / saturation** | soft clip, tanh, tube → mostly odd harmonics if symmetric; asymmetric (diode, tape) adds even harmonics; wavefolding → dense bright partials; bitcrush/downsample → aliasing | audibility of bass on small speakers, aggression, glue; always low-pass after heavy distortion |
| **Compression** | see 7.2 | control, punch, glue, pumping |
| **Delay** | tempo times (5.5); feedback 20–50 %; filter the repeats (HP 300 Hz, LP 5 kHz); ping-pong for width | depth without wash |
| **Reverb** | pre-delay 10–40 ms keeps the dry hit clear; decay 0.8–2 s for clubs, 3–8 s for breakdown washes; HP the return at 200–400 Hz; duck the return with the kick | space; huge reverbs only in breakdowns |
| **Chorus / flanger / phaser** | short modulated delays 1–25 ms | width, motion; keep off the sub |
| **Tremolo / gate** | tempo-synced amplitude LFO | trance gates, rhythmic pads |
| **Stereo width** | M/S, Haas delay (< 30 ms), unison spread | above ~150 Hz only |
| **Vocoder / formant filter** | carrier synth × modulator voice; vowel formants ≈ A: 700/1200 Hz, E: 500/1900, I: 300/2300, O: 450/800, U: 300/850 | robotic voices, talking basses |

Effect order matters. A sane default chain for a synth: **source → filter → distortion → (filter again) → compression → modulation FX → delay → reverb**. Distortion *before* the filter = filtered dirt (smoother); *after* = dirt on the resonance (aggressive, acid).

---

## 11. The electronic revolution: a working history

Knowing where a sound comes from tells you which tools and moves are idiomatic.

| Year | Event | Why it matters for production |
|---|---|---|
| 1920s | Theremin, ondes Martenot | first electronic voices; portamento as expression |
| 1948 | Pierre Schaeffer, musique concrète | the sample as music; tape loops, reversal, speed change |
| 1950s | Cologne WDR studio, sine-tone composition | additive synthesis by hand |
| 1957–60s | Max Mathews' MUSIC programs at Bell Labs | the code-based lineage that leads to Csound, SuperCollider, Strudel |
| 1964 | Moog modular; Buchla | voltage control: oscillator → filter → amp, patched |
| 1967 | John Chowning discovers FM synthesis at Stanford (licensed to Yamaha in the 1970s) | the DX7 sound of 1983 |
| 1970 | Minimoog | the portable subtractive mono synth; the bass/lead template |
| 1974–81 | Kraftwerk (Autobahn, Trans-Europe Express, Computer World), Giorgio Moroder (I Feel Love, 1977), Yellow Magic Orchestra | sequenced synth bass, motorik 4/4, the arpeggiated octave bass |
| 1980 | Roland TR-808 | the programmable drum machine; boom kick, hip-hop and electro |
| 1981 | Roland TB-303 | a failed "bass guitar replacement" that became acid |
| 1983 | Roland TR-909, Yamaha DX7, MIDI 1.0 | the house/techno drum kit; FM; devices that talk to each other |
| 1983 | Karplus–Strong published | physical modelling begins |
| 1984–87 | Chicago house (Frankie Knuckles, Jesse Saunders, Larry Heard); Phuture "Acid Tracks" (recorded 1985, released 1987) | four-on-the-floor + 303 + 909 |
| 1985–88 | Detroit techno (Juan Atkins, Derrick May, Kevin Saunderson) | futurist minor-key chords, string pads, Reese bass |
| 1980s | Belgian EBM (Front 242) | the hard, sequenced, cold palette Belgium built on |
| 1987–89 | **New beat** (Belgium), acid house in the UK (Shoom) | see 11.1 |
| 1989–92 | Belgian hardcore / rave techno, R&S Records (Ghent); hoover sounds; breakbeat hardcore in the UK | the rave stab and hoover; jungle's roots |
| 1990s | trance, hard trance (Belgium, Germany, Netherlands), gabber (Rotterdam), jungle/drum & bass, UK garage, minimal techno | genre explosion; supersaw (JP-8000, 1996) |
| late 90s | software instruments and DAWs (VST 1996, Reason, Ableton Live 2001) | the studio inside the computer |
| 2000s | electro house, dubstep (wobble bass), hardstyle | sidechain pumping as a style; LFO bass |
| 2010s | EDM festivals; return of Belgian/European hard techno; Serum (2014) and wavetable culture; Vital (2020, free) | modern sound design via wavetables |
| 2020s | browser and code music: Strudel (TidalCycles patterns in JavaScript), live coding at clubs; AI-assisted production | patterns as code, the context of this repo |

### 11.1 Belgium: new beat to hard trance (the context of the set)

- **New beat** originated in Belgium around 1987: a slow (roughly 100–115 BPM), dark, heavy groove blending EBM, new wave and hi-NRG. The founding legend has a DJ playing an EBM 45 rpm record at 33 rpm with the pitch at +8. Accounts credit it to Dikke Ronny at Café d'Anvers or to Marc Grouls at **Boccaccio** in Destelbergen near Ghent. Boccaccio became the movement's temple, with thousands of people every weekend.
- **Hard beat** and **skizzo** followed (1988–90), then Belgian hardcore / rave techno, the root of later hardcore, gabber and hardstyle sounds.
- **Café d'Anvers** (Antwerp, 1989–2019), in a former 16th-century church in the red-light district, one of the first Belgian outlets for acid house and Detroit techno.
- **Cherry Moon** (Lokeren, 1991–2013): a house/techno/hard-trance institution, home of Yves Deruyter and others; its sound was documented on Bonzai Records as "Cherry Moon Trax".
- **Extreme** (Affligem): club of the hard trance era; Bonzai's "Extreme Trax" project is named after it.
- **Fuse** (Brussels, opened 16 April 1994 in a former cinema in the Marolles): Belgium's first dedicated techno club, Detroit-leaning, still open.
- **Zillion** (Antwerp, late 1990s to 2002): the decadent mega-club, later a 2022 film.
- Sonic signatures to borrow: slowed-down heaviness (new beat), cold sequenced EBM basslines, 909 drums, hoover and rave stabs, hard-trance off-beat basses with long reverb on the kick, big minor-key anthems.

---

## 12. Genre reference

| Genre | BPM | Drums | Bass | Harmony / lead | Signature move |
|---|---|---|---|---|---|
| New beat | ~100–115 | heavy 4/4, EBM snare | sequenced, cold | sparse, dark | slowness as weight |
| House | 120–128 | 909/808, off-beat open hat, clap on 2/4 | rounded, groove-led | m7/m9 stabs, piano, organ | swing, filter sweeps |
| Deep house | 118–124 | softer, shuffled | warm sub | jazzy extended chords | restraint |
| Acid house/techno | 125–140 | 909 | TB-303 line | minimal | cutoff/resonance as the melody |
| Detroit techno | 125–135 | 909 | Reese/sequenced | string pads, minor chords | futurist melancholy |
| Techno | 125–135 | 909 kick, rides, perc | rolling or off-beat | hypnotic loops | polymeter, gradual change |
| Hard techno | 140–160 | distorted kick with rumble | fused into the kick rumble | screeches, rave stabs | distortion, intensity, short breaks |
| Trance | 132–140 | 4/4, off-beat open hat | off-beat 8ths (rolling 16ths) | supersaw, arps, Aeolian anthems | long breakdowns and builds |
| Hard trance | 140–150 | hard kick, long reverb on kick | strong off-beat bass | aggressive leads, acid | "doof"-y kick tail |
| Gabber / hardcore | 160–200 | distorted 909 kick | the kick | stabs, hoovers | the kick is everything |
| Hardstyle | 150–160 | pitched distorted kick with tail | kick tail | big reverse-bass, euphoric leads | reverse bass |
| UK garage / 2-step | 130–138 | swung, skippy, kick not on every beat | warm sub, wobbles, Reese | m7/m9 organ stabs, chopped vocals | 16th swing, space |
| Drum & bass | 170–176 | breakbeats (Amen, Think) | Reese, sub | pads, stabs | half-time feel over fast breaks |
| Dubstep | 140 (half-time) | snare on 3 | wobble/growl | minimal | LFO-rate automation |
| Bounce (hard bounce) | 140–150 | punchy kick, off-beat | bouncy off-beat bass | simple catchy lead | bounce in the bass envelope |

---

## 13. Tool mapping: the same idea in different software

| Concept | Ableton Live | FL Studio | Bitwig | Logic Pro | Vital / Serum | SuperCollider | Strudel |
|---|---|---|---|---|---|---|---|
| Subtractive synth | Analog, Drift | 3x Osc, Sytrus | Polysynth, Polymer | Retro Synth, ES2 | yes | `Saw.ar` → `RLPF`/`MoogFF` | `s("sawtooth").lpf(...)` |
| FM | Operator | Sytrus | Phase-4, FM-4 | ES2 FM, Retro Synth FM | FM between oscillators | `PMOsc`, `SinOsc` chains | `.fm()`, `.fmh()`, `fm2` |
| Wavetable | Wavetable | Harmor (additive/resynthesis), FLEX | Polymer wavetable | Alchemy | native | `VOsc`, `Osc` | `wt_` waveforms, `.loop()` samples |
| Physical model | Collision, Tension | Sakura | Grid (delay + filter) | Sculpture | — | `Pluck`, `DWGPlucked` | — (approximate with short loops) |
| Sampler | Simpler, Sampler | Sampler/Slicex | Sampler | Quick Sampler, Sampler | — | `PlayBuf`, `GrainBuf` | `s()`, `.chop()`, `.slice()`, `.striate()` |
| Low-pass + resonance | Auto Filter | Fruity filter / Love Philter | Filter+ | Channel/Auto filter | filter section | `RLPF`, `MoogFF` | `.lpf(hz).lpq(q)`, `ftype` 0/1/2 |
| Filter envelope | synth env → cutoff | synth env | modulator | synth env | env slot | `EnvGen` into freq | `.lpenv() .lpa() .lpd() .lps() .lpr()` |
| Tempo LFO | LFO (sync) | Fruity Formula / Peak Controller | LFO modulator | LFO | LFO (BPM) | `LFSaw.kr(bpm/60*n)` | `.lpsync()`, `sine.slow(n).range()`, `.lfo()` |
| Distortion | Saturator, Roar, Overdrive | Fruity Blood Overdrive, Distructor | Distortion, Saturator | Overdrive, Distortion, ChromaGlow | distortion FX | `.tanh`, `.softclip`, `.fold` | `.shape()`, `.distort("x:type")`, `.crush()`, `.coarse()` |
| Compressor | Compressor, Glue | Fruity Limiter (comp mode) | Compressor+ | Compressor | — | `Compander` | `.compressor("thr:ratio:knee:att:rel")` |
| Sidechain duck | Compressor sidechain | Fruity Limiter sidechain / Peak Controller | Sidechain modulator | Compressor sidechain | — | `Compander` with kick as control | `.duckorbit(n).duckdepth().duckattack()` |
| Delay | Echo, Delay | Fruity Delay 3 | Delay+ | Tape/Stereo Delay | delay FX | `CombN`, `DelayN` | `.delay().delaytime().delayfeedback()` |
| Reverb | Hybrid Reverb, Reverb | Fruity Reeverb 2 | Reverb | ChromaVerb, Space Designer | reverb FX | `FreeVerb`, `GVerb` | `.room().roomsize().roomlp()` |
| Mono bass | Utility (Bass Mono) | Fruity Stereo Shaper | Tool | Direction Mixer | — | sum L+R below cutoff | keep `pan` at 0.5 for low parts |
| Master filter (DJ) | Auto Filter / DJ EQ | Fruity Filter | Filter+ | — | — | — | `.djf(0–1)` |
| Loudness meter | (third-party, e.g. Youlean) | (third-party) | — | Loudness Meter | — | — | — (render and measure) |
| Euclidean rhythm | Max for Live / pattern tools | — | Grid sequencer | Step Sequencer probability | — | `Bjorklund` quark | `"bd(3,8)"`, `.euclid()` |
| Swing | Groove pool | Swing knob | groove | Swing | — | timing offset | `.swingBy(x, n)`, `.swing(n)` |

When you work in a tool you don't know, look for these ten things first: oscillator, filter, filter envelope, amp envelope, LFO, mod routing, unison/detune, effects chain, sidechain input, tempo sync.

---

## 14. Strudel in depth (what the documentation actually says)

Strudel is a JavaScript port of TidalCycles running in the browser with its own audio engine (superdough, Web Audio). Everything is a **pattern of events in cycles**; one cycle = one bar by default when you set `setcpm(BPM/4)`.

### 14.1 Mini-notation (inside double quotes or backticks)

| Syntax | Meaning | Example |
|---|---|---|
| space | divide the cycle into steps | `"bd sd bd sd"` |
| `[ ]` | sub-sequence in one step | `"bd [sd sd]"` |
| `< >` | one item per cycle (alternate) | `"<c e g>"` |
| `*n` / `/n` | faster / slower | `"hh*8"`, `"<c e>/2"` |
| `~` or `-` | rest | `"bd ~ sd ~"` |
| `,` | play in parallel (chord/layer) | `"[c3,e3,g3]"` |
| `@n` | step weight (elongate) | `"c@3 e"` |
| `!n` | repeat step without speeding up | `"c!3 e"` |
| `?` / `?0.3` | random drop (50 % / 30 %) | `"hh*16?0.2"` |
| `\|` | random choice | `"bd \| cp"` |
| `(k,n,r)` | Euclidean | `"bd(3,8,2)"` |
| `{ }%n` | polymeter with n steps per cycle | `"{c eb g}%4"` |
| `:` | sample number / parameter pairs | `"hh:3"`, `"400:20"` for `lpf:lpq` |
| `.` | group separator (feet) | `"bd sd . hh hh hh"` |

Gotcha: in Strudel's REPL **double quotes and backticks are patterns**, single quotes are plain JS strings.

### 14.2 Structure and time

- Build: `stack`, `cat`/`slowcat`, `seq`/`fastcat`, `stepcat`/`timecat` (by weight), `arrange([bars, pat], ...)`, `polymeter`/`pm`, `pure`, `silence`, `run(n)`, `irand(n)`.
- Time: `fast`, `slow`, `early`, `late`, `ply`, `iter`, `palindrome`, `rev`, `segment`, `compress`, `zoom`, `linger`, `ribbon(offset, cycles)` (loop a slice of a longer pattern), `inside`/`outside`, `swingBy(amount, n)`, `swing(n)`, `euclid`, `euclidRot`, `euclidLegato`, `cpm`.
- Stepwise (experimental): `pace(steps)`, `expand`, `contract`, `extend`, `take`, `drop`, `shrink`, `grow`, `tour`, `zip`, `stepalt`.
- Conditional: `firstOf`/`lastOf(n, f)`, `every`, `when(binaryPat, f)`, `mask`, `struct`, `chunk`, `arp`/`arpWith`, `pick`/`pickRestart`/`inhabit`/`squeeze`, `reset`, `restart`, `invert`.
- Random: `degradeBy`, `sometimesBy` (+ `often`, `rarely`, `almostNever`, `almostAlways`, `someCycles`), `choose`, `wchoose`, `chooseCycles`/`randcat`, `wrandcat`, `rand`, `perlin`, `brand`, `irand`.
- Layering: `superimpose`, `layer`, `off(time, f)`, `echo(n, time, feedback)`, `echoWith`/`stutWith`, `jux(f)` (stereo variation).
- Signals (continuous 0..1 patterns): `sine`, `cosine`, `saw`, `tri`, `square`, `rand`, `perlin`, `time`, `mouseX/Y`; scale with `.range(a,b)`, `.rangex(a,b)` (exponential), `.segment(n)` to sample them.
- Global: `all(fn)` applies to the whole output, `setcpm(n)`, `hush()`.

### 14.3 Pitch

`note("c3 eb3")` (names or MIDI numbers), `n("0 2 4").scale("C:minor")`, `freq(hz)`, `.transpose(semi)`, `.scaleTranspose(steps)`, `chord("<Cm7 Fm7>").voicing()` with `dict`, `anchor`, `mode`, `offset`; `rootNotes()`. Microtonal (experimental): `xen("31edo")`, `tune("…")` with `.freq()`, ratio arrays like `"5:4"`, and `_pitchwheel()` to visualise.

### 14.4 Sound sources (superdough)

- Waveforms: `sine`, `triangle`, `square`, `sawtooth`, `supersaw` (`unison`, `spread`, `detune`), `pulse` (`pw`, `pwrate`, `pwsweep`), `user` with `partials`/`phases` (additive), noises `white`, `pink`, `brown`, `crackle` (`density`), and a `noise` mix control.
- FM: `fm`/`fmi` (index), `fmh` (harmonicity ratio), `fmwave`, `fmattack/decay/sustain/release`, `fmenv`, plus extra operators (`fm2`, `fmh2`, …) and matrix routing.
- Wavetables: `wt_` sounds (e.g. the bundled AKWF set via `samples('bubo:waveforms')`).
- Samples: `s("bd")`, `.bank("RolandTR909")`, `n`, `begin`/`end`, `loop`/`loopBegin`/`loopEnd`, `speed` (negative = reverse), `cut`, `clip`, `fit`, `loopAt`, `chop`, `striate`, `slice`, `splice`, `scrub`. Load your own with `samples('github:user/repo')` or a URL.
- Vibrato `vib`, `vibmod`; pitch envelope `penv`, `pattack`, `pdecay`, `prelease`, `pcurve`, `panchor`.
- Envelopes: `attack`, `decay`, `sustain`, `release` (or `adsr("a:d:s:r")`), `gain`, `velocity`, `postgain`.

### 14.5 Effects chain and controls

Per-voice order: sample stretch → gain → **lpf → hpf → bpf** → vowel → coarse → crush → shape → distort → tremolo → compressor → pan → phaser → postgain; then dry plus delay and reverb sends go to the **orbit** bus.

- Filters: `lpf/cutoff`, `lpq/resonance`, `hpf`, `hpq`, `bpf`, `bpq`, `ftype` (0 = 12 dB, 1 = ladder, 2 = 24 dB), filter envelopes `lpenv`, `lpa`, `lpd`, `lps`, `lpr` (and `hp*`, `bp*`), filter LFOs `lpsync`/`lprate`, `lpdepth`, `lpshape`, `lpdc`, `lpskew`. `vowel("a e i o u")`.
- Drive: `shape`, `distort("amount:type")` with types scurve, soft, hard, cubic, diode, asym, fold, sinefold, chebyshev; `crush` (bits), `coarse` (sample-rate reduction).
- Dynamics and space: `compressor("thr:ratio:knee:att:rel")`, `delay`, `delaytime`, `delayfeedback`, `room`, `roomsize`, `roomfade`, `roomlp`, `roomdim`, `iresponse` (convolution), `orbit`, sidechain ducking `duckorbit`/`duckdepth`/`duckattack`, `tremolo*`, `phaser*`, `pan`, `jux`.
- **`djf`**: one-knob DJ filter per orbit; 0.5 = flat, lower = low-pass, higher = high-pass.
- Gotchas: patterned filter changes are sampled **once per note** (use `.segment(16)` or the built-in filter LFOs for smooth sweeps); two patterns on the same orbit with reverb share one reverb; duplicate orbits multiply loudness.

### 14.6 Interaction, visuals, I/O

- `slider(value, min, max, step)` creates an inline knob; `.lfo({...})` modulates a control (rate, sync, depth, shape, skew…).
- Visuals: `pianoroll`/`_pianoroll`, `punchcard`, `spiral`, `scope`/`_scope`, `spectrum`, `pitchwheel`, `print`, `color`, `markcss`. Prefix `_` draws inline in the code instead of in the background.
- Output: `.midi(port)` with `midichan`, `ccn`/`ccv`, `progNum`, `midibend`, `midicmd("clock*48")`; input via `midin()` and `midikeys()`; `.osc()` to SuperCollider/SuperDirt; MQTT; Csound and Hydra integrations.

The [generated reference](strudel-reference.md) lists all 481 documented functions with their synonyms.

---

## 15. Verification: how an agent checks its own music

You cannot trust a sound you have not measured. Use whatever your environment allows:

### 15.1 Static checks (no audio needed)

- **Arrangement map**: list, per 8-bar block, which parts play. Check: something changes every 8 bars; at least one block without hats; breakdown has no kick; the drop has the most parts; outro mirrors the intro.
- **Register map**: for every part, the lowest and highest fundamental in Hz. Only one part below ~120 Hz at a time (kick + one bass); no thirds below C3; the hook between C4 and C6.
- **Key check**: every pitched part in the chosen mode; kick tuned to root or fifth.
- **Rhythm check**: kick on the grid; bass avoids the kick slot (or is ducked); syncopation lives in hats/bass/stabs.
- **Parameter sanity**: filter cutoffs in Hz within 20–20 000; resonance below self-oscillation unless intended; LFO rates synced; no parameter that silences a part by accident at the extreme of a slider.

### 15.2 Rendered checks

- **Loudness and peak**: `ffmpeg -i mix.wav -af ebur128=peak=true -f null -` prints integrated/short-term LUFS, loudness range and true peak. In Python: `pyloudnorm`.
- **Spectrum**: FFT averaged per section; compare band energy (20–60, 60–120, 120–400, 400–2k, 2k–5k, 5k–20k) with a reference track in the same genre. Large excess at 200–400 Hz = mud.
- **Mono compatibility**: L/R correlation in the low band should be ~+1; compare RMS of (L+R)/2 vs stereo for bass and kick.
- **Crest factor** (peak to RMS) of drums: too low means over-compressed, no punch.
- **Section contrast**: short-term LUFS of the drop should exceed the breakdown by several LU.

### 15.3 Listening checklist for the human

Small speakers (is the bass still audible?), loud and quiet, mono, after a break with fresh ears, against a reference track at matched loudness.

---

## 16. Myths agents should not repeat

- "Fletcher–Munson curves are the standard." The current equal-loudness standard is ISO 226 (2003, revised 2023).
- "Louder masters stream louder." Normalizing platforms turn them down.
- "More bass makes it hit harder." Usually a cleaner, mono, tuned low end with less sub energy hits harder.
- "Minor is sad, major is happy" as a law. Tempo, register and rhythm change emotion as much as mode does.
- "Parallel fifths are wrong." They are wrong for independent voices; they are the point of a stab or power chord.
- "Just intonation is always better." Only for static harmony; 12-TET exists so music can move between keys.
- "Euclidean rhythms were invented for electronic music." They describe centuries-old timelines.

---

## Sources

Research for this edition (December 2026). Primary claims, in order of use:

- Equivalent rectangular bandwidth formula, Glasberg & Moore (1990), via [CCRMA / J. O. Smith](https://ccrma.stanford.edu/~jos/bbt/Equivalent_Rectangular_Bandwidth.html) and [Springer JARO](https://link.springer.com/content/pdf/10.1007/s10162-002-3058-y.pdf)
- [ISO 226:2023 equal-loudness contours](https://www.iso.org/standard/83117.html) and the [revision review (Suzuki et al. 2024)](https://doi.org/10.1250/ast.e23.66)
- [Missing fundamental / virtual pitch](https://en.wikipedia.org/wiki/Missing_fundamental)
- [Precedence (Haas) effect](https://en.wikipedia.org/wiki/Precedence_effect); [Sound On Sound glossary](https://www.soundonsound.com/glossary/haas-effect)
- Quarter tones / 24-TET: [Wikipedia](https://en.wikipedia.org/wiki/Quarter_tone); gamelan tunings: [Bill Alves, Harvey Mudd](https://pages.hmc.edu/alves/pleng.html)
- Voice leading: David Huron, *Voice Leading: The Science behind a Musical Art* (MIT Press 2016); [SAGE encyclopedia entry](https://sk.sagepub.com/ency/edvol/embed/music-in-the-social-and-behavioral-sciences/chpt/voice-leading-rules)
- Euclidean rhythms: [Toussaint 2005](https://cgm.cs.mcgill.ca/~godfried/publications/banff.pdf); [Demaine et al., The Distance Geometry of Music](https://arxiv.org/abs/0705.4085)
- Loudness: [Sound On Sound on streaming loudness](https://www.soundonsound.com/sound-advice/q-how-loud-should-master-tracks-intended-streaming), [Mastering The Mix on club and streaming levels](https://www.masteringthemix.com/pages/how-loud-should-you-master)
- Instruments and history: [Roland TR-808](https://en.wikipedia.org/wiki/Roland_TR-808), [TR-909](https://en.wikipedia.org/wiki/Roland_TR-909), [TB-303](https://en.wikipedia.org/wiki/Roland_TB-303), [Roland 303 story](https://www.roland.com/global/promos/303day/), [John Chowning](https://en.wikipedia.org/wiki/John_Chowning), [Yamaha on Chowning and FM](https://hub.yamaha.com/discovering-digital-fm-john-chowning-remembers/), [Karplus–Strong](https://ccrma.stanford.edu/~jos/pasp/Karplus_Strong_Algorithms.html)
- Belgium: [New beat](https://en.wikipedia.org/wiki/New_beat), [DJ Mag: Belgian Beat Brigade](https://djmag.com/node/4357), [Café d'Anvers](https://en.wikipedia.org/wiki/Caf%C3%A9_d%27Anvers), [Cherry Moon (VRT, 2026)](https://www.vrt.be/vrtnws/nl/2026/07/25/een-stukje-pure-belgische-dancegeschiedenis-tomorrowland-bren/), [Fuse (Mixmag)](https://mixmag.net/feature/fuse-detroit-techno-brussels-belgium-nightclub-30-years-book-excerpt), [909originals on Fuse's opening](https://909originals.com/2018/04/17/legendary-belgian-club-fuse-opened-its-doors-24-years-ago-this-week-heres-a-documentary-about-how-it-all-came-together-april-1994/), [Zillion (Belgique Insolite)](https://belgiqueinsolite.com/en/blog/zillion-story/), [Hard trance](https://en.wikipedia.org/wiki/Hard_trance), [Extreme Trax (NTS)](https://www.nts.live/artists/53620-extreme-trax), [Belgian hardcore](https://en.wikipedia.org/wiki/Rave_techno)
- Strudel: the documentation at [strudel.cc/learn](https://strudel.cc/learn/) (mini-notation, effects, synths, samples, signals, time/conditional/random modifiers, accumulation, tonal, stepwise, xen, visual feedback, input/output, recipes) and the JSDoc comments of the published `@strudel/*` packages (core, mini, tonal, webaudio, draw, midi, osc, xen, soundfonts, csound, codemirror, motion).
