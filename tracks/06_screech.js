// =====================================================
//  #06 — "SCREECH"   ·  dark hard techno, oscillators only
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  THE IDEA — the consonance math from docs/sound-math.md, used in REVERSE.
//  A screech is roughness on purpose:
//   · ROUGH  — a twin oscillator offset by N Hz, so the pair beats at N Hz.
//              Roughness peaks around 20–35 Hz of beating (¼ critical band):
//              that's the zone where sound goes from "wobble" to "scream".
//   · INTERVAL — a third voice at a ♭2 (the roughest interval on a saw),
//              a tritone (unstable), or a fifth/octave if you want it cleaner.
//   · FM at a NON-integer ratio (1.41 ≈ √2) adds inharmonic partials: metal.
//   · resonant LADDER filter near self-oscillation + drive = the "scream".
//   · VOWEL formants make it sound like a throat; YELP = pitch dive on attack.
//  Key: F phrygian — the ♭2 (Gb) right above the root is the darkest colour.
// =====================================================

setcpm(150/4)
const DT = 3 * 60 / 150 / 4

const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// ================= ARRANGEMENT =================
//  MODE  0 = DROP · 1 = BREAKDOWN (screech + dark pad, no drums)
//        2 = BUILD (4 bars: rolls, riser, screech climbs an octave → flip to 0)
const MODE  = slider(0, 0, 2, 1)
const DROP  = MODE.fmap(v => Math.round(v) === 0 ? 1 : 0)
const BRK   = MODE.fmap(v => Math.round(v) === 1 ? 1 : 0)
const BUILD = MODE.fmap(v => Math.round(v) === 2 ? 1 : 0)
const NOBRK = MODE.fmap(v => Math.round(v) === 1 ? 0 : 1)
const rise  = saw.slow(4)
const sweep = rise.mul(BUILD)

// ================= GLOBAL =================
const KEY  = slider(5, 0, 11, 1)   // root in semitones from C (5 = F)
const DUCK = slider(0.7, 0, 1)

// ================= DRUM PANEL (0 off · 1 on) — sines + noise =================
const KICK  = slider(1, 0, 1, 1)
const CLAP  = slider(1, 0, 1, 1)
const HATS  = slider(1, 0, 1, 1)
const OPEN  = slider(1, 0, 1, 1)
const METAL = slider(1, 0, 1, 1)   // FM metal ticks

$: s("sine*4").freq(KEY.fmap(k => hz(k + 24)))   // kick tuned to the root (F1 ≈ 44 Hz)
  .penv(slider(42, 0, 60)).pdecay(slider(0.045, 0.01, 0.2))
  .decay(slider(0.3, 0.1, 0.8)).sustain(0)
  .distort(slider(5, 0, 8))                      // kick drive
  .gain(KICK.mul(DROP).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(DROP)).duckattack(0.13)
  .orbit(1)

$: s("sine*<4 4 8 16>").freq(KEY.fmap(k => hz(k + 24)))   // build kick roll
  .penv(36).pdecay(0.04).decay(0.2).sustain(0).distort(4)
  .hpf(sweep.range(20, 300))
  .gain(KICK.mul(BUILD).mul(0.9))
  .orbit(1)

$: s("white*<4 8 16 32>").decay(0.08).sustain(0)          // build snare roll (noise)
  .bpf(rise.range(800, 3000)).bpq(1.2)
  .velocity(rise.range(0.4, 1))
  .gain(BUILD.mul(slider(0.8, 0, 1.2)))
  .orbit(7)

$: s("white*16").decay(0.08).sustain(0)                  // build riser
  .hpf(rise.range(400, 9000))
  .gain(rise.range(0.03, 0.45).mul(BUILD))
  .orbit(7)

$: s("~ pink ~ pink").decay(0.13).sustain(0)
  .bpf(1400).bpq(0.9).distort(2).room(0.3).roomsize(4)
  .gain(CLAP.mul(DROP).mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("white*16").velocity("[.4 .8 .6 1]*4").decay(0.025).sustain(0)
  .hpf(slider(9500, 4000, 14000))
  .gain(HATS.mul(NOBRK).mul(slider(0.35, 0, 1)))

$: s("[~ white]*4").decay(0.15).sustain(0).hpf(7000)
  .gain(OPEN.mul(DROP).mul(slider(0.3, 0, 1)))

$: s("sine(5,16,2)").freq(KEY.fmap(k => hz(k + 72)))       // metal: FM at √2 = inharmonic
  .fm(slider(6, 0, 12)).fmh(1.414).fmdecay(0.04).fmsustain(0)
  .decay(0.05).sustain(0).hpf(2000)
  .delay(0.3).delaytime(DT).delayfeedback(0.4)
  .gain(METAL.mul(NOBRK).mul(slider(0.25, 0, 0.8)))
  .orbit(6)

// ================= RUMBLE BASS =================
const BASS_ON  = slider(1, 0, 1, 1)
const BASS_PAT = slider(0, 0, 3, 1)   // 0 roller · 1 roller + ♭2 turn · 2 offbeat · 3 gallop

$: note(BASS_PAT.pick([
    "[~ 0 0 0]*4",
    "[~ 0 0 0] [~ 0 0 0] [~ 0 0 0] [~ 1 1 0]",
    "[~ 0]*4",
    "[~ ~ 0 0]*4",
  ]).add(KEY).add(24))
  .s("sawtooth")
  .decay(slider(0.11, 0.03, 0.4)).sustain(0)
  .lpf(slider(230, 60, 1500)).lpenv(slider(1.5, 0, 6)).lpdecay(0.08)
  .distort(slider(6, 0, 10))
  .room(0.3).roomsize(4)
  .gain(BASS_ON.mul(DROP).mul(slider(0.8, 0, 1.2)))
  .orbit(2)

// ================= THE SCREECH =================
const S_ON   = slider(1, 0, 1, 1)
const S_PAT  = slider(0, 0, 4, 1)   // 0 ♭2 stab · 1 tritone call · 2 jack · 3 long siren · 4 euclid
const S_OCT  = slider(1, 0, 2, 1)   // octave (0 = F3, 1 = F4, 2 = F5)
const S_WAV  = slider(0, 0, 2, 1)   // 0 saw · 1 square · 2 supersaw
const ROUGH  = slider(28, 0, 60)    // twin-oscillator beat in Hz (20–35 = max roughness)
const S_INT  = slider(1, 0, 4, 1)   // 3rd voice: 0 off · 1 ♭2 · 2 tritone · 3 fifth (3:2) · 4 octave
const S_FILT = slider(1, 0, 2, 1)   // filter: 0 12db · 1 ladder (screams) · 2 24db
const S_VOW  = slider(0, 0, 3, 1)   // formant: 0 none · 1 "a" · 2 "i" · 3 talking <a e i o>

const riff = S_PAT.pick([
  "0 ~ ~ 0 ~ ~ 1 ~ 0 ~ ~ 0 ~ 13 ~ 12",
  "<[12 ~ ~ 12 ~ ~ 6 ~] [12 ~ ~ 13 ~ ~ 7 6]>",
  "[0 0 12 0]*2 [0 1 0 6] [0 13 12 6]",
  "<0 1 0 -2>",
  "<0 0 1 6>(5,16,1)",
]).add(KEY).add(S_OCT.mul(12)).add(48)

// screech climbs up to an octave during BUILD
const fMain = riff.fmap(hz).mul(sweep.fmap(x => 2 ** x))

const voices = stack(
  fMain,                                         // main oscillator
  fMain.add(ROUGH),                              // twin: beats against main at ROUGH Hz
  S_INT.pick([silence,
    fMain.mul(2 ** (1 / 12)),                    // ♭2  (roughest)
    fMain.mul(2 ** (6 / 12)),                    // tritone
    fMain.mul(3 / 2),                            // pure fifth (cleaner)
    fMain.mul(2)]),                              // octave
)

const scr = freq(voices)
  .s(S_WAV.pick(["sawtooth", "square", "supersaw"]))
  .penv(slider(7, -24, 24)).pdecay(slider(0.06, 0.01, 0.3))   // YELP: pitch dive into the note
  .vib(slider(6, 0, 14)).vibmod(slider(0.3, 0, 2))            // vibrato speed · depth (semitones)
  .fm(slider(1.5, 0, 10))                                     // FM grit
  .fmh(slider(1.414, 0.5, 4))                                 // FM ratio (√2 = metallic)
  .fmdecay(0.2).fmsustain(0.4)
  .ftype(S_FILT.pick(["12db", "ladder", "24db"]))
  .lpf(slider(1800, 150, 9000))                               // cutoff
  .lpq(slider(22, 0, 32))                                     // resonance (ladder screams ~25+)
  .lpenv(slider(3, 0, 8)).lpdecay(slider(0.15, 0.03, 0.6))    // filter envelope
  .drive(slider(1.5, 0, 5))                                   // ladder drive
  .distort(slider(2.5, 0, 8))                                 // distortion
  .coarse(slider(1, 1, 12, 1))                                // sample-rate crush (1 = off)
  .attack(0.003)
  .decay(slider(0.2, 0.05, 1.5)).sustain(slider(0.45, 0, 1)).release(0.08)

$: S_VOW.pick([scr, scr.vowel("a"), scr.vowel("i"), scr.vowel("<a e i o>*4")])
  .delay(slider(0.25, 0, 0.8).add(BRK.mul(0.25))).delaytime(DT).delayfeedback(0.5)
  .room(slider(0.25, 0, 1).add(BRK.mul(0.4))).roomsize(6)
  .gain(S_ON.mul(slider(0.32, 0, 0.8)))                       // screech level
  .orbit(3)

// ================= DARK PAD — phrygian i ↔ ♭II (breakdown only) =================
$: note("<[0,3,7,12] [0,3,7,12] [1,5,8,13] [1,5,8,13]>".add(KEY).add(36))
  .s("supersaw").detune(0.6)
  .attack(0.8).decay(0.5).sustain(0.8).release(2)
  .lpf(sine.slow(8).range(300, slider(1800, 500, 6000)))     // pad brightness
  .room(0.9).roomsize(9)
  .gain(BRK.mul(slider(0.3, 0, 0.8)))
  .orbit(4)
