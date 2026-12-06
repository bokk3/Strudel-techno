// =====================================================
//  CHERRY MOON   ·  BOKK3 / BLOKPAARD   ·  130 BPM, A minor
//  "Een eerbetoon aan de verdwenen danscultuur" — track 2 of the set
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  Cherry Moon, Lokeren (1991–2013): the house of house that became a
//  trance temple. This track does the same journey in one night: it starts
//  as swung deep house in A Dorian (Am9 – D9, the F# is the warm note) and
//  turns into trance in A Aeolian (Am – G – F – G, the F# becomes F).
//  In the last drop the house e-piano comes back on top of the trance:
//  the club as a home you return to. The outro walks back to the house groove.
//
//  208 bars, about 6½ minutes. Every change lands on an 8-bar line.
//
//    intro    16  kick, shaker, Juno pad low-passed; + rim and congas
//    deep     32  + round house bass (no hats, no clap) · + swung hats
//                 · + clap and e-piano stabs · + open hat
//    turn     16  no kick: Am9 – D9 held, then the chords turn to
//                 Am – G – F – G and the melody appears as a bell
//    build     8  roll, riser, the arp climbs, half a bar of silence
//    TRANCE   32  rolling bass, straight hats, gated saw, arp; lead from bar 9,
//                 ride from bar 17
//    moon     16  kick, rolling bass, arp, gated saw — no hats, no clap
//    break    16  no kick: the lead alone in a big room, then the e-piano
//    build     8
//    TRANCE 2 32  the lead an octave wider; from bar 9 the house e-piano
//                 returns over the trance chords, ride from bar 17,
//                 the arp jumps an octave for the last 8
//    outro    32  back home: house bass and swung hats, then kick,
//                 shaker, rim and pad, closing down
//
//  MODE 0 plays the whole song. MODE 1–10 holds one section:
//  1 intro · 2 deep · 3 turn · 4 build · 5 trance · 6 moon · 7 break
//  8 build 2 · 9 trance 2 · 10 outro
//  Restart from bar 1: Ctrl+. then Ctrl+Enter.
// =====================================================

const VISUALS = true                   // pianoroll + scope + spectrum (false = lighter for phones)

const BPM = 130
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4                // dotted-8th echo (346 ms)

// ================= SONG =================
const SONG = [
  ['intro', 16], ['deep', 32], ['turn', 16], ['build', 8], ['trance', 32],
  ['moon', 16], ['break', 16], ['build2', 8], ['trance2', 32], ['outro', 32],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 10, 1)        // 0 = whole song, 1–10 = hold one section (list above)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const BUILDS = ['build', 'build2']
const DROPS  = ['trance', 'trance2']
const isHouse = x => ['intro', 'deep'].includes(x.name) || (x.name === 'turn' && x.b < 8) || x.name === 'outro'
const HOUSE  = when(isHouse)
const FILL = when(x => x.b % 8 === 7 && ((x.name === 'deep' && x.b >= 16) || DROPS.includes(x.name) || (x.name === 'outro' && x.b < 16)))
const GAP  = when(x => BUILDS.includes(x.name) && x.b === x.len - 1)
const gate = GAP.pick(["1", "1 0"])
const rise = saw.slow(8)

// ================= HARMONY =================
//  house:  Am9 – D9          (A Dorian, one chord per bar)
//  trance: Am – G – F – G    (A Aeolian, i – VII – VI – VII)
const CHORD = T.fmap(x => isHouse(x) ? x.b % 2 : [2, 3, 4, 3][x.b % 4])
//  voicings: nothing below A3, no thirds below C3; the bass plays the roots
const VOICE = [
  "[60,64,67,71]",          // Am9 rootless: C E G B
  "[60,64,66,69]",          // D9 rootless:  C E F# A  (G→F#, B→A: two voices move by step)
  "[57,60,64,71]",          // Am(add9): A C E B
  "[55,59,62,69]",          // G(add9):  G B D A
  "[57,60,65,67]",          // F(add9):  A C F G
]
const CH = CHORD.pick(VOICE)
const ROOT = CHORD.pick([33, 38, 33, 31, 29])     // A1 55 Hz · D2 73 · A1 · G1 49 · F1 44
const DEG  = CHORD.pick([0, 0, 0, -1, -2])         // arp root as a scale degree of A minor
const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// ================= MIX + LOW-PASS =================
const MASTER_LP = slider(20000, 100, 20000)    // whole-mix low-pass in Hz (20000 = open)
const AUTO_LP   = slider(1, 0, 1, 1)           // song sweeps: intro opens, breaks close, builds open, outro closes
const DUCK      = slider(0.5, 0, 1)            // kick pumps bass, pads and chords
const SWING     = slider(0.16, 0, 0.4)         // house swing on the off-16ths (0 = straight, 0.16 ≈ 58 %)
const SYNTHS    = slider(1, 0, 2)              // master level for all synths (1 = as mixed, 2 = +6 dB)

const sweep = (from, to, p) => from * (to / from) ** p
const autoHz = T.fmap(x =>
  x.name === 'intro' ? sweep(400, 20000, x.p) :
  x.name === 'turn' ? sweep(20000, 3000, Math.min(1, x.b / 4)) :
  x.name === 'break' ? (x.b < 8 ? 3500 : sweep(3500, 9000, (x.b - 8) / 7)) :
  BUILDS.includes(x.name) ? sweep(3000, 20000, x.p) :
  x.name === 'outro' && x.b >= 16 ? sweep(20000, 350, (x.b - 16) / 15) : 20000)
const lpHz = autoHz.fmap(a => mx => auto => Math.min(mx, auto ? a : 20000)).appLeft(MASTER_LP).appLeft(AUTO_LP)
all(x => x.djf(lpHz.fmap(f => Math.min(0.5, f ** 0.25 / 22))))

//  house parts swing, trance parts are straight: each groove part plays
//  a swung copy in house bars and a straight copy in trance bars
const groove = p => stack(p.swingBy(SWING, 8).mask(HOUSE), p.mask(HOUSE.fmap(h => 1 - h)))

// ================= DRUMS (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const PERC = slider(1, 0, 1, 1)

const kickOn = on('intro', 'deep', ...DROPS, 'moon', 'outro')
const kpat   = FILL.pick(["bd*4", "bd bd bd [~ bd]"])
const KDRIVE = HOUSE.pick([1.4, 0.5])          // trance kick hits harder, the house kick stays round

$: s(kpat).bank("RolandTR909")                                  // kick body
  .lpf(HOUSE.pick([1, 0.55]).mul(slider(9000, 500, 16000)))     // kick tone (darker in house bars)
  .distort(KDRIVE.mul(slider(1, 0, 3)))                         // kick drive
  .gain(KICK.mul(kickOn).mul(slider(1, 0, 1.4)))                 // kick level
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.18)
  .orbit(1)

$: s("sine").struct(kpat).freq(hz(33))                          // sub punch on A1 (55 Hz): the root of the key
  .penv(36).pdecay(0.04).decay(slider(0.18, 0.08, 0.6)).sustain(0)
  .gain(KICK.mul(kickOn).mul(slider(0.5, 0, 1.2)))
  .orbit(1)

//  clap: the second half of deep, the drops, outro start — never in moon
$: s("~ cp ~ cp").bank("RolandTR909")
  .hpf(400).room(0.3).roomsize(4)
  .gain(CLAP.mul(when(x => (x.name === 'deep' && x.b >= 16) || DROPS.includes(x.name) || (x.name === 'outro' && x.b < 8)))
    .mul(slider(0.55, 0, 1.2)))                                 // clap level
  .orbit(6)

//  closed 16ths: swung in house, straight in trance; velocity makes the groove
$: groove(s("hh*16").bank("RolandTR909").velocity("[.45 .8 .55 1]*4"))
  .hpf(8000).decay(0.05)
  .gain(HATS.mul(when(x => (x.name === 'deep' && x.b >= 8) || DROPS.includes(x.name) || (x.name === 'outro' && x.b < 16)))
    .mul(slider(0.3, 0, 1)))                                    // closed hats level

$: groove(s("[~ oh]*4").bank("RolandTR909"))                    // offbeat open hat
  .decay(0.2).hpf(5500)
  .gain(HATS.mul(when(x => (x.name === 'deep' && x.b >= 24) || DROPS.includes(x.name))).mul(slider(0.38, 0, 1)))   // open hat level

$: s("rd*4").bank("RolandTR909")                                // ride: second half of both drops
  .hpf(4000)
  .gain(HATS.mul(when(x => DROPS.includes(x.name) && x.b >= 16)).mul(slider(0.22, 0, 1)))   // ride level

//  shaker made from noise: the house heartbeat, swung
$: groove(s("white*16").velocity("[.5 .75 .6 1]*4"))
  .decay(0.035).sustain(0).hpf(7000).lpf(12000)
  .pan(0.6)
  .gain(PERC.mul(when(x => ['intro', 'deep', 'turn'].includes(x.name) || (x.name === 'outro' && x.b >= 16)))
    .mul(slider(0.16, 0, 0.5)))                                 // shaker level

//  congas from the 909 toms, Euclidean and swung: E(3,8) low, E(5,16) mid
$: groove(s("lt(3,8,2), mt(5,16,3)").bank("RolandTR909"))
  .speed(1.4).decay(0.25).hpf(180)
  .pan("0.35 0.65")
  .gain(PERC.mul(when(x => (x.name === 'intro' && x.b >= 8) || (x.name === 'deep' && x.b >= 16) || (x.name === 'outro' && x.b >= 16)))
    .mul(slider(0.3, 0, 1)))                                    // conga level
  .orbit(6)

$: s("rim(3,8,2)").bank("RolandTR909")                          // sparse rim: intro and outro
  .delay(0.3).delaytime(DT).delayfeedback(0.35)
  .gain(PERC.mul(when(x => (x.name === 'intro' && x.b >= 8) || (x.name === 'outro' && x.b >= 16))).mul(slider(0.3, 0, 1)))   // rim level
  .orbit(6)

//  fills on the last bar of each 8: toms in house bars, snare in trance bars
$: s("~ ~ [~ lt] [mt ht]").bank("RolandTR909")
  .speed(1.3).hpf(150)
  .gain(PERC.mul(FILL).mul(HOUSE).mul(0.4))
  .orbit(6)

$: s("~ ~ ~ [sd sd sd sd]").bank("RolandTR909")
  .velocity("[.5 .65 .8 1]").hpf(400)
  .gain(CLAP.mul(FILL).mul(HOUSE.fmap(h => 1 - h)).mul(0.45))
  .orbit(6)

$: s("cr").bank("RolandTR909")
  .gain(when(x => DROPS.includes(x.name) && x.b % 16 === 0).mul(0.45))

$: s("sd*<4!2 8!2 16!2 32!2>").bank("RolandTR909")              // build roll
  .velocity(rise.range(0.4, 1)).hpf(rise.range(300, 2500))
  .gain(on(...BUILDS).mul(gate).mul(slider(0.5, 0, 1.2)))   // build roll level
  .orbit(6)

$: s("pink*16").decay(0.07).sustain(0).bpf(rise.rangex(800, 9000)).bpq(2)   // riser: a band of noise climbing
  .gain(rise.range(0.03, 0.4).mul(on(...BUILDS)).mul(gate))
  .orbit(7)

$: s("~ white").attack(BEAT * 1.9).decay(0.01).sustain(1).release(0.02).hpf(1500)  // the inhale before each drop
  .gain(GAP.mul(0.28))
  .orbit(7)

// ================= LOW END =================
//  house: a round, swung deep-house line — root, root, root, octave, b7, 5
//  trance: rolling 16ths that leave the kick's 16th empty
const houseBass = when(x => (x.name === 'deep') || (x.name === 'outro' && x.b < 16))
const tranceBass = on(...DROPS, 'moon')
const HB = groove(note("0 ~ ~ 0 ~ ~ 0 ~ ~ ~ 12 ~ 10 ~ 7 ~".add(ROOT)))
const TB = note("[~ 0 0 0]*4".add(ROOT))

$: stack(HB.mask(houseBass), TB.mask(tranceBass)).s("sine")    // sub
  .attack(0.004).decay(houseBass.pick([0.09, 0.22])).sustain(houseBass.pick([0.3, 0.45])).release(0.05)
  .gain(slider(0.75, 0, 1.3))                                   // sub level
  .orbit(2)

$: stack(HB.mask(houseBass), TB.mask(tranceBass)).s(houseBass.pick(["sawtooth", "square"]))   // harmonics: square = round house, saw = trance
  .decay(houseBass.pick([0.08, 0.18])).sustain(0.15).release(0.04)
  .lpf(houseBass.pick([1, 0.7]).mul(slider(560, 120, 1600))).lpenv(2).lpdecay(0.07)   // bass brightness
  .hpf(60)
  .gain(slider(0.28, 0, 0.8))                                   // bass harmonics level
  .orbit(2)

// ================= JUNO PAD =================
//  pulse-width-modulated pad: the warm Juno sound of early-90s house
const padOn = when(x => ['intro', 'turn', 'break'].includes(x.name) || (x.name === 'outro' && x.b >= 16))
$: note(CH).s("pulse").pw(0.45).pwrate(0.12).pwsweep(0.25)
  .attack(1.2).decay(1).sustain(0.8).release(1.5)
  .lpf(sine.slow(16).range(0.6, 1).mul(slider(2200, 400, 8000)))   // pad brightness, slowly breathing
  .hpf(180)
  .room(0.55).roomsize(7)
  .pan(sine.slow(6).range(0.4, 0.6))
  .gain(padOn.mul(slider(0.24, 0, 0.7)).mul(SYNTHS))            // pad level
  .orbit(4)

// ================= E-PIANO STABS =================
//  FM e-piano (ratio 1, decaying index): syncopated 16th stabs in house,
//  held in the turn, back over the trance chords in trance 2
const epOn = when(x => (x.name === 'deep' && x.b >= 16) || (x.name === 'turn' && x.b < 8) ||
  (x.name === 'break' && x.b >= 8) || (x.name === 'trance2' && x.b >= 8) || (x.name === 'outro' && x.b < 8))
const HELD = when(x => x.name === 'turn' || x.name === 'break')
$: groove(note(CH.add(HOUSE.pick([12, 0]))).struct(HELD.pick(["~ ~ ~ x ~ ~ x ~ ~ ~ x ~ ~ ~ ~ ~", "x"])))
  .s("triangle").fm(slider(1.6, 0, 4)).fmh(1).fmdecay(0.25).fmsustain(0.1)   // e-piano bark
  .attack(0.004).decay(HELD.pick([0.35, 2])).sustain(HELD.pick([0.15, 0.5])).release(0.3)
  .hpf(220).lpf(slider(4500, 800, 12000))                       // e-piano brightness
  .delay(0.25).delaytime(DT).delayfeedback(0.35)
  .room(0.3).roomsize(5)
  .gain(epOn.mul(gate).mul(slider(0.38, 0, 1)).mul(SYNTHS))     // e-piano level
  .orbit(4)

// ================= TRANCE: GATED SAW + ARP =================
//  the chords on two detuned saws, chopped by a 16th trance gate, with a
//  slow filter LFO, panned left/right per step, into a dotted-8th echo
const GATE_PAT = slider(0, 0, 3, 1)       // gate pattern: 0 classic · 1 straight 16ths · 2 galloping · 3 stutter
const GATE_LEN = slider(0.09, 0.03, 0.25) // gate length: how long each chop rings, in seconds
const SAW_ECHO = slider(0.5, 0, 0.85)     // echo feedback on the gated saw
const gpOn = when(x => DROPS.includes(x.name) || BUILDS.includes(x.name) || (x.name === 'moon' && x.b >= 8))
let gsaw = note(CH).struct(GATE_PAT.pick([
    "x x ~ x x ~ x x x ~ x x ~ x x x",
    "x*16",
    "x ~ x x ~ x x ~ x ~ x x ~ x x ~",
    "x x x ~ x x ~ ~ x x x ~ x ~ x ~",
  ]))
  .s("sawtooth").add(note("[0,0.16]"))                          // two saws, 16 cents apart
  .attack(0.002).decay(GATE_LEN).sustain(0).release(0.04)
  .lpf(sine.slow(4).range(0.55, 1).mul(slider(3600, 500, 9000)))   // gated saw brightness (× slow filter LFO)
  .lpq(slider(5, 0, 20))                                        // gated saw resonance
  .hpf(250)
  .pan("[0.25 0.75]*8")
  .delay(0.35).delaytime(DT).delayfeedback(SAW_ECHO)
  .room(0.4).roomsize(6)
  .gain(gpOn.mul(gate).mul(slider(0.3, 0, 0.9)).mul(SYNTHS))     // gated saw level
  .orbit(3)
$: gsaw

//  16th arp up the chord and back: A C E A / G B D G / F A C F
const arpOn = when(x => (x.name === 'turn' && x.b >= 8) || BUILDS.includes(x.name) || DROPS.includes(x.name) ||
  x.name === 'moon' || (x.name === 'break' && x.b >= 8))
const arpOpen = T.fmap(x =>
  x.name === 'turn' ? 0.15 :
  BUILDS.includes(x.name) ? 0.2 + 0.8 * x.p :
  x.name === 'moon' ? 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * x.p)) :    // closes, then opens again
  x.name === 'break' ? 0.3 : 1)
let arp = n("[0 2 4 7 4 2 4 7]*2".add(DEG).add(when(x => x.name === 'trance2' && x.b >= 24).mul(7))).scale("A4:minor")   // last 8 bars: an octave up
  .s("sawtooth")
  .attack(0.001).decay(0.11).sustain(0).release(0.06)
  .lpf(arpOpen.mul(slider(4200, 600, 10000))).lpenv(2).lpdecay(0.06)   // arp brightness
  .hpf(350)
  .delay(0.3).delaytime(DT).delayfeedback(0.45)
  .pan(sine.range(0.3, 0.7).slow(4))
  .gain(arpOn.mul(gate).mul(slider(0.24, 0, 0.7)).mul(SYNTHS))   // arp level
  .orbit(5)
if (VISUALS) arp = arp._pianoroll()
$: arp

// ================= THE LEAD =================
//  four bars of long notes, mostly steps, ending on a chord tone each bar:
//  E–D–C over Am · B–C–D over G · A–C–E over F · E–D–B over G
const LEAD = [
  "[7@3 5 3@4]",
  "[2@3 3 5@4]",
  "[0@3 3 7@4]",
  "[7@3 5 2@4]",
]
const MEL = T.fmap(x => x.b % 4).pick(LEAD)

//  the turn: the melody first appears as a soft FM bell
$: note(MEL.add(81))
  .s("sine").fm(2).fmh(3.5).fmdecay(0.4).fmsustain(0)
  .decay(0.8).sustain(0).hpf(800)
  .delay(0.45).delaytime(DT).delayfeedback(0.5)
  .room(0.5).roomsize(7)
  .gain(when(x => x.name === 'turn' && x.b >= 8).mul(slider(0.18, 0, 0.5)).mul(SYNTHS))   // bell level
  .orbit(5)

//  the lead: pulse with slow PWM and a little vibrato
const leadOn = when(x => (x.name === 'trance' && x.b >= 8) || x.name === 'break' || x.name === 'trance2')
let lead = note(MEL.add(69))
  .add(note(on('trance2').pick(["0", "[0,12]"])))                 // trance 2: octave doubled
  .s("pulse").pw(0.38).pwrate(0.4).pwsweep(0.15)
  .vib(5).vibmod(0.12)
  .attack(0.01).decay(0.4).sustain(0.6).release(0.3)
  .hpf(450).lpf(slider(5200, 1000, 12000))                       // lead brightness
  .delay(0.3).delaytime(DT).delayfeedback(0.42)
  .room(on('break').mul(0.4).add(0.25)).roomsize(7)
  .gain(leadOn.mul(gate).mul(slider(0.27, 0, 0.8)).mul(SYNTHS))   // lead level
  .orbit(5)
if (VISUALS) lead = lead._scope()._spectrum()
$: lead
