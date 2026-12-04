// =====================================================
//  #09 — "WOBBLE"   ·  speed garage / bassline, 136 BPM, G minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  THE WOBBLE, EXPLAINED
//  A wobble is a low-frequency oscillator (LFO) moving the filter cutoff
//  of a held bass note. Here it's locked to the bar (lpsync): rate 4 =
//  four sweeps per bar = quarter notes; 8 = 8ths; 6 / 12 = triplets.
//  The LFO keeps running through the note, so long notes "talk".
//  RATE SEQUENCES (WOB 5–6) change the rate per bar, as in bassline house.
//
//  REESE: two saws a few Hz apart. Below ~8 Hz the beating is MOTION, not
//  roughness (sound-math §2/§9): the classic dark, phasing garage bass.
//  SWELL: slow attack + filter envelope = notes breathe in.
//  SUB: clean sine underneath that never wobbles.
// =====================================================

setcpm(136/4)
const DT = 3 * 60 / 136 / 4

// ================= ARRANGEMENT =================
//  MODE 0 = DROP · 1 = BREAKDOWN (no kick/bass, organ + pad wash)
//       2 = BUILD (4 bars: kick roll, riser, the wobble speeds up → flip to 0)
const MODE  = slider(0, 0, 2, 1)
const DROP  = MODE.fmap(v => Math.round(v) === 0 ? 1 : 0)
const BRK   = MODE.fmap(v => Math.round(v) === 1 ? 1 : 0)
const BUILD = MODE.fmap(v => Math.round(v) === 2 ? 1 : 0)
const NOBRK = MODE.fmap(v => Math.round(v) === 1 ? 0 : 1)
const rise  = saw.slow(4)

// ================= GLOBAL =================
const SWING = slider(0.12, 0, 0.33)   // 0.12 = 56 % shuffle
const KEY   = slider(7, 0, 11, 1)     // root (7 = G)
const DUCK  = slider(0.6, 0, 1)
all(x => x.swingBy(SWING, 8))

const ROOTS = slider(1, 0, 2, 1)      // bass/organ root per bar: 0 static · 1 <0 0 −2 3> · 2 <0 3 5 −2>
const roots = ROOTS.pick(["<0>", "<0 0 -2 3>", "<0 3 5 -2>"])

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const OPEN = slider(1, 0, 1, 1)       // the speed-garage offbeat open hat
const PERC = slider(1, 0, 1, 1)

$: s("bd*4").bank("RolandTR909")
  .lpf(slider(5000, 300, 12000)).distort(slider(1.5, 0, 6))
  .gain(KICK.mul(DROP).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(DROP)).duckattack(0.14)
  .orbit(1)

$: s("bd*<4 4 8 16>").bank("RolandTR909")          // build roll
  .hpf(rise.range(20, 400))
  .gain(KICK.mul(BUILD).mul(0.85))
  .orbit(1)

$: s("white*16").decay(0.08).sustain(0)            // build riser
  .hpf(rise.range(400, 9000))
  .gain(rise.range(0.03, 0.4).mul(BUILD))
  .orbit(7)

$: s("~ [cp,sd] ~ [cp,sd]").bank("RolandTR909")
  .room(0.25).roomsize(3)
  .gain(CLAP.mul(NOBRK).mul(slider(0.7, 0, 1.2)))
  .orbit(6)

$: s("hh*16").bank("RolandTR909")
  .velocity("[.4 .8 .5 1]*4").hpf(slider(7500, 2000, 12000))
  .gain(HATS.mul(slider(0.4, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.2).hpf(4500)
  .gain(OPEN.mul(NOBRK).mul(slider(0.55, 0, 1)))

$: s("~ ~ ~ rim ~ ~ rim ~ ~ ~ rim ~ ~ rim ~ ~").bank("RolandTR909")
  .gain(PERC.mul(DROP).mul(slider(0.35, 0, 1)))
  .orbit(6)

// ================= WOBBLE BASS =================
const W_ON   = slider(1, 0, 1, 1)
const W_PAT  = slider(0, 0, 3, 1)   // 0 skippy riff · 1 long held notes · 2 8th bounce · 3 two-bar phrase
const W_WAV  = slider(0, 0, 3, 1)   // 0 saw · 1 square · 2 supersaw · 3 REESE (twin saws, see BEAT)
const WOB    = slider(2, 0, 6, 1)   // rate/bar: 0 ½ · 1 2 · 2 4 · 3 8 · 4 triplet 6 · 5 seq <4 4 8 16> · 6 seq <2 4 [8 16] 6>
const W_SHP  = slider(1, 0, 4, 1)   // LFO shape: 0 tri · 1 sine · 2 ramp up · 3 saw down · 4 square (choppy)
const BEAT   = slider(2.5, 0, 8)    // reese beating in Hz (slow = phasing, fast = growl)
const SWELLW = slider(0.06, 0.005, 0.5)   // swell-in time (s)

const riff = W_PAT.pick([
  "0@3 ~ 0@3 ~ 0@2 12@2 ~ ~ 10 7",
  "0@12 3@2 5@2",
  "0 ~ 0 ~ 12 ~ 0 ~ 0 ~ 10 ~ 0 ~ 7 ~",
  "<[0@8 -2@8] [3@8 5@4 7@4]>",
])
const wNotes = riff.add(roots).add(KEY).add(36)          // G2 area for the mid layer
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const wF = wNotes.fmap(hz)

// build: wobble rate doubles over the 4 bars
const wobRate = WOB.pick([0.5, 2, 4, 8, 6, "<4 4 8 16>", "<2 4 [8 16] 6>"])
  .mul(rise.mul(BUILD).fmap(x => 2 ** Math.floor(x * 3)))

const wobble = pat => pat
  .attack(SWELLW).decay(0.2).sustain(0.85).release(0.08)
  .lpf(slider(220, 60, 1500))                    // base cutoff (bottom of the wobble)
  .lpq(slider(10, 0, 28))                        // resonance: higher = more "yoi/wow"
  .lpsync(wobRate)
  .lpdepthfrequency(slider(1800, 0, 5000))       // wobble depth in Hz (how far it opens)
  .lpdc(0).lpshape(W_SHP)
  .lpenv(slider(1.5, 0, 6)).lpattack(SWELLW).lpsustain(0.6)
  .distort(slider(2.5, 0, 8))                    // dirt
  .orbit(2)

$: W_WAV.pick([
    wobble(freq(wF).s("sawtooth")),
    wobble(freq(wF).s("square")),
    wobble(freq(wF).s("supersaw").detune(0.3)),
    wobble(freq(stack(wF, wF.add(BEAT))).s("sawtooth")),   // REESE
  ])
  .hpf(rise.mul(BUILD).range(20, 400))           // thins out during the build
  .gain(W_ON.mul(NOBRK).mul(slider(0.45, 0, 1)))

// talk layer: bandpass LFO on the same clock = a vowel moving through the bass
$: wobble(freq(wF).s("sawtooth"))
  .bpf(800).bpq(3).bpsync(wobRate).bpdepthfrequency(slider(1200, 0, 3000)).bpdc(0)
  .gain(W_ON.mul(NOBRK).mul(slider(0, 0, 0.8)))   // talk level (0 = off)

// sub: clean sine, an octave down, no wobble
$: freq(wF.mul(0.5)).s("sine")
  .attack(SWELLW).decay(0.3).sustain(0.9).release(0.1)
  .gain(W_ON.mul(DROP).mul(slider(0.7, 0, 1.2)))
  .orbit(2)

// ================= ORGAN — M1-style minor-7 stabs =================
const O_ON  = slider(1, 0, 1, 1)
const O_RHY = slider(0, 0, 2, 1)   // 0 offbeats · 1 garage skip · 2 held

$: note(O_RHY.pick([
    "[0,3,7,10]".struct("[~ x]*4"),
    "[0,3,7,10]".struct("~ x ~ ~ x ~ ~ x ~ ~ ~ x ~ ~ x ~"),
    "[0,3,7,10]".struct("x"),
  ]).add(roots).add(KEY).add(48))
  .s("triangle").fm(1.5).fmh(2)                  // organ: harmonic FM (ratio 2)
  .attack(0.005).decay(slider(0.2, 0.05, 1.5)).sustain(slider(0.15, 0, 1).add(BRK.mul(0.5))).release(0.2)
  .lpf(slider(3000, 300, 9000))
  .room(slider(0.3, 0, 1).add(BRK.mul(0.4))).roomsize(5)
  .gain(O_ON.mul(slider(0.22, 0, 0.6)))
  .orbit(3)

// ================= BREAKDOWN PAD =================
$: note("[0,7,10,15]".add(roots).add(KEY).add(48))
  .s("supersaw").detune(0.5)
  .attack(1).decay(0.5).sustain(0.8).release(2)
  .lpf(1800).lpsync(0.25).lpdepthfrequency(1500).lpdc(0)   // one slow sweep every 4 bars
  .room(0.85).roomsize(8)
  .gain(BRK.mul(slider(0.3, 0, 0.8)))
  .orbit(4)
