// =====================================================
//  #14 — "RAVE"   ·  hard rave techno, 150 BPM, E minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  A 184-bar song (about 5 minutes) that keeps the crowd guessing:
//
//    intro 16 · groove 16 · tease 8 · build 8 · FAKE-OUT 8 · half-time 16
//    build 8 · DROP 32 · break 16 · build 8 · FINAL 32 (+1 semitone) · outro 16
//
//  THE TRICKS
//  · FAKE-OUT: the first build lands on one huge hit, then three bars of
//    near-silence and a half-time beat with no bass. The real drop comes
//    two sections later.
//  · HALF-TIME: kick on 1, snare on 3, a slow wobbling reese and the
//    hoover at half speed. Same tempo, half the pulse: heavy.
//  · DOUBLE-TIME BUILD before the real drop: the roll runs 8 → 64 per bar.
//  · CALL AND RESPONSE in the drops: the hoover calls for two bars, the
//    rave stabs answer for two.
//  · STUTTER FILLS in the final: the last bar of every 8 ratchets the
//    bass (ply) and drops the kick on beat 4.
//  · KEY LIFT: the final drop goes up one semitone (the classic rave
//    "gear change").
//  · Every build ends with a half-bar of silence and an inhale.
//
//  MODE 0 plays the song. MODE 1–12 holds one section:
//  1 intro · 2 groove · 3 tease · 4 build · 5 fake-out · 6 half-time · 7 build 2
//  8 drop · 9 break · 10 build 3 · 11 final · 12 outro.   Restart: Ctrl+. then Ctrl+Enter.
// =====================================================

const BPM = 150
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4

// ================= SONG ENGINE =================
const SONG = [
  ['intro', 16], ['groove', 16], ['tease', 8], ['build', 8], ['fakeout', 8], ['halftime', 16],
  ['build2', 8], ['drop', 32], ['break', 16], ['build3', 8], ['final', 32], ['outro', 16],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 12, 1)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)

const ENERGY = {
  intro: [0.2, 0.4], groove: [0.5, 0.6], tease: [0.6, 0.65], build: [0.5, 0.95], fakeout: [0.3, 0.55],
  halftime: [0.7, 0.8], build2: [0.6, 1], drop: [0.9, 0.95], break: [0.3, 0.4], build3: [0.5, 1],
  final: [1, 1], outro: [0.7, 0.2],
}
const E      = T.fmap(x => { const [a, z] = ENERGY[x.name]; return a + (z - a) * x.p })
const BUILDS = ['build', 'build2', 'build3']
const FILL   = when(x => x.b % 8 === 7 && ['groove', 'tease', 'drop', 'final', 'outro'].includes(x.name))
const GAP    = when(x => BUILDS.includes(x.name) && x.b === x.len - 1)
const gate   = GAP.pick(["1", "1 0"])
const IMPACT = when(x => x.name === 'fakeout' && x.b === 0)
const HUSH   = when(x => x.name === 'fakeout' && x.b >= 1 && x.b <= 3)      // near-silence after the hit
const HT     = when(x => x.name === 'halftime' || (x.name === 'fakeout' && x.b >= 4))
const CALL   = T.fmap(x => x.b % 4 < 2 ? 1 : 0)                            // bars 1–2 of 4: hoover · 3–4: stabs
const LIFT   = T.fmap(x => ['final', 'outro'].includes(x.name) ? 1 : 0)
const rise   = saw.slow(8)

// ================= GLOBAL =================
const KEY  = slider(4, 0, 11, 1)        // root (4 = E)
const DUCK = slider(0.6, 0, 1)
const DJF  = slider(0.5, 0, 1)          // master DJ filter
const autoDJF = T.fmap(x =>
  x.name === 'build2' ? 0.5 + 0.12 * x.p :                           // high-pass rising into the drop
  x.name === 'break' ? 0.4 + 0.1 * x.p :                              // low-pass opening
  x.name === 'outro' && x.b >= 8 ? 0.5 - 0.27 * ((x.b - 8) / 7) : 0.5)
all(x => x.djf(autoDJF.add(DJF).sub(0.5)))

const ROOTS = "<0 0 5 4>".slow(2)       // scale degrees, moving up so the bass stays in E1–C2: Em Em C Bm
const SCALE = "C:minor"
const tonic = oct => note(KEY.add(LIFT).add(oct * 12))

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const RIDE = slider(1, 0, 1, 1)

const four = on('intro', 'groove', 'tease', 'drop', 'final', 'outro')

$: s(FILL.pick(["bd*4", "bd bd bd ~"])).bank("RolandTR909")
  .distort(slider(3, 0, 8)).lpf(slider(7000, 500, 12000))
  .gain(KICK.mul(four).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(four)).duckattack(0.12)
  .orbit(1)

$: s("bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~").bank("RolandTR909")      // half-time kick
  .distort(3)
  .gain(KICK.mul(HT).mul(slider(1, 0, 1.4)))
  .orbit(1)

$: s("bd*<4!2 8!2 16!4>").bank("RolandTR909")                      // build kick rolls
  .distort(3).hpf(rise.range(30, 300))
  .gain(KICK.mul(on(...BUILDS)).mul(gate).mul(0.8))
  .orbit(1)

$: s("bd").bank("RolandTR909").distort(5)                          // the fake-out hit
  .gain(IMPACT.mul(1.2)).room(0.6).roomsize(8)
  .orbit(1)

$: s(E.fmap(e => e < 0.45 ? 0 : e < 0.75 ? 1 : 2).pick(["[~ hh]*4", "hh*8", "hh*16"])).bank("RolandTR909")
  .velocity("[.4 .85 .55 1]*4").hpf(slider(8000, 3000, 12000))
  .gain(HATS.mul(T.fmap(x => x.name === 'fakeout' ? (x.b === 0 ? 0 : x.b <= 3 ? 0.4 : 1) : x.name === 'break' ? 0 : 1))
    .mul(gate).mul(slider(0.35, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.22).hpf(4500)
  .gain(HATS.mul(on('groove', 'tease', 'drop', 'final')).mul(slider(0.5, 0, 1)))

$: s("~ [cp,sd] ~ [cp,sd]").bank("RolandTR909")
  .distort(1).room(0.2)
  .gain(CLAP.mul(on('groove', 'tease', 'drop', 'final')).mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("~ ~ [cp,sd] ~").bank("RolandTR909")                          // half-time snare on beat 3
  .distort(1).room(0.45).roomsize(6)
  .gain(CLAP.mul(HT).mul(slider(0.75, 0, 1.2)))
  .orbit(6)

$: s("~ ~ ~ [sd sd sd [sd sd]], ~ ~ ~ [~ lt mt ht]").bank("RolandTR909")
  .velocity("[.5 .6 .8 1]").gain(CLAP.mul(FILL).mul(0.5))
  .orbit(6)

$: s("rd*8").bank("RolandTR909")
  .velocity("[1 .55]*4").hpf(5000)
  .gain(RIDE.mul(on('drop', 'final')).mul(slider(0.3, 0, 1)))

$: s("cr").bank("RolandTR909")
  .gain(when(x => (['drop', 'final'].includes(x.name) && x.b % 8 === 0) || (x.name === 'fakeout' && x.b === 0)).mul(0.5))

// builds: snare rolls (the one before the real drop runs double-time) + riser + inhale
$: s(on('build2').pick(["sd*<4!2 8!2 16!2 32!2>", "sd*<8!2 16!2 32!2 64!2>"])).bank("RolandTR909")
  .velocity(rise.range(0.4, 1)).hpf(rise.range(200, 2500))
  .gain(on(...BUILDS).mul(gate).mul(slider(0.65, 0, 1.2)))
  .orbit(6)

$: s("white*16").decay(0.07).sustain(0).hpf(rise.range(400, 9500))
  .gain(rise.range(0.03, 0.4).mul(on(...BUILDS)).mul(gate))
  .orbit(7)

$: s("~ white").attack(BEAT * 1.9).decay(0.01).sustain(1).release(0.02).hpf(1500)
  .gain(GAP.mul(slider(0.35, 0, 1)))
  .orbit(7)

// ================= RUMBLE BASS (4x4 sections) =================
const stutter = when(x => x.name === 'final' && x.b % 8 === 7)

$: n("[~ 0 0 0]*4".add(ROOTS)).scale(SCALE).add(tonic(-2))
  .ply(stutter.add(1))                                   // final: ratchet the fill bars
  .s("sawtooth")
  .decay(slider(0.1, 0.03, 0.4)).sustain(0)
  .lpf(E.range(150, slider(400, 100, 2000))).lpenv(1.5).lpdecay(0.07)
  .distort(slider(5, 0, 10))
  .room(0.3).roomsize(4)
  .gain(on('groove', 'tease', 'drop', 'final', 'outro').mul(slider(0.75, 0, 1.2)))
  .orbit(2)

// ================= HALF-TIME REESE =================
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const htNotes = n("<[0@3 ~] [-2@2 ~ -3]>".add(ROOTS)).scale(SCALE).add(tonic(-1))

$: htNotes
  .s("sawtooth").detune(0.3)
  .add(note("[0, 0.12]"))                                // two saws 12 cents apart = slow phasing
  .attack(0.05).decay(0.4).sustain(0.8).release(0.15)
  .lpf(200).lpq(8).lpsync(2).lpdepthfrequency(slider(1600, 0, 4000)).lpdc(0).lpshape(1)   // half-note wobble
  .distort(slider(3, 0, 8))
  .gain(on('halftime').mul(slider(0.45, 0, 1)))
  .orbit(2)

$: htNotes.add(note(-12)).s("sine").attack(0.03).decay(0.4).sustain(0.9).release(0.15)
  .gain(on('halftime').mul(slider(0.55, 0, 1)))
  .orbit(2)

// ================= HOOVER LEAD =================
const callPat = "<[0 ~ ~ 0 ~ ~ 2 ~ 4 ~ 2 ~ 0 ~ -1 ~] [0 ~ ~ 0 ~ ~ 2 ~ 5 ~ 4 ~ 2 ~ ~ ~]>"
const leadGain = T.fmap(x =>
  ['drop', 'final'].includes(x.name) ? (x.b % 4 < 2 ? 1 : 0) :          // call bars only
  x.name === 'tease' ? 0.6 :
  ['break', 'halftime', 'build3'].includes(x.name) ? 1 :
  x.name === 'fakeout' && x.b >= 1 ? 0.7 : 0)
const leadSlow = on('halftime')                                           // half-time: half speed

$: n(leadSlow.pick([callPat, callPat.slow(2)])).scale(SCALE).add(tonic(1)).add(note(on('final').mul(12)))
  .s("supersaw").detune(slider(0.6, 0, 1))                              // hoover width
  .penv(slider(-5, -24, 24)).pdecay(0.12)                               // dive into each note
  .vib(slider(5.5, 0, 12)).vibmod(slider(0.25, 0, 1))
  .attack(0.005).decay(0.35).sustain(0.5).release(0.1)
  .lpf(T.fmap(x => ['tease', 'fakeout'].includes(x.name) ? 900 : 4500))  // filtered tease
  .distort(slider(1.5, 0, 6))
  .delay(0.3).delaytime(DT).delayfeedback(0.45)
  .room(on('break').mul(0.4).add(0.2)).roomsize(6)
  .gain(leadGain.mul(gate).mul(slider(0.28, 0, 0.8)))
  .orbit(3)

// ================= RAVE STABS (the answer) =================
const stabGain = T.fmap(x =>
  ['drop', 'final'].includes(x.name) ? (x.b % 4 < 2 ? 0.35 : 1) :        // quieter under the call, loud in the answer
  x.name === 'groove' && x.b >= 8 ? 0.5 : 0)

$: n("[0,2,4,7]".add(ROOTS)).scale(SCALE).add(tonic(0))
  .struct("x ~ ~ x ~ ~ x ~ ~ ~ x ~ x ~ ~ ~")
  .s("supersaw").detune(0.5)
  .decay(slider(0.18, 0.05, 0.8)).sustain(0)
  .lpf(E.range(1200, 5000))
  .room(0.3).roomsize(5)
  .gain(stabGain.mul(slider(0.22, 0, 0.6)))
  .orbit(4)

$: n("[0,2,4,7]").scale(SCALE).add(tonic(0))                               // the fake-out chord hit
  .s("supersaw").detune(0.6).decay(1.5).sustain(0)
  .room(0.8).roomsize(9).delay(0.5).delaytime(DT).delayfeedback(0.6)
  .gain(IMPACT.mul(0.3))
  .orbit(4)

// ================= PAD =================
$: n("[0,4,6,9]".add(ROOTS)).scale(SCALE).add(tonic(0))
  .s("supersaw").detune(0.55)
  .attack(1).decay(0.5).sustain(0.8).release(2)
  .lpf(sine.slow(8).range(600, slider(3000, 800, 8000)))
  .room(0.85).roomsize(8)
  .gain(on('break', 'build3').add(HUSH).mul(gate).mul(slider(0.22, 0, 0.6)))
  .orbit(5)
