// =====================================================
//  #15 — "ACID LAB"   ·  a bass instrument, 145 BPM, A minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  The drums are kept simple so the bass can be the whole show.
//  The bass is a modular synth on sliders, in signal order:
//
//    1 NOTES        line, scale, root movement, octave, transpose
//    2 MANGLER      speed, ratchets, octave jumps, drop-outs, reverse,
//                   rotate, loop-a-fragment, Euclidean mask, swing
//    3 OSCILLATOR   saw / square / pulse (PWM) / supersaw / triangle / sine,
//                   noise mix, reese twin, sub
//    4 FM           two operators, wave and envelope
//    5 FILTER       12db / 24db / ladder, envelope, LFO wobble, high-pass, formant
//    6 PITCH        scoop up or dive down into each note, vibrato
//    7 DIRT         distortion (9 types incl. wavefolders), shaper, bitcrush, downsample
//    8 MOVEMENT     phaser, rhythmic volume gate, auto-pan
//    9 ENVELOPE     attack, decay, sustain, release, note length
//   10 SPACE        delay (synced), reverb, level
//
//  Start points: LINE 1 + FTYPE 2 + RES 26 = screaming acid.
//  OSC 3 + REESE 25 + LFO 4 = rolling reese. DTYPE 6 (fold) + DIST 6 = growl.
//  RATCH 0.3 + OCTJUMP 0.2 + DROPS 0.2 = a line that never repeats the same way.
// =====================================================

const BPM = 145
setcpm(BPM / 4)
const BEAT = 60 / BPM

// ================= GLOBAL =================
const KEY  = slider(9, 0, 11, 1)        // root (9 = A)
const DUCK = slider(0.5, 0, 1)          // kick pumps the bass

// ================= DRUMS (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const OPEN = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const PERC = slider(0, 0, 1, 1)

$: s(slider(0, 0, 2, 1).pick(["bd*4", "bd ~ ~ bd ~ ~ bd ~ ~ ~ bd ~ ~ ~ ~ ~", "bd ~ ~ ~ ~ ~ ~ ~ ~ ~ bd ~ ~ ~ ~ ~"]))  // kick: 4x4 · broken · half-time
  .bank("RolandTR909").distort(slider(2, 0, 8)).lpf(6000)
  .gain(KICK.mul(slider(1, 0, 1.4)))
  .duckorbit(2).duckdepth(DUCK.mul(KICK)).duckattack(0.12)
  .orbit(1)

$: s("hh*16").bank("RolandTR909").velocity("[.45 .85 .55 1]*4").hpf(8000)
  .gain(HATS.mul(slider(0.35, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909").decay(0.2).hpf(5000)
  .gain(OPEN.mul(slider(0.4, 0, 1)))

$: s("~ cp ~ cp").bank("RolandTR909").room(0.2)
  .gain(CLAP.mul(slider(0.55, 0, 1.2)))
  .orbit(6)

$: s("rim(7,16,2), ~ [~ lt]").bank("RolandTR909")
  .gain(PERC.mul(slider(0.35, 0, 1)))
  .orbit(6)

// =====================================================
//                    THE BASS LAB
// =====================================================

// ---------- 1 NOTES ----------
const B_ON  = slider(1, 0, 1, 1)
const LINE  = slider(1, 0, 7, 1)    // 0 roller · 1 acid jack · 2 squelch · 3 walker · 4 offbeat · 5 gallop · 6 two-bar phrase · 7 long notes
const SCALE = slider(0, 0, 5, 1)    // 0 minor · 1 phrygian (dark ♭2) · 2 dorian (brighter) · 3 harmonic minor · 4 minor pentatonic · 5 chromatic (chaos)
const PROG  = slider(0, 0, 3, 1)    // root movement per bar: 0 none · 1 <0 0 −2 −3> · 2 <0 3 −2 4> · 3 <0 1> (semitone-ish shift)
const OCT   = slider(0, 0, 3, 1)    // octave: 0 = A2 (the sub plays an octave below)
const TRANS = slider(0, -12, 12, 1) // transpose in semitones

// lines are scale degrees: 0 = root, 2 = third, 4 = fifth, 7 = octave
const line = LINE.pick([
  "[~ 0 0 0]*4",
  "0 0 7 0 ~ 0 4 0 0 ~ 7 0 2 0 6 0",
  "0 ~ 7 0 ~ 0 ~ 6 0 ~ 4 ~ 0 7 ~ 0",
  "0 2 4 7 4 2 0 -1 0 2 4 6 4 2 0 1",
  "[~ 0]*4",
  "[0 ~ 0 0]*4",
  "<[0 ~ 0 7 ~ 0 4 ~ 0 ~ 2 ~ 0 6 ~ 4] [0 ~ 0 7 ~ 0 4 ~ 3 ~ 2 ~ 1 ~ -1 ~]>",
  "<[0@12 1@4] [-2@8 4@8]>",
]).add(PROG.pick(["0", "<0 0 -2 -3>", "<0 3 -2 4>", "<0 1>"]))

const notes = n(line)
  .scale(SCALE.pick(["C:minor", "C:phrygian", "C:dorian", "C:harmonic:minor", "C:minor:pentatonic", "C:chromatic"]))
  .add(note(KEY.add(OCT.mul(12)).add(TRANS).sub(12)))

// ---------- 2 RHYTHM MANGLER ----------
const SPEED   = slider(1, 0, 3, 1)    // 0 half · 1 normal · 2 double · 3 ×1.5 (triplet feel)
const RATCH   = slider(0, 0, 1)       // chance a note ratchets
const RATCH_N = slider(2, 2, 4, 1)    // ratchet count
const OCTJUMP = slider(0, 0, 1)       // chance a note jumps an octave up
const DROPS   = slider(0, 0, 0.8)     // chance a note drops out
const REV     = slider(0, 0, 1, 1)    // play the line backwards
const ITER    = slider(1, 1, 4, 1)    // rotate the start point every bar (1 = off)
const LINGER  = slider(0, 0, 3, 1)    // loop a fragment: 0 whole bar · 1 half · 2 quarter · 3 eighth
const EUC_K   = slider(16, 1, 16, 1)  // Euclidean mask: hits per 16 steps (16 = no mask)
const EUC_R   = slider(0, 0, 15, 1)   // mask rotation
const SWING   = slider(0, 0, 0.33)    // shuffle

const shaped = notes
  .fast(SPEED.pick([0.5, 1, 2, 1.5]))
  .iter(ITER)
  .linger(LINGER.pick([1, 0.5, 0.25, 0.125]))

const bassNotes = REV.pick([shaped, shaped.rev()])
  .sometimesBy(RATCH, x => x.ply(RATCH_N))
  .sometimesBy(OCTJUMP, x => x.add(note(12)))
  .degradeBy(DROPS)
  .mask(pure(1).euclidRot(EUC_K, 16, EUC_R))
  .swingBy(SWING, 8)

// ---------- 3 OSCILLATOR ----------
const OSC   = slider(0, 0, 5, 1)      // 0 saw · 1 square · 2 pulse (PWM) · 3 supersaw · 4 triangle · 5 sine
const PW    = slider(0.5, 0.05, 0.95) // pulse width
const PWM   = slider(0, 0, 8)         // pulse-width wobble speed in Hz
const UNI   = slider(5, 1, 9, 1)      // supersaw voices
const SPR   = slider(0.6, 0, 1)       // supersaw stereo spread
const DET   = slider(0.4, 0, 1)       // supersaw detune
const NOISE = slider(0, 0, 1)         // noise mixed into the oscillator
const REESE = slider(0, 0, 50)        // reese twin, detuned by N cents (0 = off)
const SUB   = slider(0.45, 0, 1.2)    // clean sine sub, one octave down

// ---------- 4 FM ----------
const FM   = slider(0, 0, 12)         // FM amount
const FMH  = slider(1, 0.25, 8)       // FM ratio (whole numbers = harmonic, others = metallic)
const FMW  = slider(0, 0, 3, 1)       // FM wave: 0 sine · 1 square · 2 saw · 3 triangle
const FMD  = slider(0.2, 0.01, 1)     // FM envelope decay
const FM2  = slider(0, 0, 8)          // operator 2 modulating operator 1
const FMH2 = slider(2, 0.25, 8)       // operator 2 ratio

// ---------- 5 FILTER ----------
const FTYPE = slider(2, 0, 2, 1)      // 0 12db · 1 24db · 2 ladder (screams)
const CUT   = slider(300, 40, 6000)   // cutoff
const RES   = slider(18, 0, 32)       // resonance (ladder self-oscillates around 30)
const ENV   = slider(4, 0, 8)         // filter envelope amount
const EDEC  = slider(0.15, 0.02, 1)   // filter envelope decay
const DRIVE = slider(1, 0, 5)         // ladder drive
const LFO   = slider(0, 0, 8, 1)      // filter wobble per bar: 0 off · 1 ½ · 2 1 · 3 2 · 4 4 · 5 8 · 6 16 · 7 triplet 6 · 8 triplet 12
const LFOD  = slider(1500, 0, 6000)   // wobble depth in Hz
const LFOS  = slider(1, 0, 4, 1)      // wobble shape: 0 tri · 1 sine · 2 ramp up · 3 saw down · 4 square
const HPF   = slider(20, 20, 1000)    // high-pass
const VOW   = slider(0, 0, 5, 1)      // formant: 0 off · 1 a · 2 e · 3 i · 4 o · 5 talking

// ---------- 6 PITCH ----------
const PMODE = slider(0, 0, 2, 1)      // pitch envelope: 0 off · 1 scoop up into the note · 2 dive down into it
const PAMT  = slider(12, 0, 36)       // semitones
const PTIME = slider(0.05, 0.005, 0.4)// seconds
const VIB   = slider(0, 0, 12)        // vibrato rate (Hz)
const VIBD  = slider(0.3, 0, 2)       // vibrato depth (semitones)

// ---------- 7 DIRT ----------
const DIST   = slider(2, 0, 10)       // distortion amount
const DTYPE  = slider(0, 0, 8, 1)     // 0 scurve · 1 soft · 2 hard · 3 cubic · 4 diode · 5 asym · 6 fold · 7 sinefold · 8 chebyshev
const SHAPE  = slider(0, 0, 0.9)      // waveshaper
const CRUSH  = slider(16, 1, 16)      // bit depth (16 = clean)
const COARSE = slider(1, 1, 16, 1)    // sample-rate reduction (1 = off)

// ---------- 8 MOVEMENT ----------
const PHR   = slider(0, 0, 8)         // phaser speed in Hz (0 = off)
const PHD   = slider(0.6, 0, 1)       // phaser depth
const TREM  = slider(0, 0, 6, 1)      // volume gate per bar: 0 off · 1 4 · 2 8 · 3 16 · 4 3 · 5 6 · 6 12
const TREMD = slider(0.8, 0, 1)       // gate depth
const PANW  = slider(0, 0, 1)         // auto-pan width

// ---------- 9 ENVELOPE + 10 SPACE ----------
const ATT  = slider(0.003, 0.001, 0.3)
const DEC  = slider(0.15, 0.02, 1)
const SUS  = slider(0.2, 0, 1)
const REL  = slider(0.05, 0.01, 1)
const LEG  = slider(1, 0.1, 2)        // note length (1 = as written, 2 = legato overlap)
const DLY  = slider(0, 0, 0.8)        // delay amount
const DLYT = slider(2, 0, 3, 1)       // delay time: 0 1/16 · 1 1/8 · 2 dotted 1/8 · 3 1/4
const DFB  = slider(0.4, 0, 0.9)      // delay feedback
const ROOM = slider(0.1, 0, 1)        // reverb
const LVL  = slider(0.45, 0, 1.2)     // bass level

// ---------- the signal chain ----------
const synth = pat => pat
  .s(OSC.pick(["sawtooth", "square", "pulse", "supersaw", "triangle", "sine"]))
  .pw(PW).pwrate(PWM).pwsweep(0.4)
  .unison(UNI).spread(SPR).detune(DET)
  .noise(NOISE)
  .fm(FM).fmh(FMH).fmwave(FMW.pick(["sine", "square", "sawtooth", "triangle"])).fmdecay(FMD).fmsustain(0.2)
  .fm2(FM2).fmh2(FMH2)
  .ftype(FTYPE.pick(["12db", "24db", "ladder"]))
  .lpf(CUT).lpq(RES).lpenv(ENV).lpdecay(EDEC).lpsustain(0.1).drive(DRIVE)
  .lpsync(LFO.pick([0, 0.5, 1, 2, 4, 8, 16, 6, 12])).lpdepthfrequency(LFO.fmap(l => l ? 1 : 0).mul(LFOD))
  .lpshape(LFOS).lpdc(0)
  .hpf(HPF)
  .vib(VIB).vibmod(VIBD)
  .distort(DIST).distorttype(DTYPE.pick(["scurve", "soft", "hard", "cubic", "diode", "asym", "fold", "sinefold", "chebyshev"]))
  .shape(SHAPE).crush(CRUSH).coarse(COARSE)
  .phaserrate(PHR).phaserdepth(PHR.fmap(r => r > 0 ? 1 : 0).mul(PHD))
  .tremolosync(TREM.pick([0, 4, 8, 16, 3, 6, 12])).tremolodepth(TREM.fmap(t => t ? 1 : 0).mul(TREMD)).tremoloshape("square")
  .pan(sine.fast(2).sub(0.5).mul(PANW).add(0.5))
  .attack(ATT).decay(DEC).sustain(SUS).release(REL).clip(LEG)
  .delay(DLY).delaytime(DLYT.pick([BEAT / 4, BEAT / 2, BEAT * 0.75, BEAT])).delayfeedback(DFB)
  .room(ROOM).roomsize(4)

const full = pat => {
  const v = synth(pat)
  const p = PMODE.pick([v, v.penv(PAMT).pattack(PTIME).psustain(1), v.penv(PAMT).pdecay(PTIME)])
  return VOW.pick([p, p.vowel("a"), p.vowel("e"), p.vowel("i"), p.vowel("o"), p.vowel("<a e i o>*4")])
}

$: full(bassNotes)
  .gain(B_ON.mul(LVL))
  .orbit(2)

$: full(bassNotes.add(note(REESE.div(100))))                // reese twin
  .gain(B_ON.mul(REESE.fmap(r => r > 0 ? 1 : 0)).mul(LVL))
  .orbit(2)

$: bassNotes.add(note(-12))                                  // clean sub
  .s("sine").attack(ATT).decay(DEC).sustain(SUS).release(REL).clip(LEG)
  .gain(B_ON.mul(SUB))
  .orbit(2)
