// =====================================================
//  #05 — "POLYMETER"   ·  oscillator-only hard techno arps
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//  100% oscillators: no samples. Drums are sines + noise.
//
//  THE IDEA
//  Three arp lanes loop over the same 16th grid but with DIFFERENT
//  lengths (3, 4, 5 steps). They only line up again every
//  lcm(3,4,5) = 60 steps (3.75 bars), so the combined melody keeps
//  changing even though each lane is tiny. Because all lanes draw from
//  the same scale, every collision is still "allowed":
//   · minor pentatonic has no semitones and no tritone, the two roughest
//     intervals, so ANY combination of lanes sounds consonant
//   · switch SCALE to 1–3 and semitones appear: more tension, more drama
//  Rhythm is pitch, slowed down: a 3-against-2 pulse at 220/330 Hz IS a
//  perfect fifth. The triplet lane (LANE C option 2) runs 3 per beat
//  against 4 = the rhythmic version of a 4:3 perfect fourth.
//  EUCLID spreads K hits over 16 steps as evenly as possible; E(3,8),
//  E(5,8), E(7,16) are the hidden skeletons of most groove music.
// =====================================================

setcpm(148/4)
const DT = 3 * 60 / 148 / 4   // dotted-8th delay time (s)

// ================= GLOBAL =================
const KEY   = slider(0, -5, 6, 1)   // transpose in semitones (0 = A)
const SCALE = slider(0, 0, 3, 1)    // 0 minor pentatonic (can't clash) · 1 minor · 2 phrygian (dark ♭2) · 3 harmonic minor (trance)
const PROG  = slider(1, 0, 3, 1)    // degree shifts every 2 bars: 0 static · 1 <0 0 3 2> · 2 <0 -2 -1 0> · 3 <0 2 4 3>
const DUCK  = slider(0.6, 0, 1)     // sidechain pump

const SC   = SCALE.pick(["A:minor:pentatonic", "A:minor", "A:phrygian", "A:harmonic:minor"])
const prog = PROG.pick(["0", "<0 0 3 2>", "<0 -2 -1 0>", "<0 2 4 3>"]).slow(2)
// degrees → scale → key + octave (scale starts at A3)
const play = (degrees, oct) => n(degrees.add(prog)).scale(SC).add(note(KEY.add(oct * 12)))

// ================= DRUM PANEL (0 off · 1 on) — all oscillators =================
const KICK = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const OPEN = slider(1, 0, 1, 1)
const TOM  = slider(0, 0, 1, 1)    // tuned sine tom, euclid 3/8

// kick: sine with pitch drop, tuned to the key root (A1 = 55 Hz)
$: s("sine*4").freq(KEY.fmap(k => 55 * 2 ** (k / 12)))
  .penv(slider(40, 0, 60))               // click amount (semitones of drop)
  .pdecay(slider(0.04, 0.01, 0.2))       // drop speed
  .decay(slider(0.28, 0.1, 0.8)).sustain(0)
  .distort(slider(4, 0, 8))              // kick drive
  .gain(KICK.mul(slider(1, 0, 1.4)))
  .duckorbit("2:3:4:5").duckdepth(DUCK.mul(KICK)).duckattack(0.14)
  .orbit(1)

$: s("~ pink ~ pink").decay(0.12).sustain(0)
  .bpf(1700).bpq(0.9).distort(1).room(0.2).roomsize(3)
  .gain(CLAP.mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("white*16").velocity("[.4 .8 .6 1]*4").decay(0.025).sustain(0)
  .hpf(slider(9500, 4000, 14000))
  .gain(HATS.mul(slider(0.35, 0, 1)))

$: s("[~ white]*4").decay(0.15).sustain(0).hpf(7000)
  .gain(OPEN.mul(slider(0.3, 0, 1)))

$: play("0 3 0".struct("x(3,8,2)"), -1)
  .s("sine").penv(12).pdecay(0.08).decay(0.2).sustain(0)
  .gain(TOM.mul(slider(0.5, 0, 1)))
  .orbit(6)

// ================= BASS =================
const BASS_ON  = slider(1, 0, 1, 1)
const BASS_PAT = slider(0, 0, 3, 1)   // 0 roller · 1 offbeat · 2 octave roller · 3 gallop
const BASS_WAV = slider(0, 0, 2, 1)   // 0 saw · 1 square · 2 sine

$: play(BASS_PAT.pick(["[~ 0 0 0]*4", "[~ 0]*4", "[~ 0 5 0]*4", "[~ ~ 0 0]*4"]), -2)
  .s(BASS_WAV.pick(["sawtooth", "square", "sine"]))
  .decay(slider(0.1, 0.03, 0.4)).sustain(0)
  .lpf(slider(320, 60, 2000)).lpenv(slider(1, 0, 6)).lpdecay(0.08)
  .distort(slider(4, 0, 10))
  .gain(BASS_ON.mul(slider(0.7, 0, 1.2)))
  .orbit(2)

// ================= LANE A — high, 3/5/7-step loops (sine/triangle bells) =================
const A_ON  = slider(1, 0, 1, 1)
const A_PAT = slider(0, 0, 2, 1)   // 0 three-step · 1 five-step · 2 seven-step
const A_WAV = slider(0, 0, 2, 1)   // 0 triangle · 1 sine+FM · 2 square

$: play(A_PAT.pick(["{0 2 4}%16", "{0 1 2 4 3}%16", "{0 2 4 5 4 2 1}%16"]), 1)
  .s(A_WAV.pick(["triangle", "sine", "square"]))
  .fm(A_WAV.fmap(w => w == 1 ? 3 : 0)).fmh(2)
  .decay(slider(0.12, 0.03, 0.5)).sustain(0)
  .lpf(slider(5000, 500, 12000))
  .pan(0.7)
  .delay(slider(0.35, 0, 0.8)).delaytime(DT).delayfeedback(0.5)
  .gain(A_ON.mul(slider(0.3, 0, 0.8)))
  .orbit(3)

// ================= LANE B — mid, 4/6-step loops (square = hollow, odd harmonics) =================
const B_ON  = slider(1, 0, 1, 1)
const B_PAT = slider(0, 0, 2, 1)   // 0 four-step · 1 six-step · 2 four-step falling
const B_WAV = slider(0, 0, 2, 1)   // 0 square · 1 saw · 2 supersaw

$: play(B_PAT.pick(["{0 4 2 5}%16", "{0 2 1 3 2 4}%16", "{5 4 2 0}%16"]), 0)
  .s(B_WAV.pick(["square", "sawtooth", "supersaw"]))
  .decay(slider(0.1, 0.03, 0.5)).sustain(0)
  .lpf(slider(1400, 200, 8000))          // cutoff
  .lpq(slider(6, 0, 20))                 // resonance
  .lpenv(slider(3, 0, 8)).lpdecay(0.09)
  .pan(0.3)
  .gain(B_ON.mul(slider(0.3, 0, 0.8)))
  .orbit(4)

// ================= LANE C — low-mid saw, 5-step or TRIPLET grid =================
const C_ON  = slider(0, 0, 1, 1)
const C_PAT = slider(0, 0, 2, 1)   // 0 five-step · 1 five-step with gaps · 2 triplets (3 per beat vs 4)

$: play(C_PAT.pick(["{0 0 2 0 3}%16", "{0 ~ 2 0 ~}%16", "{0 2 4}%12"]), 0)
  .s("sawtooth")
  .decay(slider(0.15, 0.03, 0.5)).sustain(0.1)
  .lpf(slider(900, 150, 5000))           // cutoff
  .lpq(slider(10, 0, 25))                // resonance
  .lpenv(slider(4, 0, 8)).lpdecay(0.12)
  .distort(slider(2, 0, 6))
  .gain(C_ON.mul(slider(0.35, 0, 0.8)))
  .orbit(5)

// ================= EUCLID PLUCK — K hits spread evenly over 16 =================
const E_ON  = slider(1, 0, 1, 1)
const E_INT = slider(1, 0, 3, 1)   // 0 root · 1 root+fifth (3:2) · 2 root+octave · 3 root+fifth+octave

$: play("0", 1)
  .add(note(E_INT.pick(["0", "[0,7]", "[0,12]", "[0,7,12]"])))
  .euclidRot(slider(5, 1, 16, 1), 16, slider(0, 0, 15, 1))   // K hits · rotation
  .s("square")
  .decay(slider(0.08, 0.02, 0.4)).sustain(0)
  .lpf(slider(3000, 300, 10000))
  .room(slider(0.3, 0, 1)).roomsize(4)
  .gain(E_ON.mul(slider(0.25, 0, 0.7)))
  .orbit(5)
