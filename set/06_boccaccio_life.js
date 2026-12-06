// =====================================================
//  BOCCACCIO LIFE   ·  BOKK3 / BLOKPAARD   ·  112 BPM, "E minor at 33 +8"
//  "Een eerbetoon aan de verdwenen danscultuur" — track 6 of the set
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  Boccaccio, Destelbergen: the temple of new beat. The legend: a 45 rpm
//  EBM record played at 33 rpm with the pitch on +8. That is 33⅓ × 1.08 / 45
//  = 0.8 of the speed, so a 140 BPM record becomes 112 BPM and everything
//  drops 12·log2(0.8) = 3.86 semitones. This track is written in E minor and
//  played back exactly that way: notes are shifted −3.86 semitones (it sounds
//  in C minor, 14 cents sharp) and every drum sample plays at 0.8 speed —
//  heavier, darker, slower. The RPM slider is the turntable's pitch fader.
//
//  The club remembers its own beginning: the needle drops, the record spins
//  up, cold EBM turns into the first house pianos and proto-rave, and at the
//  end the record slows down and stops.
//
//  160 bars, about 5¾ minutes. Every change lands on an 8-bar line.
//
//    needle   16  the record spins up: kick, hats, crackle · + the EBM bass
//    ebm      32  + the big snare · + the dark riff · + orchestra hits
//                 · + open hat
//    voice    16  no kick: a vowel choir, the riff in the echo, orchestra hits
//                 · + the sequence returns, filtered
//    house    32  the first house: piano stabs, clap, swung 16ths
//                 · + a trance-gated saw · + rave stab · no hats
//    rave     32  proto-rave: everything together · + ride and orchestra hits
//    outro    32  back to new beat: kick, snare, bass · kick and crackle
//                 · the record slows down and stops
//
//  MODE 0 plays the whole song. MODE 1–6 holds one section:
//  1 needle · 2 ebm · 3 voice · 4 house · 5 rave · 6 outro
//  Restart from bar 1: Ctrl+. then Ctrl+Enter.
// =====================================================

const VISUALS = true                   // pianoroll + scope + spectrum (false = lighter for phones)

const BPM = 112                        // 140 × 0.8
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4                // dotted-8th echo (402 ms)

// ================= SONG =================
const SONG = [
  ['needle', 16], ['ebm', 32], ['voice', 16], ['house', 32], ['rave', 32], ['outro', 32],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 6, 1)         // 0 = whole song, 1–6 = hold one section (list above)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const FILL = when(x => x.b % 8 === 7 && ['ebm', 'house', 'rave'].includes(x.name) && x.b >= 8)
const HOUSE = on('house', 'rave')

// ================= THE TURNTABLE =================
const RPM = slider(0.8, 0.6, 1.08)      // playback speed: 0.8 = 45 rpm on 33 +8 (new beat) · 1 = the record as pressed
//  the needle drop spins the record up over two bars; the last two bars spin it down to a stop
const SPIN = T.fmap(x => x.name === 'needle' && x.b < 2 ? 1 : x.name === 'outro' && x.b >= 30 ? 2 : 0)
  .pick([pure(1), saw.slow(2).range(0.45, 1), saw.slow(2).range(1, 0.25)])
const SPEED = SPIN.mul(RPM)                                   // sample speed
const PITCH = SPEED.fmap(r => 12 * Math.log2(r))              // the same, in semitones (−3.86 at 0.8)

// ================= HARMONY (written at 45 rpm) =================
//  E minor, eight bars: Em ×4 · C ×2 · D ×2 (i – VI – VII)
const STEP  = T.fmap(x => x.b % 8 < 4 ? 0 : x.b % 8 < 6 ? 1 : 2)
const SHIFT = STEP.pick([0, -4, -2])
const CH    = STEP.pick(["[55,59,64]", "[55,60,64]", "[57,62,66]"])    // G B E · G C E · A D F#
const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// ================= MIX + LOW-PASS =================
const MASTER_LP = slider(20000, 100, 20000)    // whole-mix low-pass in Hz (20000 = open)
const AUTO_LP   = slider(1, 0, 1, 1)           // song sweeps: needle opens, voice softens, outro closes
const DUCK      = slider(0.4, 0, 1)            // kick pumps bass and synths
const SYNTHS    = slider(1, 0, 2)              // master level for all synths (1 = as mixed, 2 = +6 dB)

const sweep = (from, to, p) => from * (to / from) ** p
const autoHz = T.fmap(x =>
  x.name === 'needle' ? sweep(900, 20000, Math.min(1, x.b / 7)) :
  x.name === 'voice' ? sweep(20000, 4000, Math.min(1, x.b / 4)) :
  x.name === 'outro' && x.b >= 16 ? sweep(20000, 1200, (x.b - 16) / 15) : 20000)
const lpHz = autoHz.fmap(a => mx => auto => Math.min(mx, auto ? a : 20000)).appLeft(MASTER_LP).appLeft(AUTO_LP)
all(x => x.djf(lpHz.fmap(f => Math.min(0.5, f ** 0.25 / 22))))

// ================= DRUMS (0 off · 1 on) — every sample at the turntable's speed =================
const KICK  = slider(1, 0, 1, 1)
const SNARE = slider(1, 0, 1, 1)
const HATS  = slider(1, 0, 1, 1)
const PERC  = slider(1, 0, 1, 1)

const kickOn = on('needle', 'ebm', 'house', 'rave', 'outro')
const kpat   = FILL.pick(["bd*4", "bd bd bd [bd bd]"])

$: s(kpat).bank("RolandTR909").speed(SPEED)                     // kick: at 0.8 speed it turns long and heavy
  .lpf(slider(5000, 500, 16000))                                // kick tone
  .distort(slider(1, 0, 4))                                     // kick drive
  .gain(KICK.mul(kickOn).mul(slider(1, 0, 1.4)))                // kick level
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.2)
  .orbit(1)

$: s("sine").struct(kpat).freq(SPEED.fmap(r => hz(35) * r))     // sub punch on B1 at 45 rpm = 49 Hz at 0.8: the fifth
  .penv(30).pdecay(0.05).decay(slider(0.25, 0.08, 0.6)).sustain(0)
  .gain(KICK.mul(kickOn).mul(slider(0.45, 0, 1.2)))             // sub punch level
  .orbit(1)

//  the new beat snare: 909 snare + clap, slowed, in a big room on 2 and 4
$: s("~ [sd,cp] ~ [sd,cp]").bank("RolandTR909").speed(SPEED)
  .hpf(180).room(0.5).roomsize(5).distort(0.8)
  .gain(SNARE.mul(when(x => (x.name === 'ebm') || (x.name === 'rave') || (x.name === 'outro' && x.b < 16)))
    .mul(slider(0.6, 0, 1.2)))                                  // snare level
  .orbit(6)

//  the house clap: lighter, drier, swung with the hats
$: s("~ cp ~ cp").bank("RolandTR909").speed(SPEED.mul(1.12))
  .hpf(400).room(0.2).roomsize(3)
  .gain(SNARE.mul(on('house')).mul(slider(0.5, 0, 1.2)))         // clap level
  .orbit(6)

$: s(HOUSE.pick(["hh*8", "hh*16"])).bank("RolandTR909").speed(SPEED)   // 8ths in new beat, swung 16ths in house
  .swingBy(HOUSE.pick([0, 0.14]), 8)
  .velocity("[.6 1 .7 1]*2").hpf(6500).decay(0.06)
  .gain(HATS.mul(when(x => x.name === 'needle' || x.name === 'ebm' || (x.name === 'house' && x.b < 24) || x.name === 'rave' || (x.name === 'outro' && x.b < 16)))
    .mul(slider(0.3, 0, 1)))                                    // hats level

$: s("[~ oh]*4").bank("RolandTR909").speed(SPEED)               // open hat
  .decay(0.25).hpf(5000)
  .gain(HATS.mul(when(x => (x.name === 'ebm' && x.b >= 24) || (x.name === 'house' && x.b < 24) || x.name === 'rave'))
    .mul(slider(0.35, 0, 1)))                                   // open hat level

$: s("rd*4").bank("RolandTR909").speed(SPEED)
  .hpf(4000)
  .gain(HATS.mul(when(x => x.name === 'rave' && x.b >= 16)).mul(slider(0.22, 0, 1)))   // ride level

$: s("rim(3,8,2)").bank("RolandTR909").speed(SPEED)             // rim echoes
  .delay(0.3).delaytime(DT).delayfeedback(0.35)
  .gain(PERC.mul(on('house', 'rave')).mul(slider(0.28, 0, 1)))   // rim level
  .orbit(6)

$: s("~ ~ ~ [sd sd [sd sd] sd]").bank("RolandTR909").speed(SPEED)   // fill on the last bar of each 8
  .velocity("[.5 .65 .8 1]").hpf(300)
  .gain(SNARE.mul(FILL).mul(0.45))
  .orbit(6)

//  the record itself: crackle all the way through
$: s("crackle").struct("x").density(0.06)
  .hpf(1500).lpf(9000)
  .gain(T.fmap(x => x.name === 'needle' ? 0.22 : x.name === 'outro' ? 0.12 + 0.15 * x.p : 0.08).mul(slider(1, 0, 2)))   // crackle amount
  .orbit(7)

// ================= LOW END: THE EBM SEQUENCE =================
//  16th saw sequence with octave jumps, the cold heart of new beat
//  (E2 at 45 rpm ≈ 66 Hz when slowed); house bars play a looser line
const bassOn = when(x => (x.name === 'needle' && x.b >= 8) || ['ebm', 'house', 'rave'].includes(x.name) ||
  (x.name === 'voice' && x.b >= 8) || (x.name === 'outro' && x.b < 24))
const BASS = note(HOUSE.pick([
    "0 0 12 0 0 12 0 0 0 0 12 0 0 12 0 0",
    "0 ~ ~ 0 ~ ~ 12 ~ 0 ~ ~ 0 ~ ~ 10 ~",
  ]).add(SHIFT).add(40)).add(note(PITCH))

$: BASS.s("sine")
  .decay(0.12).sustain(0.4).release(0.04)
  .gain(bassOn.mul(slider(0.7, 0, 1.3)))                         // sub level
  .orbit(2)

$: BASS.s("sawtooth")
  .decay(0.1).sustain(0.15).release(0.03)
  .lpf(on('voice').pick([1, 0.4]).mul(slider(900, 150, 3000))).lpq(6).lpenv(2.5).lpdecay(0.07)   // sequence brightness
  .hpf(70).distort(0.8)
  .gain(bassOn.mul(slider(0.32, 0, 0.9)))                        // sequence level
  .orbit(2)

// ================= THE RIFF =================
//  two bars of dark square: B B D B A G F# · G G A G F# E
const riffOn = when(x => (x.name === 'ebm' && x.b >= 8) || x.name === 'voice' || x.name === 'rave')
let riff = note("<[7 ~ 7 ~ 10 ~ 7 ~ 5 ~ 3 ~ 2 ~ ~ ~] [3 ~ 3 ~ 5 ~ 3 ~ 2 ~ 0 ~ ~ ~ ~ ~]>".add(64)).add(note(PITCH))
  .s("square").add(note("[0,0.1]"))
  .attack(0.005).decay(0.25).sustain(0.3).release(0.15)
  .lpf(slider(2600, 500, 8000)).hpf(250)                         // riff brightness
  .delay(on('voice').mul(0.25).add(0.3)).delaytime(DT).delayfeedback(0.5)
  .room(0.35).roomsize(6)
  .gain(riffOn.mul(slider(0.3, 0, 0.8)).mul(SYNTHS))             // riff level
  .orbit(3)
if (VISUALS) riff = riff._pianoroll()
$: riff

// ================= ORCHESTRA HIT =================
//  the sampler-era stab: a saw chord doubled an octave up, a noise burst, huge room
const hitOn = when(x => (x.name === 'ebm' && x.b >= 16) || x.name === 'voice' || x.name === 'rave')
const hitPat = T.fmap(x => x.name === 'rave' && x.b >= 16 ? 1 : 0).pick(["<x ~>", "<x [x ~ ~ x ~ ~ x ~]>"])
$: note(CH).add(note("[0,12]")).add(note(PITCH)).struct(hitPat)
  .s("sawtooth").add(note("[0,0.12]"))
  .attack(0.002).decay(0.45).sustain(0).release(0.3)
  .hpf(150).lpf(6000).distort(1)
  .room(0.6).roomsize(8)
  .gain(hitOn.mul(slider(0.2, 0, 0.6)).mul(SYNTHS))              // orchestra hit level
  .orbit(4)
$: s("white").struct(hitPat).decay(0.08).sustain(0).bpf(2500).bpq(1)
  .room(0.6).roomsize(8)
  .gain(hitOn.mul(0.25))
  .orbit(4)

// ================= THE VOICE CHOIR =================
//  saw chords through a vowel filter: "aah" and "ooh", slow, in the room
const choirOn = when(x => x.name === 'voice' || (x.name === 'rave' && x.b < 16))
$: note(CH.add(12)).add(note(PITCH)).struct("x")
  .s("sawtooth").add(note("[0,0.15,-0.15]"))
  .vowel("<a a o a>")
  .attack(0.8).decay(1).sustain(0.8).release(1.2)
  .hpf(250).lpf(5000)
  .room(0.7).roomsize(8)
  .gain(choirOn.mul(slider(0.2, 0, 0.6)).mul(SYNTHS))            // choir level
  .orbit(4)

// ================= HOUSE PIANO =================
//  the Temple of House: piano stabs in a dotted cross-rhythm, swung
const pianoOn = on('house', 'rave')
let piano = note(CH.add(12)).add(note(PITCH))
  .struct("~ ~ x ~ ~ x ~ ~ x ~ ~ x ~ ~ x ~")
  .swingBy(0.14, 8)
  .s("piano")
  .velocity("[.8 1 .7 .9 1]")
  .hpf(200).room(0.3).roomsize(4)
  .gain(pianoOn.mul(slider(0.6, 0, 1.5)).mul(SYNTHS))            // piano level
  .orbit(4)
if (VISUALS) piano = piano._scope()._spectrum()
$: piano

// ================= THE GATED SAW =================
//  the rave arrives: chords an octave up, two detuned saws chopped by a 16th
//  trance gate, slow filter LFO, left/right per step, dotted-8th echo
const GATE_PAT = slider(0, 0, 3, 1)       // gate pattern: 0 classic · 1 straight 16ths · 2 galloping · 3 stutter
const GATE_LEN = slider(0.09, 0.03, 0.25) // gate length: how long each chop rings, in seconds
const SAW_ECHO = slider(0.5, 0, 0.85)     // echo feedback on the gated saw
$: note(CH.add(12)).add(note(PITCH))
  .struct(GATE_PAT.pick([
    "x x ~ x x ~ x x x ~ x x ~ x x x",
    "x*16",
    "x ~ x x ~ x x ~ x ~ x x ~ x x ~",
    "x x x ~ x x ~ ~ x x x ~ x ~ x ~",
  ]))
  .s("sawtooth").add(note("[0,0.16]"))
  .attack(0.002).decay(GATE_LEN).sustain(0).release(0.04)
  .lpf(sine.slow(4).range(0.55, 1).mul(slider(3800, 500, 9000)))   // gated saw brightness (× slow filter LFO)
  .lpq(slider(5, 0, 20))                                        // gated saw resonance
  .hpf(300)
  .pan("[0.25 0.75]*8")
  .delay(0.35).delaytime(DT).delayfeedback(SAW_ECHO)
  .room(0.35).roomsize(6)
  .gain(when(x => (x.name === 'house' && x.b >= 8) || x.name === 'rave').mul(slider(0.28, 0, 0.9)).mul(SYNTHS))   // gated saw level
  .orbit(3)

// ================= RAVE STAB =================
//  minor chord stab on the offbeats, house section second half and the rave
$: note(STEP.pick(["[64,67,71]", "[64,67,72]", "[66,69,74]"])).add(note(PITCH))   // E G B · E G C · F# A D
  .struct("[~ x]*4")
  .s("square").add(note("[0,12]"))
  .attack(0.002).decay(0.16).sustain(0).release(0.1)
  .hpf(350).lpf(slider(4200, 800, 10000))                        // stab brightness
  .room(0.3).roomsize(5)
  .gain(when(x => (x.name === 'house' && x.b >= 16) || (x.name === 'rave' && x.b >= 8)).mul(slider(0.2, 0, 0.6)).mul(SYNTHS))   // stab level
  .orbit(4)
