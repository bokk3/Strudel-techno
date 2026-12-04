// =====================================================
//  #10 — "DEEP"   ·  deep / dub garage, 130 BPM, A minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  THE IDEA: everything breathes slowly.
//  · SUB scoops up into each note (pitch envelope from below), the dub
//    "bend in". Long notes with a swell.
//  · REESE: two saws BEAT Hz apart. At 0.3–2 Hz the beating is a slow
//    phase swirl (motion, not roughness). A filter LFO turning once
//    every 1–4 bars opens and closes it like a tide. TREM adds a
//    tempo-synced volume pulse (the "pumping" deep-garage pad trick).
//  · PAD: minor 11 chords, voiced wide so no third sits low → smooth.
//  · DUB STAB: one chord, drowned in delay feedback, every 2 bars.
// =====================================================

setcpm(130/4)
const DT = 3 * 60 / 130 / 4

// ================= GLOBAL =================
const SWING = slider(0.18, 0, 0.33)   // 59 % shuffle
const KEY   = slider(9, 0, 11, 1)     // root (9 = A → sub A1 55 Hz)
const DUCK  = slider(0.45, 0, 1)
all(x => x.swingBy(SWING, 8))

const PROG  = slider(1, 0, 2, 1)      // 0 one-chord · 1 i–i–♭VI–♭VII · 2 i–iv–♭VI–v
const roots = PROG.pick(["<0>", "<0 0 -4 -2>", "<0 5 -4 -5>"])

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK  = slider(1, 0, 1, 1)
const SNARE = slider(1, 0, 1, 1)
const HATS  = slider(1, 0, 1, 1)
const RIM   = slider(1, 0, 1, 1)
const SHAKE = slider(1, 0, 1, 1)

$: s(slider(0, 0, 2, 1).pick([            // kick: 0 2-step · 1 sparse · 2 4x4
    "bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~",
    "bd ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~",
    "bd*4",
  ])).bank("RolandTR909")
  .lpf(slider(2500, 200, 10000))           // kick softness
  .gain(KICK.mul(slider(1, 0, 1.4)))
  .duckorbit("2:3").duckdepth(DUCK.mul(KICK)).duckattack(0.15)
  .orbit(1)

$: s("~ sd ~ sd").bank("RolandTR909")
  .room(slider(0.5, 0, 1)).roomsize(6)
  .gain(SNARE.mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("[~ hh]*8").bank("RolandTR909")
  .velocity("[.6 1]*4").hpf(slider(8000, 2000, 12000))
  .gain(HATS.mul(slider(0.35, 0, 1)))

$: s("~ ~ ~ ~ ~ ~ rim ~ ~ ~ ~ rim ~ ~ ~ ~").bank("RolandTR909")
  .delay(0.5).delaytime(DT).delayfeedback(0.5)
  .gain(RIM.mul(slider(0.35, 0, 1)))
  .orbit(6)

$: s("white*16").velocity("[.25 .6 .4 .8]*4")
  .decay(0.05).sustain(0).bpf(7000).bpq(1.2).pan(0.65)
  .gain(SHAKE.mul(slider(0.25, 0, 1)))

// ================= BASSLINE (shared by sub + reese) =================
const B_PAT = slider(0, 0, 3, 1)   // 0 deep skip · 1 long swells · 2 rolling · 3 with fifth lift
const line = B_PAT.pick([
  "0@6 ~ ~ 0@2 ~ ~ -2@4",
  "<0 [3 -2]>",
  "0@3 ~ 0@3 ~ ~ ~ 0@2 ~ 3 ~ -2",
  "0@2 ~ 0 ~ ~ 0@2 ~ ~ 7@2 ~ 5 3 ~",
])
const bassNotes = line.add(roots).add(KEY).add(24)   // A1 area

// ================= SUB =================
const SUB_ON = slider(1, 0, 1, 1)

$: note(bassNotes)
  .s("sine")
  .penv(slider(3, 0, 12)).pattack(slider(0.08, 0.01, 0.4)).psustain(1)   // scoop: semitones · time
  .attack(slider(0.04, 0.005, 0.8))                                      // sub swell
  .decay(0.3).sustain(0.9).release(0.15)
  .gain(SUB_ON.mul(slider(0.75, 0, 1.2)))
  .orbit(2)

// ================= REESE =================
const R_ON   = slider(1, 0, 1, 1)
const BEAT   = slider(0.7, 0, 6)       // detune in Hz between the two saws (slow = swirl)
const R_MOVE = slider(1, 0, 3, 1)      // filter tide: 0 once / 4 bars · 1 once / 2 bars · 2 1 per bar · 3 2 per bar
const TREM   = slider(0, 0, 3, 1)      // volume pulse: 0 off · 1 quarters · 2 8ths · 3 16ths
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const rF = bassNotes.add(12).fmap(hz)

$: freq(stack(rF, rF.add(BEAT), rF.mul(0.5).add(BEAT.mul(0.37))))   // 2 saws + a lower one drifting at a different rate
  .s("sawtooth")
  .attack(slider(0.15, 0.005, 1)).decay(0.3).sustain(0.8).release(0.2)   // reese swell
  .lpf(slider(260, 60, 1500))                    // closed cutoff
  .lpq(slider(4, 0, 18))
  .lpsync(R_MOVE.pick([0.25, 0.5, 1, 2]))
  .lpdepthfrequency(slider(900, 0, 3000))        // tide depth (Hz)
  .lpdc(0).lpshape(1)
  .tremolosync(TREM.pick([1, 4, 8, 16])).tremolodepth(TREM.fmap(t => t === 0 ? 0 : 0.6))
  .distort(slider(1.5, 0, 6))
  .gain(R_ON.mul(slider(0.3, 0, 0.8)))
  .orbit(2)

// ================= PAD — minor 11, wide voicing =================
const PAD_ON = slider(1, 0, 1, 1)

$: note("[0,7,10,15,17]".add(roots).add(KEY).add(48))      // root, 5th, ♭7, ♭3 (high), 11
  .s(slider(0, 0, 2, 1).pick(["triangle", "supersaw", "sawtooth"]))   // pad wave
  .attack(slider(0.8, 0.05, 3)).decay(0.5).sustain(0.8).release(1.5)
  .lpf(sine.slow(8).range(500, slider(2200, 600, 7000)))
  .tremolosync(8).tremolodepth(slider(0.3, 0, 1))          // pad pulse (8ths)
  .room(0.8).roomsize(8)
  .gain(PAD_ON.mul(slider(0.18, 0, 0.6)))
  .orbit(3)

// ================= DUB STAB — one chord, endless echoes =================
const DUB_ON = slider(1, 0, 1, 1)

$: note("<[0,3,7,10] ~>".add(roots).add(KEY).add(48)).struct("<[~ ~ x ~] ~>")
  .s("square").fm(1).fmh(2)
  .decay(0.15).sustain(0)
  .hpf(slider(500, 100, 2000)).lpf(3500)
  .delay(slider(0.6, 0, 0.9)).delaytime(DT).delayfeedback(slider(0.7, 0, 0.9))  // echo amount · feedback
  .room(0.5).roomsize(6)
  .gain(DUB_ON.mul(slider(0.25, 0, 0.7)))
  .orbit(4)
