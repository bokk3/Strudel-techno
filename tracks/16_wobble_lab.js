// =====================================================
//  #16 — "WOBBLE LAB"   ·  a bass instrument, 140 BPM, F minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  Where ACID LAB (#15) mangles the notes, this one is about what moves
//  INSIDE a held note. Drums switch between dubstep half-time, UK 2-step
//  and bassline 4x4 so the same bass can live in three genres.
//
//    1 NOTES      line, root movement, octave, chord (fifth / octave stacks)
//    2 STEPS      chop held notes into 8ths/16ths/triplets/32nds, so every step
//                 can carry its own FM, vowel and crush: the "neuro" growl trick
//    3 SOURCE     saw / square / pulse / supersaw, reese twin, sub
//    4 WOBBLE     low-pass LFO: 12 rates incl. rate sequences, shape, skew, depth
//    5 TALK       a band-pass LFO layer that makes vowels move through the bass
//    6 GATE       tempo-synced volume chopping with 5 shapes
//    7 GROWL      FM whose amount sweeps per step, vowel sequences, glitch crush
//    8 DIRT       distortion (9 types), shaper, bitcrush
//    9 ENVELOPE   swell-in, length, release · SPACE: delay, reverb, phaser
//
//  Start points: WOB 9 + SHAPE 1 = classic bassline wobble.
//  SEG 2 + GROWL 6 + VSTEP 1 = neuro growl. DRUMS 0 + LINE 0 + WOB 3 = dubstep.
//  GATE 3 + GSHAPE 0 = trance-gated reese (set REESE to 20).
// =====================================================

const BPM = 140
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4

// ================= GLOBAL =================
const KEY   = slider(5, 0, 11, 1)       // root (5 = F)
const DUCK  = slider(0.5, 0, 1)
const SWING = slider(0.1, 0, 0.33)      // shuffle (garage likes 0.12–0.18)
all(x => x.swingBy(SWING, 8))

// ================= DRUMS (0 off · 1 on) =================
const DRUMS = slider(1, 0, 2, 1)        // 0 dubstep half-time · 1 UK 2-step · 2 bassline 4x4
const KICK  = slider(1, 0, 1, 1)
const SNARE = slider(1, 0, 1, 1)
const HATS  = slider(1, 0, 1, 1)

$: s(DRUMS.pick(["bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~", "bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~", "bd*4"]))
  .bank("RolandTR909").distort(slider(1.5, 0, 6)).lpf(6000)
  .gain(KICK.mul(slider(1, 0, 1.4)))
  .duckorbit("2:3").duckdepth(DUCK.mul(KICK)).duckattack(0.13)
  .orbit(1)

$: s(DRUMS.pick(["~ ~ [sd,cp] ~", "~ [sd,cp] ~ [sd,cp]", "~ [sd,cp] ~ [sd,cp]"]))
  .bank("RolandTR909").room(0.3).roomsize(4)
  .gain(SNARE.mul(slider(0.65, 0, 1.2)))
  .orbit(6)

$: s(DRUMS.pick(["hh*8", "hh*16", "[~ oh, hh*4]*4"])).bank("RolandTR909")
  .velocity("[.5 1 .6 .9]*4").hpf(7500)
  .gain(HATS.mul(slider(0.35, 0, 1)))

// =====================================================
//                    THE WOBBLE LAB
// =====================================================

// ---------- 1 NOTES ----------
const B_ON  = slider(1, 0, 1, 1)
const LINE  = slider(2, 0, 6, 1)    // 0 dub half-time · 1 UKG skip · 2 bassline house · 3 long notes · 4 neuro 16ths · 5 triplet bounce · 6 call & answer
const PROG  = slider(1, 0, 3, 1)    // root movement per bar: 0 none · 1 <0 0 3 −2> · 2 <0 5 3 4> · 3 <0 −1 −2 −1>
const OCT   = slider(0, 0, 2, 1)    // octave: 0 = F2 (the sub plays F1)
const CHORD = slider(0, 0, 3, 1)    // stack: 0 single · 1 + fifth · 2 + octave · 3 + fifth + octave

const line = LINE.pick([
  "<[0@6 ~ ~ 0 ~ 0@4 ~ 3] [0@6 ~ ~ -2@4 1@4]>",
  "0 ~ ~ 0 ~ ~ 7 ~ ~ 0 ~ ~ 6 ~ 4 ~",
  "0 ~ 0 7 ~ 0 ~ 6 0 ~ 0 7 ~ 4 ~ 3",
  "<0 [3 -2]>",
  "0 0 0 1 0 0 6 0 0 0 0 1 0 4 0 6",
  "[0@2 0]*4",
  "<[0@4 ~ ~ 7@2 ~ 6 ~ 4@4 ~] [0@8 3@4 -1@4]>",
]).add(PROG.pick(["0", "<0 0 3 -2>", "<0 5 3 4>", "<0 -1 -2 -1>"]))

const roots = n(line).scale("C:minor").add(note(KEY.add(OCT.mul(12)).sub(12)))
const notes = roots.add(note(CHORD.pick(["0", "[0,7]", "[0,12]", "[0,7,12]"])))

// ---------- 2 STEPS ----------
const SEG = slider(0, 0, 4, 1)      // chop notes into steps: 0 off · 1 8ths · 2 16ths · 3 triplets · 4 32nds
const stepped = SEG.pick([notes, notes.segment(8), notes.segment(16), notes.segment(12), notes.segment(32)])

// ---------- 3 SOURCE ----------
const OSC   = slider(0, 0, 3, 1)    // 0 saw · 1 square · 2 pulse · 3 supersaw
const PW    = slider(0.3, 0.05, 0.95)
const REESE = slider(0, 0, 50)      // reese twin, detuned by N cents (0 = off)
const SUB   = slider(0.6, 0, 1.2)   // clean sine sub, one octave down (never wobbles)

// ---------- 4 WOBBLE ----------
const WOB   = slider(9, 0, 11, 1)   // per bar: 0 off · 1 1 · 2 2 · 3 4 · 4 8 · 5 16 · 6 3 · 7 6 · 8 12 · 9 seq <4 4 8 [16 8]> · 10 seq <2 4 [8 16] 6> · 11 seq <1 2 4 8>
const WCUT  = slider(180, 40, 1500) // bottom of the wobble (Hz)
const WDEP  = slider(2200, 0, 6000) // how far it opens (Hz)
const WRES  = slider(10, 0, 30)     // resonance: more = "yoi / wow"
const WSHP  = slider(1, 0, 4, 1)    // shape: 0 tri · 1 sine · 2 ramp up · 3 saw down · 4 square
const WSKEW = slider(0.5, 0, 1)     // skew: bends the LFO curve (0.5 = symmetric)
const FTYPE = slider(0, 0, 2, 1)    // 0 12db · 1 24db · 2 ladder

// ---------- 5 TALK ----------
const TALK  = slider(0, 0, 0.8)     // talk layer level (0 = off)
const TRATE = slider(3, 0, 6, 1)    // talk speed per bar: 0 1 · 1 2 · 2 3 · 3 4 · 4 6 · 5 8 · 6 seq <2 4 6 8>
const TCENT = slider(700, 200, 2000)// vowel centre (Hz)
const TDEP  = slider(1400, 0, 3000) // how far the vowel moves (Hz)
const TQ    = slider(4, 0.5, 12)    // vowel sharpness

// ---------- 6 GATE ----------
const GATE   = slider(0, 0, 5, 1)   // volume chop per bar: 0 off · 1 4 · 2 8 · 3 16 · 4 6 · 5 12
const GDEPTH = slider(0.9, 0, 1)
const GSHAPE = slider(0, 0, 4, 1)   // 0 square (hard gate) · 1 tri · 2 sine · 3 saw · 4 ramp

// ---------- 7 GROWL (per step: use with STEPS) ----------
const GROWL = slider(0, 0, 12)      // FM amount at the peak of its sweep
const GRATE = slider(2, 0, 4, 1)    // FM sweep per bar: 0 1 · 1 2 · 2 4 · 3 8 · 4 random per step
const GFMH  = slider(1.5, 0.25, 6)  // FM ratio (1.5 = gritty, 1 = round, 3.5 = metallic)
const VSTEP = slider(0, 0, 2, 1)    // vowel per step: 0 off · 1 <a o e i> · 2 random vowels
const GLITCH= slider(1, 1, 16, 1)   // random downsampling per step (1 = off)

// ---------- 8 DIRT ----------
const DIST  = slider(3, 0, 10)
const DTYPE = slider(0, 0, 8, 1)    // 0 scurve · 1 soft · 2 hard · 3 cubic · 4 diode · 5 asym · 6 fold · 7 sinefold · 8 chebyshev
const SHAPE = slider(0, 0, 0.9)
const CRUSH = slider(16, 1, 16)     // bit depth (16 = clean)

// ---------- 9 ENVELOPE + SPACE ----------
const SWELL = slider(0.02, 0.002, 0.6)  // attack: slow = the note swells in
const DEC   = slider(0.3, 0.05, 1.5)
const SUS   = slider(0.8, 0, 1)
const REL   = slider(0.08, 0.01, 1)
const LEG   = slider(1, 0.2, 2)         // note length
const PHR   = slider(0, 0, 6)           // phaser speed (0 = off)
const DLY   = slider(0, 0, 0.8)
const ROOM  = slider(0.1, 0, 1)
const LVL   = slider(0.42, 0, 1)

// ---------- the signal chain ----------
const wobRate = WOB.pick([0, 1, 2, 4, 8, 16, 3, 6, 12, "<4 4 8 [16 8]>", "<2 4 [8 16] 6>", "<1 2 4 8>"])
const fmSweep = GRATE.pick([sine.slow(1), sine.slow(0.5), sine.fast(4), sine.fast(8), rand])

const synth = pat => pat
  .s(OSC.pick(["sawtooth", "square", "pulse", "supersaw"])).pw(PW).detune(0.35)
  .attack(SWELL).decay(DEC).sustain(SUS).release(REL).clip(LEG)
  .ftype(FTYPE.pick(["12db", "24db", "ladder"]))
  .lpf(WCUT).lpq(WRES)
  .lpsync(wobRate).lpdepthfrequency(WOB.fmap(w => w ? 1 : 0).mul(WDEP)).lpdc(0).lpshape(WSHP).lpskew(WSKEW)
  .lpenv(SWELL.fmap(a => a > 0.05 ? 1.5 : 0)).lpattack(SWELL).lpsustain(0.7)   // slow attack also opens the filter
  .fm(fmSweep.mul(GROWL)).fmh(GFMH)
  .coarse(GLITCH.fmap(g => g > 1 ? 1 : 0).pick([1, irand(GLITCH).add(1)]))
  .distort(DIST).distorttype(DTYPE.pick(["scurve", "soft", "hard", "cubic", "diode", "asym", "fold", "sinefold", "chebyshev"]))
  .shape(SHAPE).crush(CRUSH)
  .tremolosync(GATE.pick([0, 4, 8, 16, 6, 12])).tremolodepth(GATE.fmap(g => g ? 1 : 0).mul(GDEPTH))
  .tremoloshape(GSHAPE.pick(["square", "tri", "sine", "saw", "ramp"]))
  .phaserrate(PHR).phaserdepth(PHR.fmap(r => r > 0 ? 0.7 : 0))
  .delay(DLY).delaytime(DT).delayfeedback(0.45)
  .room(ROOM).roomsize(5)

const voiced = pat => VSTEP.pick([pat, pat.vowel("<a o e i>*8"), pat.vowel(choose('a', 'e', 'i', 'o', 'u').segment(16))])

$: voiced(synth(stepped))
  .gain(B_ON.mul(LVL))
  .orbit(2)

$: voiced(synth(stepped.add(note(REESE.div(100)))))                  // reese twin
  .gain(B_ON.mul(REESE.fmap(r => r > 0 ? 1 : 0)).mul(LVL))
  .orbit(2)

$: synth(stepped).s("sawtooth")                                       // talk: moving band-pass on the same notes
  .bpf(TCENT).bpq(TQ)
  .bpsync(TRATE.pick([1, 2, 3, 4, 6, 8, "<2 4 6 8>"])).bpdepthfrequency(TDEP).bpdc(0)
  .gain(B_ON.mul(TALK))
  .orbit(3)

$: roots.add(note(-12))                                               // clean sub: roots only, no wobble, no steps
  .s("sine").attack(SWELL).decay(DEC).sustain(SUS).release(REL).clip(LEG)
  .gain(B_ON.mul(SUB))
  .orbit(2)
