---
name: sound-design
description: Make or fix music in any production tool (DAW, soft synth, Strudel, SuperCollider): sound design, synth recipes, harmony, rhythm, arrangement, mixing and loudness, with numbers and checks.
---

# Sound design and music production

Use this skill whenever you write, patch, arrange, mix or critique music in any environment: Ableton Live, FL Studio, Bitwig, Logic, Reaper, Vital/Serum, Strudel, SuperCollider, Pure Data, Sonic Pi or hardware. The full reference, with sources, is the handbook at https://bokk3.github.io/Strudel-techno/handbook.html (markdown: `theory/agent-handbook.md` in github.com/bokk3/Strudel-techno). Read the matching handbook section whenever a task goes deeper than the summaries below.

## The loop

1. **Spec in physics, not adjectives.** Before touching a parameter, write tempo, key/mode, each part's register in Hz, its loudness role, stereo width, and how it changes over time.
2. **Pick the principle** that predicts the result (sections below).
3. **Map it to the tool**: find oscillator, filter, filter envelope, amp envelope, LFO, modulation routing, unison/detune, effects chain, sidechain input, tempo sync.
4. **Verify** what you cannot hear (checklist at the end).
5. **Change one thing per pass** and keep what you measured.

## Numbers to work from

- `f = 440 · 2^((midi − 69)/12)`; `cents = 1200 · log2(f2/f1)`; 1 semitone = 100 cents; detune of 5–25 cents = width, not wrongness.
- Club sub notes: E1 41.2, F1 43.7, G1 49.0, A1 55.0, B1 61.7 Hz. Below ~35 Hz is felt, not heard.
- Auditory filter width `ERB(f) = 24.7 · (4.37 f/1000 + 1)`: 36 Hz at 100 Hz, 133 Hz at 1 kHz. Partials closer than about one ERB beat and sound rough. So thirds below ~C3 are mud: voice wide low, close high, one bass note at a time.
- Just vs 12-TET: fifths/fourths are 2 cents off, thirds and sixths 14–16 cents off (they shimmer, and distortion exaggerates it; power chords survive distortion).
- Hearing is most sensitive at 2–5 kHz and least in the bass, more so at low volume (ISO 226:2023). Check mixes loud and quiet.
- The missing fundamental: harmonics at 2f, 3f, 4f make f audible on small speakers, so give bass a saturated upper layer.
- Haas: copies within ~1–40 ms fuse; use for width above ~150 Hz only. Copy delayed by d ms → comb notches every 1000/d Hz.
- Delay/release times: `ms = 60000/BPM` per beat; at 130 BPM that's 1/4 462, 1/8 231, dotted 1/8 346, 1/16 115.

## Harmony and melody

- Modes from bright to dark: Lydian, Ionian, Mixolydian, Dorian, Aeolian, Phrygian, Locrian. Dance music lives mostly in Aeolian, Dorian (house) and Phrygian (dark techno). Pick one mode per track.
- Loops that work: i–VI–III–VII, i–VII–VI–VII, i–bVII, vi–IV–I–V, ii–V–I. In club music, a pedal root plus colour chords beats functional cadences.
- Huron's six perceptual principles: toneness, temporal continuity, minimum masking, tonal fusion, pitch proximity, co-modulation. For **independent lines**, use different registers, contrary motion and offset rhythms. For **one fat sound** (stab, supersaw), use parallel motion and octave/fifth stacking.
- Hooks: 2–4 bars, 3–7 pitches, mostly steps, leap then step back, chord tones on strong beats, register C4–C6. Rhythm makes them memorable more than pitch does.

## Rhythm

- In four-on-the-floor music the kick owns the beats; syncopation goes to bass, hats and stabs. Off-beat 8ths are for the open hat and the trance/hard-techno bass.
- Euclidean E(k,n) spreads hits evenly: E(3,8) is the tresillo, E(5,8) the cinquillo, E(7,16) a samba feel. Rotate them for a new accent.
- Polymeter (3- or 5-step loops over 16) makes static loops evolve; they realign at the LCM.
- Swing 54–58 % for house/garage on hats and percussion only; never humanize the club kick. Other parts get ±5–15 ms and ±5–15 % velocity.

## Arrangement

- Phrases of 8/16/32 bars. Change something every 8 bars, something big every 16–32.
- Shape: intro 16–32 (DJ-friendly), groove, main, breakdown (no kick), build 8–16, drop 32, outro 16–32.
- Energy tools: add or subtract one element per 8 bars, fill in bar 8, a half-bar gap before the drop, exponential filter sweeps, noise and pitch risers, snare rolls that double in density, a +1/+2 semitone key lift, deeper sidechain toward the drop.
- Plan at least one section without hats or ride and one without the clap, so kick, bass and synths carry it.

## Recipes (source → shape → space)

- **Kick**: sine at 45–60 Hz, pitch envelope from +36 semitones over 30–60 ms, 2–5 ms click, decay 200–400 ms (hard techno 400–700), saturate. Tune it to the root or fifth, keep it mono.
- **Hard techno rumble**: kick → reverb → distortion → low-pass → ducked by the next kick.
- **Sub**: sine or low-passed triangle, mono, light saturation.
- **Off-beat bass**: saw, low-pass 300–800 Hz, short filter envelope, amp decay 80–150 ms, ducked.
- **Acid**: saw/square into a 4-pole or diode low-pass, high resonance, low cutoff, big envelope amount, decay 100–300 ms. Accents raise level and filter, slides 50–80 ms, distortion after the filter.
- **Reese**: 2+ saws detuned 5–20 cents, low-pass 300–1500 Hz, slow LFO.
- **Wobble**: resonant low-pass with a tempo-synced LFO and automated rate, over a clean sine sub.
- **Reverse bass**: amp attack of about one beat swelling into the next kick, instant cut.
- **Supersaw**: 7 saws, 10–30 cents spread, high-pass 150–300 Hz, low-pass 3–8 kHz, reverb plus dotted-1/8 delay.
- **Rave stab**: minor or m7 chord, decay 150–300 ms, high-pass 200 Hz, reverb, off-beat.
- **Screech**: narrow pulse or high-index FM, resonant band-pass 1.5–4 kHz, fast pitch LFO, hard distortion, then low-pass at ~8 kHz.
- **Laser**: deep, fast downward pitch envelope (−24 to −48 semitones in 50–150 ms).
- **Pluck**: amp attack 0, decay 150–300 ms, sustain 0, filter envelope following the amp; or Karplus–Strong.
- **Bell**: FM at a non-integer ratio (3.5:1) with a decaying index.
- **Clap**: 3–4 noise bursts 10 ms apart, band-pass 1–2.5 kHz.
- **Hats**: noise or metallic FM, high-pass 6–8 kHz; closed decay 20–60 ms, open 150–300 ms, choked.
- **FM rules**: integer ratios are harmonic, non-integer ratios are bells and metal. Index 0–1 is subtle, 2–5 bright, above 8 noise.

## Mix and master

- Bands: sub 20–60, bass 60–120, mud 250–400, box 500–800, presence 2–5k, hats 5–10k, air 10k+.
- High-pass everything except kick and bass (100–200 Hz; hats 300–600+). Cut 2–4 dB at 250–400 Hz on pads and bass layers. Low-pass distorted layers.
- Decide who owns the sub (kick or bass) and duck the other. Mono below ~120 Hz; confirm by summing to mono.
- Compression: attack 10–30 ms keeps punch, release timed to the groove. Ratio 2:1 for glue, 4:1 for control. Sidechain release 1/8–1/4 note, 3–6 dB for glue, 10+ dB for pumping.
- Synth chain: source → filter → distortion → filter → compressor → modulation → delay → reverb. Reverb pre-delay 10–40 ms, high-pass the return at 200–400 Hz, keep club decays at 0.8–2 s.
- Loudness: streaming normalizes to about −14 LUFS integrated (Apple about −16) with ≤ −1 dBTP. Club masters peak around −6 to −9 LUFS short-term in the drops, still ≤ −1 dBTP. Keep the mix bus around −6 dBFS before mastering. The drop should be several LU louder than the breakdown.

## Verify before you say it's done

- **Arrangement map** per 8 bars: does something change every 8 bars? Is there a hat-less section, a kick-less breakdown, a fullest drop, an outro that mirrors the intro?
- **Register map**: only kick plus one bass below 120 Hz, no thirds below C3, hook between C4 and C6, everything in the chosen mode, kick tuned.
- **Parameter sanity**: cutoffs in range, resonance below self-oscillation unless intended, LFOs synced, no slider extreme that silences a part.
- **Rendered checks**: `ffmpeg -i mix.wav -af ebur128=peak=true -f null -` for LUFS and true peak; per-band FFT energy against a genre reference; low-band L/R correlation near +1; drum crest factor not crushed.
- Ask the human to listen on small speakers, at low volume, in mono, and against a reference at matched loudness.

## Strudel specifics (if the tool is strudel.cc)

- Use `setcpm(BPM/4)`. Double quotes and backticks are mini-notation; use single quotes for plain strings. Never name a variable `m`.
- Mini-notation: `[ ]` subdivide, `< >` alternate per cycle, `*`/`/` speed, `~` rest, `,` layer, `@` weight, `!` repeat, `?` random drop, `|` random choice, `(k,n,r)` Euclid, `{ }%n` polymeter.
- Sound: `s("sawtooth"|"supersaw"|"pulse"|"sine")`, `.fm().fmh()`, `.lpf().lpq().ftype(1)` (ladder), `.lpenv().lpa().lpd()`, `.lpsync()` filter LFO, `.distort("0.6:diode")`, `.shape()`, `.room()`, `.delay()`, `.duckorbit(n).duckdepth()`, `.djf(0..1)` DJ filter (0.5 flat), `.penv()` pitch envelope.
- Patterned filter values are sampled once per note. Use `.segment(16)` or the `lp*` LFOs for smooth sweeps.
- Structure helpers: `arrange([bars, pat], ...)`, `.mask()`, `.when()`, `.firstOf()`, `.pick()`, `all(fn)` for master effects, `slider(v,min,max,step)` for knobs.
- All 481 functions: `theory/strudel-reference.md` in the repo.
