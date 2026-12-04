// =====================================================
//  #11 — "DETROIT"   ·  classic techno, 132 BPM, A minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  CLUB-READY: a full 184-bar arrangement (about 5½ minutes) that plays
//  by itself, with DJ-friendly 32-bar intro and outro (drums only, easy
//  to mix in and out). Every section is a multiple of 8 bars.
//
//    bars   1–32  intro    kick, hats, perc
//          33–48  groove   + bass, clap, open hat, ride
//          49–80  main     + dub chord stab
//          81–96  break    no kick: Detroit strings + echoing stab
//          97–104 build    clap roll, riser, kick comes back thin
//         105–136 drop     everything + the hypnotic sequence
//         137–152 groove
//         153–184 outro    back to drums for the next DJ
//
//  MODE 0 plays the song. MODE 1–7 holds one section live:
//  1 intro · 2 groove · 3 main · 4 break · 5 build · 6 drop · 7 outro.
//  Stop and start again (Ctrl+. then Ctrl+Enter) to restart from bar 1.
// =====================================================

setcpm(132/4)
const DT = 3 * 60 / 132 / 4

// ================= ARRANGEMENT =================
// section ids: 0 intro · 1 groove · 2 main · 3 break · 4 build · 5 drop · 6 outro
const SONG = "<0!32 1!16 2!32 3!16 4!8 5!32 1!16 6!32>"
const MODE = slider(0, 0, 7, 1)
const SEC  = SONG.fmap(t => m => Math.round(m) === 0 ? t : Math.round(m) - 1).appLeft(MODE)
const on   = (...ids) => SEC.fmap(s => ids.includes(s) ? 1 : 0)
const rise = saw.slow(8)                 // 0 → 1 across each 8-bar block (drives the build)
const swell32 = saw.slow(32)             // slow opening across a 32-bar section

// ================= GLOBAL =================
const KEY  = slider(9, 0, 11, 1)          // root (9 = A)
const DUCK = slider(0.45, 0, 1)           // kick → bass/synth pump
const ROOT = "<0!6 -2 3>".add(KEY)        // bass + chord root: mostly the tonic, a turn every 8 bars

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const OPEN = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const RIDE = slider(1, 0, 1, 1)
const PERC = slider(1, 0, 1, 1)

const kickOn = on(0, 1, 2, 4, 5, 6)

$: s("bd*4").bank("RolandTR909")
  .distort(slider(1.2, 0, 5))                       // kick drive
  .lpf(slider(6000, 300, 12000))                    // kick tone
  .hpf(rise.mul(on(4)).range(20, 250))              // thin kick during the build
  .gain(KICK.mul(kickOn).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.13)
  .orbit(1)

$: s("hh*16").bank("RolandTR909")
  .velocity("[.45 .8 .55 1]*4")
  .hpf(slider(7500, 2000, 12000))                   // hat brightness
  .gain(HATS.mul(on(0, 1, 2, 3, 4, 5, 6)).mul(slider(0.4, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.2).hpf(5000)
  .gain(OPEN.mul(on(1, 2, 5, 6)).mul(slider(0.45, 0, 1)))

$: s("~ cp ~ cp").bank("RolandTR909")
  .room(0.2).roomsize(3)
  .gain(CLAP.mul(on(1, 2, 5)).mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("rd*8").bank("RolandTR909")
  .velocity("[1 .55]*4").hpf(4000)
  .gain(RIDE.mul(on(1, 2, 5, 6)).mul(slider(0.3, 0, 1)))

$: s("rim(5,16,2), ~ [~ lt] ~ [lt mt]").bank("RolandTR909")   // rim euclid + toms
  .delay(0.3).delaytime(DT).delayfeedback(0.4)
  .gain(PERC.mul(on(0, 1, 2, 5, 6)).mul(slider(0.35, 0, 1)))
  .orbit(6)

$: s("<cr ~ ~ ~ ~ ~ ~ ~>").bank("RolandTR909")
  .gain(on(2, 5).mul(0.4))

// build: clap roll 4ths → 32nds + white-noise riser
$: s("cp*<4!2 8!2 16!2 32!2>").bank("RolandTR909")
  .velocity(rise.range(0.35, 1)).hpf(rise.range(300, 2500))
  .room(0.3).roomsize(4)
  .gain(on(4).mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("white*16").decay(0.07).sustain(0)
  .hpf(rise.range(400, 9000))
  .gain(rise.range(0.02, 0.4).mul(on(4)))
  .orbit(7)

// ================= BASS =================
const BASS_PAT = slider(2, 0, 2, 1)   // 0 offbeat · 1 rolling 16ths · 2 hypnotic (mixed)

$: note(BASS_PAT.pick([
    "[~ 0]*4",
    "[~ 0 0 0]*4",
    "[~ 0 ~ 0] [~ 0 0 ~] [~ 0 ~ 0] [~ 0 12 0]",
  ]).add(ROOT).add(24))
  .s("sawtooth")
  .decay(slider(0.12, 0.04, 0.4)).sustain(0)        // bass length
  .lpf(slider(320, 80, 1500)).lpenv(slider(2, 0, 6)).lpdecay(0.08)
  .distort(slider(1.5, 0, 6))
  .gain(on(1, 2, 5).mul(slider(0.6, 0, 1.2)))
  .orbit(2)

$: note("[~ 0]*4".add(ROOT).add(24))                 // sine sub under the bass (A1 = 55 Hz)
  .s("sine").decay(0.18).sustain(0)
  .gain(on(1, 2, 5).mul(slider(0.5, 0, 1)))
  .orbit(2)

// ================= DUB CHORD STAB =================
//  minor 7th, voiced from A3 up; the filter opens slowly over each 32-bar section
$: note("[0,3,7,10]".add(ROOT).add(48)).struct("~ ~ ~ x ~ ~ x ~ ~ ~ ~ x ~ ~ x ~")
  .s(slider(0, 0, 2, 1).pick(["sawtooth", "square", "triangle"]))   // stab wave
  .decay(slider(0.16, 0.05, 0.8)).sustain(0)
  .lpf(swell32.range(600, slider(3500, 800, 8000)))  // brightest point of the slow opening
  .hpf(250)
  .delay(slider(0.45, 0, 0.85)).delaytime(DT).delayfeedback(slider(0.55, 0, 0.85))
  .room(0.3).roomsize(5)
  .gain(on(2, 3, 5).mul(slider(0.22, 0, 0.6)))
  .orbit(3)

// ================= HYPNOTIC SEQUENCE (drop) =================
//  a 16-step loop; a filter LFO sweeps it once every 4 bars
$: note("0 0 12 0 7 0 10 0 0 0 12 0 3 0 7 5".add(ROOT).add(48))
  .s(slider(1, 0, 2, 1).pick(["sawtooth", "square", "triangle"]))   // sequence wave
  .decay(0.12).sustain(0)
  .lpf(slider(500, 150, 3000)).lpq(slider(10, 0, 25))
  .lpsync(0.25).lpdepthfrequency(slider(2500, 0, 5000)).lpdc(0).lpshape(1)
  .delay(0.3).delaytime(DT).delayfeedback(0.4)
  .pan(sine.range(0.35, 0.65).slow(4))
  .gain(on(5).mul(slider(0.3, 0, 0.8)))
  .orbit(4)

// ================= DETROIT STRINGS (break + build) =================
//  Am9 – Fmaj9 – Dm7 – Em11, wide voicing (every third above C3), slow attack
$: note("<[0,7,10,14,15] [-4,3,7,10,12] [-7,0,3,8,12] [-5,2,5,10,12]>".slow(2).add(KEY).add(48))
  .s("supersaw").detune(0.45)
  .attack(slider(1.2, 0.1, 3)).decay(0.5).sustain(0.8).release(2)
  .lpf(sine.slow(16).range(700, slider(3000, 800, 8000)))
  .room(0.85).roomsize(8)
  .gain(on(3, 4).mul(slider(0.25, 0, 0.6)))
  .orbit(5)
