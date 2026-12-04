// =====================================================
//  #12 — "BOUNCE"   ·  hard bounce, 156 BPM, G minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  CLUB-READY: a full 168-bar arrangement (about 4¼ minutes) that plays
//  by itself, with a drums-only intro and outro for mixing.
//
//    bars   1–32  intro     kick, hats
//          33–48  groove    + clap, open hat, filtered bounce bass
//          49–64  break     no kick: hoover lead, pad, rave stabs
//          65–72  build     snare roll, riser, bass + lead climb an octave
//          73–104 DROP      kick, bounce bass, lead, stabs, crashes
//         105–112 break     short breather
//         113–120 build
//         121–152 DROP 2    lead up an octave, ride, everything
//         153–168 outro     kick, hats, bass
//
//  MODE 0 plays the song. MODE 1–7 holds one section live:
//  1 intro · 2 groove · 3 break · 4 build · 5 drop · 6 drop 2 · 7 outro.
//
//  THE BOUNCE: the bass only plays the offbeats, so it bounces against
//  the kick. Each note scoops up from below (or falls from above, SHAPE)
//  with a filter pluck. The kick is a 909 with a tuned sine tail on the
//  root, so kick and bass agree (sound-math §10).
// =====================================================

setcpm(156/4)
const DT = 3 * 60 / 156 / 4

// ================= ARRANGEMENT =================
// section ids: 0 intro · 1 groove · 2 break · 3 build · 4 drop · 5 drop 2 · 6 outro
const SONG = "<0!32 1!16 2!16 3!8 4!32 2!8 3!8 5!32 6!16>"
const MODE = slider(0, 0, 7, 1)
const SEC  = SONG.fmap(t => m => Math.round(m) === 0 ? t : Math.round(m) - 1).appLeft(MODE)
const on   = (...ids) => SEC.fmap(s => ids.includes(s) ? 1 : 0)
const rise = saw.slow(8)                                    // 0 → 1 over each 8-bar block
const climb = rise.mul(on(3)).fmap(x => 2 ** x)             // ×1 → ×2 (one octave) during builds

// ================= GLOBAL =================
const KEY  = slider(7, 0, 11, 1)          // root (7 = G)
const DUCK = slider(0.55, 0, 1)
const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// chord roots per 2 bars: i – VI – VII – v   (Gm – Eb – F – Dm)
const ROOTS = "<0 -4 -2 -5>".slow(2)

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK = slider(1, 0, 1, 1)
const HATS = slider(1, 0, 1, 1)
const OPEN = slider(1, 0, 1, 1)
const CLAP = slider(1, 0, 1, 1)
const RIDE = slider(1, 0, 1, 1)

const kickOn = on(0, 1, 4, 5, 6)

// kick body: hard 909
$: s("bd*4").bank("RolandTR909")
  .distort(slider(3.5, 0, 8))                     // kick drive
  .lpf(slider(7000, 500, 12000))
  .gain(KICK.mul(kickOn).mul(slider(0.95, 0, 1.4)))
  .duckorbit("2:3:4").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.12)
  .orbit(1)

// kick tail: sine tuned to the root, pitch-punched and distorted
$: s("sine*4").freq(KEY.fmap(k => hz(k + 24)))
  .penv(slider(40, 0, 60)).pdecay(0.04)           // punch
  .decay(slider(0.26, 0.08, 0.6)).sustain(0)      // tail length
  .distort(slider(4, 0, 9))                       // tail drive
  .gain(KICK.mul(kickOn).mul(slider(0.55, 0, 1.2)))
  .orbit(1)

// build: kick roll 4ths → 16ths, thinning out
$: s("bd*<4!2 4!2 8!2 16!2>").bank("RolandTR909")
  .distort(3).hpf(rise.range(30, 300))
  .gain(KICK.mul(on(3)).mul(0.85))
  .orbit(1)

$: s("hh*16").bank("RolandTR909")
  .velocity("[.4 .85 .55 1]*4").hpf(slider(8000, 3000, 12000))
  .gain(HATS.mul(on(0, 1, 3, 4, 5, 6)).mul(slider(0.35, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.22).hpf(4500)
  .gain(OPEN.mul(on(1, 4, 5)).mul(slider(0.55, 0, 1)))

$: s("~ [cp,sd] ~ [cp,sd]").bank("RolandTR909")
  .distort(1.5).room(0.2).roomsize(3)
  .gain(CLAP.mul(on(1, 4, 5)).mul(slider(0.65, 0, 1.2)))
  .orbit(6)

$: s("rd*8").bank("RolandTR909")
  .velocity("[1 .6]*4").hpf(5000)
  .gain(RIDE.mul(on(5)).mul(slider(0.3, 0, 1)))

$: s("<cr ~ ~ ~ ~ ~ ~ ~>").bank("RolandTR909")
  .gain(on(4, 5).mul(0.5))

// build: snare roll 4ths → 32nds + riser
$: s("sd*<4!2 8!2 16!2 32!2>").bank("RolandTR909")
  .velocity(rise.range(0.4, 1)).hpf(rise.range(200, 2500))
  .gain(on(3).mul(slider(0.7, 0, 1.2)))
  .orbit(6)

$: s("white*16").decay(0.08).sustain(0)
  .hpf(rise.range(400, 9500))
  .gain(rise.range(0.03, 0.45).mul(on(3)))
  .orbit(7)

// ================= BOUNCE BASS =================
const B_PAT   = slider(0, 0, 3, 1)   // 0 classic bounce · 1 melodic turns · 2 octave hop · 3 double-time (16ths)
const B_SHAPE = slider(0, 0, 2, 1)   // 0 scoop up · 1 fall down · 2 straight
const B_WAV   = slider(0, 0, 2, 1)   // 0 square · 1 saw · 2 supersaw

// one value per beat; the struct below plays it on the offbeat
const bline = B_PAT.pick([
  "[0 0 0 0]",
  "<[0 0 0 0] [0 0 3 5] [0 0 0 0] [0 0 -2 -4]>",
  "[0 12 0 12]",
  "[0 0 0 0]",
])
const bRhythm = B_PAT.pick(["[~ x]*4", "[~ x]*4", "[~ x]*4", "[~ x x x]*4"])
const bNotes = bline.add(ROOTS).add(KEY).add(36)         // G2 area
const bF = bNotes.fmap(hz).mul(climb)

const bounce = freq(bF).struct(bRhythm)
  .s(B_WAV.pick(["square", "sawtooth", "supersaw"]))
  .attack(0.003).decay(slider(0.14, 0.04, 0.4)).sustain(0.15).release(0.05)   // note length
  .lpf(slider(650, 100, 4000)).lpq(slider(6, 0, 20))
  .lpenv(slider(3.5, 0, 8)).lpdecay(slider(0.09, 0.02, 0.4))                    // pluck
  .distort(slider(3, 0, 8))

$: B_SHAPE.pick([
    bounce.penv(slider(12, 0, 24)).pattack(0.045).psustain(1),   // scoop: semitones up into the note
    bounce.penv(12).pdecay(0.06),                                // fall: starts high, drops in
    bounce,
  ])
  .hpf(on(1).mul(400).add(20))                                   // thinner in the groove section
  .gain(on(1, 3, 4, 5, 6).mul(slider(0.5, 0, 1.2)))
  .orbit(2)

// sub: same offbeats, one octave down, clean
$: freq(bF.mul(0.5)).struct(bRhythm)
  .s("sine").decay(0.16).sustain(0.2).release(0.05)
  .gain(on(3, 4, 5, 6).mul(slider(0.6, 0, 1.2)))
  .orbit(2)

// ================= HOOVER LEAD =================
const L_PAT = slider(0, 0, 2, 1)     // 0 anthem · 1 call & response · 2 stab riff
const L_WAV = slider(0, 0, 2, 1)     // 0 supersaw (hoover) · 1 square · 2 saw

const lead = L_PAT.pick([
  "<[0 ~ 0 ~ 3 ~ 5 ~ 7 ~ ~ 5 ~ 3 ~ 2] [~ 0 ~ 0 3 ~ 2 ~ 0 ~ -2 ~ 0 ~ ~ ~]>",
  "<[0 ~ ~ 0 ~ ~ -2 ~ 0 ~ ~ ~ 3 ~ 2 ~] [-2 ~ ~ -2 ~ ~ -5 ~ -7 ~ ~ ~ -9 ~ -10 ~]>",
  "0 ~ ~ 0 ~ ~ 3 ~ 0 ~ ~ 0 ~ 7 ~ 5",
])
const lOct = on(5).mul(12)                              // drop 2: one octave higher
const lF = lead.add(KEY).add(48).add(lOct).fmap(hz).mul(climb)

$: freq(lF)
  .s(L_WAV.pick(["supersaw", "square", "sawtooth"]))
  .detune(slider(0.6, 0, 1))                            // hoover width
  .penv(slider(-5, -24, 24)).pdecay(0.12)               // dive into each note
  .vib(slider(5.5, 0, 12)).vibmod(slider(0.25, 0, 1))   // wobble speed · depth
  .attack(0.005).decay(slider(0.3, 0.05, 1)).sustain(0.5).release(0.1)
  .lpf(slider(4000, 500, 10000))
  .distort(slider(1.5, 0, 6))
  .delay(slider(0.3, 0, 0.7)).delaytime(DT).delayfeedback(0.45)
  .room(on(2).mul(0.4).add(0.2)).roomsize(6)            // bigger room in the break
  .gain(on(2, 3, 4, 5).mul(slider(0.3, 0, 0.8)))
  .orbit(3)

// ================= RAVE STABS =================
$: note("[0,3,7,12]".add(ROOTS).add(KEY).add(48))
  .struct(slider(0, 0, 2, 1).pick(["x(3,8,2)", "[~ x]*4", "x ~ ~ x ~ ~ x ~ ~ ~ x ~ x ~ ~ ~"]))  // stab rhythm
  .s("supersaw").detune(0.5)
  .decay(slider(0.18, 0.05, 0.8)).sustain(0)
  .lpf(slider(3000, 500, 9000))
  .room(0.35).roomsize(5)
  .gain(on(2, 4, 5).mul(slider(0.22, 0, 0.6)))
  .orbit(4)

// ================= PAD (breaks + builds) =================
$: note("[0,7,10,15]".add(ROOTS).add(KEY).add(48))
  .s("supersaw").detune(0.6)
  .attack(0.8).decay(0.5).sustain(0.8).release(1.5)
  .lpf(sine.slow(8).range(600, slider(3000, 800, 8000)))
  .room(0.85).roomsize(8)
  .gain(on(2, 3).mul(slider(0.22, 0, 0.6)))
  .orbit(5)
