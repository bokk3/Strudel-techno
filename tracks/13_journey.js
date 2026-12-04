// =====================================================
//  #13 — "JOURNEY"   ·  melodic techno, 124 BPM, D minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  A 232-bar song (about 7½ minutes) built to keep moving:
//
//    intro 32 · groove 16 · theme 32 · break 24 · build 8 · DROP 32
//    bridge 16 · lift 8 · FINAL 32 (a whole tone higher) · outro 32
//
//  WHAT MAKES IT DYNAMIC
//  · ENERGY CURVE: every section has a start and end energy. Energy picks
//    the hat pattern (offbeats → 8ths → 16ths), opens the arp filter and
//    the shaker, so the track breathes inside each section, not only
//    between them.
//  · THE MOTIF DEVELOPS: one 8-note melody. Theme states it, the break
//    plays it upside down (inverted) on FM keys, builds hammer a fragment,
//    the drop adds an answering phrase, the bridge plays only the answer,
//    the final doubles it an octave up.
//  · FILLS: the last bar of every 8 drops the kick on beat 4 and adds a
//    snare fill. Crashes mark every 16 bars in the big sections.
//  · PRE-DROP GAP: the last half bar of each build goes silent while a
//    noise swell inhales. Then the drop lands.
//  · KEY LIFT: the final drop moves up a whole tone (D → E minor).
//  · DJ FILTER: the bridge opens from a low-pass, and the outro closes
//    the whole mix down over its last 16 bars.
//
//  MODE 0 plays the song. MODE 1–10 holds one section:
//  1 intro · 2 groove · 3 theme · 4 break · 5 build · 6 drop · 7 bridge
//  8 lift · 9 final · 10 outro.   Restart: Ctrl+. then Ctrl+Enter.
// =====================================================

const BPM = 124
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4

// ================= SONG ENGINE =================
const SONG = [
  ['intro', 32], ['groove', 16], ['theme', 32], ['break', 24], ['build', 8],
  ['drop', 32], ['bridge', 16], ['lift', 8], ['final', 32], ['outro', 32],
]
// one object per bar: section name, bar in section (b), length, progress 0 → 1 (p)
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 10, 1)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)

const ENERGY = {
  intro: [0.15, 0.45], groove: [0.5, 0.6], theme: [0.6, 0.75], break: [0.25, 0.4], build: [0.4, 0.95],
  drop: [0.85, 0.95], bridge: [0.5, 0.55], lift: [0.55, 1], final: [1, 1], outro: [0.7, 0.1],
}
const E    = T.fmap(x => { const [a, z] = ENERGY[x.name]; return a + (z - a) * x.p })
const FILL = when(x => x.b % 8 === 7 && !['break', 'build', 'lift'].includes(x.name))
const GAP  = when(x => ['build', 'lift'].includes(x.name) && x.b === x.len - 1)
const gate = GAP.pick(["1", "1 0"])                        // last bar of a build: second half silent
const LIFT = T.fmap(x => ['lift', 'final', 'outro'].includes(x.name) ? 2 : 0)
const rise = saw.slow(8)

// ================= GLOBAL =================
const KEY  = slider(2, 0, 11, 1)        // root (2 = D)
const DUCK = slider(0.45, 0, 1)
const DJF  = slider(0.5, 0, 1)          // master DJ filter: < 0.5 low-pass · > 0.5 high-pass
const autoDJF = T.fmap(x =>
  x.name === 'bridge' ? 0.38 + 0.12 * x.p :                            // opens up
  x.name === 'outro' && x.b >= 16 ? 0.5 - 0.27 * ((x.b - 16) / 15) :   // closes down
  0.5)
all(x => x.djf(autoDJF.add(DJF).sub(0.5)))

const PROG = "<0 5 2 6>".slow(2)        // scale degrees per 2 bars: i – VI – III – VII (Dm Bb F C)
const tonic = oct => note(KEY.add(LIFT).add(oct * 12))
const SCALE = "C:minor"

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const RIDE = slider(1, 0, 1, 1)
const PERC = slider(1, 0, 1, 1)

const kickMain  = on('intro', 'groove', 'theme', 'drop', 'bridge', 'final', 'outro')
const kickBuild = on('build', 'lift')

$: s(FILL.pick(["bd*4", "bd bd bd ~"])).bank("RolandTR909")
  .distort(slider(1, 0, 5)).lpf(slider(5000, 300, 12000))
  .hpf(rise.mul(kickBuild).range(20, 300))
  .gain(KICK.mul(kickMain.add(kickBuild)).mul(gate).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3").duckdepth(DUCK.mul(KICK).mul(kickMain)).duckattack(0.15)
  .orbit(1)

$: s(E.fmap(e => e < 0.4 ? 0 : e < 0.7 ? 1 : 2).pick(["[~ hh]*4", "hh*8", "hh*16"])).bank("RolandTR909")
  .velocity("[.5 .9 .6 1]*4").hpf(slider(8000, 3000, 12000))
  .gain(HATS.mul(on('intro', 'groove', 'theme', 'build', 'drop', 'bridge', 'lift', 'final', 'outro')).mul(gate).mul(slider(0.38, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.2).hpf(5000)
  .gain(HATS.mul(on('theme', 'drop', 'bridge', 'final')).mul(slider(0.4, 0, 1)))

$: s("~ cp ~ cp").bank("RolandTR909")
  .room(0.3).roomsize(4)
  .gain(CLAP.mul(on('groove', 'theme', 'drop', 'bridge', 'final')).mul(slider(0.55, 0, 1.2)))
  .orbit(6)

$: s("~ ~ ~ [sd sd [sd sd] sd], ~ ~ ~ [~ ~ lt mt]").bank("RolandTR909")       // fill on bar 8 of every 8
  .velocity("[.5 .6 .8 1]").room(0.25)
  .gain(CLAP.mul(FILL).mul(slider(0.5, 0, 1)))
  .orbit(6)

$: s("rd*8").bank("RolandTR909")
  .velocity("[1 .55]*4").hpf(4500)
  .gain(RIDE.mul(on('drop', 'final')).mul(slider(0.28, 0, 1)))

$: s("rim(5,16,2)").bank("RolandTR909")
  .delay(0.3).delaytime(DT).delayfeedback(0.4)
  .gain(PERC.mul(on('groove', 'theme', 'drop', 'bridge', 'final', 'outro')).mul(slider(0.3, 0, 1)))
  .orbit(6)

$: s("white*16").velocity("[.3 .7 .45 .85]*4").decay(0.04).sustain(0)   // shaker: opens with energy
  .bpf(E.range(4000, 8000)).bpq(1.2).pan(0.65)
  .gain(PERC.mul(E.mul(0.5)).mul(gate))

$: s("cr").bank("RolandTR909")
  .gain(when(x => ['theme', 'drop', 'final'].includes(x.name) && x.b % 16 === 0).mul(0.45))

// builds: snare roll + riser, then the half-bar gap with an inhaling swell
$: s("sd*<4!2 8!2 16!2 32!2>").bank("RolandTR909")
  .velocity(rise.range(0.35, 1)).hpf(rise.range(250, 2500)).room(0.3)
  .gain(on('build', 'lift').mul(gate).mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("white*16").decay(0.07).sustain(0).hpf(rise.range(400, 9000))
  .gain(rise.range(0.02, 0.35).mul(on('build', 'lift')).mul(gate))
  .orbit(7)

$: s("~ white").attack(BEAT * 1.9).decay(0.01).sustain(1).release(0.02)
  .hpf(1500)
  .gain(GAP.mul(slider(0.35, 0, 1)))                                     // the inhale before the drop
  .orbit(7)

// ================= BASS =================
const bassLine = T.fmap(x =>
  ['drop', 'final'].includes(x.name) ? (x.b % 4 === 3 ? 2 : 1) :
  x.name === 'bridge' ? 3 :
  ['groove', 'theme', 'build', 'lift', 'outro'].includes(x.name) ? 0 : 4)
  .pick(["[~ 0]*4", "[~ 0 0 0]*4", "[~ 0 0 0] [~ 0 0 0] [~ 0 7 0] [~ 0 4 2]", "0@3 ~ 0@2 4@2", "~"])

$: n(bassLine.add(PROG)).scale(SCALE).add(tonic(-1))                      // D2 area
  .s("sawtooth")
  .decay(slider(0.14, 0.04, 0.5)).sustain(0.1)
  .lpf(E.range(250, slider(900, 300, 3000))).lpenv(2).lpdecay(0.09)       // opens with energy
  .distort(slider(1.2, 0, 6))
  .gain(on('groove', 'theme', 'build', 'drop', 'bridge', 'lift', 'final', 'outro').mul(gate).mul(slider(0.5, 0, 1)))
  .orbit(2)

$: n(bassLine.add(PROG)).scale(SCALE).add(tonic(-2))                      // sine sub, D1 area
  .s("sine").decay(0.2).sustain(0.4)
  .gain(on('groove', 'theme', 'drop', 'bridge', 'final', 'outro').mul(slider(0.55, 0, 1)))
  .orbit(2)

// ================= ARP — the bed that grows =================
const arpOn = when(x => !(x.name === 'intro' && x.b < 16) && !(x.name === 'outro' && x.b >= 16))

$: n(E.fmap(e => e < 0.5 ? 0 : e < 0.8 ? 1 : 2)
     .pick(["[0 4]*4", "[0 2 4 7]*4", "[0 2 4 7 9 7 4 2]*2"]).add(PROG))
  .scale(SCALE).add(tonic(1)).add(note(on('final').mul(12)))
  .s(slider(0, 0, 2, 1).pick(["triangle", "sawtooth", "square"]))       // arp wave
  .decay(0.13).sustain(0)
  .lpf(E.range(300, slider(6000, 1000, 10000)))                           // the energy curve, audible
  .lpq(slider(6, 0, 20))
  .delay(0.35).delaytime(DT).delayfeedback(0.45)
  .pan(sine.range(0.3, 0.7).slow(2))
  .gain(arpOn.mul(gate).mul(slider(0.25, 0, 0.7)))
  .orbit(3)

// ================= THE MOTIF =================
//  call (scale degrees)  0 ~ 2 ~ 4 ~ 3 2 ~ 2 1 ~ 0   = D  F  A  G F  F E  D
//  answer               -1 ~ 0 ~ 2 ~ 1 0 ~ -1 -2 ~ -1 = C  D  F  E D  C Bb C
//  inverse: every interval of the call turned upside down
const motif = T.fmap(x => ({ theme: 1, break: 2, build: 3, lift: 3, drop: 4, bridge: 5, final: 6 })[x.name] ?? 0)
  .pick([
    "~",
    "<[0 ~ 2 ~ 4 ~ 3 2 ~ 2 1 ~ 0 ~ ~ ~] ~>",                                   // theme: the call, then space
    "<[0 ~ -2 ~ -4 ~ -3 -2 ~ -2 -1 ~ 0 ~ ~ ~] ~>".slow(2),                       // break: inverted, half speed
    "[0 2 4 3]*2",                                                               // builds: a hammered fragment
    "<[0 ~ 2 ~ 4 ~ 3 2 ~ 2 1 ~ 0 ~ ~ ~] [-1 ~ 0 ~ 2 ~ 1 0 ~ -1 -2 ~ -1 ~ ~ ~]>", // drop: call and answer
    "<~ [-1 ~ 0 ~ 2 ~ 1 0 ~ -1 -2 ~ -1 ~ ~ ~]>",                                 // bridge: only the answer
    "<[0 ~ 2 ~ 4 ~ 3 2 ~ 2 1 ~ 0 ~ ~ ~, 7 ~ 9 ~ 11 ~ 10 9 ~ 9 8 ~ 7 ~ ~ ~] [-1 ~ 0 ~ 2 ~ 1 0 ~ -1 -2 ~ -1 ~ ~ ~, 6 ~ 7 ~ 9 ~ 8 7 ~ 6 5 ~ 6 ~ ~ ~]>", // final: doubled an octave up
  ])

const keys = on('break')                          // the break plays it on FM keys instead of a synth

$: n(motif).scale(SCALE).add(tonic(1))
  .s(keys.pick(["supersaw", "sine"]))
  .detune(0.35)
  .fm(keys.mul(2.5)).fmh(1).fmdecay(0.4).fmsustain(0.1)
  .attack(0.005).decay(keys.mul(0.8).add(slider(0.3, 0.05, 1))).sustain(0.35).release(0.25)
  .lpf(slider(3500, 500, 9000))
  .delay(slider(0.3, 0, 0.8)).delaytime(DT).delayfeedback(0.5)
  .room(keys.mul(0.5).add(0.25)).roomsize(7)
  .gain(on('theme', 'break', 'build', 'drop', 'bridge', 'lift', 'final').mul(gate).mul(slider(0.28, 0, 0.8)))
  .orbit(4)

// ================= CHORD STABS + PAD =================
$: n("[0,2,4,6]".add(PROG)).scale(SCALE).add(tonic(0)).struct("~ x ~ ~ x ~ ~ x ~ ~ x ~ ~ ~ x ~")
  .s("square").fm(1).fmh(2)
  .decay(0.12).sustain(0).lpf(E.range(800, 3500)).hpf(300)
  .delay(0.4).delaytime(DT).delayfeedback(0.5)
  .gain(on('theme', 'drop', 'final').mul(slider(0.16, 0, 0.5)))
  .orbit(3)

$: n("[0,4,6,9]".add(PROG)).scale(SCALE).add(tonic(0))                     // root, 5th, 7th, 3rd on top
  .s("supersaw").detune(0.5)
  .attack(1.2).decay(0.5).sustain(0.8).release(2)
  .lpf(sine.slow(16).range(600, slider(3200, 800, 8000)))
  .room(0.85).roomsize(8)
  .gain(when(x => (x.name === 'intro' && x.b >= 24) || ['break', 'build', 'bridge', 'lift', 'final'].includes(x.name))
    .mul(gate).mul(slider(0.2, 0, 0.6)))
  .orbit(5)
