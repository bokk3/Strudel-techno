// =====================================================
//  CAFÉ D'ANVERS   ·  BOKK3 / BLOKPAARD   ·  122 BPM, D minor
//  "Een eerbetoon aan de verdwenen danscultuur" — track 4 of the set
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  Café d'Anvers, Antwerp (1989–2019): a house club in a 16th-century
//  church in the red-light district. Here the night is over its peak and
//  the club turns into memory: dub chords echoing through a church-sized
//  reverb, an organ of open fifths, a melody of three notes that never
//  quite finishes, vinyl crackle, and a groove that slowly comes apart.
//
//  One chord shape (A D F A) never moves; the bass under it walks
//  D – B♭ – G – B♭, four bars each, so the same notes keep changing meaning:
//  Dm, B♭maj7, G9sus. Memory works the same way.
//
//  160 bars, about 5¼ minutes. Every change lands on an 8-bar line.
//
//    intro    16  crackle and the organ, low-passed · + rim echoes, distant stabs
//    arrive   32  + soft kick and sub · + offbeat hat · + the dub stabs open,
//                 shaker · + a roomy clap
//    church   16  no kick: organ, stabs and the three-note melody · + bass
//    deep     32  the groove · + melody · + tick percussion and a gated saw
//                 drifting in the echo · + organ underneath
//    dub      16  no hats, no clap: kick, bass and stabs thrown into the delay
//                 · + a third stab and the rim echoes
//    fade     32  the groove comes apart: hats fall out, the clap goes,
//                 the kick halves, then only echoes and the sub remain
//    last     16  a lone kick for the next DJ, closing down
//
//  MODE 0 plays the whole song. MODE 1–7 holds one section:
//  1 intro · 2 arrive · 3 church · 4 deep · 5 dub · 6 fade · 7 last
//  Restart from bar 1: Ctrl+. then Ctrl+Enter.
// =====================================================

const VISUALS = true                   // pianoroll + scope + spectrum (false = lighter for phones)

const BPM = 122
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4                // dotted-8th echo (369 ms): the dub delay

// ================= SONG =================
const SONG = [
  ['intro', 16], ['arrive', 32], ['church', 16], ['deep', 32], ['dub', 16], ['fade', 32], ['last', 16],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 7, 1)         // 0 = whole song, 1–7 = hold one section (list above)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const FILL = when(x => x.b % 8 === 7 && (['arrive', 'deep'].includes(x.name) && x.b >= 8))

// ================= HARMONY =================
//  bass walks D – B♭ – G – B♭ (four bars each) under one fixed chord shape
const ROOT  = T.fmap(x => [38, 34, 31, 34][Math.floor(x.b / 4) % 4])   // D2 73 Hz · B♭1 58 · G1 49
const SHAPE = "[57,62,65,69]"                                         // A3 D4 F4 A4: no thirds below A3
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const warble = perlin.slow(4).range(-0.12, 0.12)                       // tape drift, in semitones

// ================= MIX + LOW-PASS =================
const MASTER_LP = slider(20000, 100, 20000)    // whole-mix low-pass in Hz (20000 = open)
const AUTO_LP   = slider(1, 0, 1, 1)           // song sweeps: intro opens, church softens, last closes
const DUCK      = slider(0.35, 0, 1)           // kick pumps bass and stabs (gentle here)
const ROOMSIZE  = slider(9, 2, 10)             // the church: reverb size for stabs, organ and melody
const ECHO      = slider(0.62, 0, 0.85)        // dub delay feedback
const SYNTHS    = slider(1, 0, 2)              // master level for stabs, gated saw, organ and melody (1 = as mixed, 2 = +6 dB)

const sweep = (from, to, p) => from * (to / from) ** p
const autoHz = T.fmap(x =>
  x.name === 'intro' ? sweep(600, 20000, x.p) :
  x.name === 'church' ? 7000 :
  x.name === 'fade' ? sweep(20000, 5000, x.p) :
  x.name === 'last' ? (x.b < 8 ? 5000 : sweep(5000, 300, (x.b - 8) / 7)) : 20000)
const lpHz = autoHz.fmap(a => mx => auto => Math.min(mx, auto ? a : 20000)).appLeft(MASTER_LP).appLeft(AUTO_LP)
all(x => x.djf(lpHz.fmap(f => Math.min(0.5, f ** 0.25 / 22))))

//  how far the groove has come apart (0 = whole, 1 = gone)
const LOSS = T.fmap(x => x.name === 'fade' ? Math.min(0.85, 0.15 + x.p) : 0)

// ================= DRUMS (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const PERC = slider(1, 0, 1, 1)

const kickOn = when(x => ['arrive', 'deep', 'dub', 'last'].includes(x.name) || (x.name === 'fade' && x.b < 24))
const kpat   = T.fmap(x => x.name === 'fade' && x.b >= 16 ? 2 : x.b % 8 === 7 && x.name === 'deep' ? 1 : 0)
  .pick(["bd*4", "bd bd bd [~ bd]", "bd ~ bd ~"])            // fade: the kick halves

$: s(kpat).bank("RolandTR909")                                  // kick: round, not hard
  .lpf(slider(3500, 500, 12000))                                // kick tone
  .gain(KICK.mul(kickOn).mul(slider(0.95, 0, 1.4)))             // kick level
  .duckorbit("2:4").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.2)
  .orbit(1)

$: s("sine").struct(kpat).freq(hz(33))                          // sub punch on A1 (55 Hz): the fifth of D
  .penv(30).pdecay(0.05).decay(slider(0.22, 0.08, 0.5)).sustain(0)
  .gain(KICK.mul(kickOn).mul(slider(0.45, 0, 1.2)))             // sub punch level
  .orbit(1)

$: s("~ cp ~ cp").bank("RolandTR909")                           // clap far away in the nave
  .hpf(500).room(0.6).roomsize(6)
  .degradeBy(LOSS)
  .gain(CLAP.mul(when(x => (x.name === 'arrive' && x.b >= 24) || x.name === 'deep' || (x.name === 'fade' && x.b < 8)))
    .mul(slider(0.4, 0, 1)))                                    // clap level
  .orbit(6)

$: s("[~ hh]*4").bank("RolandTR909")                            // offbeat hat, echoing
  .hpf(7000).decay(0.06)
  .delay(0.25).delaytime(DT).delayfeedback(0.35)
  .degradeBy(LOSS)
  .gain(HATS.mul(when(x => (x.name === 'arrive' && x.b >= 8) || x.name === 'deep' || (x.name === 'fade' && x.b < 24)))
    .mul(slider(0.3, 0, 1)))                                    // hat level
  .orbit(6)

$: s("pink*16").velocity("[.4 .7 .5 1]*4")                      // shaker, soft and dark
  .decay(0.04).sustain(0).bpf(5000).bpq(1.2)
  .degradeBy(LOSS)
  .gain(PERC.mul(when(x => (x.name === 'arrive' && x.b >= 16) || x.name === 'deep' || (x.name === 'fade' && x.b < 16)))
    .mul(slider(0.14, 0, 0.5)))                                 // shaker level
  .orbit(6)

$: s("rim(3,8,2)").bank("RolandTR909")                          // rim echoes: the room answers
  .delay(0.5).delaytime(DT).delayfeedback(ECHO)
  .room(0.5).roomsize(ROOMSIZE)
  .gain(PERC.mul(when(x => (x.name === 'intro' && x.b >= 8) || x.name === 'church' || (x.name === 'dub' && x.b >= 8) || x.name === 'last' || (x.name === 'fade' && x.b >= 16)))
    .mul(slider(0.25, 0, 1)))                                   // rim level
  .orbit(5)

$: s("rim(5,16,3)").bank("RolandTR909")                         // tick percussion, high and dry
  .speed(1.6).hpf(2000).pan(sine.slow(3))
  .degradeBy(LOSS)
  .gain(PERC.mul(when(x => (x.name === 'deep' && x.b >= 16) || (x.name === 'fade' && x.b < 8))).mul(slider(0.18, 0, 0.6)))   // tick level
  .orbit(6)

$: s("~ ~ ~ [~ lt] , ~ ~ ~ [~ ~ ~ mt]").bank("RolandTR909")    // a soft tom fill
  .speed(0.9).hpf(120).room(0.4)
  .gain(PERC.mul(FILL).mul(0.3))
  .orbit(6)

//  vinyl crackle: always there, louder as the night becomes memory
$: s("crackle").struct("x").density(0.08)
  .hpf(1800).lpf(9000)
  .gain(T.fmap(x => x.name === 'fade' ? 0.12 + 0.18 * x.p : x.name === 'last' ? 0.25 : x.name === 'intro' ? 0.2 : 0.08)
    .mul(slider(1, 0, 2)))                                      // crackle amount
  .orbit(7)

// ================= LOW END =================
//  a long, dotted sub: three notes a bar (on 1, the "and" of 2, and 4)
const bassOn = when(x => ['arrive', 'deep', 'dub', 'fade'].includes(x.name) || (x.name === 'church' && x.b >= 8))
$: note("0 ~ ~ ~ ~ ~ 0 ~ ~ ~ ~ ~ 0 ~ ~ ~".add(ROOT))
  .s("sine")
  .attack(0.01).decay(0.5).sustain(0.5).release(0.3)
  .gain(bassOn.mul(slider(0.75, 0, 1.3)))                        // sub level
  .orbit(2)

$: note("0 ~ ~ ~ ~ ~ 0 ~ ~ ~ ~ ~ 0 ~ ~ ~".add(ROOT).add(12))      // a soft upper layer so small speakers hear it
  .s("triangle")
  .decay(0.3).sustain(0.2).release(0.2)
  .lpf(slider(500, 150, 1500)).hpf(80)                           // bass brightness
  .degradeBy(LOSS.mul(0.5))
  .gain(bassOn.mul(slider(0.32, 0, 1)))                          // bass harmonics level
  .orbit(2)

// ================= DUB STABS =================
//  the fixed chord shape on two syncopated 16ths, thrown into a dotted-8th
//  delay and a church-sized room; the filter breathes over eight bars
const stabOn = when(x => x.name !== 'last' || x.b < 4)
const stabOpen = T.fmap(x =>
  x.name === 'intro' ? 0.25 :
  x.name === 'arrive' ? (x.b < 16 ? 0.3 : 0.3 + 0.7 * (x.b - 16) / 15) :
  x.name === 'church' ? 0.6 :
  x.name === 'fade' ? 1 - 0.6 * x.p :
  x.name === 'last' ? 0.3 : 1)
let stab = note(SHAPE).struct(when(x => x.name === 'dub' && x.b >= 8)
    .pick(["~ ~ x ~ ~ ~ ~ ~ ~ ~ x ~ ~ ~ ~ ~", "~ ~ x ~ ~ ~ x ~ ~ ~ x ~ ~ ~ ~ ~"]))   // dub, second half: a third stab
  .add(note(warble))
  .s("sawtooth").add(note("[0,0.1]"))
  .attack(0.004).decay(0.16).sustain(0).release(0.1)
  .lpf(stabOpen.mul(sine.slow(8).range(0.45, 1)).mul(slider(2400, 300, 8000)))   // stab brightness
  .lpq(4).hpf(slider(240, 80, 800))                               // stab low cut
  .delay(on('dub').mul(0.2).add(0.45)).delaytime(DT)
  .delayfeedback(on('dub').mul(0.12).add(ECHO))
  .room(0.55).roomsize(ROOMSIZE)
  .gain(stabOn.mul(slider(0.38, 0, 1)).mul(SYNTHS))            // stab level
  .orbit(4)
if (VISUALS) stab = stab._scope()._spectrum()
$: stab

// ================= THE GATED SAW =================
//  the same chord shape, an octave up, chopped by a 16th trance gate and
//  left to drift in the dub echo and the church; in the fade it falls apart
//  with the groove
const GATE_PAT = slider(0, 0, 3, 1)       // gate pattern: 0 classic · 1 straight 16ths · 2 galloping · 3 stutter
const GATE_LEN = slider(0.08, 0.03, 0.25) // gate length: how long each chop rings, in seconds
const gsOn = when(x => (x.name === 'deep' && x.b >= 16) || x.name === 'dub' || (x.name === 'fade' && x.b < 16))
$: note(SHAPE).add(note(12)).add(note(warble))
  .struct(GATE_PAT.pick([
    "x x ~ x x ~ x x x ~ x x ~ x x x",
    "x*16",
    "x ~ x x ~ x x ~ x ~ x x ~ x x ~",
    "x x x ~ x x ~ ~ x x x ~ x ~ x ~",
  ]))
  .degradeBy(LOSS)
  .s("sawtooth").add(note("[0,0.16]"))
  .attack(0.002).decay(GATE_LEN).sustain(0).release(0.04)
  .lpf(sine.slow(8).range(0.45, 1).mul(slider(2800, 400, 9000)))   // gated saw brightness (× slow filter LFO)
  .lpq(4).hpf(400)
  .pan("[0.25 0.75]*8")
  .delay(0.4).delaytime(DT).delayfeedback(ECHO)
  .room(0.6).roomsize(ROOMSIZE)
  .gain(gsOn.mul(slider(0.24, 0, 0.8)).mul(SYNTHS))              // gated saw level
  .orbit(4)

// ================= THE ORGAN =================
//  open fifths and octaves over D (D3 A3 D4 A4 D5): a church, not a chord;
//  it sits on top of every bass note without clashing
const organOn = when(x => x.name === 'intro' || x.name === 'church' || (x.name === 'deep' && x.b >= 24) || (x.name === 'fade' && x.b >= 16))
$: note("[50,57,62,69,74]").struct("x")
  .s("triangle").add(note("[0,0.08]"))
  .attack(2.5).decay(1).sustain(0.85).release(3)
  .lpf(slider(2600, 400, 8000)).hpf(130)                          // organ brightness
  .pan(sine.slow(5).range(0.35, 0.65))
  .room(0.85).roomsize(ROOMSIZE)
  .gain(organOn.mul(slider(0.2, 0, 0.7)).mul(SYNTHS))            // organ level
  .orbit(5)

// ================= THE MELODY =================
//  three notes that never quite finish: A–G–F, rest, A–G–E…D, rest
const melOn = when(x => x.name === 'church' || (x.name === 'deep' && x.b >= 8) || (x.name === 'fade' && x.b < 24))
let mel = note("<[9 ~ ~ 7 ~ ~ 5 ~ ~ ~ ~ ~ ~ ~ ~ ~] ~ [9 ~ ~ 7 ~ ~ 4 ~ ~ ~ 2 ~ ~ ~ ~ ~] ~>".add(62))
  .add(note(warble))
  .add(note(when(x => x.name === 'church' && x.b >= 8).pick(["0", "[0,12]"])))   // church, second half: an octave above
  .s("triangle").fm(0.8).fmh(2).fmdecay(0.3).fmsustain(0)
  .attack(0.005).decay(0.9).sustain(0).release(0.6)
  .hpf(400)
  .delay(0.5).delaytime(DT).delayfeedback(ECHO)
  .room(0.7).roomsize(ROOMSIZE)
  .gain(melOn.mul(slider(0.34, 0, 1)).mul(SYNTHS))              // melody level
  .orbit(5)
if (VISUALS) mel = mel._pianoroll()
$: mel
