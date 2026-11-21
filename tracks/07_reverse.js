// =====================================================
//  #07 — "REVERSE"   ·  kick + reverse bass, nothing else
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//  100% oscillators.
//
//  THE IDEA
//  · KICK in 4 layers, all tuned to the key root:
//      CLICK (5 ms noise)  → the transient your ear locks on to
//      PUNCH (sine dropping ~4 octaves in ~35 ms) → the "thump"
//      TAIL  (same pitch, distorted) → the hard-techno/hardstyle body
//      SUB   (clean sine) → weight
//    Distortion only adds whole-number multiples of the note
//    (harmonics), so a tail tuned to the root stays consonant with the
//    bass. Detune it with K_FINE and you'll hear the two start to beat.
//  · REVERSE BASS = a backwards envelope: slow swell in, instant cut-off.
//    Energy builds through the gap and lands on the next kick, so every
//    beat is a small tension → release. Pitch (RISE) and filter both
//    open WITH the swell, which makes it sound sucked backwards.
//    Bass sits an octave above the kick (2:1): zero roughness.
// =====================================================

const BPM = 150
setcpm(BPM / 4)
const BEAT = 60 / BPM                       // one beat in seconds

const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// ================= GLOBAL =================
const KEY  = slider(7, 0, 11, 1)            // root in semitones from C (7 = G → kick G1 ≈ 49 Hz)
const DUCK = slider(0.3, 0, 1)              // extra sidechain on the reverse bass
const root = KEY.fmap(k => hz(k + 24))      // octave-1 root, e.g. G1

// ================= KICK =================
const K_ON   = slider(1, 0, 1, 1)
const K_PAT  = slider(0, 0, 3, 1)          // 0 four-floor · 1 bar-end double · 2 fill every 4th bar · 3 half-time
const K_TUNE = slider(0, -7, 12, 1)        // kick pitch vs root (0 = in key; other values clash on purpose)
const K_FINE = slider(0, -50, 50)          // fine detune in cents (try ±30 to hear beating vs the bass)
const kpat   = K_PAT.pick(["x*4", "x x x [x x]", "<x*4 x*4 x*4 [x x x [x x x x]]>", "x ~ x ~"])
const kickF  = root.mul(K_TUNE.fmap(t => 2 ** (t / 12))).mul(K_FINE.fmap(c => 2 ** (c / 1200)))

// 1 · CLICK
$: s("white").struct(kpat)
  .decay(slider(0.006, 0.002, 0.03)).sustain(0)        // click length
  .bpf(slider(4500, 1000, 10000)).bpq(0.7)              // click tone
  .gain(K_ON.mul(slider(0.45, 0, 1.2)))                 // click level
  .orbit(1)

// 2 · PUNCH
$: s("sine").struct(kpat).freq(kickF)
  .penv(slider(48, 12, 72))                             // punch: semitones of pitch drop
  .pdecay(slider(0.035, 0.01, 0.12))                    // punch speed
  .decay(slider(0.16, 0.05, 0.5)).sustain(0)            // body length
  .gain(K_ON.mul(slider(1, 0, 1.4)))                    // punch level
  .duckorbit(2).duckdepth(DUCK.mul(K_ON)).duckattack(0.1)
  .orbit(1)

// 3 · TAIL
const T_ON  = slider(1, 0, 1, 1)
const T_WAV = slider(0, 0, 2, 1)                       // tail source: 0 sine · 1 triangle · 2 saw
$: s(T_WAV.pick(["sine", "triangle", "sawtooth"])).struct(kpat).freq(kickF)
  .penv(slider(24, 0, 48)).pdecay(0.05)                 // tail pitch drop
  .attack(0.002)
  .decay(slider(0.3, 0.05, 0.9)).sustain(0)             // tail length
  .distort(slider(6, 0, 10))                            // tail distortion
  .coarse(slider(1, 1, 8, 1))                           // crush (1 = off)
  .lpf(slider(3000, 200, 10000))                        // tail tone
  .gain(K_ON.mul(T_ON).mul(slider(0.55, 0, 1.2)))       // tail level
  .orbit(1)

// 4 · SUB
$: s("sine").struct(kpat).freq(kickF)
  .attack(0.005).decay(slider(0.35, 0.1, 0.8)).sustain(0)
  .gain(K_ON.mul(slider(0.35, 0, 1)))                   // sub level
  .orbit(1)

// ================= REVERSE BASS =================
const RB_ON  = slider(1, 0, 1, 1)
const RB_PAT = slider(0, 0, 3, 1)  // 0 classic offbeat · 1 rolling 16ths · 2 long swell · 3 classic + rolling fill
const RB_MEL = slider(1, 0, 3, 1)  // 0 root only · 1 <0 0 −2 −4> per bar · 2 turn on beat 4 · 3 octave jumps
const RB_WAV = slider(0, 0, 3, 1)  // 0 saw · 1 square · 2 supersaw · 3 sine
const RB_OCT = slider(1, 0, 2, 1)  // 1 = one octave above the kick (2:1)
const SWELL  = slider(0.9, 0.2, 1) // swell length as a share of the gap
const CHOP   = slider(0.92, 0.6, 1) // cut-off point before the next kick (1 = touches the kick)

// each step's value = length of its gap in beats → drives both rhythm and swell time
const gaps = RB_PAT.pick([
  "[~ 0.5]*4",
  "[~ 0.25 0.25 0.25]*4",
  "[~ 0.75@3]*4",
  "[~ 0.5] [~ 0.5] [~ 0.5] [~ 0.25 0.25 0.25]",
])
const swellT = gaps.mul(BEAT).mul(SWELL)

const mel = RB_MEL.pick(["0", "<0 0 -2 -4>", "<[0 0 0 3] [0 0 0 -2]>", "<[0 12 0 7] [0 12 0 5]>"])
const rbNote = mel.add(KEY).add(RB_OCT.mul(12)).add(24)

// backwards envelope: rise over the gap, hold, instant release
const swell = pat => pat.struct(gaps)
  .attack(swellT).decay(0.01).sustain(1).release(0.01)
  .clip(CHOP)

// body: pitch scoops up and filter opens during the swell
$: swell(note(rbNote))
  .s(RB_WAV.pick(["sawtooth", "square", "supersaw", "sine"]))
  .penv(slider(7, 0, 24)).pattack(swellT).psustain(1)        // RISE: semitones of upward scoop
  .lpf(slider(180, 60, 2000))                                // closed cutoff
  .lpenv(slider(4.5, 0, 8)).lpattack(swellT).lpsustain(1)    // how far it opens
  .lpq(slider(5, 0, 20))                                     // resonance
  .distort(slider(5, 0, 10))                                 // dirt
  .gain(RB_ON.mul(slider(0.65, 0, 1.2)))                     // body level
  .orbit(2)

// sub: same swell, one octave down, clean
$: swell(note(rbNote.sub(12)))
  .s("sine")
  .gain(RB_ON.mul(slider(0.45, 0, 1)))                       // sub level
  .orbit(2)

// air: a reversed noise swell on top, the "reverse reverb" sound
$: swell(s("white"))
  .hpf(slider(3500, 500, 10000))                             // air tone
  .gain(RB_ON.mul(slider(0.12, 0, 0.6)))                     // air level
  .orbit(2)
