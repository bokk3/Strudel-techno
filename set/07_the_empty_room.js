// =====================================================
//  THE EMPTY ROOM   ·  BOKK3 / BLOKPAARD   ·  120 BPM, C minor
//  "Een eerbetoon aan de verdwenen danscultuur" — finale of the set
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  The club no longer exists, only signal remains. The lights are on, the
//  PA still hums at 50 Hz, and through the walls you hear what the night
//  was: one ghost of every track in the set, in the order they played,
//  each one darker and further away than the last. Then a C minor drone,
//  the sub pulse slowing like a heartbeat, the noise floor, and the ringing
//  in your ears.
//
//  The ghosts, all moved into C minor:
//    Zillion       the c-c-e♭ acid riff
//    Cherry Moon   the long-note lead (E♭ – D – C · B♭ – C – D)
//    Extreme       the hoover riff (G G A♭ G F · G G B♭ A♭ G)
//    Café d'Anvers the three notes that never finish (A♭ – G – F)
//    Fuse          the trance-gated saw chord
//    Boccaccio     the new beat riff (G G B♭ G F E♭ D · E♭ E♭ F E♭ D C)
//
//  128 bars, about 4¼ minutes. Every change lands on an 8-bar line.
//
//    room     16  noise floor, hum, crackle, a sub pulse on 1 and 3
//                 · + a kick through the wall
//    memory   48  six ghosts, eight bars each, fading and darkening
//    drone    32  a C minor drone in pure intervals, the pulse slowing
//                 · + the acid riff once more, as the circle closes
//                 · drone alone · drone fading
//    silence  32  hum and noise · the last pulses · only the ringing ·
//                 nothing
//
//  MODE 0 plays the whole song. MODE 1–4 holds one section:
//  1 room · 2 memory · 3 drone · 4 silence
//  Restart from bar 1: Ctrl+. then Ctrl+Enter.
// =====================================================

const VISUALS = true                   // pianoroll + scope + spectrum (false = lighter for phones)

const BPM = 120
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4                // dotted-8th echo (375 ms)

// ================= SONG =================
const SONG = [['room', 16], ['memory', 48], ['drone', 32], ['silence', 32]]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 4, 1)         // 0 = whole song, 1–4 = hold one section (list above)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// ================= MIX =================
const MASTER_LP = slider(20000, 100, 20000)    // whole-mix low-pass in Hz (20000 = open)
const SYNTHS    = slider(1, 0, 2)              // master level for the ghosts and the drone (1 = as mixed, 2 = +6 dB)
const NOISE     = slider(1, 0, 2)              // noise floor: hiss, hum and crackle
const WALL      = slider(1100, 300, 6000)      // how thick the wall is: low-pass on the ghosts, in Hz
all(x => x.djf(MASTER_LP.fmap(f => Math.min(0.5, f ** 0.25 / 22))))

// ================= THE ROOM =================
//  the noise floor: pink hiss in four-bar breaths, fading to nothing at the very end
const floorLevel = T.fmap(x => x.name === 'silence' ? (x.b < 24 ? 1 : Math.max(0, 1 - (x.b - 23) / 6)) : 1)
$: s("pink").slow(4)
  .attack(1.5).decay(1).sustain(1).release(2.5)
  .lpf(sine.slow(16).range(2500, 6000)).hpf(300)
  .gain(floorLevel.mul(NOISE).mul(slider(0.05, 0, 0.2)))         // hiss level
  .orbit(7)

//  the PA left on: 50 Hz mains hum and its second harmonic
$: s("sine").slow(4).freq("[50,100]")
  .attack(1).sustain(1).release(2)
  .gain(when(x => x.name !== 'silence' || x.b < 24).mul(NOISE).mul(slider(0.03, 0, 0.15)))   // hum level
  .orbit(7)

$: s("crackle").struct("x").density(0.05)
  .hpf(1500).lpf(8000)
  .gain(floorLevel.mul(NOISE).mul(0.1))
  .orbit(7)

//  the sub pulse: a heartbeat on C2 (65 Hz), slowing down through the track
const pulsePat = T.fmap(x =>
  x.name === 'room' ? 0 :
  x.name === 'memory' ? 1 :
  x.name === 'drone' ? 2 :
  x.b < 16 ? 3 : 4).pick(["x ~ x ~", "x ~ ~ ~", "<x ~>", "<x ~ ~ ~>", "~"])
const pulseLevel = T.fmap(x =>
  x.name === 'room' ? 1 : x.name === 'memory' ? 1 - 0.3 * x.p : x.name === 'drone' ? 0.7 - 0.3 * x.p : 0.4 - 0.4 * x.b / 16)
$: s("sine").struct(pulsePat).freq(hz(36))
  .penv(12).pdecay(0.06).attack(0.005).decay(0.7).sustain(0).release(0.4)
  .gain(pulseLevel.mul(slider(0.6, 0, 1.2)))                      // sub pulse level
  .orbit(2)

//  the club next door, or the club in your head: a kick through the wall
const wallKick = T.fmap(x => x.name === 'room' && x.b >= 8 ? 1 : x.name === 'memory' ? Math.max(0, 0.8 - x.b / 40) : 0)
$: s("bd*4").bank("RolandTR909")
  .lpf(220).room(0.3).roomsize(4)
  .gain(wallKick.mul(slider(0.35, 0, 1)))                         // kick-through-the-wall level
  .orbit(1)

// ================= THE GHOSTS =================
//  one ghost every eight bars, through the wall (low-pass), into a long
//  echo and a big empty room; each one plays six bars and fades,
//  and each one is darker than the one before
const ghost = i => T.fmap(x => x.name === 'memory' && Math.floor(x.b / 8) === i ? Math.max(0, 1 - (x.b % 8) / 6) : 0)
const dark  = T.fmap(x => x.name === 'memory' ? 1 - 0.55 * x.p : 0.5)
const GH    = slider(0.3, 0, 0.8)       // ghost level
const ghostFx = p => p
  .lpf(dark.mul(WALL)).hpf(180)
  .delay(0.45).delaytime(DT).delayfeedback(0.6)
  .room(0.75).roomsize(9)
  .orbit(5)

//  1 · Zillion: the acid riff (returns once more in the drone section)
const acidOn = ghost(0).add(when(x => x.name === 'drone' && x.b >= 8 && x.b < 16).mul(0.6))
$: ghostFx(note("0 0 ~ 3 0 0 ~ 3 0 0 ~ 3 0 0 ~ 3".add(48))
  .s("sawtooth").ftype("ladder").lpq(16).lpenv(3).lpdecay(0.1)
  .decay(0.12).sustain(0.05)
  .gain(acidOn.mul(GH).mul(SYNTHS)))

//  2 · Cherry Moon: the lead
$: ghostFx(note("<[3@3 2 0@4] [-2@3 0 2@4]>".add(72))
  .s("pulse").pw(0.38).vib(5).vibmod(0.12)
  .attack(0.01).decay(0.4).sustain(0.5).release(0.3)
  .gain(ghost(1).mul(GH).mul(0.8).mul(SYNTHS)))

//  3 · Extreme: the hoover riff
$: ghostFx(note("<[7 ~ ~ 7 ~ ~ 8 ~ 7 ~ ~ ~ 5 ~ ~ ~] [7 ~ ~ 7 ~ ~ 10 ~ 8 ~ 7 ~ ~ ~ ~ ~]>".add(55)).add(note("[0,0.18,-0.18]"))
  .s("pulse").pw(0.3).penv(4).pdecay(0.1)
  .attack(0.004).decay(0.22).sustain(0.3).release(0.12)
  .gain(ghost(2).mul(GH).mul(0.7).mul(SYNTHS)))

//  4 · Café d'Anvers: three notes that never finish
$: ghostFx(note("<[8 ~ ~ 7 ~ ~ 5 ~ ~ ~ ~ ~ ~ ~ ~ ~] ~>".add(72))
  .s("triangle").fm(0.8).fmh(2).fmdecay(0.3).fmsustain(0)
  .decay(0.9).sustain(0).release(0.6)
  .gain(ghost(3).mul(GH).mul(1.2).mul(SYNTHS)))

//  5 · Fuse: the trance-gated saw, Cm9 (E♭ G B♭ D)
$: ghostFx(note("[63,67,70,74]").struct("x x ~ x x ~ x x x ~ x x ~ x x x")
  .s("sawtooth").add(note("[0,0.16]"))
  .attack(0.002).decay(0.08).sustain(0).release(0.04)
  .pan("[0.25 0.75]*8")
  .gain(ghost(4).mul(GH).mul(0.55).mul(SYNTHS)))

//  6 · Boccaccio Life: the new beat riff
let lastGhost = ghostFx(note("<[7 ~ 7 ~ 10 ~ 7 ~ 5 ~ 3 ~ 2 ~ ~ ~] [3 ~ 3 ~ 5 ~ 3 ~ 2 ~ 0 ~ ~ ~ ~ ~]>".add(60))
  .s("square").add(note("[0,0.1]"))
  .attack(0.005).decay(0.25).sustain(0.3).release(0.15)
  .gain(ghost(5).mul(GH).mul(0.6).mul(SYNTHS)))
if (VISUALS) lastGhost = lastGhost._pianoroll()
$: lastGhost

// ================= THE DRONE =================
//  C minor in pure intervals: C3, G3 a just fifth up (+2 cents), C4, and
//  E♭4 a just minor third above C4 (6:5, +16 cents) — no beating, just rest
const droneLevel = T.fmap(x =>
  x.name === 'memory' && x.b >= 40 ? (x.b - 40) / 16 :
  x.name === 'drone' ? (x.b < 24 ? 1 : 1 - (x.b - 24) / 10) :
  x.name === 'silence' && x.b < 8 ? 0.15 : 0)
let drone = note("[48,55.02,60,63.16]").slow(4)
  .s("triangle").add(note("[0,0.06]"))
  .attack(3).decay(1).sustain(0.9).release(4)
  .lpf(slider(1800, 300, 6000)).hpf(90)                          // drone brightness
  .room(0.7).roomsize(9)
  .gain(droneLevel.mul(slider(0.14, 0, 0.5)).mul(SYNTHS))         // drone level
  .orbit(4)
if (VISUALS) drone = drone._scope()._spectrum()
$: drone

// ================= THE RINGING =================
//  what stays after a club night: a faint high tone in your ears
$: s("sine").slow(8).freq(6200)
  .attack(5).sustain(1).release(6)
  .gain(when(x => x.name === 'silence' && x.b >= 16 && x.b < 28).mul(slider(0.012, 0, 0.05)))   // ringing level (0 = off)
  .orbit(7)
