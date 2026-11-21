// =====================================================
//  HARD TECHNO #2 — "ROLLER"            strudel.cc
//  Ctrl+Enter = play / update    Ctrl+. = stop
//
//  HOW THE CONTROLS WORK
//  · 0/1 sliders are switches: drag left = OFF, right = ON
//  · 0..N sliders pick a pattern / sound from a list (see comments)
//  · everything else is a normal knob — move it while it plays
// =====================================================

setcpm(152/4)                   // tempo (BPM/4)
const DT = 3 * 60 / 152 / 4     // dotted-8th delay time, follows tempo if you change both

// ================= GLOBAL =================
const ROOT = slider(0, -5, 6, 1)   // key shift in semitones (0 = C minor)
const DUCK = slider(0.6, 0, 1)     // sidechain: how hard the kick pumps bass + synths

// ================= DRUM PANEL  (0 = off · 1 = on) =================
const KICK  = slider(1, 0, 1, 1)
const CLAP  = slider(1, 0, 1, 1)
const HATS  = slider(1, 0, 1, 1)
const OPEN  = slider(1, 0, 1, 1)
const RIDE  = slider(0, 0, 1, 1)
const PERC  = slider(1, 0, 1, 1)
const FILL  = slider(0, 0, 1, 1)   // snare/tom fill at the end of every 4th bar
const CRASH = slider(1, 0, 1, 1)   // crash every 8 bars

// ================= DRUMS =================
$: s("bd*4").bank("RolandTR909")
  .distort(slider(3, 0, 8))              // kick drive
  .lpf(slider(6000, 300, 12000))         // kick tone
  .gain(KICK.mul(slider(1, 0, 1.4)))     // kick level
  .duckorbit("2:3:4:5").duckdepth(DUCK.mul(KICK)).duckattack(0.15)
  .orbit(1)

$: s("~ cp ~ cp").bank("RolandTR909")
  .distort(1).room(0.25).roomsize(3)
  .gain(CLAP.mul(slider(0.7, 0, 1.2)))
  .orbit(6)

$: s("hh*16").bank("RolandTR909")
  .velocity("[.5 .8 .6 1]*4")
  .hpf(slider(7000, 2000, 12000))        // hat brightness
  .pan(sine.range(0.3, 0.7).fast(2))
  .gain(HATS.mul(slider(0.5, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .hpf(3000)
  .gain(OPEN.mul(slider(0.5, 0, 1)))

$: s("rd*8").bank("RolandTR909")
  .velocity("[1 .6]*4").hpf(4000)
  .gain(RIDE.mul(slider(0.35, 0, 1)))

$: s(slider(0, 0, 2, 1).pick([           // perc pattern: 0 · 1 · 2
    "rim(5,16,2)",
    "[~ rim ~ ~ ~ rim ~ rim]*2",
    "rim(7,16,3), ~ [~ lt]",
  ])).bank("RolandTR909")
  .speed(slider(1, 0.5, 2))              // perc pitch
  .delay(slider(0.3, 0, 0.8)).delaytime(DT).delayfeedback(0.5)
  .gain(PERC.mul(slider(0.45, 0, 1)))
  .orbit(6)

$: s("<~ ~ ~ [~ ~ [sd sd sd sd] [sd*4, [lt mt ht ht]]]>").bank("RolandTR909")
  .gain(FILL.mul(0.6))

$: s("<cr ~ ~ ~ ~ ~ ~ ~>").bank("RolandTR909")
  .gain(CRASH.mul(0.45))

// ================= BASS =================
const BASS_ON  = slider(1, 0, 1, 1)
const BASS_PAT = slider(0, 0, 5, 1)   // 0 roller · 1 roller+ · 2 offbeat · 3 gallop · 4 acid run · 5 minor walk
const BASS_WAV = slider(0, 0, 3, 1)   // 0 saw · 1 square · 2 supersaw · 3 sine (sub)
const BASS_OCT = slider(0, 0, 2, 1)   // octave up

$: note(BASS_PAT.pick([
    "[~ 0 0 0]*4",
    "[~ 0 0 0] [~ 0 0 0] [~ 0 0 12] [~ 3 0 -2]",
    "[~ 0]*4",
    "[~ ~ 0 0]*4",
    "0 0 12 0 3 0 -2 0 0 12 0 7 0 3 -2 0",
    "<[~ 0 0 0]*4 [~ 0 0 0]*4 [~ 3 3 3]*4 [~ -2 -2 -2]*4>",
  ]).add(ROOT).add(BASS_OCT.mul(12)).add(24))
  .s(BASS_WAV.pick(["sawtooth", "square", "supersaw", "sine"]))
  .decay(slider(0.1, 0.03, 0.4)).sustain(0)   // note length
  .lpf(slider(260, 60, 2000))                 // cutoff
  .lpq(slider(2, 0, 20))                      // resonance
  .lpenv(slider(1, 0, 6)).lpdecay(0.08)       // filter "pluck"
  .distort(slider(4, 0, 10))                  // dirt
  .degradeBy(slider(0, 0, 0.7))               // randomly drop notes = variation
  .room(slider(0.3, 0, 1)).roomsize(4)        // rumble smear
  .gain(BASS_ON.mul(slider(0.8, 0, 1.2)))
  .orbit(2)

// ================= SYNTH 1 — ACID =================
const ACID_ON  = slider(1, 0, 1, 1)
const ACID_PAT = slider(0, 0, 3, 1)   // 0 classic · 1 sparse · 2 arp · 3 one-note jack
const ACID_WAV = slider(0, 0, 1, 1)   // 0 saw · 1 square

$: note(ACID_PAT.pick([
    "0 [0 12] 3 0 [-5 0] 12 -2 [0 3]",
    "0 ~ 12 0 ~ 0 10 ~ 0 7 ~ 0 3 ~ 12 0",
    "<[0 3 7 12]*4 [0 3 7 10]*4 [-4 0 3 8]*4 [-2 2 5 10]*4>",
    "[0 0 12 0]*4",
  ]).add(ROOT).add(36))
  .s(ACID_WAV.pick(["sawtooth", "square"]))
  .velocity("[1 .7 .85 .7]*4")
  .lpf(slider(500, 100, 4000))           // cutoff
  .lpq(slider(14, 0, 30))                // resonance
  .lpenv(slider(4, 0, 8))                // envelope amount
  .lpdecay(slider(0.12, 0.03, 0.5))      // envelope decay
  .decay(0.18).sustain(0.1)
  .distort(slider(2, 0, 6))              // drive
  .delay(slider(0.25, 0, 0.8)).delaytime(DT).delayfeedback(0.45)
  .gain(ACID_ON.mul(slider(0.45, 0, 1)))
  .orbit(3)

// ================= SYNTH 2 — CHORD STABS =================
const STAB_ON  = slider(1, 0, 1, 1)
const STAB_RHY = slider(0, 0, 3, 1)   // rhythm: 0 3-over-8 · 1 offbeats · 2 syncopated · 3 one hit per bar
const STAB_PRG = slider(0, 0, 2, 1)   // progression: 0 i-i-VI-VII · 1 dark 7ths · 2 power chord
const STAB_WAV = slider(0, 0, 2, 1)   // 0 supersaw · 1 square · 2 saw

const chords = STAB_PRG.pick([
  "<[0,3,7,12] [0,3,7,12] [-4,0,3,8] [-2,2,5,10]>",
  "<[0,3,7,10] [0,3,7,10] [-5,-2,3,7] [-7,-3,0,5]>",
  "<[0,7,12] [0,7,12] [-4,3,8] [-2,5,10]>",
])

$: note(STAB_RHY.pick([
    chords.struct("x(3,8,2)"),
    chords.struct("[~ x]*4"),
    chords.struct("x ~ ~ x ~ ~ x ~ ~ ~ x ~ ~ x ~ ~"),
    chords.struct("x ~ ~ ~"),
  ]).add(ROOT).add(48))
  .s(STAB_WAV.pick(["supersaw", "square", "sawtooth"]))
  .detune(slider(0.5, 0, 1))             // width (supersaw)
  .decay(slider(0.2, 0.05, 1)).sustain(0) // stab length
  .lpf(slider(2500, 300, 8000))          // brightness
  .room(slider(0.5, 0, 1)).roomsize(4)   // space
  .gain(STAB_ON.mul(slider(0.3, 0, 0.8)))
  .orbit(4)

// ================= SYNTH 3 — LEAD / HOOVER / SCREECH =================
const LEAD_ON  = slider(0, 0, 1, 1)
const LEAD_PAT = slider(0, 0, 3, 1)   // 0 hook · 1 falling · 2 octave jump · 3 long notes
const LEAD_WAV = slider(0, 0, 2, 1)   // 0 supersaw (hoover) · 1 square (screech) · 2 saw
const LEAD_OCT = slider(1, 0, 2, 1)

$: note(LEAD_PAT.pick([
    "0 ~ ~ 0 ~ ~ 0 ~ 3 ~ ~ 3 ~ ~ 2 ~",
    "<[12 ~ 10 ~ 7 ~ 3 ~] [5 ~ 3 ~ 2 ~ -2 ~]>",
    "[0 12]*4",
    "<0 3 -4 -2>",
  ]).add(ROOT).add(LEAD_OCT.mul(12)).add(48))
  .s(LEAD_WAV.pick(["supersaw", "square", "sawtooth"]))
  .fm(slider(0, 0, 8))                   // FM grit
  .vib(slider(0, 0, 8)).vibmod(0.3)      // vibrato speed (hoover wobble)
  .penv(slider(0, -24, 24)).pdecay(0.15) // pitch dive / zap
  .attack(0.005)
  .decay(slider(0.25, 0.05, 2))          // note length
  .sustain(slider(0.3, 0, 1)).release(0.1)
  .lpf(slider(3000, 300, 10000))         // brightness
  .delay(slider(0.35, 0, 0.8)).delaytime(DT).delayfeedback(0.5)
  .room(0.4).roomsize(5)
  .gain(LEAD_ON.mul(slider(0.3, 0, 0.8)))
  .orbit(5)
