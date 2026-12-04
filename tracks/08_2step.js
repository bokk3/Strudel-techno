// =====================================================
//  #08 — "2-STEP"   ·  UK garage, 132 BPM, F minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  WHAT MAKES IT GARAGE
//  · SWING: every 2nd 16th is pushed late. 0.16 → the off-16th lands at
//    58 % of the 8th instead of 50 %. 0.33 = full triplet shuffle (66 %).
//    That shuffle is the whole feel of UKG.
//  · 2-STEP KICK: no four-on-the-floor. Kick on 1 and the "and" of 3,
//    snare/clap on 2 and 4 — the gaps make room for the bass.
//  · EXTENDED CHORDS: minor 9ths / major 9ths. Voiced with every third
//    above ~C3 (low thirds are rough, see sound-math §2), the 9th sits a
//    perfect fifth above the 5th, so it adds colour without roughness.
//  · BASS that swells (slow attack + opening filter) and wobbles (a
//    filter LFO locked to the bar). The sub stays clean underneath: only
//    the mids move, so the low end stays solid.
// =====================================================

setcpm(132/4)
const DT = 3 * 60 / 132 / 4                 // dotted-8th delay (s)

// ================= GLOBAL =================
const SWING = slider(0.16, 0, 0.33)         // 0 straight · 0.16 = 58 % · 0.33 = triplet shuffle
const KEY   = slider(5, 0, 11, 1)           // root (5 = F)
const DUCK  = slider(0.5, 0, 1)             // kick → bass/chords pump
all(x => x.swingBy(SWING, 8))

// chord roots per bar (semitones from the key):  i9 – VImaj9 – iv9 – v7
const CHORDS = slider(0, 0, 2, 1)   // 0 Fm9–Dbmaj9–Bbm9–Cm7 · 1 Fm9–Ebsus–Dbmaj9–Cm7 · 2 one-chord vamp
const prog = CHORDS.pick([
  "<[0,3,7,10,14] [-4,0,3,7,10] [-7,-4,0,3,7] [-5,-2,2,5]>",
  "<[0,3,7,10,14] [-2,3,5,10] [-4,0,3,7,10] [-5,-2,2,5]>",
  "<[0,3,7,10,14]>",
])
const roots = CHORDS.pick(["<0 8 5 7>", "<0 10 8 7>", "<0>"])        // bass follows the chord root (kept in the E1–E2 sweet spot)

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK  = slider(1, 0, 1, 1)
const SNARE = slider(1, 0, 1, 1)
const HATS  = slider(1, 0, 1, 1)
const OPEN  = slider(1, 0, 1, 1)
const RIM   = slider(1, 0, 1, 1)
const SHAKE = slider(1, 0, 1, 1)

$: s(slider(0, 0, 3, 1).pick([          // kick: 0 classic 2-step · 1 skippy · 2 rolling · 3 4x4 (speed garage)
    "bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~",
    "bd ~ ~ ~ ~ ~ ~ bd ~ ~ bd ~ ~ ~ ~ ~",
    "bd ~ ~ bd ~ ~ ~ ~ ~ ~ bd ~ ~ ~ bd ~",
    "bd*4",
  ])).bank("RolandTR909")
  .lpf(slider(4000, 300, 12000)).distort(slider(1, 0, 5))
  .gain(KICK.mul(slider(1, 0, 1.4)))
  .duckorbit("2:3").duckdepth(DUCK.mul(KICK)).duckattack(0.12)
  .orbit(1)

$: s("~ [sd,cp] ~ [sd,cp]").bank("RolandTR909")
  .room(slider(0.25, 0, 1)).roomsize(3)
  .gain(SNARE.mul(slider(0.75, 0, 1.2)))
  .orbit(6)

$: s("hh*16").bank("RolandTR909")
  .velocity("[.45 .8 .55 1]*4")
  .hpf(slider(7000, 2000, 12000))
  .pan(sine.range(0.35, 0.65).fast(2))
  .gain(HATS.mul(slider(0.45, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.18).hpf(5000)
  .gain(OPEN.mul(slider(0.45, 0, 1)))

$: s(slider(0, 0, 2, 1).pick([           // rim: 0 garage skip · 1 sparse · 2 busy
    "~ ~ ~ rim ~ ~ rim ~ ~ rim ~ ~ ~ ~ ~ rim",
    "~ ~ ~ ~ ~ ~ rim ~ ~ ~ ~ ~ ~ ~ ~ rim",
    "rim(7,16,2)",
  ])).bank("RolandTR909")
  .delay(0.25).delaytime(DT).delayfeedback(0.35)
  .gain(RIM.mul(slider(0.4, 0, 1)))
  .orbit(6)

$: s("white*16").velocity("[.3 .7 .5 .9]*4")          // shaker = filtered noise
  .decay(0.04).sustain(0).bpf(6500).bpq(1.5)
  .pan(0.7)
  .gain(SHAKE.mul(slider(0.3, 0, 1)))

// ================= BASS — swells + wobbles =================
const BASS_ON  = slider(1, 0, 1, 1)
const BASS_PAT = slider(0, 0, 4, 1)  // 0 garage skip · 1 long swells · 2 octave bounce · 3 2-step stabs · 4 walking
const WOB      = slider(2, 0, 5, 1)  // wobble rate per bar: 0 off · 1 ½ · 2 2 · 3 4 · 4 8 · 5 triplet 6
const WOB_SHP  = slider(1, 0, 4, 1)  // LFO shape: 0 tri · 1 sine · 2 ramp up · 3 saw down · 4 square
const SWELLB   = slider(0.12, 0.005, 0.6)   // swell-in time (s)

const bassline = BASS_PAT.pick([
  "0 ~ ~ 0 ~ ~ 12 ~ ~ 0 ~ ~ 10 ~ 7 ~",
  "0@6 ~ ~ 3@4 ~ -2@2",
  "0 ~ 12 ~ ~ 0 ~ 12 0 ~ ~ 12 ~ 10 ~ 7",
  "0 ~ ~ ~ ~ ~ ~ 0 ~ ~ 0 ~ ~ ~ ~ ~",
  "0 ~ 3 ~ 5 ~ 7 ~ ~ 5 ~ 3 ~ 0 ~ ~",
])
const bassNotes = bassline.add(roots).add(KEY).add(24)   // F1 area

// mid layer: this is the part that wobbles
$: note(bassNotes.add(12))
  .s(slider(0, 0, 2, 1).pick(["sawtooth", "square", "supersaw"]))   // mid wave
  .attack(SWELLB).decay(0.2).sustain(0.8).release(0.1)
  .lpf(slider(250, 60, 1500))                       // base cutoff
  .lpq(slider(8, 0, 25))                            // resonance (more = vowel-ish "wow")
  .lpsync(WOB.pick([0, 0.5, 2, 4, 8, 6]))
  .lpdepthfrequency(WOB.fmap(w => w === 0 ? 0 : 1)  // wobble depth in Hz (0 when off)
    .mul(slider(1200, 0, 4000)))
  .lpdc(0).lpshape(WOB_SHP)
  .lpenv(slider(2, 0, 6)).lpattack(SWELLB).lpsustain(0.6)  // swell: filter opens with the note
  .distort(slider(2, 0, 8))
  .gain(BASS_ON.mul(slider(0.45, 0, 1)))
  .orbit(2)

// sub layer: clean sine, same notes, never wobbles
$: note(bassNotes)
  .s("sine")
  .attack(SWELLB).decay(0.3).sustain(0.9).release(0.12)
  .gain(BASS_ON.mul(slider(0.7, 0, 1.2)))
  .orbit(2)

// ================= CHORDS — organ / keys stabs =================
const CH_ON  = slider(1, 0, 1, 1)
const CH_RHY = slider(0, 0, 3, 1)   // 0 garage skip · 1 offbeat 8ths · 2 one per bar (held) · 3 dotted
const CH_WAV = slider(0, 0, 3, 1)   // 0 organ · 1 keys (FM e-piano) · 2 supersaw stab · 3 square

const chordSrc = note(prog.add(KEY).add(48))      // F3 voicing
const chordRhy = CH_RHY.pick([
  chordSrc.struct("~ x ~ ~ x ~ ~ x ~ ~ x ~ ~ ~ x ~"),
  chordSrc.struct("[~ x]*4"),
  chordSrc.struct("x"),
  chordSrc.struct("x ~ ~ x ~ ~ x ~ ~ ~ ~ ~ ~ ~ ~ ~"),
])

$: CH_WAV.pick([
    chordRhy.s("triangle").fm(1).fmh(2),          // drawbar-ish organ: harmonic FM (ratio 2)
    chordRhy.s("sine").fm(3).fmh(1).fmdecay(0.3).fmsustain(0.1),  // FM e-piano: bright attack, mellow body
    chordRhy.s("supersaw").detune(0.4),
    chordRhy.s("square"),
  ])
  .attack(0.005).decay(slider(0.25, 0.05, 1.5)).sustain(slider(0.2, 0, 1)).release(0.2)
  .lpf(slider(2600, 300, 9000))
  .room(slider(0.35, 0, 1)).roomsize(4)
  .delay(slider(0.2, 0, 0.7)).delaytime(DT).delayfeedback(0.4)
  .gain(CH_ON.mul(slider(0.22, 0, 0.6)))
  .orbit(3)

// ================= VOX — synth "vocal chop" (saw through vowel formants) =================
const VOX_ON = slider(0, 0, 1, 1)

$: note(slider(0, 0, 2, 1).pick([            // vox pattern
    "~ ~ 12 ~ ~ 15 ~ ~ ~ ~ 12 ~ 10 ~ ~ ~",
    "<[~ 15 ~ 12 ~ ~ 10 ~] [~ 12 ~ ~ 7 ~ ~ ~]>",
    "~ 12 ~ 12 ~ ~ 15 ~ 17 ~ ~ 15 ~ 12 ~ ~",
  ]).add(KEY).add(48))
  .s("sawtooth").vowel("<a o e a>*2")
  .penv(-3).pdecay(0.06)                    // slight scoop like a pitched vocal
  .decay(0.18).sustain(0)
  .lpf(4000)
  .delay(0.35).delaytime(DT).delayfeedback(0.45)
  .room(0.4).roomsize(5)
  .gain(VOX_ON.mul(slider(0.35, 0, 1)))
  .orbit(4)
