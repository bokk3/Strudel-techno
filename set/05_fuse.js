// =====================================================
//  FUSE   ·  BOKK3 / BLOKPAARD   ·  128 BPM, F minor
//  "Een eerbetoon aan de verdwenen danscultuur" — track 5 of the set
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  Fuse, Brussels (opened 16 April 1994): Belgium's first club for techno
//  only, Detroit-minded and disciplined. After the fade of track 4 the club
//  tries to function again, and the instrument that brings it back is a
//  sawtooth chord chopped into 16ths by a trance gate, thrown into a
//  dotted-8th echo and a room.
//
//  The gate starts broken: Euclidean and 5-step patterns that drift against
//  the bar. Section by section it locks into the grid, and in the main part
//  it plays a straight trance gate. Everything else stays minimal: a tight
//  kick, clicks, a rim, a short bass, and chords that change only every
//  eight or four bars: Fm9 – D♭maj7 – E♭sus2.
//
//  176 bars, about 5½ minutes. Every change lands on an 8-bar line.
//
//    intro    32  kick and clicks · + bass · + the gated saw, closed and broken
//                 · + shaker and rim
//    groove   32  + hats, the gate opens · + clap · the gate finds the
//                 offbeats · + delay throws
//    strip    16  no hats, no clap: kick, bass and the saw on a 5-step gate,
//                 the filter slowly opening
//    break    16  no kick: the saw alone in the echo · the gate locks, rising
//    MAIN     48  the full trance gate · + ride · + a second saw an octave up
//                 · gate variations · + both saws wide open
//    outro    32  the saw closes and leaves · kick, clicks and rim · kick and
//                 clicks, closing down
//
//  MODE 0 plays the whole song. MODE 1–6 holds one section:
//  1 intro · 2 groove · 3 strip · 4 break · 5 main · 6 outro
//  Restart from bar 1: Ctrl+. then Ctrl+Enter.
// =====================================================

const VISUALS = true                   // pianoroll + scope + spectrum (false = lighter for phones)

const BPM = 128
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4                // dotted-8th echo (352 ms)

// ================= SONG =================
const SONG = [
  ['intro', 32], ['groove', 32], ['strip', 16], ['break', 16], ['main', 48], ['outro', 32],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 6, 1)         // 0 = whole song, 1–6 = hold one section (list above)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const FILL = when(x => x.b % 8 === 7 && ['groove', 'main'].includes(x.name) && x.b >= 8)
const rise = saw.slow(8)

// ================= HARMONY =================
//  16-bar cycle: Fm9 for eight bars, D♭maj7 for four, E♭sus2 for four
const CHORD = T.fmap(x => (x.b % 16) < 8 ? 0 : (x.b % 16) < 12 ? 1 : 2)
const CH    = CHORD.pick([
  "[56,60,63,67]",            // Fm9 rootless:    A♭3 C4 E♭4 G4
  "[56,60,65,68]",            // D♭maj7 rootless: A♭3 C4 F4 A♭4  (C and A♭ stay, E♭→F, G→A♭)
  "[58,63,65,70]",            // E♭sus2:          B♭3 E♭4 F4 B♭4
])
const ROOT  = CHORD.pick([41, 37, 39])        // F2 87 Hz · D♭2 69 · E♭2 78
const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// ================= MIX + LOW-PASS =================
const MASTER_LP = slider(20000, 100, 20000)    // whole-mix low-pass in Hz (20000 = open)
const AUTO_LP   = slider(1, 0, 1, 1)           // song sweeps: intro opens, break softens, outro closes
const DUCK      = slider(0.45, 0, 1)           // kick pumps bass and saws
const SYNTHS    = slider(1, 0, 2)              // master level for the saws (1 = as mixed, 2 = +6 dB)

const sweep = (from, to, p) => from * (to / from) ** p
const autoHz = T.fmap(x =>
  x.name === 'intro' ? sweep(800, 20000, Math.min(1, x.b / 15)) :
  x.name === 'break' ? sweep(20000, 6000, Math.min(1, x.b / 4)) :
  x.name === 'outro' && x.b >= 16 ? sweep(20000, 300, (x.b - 16) / 15) : 20000)
const lpHz = autoHz.fmap(a => mx => auto => Math.min(mx, auto ? a : 20000)).appLeft(MASTER_LP).appLeft(AUTO_LP)
all(x => x.djf(lpHz.fmap(f => Math.min(0.5, f ** 0.25 / 22))))

// ================= DRUMS (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const PERC = slider(1, 0, 1, 1)

const kickOn = on('intro', 'groove', 'strip', 'main', 'outro')
const kpat   = FILL.pick(["bd*4", "bd bd bd [~ bd]"])

$: s(kpat).bank("RolandTR909")                                  // kick: tight and dry
  .lpf(slider(6000, 500, 16000))                                // kick tone
  .distort(slider(0.6, 0, 3))                                   // kick drive
  .decay(0.3)
  .gain(KICK.mul(kickOn).mul(slider(1, 0, 1.4)))                // kick level
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.15)
  .orbit(1)

$: s("sine").struct(kpat).freq(hz(29))                          // sub punch on F1 (44 Hz): the root
  .penv(36).pdecay(0.035).decay(slider(0.18, 0.08, 0.5)).sustain(0)
  .gain(KICK.mul(kickOn).mul(slider(0.5, 0, 1.2)))              // sub punch level
  .orbit(1)

$: s("hh*16").bank("RolandTR909")                               // clicks: tiny 16ths, accents on the offbeats
  .velocity("[.35 .5 1 .5]*4").decay(0.02).hpf(10000)
  .gain(HATS.mul(when(x => x.name === 'intro' || x.name === 'outro' || x.name === 'groove' || x.name === 'main')).mul(slider(0.28, 0, 1)))   // click level

$: s("[~ oh]*4").bank("RolandTR909")                            // offbeat open hat
  .decay(0.14).hpf(6000)
  .gain(HATS.mul(when(x => x.name === 'groove' || x.name === 'main' || (x.name === 'outro' && x.b < 8))).mul(slider(0.32, 0, 1)))   // open hat level

$: s("rd*4").bank("RolandTR909")                                // ride on the beat: main from bar 9
  .hpf(4500)
  .gain(HATS.mul(when(x => x.name === 'main' && x.b >= 8)).mul(slider(0.2, 0, 1)))   // ride level

$: s("~ cp ~ cp").bank("RolandTR909")                           // clap, short and dry
  .hpf(450).room(0.15).roomsize(2)
  .gain(CLAP.mul(when(x => (x.name === 'groove' && x.b >= 8) || x.name === 'main' || (x.name === 'outro' && x.b < 8)))
    .mul(slider(0.5, 0, 1.2)))                                  // clap level
  .orbit(6)

$: s("rim(3,8,2)").bank("RolandTR909")                          // rim: the minimal signature
  .speed(1.1).delay(0.2).delaytime(DT).delayfeedback(0.3)
  .gain(PERC.mul(when(x => (x.name === 'intro' && x.b >= 24) || x.name === 'strip' || x.name === 'main' || (x.name === 'outro' && x.b < 24)))
    .mul(slider(0.3, 0, 1)))                                    // rim level
  .orbit(6)

$: s("white*16").velocity("[.5 .8 .6 1]*4")                     // shaker
  .decay(0.03).sustain(0).hpf(8000)
  .gain(PERC.mul(when(x => (x.name === 'intro' && x.b >= 24) || x.name === 'groove' || x.name === 'main' || (x.name === 'outro' && x.b < 16)))
    .mul(slider(0.12, 0, 0.5)))                                 // shaker level
  .orbit(6)

$: s("~ ~ ~ [sd sd sd sd]").bank("RolandTR909")                 // fill on the last bar of each 8
  .velocity("[.4 .55 .7 .9]").hpf(500)
  .gain(CLAP.mul(FILL).mul(0.35))
  .orbit(6)

//  break: a quiet roll and a band of noise rising over the last eight bars
const riseOn = when(x => x.name === 'break' && x.b >= 8)
$: s("sd*<4!2 8!2 16!2 32!2>").bank("RolandTR909")
  .velocity(rise.range(0.3, 0.9)).hpf(rise.range(400, 3000))
  .gain(riseOn.mul(when(x => x.b < 15)).mul(0.4))
  .orbit(6)
$: s("pink*16").decay(0.06).sustain(0).bpf(rise.rangex(800, 9000)).bpq(2)
  .gain(rise.range(0.02, 0.3).mul(riseOn))
  .orbit(7)

// ================= LOW END =================
//  short bass on the third 16th of every beat: out of the kick's way
const bassOn = when(x => (x.name === 'intro' && x.b >= 8) || ['groove', 'strip', 'main'].includes(x.name) || (x.name === 'outro' && x.b < 16))
const BASS = note("[~ ~ 0 ~]*4".add(ROOT))

$: BASS.s("sine")
  .attack(0.003).decay(0.12).sustain(0.3).release(0.05)
  .gain(bassOn.mul(slider(0.75, 0, 1.3)))                        // sub level
  .orbit(2)

$: BASS.add(note(12)).s("square")                               // harmonics, an octave up
  .decay(0.08).sustain(0).lpf(slider(900, 200, 3000)).lpenv(1.5).lpdecay(0.05)   // bass brightness
  .hpf(120)
  .gain(bassOn.mul(slider(0.25, 0, 0.8)))                        // bass harmonics level
  .orbit(2)

// ================= THE GATED SAW =================
//  a detuned sawtooth chord chopped by a 16th gate (the trance LFO),
//  with a slow filter LFO on top, panned left/right per step, into a
//  dotted-8th echo and a room
//
//  the gate starts broken and locks section by section:
//    intro: E(5,16) · groove: E(7,16) then offbeats · strip: a 5-step loop
//    break: offbeats, then the full gate · main: GATE_PAT
const GATE_PAT = slider(0, 0, 3, 1)       // main-section gate: 0 classic · 1 straight 16ths · 2 galloping · 3 stutter
const GATE_LEN = slider(0.09, 0.03, 0.25) // gate length: how long each chop rings, in seconds
const SAW_ECHO = slider(0.5, 0, 0.85)     // echo feedback on the saw
const GATES = [
  "x x ~ x x ~ x x x ~ x x ~ x x x",      // 0 classic trance gate
  "x*16",                                  // 1 straight 16ths
  "x ~ x x ~ x x ~ x ~ x x ~ x x ~",       // 2 galloping
  "x x x ~ x x ~ ~ x x x ~ x ~ x ~",       // 3 stutter
  "x(5,16,2)",                             // 4 broken: five hits
  "x(7,16,1)",                             // 5 broken: seven hits
  "[~ x]*8",                               // 6 offbeat 16ths
  "{x x ~ x ~}%16",                        // 7 a 5-step loop drifting against the bar
]
const gateIdx = T.fmap(x => g =>
  x.name === 'intro' ? 4 :
  x.name === 'groove' ? (x.b < 16 ? 5 : 6) :
  x.name === 'strip' ? 7 :
  x.name === 'break' ? (x.b < 8 ? 6 : 0) :
  x.name === 'main' ? (x.b >= 24 && x.b < 32 ? (g + 1) % 4 : g) :
  x.name === 'outro' ? (x.b < 8 ? g : 6) : 4).appLeft(GATE_PAT)
const GATE = gateIdx.pick(GATES)

const sawOpen = T.fmap(x =>
  x.name === 'intro' ? 0.12 + 0.18 * Math.max(0, x.b - 16) / 15 :
  x.name === 'groove' ? 0.3 + 0.5 * x.p :
  x.name === 'strip' ? 0.4 + 0.5 * x.p :
  x.name === 'break' ? 0.4 + 0.6 * x.p :
  x.name === 'main' ? (x.b >= 40 ? 1.25 : 1) :
  x.name === 'outro' ? Math.max(0.1, 0.8 - x.b / 16) : 1)
const sawOn = when(x => (x.name === 'intro' && x.b >= 16) || ['groove', 'strip', 'break', 'main'].includes(x.name) || (x.name === 'outro' && x.b < 16))
const throwsOn = when(x => (x.name === 'groove' && x.b >= 24) || ['strip', 'break', 'main'].includes(x.name))

let gsaw = note(CH).struct(GATE)
  .s("sawtooth").add(note("[0,0.16]"))                          // two saws, 16 cents apart
  .attack(0.002).decay(GATE_LEN).sustain(0).release(0.04)
  .lpf(sawOpen.mul(sine.slow(4).range(0.55, 1)).mul(slider(3600, 400, 9000)))   // saw brightness (× slow filter LFO)
  .lpq(slider(6, 0, 20))                                        // saw resonance
  .hpf(slider(280, 80, 900))                                    // saw low cut
  .pan("[0.25 0.75]*8")
  .delay(throwsOn.mul(0.2).add(0.3)).delaytime(DT).delayfeedback(SAW_ECHO)
  .room(on('break').mul(0.3).add(0.3)).roomsize(6)
  .gain(sawOn.mul(slider(0.34, 0, 0.9)).mul(SYNTHS))            // saw level
  .orbit(3)
if (VISUALS) gsaw = gsaw._pianoroll()
$: gsaw

//  main from bar 17: the same gate an octave up, quieter and brighter
let gsaw2 = note(CH.add(12)).struct(GATE)
  .s("sawtooth").add(note("[0,-0.12]"))
  .attack(0.002).decay(GATE_LEN.mul(0.8)).sustain(0).release(0.03)
  .lpf(sawOpen.mul(slider(6000, 800, 12000))).hpf(700)           // high saw brightness
  .pan("[0.75 0.25]*8")
  .delay(0.35).delaytime(DT).delayfeedback(SAW_ECHO)
  .room(0.3).roomsize(6)
  .gain(when(x => x.name === 'main' && x.b >= 16).mul(slider(0.2, 0, 0.6)).mul(SYNTHS))   // high saw level
  .orbit(3)
if (VISUALS) gsaw2 = gsaw2._scope()._spectrum()
$: gsaw2
