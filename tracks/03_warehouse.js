// =====================================================
//  HARD TECHNO #3 — "WAREHOUSE"  (with breakdown + pre-drop)
//  strudel.cc    Ctrl+Enter = play / update    Ctrl+. = stop
//
//  · 0/1 sliders are switches: left = OFF, right = ON
//  · 0..N sliders pick a pattern / sound from a list (see comments)
//  · MODE slider (right below) runs the arrangement live
// =====================================================

setcpm(158/4)
const DT = 3 * 60 / 158 / 4      // dotted-8th delay time in seconds

// ================= ARRANGEMENT =================
//  MODE   0 = DROP    1 = BREAKDOWN    2 = PRE-DROP (build-up)
//
//  Breakdown: kick, bass + main drums drop out, a pad fades in,
//             stabs/lead get long and washy, acid gets filtered down.
//  Pre-drop:  4-bar build: kick + snare rolls speed up (4ths→8ths→16ths→32nds),
//             white-noise riser, everything gets high-passed.
//             Flip MODE back to 0 when the roll hits 32nds = the drop lands.
//             (the build loops every 4 bars, so watch the highlighted
//              <4 8 16 32> in the snare line to time it)
const MODE  = slider(0, 0, 2, 1)
const DROP  = MODE.fmap(m => Math.round(m) === 0 ? 1 : 0)
const BRK   = MODE.fmap(m => Math.round(m) === 1 ? 1 : 0)
const BUILD = MODE.fmap(m => Math.round(m) === 2 ? 1 : 0)
const NOBRK = MODE.fmap(m => Math.round(m) === 1 ? 0 : 1)   // drop or build
const rise  = saw.slow(4)                                   // 0 → 1 over 4 bars
const sweep = rise.mul(BUILD)                               // only moves during build

// ================= GLOBAL =================
const ROOT = slider(5, -5, 7, 1)   // key in semitones from C (5 = F minor)
const DUCK = slider(0.7, 0, 1)     // sidechain pump amount

// ================= DRUM PANEL  (0 = off · 1 = on) =================
const KICK  = slider(1, 0, 1, 1)
const CLAP  = slider(1, 0, 1, 1)
const HATS  = slider(1, 0, 1, 1)
const OPEN  = slider(1, 0, 1, 1)
const RIDE  = slider(1, 0, 1, 1)
const PERC  = slider(1, 0, 1, 1)
const FILL  = slider(0, 0, 1, 1)   // fill at the end of every 4th bar (drop only)
const CRASH = slider(1, 0, 1, 1)

// ================= DRUMS =================
$: s("bd*4").bank(slider(0, 0, 1, 1).pick(["RolandTR909", "RolandTR808"]))  // kick: 0 909 · 1 808
  .distort(slider(4, 0, 8))               // kick drive
  .lpf(slider(7000, 300, 12000))          // kick tone
  .gain(KICK.mul(DROP).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3:4:5").duckdepth(DUCK.mul(KICK).mul(DROP)).duckattack(0.14)
  .orbit(1)

// build-up kick roll (only in MODE 2)
$: s("bd*<4 4 8 16>").bank("RolandTR909")
  .distort(3)
  .hpf(sweep.range(20, 300))
  .gain(KICK.mul(BUILD).mul(0.9))
  .orbit(1)

// build-up snare roll (only in MODE 2)
$: s("sd*<4 8 16 32>").bank("RolandTR909")
  .velocity(rise.range(0.4, 1))
  .hpf(rise.range(200, 2500))
  .room(0.3).roomsize(3)
  .gain(BUILD.mul(slider(0.7, 0, 1)))     // snare roll level
  .orbit(7)

// white-noise riser (only in MODE 2)
$: s("white*16").decay(0.08).sustain(0)
  .hpf(rise.range(400, 9000))
  .gain(rise.range(0.03, 0.45).mul(BUILD).mul(slider(1, 0, 1.5)))  // riser level
  .orbit(7)

$: s("~ cp ~ cp").bank("RolandTR909")
  .distort(1.5).room(0.25).roomsize(3)
  .gain(CLAP.mul(DROP).mul(slider(0.7, 0, 1.2)))
  .orbit(6)

$: s("hh*16").bank("RolandTR909")
  .velocity("[.5 .8 .6 1]*4")
  .hpf(slider(7500, 2000, 12000))         // hat brightness
  .pan(sine.range(0.3, 0.7).fast(2))
  .gain(HATS.mul(NOBRK).mul(slider(0.5, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .hpf(3000)
  .gain(OPEN.mul(DROP).mul(slider(0.5, 0, 1)))

$: s("rd*8").bank("RolandTR909")
  .velocity("[1 .6]*4").hpf(4000)
  .gain(RIDE.mul(DROP).mul(slider(0.3, 0, 1)))

$: s(slider(0, 0, 2, 1).pick([            // perc pattern: 0 · 1 · 2
    "rim(5,16,2)",
    "[~ rim ~ rim ~ ~ rim ~]*2, ~ ~ ~ [~ mt]",
    "rim(7,16,1), [~ lt]*2",
  ])).bank("RolandTR909")
  .speed(slider(1, 0.5, 2))               // perc pitch
  .delay(slider(0.3, 0, 0.8)).delaytime(DT).delayfeedback(0.5)
  .gain(PERC.mul(NOBRK).mul(slider(0.45, 0, 1)))
  .orbit(6)

$: s("<~ ~ ~ [~ ~ [sd sd sd sd] [sd*4, [lt mt ht ht]]]>").bank("RolandTR909")
  .gain(FILL.mul(DROP).mul(0.6))

$: s("<cr ~ ~ ~ ~ ~ ~ ~>").bank("RolandTR909")
  .gain(CRASH.mul(DROP).mul(0.45))

// ================= BASS =================
const BASS_ON  = slider(1, 0, 1, 1)
const BASS_PAT = slider(0, 0, 5, 1)  // 0 roller · 1 triplet roll · 2 pump · 3 bounce · 4 dark walk · 5 stutter
const BASS_WAV = slider(0, 0, 3, 1)  // 0 saw · 1 square · 2 supersaw · 3 sine (sub)
const BASS_OCT = slider(0, 0, 2, 1)

$: note(BASS_PAT.pick([
    "[~ 0 0 0]*4",
    "[~ 0 0]*4",
    "[~ 0 12 0]*4",
    "[~ 0 ~ 0] [~ 0 0 0] [~ 0 ~ 0] [~ 0 3 5]",
    "<[~ 0 0 0]*4 [~ 0 0 0]*4 [~ 1 1 1]*4 [~ -2 -2 -2]*4>",
    "[~ 0 0 0] [~ 0 0 0] [0 0 0 0] [~ 12 7 3]",
  ]).add(ROOT).add(BASS_OCT.mul(12)).add(24))
  .s(BASS_WAV.pick(["sawtooth", "square", "supersaw", "sine"]))
  .decay(slider(0.11, 0.03, 0.4)).sustain(0)   // note length
  .lpf(slider(240, 60, 2000))                  // cutoff
  .lpq(slider(3, 0, 20))                       // resonance
  .lpenv(slider(1.5, 0, 6)).lpdecay(0.08)      // filter pluck
  .distort(slider(5, 0, 10))                   // dirt
  .degradeBy(slider(0, 0, 0.7))                // random drop-outs = variation
  .room(slider(0.35, 0, 1)).roomsize(4)        // rumble smear
  .gain(BASS_ON.mul(DROP).mul(slider(0.8, 0, 1.2)))
  .orbit(2)

// ================= SYNTH 1 — ACID =================
const ACID_ON  = slider(1, 0, 1, 1)
const ACID_PAT = slider(0, 0, 3, 1)  // 0 phrygian jack · 1 bouncing · 2 euclid · 3 arp
const ACID_WAV = slider(0, 0, 1, 1)  // 0 saw · 1 square

$: note(ACID_PAT.pick([
    "0 ~ 0 12 ~ 0 1 ~ 0 ~ 1 0 ~ 12 ~ 0",
    "[0 0 12 0]*2 [0 3 0 7] [0 1 0 -2]",
    "<0 0 1 -2>(7,16,1)",
    "<[0 3 7 12]*4 [1 5 8 13]*4>",
  ]).add(ROOT).add(36))
  .s(ACID_WAV.pick(["sawtooth", "square"]))
  .velocity("[1 .7 .85 .7]*4")
  .lpf(slider(600, 100, 4000).mul(BRK.mul(-0.6).add(1)))  // cutoff (auto-darker in breakdown)
  .lpq(slider(15, 0, 30))                // resonance
  .lpenv(slider(4, 0, 8))                // envelope amount
  .lpdecay(slider(0.12, 0.03, 0.5))      // envelope decay
  .hpf(sweep.range(20, 1500))
  .decay(0.18).sustain(0.1)
  .distort(slider(2.5, 0, 6))            // drive
  .delay(slider(0.25, 0, 0.8)).delaytime(DT).delayfeedback(0.45)
  .gain(ACID_ON.mul(slider(0.45, 0, 1)))
  .orbit(3)

// ================= SYNTH 2 — CHORD STABS =================
const STAB_ON  = slider(1, 0, 1, 1)
const STAB_RHY = slider(0, 0, 3, 1)  // rhythm: 0 3-over-8 · 1 offbeats · 2 syncopated · 3 one per bar
const STAB_PRG = slider(0, 0, 2, 1)  // progression: 0 i-i-II-VII (phrygian) · 1 minor 7ths · 2 power
const STAB_WAV = slider(0, 0, 2, 1)  // 0 supersaw · 1 square · 2 saw

const chords = STAB_PRG.pick([
  "<[0,3,7,12] [0,3,7,12] [1,5,8,13] [-2,2,5,10]>",
  "<[0,3,7,10] [0,3,7,10] [-4,0,3,7] [-5,-2,2,5]>",
  "<[0,7,12] [0,7,12] [1,8,13] [-2,5,10]>",
])

$: note(STAB_RHY.pick([
    chords.struct("x(3,8,2)"),
    chords.struct("[~ x]*4"),
    chords.struct("x ~ x ~ ~ x ~ ~ ~ x ~ ~ x ~ ~ ~"),
    chords.struct("x ~ ~ ~"),
  ]).add(ROOT).add(48))
  .s(STAB_WAV.pick(["supersaw", "square", "sawtooth"]))
  .detune(slider(0.55, 0, 1))                          // width
  .decay(slider(0.2, 0.05, 1).add(BRK.mul(0.8))).sustain(0)  // length (longer in breakdown)
  .lpf(slider(2500, 300, 8000))                        // brightness
  .hpf(sweep.range(20, 1200))
  .room(slider(0.5, 0, 1).add(BRK.mul(0.4))).roomsize(5)    // space (bigger in breakdown)
  .gain(STAB_ON.mul(slider(0.3, 0, 0.8)))
  .orbit(4)

// ================= SYNTH 3 — LEAD / HOOVER / SCREECH =================
const LEAD_ON  = slider(0, 0, 1, 1)
const LEAD_PAT = slider(0, 0, 3, 1)  // 0 hoover hook · 1 descending · 2 dyads (long) · 3 arp
const LEAD_WAV = slider(0, 0, 2, 1)  // 0 supersaw (hoover) · 1 square (screech) · 2 saw
const LEAD_OCT = slider(1, 0, 2, 1)

$: note(LEAD_PAT.pick([
    "<[0 ~ ~ 0 ~ ~ 0 ~] [1 ~ ~ 1 ~ ~ -2 ~]>",
    "12 ~ 10 ~ 8 ~ 7 ~ 5 ~ 3 ~ 1 ~ 0 ~",
    "<[0,7] [1,8] [-2,5] [-4,3]>",
    "[0 3 7 12]*4",
  ]).add(ROOT).add(LEAD_OCT.mul(12)).add(48))
  .s(LEAD_WAV.pick(["supersaw", "square", "sawtooth"]))
  .fm(slider(0, 0, 8))                   // FM grit
  .vib(slider(0, 0, 8)).vibmod(0.3)      // vibrato speed (hoover wobble)
  .penv(slider(0, -24, 24)).pdecay(0.15) // pitch dive / zap
  .attack(0.005)
  .decay(slider(0.3, 0.05, 2))           // note length
  .sustain(slider(0.4, 0, 1)).release(0.15)
  .lpf(slider(3000, 300, 10000))         // brightness
  .hpf(sweep.range(20, 1000))
  .delay(slider(0.35, 0, 0.8).add(BRK.mul(0.2))).delaytime(DT).delayfeedback(0.5)
  .room(0.4).roomsize(5)
  .gain(LEAD_ON.mul(slider(0.3, 0, 0.8)))
  .orbit(5)

// ================= BREAKDOWN PAD (only in MODE 1) =================
$: note(chords.add(ROOT).add(48))
  .s("supersaw").detune(0.7)
  .attack(0.6).decay(0.5).sustain(0.8).release(1.5)
  .lpf(sine.slow(8).range(500, slider(3000, 800, 8000)))  // pad brightness (slow sweep)
  .room(0.9).roomsize(8)
  .gain(BRK.mul(slider(0.35, 0, 0.8)))   // pad level
  .orbit(8)
