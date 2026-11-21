// =====================================================
//  #04 — "OVERTONE"   ·  just-intonation arpeggio trance-techno
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//  100% oscillators: no samples. Drums are sines + noise.
//
//  THE IDEA
//  Every note here is a whole-number multiple of ONE frequency (F0).
//  That's the harmonic series: the same ratios a vibrating string
//  makes on its own. 4:5:6 = major triad, 3:2 = pure fifth, 7:4 = the
//  "blue" harmonic 7th a piano can't play. Because the ratios are
//  exact, the partials of the notes line up and nothing beats/roughens.
//
//  Turn TEMPER from 0 → 1 to bend every note onto piano tuning (12-TET)
//  and hear the thirds start to shimmer/beat (~9 Hz at A3), and the 7th
//  and 11th harmonics jump by 30–50 cents.
//  Flip POLAR to mirror the harmonic series upside down (undertones):
//  major turns into minor. That is literally what minor "is".
// =====================================================

setcpm(140/4)
const DT = 3 * 60 / 140 / 4   // dotted-8th delay time (s)

// ================= TUNING ENGINE =================
const cents  = x => 1200 * Math.log2(x)
// pull ratio x part-way (t = 0..1) toward the nearest 12-TET semitone
const temper = (x, t) => x * 2 ** (t * (Math.round(cents(x) / 100) * 100 - cents(x)) / 1200)

const F0     = slider(55, 40, 80)     // fundamental in Hz (55 = A1, 49 = G1, 61.7 = B1)
const TEMPER = slider(0, 0, 1)        // 0 = pure harmonic series · 1 = piano tuning
const POLAR  = slider(0, 0, 1, 1)     // 0 = overtones (major/bright) · 1 = undertones (minor/dark)
const PROG   = slider(1, 0, 3, 1)     // 0 drone · 1 I–I–IV–V · 2 I–♭VI–IV–V (epic) · 3 comma pump

// chords = root ratio r against F0, p = polarity (0 major/overtone, 1 minor/undertone)
const MAJ = 0, MIN = 1
const chord = PROG.pick([
  cat({ r: 1, p: MAJ }),
  cat({ r: 1, p: MAJ }, { r: 1, p: MAJ }, { r: 4/3, p: MAJ }, { r: 3/2, p: MAJ }),
  cat({ r: 1, p: MAJ }, { r: 4/5, p: MAJ }, { r: 2/3, p: MAJ }, { r: 3/4, p: MAJ }),
  // I–vi–ii–V in PURE ratios never returns home: each loop lands 81/80
  // (21.5 cents) flat. Bars 9–16 continue from the drifted pitch, then it
  // snaps back up 43 cents. Set TEMPER = 1 and the drift disappears —
  // this exact problem is why pianos use equal temperament.
  cat({ r: 1, p: MAJ }, { r: 5/6, p: MIN }, { r: 10/9, p: MIN }, { r: 20/27, p: MAJ },
      { r: 80/81, p: MAJ }, { r: 80/81 * 5/6, p: MIN }, { r: 80/81 * 10/9, p: MIN }, { r: 80/81 * 20/27, p: MAJ }),
]).slow(2)

// harmonic numbers → Hz.  Overtone: F0·r·h.  Undertone: F0·r·K/h (mirror image;
// K is 6·2ⁿ so harmonic 6 of the mirror lands exactly on the chord root)
const voice = (H, K = 48) => H
  .fmap(h => c => t => g => f => f * temper(c.r * ((c.p ^ Math.round(g)) ? K / h : h), t))
  .appLeft(chord).appLeft(TEMPER).appLeft(POLAR).appLeft(F0)

const rootF = chord.fmap(c => t => f => f * temper(c.r, t)).appLeft(TEMPER).appLeft(F0)

const DUCK = slider(0.6, 0, 1)        // sidechain pump

// ================= DRUM PANEL (0 off · 1 on) — all oscillators =================
const KICK = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const OPEN = slider(1, 0, 1, 1)

// kick = sine with a fast pitch drop, tuned to F0 so it agrees with the bass
$: s("sine*4").freq(F0.mul(slider(1, 0.5, 2)))  // kick tune (× F0)
  .penv(slider(36, 0, 60))               // click: semitones of pitch drop
  .pdecay(slider(0.05, 0.01, 0.2))       // how fast it drops
  .decay(slider(0.3, 0.1, 0.8)).sustain(0)
  .distort(slider(2, 0, 8))              // kick drive
  .gain(KICK.mul(slider(1, 0, 1.4)))
  .duckorbit("2:3:4:5").duckdepth(DUCK.mul(KICK)).duckattack(0.15)
  .orbit(1)

$: s("~ pink ~ pink").decay(0.13).sustain(0)
  .bpf(1500).bpq(0.8).room(0.25).roomsize(3)
  .gain(CLAP.mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("white*16").velocity("[.5 .8 .6 1]*4").decay(0.03).sustain(0)
  .hpf(slider(9000, 4000, 14000))        // hat brightness
  .gain(HATS.mul(slider(0.35, 0, 1)))

$: s("[~ white]*4").decay(0.16).sustain(0).hpf(7000)
  .gain(OPEN.mul(slider(0.3, 0, 1)))

// ================= BASS (root only — low thirds are rough) =================
const BASS_ON  = slider(1, 0, 1, 1)
const BASS_PAT = slider(0, 0, 3, 1)   // 0 roller · 1 octave roller · 2 offbeat · 3 roller + fifth turn
const BASS_WAV = slider(0, 0, 2, 1)   // 0 saw · 1 square · 2 sine

$: freq(BASS_PAT.pick([
    "[~ 1 1 1]*4",
    "[~ 1 2 1]*4",
    "[~ 1]*4",
    "[~ 1 1 1] [~ 1 1 1] [~ 1 1 1] [~ 1.5 2 1.5]",   // 1.5 = pure 3:2 fifth
  ]).mul(rootF).mul(slider(2, 1, 4, 1)))             // bass octave (×1 sub · ×2 · ×4)
  .s(BASS_WAV.pick(["sawtooth", "square", "sine"]))
  .decay(slider(0.1, 0.03, 0.4)).sustain(0)
  .lpf(slider(300, 60, 2000)).lpenv(slider(1, 0, 6)).lpdecay(0.08)
  .distort(slider(3, 0, 10))
  .gain(BASS_ON.mul(slider(0.7, 0, 1.2)))
  .orbit(2)

// ================= ARP — the star. Numbers ARE harmonic numbers =================
//  0 triad ladder   — 4:5:6:8 motif repeated a step higher (sequence)
//  1 seventh wave   — climb, leap, then step back down (gap-fill)
//  2 overtone scale — harmonics 8–16: a natural scale with 11 & 13 "between the keys"
//  3 fifth stack    — only 2:3:4 ratios = the most consonant arp possible
//  4 pedal gate     — melody bouncing off a fixed pedal note (trance gate feel)
const ARP_ON  = slider(1, 0, 1, 1)
const ARP_PAT = slider(0, 0, 4, 1)
const ARP_RHY = slider(0, 0, 3, 1)    // 0 straight 16ths · 1 euclid 11/16 · 2 euclid 7/16 · 3 gallop
const ARP_WAV = slider(0, 0, 3, 1)    // 0 saw · 1 square · 2 triangle · 3 supersaw
const ARP_OCT = slider(0, -1, 1, 1)

$: freq(voice(ARP_PAT.pick([
    "4 5 6 8 5 6 8 10 6 8 10 12 8 10 12 16",
    "4 6 7 8 12 8 7 6 4 6 7 8 14 12 8 7",
    "8 9 10 11 12 13 14 15 16 14 12 10 8 10 12 16",
    "4 6 8 12 6 8 12 16 8 12 16 24 12 8 6 4",
    "16 8 12 8 10 8 12 8 16 8 14 8 12 8 10 8",
  ])).mul(ARP_OCT.fmap(o => 2 ** o)))
  .struct(ARP_RHY.pick(["x*16", "x(11,16,2)", "x(7,16,1)", "[x ~ x x]*4"]))
  .s(ARP_WAV.pick(["sawtooth", "square", "triangle", "supersaw"]))
  .decay(slider(0.14, 0.03, 0.6)).sustain(slider(0.1, 0, 1))   // pluck length
  .lpf(slider(1800, 200, 9000))          // cutoff
  .lpq(slider(4, 0, 20))                 // resonance
  .lpenv(slider(3, 0, 8)).lpdecay(0.1)   // pluck brightness
  .pan(sine.range(0.35, 0.65).slow(2))
  .delay(slider(0.3, 0, 0.8)).delaytime(DT).delayfeedback(0.45)
  .room(slider(0.25, 0, 1)).roomsize(5)
  .gain(ARP_ON.mul(slider(0.4, 0, 1)))
  .orbit(3)

// ================= BELLS — FM on high harmonics, 5 notes over 8 steps =================
//  FMH = modulator ratio. Whole numbers (1, 2, 3…) keep the spectrum harmonic
//  (sweet). Irrational-ish values (1.41, 3.5) make inharmonic, metallic bells.
const BELL_ON = slider(0, 0, 1, 1)

$: freq(voice("{16 12 10 14 9}%8", 192))
  .struct("x(3,8,2)")
  .s("sine")
  .fm(slider(2, 0, 8))                   // FM depth
  .fmh(slider(2, 0.5, 8))                // FM ratio (integers = harmonic)
  .decay(slider(0.5, 0.1, 2)).sustain(0)
  .delay(0.45).delaytime(DT).delayfeedback(0.55)
  .room(0.6).roomsize(7)
  .gain(BELL_ON.mul(slider(0.3, 0, 0.8)))
  .orbit(4)

// ================= PAD — 4:5:6:8 held (undertone mirror = minor) =================
const PAD_ON = slider(1, 0, 1, 1)

$: freq(voice("[4,5,6,8]", 24))
  .s(slider(0, 0, 2, 1).pick(["triangle", "sawtooth", "supersaw"]))  // pad wave
  .attack(0.4).decay(0.5).sustain(0.7).release(1.2)
  .lpf(sine.slow(8).range(500, slider(2500, 600, 8000)))  // brightness (slow sweep)
  .room(0.8).roomsize(8)
  .gain(PAD_ON.mul(slider(0.25, 0, 0.7)))
  .orbit(5)
