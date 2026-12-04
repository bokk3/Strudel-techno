// =====================================================
//  #18 — "PEAK"   ·  peak-time hard techno, 160 BPM, A minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  224 bars (about 5½ minutes):
//    intro 32 · groove 16 · acid 32 · break 16 · build 8 · DROP 32
//    low-pass drop 16 · build 8 · DROP 2 32 · outro 32
//
//  · intro: kick, hats; the master low-pass opens from 400 Hz
//  · groove: rolling rumble, clap, ride
//  · acid: a 303-style line whose filter opens across all 32 bars
//  · break: no kick, hoover + thin pad, mix closes to 900 Hz
//  · build → DROP: everything, hoover calls, acid wide
//  · LOW-PASS DROP: the whole mix pushed down to 500 Hz, the kick thuds
//    through the wall — then a build opens it back up into DROP 2
//  · DROP 2: hoover an octave up, acid at full resonance
//  · outro: kick, hats, rumble, closing down for the next DJ
//
//  NOT MID-HEAVY: rumble under RUMBLE_LP, hoover and pad high-passed at
//  MID_CUT, acid has its own high-pass (ACID_HP) so it keeps its bite
//  without filling 100–250 Hz.
//
//  MODE 0 plays the song. 1–10 holds a section:
//  1 intro · 2 groove · 3 acid · 4 break · 5 build · 6 drop · 7 low-pass drop
//  8 build 2 · 9 drop 2 · 10 outro
// =====================================================

const BPM = 160
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4

// ================= SONG ENGINE =================
const SONG = [
  ['intro', 32], ['groove', 16], ['acid', 32], ['break', 16], ['build', 8],
  ['drop', 32], ['lowdrop', 16], ['build2', 8], ['drop2', 32], ['outro', 32],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 10, 1)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const ENERGY = {
  intro: [0.3, 0.55], groove: [0.6, 0.7], acid: [0.7, 0.9], break: [0.3, 0.4], build: [0.5, 1],
  drop: [0.95, 1], lowdrop: [0.6, 0.7], build2: [0.6, 1], drop2: [1, 1], outro: [0.7, 0.3],
}
const E      = T.fmap(x => { const [a, z] = ENERGY[x.name]; return a + (z - a) * x.p })
const BUILDS = ['build', 'build2']
const FILL   = when(x => x.b % 8 === 7 && !['break', ...BUILDS].includes(x.name))
const GAP    = when(x => BUILDS.includes(x.name) && x.b === x.len - 1)
const gate   = GAP.pick(["1", "1 0"])
const rise   = saw.slow(8)

// ================= LOW-PASS CONTROL =================
const MASTER_LP = slider(20000, 100, 20000)   // whole-mix low-pass in Hz (20000 = open)
const AUTO_LP   = slider(1, 0, 1, 1)          // arrangement sweeps the master low-pass (intro, break, low-pass drop, builds, outro)
const LOWDROP   = slider(500, 150, 3000)      // how far the low-pass drop pushes the mix down (Hz)
const KICK_LP   = slider(10000, 300, 16000)   // kick low-pass
const RUMBLE_LP = slider(220, 60, 600)        // rumble low-pass
const ACID_LP   = slider(2400, 200, 8000)     // acid: highest cutoff it opens to
const SYN_LP    = slider(7000, 400, 16000)    // hoover / pad low-pass
const HAT_LP    = slider(15000, 2000, 18000)  // hats low-pass
const MID_CUT   = slider(500, 100, 3000)      // high-pass on hoover and pad
const ACID_HP   = slider(220, 40, 1200)       // high-pass on the acid

const sweep = (from, to, p) => from * (to / from) ** p
const autoHz = T.fmap(x =>
  x.name === 'intro' ? sweep(400, 20000, x.p) :
  x.name === 'break' ? sweep(20000, 900, Math.min(1, x.b / 6)) :
  x.name === 'build' ? sweep(900, 20000, x.p) :
  x.name === 'lowdrop' ? -1 :                                   // -1 = use the LOWDROP knob
  x.name === 'build2' ? -2 :                                    // -2 = open from LOWDROP back to full
  x.name === 'outro' && x.b >= 16 ? sweep(20000, 220, (x.b - 16) / 15) : 20000)
const prog = T.fmap(x => x.p)
const lpHz = autoHz.fmap(a => m => auto => low => p => {
  const target = a === -1 ? low : a === -2 ? sweep(low, 20000, p) : a
  return Math.min(m, auto ? target : 20000)
}).appLeft(MASTER_LP).appLeft(AUTO_LP).appLeft(LOWDROP).appLeft(prog)
all(x => x.djf(lpHz.fmap(hz => Math.min(0.5, hz ** 0.25 / 22))))

// ================= GLOBAL =================
const KEY  = slider(9, 0, 11, 1)      // root (9 = A)
const DUCK = slider(0.6, 0, 1)
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const ROOT = "<0!6 -2 3>"              // root movement per bar, in semitones: A A A A A A G C

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const RIDE = slider(1, 0, 1, 1)

const kickOn = on('intro', 'groove', 'acid', 'drop', 'lowdrop', 'drop2', 'outro')
const kpat   = FILL.pick(["bd*4", "bd bd bd ~"])

$: s(kpat).bank("RolandTR909")
  .distort(slider(4.5, 0, 9))                                     // kick drive
  .lpf(KICK_LP)
  .gain(KICK.mul(kickOn).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.11)
  .orbit(1)

$: s("sine").struct(kpat).freq(KEY.fmap(k => hz(k + 24)))      // tuned sine tail (A1 = 55 Hz)
  .penv(40).pdecay(0.04).decay(slider(0.24, 0.08, 0.6)).sustain(0)  // tail length
  .distort(slider(4, 0, 9)).lpf(KICK_LP)                           // tail drive
  .gain(KICK.mul(kickOn).mul(slider(0.5, 0, 1.2)))
  .orbit(1)

$: s("bd*<4!2 8!2 16!4>").bank("RolandTR909")
  .distort(4).hpf(rise.range(30, 300)).lpf(KICK_LP)
  .gain(KICK.mul(on(...BUILDS)).mul(gate).mul(0.85))
  .orbit(1)

$: s(E.fmap(e => e < 0.5 ? 0 : e < 0.85 ? 1 : 2).pick(["hh*8", "hh*16", "[hh hh hh [hh hh]]*4"])).bank("RolandTR909")
  .velocity("[.45 .9 .6 1]*4").hpf(7500).lpf(HAT_LP)
  .gain(HATS.mul(when(x => x.name !== 'break')).mul(gate).mul(slider(0.36, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.2).hpf(5000).lpf(HAT_LP)
  .gain(HATS.mul(on('groove', 'acid', 'drop', 'drop2')).mul(slider(0.45, 0, 1)))

$: s("~ [cp,sd] ~ [cp,sd]").bank("RolandTR909")
  .distort(2).hpf(slider(450, 100, 1500)).room(0.2)               // clap high-pass
  .gain(CLAP.mul(on('groove', 'acid', 'drop', 'lowdrop', 'drop2')).mul(slider(0.65, 0, 1.2)))
  .orbit(6)

$: s("~ ~ ~ [sd sd [sd sd] sd], ~ ~ ~ [~ ~ lt mt]").bank("RolandTR909")
  .hpf(400).gain(CLAP.mul(FILL).mul(0.5))
  .orbit(6)

$: s("rd*8").bank("RolandTR909")
  .velocity("[1 .5]*4").hpf(5000).lpf(HAT_LP)
  .gain(RIDE.mul(on('groove', 'drop', 'drop2')).mul(slider(0.3, 0, 1)))

$: s("cr").bank("RolandTR909").lpf(HAT_LP)
  .gain(when(x => ['acid', 'drop', 'drop2'].includes(x.name) && x.b % 16 === 0).mul(0.45))

$: s(on('build2').pick(["sd*<4!2 8!2 16!2 32!2>", "sd*<8!2 16!2 32!2 64!2>"])).bank("RolandTR909")
  .velocity(rise.range(0.4, 1)).hpf(rise.range(300, 2500))
  .gain(on(...BUILDS).mul(gate).mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("white*16").decay(0.07).sustain(0).hpf(rise.range(600, 9000))
  .gain(rise.range(0.03, 0.4).mul(on(...BUILDS)).mul(gate))
  .orbit(7)

$: s("~ white").attack(BEAT * 1.9).decay(0.01).sustain(1).release(0.02).hpf(1500)
  .gain(GAP.mul(0.35))
  .orbit(7)

// ================= RUMBLE =================
$: note("[~ 0 0 0]*4".add(ROOT).add(KEY).add(24))
  .s("sawtooth")
  .decay(slider(0.1, 0.03, 0.3)).sustain(0)
  .lpf(RUMBLE_LP).lpenv(1).lpdecay(0.06).hpf(35)
  .distort(slider(5, 0, 10))
  .room(0.25).roomsize(4)
  .gain(on('groove', 'acid', 'drop', 'lowdrop', 'drop2').add(when(x => x.name === 'outro' && x.b < 16)).mul(slider(0.75, 0, 1.3)))
  .orbit(2)

// ================= ACID =================
const ACID_PAT = slider(0, 0, 2, 1)     // 0 jack · 1 squelch · 2 octave runner
const ACID_RES = slider(0.5, 0, 1)      // resonance amount (drop 2 pushes it to the top)
const acidOpen = T.fmap(x =>            // filter opening across the song (× ACID_LP)
  x.name === 'acid' ? 0.15 + 0.85 * x.p :
  x.name === 'break' ? 0.15 :
  x.name === 'lowdrop' ? 0.35 : 1)

$: note(ACID_PAT.pick([
    "0 0 12 0 ~ 0 7 0 0 ~ 12 0 3 0 10 0",
    "0 ~ 12 0 ~ 0 ~ 10 0 ~ 7 ~ 0 12 ~ 0",
    "[0 12]*2 [0 12 10 12] [0 12]*2 [7 12 3 12]",
  ]).add(ROOT).add(KEY).add(36))
  .s("sawtooth")
  .ftype("ladder")
  .lpf(acidOpen.mul(ACID_LP))
  .lpq(on('drop2').pick([ACID_RES, 1]).mul(26).add(4))            // 4–30
  .lpenv(slider(4, 0, 8)).lpdecay(slider(0.13, 0.03, 0.5))         // acid envelope · decay
  .drive(slider(1.5, 0, 5))                                        // acid drive
  .hpf(ACID_HP)
  .decay(0.16).sustain(0.15)
  .distort(slider(2, 0, 6))
  .delay(0.2).delaytime(DT).delayfeedback(0.35)
  .gain(on('acid', 'break', 'drop', 'lowdrop', 'drop2').mul(gate).mul(slider(0.32, 0, 0.8)))
  .orbit(3)

// ================= HOOVER =================
$: note("<[0 ~ ~ 0 ~ ~ 3 ~ 5 ~ 3 ~ 0 ~ -2 ~] [0 ~ ~ 0 ~ ~ 3 ~ 7 ~ 5 ~ 3 ~ ~ ~]>"
    .add(KEY).add(60).add(on('drop2').mul(12)))
  .s("supersaw").detune(slider(0.6, 0, 1))                         // hoover width
  .penv(-6).pdecay(0.12)                                           // dive into each note
  .vib(5.5).vibmod(0.25)
  .attack(0.005).decay(0.35).sustain(0.45).release(0.1)
  .hpf(MID_CUT).lpf(SYN_LP)
  .distort(slider(1.5, 0, 6))
  .delay(0.3).delaytime(DT).delayfeedback(0.45)
  .room(on('break').mul(0.4).add(0.2)).roomsize(6)
  .gain(when(x => ['break', 'drop', 'drop2'].includes(x.name) || (x.name === 'build' && x.b >= 4)).mul(gate).mul(slider(0.24, 0, 0.7)))
  .orbit(4)

// ================= THIN PAD (break) =================
$: note("<[0,7,12,15] [-2,5,10,14] [3,10,15,19] [-4,3,8,12]>".slow(2).add(KEY).add(48))
  .s("supersaw").detune(0.5)
  .attack(1).decay(0.5).sustain(0.8).release(2)
  .hpf(MID_CUT).lpf(SYN_LP)
  .room(0.85).roomsize(8)
  .gain(on('break', 'build').mul(gate).mul(slider(0.18, 0, 0.6)))
  .orbit(5)
