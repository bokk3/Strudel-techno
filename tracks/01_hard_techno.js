// =====================================================
//  HARD TECHNO  —  Strudel REPL (strudel.cc)
//  Paste everything into strudel.cc, press Ctrl+Enter to play,
//  Ctrl+. to stop. Drag the sliders live while it runs.
//  Mute a layer: put an underscore in front of its  $:  ->  _$:
// =====================================================

setcpm(155/4)   // tempo in BPM (edit + Ctrl+Enter). If you change it,
                // update DT below too: DT = 3 * 60 / BPM / 4

const DT = 0.29 // dotted-8th delay time in seconds at 155 BPM

// ---------- KICK ----------
$: s("bd*4").bank("RolandTR909")
  .distort(slider(3, 0, 8))          // kick drive
  .lpf(slider(5000, 200, 12000))     // kick tone
  .gain(slider(1, 0, 1.4))           // kick level
  .orbit(1)

// ---------- ROLLING RUMBLE BASS (offbeat 16ths) ----------
$: note("<c1 c1 c1 [c1 eb1]>")
  .struct("[~ x x x]*4")
  .s("sawtooth")
  .decay(slider(0.1, 0.03, 0.25)).sustain(0)  // note length
  .lpf(slider(220, 60, 1200))        // rumble darkness
  .distort(slider(4, 0, 10))         // rumble dirt
  .room(slider(0.5, 0, 1)).roomsize(5) // rumble smear
  .gain(slider(0.8, 0, 1.2))         // bass level
  .orbit(2)

// ---------- CLOSED HATS ----------
$: s("hh*16").bank("RolandTR909")
  .velocity("[.5 .8 .6 1]*4")
  .hpf(slider(7000, 2000, 12000))    // hat brightness
  .pan(sine.range(.3, .7).fast(2))
  .gain(slider(0.5, 0, 1))

// ---------- OPEN HATS (offbeat) ----------
$: s("[~ oh]*4").bank("RolandTR909")
  .hpf(3000)
  .gain(slider(0.55, 0, 1))

// ---------- CLAP ----------
$: s("~ cp ~ cp").bank("RolandTR909")
  .distort(1)
  .room(slider(0.3, 0, 1)).roomsize(3)
  .gain(slider(0.7, 0, 1.2))
  .orbit(5)

// ---------- EUCLIDEAN RIM PERC ----------
$: s("rim(5,16,2)").bank("RolandTR909")
  .speed(slider(1, 0.5, 2))          // perc pitch
  .delay(slider(0.3, 0, 0.8)).delaytime(DT).delayfeedback(0.5)
  .gain(slider(0.45, 0, 1))
  .orbit(6)

// ---------- ACID LINE ----------
$: note("c2 [c2 c3] eb2 c2 [g1 c2] c3 bb1 [c2 eb2]")
  .s("sawtooth")
  .lpf(slider(500, 100, 4000))       // cutoff
  .lpq(slider(14, 0, 30))            // resonance
  .lpenv(slider(4, 0, 8))            // envelope amount
  .lpdecay(0.12)
  .decay(0.18).sustain(0.1)
  .distort(slider(2, 0, 6))          // acid drive
  .delay(0.25).delaytime(DT).delayfeedback(0.4)
  .gain(slider(0.45, 0, 1))          // acid level
  .orbit(3)

// ---------- SUPERSAW STABS ----------
$: note("<[c3,eb3,g3,c4] [c3,eb3,g3,c4] [ab2,c3,eb3,ab3] [bb2,d3,f3,bb3]>")
  .struct("x(3,8,2)")
  .s("supersaw")
  .detune(slider(0.6, 0, 1))         // stab width
  .decay(0.2).sustain(0)
  .lpf(slider(2500, 300, 8000))      // stab brightness
  .room(0.6).roomsize(4)
  .gain(slider(0.3, 0, 0.8))         // stab level
  .orbit(4)

// ---------- CRASH every 8 bars ----------
$: s("<cr ~ ~ ~>/2").bank("RolandTR909")
  .gain(0.5)
