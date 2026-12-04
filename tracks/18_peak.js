// =====================================================
//  #18 — "PEAK"   ·  broken-kick hard groove techno, 160 BPM, A minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  The opposite of #17: #17 is a straight industrial pound, this one
//  swings and stumbles. 224 bars (about 5½ minutes):
//
//    intro 16 · groove 16 · acid 32 · break 16 · build 8 · DROP 32
//    low-pass drop 16 · build 8 · DROP 2 32 · outro 32
//
//  · BROKEN KICK: a 3-3-2 kick (the tresillo) in the intro, groove, acid
//    and low-pass drop. It only goes four-to-the-floor in the two drops,
//    so the drops land as a change of gait, not just of volume.
//  · intro: toms, rim and shaker on that broken kick, the whole mix
//    opening from a thin HIGH-pass (not a low-pass like #17)
//  · acid: a 303 line whose filter opens across all 32 bars
//  · SHOUT: a saw sung through vowel formants, a rave "hey / oh" call
//  · LOW-PASS DROP: the mix pushed behind a 500 Hz wall (LOWDROP knob),
//    then a double-time build into DROP 2 with the acid at full resonance
//  · SHUFFLE on the hats and percussion (SWING) for a hard-groove feel
//
//  NOT MID-HEAVY: rumble under RUMBLE_LP, shout and pad high-passed at
//  MID_CUT, acid has its own high-pass (ACID_HP).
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
  ['intro', 16], ['groove', 16], ['acid', 32], ['break', 16], ['build', 8],
  ['drop', 32], ['lowdrop', 16], ['build2', 8], ['drop2', 32], ['outro', 32],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 10, 1)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const BUILDS = ['build', 'build2']
const BROKEN = ['intro', 'groove', 'acid', 'lowdrop']          // sections with the 3-3-2 kick
const FILL   = when(x => x.b % 8 === 7 && !['break', ...BUILDS].includes(x.name))
const GAP    = when(x => BUILDS.includes(x.name) && x.b === x.len - 1)
const gate   = GAP.pick(["1", "1 0"])
const rise   = saw.slow(8)

// ================= LOW-PASS CONTROL =================
const MASTER_LP = slider(20000, 100, 20000)   // whole-mix low-pass in Hz (20000 = open)
const AUTO_LP   = slider(1, 0, 1, 1)          // song sweeps: intro opens from high-pass, break closes, low-pass drop, builds open, outro closes
const LOWDROP   = slider(500, 150, 3000)      // how far the low-pass drop pushes the mix down (Hz)
const KICK_LP   = slider(10000, 300, 16000)   // kick low-pass
const RUMBLE_LP = slider(220, 60, 600)        // rumble low-pass
const ACID_LP   = slider(2400, 200, 8000)     // acid: highest cutoff it opens to
const SYN_LP    = slider(7000, 400, 16000)    // shout / pad low-pass
const HAT_LP    = slider(15000, 2000, 18000)  // hats and percussion low-pass
const MID_CUT   = slider(600, 100, 3000)      // high-pass on shout and pad
const ACID_HP   = slider(220, 40, 1200)       // high-pass on the acid

const sweep = (from, to, p) => from * (to / from) ** p
const toDjf = hz => Math.min(0.5, hz ** 0.25 / 22)            // Hz → DJ-filter low-pass value (0.5 = open)
// the DJ filter value per bar: > 0.5 is high-pass (intro), < 0.5 low-pass
const djfAuto = T.fmap(x => m => auto => low => {
  if (!auto) return toDjf(m)
  const lp = x.name === 'break'   ? sweep(20000, 900, Math.min(1, x.b / 6)) :
             x.name === 'build'   ? sweep(900, 20000, x.p) :
             x.name === 'lowdrop' ? low :
             x.name === 'build2'  ? sweep(low, 20000, x.p) :
             x.name === 'outro' && x.b >= 16 ? sweep(20000, 220, (x.b - 16) / 15) : 20000
  if (x.name === 'intro' && m >= 20000) return 0.78 - 0.28 * x.p  // thin high-pass opening to neutral
  return toDjf(Math.min(m, lp))
}).appLeft(MASTER_LP).appLeft(AUTO_LP).appLeft(LOWDROP)
all(x => x.djf(djfAuto))

// ================= GLOBAL =================
const KEY   = slider(9, 0, 11, 1)     // root (9 = A)
const DUCK  = slider(0.6, 0, 1)
const SWING = slider(0.1, 0, 0.3)     // shuffle on hats and percussion
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const ROOT = "<0!6 -2 3>"              // semitones per bar: A A A A A A G C

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const PERC = slider(1, 0, 1, 1)

const kickOn = on('intro', 'groove', 'acid', 'drop', 'lowdrop', 'drop2', 'outro')
const kpat = T.fmap(x => BROKEN.includes(x.name) ? (x.b % 8 === 7 ? 2 : 0) : (x.b % 8 === 7 ? 3 : 1))
  .pick([
    "bd ~ ~ bd ~ ~ bd ~ bd ~ ~ bd ~ ~ bd ~",          // 3-3-2 + 3-3-2: the broken kick
    "bd*4",
    "bd ~ ~ bd ~ ~ bd ~ bd ~ bd bd ~ bd bd bd",       // broken fill
    "bd bd bd [bd bd]",
  ])

$: s(kpat).bank("RolandTR909")
  .distort(slider(3.5, 0, 9))                         // kick drive
  .lpf(KICK_LP)
  .gain(KICK.mul(kickOn).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.1)
  .orbit(1)

$: s("sine").struct(kpat).freq(KEY.fmap(k => hz(k + 24)))   // tuned sine tail (A1)
  .penv(38).pdecay(0.035).decay(slider(0.2, 0.06, 0.5)).sustain(0)  // tail length
  .distort(3).lpf(KICK_LP)
  .gain(KICK.mul(kickOn).mul(slider(0.5, 0, 1.2)))
  .orbit(1)

$: s("bd*<4!2 8!2 16!4>").bank("RolandTR909")
  .distort(3).hpf(rise.range(30, 300)).lpf(KICK_LP)
  .gain(KICK.mul(on(...BUILDS)).mul(gate).mul(0.85))
  .orbit(1)

// percussion groove: toms + rim + shaker, swung
$: s("[lt ~ ~ mt ~ ~ lt ~ ~ ht ~ ~ mt ~ lt ~], rim(5,16,3)").bank("RolandTR909")
  .velocity("[1 .6 .8 .6]*4").hpf(150).lpf(HAT_LP)
  .delay(0.2).delaytime(DT).delayfeedback(0.3)
  .swingBy(SWING, 8)
  .gain(PERC.mul(on('intro', 'groove', 'acid', 'lowdrop', 'outro')).mul(slider(0.45, 0, 1)))
  .orbit(6)

$: s("white*16").velocity("[.3 .8 .5 1]*4").decay(0.04).sustain(0)     // shaker
  .bpf(7000).bpq(1.2).pan(0.65)
  .swingBy(SWING, 8)
  .gain(PERC.mul(when(x => x.name !== 'break')).mul(gate).mul(slider(0.3, 0, 1)))

$: s(on('drop', 'drop2').pick(["[~ hh]*8", "hh*16"])).bank("RolandTR909")
  .velocity("[.5 .9 .6 1]*4").hpf(7500).lpf(HAT_LP)
  .swingBy(SWING, 8)
  .gain(HATS.mul(on('groove', 'acid', 'build', 'drop', 'build2', 'drop2', 'outro')).mul(gate).mul(slider(0.36, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.18).hpf(5000).lpf(HAT_LP)
  .gain(HATS.mul(on('drop', 'drop2')).mul(slider(0.45, 0, 1)))

$: s(on('drop', 'drop2').pick(["~ ~ [cp,sd] ~", "~ [cp,sd] ~ [cp,sd]"])).bank("RolandTR909")   // half-feel clap on the broken kick
  .distort(2).hpf(slider(450, 100, 1500)).room(0.25).roomsize(4)                         // clap high-pass
  .gain(CLAP.mul(on('groove', 'acid', 'drop', 'lowdrop', 'drop2')).mul(slider(0.65, 0, 1.2)))
  .orbit(6)

$: s("~ ~ ~ [sd sd [sd sd] sd], ~ ~ ~ [~ ~ lt mt]").bank("RolandTR909")
  .hpf(400).gain(CLAP.mul(FILL).mul(0.5))
  .orbit(6)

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

// ================= RUMBLE (follows the kick's gait) =================
$: note(on('drop', 'drop2').pick(["[~ 0 0]@3 [~ 0 0]@3 [~ 0]@2 [~ 0 0]@3 [~ 0 0]@3 [~ 0]@2", "[~ 0 0 0]*4"]).add(ROOT).add(KEY).add(24))
  .s("sawtooth")
  .decay(slider(0.09, 0.03, 0.3)).sustain(0)
  .lpf(RUMBLE_LP).lpenv(1).lpdecay(0.06).hpf(35)
  .distort(slider(5, 0, 10))
  .room(0.25).roomsize(4)
  .gain(on('groove', 'acid', 'drop', 'lowdrop', 'drop2').add(when(x => x.name === 'outro' && x.b < 16)).mul(slider(0.75, 0, 1.3)))
  .orbit(2)

// ================= ACID (the lead) =================
const ACID_PAT = slider(0, 0, 2, 1)     // 0 jack · 1 squelch · 2 octave runner
const ACID_RES = slider(0.5, 0, 1)      // resonance (drop 2 pushes it to the top)
const acidOpen = T.fmap(x =>
  x.name === 'acid' ? 0.15 + 0.85 * x.p :
  x.name === 'break' ? 0.2 :
  x.name === 'lowdrop' ? 0.35 : 1)

$: note(ACID_PAT.pick([
    "0 0 12 0 ~ 0 7 0 0 ~ 12 0 3 0 10 0",
    "0 ~ 12 0 ~ 0 ~ 10 0 ~ 7 ~ 0 12 ~ 0",
    "[0 12]*2 [0 12 10 12] [0 12]*2 [7 12 3 12]",
  ]).add(ROOT).add(KEY).add(36))
  .s("sawtooth")
  .ftype("ladder")
  .lpf(acidOpen.mul(ACID_LP))
  .lpq(on('drop2').pick([ACID_RES, 1]).mul(26).add(4))
  .lpenv(slider(4, 0, 8)).lpdecay(slider(0.13, 0.03, 0.5))     // acid envelope · decay
  .drive(slider(1.5, 0, 5))
  .hpf(ACID_HP)
  .decay(0.16).sustain(0.15)
  .distort(slider(2, 0, 6))
  .delay(on('break').mul(0.3).add(0.15)).delaytime(DT).delayfeedback(0.45)
  .gain(on('acid', 'break', 'build', 'drop', 'lowdrop', 'build2', 'drop2').mul(gate).mul(slider(0.32, 0, 0.8)))
  .orbit(3)

// ================= SHOUT (formant "hey / oh") =================
$: note("<[~ 12 ~ ~ ~ 12 ~ ~] [~ 12 ~ ~ ~ 15 ~ 12]>".add(KEY).add(48).add(on('drop2').mul(12)))
  .s("sawtooth").add(note("[0, 0.15]"))
  .vowel("<o a>*4")
  .penv(-7).pdecay(0.08)                            // drops into each shout
  .decay(slider(0.18, 0.05, 0.6)).sustain(0)        // shout length
  .hpf(MID_CUT).lpf(SYN_LP)
  .distort(2)
  .delay(0.35).delaytime(DT).delayfeedback(0.5)
  .room(0.3).roomsize(6)
  .gain(on('break', 'drop', 'drop2').add(when(x => x.name === 'build' && x.b >= 4)).mul(gate).mul(slider(0.3, 0, 0.8)))
  .orbit(4)

// ================= THIN PAD (break) =================
$: note("<[0,7,12,15] [-2,5,10,14] [3,10,15,19] [-4,3,8,12]>".slow(2).add(KEY).add(48))
  .s("sawtooth")
  .attack(1).decay(0.5).sustain(0.7).release(2)
  .hpf(MID_CUT).lpf(SYN_LP)
  .room(0.85).roomsize(8)
  .gain(on('break', 'build').mul(gate).mul(slider(0.16, 0, 0.6)))
  .orbit(5)
