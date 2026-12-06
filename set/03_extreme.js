// =====================================================
//  EXTREME   ·  BOKK3 / BLOKPAARD   ·  145 BPM, G Phrygian
//  "Een eerbetoon aan de verdwenen danscultuur" — track 3 of the set
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  Extreme, Affligem, the Bonzai era: hard trance meets industrial techno,
//  strobes instead of lights, the club as an overload system.
//  The sound of the time: a hard kick with a reverb tail ("doof"), a
//  galloping resonant bass, a hoover riff that dives into every note,
//  distorted power chords and noise strobes chopping the room.
//  G Phrygian: G – Ab – G – F, the Ab (♭2) is the menace.
//
//  208 bars, about 5¾ minutes. Every change lands on an 8-bar line.
//
//    intro    32  kick · + hats · + metal clangs · + the kick's reverb tail
//    grind    16  + galloping bass, no hats, no clap · + strobe ticks
//    riff     16  + the hoover riff opening up, hats back · + clap, open hat
//    build     8  roll, riser, strobes speeding up, half a bar of silence
//    DROP     32  power chords, hoover, gated saw, gallop bass; + metal from bar 9,
//                 ride and strobe bursts from bar 17
//    overload 16  no hats, no clap: kick, bass, hoover, gated saw and the
//                 chords chopped by a strobe gate
//    break    16  no kick: power-chord pad and the anthem melody · + metal, riff
//    build     8
//    DROP 2   32  a semitone higher (Ab Phrygian), hoover an octave wider,
//                 the anthem on top; ride from bar 9, strobe from bar 17
//    outro    32  kick, bass, hats · strip back · kick, tail, metal · kick and tail, closing down
//
//  MODE 0 plays the whole song. MODE 1–10 holds one section:
//  1 intro · 2 grind · 3 riff · 4 build · 5 drop · 6 overload · 7 break
//  8 build 2 · 9 drop 2 · 10 outro
//  Restart from bar 1: Ctrl+. then Ctrl+Enter.
// =====================================================

const VISUALS = true                   // pianoroll + scope + spectrum (false = lighter for phones)

const BPM = 145
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4                // dotted-8th echo (310 ms)

// ================= SONG =================
const SONG = [
  ['intro', 32], ['grind', 16], ['riff', 16], ['build', 8], ['drop', 32],
  ['overload', 16], ['break', 16], ['build2', 8], ['drop2', 32], ['outro', 32],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 10, 1)        // 0 = whole song, 1–10 = hold one section (list above)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const BUILDS = ['build', 'build2']
const DROPS  = ['drop', 'drop2']
const FILL = when(x => x.b % 8 === 7 && (['riff', ...DROPS].includes(x.name) || (x.name === 'outro' && x.b < 16)))
const GAP  = when(x => BUILDS.includes(x.name) && x.b === x.len - 1)
const gate = GAP.pick(["1", "1 0"])
const rise = saw.slow(8)

// ================= HARMONY =================
//  G – Ab – G – F, two bars each (i – ♭II – i – ♭VII in G Phrygian)
//  drop 2 lifts everything a semitone: the overload moment
const LIFT  = on('drop2')
const STEP  = T.fmap(x => Math.floor(x.b / 2) % 4)
const SHIFT = STEP.pick([0, 1, 0, -2]).add(LIFT)            // chord root, in semitones from G
const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// ================= MIX + LOW-PASS =================
const MASTER_LP = slider(20000, 100, 20000)    // whole-mix low-pass in Hz (20000 = open)
const AUTO_LP   = slider(1, 0, 1, 1)           // song sweeps: intro opens, break closes, builds open, outro closes
const DUCK      = slider(0.6, 0, 1)            // kick pumps bass, chords and hoover
const STROBE    = slider(1, 0, 1)              // strobe intensity: noise strobes and the overload chop
const SYNTHS    = slider(1, 0, 2)              // master level for hoover, chords, gated saw and anthem (1 = as mixed, 2 = +6 dB)

const sweep = (from, to, p) => from * (to / from) ** p
const autoHz = T.fmap(x =>
  x.name === 'intro' ? sweep(500, 20000, Math.min(1, x.b / 15)) :
  x.name === 'break' ? sweep(20000, 2800, Math.min(1, x.b / 4)) :
  BUILDS.includes(x.name) ? sweep(2800, 20000, x.p) :
  x.name === 'outro' && x.b >= 16 ? sweep(20000, 300, (x.b - 16) / 15) : 20000)
const lpHz = autoHz.fmap(a => mx => auto => Math.min(mx, auto ? a : 20000)).appLeft(MASTER_LP).appLeft(AUTO_LP)
all(x => x.djf(lpHz.fmap(f => Math.min(0.5, f ** 0.25 / 22))))

// ================= DRUMS (0 off · 1 on) =================
const KICK  = slider(1, 0, 1, 1)
const CLAP  = slider(1, 0, 1, 1)
const HATS  = slider(1, 0, 1, 1)
const METAL = slider(1, 0, 1, 1)

const kickOn = on('intro', 'grind', 'riff', ...DROPS, 'overload', 'outro')
const kpat   = FILL.pick(["bd*4", "bd bd bd [bd bd]"])

$: s(kpat).bank("RolandTR909")                                  // kick body
  .distort(slider(2.5, 0, 6))                                   // kick drive
  .lpf(slider(7000, 500, 16000))                                // kick tone
  .gain(KICK.mul(kickOn).mul(slider(1, 0, 1.4)))                // kick level
  .duckorbit("2:3:4:5").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.12)
  .orbit(1)

$: s("sine").struct(kpat).freq(LIFT.fmap(l => hz(31 + l)))      // sub punch on G1 (49 Hz), Ab1 in drop 2
  .penv(36).pdecay(0.035).decay(slider(0.2, 0.08, 0.5)).sustain(0).distort(1.5)
  .gain(KICK.mul(kickOn).mul(slider(0.5, 0, 1.2)))              // sub punch level
  .orbit(1)

//  the hard-trance "doof": the kick again, through a short room, band-limited
const tailOn = when(x => (x.name === 'intro' && x.b >= 24) || ['grind', 'riff', ...DROPS, 'overload'].includes(x.name) || x.name === 'outro')
$: s(kpat).bank("RolandTR909")
  .hpf(70).lpf(slider(1400, 300, 5000))                         // tail tone
  .distort(1.5)
  .room(0.8).roomsize(slider(2.5, 0.5, 6))                       // tail length
  .gain(KICK.mul(tailOn).mul(slider(0.35, 0, 1)))                // tail level
  .orbit(8)

$: s("~ [cp,sd] ~ [cp,sd]").bank("RolandTR909")                 // clap + snare, a little dirty
  .distort(1.2).hpf(350).room(0.35).roomsize(4)
  .gain(CLAP.mul(when(x => (x.name === 'riff' && x.b >= 8) || DROPS.includes(x.name) || (x.name === 'outro' && x.b < 8)))
    .mul(slider(0.55, 0, 1.2)))                                 // clap level
  .orbit(6)

const hatOn = when(x => (x.name === 'intro' && x.b >= 8) || ['riff', ...DROPS].includes(x.name) || (x.name === 'outro' && x.b < 16))
$: s(when(x => x.name === 'intro').pick(["hh*16", "hh*8"])).bank("RolandTR909")   // 8ths in the intro, 16ths after
  .velocity("[.5 .9 .65 1]*4").hpf(8000).decay(0.04)
  .gain(HATS.mul(hatOn).mul(slider(0.32, 0, 1)))                 // closed hats level
$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.18).hpf(5500)
  .gain(HATS.mul(when(x => (x.name === 'riff' && x.b >= 8) || DROPS.includes(x.name))).mul(slider(0.4, 0, 1)))   // open hat level
$: s("rd*8").bank("RolandTR909")
  .velocity("[1 .55]*4").hpf(4500)
  .gain(HATS.mul(when(x => (x.name === 'drop' && x.b >= 16) || (x.name === 'drop2' && x.b >= 8))).mul(slider(0.24, 0, 1)))   // ride level

//  metal clangs: FM at an inharmonic ratio (2.76) — anvil, not bell
$: s("sine(3,8,1), sine(5,16,3)").freq(LIFT.fmap(l => hz(79 + l)))
  .fm(5).fmh(2.76).fmdecay(0.05).fmsustain(0)
  .decay(0.09).sustain(0).hpf(1200)
  .room(on('break').mul(0.5)).roomsize(6)
  .delay(0.2).delaytime(DT).delayfeedback(0.3)
  .gain(METAL.mul(when(x => (x.name === 'intro' && x.b >= 16) || x.name === 'grind' || (x.name === 'drop' && x.b >= 8) || (x.name === 'overload' && x.b >= 8) ||
    (x.name === 'break' && x.b >= 8) || (x.name === 'outro' && x.b < 24))).mul(slider(0.2, 0, 0.7)))   // metal level
  .orbit(6)

$: s("~ ~ ~ [sd sd [sd sd] sd], ~ ~ ~ [~ ~ lt mt]").bank("RolandTR909")   // fill on the last bar of each 8
  .hpf(400).gain(CLAP.mul(FILL).mul(0.45))
  .orbit(6)

$: s("cr").bank("RolandTR909")
  .gain(when(x => DROPS.includes(x.name) && x.b % 16 === 0).mul(0.45))

$: s("sd*<4!2 8!2 16!2 32!2>").bank("RolandTR909")              // build roll
  .velocity(rise.range(0.4, 1)).hpf(rise.range(300, 2500)).distort(1)
  .gain(on(...BUILDS).mul(gate).mul(slider(0.55, 0, 1.2)))       // build roll level
  .orbit(6)

$: s("white*16").decay(0.07).sustain(0).hpf(rise.rangex(600, 10000))   // riser
  .gain(rise.range(0.03, 0.4).mul(on(...BUILDS)).mul(gate))
  .orbit(7)

$: s("~ white").attack(BEAT * 1.9).decay(0.01).sustain(1).release(0.02).hpf(1500)  // the inhale before each drop
  .gain(GAP.mul(0.3))
  .orbit(7)

// ================= STROBES =================
//  32nd noise flashes, panned hard left/right, Euclidean density per section:
//  sparse ticks in grind, speeding up through the builds, bursts in the drops
const strobePat = T.fmap(x =>
  x.name === 'grind' ? (x.b >= 8 ? 1 : 0) :
  BUILDS.includes(x.name) ? 2 + Math.min(3, Math.floor(x.b / 2)) :
  x.name === 'drop' ? (x.b >= 16 && x.b % 8 === 7 ? 5 : 0) :
  x.name === 'drop2' ? (x.b >= 16 ? (x.b % 8 === 7 ? 5 : 3) : 0) :
  x.name === 'overload' ? 4 :
  x.name === 'break' ? (x.b >= 8 ? 1 : 0) : 0)
$: s(strobePat.pick(["~", "white(3,32,5)", "white(5,32)", "white(9,32)", "white(13,32)", "white*32"]))
  .decay(0.014).sustain(0).hpf(3500)
  .pan("[0 1]*16")
  .gain(STROBE.mul(gate).mul(slider(0.22, 0, 0.6)))              // strobe level
  .orbit(7)

// ================= LOW END: THE GALLOP =================
//  two 16ths after every offbeat 8th — the hard-trance gallop — on the chord roots
const bassOn = when(x => ['grind', 'riff', ...DROPS, 'overload'].includes(x.name) || (x.name === 'outro' && x.b < 16) ||
  (BUILDS.includes(x.name) && x.b < 4))
const BASS = note("[~ ~ 0 0]*4".add(SHIFT).add(31))           // G1, Ab1, F1 (49 / 52 / 44 Hz)

$: BASS.s("sine")
  .attack(0.003).decay(0.1).sustain(0.4).release(0.04)
  .gain(bassOn.mul(slider(0.8, 0, 1.3)))                         // sub level
  .orbit(2)

$: BASS.add(note(12)).s("sawtooth")                              // resonant top an octave up
  .ftype("ladder").lpf(slider(700, 150, 3000)).lpq(slider(12, 0, 28))   // bass cutoff · bass resonance
  .lpenv(2.5).lpdecay(0.06)
  .distort(slider(1.5, 0, 4))                                   // bass grit
  .decay(0.09).sustain(0.1).release(0.03)
  .hpf(90)
  .gain(bassOn.mul(slider(0.4, 0, 1)))                           // bass harmonics level
  .orbit(2)

// ================= THE HOOVER RIFF =================
//  G pedal riff (G G Ab G F · G G Bb Ab G): stays on G while the chords move
//  under it — over Ab it rubs as a major 7th, which is the tension
//  sound: detuned pulse stack with PWM, diving 4 semitones into each note
const hooverOn = when(x => ['riff', ...BUILDS, ...DROPS, 'overload'].includes(x.name) || (x.name === 'break' && x.b >= 8))
const hooverOpen = T.fmap(x =>
  x.name === 'riff' ? 0.15 + 0.85 * x.p :
  BUILDS.includes(x.name) ? 0.35 + 0.65 * x.p :
  x.name === 'break' ? 0.25 : 1)
let hoover = note("<[0 ~ ~ 0 ~ ~ 1 ~ 0 ~ ~ ~ -2 ~ ~ ~] [0 ~ ~ 0 ~ ~ 3 ~ 1 ~ 0 ~ ~ ~ ~ ~]>".add(55).add(LIFT))
  .add(note(on('drop2').pick(["[0,0.18,-0.18]", "[0,0.18,-0.18,12]"])))   // detuned stack; drop 2 adds the octave
  .s("pulse").pw(0.3).pwrate(3).pwsweep(0.25)
  .penv(slider(4, 0, 12)).pdecay(0.1)                            // hoover dive (semitones)
  .attack(0.004).decay(0.22).sustain(0.35).release(0.12)
  .lpf(hooverOpen.mul(slider(4500, 600, 12000)))                 // hoover brightness
  .hpf(180)
  .distort(slider(1, 0, 4))                                      // hoover grit
  .room(0.3).roomsize(5)
  .gain(hooverOn.mul(gate).mul(slider(0.36, 0, 1)).mul(SYNTHS))   // hoover level
  .orbit(3)
if (VISUALS) hoover = hoover._pianoroll()
$: hoover

// ================= POWER CHORDS =================
//  root + fifth + octave, no thirds: they stay clean under distortion
//  drops: syncopated stabs · overload: chopped by the strobe gate · break: held pad
const pcMode = T.fmap(x => x.name === 'overload' ? 1 : ['break', ...BUILDS].includes(x.name) ? 2 : 0)
$: note(SHIFT.add(55)).struct(pcMode.pick(["x ~ ~ x ~ ~ x ~ ~ ~ x ~ x ~ ~ ~", "x(11,16)", "x"]))
  .add(note("[0,7,12]")).add(note("[0,0.12]"))            // G3 + D4 + G4, each doubled 12 cents sharp
  .s("sawtooth")
  .attack(pcMode.pick([0.003, 0.002, 0.8])).decay(pcMode.pick([0.25, 0.045, 1.5])).sustain(pcMode.pick([0.2, 0, 0.8])).release(pcMode.pick([0.15, 0.03, 1.2]))
  .distort(slider(2, 0, 5))                                     // chord distortion
  .hpf(slider(220, 80, 800)).lpf(slider(5000, 800, 12000))       // chord low cut · chord brightness
  .room(pcMode.pick([0.3, 0.15, 0.6])).roomsize(6)
  .gain(when(x => DROPS.includes(x.name) || x.name === 'overload' || x.name === 'break' || BUILDS.includes(x.name))
    .mul(pcMode.pick([1, STROBE.mul(0.6).add(0.4), 0.8])).mul(gate).mul(slider(0.3, 0, 0.8)).mul(SYNTHS))   // chord level
  .orbit(4)

// ================= THE GATED SAW =================
//  Gm – A♭ – Gm – F triads above the power chords, two detuned saws chopped
//  by a 16th trance gate, a slow filter LFO, left/right per step, dotted-8th echo
const GATE_PAT = slider(0, 0, 3, 1)       // gate pattern: 0 classic · 1 straight 16ths · 2 galloping · 3 stutter
const GATE_LEN = slider(0.07, 0.03, 0.25) // gate length: how long each chop rings, in seconds
const SAW_ECHO = slider(0.45, 0, 0.85)    // echo feedback on the gated saw
const gsOn = when(x => DROPS.includes(x.name) || x.name === 'overload' || (BUILDS.includes(x.name) && x.b >= 4))
$: note(STEP.pick(["[62,67,70]", "[63,68,72]", "[62,67,70]", "[60,65,69]"])).add(note(LIFT))   // D G B♭ · E♭ A♭ C · D G B♭ · C F A
  .struct(GATE_PAT.pick([
    "x x ~ x x ~ x x x ~ x x ~ x x x",
    "x*16",
    "x ~ x x ~ x x ~ x ~ x x ~ x x ~",
    "x x x ~ x x ~ ~ x x x ~ x ~ x ~",
  ]))
  .s("sawtooth").add(note("[0,0.16]"))
  .attack(0.002).decay(GATE_LEN).sustain(0).release(0.03)
  .lpf(sine.slow(4).range(0.5, 1).mul(on(...BUILDS).pick([1, rise.range(0.3, 1)])).mul(slider(4500, 600, 12000)))   // gated saw brightness
  .lpq(slider(6, 0, 20))                                        // gated saw resonance
  .hpf(380).distort(0.6)
  .pan("[0.25 0.75]*8")
  .delay(0.35).delaytime(DT).delayfeedback(SAW_ECHO)
  .room(0.3).roomsize(5)
  .gain(gsOn.mul(gate).mul(slider(0.26, 0, 0.8)).mul(SYNTHS))   // gated saw level
  .orbit(3)

// ================= THE ANTHEM =================
//  eight bars of long notes over the chords: D–C–B♭ · B♭–C–D · E♭–D–C · B♭–A♭
//  · D–C–B♭ · B♭–C–D · C–B♭–G · F–G (home)
const ANTHEM = [
  "[7@3 5 3@4]", "[3@3 5 7@4]", "[8@3 7 5@4]", "[3@4 1@4]",
  "[7@3 5 3@4]", "[3@3 5 7@4]", "[5@3 3 0@4]", "[-2@4 0@4]",
]
const anthemOn = when(x => x.name === 'break' || (x.name === 'drop2' && x.b >= 16))
let anthem = note(T.fmap(x => x.b % 8).pick(ANTHEM).add(67).add(LIFT))
  .add(note("[0,12]"))                                          // octave doubled: bigger, not busier
  .s("sawtooth").add(note("[0,0.1]"))
  .attack(0.02).decay(0.5).sustain(0.6).release(0.4)
  .hpf(400).lpf(slider(6000, 1000, 12000))                       // anthem brightness
  .delay(0.3).delaytime(DT).delayfeedback(0.4)
  .room(on('break').mul(0.35).add(0.25)).roomsize(7)
  .gain(anthemOn.mul(slider(0.26, 0, 0.8)).mul(SYNTHS))     // anthem level
  .orbit(5)
if (VISUALS) anthem = anthem._scope()._spectrum()
$: anthem
