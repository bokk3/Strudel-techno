// =====================================================
//  #17 — "INDUSTRIAL"   ·  very hard techno, 155 BPM, F minor
//  strudel.cc   Ctrl+Enter = play/update   Ctrl+. = stop
//
//  232 bars (about 6 minutes):
//    intro 32 · groove 32 · peak 32 · break 16 · build 8 · DROP 32
//    tool 16 · DROP 2 32 · outro 32
//
//  · intro: kick + hats only, the master low-pass opens from 300 Hz
//  · groove: rumble, clap, metal percussion come in
//  · peak: ride, then the screech stabs from bar 17
//  · break: no kick, dark drone, the mix closes down to 1.2 kHz
//  · build: kick and snare rolls, riser, the low-pass opens back up,
//    half a bar of silence, then the drop
//  · tool: stripped to kick, rumble and percussion — hypnotic DJ section
//  · drop 2: busier screech, industrial clanks, ride
//  · outro: back to kick and hats, low-pass closing for the next DJ
//
//  NOT MID-HEAVY BY DESIGN: the rumble lives under RUMBLE_LP (≈200 Hz),
//  every synth is high-passed at MID_CUT (≈800 Hz), and the claps are
//  high-passed too. The 200–800 Hz zone stays for the kick's body.
//
//  MODE 0 plays the song. 1–9 holds a section:
//  1 intro · 2 groove · 3 peak · 4 break · 5 build · 6 drop · 7 tool · 8 drop 2 · 9 outro
// =====================================================

const BPM = 155
setcpm(BPM / 4)
const BEAT = 60 / BPM
const DT = 3 * BEAT / 4

// ================= SONG ENGINE =================
const SONG = [
  ['intro', 32], ['groove', 32], ['peak', 32], ['break', 16], ['build', 8],
  ['drop', 32], ['tool', 16], ['drop2', 32], ['outro', 32],
]
const BARS = SONG.flatMap(([name, len]) =>
  Array.from({ length: len }, (_, b) => ({ name, b, len, p: len > 1 ? b / (len - 1) : 1 })))
const MODE = slider(0, 0, 9, 1)
const T = MODE.pick([cat(...BARS), ...SONG.map(([name]) => cat(...BARS.filter(x => x.name === name)))])

const on   = (...names) => T.fmap(x => names.includes(x.name) ? 1 : 0)
const when = fn => T.fmap(x => fn(x) ? 1 : 0)
const ENERGY = {
  intro: [0.3, 0.55], groove: [0.6, 0.7], peak: [0.75, 0.9], break: [0.3, 0.4], build: [0.5, 1],
  drop: [0.95, 1], tool: [0.7, 0.75], drop2: [1, 1], outro: [0.7, 0.3],
}
const E    = T.fmap(x => { const [a, z] = ENERGY[x.name]; return a + (z - a) * x.p })
const FILL = when(x => x.b % 8 === 7 && !['break', 'build'].includes(x.name))
const GAP  = when(x => x.name === 'build' && x.b === x.len - 1)
const gate = GAP.pick(["1", "1 0"])
const rise = saw.slow(8)

// ================= LOW-PASS CONTROL =================
//  MASTER_LP filters the whole mix (a smooth DJ-style filter).
//  AUTO_LP lets the arrangement sweep it; your knob still sets the ceiling.
const MASTER_LP = slider(20000, 100, 20000)   // whole-mix low-pass in Hz (20000 = open)
const AUTO_LP   = slider(1, 0, 1, 1)          // arrangement sweeps: intro opens, break closes, build opens, outro closes
const KICK_LP   = slider(9000, 300, 16000)    // kick low-pass
const RUMBLE_LP = slider(200, 60, 600)        // rumble low-pass (keep under ~250 for a clean low-mid)
const SYN_LP    = slider(7000, 400, 16000)    // screech / stab low-pass
const HAT_LP    = slider(15000, 2000, 18000)  // hats and percussion low-pass
const MID_CUT   = slider(800, 100, 3000)      // high-pass on all synths: keeps 200–800 Hz clear

const sweep = (from, to, p) => from * (to / from) ** p          // exponential = even-sounding filter sweep
const autoHz = T.fmap(x =>
  x.name === 'intro' ? sweep(300, 20000, x.p) :
  x.name === 'break' ? sweep(20000, 1200, Math.min(1, x.b / 8)) :
  x.name === 'build' ? sweep(1200, 20000, x.p) :
  x.name === 'outro' && x.b >= 16 ? sweep(20000, 250, (x.b - 16) / 15) : 20000)
const lpHz = autoHz.fmap(a => m => on => Math.min(m, on ? a : 20000)).appLeft(MASTER_LP).appLeft(AUTO_LP)
all(x => x.djf(lpHz.fmap(hz => Math.min(0.5, hz ** 0.25 / 22))))   // Hz → DJ-filter value (0.5 = open)

// ================= GLOBAL =================
const KEY  = slider(5, 0, 11, 1)      // root (5 = F)
const DUCK = slider(0.6, 0, 1)
const hz = midi => 440 * 2 ** ((midi - 69) / 12)

// ================= DRUM PANEL (0 off · 1 on) =================
const KICK  = slider(1, 0, 1, 1)
const HATS  = slider(1, 0, 1, 1)
const CLAP  = slider(1, 0, 1, 1)
const RIDE  = slider(1, 0, 1, 1)
const METAL = slider(1, 0, 1, 1)

const kickOn = on('intro', 'groove', 'peak', 'drop', 'tool', 'drop2', 'outro')
const kpat   = FILL.pick(["bd*4", "bd bd bd ~"])

$: s(kpat).bank("RolandTR909")                                   // kick body
  .distort(slider(5, 0, 9))                                       // kick drive
  .lpf(KICK_LP)
  .gain(KICK.mul(kickOn).mul(slider(1, 0, 1.4)))
  .duckorbit("2:3").duckdepth(DUCK.mul(KICK).mul(kickOn)).duckattack(0.11)
  .orbit(1)

$: s(kpat).bank("RolandTR909")                                   // rumble: the kick, reverbed and low-passed
  .late(1 / 16)
  .lpf(RUMBLE_LP).hpf(35)
  .room(1).roomsize(slider(5, 1, 10))                             // rumble length
  .distort(3)
  .gain(on('groove', 'peak', 'drop', 'tool', 'drop2').add(when(x => x.name === 'outro' && x.b < 16)).mul(slider(0.7, 0, 1.4)))
  .orbit(2)

$: s("sine*4").freq(KEY.fmap(k => hz(k + 24)))                   // sub punch tuned to the key
  .penv(36).pdecay(0.04).decay(0.22).sustain(0).distort(3)
  .lpf(KICK_LP)
  .gain(KICK.mul(kickOn).mul(slider(0.45, 0, 1)))
  .orbit(1)

$: s("bd*<4!2 8!2 16!4>").bank("RolandTR909")                    // build kick roll
  .distort(4).hpf(rise.range(30, 300)).lpf(KICK_LP)
  .gain(KICK.mul(on('build')).mul(gate).mul(0.85))
  .orbit(1)

$: s(E.fmap(e => e < 0.5 ? 0 : e < 0.8 ? 1 : 2).pick(["hh*8", "hh*16", "[hh hh hh [hh hh]]*4"])).bank("RolandTR909")
  .velocity("[.45 .9 .6 1]*4").hpf(7000).lpf(HAT_LP)
  .gain(HATS.mul(on('intro', 'groove', 'peak', 'build', 'drop', 'tool', 'drop2', 'outro')).mul(gate).mul(slider(0.38, 0, 1)))

$: s("[~ oh]*4").bank("RolandTR909")
  .decay(0.2).hpf(5000).lpf(HAT_LP)
  .gain(HATS.mul(on('groove', 'peak', 'drop', 'drop2')).mul(slider(0.45, 0, 1)))

$: s("~ [cp,sd] ~ [cp,sd]").bank("RolandTR909")
  .distort(2).hpf(slider(450, 100, 1500)).room(0.25).roomsize(4) // clap high-pass (keeps the mids clean)
  .gain(CLAP.mul(when(x => (x.name === 'groove' && x.b >= 16) || ['peak', 'drop', 'drop2'].includes(x.name))).mul(slider(0.65, 0, 1.2)))
  .orbit(6)

$: s("~ ~ ~ [sd sd [sd sd] sd], ~ ~ ~ [~ ~ lt mt]").bank("RolandTR909")
  .hpf(400).gain(CLAP.mul(FILL).mul(0.5))
  .orbit(6)

$: s("rd*8").bank("RolandTR909")
  .velocity("[1 .5]*4").hpf(5000).lpf(HAT_LP)
  .gain(RIDE.mul(on('peak', 'drop2')).mul(slider(0.3, 0, 1)))

$: s("sine(5,16,2)").freq(KEY.fmap(k => hz(k + 72)))              // metal ticks: FM at √2 = inharmonic
  .fm(6).fmh(1.414).fmdecay(0.03).fmsustain(0)
  .decay(0.05).sustain(0).hpf(1800).lpf(HAT_LP)
  .delay(0.25).delaytime(DT).delayfeedback(0.35)
  .gain(METAL.mul(on('groove', 'peak', 'drop', 'tool', 'drop2')).mul(slider(0.25, 0, 0.8)))
  .orbit(6)

$: s("~ white ~ white ~ white ~ [white white]").decay(0.06).sustain(0)   // industrial clank (drop 2)
  .bpf(2600).bpq(4).distort(4).hpf(MID_CUT)
  .gain(METAL.mul(on('drop2', 'tool')).mul(slider(0.2, 0, 0.8)))
  .orbit(6)

$: s("cr").bank("RolandTR909").lpf(HAT_LP)
  .gain(when(x => ['peak', 'drop', 'drop2'].includes(x.name) && x.b % 16 === 0).mul(0.45))

// build: snare roll + riser + inhale
$: s("sd*<4!2 8!2 16!2 32!2>").bank("RolandTR909")
  .velocity(rise.range(0.4, 1)).hpf(rise.range(300, 2500))
  .gain(on('build').mul(gate).mul(slider(0.6, 0, 1.2)))
  .orbit(6)

$: s("white*16").decay(0.07).sustain(0).hpf(rise.range(600, 9000))
  .gain(rise.range(0.03, 0.4).mul(on('build')).mul(gate))
  .orbit(7)

$: s("~ white").attack(BEAT * 1.9).decay(0.01).sustain(1).release(0.02).hpf(1500)
  .gain(GAP.mul(0.35))
  .orbit(7)

// ================= SCREECH STABS (high-passed, no mud) =================
const SCR_PAT = slider(0, 0, 2, 1)    // 0 tool stab · 1 offbeat scream · 2 ratchet
const scrLine = on('drop2').pick([SCR_PAT, 2])                 // drop 2 always ratchets

$: note(scrLine.pick([
    "12 ~ ~ 12 ~ ~ 13 ~ 12 ~ ~ ~ 12 ~ 15 ~",
    "[~ 12]*2 [~ 13] [~ 12]",
    "12 12 [12 12] ~ 13 ~ 12 [15 12] ~ 12 ~ 12 13 ~ 12 ~",
  ]).add(KEY).add(48))
  .s("sawtooth").add(note("[0, 0.25]"))                           // twin 25 cents apart: harsh beating
  .ftype("ladder").lpf(SYN_LP).lpq(slider(20, 0, 30)).lpenv(3).lpdecay(0.12)  // screech resonance
  .hpf(MID_CUT)
  .penv(slider(7, -12, 24)).pdecay(0.05)                          // yelp into each note
  .distort(slider(3, 0, 8))
  .decay(0.14).sustain(0)
  .delay(0.25).delaytime(DT).delayfeedback(0.4)
  .gain(when(x => (x.name === 'peak' && x.b >= 16) || ['break', 'drop', 'drop2'].includes(x.name)).mul(slider(0.22, 0, 0.7)))
  .orbit(3)

// ================= DARK DRONE (break + build) =================
$: note("[0,7,13]".add(KEY).add(48))                            // root, fifth, ♭9: dark but thin
  .s("sawtooth")
  .attack(2).decay(1).sustain(0.8).release(3)
  .hpf(MID_CUT).lpf(SYN_LP)
  .lpsync(0.25).lpdepthfrequency(1500).lpdc(0)
  .room(0.9).roomsize(9)
  .gain(on('break', 'build').mul(gate).mul(slider(0.18, 0, 0.6)))
  .orbit(4)
