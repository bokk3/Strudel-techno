// =====================================================
//  ZILLION   ·  BOKK3 / BLOKPAARD   ·  135 BPM, C minor
//  "Een eerbetoon aan de verdwenen danscultuur" — track 1 of the set
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  Zillion, Antwerp: lasers, eurodance and trance excess, the club as a
//  manufactured future fantasy. Built on the original Zillion-01 jam:
//  the c-c-eb acid riff and the Cm7 arp are still the spine.
//
//  216 bars, about 6½ minutes. Every change lands on an 8-bar line.
//
//    intro    16  kick + rim, mix opening from a low-pass, laser hits
//    groove   16  + offbeat bass and the acid riff — no hats, no clap
//    acid     16  + clap, the acid filter opens up — still no hats
//    drive    16  + hats, the laser arp comes in filtered
//    break    16  no kick: the four chords and the anthem hook, lasers
//    build     8  roll, riser, everything climbs, half a bar of silence
//    DROP     32  pumping supersaw chords, hook, acid, arp; ride from bar 17
//    stripped 16  kick, bass and acid only — no hats, no clap
//    breath    8  no kick: the hook alone in a big room
//    build     8
//    DROP 2   32  everything in: wider hook with a bell sparkle on top
//    outro    32  kick, bass, acid, then kick and rim, closing down
//
//  MODE 0 plays the whole song. MODE 1–12 holds one section:
//  1 intro · 2 groove · 3 acid · 4 drive · 5 break · 6 build · 7 drop
//  8 stripped · 9 breath · 10 build 2 · 11 drop 2 · 12 outro
//  Restart from bar 1: Ctrl+. then Ctrl+Enter.
// =====================================================

const VISUALS = true                   // pianoroll + scope + spectrum (false = lighter for phones)

const BPM = 135
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4                // dotted-8th echo

// ================= SONG =================
const SONG = [
  ['intro', 16], ['groove', 16], ['acid', 16], ['drive', 16], ['break', 16], ['build', 8],
  ['drop', 32], ['stripped', 16], ['breath', 8], ['build2', 8], ['drop2', 32], ['outro', 32],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 12, 1)        // 0 = whole song, 1–12 = hold one section (list above)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const BUILDS = ['build', 'build2']
const DROPS  = ['drop', 'drop2']
const FILL = when(x => x.b % 8 === 7 && ['acid', 'drive', ...DROPS].includes(x.name))
const GAP  = when(x => BUILDS.includes(x.name) && x.b === x.len - 1)
const gate = GAP.pick(["1", "1 0"])
const rise = saw.slow(8)

// ================= MIX + LOW-PASS =================
const MASTER_LP = slider(20000, 100, 20000)    // whole-mix low-pass in Hz (20000 = open)
const AUTO_LP   = slider(1, 0, 1, 1)           // song sweeps: intro opens, breaks close, builds open, outro closes
const DUCK      = slider(0.55, 0, 1)           // kick pumps bass and chords (the eurodance breathing)

const sweep = (from, to, p) => from * (to / from) ** p
const autoHz = T.fmap(x =>
  x.name === 'intro' ? sweep(350, 20000, x.p) :
  x.name === 'break' ? sweep(20000, 2500, Math.min(1, x.b / 4)) :
  x.name === 'breath' ? 3500 :
  BUILDS.includes(x.name) ? sweep(2500, 20000, x.p) :
  x.name === 'outro' && x.b >= 16 ? sweep(20000, 300, (x.b - 16) / 15) : 20000)
const lpHz = autoHz.fmap(a => m => auto => Math.min(m, auto ? a : 20000)).appLeft(MASTER_LP).appLeft(AUTO_LP)
all(x => x.djf(lpHz.fmap(hz => Math.min(0.5, hz ** 0.25 / 22))))

const hz = midi => 440 * 2 ** ((midi - 69) / 12)
// the four chords, one per bar: Cm – Ab – Eb – Bb (i – VI – III – VII)
const ROOT = "<0 -4 3 -2>"

// ================= DRUMS (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const PERC = slider(1, 0, 1, 1)

const kickOn = on('intro', 'groove', 'acid', 'drive', ...DROPS, 'stripped', 'outro')
const kpat   = FILL.pick(["bd*4", "bd bd bd [~ bd]"])

$: s(kpat).bank("RolandTR909")                                  // kick body
  .lpf(slider(9000, 500, 16000)).distort(slider(1.2, 0, 5))      // kick tone · drive
  .gain(KICK.mul(kickOn).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.16)
  .orbit(1)

$: s("sine").struct(kpat).freq(hz(31))                          // sub punch on G1 (49 Hz): a fifth under C, consonant with the bass
  .penv(36).pdecay(0.04).decay(slider(0.26, 0.08, 0.6)).sustain(0)
  .gain(KICK.mul(kickOn).mul(slider(0.55, 0, 1.2)))
  .orbit(1)

$: s("~ cp ~ cp").bank("RolandTR909")                           // clap: only from the acid section on, never in stripped
  .hpf(400).room(0.25).roomsize(4)
  .gain(CLAP.mul(on('acid', 'drive', ...DROPS)).mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("[~ oh]*4").bank("RolandTR909")                            // offbeat open hat: drive and the drops
  .decay(0.22).hpf(5500)
  .gain(HATS.mul(on('drive', ...DROPS)).mul(slider(0.42, 0, 1)))

$: s("hh*8").bank("RolandTR909")                                // closed 8ths: drive, second half of drop, drop 2
  .velocity("[.6 1]*4").hpf(8000)
  .gain(HATS.mul(when(x => x.name === 'drive' || x.name === 'drop2' || (x.name === 'drop' && x.b >= 16))).mul(slider(0.3, 0, 1)))

$: s("rd*4").bank("RolandTR909")                                // ride on the beat: second half of drop + drop 2
  .hpf(4000)
  .gain(HATS.mul(when(x => x.name === 'drop2' || (x.name === 'drop' && x.b >= 16))).mul(slider(0.25, 0, 1)))

$: s("rim(3,8,2)").bank("RolandTR909")                          // sparse rim: intro and outro only
  .delay(0.3).delaytime(DT).delayfeedback(0.35)
  .gain(PERC.mul(on('intro', 'outro')).mul(slider(0.35, 0, 1)))
  .orbit(6)

$: s("~ ~ ~ [sd sd sd sd]").bank("RolandTR909")                 // fill on the last bar of each 8
  .velocity("[.5 .65 .8 1]").hpf(400)
  .gain(CLAP.mul(FILL).mul(0.45))
  .orbit(6)

$: s("cr").bank("RolandTR909")
  .gain(when(x => DROPS.includes(x.name) && x.b % 16 === 0).mul(0.45))

$: s("sd*<4!2 8!2 16!2 32!2>").bank("RolandTR909")              // build roll
  .velocity(rise.range(0.4, 1)).hpf(rise.range(300, 2500))
  .gain(on(...BUILDS).mul(gate).mul(slider(0.55, 0, 1.2)))
  .orbit(6)

$: s("white*16").decay(0.07).sustain(0).hpf(rise.range(600, 10000))   // riser
  .gain(rise.range(0.02, 0.35).mul(on(...BUILDS)).mul(gate))
  .orbit(7)

$: s("~ white").attack(BEAT * 1.9).decay(0.01).sustain(1).release(0.02).hpf(1500)  // the inhale before each drop
  .gain(GAP.mul(0.3))
  .orbit(7)

// ================= LASERS =================
//  a sine diving 3 octaves: the laser sweep across the room
$: note("c6").s("sine")
  .penv(-36).pdecay(slider(0.35, 0.1, 1))                       // laser length
  .decay(0.45).sustain(0)
  .delay(0.5).delaytime(DT).delayfeedback(0.55)
  .room(0.5).roomsize(6)
  .gain(when(x => (['intro', 'break', 'breath'].includes(x.name) && x.b % 4 === 0) || (DROPS.includes(x.name) && x.b % 8 === 0))
    .mul(slider(0.22, 0, 0.6)))
  .orbit(5)

// ================= LOW END =================
//  offbeat bass on the chord roots: sine sub + a filtered saw so small speakers hear it too
const bassOn = on('groove', 'acid', 'drive', ...DROPS, 'stripped').add(when(x => x.name === 'outro' && x.b < 16))
const bassNotes = "[~ 0]*4".add(ROOT).add(36)                   // C2, Ab1, Eb2, Bb1

$: note(bassNotes).s("sine")
  .attack(0.005).decay(0.18).sustain(0.5).release(0.05)
  .gain(bassOn.mul(slider(0.75, 0, 1.3)))                       // sub level
  .orbit(2)

$: note(bassNotes).s("sawtooth")
  .decay(0.14).sustain(0.2).release(0.05)
  .lpf(slider(320, 80, 1200)).lpenv(1.5).lpdecay(0.08)          // bass brightness
  .hpf(55)
  .gain(bassOn.mul(slider(0.3, 0, 0.8)))                        // bass harmonics level
  .orbit(2)

// ================= THE ACID RIFF (from Zillion-01) =================
const ACID_ENV   = slider(0.5, 0, 1)        // how hard the filter snaps open (the original "env")
const ACID_RES   = slider(0.8, 0, 1)        // resonance (the original "rez")
const ACID_DRIVE = slider(0.5, 0, 1)        // distortion (the original "drive")
const acidOpen = T.fmap(x =>                 // how far the filter is open, per section
  x.name === 'groove' ? 0.25 :
  x.name === 'acid' ? 0.3 + 0.7 * x.p :
  x.name === 'stripped' ? 0.6 + 0.4 * x.p :
  x.name === 'outro' ? 0.6 : 1)

$: note("0 0 ~ 3 0 0 ~ 3 0 0 ~ 3 0 0 ~ 3".add(36))                // c2 c2 ~ eb2, in 16ths
  .s("sawtooth")
  .ftype("ladder")
  .lpf(acidOpen.mul(slider(3200, 400, 8000)))                  // acid ceiling
  .lpq(ACID_RES.mul(24).add(4))
  .lpenv(ACID_ENV.mul(6).add(1)).lpdecay(0.12)
  .drive(ACID_DRIVE.mul(2))
  .distort(ACID_DRIVE.mul(2.5))
  .attack(0.001).decay(0.11).sustain(0.08).release(0.04)
  .hpf(105)                                                     // clean low end: the sub owns the bottom
  .gain(on('groove', 'acid', 'drive', ...DROPS, 'stripped').add(when(x => x.name === 'outro' && x.b < 16)).mul(gate)
    .mul(slider(0.42, 0, 1)))                                   // acid level
  .orbit(3)

// ================= LASER ARP (from Zillion-01) =================
//  c3 eb3 g3 bb3 c4 bb3 g3 eb3 — the same Cm7 over all four chords, as trance does
const arpOpen = T.fmap(x => x.name === 'drive' ? 0.15 + 0.6 * x.p : x.name === 'break' ? 0.5 : 1)
let arp = note("[0 3 7 10 12 10 7 3]*2".add(48).add(on('drop2').mul(12)))
  .s("supersaw").unison(3).detune(0.3)
  .decay(0.09).sustain(0).release(0.08)
  .lpf(arpOpen.mul(slider(6000, 800, 12000)))                   // arp brightness
  .hpf(400)
  .delay(0.35).delaytime(DT).delayfeedback(0.45)
  .pan(sine.range(0.3, 0.7).slow(2))
  .gain(on('drive', 'break', 'build', ...DROPS, 'build2').mul(gate).mul(slider(0.2, 0, 0.6)))
  .orbit(5)
if (VISUALS) arp = arp._pianoroll()
$: arp

// ================= CHORDS: the euphoria =================
//  supersaw, voiced so no third sits below C3; offbeat stabs in the drops
//  (the kick's sidechain turns them into the classic pump), held in the break
const chords = "<[0,7,12,15] [8,12,15,20] [3,10,15,19] [-2,5,10,14]>".add(48)

$: note(chords).struct(on(...DROPS).pick(["x", "[~ x]*4"]))
  .s("supersaw").unison(5).detune(slider(0.55, 0, 1))           // width
  .attack(on('break', 'breath').mul(0.6).add(0.005))
  .decay(on(...DROPS).pick([1.5, 0.22])).sustain(on(...DROPS).pick([0.7, 0.3])).release(0.4)
  .hpf(slider(260, 80, 1000))                                    // chord low cut: keeps the low-mids for kick and bass
  .lpf(slider(7000, 800, 14000))
  .room(0.45).roomsize(6)
  .gain(on('break', 'build', ...DROPS, 'build2').mul(gate).mul(slider(0.22, 0, 0.6)))
  .orbit(4)

// ================= THE HOOK =================
//  four bars, one note pattern, the chords underneath decide the colour
//  G G G Ab G F Eb | Eb Eb Eb F Eb C | G G G Bb G F Eb | D D D Eb D Bb
const hookOn = when(x => ['break', 'breath', 'drop2'].includes(x.name) || (x.name === 'drop' && x.b >= 8))
const HOOK = "<[7 ~ ~ 7 ~ ~ 7 ~ 8 ~ 7 ~ 5 ~ 3 ~] [3 ~ ~ 3 ~ ~ 3 ~ 5 ~ 3 ~ 0 ~ ~ ~] [7 ~ ~ 7 ~ ~ 7 ~ 10 ~ 7 ~ 5 ~ 3 ~] [2 ~ ~ 2 ~ ~ 2 ~ 3 ~ 2 ~ -2 ~ ~ ~]>"

let hook = note(HOOK.add(60))
  .s("supersaw").unison(5).detune(on('drop2').mul(0.2).add(0.4))   // drop 2: wider
  .add(note("[0, 12]"))                                         // octave doubled: bigger, not busier
  .penv(-3).pdecay(0.05)
  .attack(0.003).decay(0.3).sustain(0.5).release(0.25)
  .hpf(500).lpf(slider(8000, 1000, 14000))                      // hook brightness
  .delay(0.25).delaytime(DT).delayfeedback(0.4)
  .room(on('breath').mul(0.45).add(0.25)).roomsize(7)
  .gain(hookOn.mul(slider(0.2, 0, 0.6)))                         // hook level
  .orbit(5)
if (VISUALS) hook = hook._scope()._spectrum()
$: hook

// drop 2 only: a soft bell two octaves up, sparkle instead of shrillness
$: note(HOOK.add(84))
  .s("triangle").fm(1.5).fmh(2).fmdecay(0.15).fmsustain(0)
  .decay(0.25).sustain(0).hpf(1500)
  .delay(0.4).delaytime(DT).delayfeedback(0.5)
  .gain(on('drop2').mul(slider(0.12, 0, 0.4)))                   // sparkle level
  .orbit(5)
