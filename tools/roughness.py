import math
# Sethares (1993) parametrisation of Plomp & Levelt (1965) roughness
def d(f1, f2, a1, a2):
    fmin, df = min(f1, f2), abs(f2 - f1)
    s = 0.24 / (0.0207 * fmin + 18.96)
    return a1 * a2 * (math.exp(-3.5 * s * df) - math.exp(-5.75 * s * df))

def timbre(kind, n=10):
    if kind == 'sine':     return [(1, 1.0)]
    if kind == 'sawtooth': return [(k, 1 / k) for k in range(1, n + 1)]
    if kind == 'square':   return [(k, 1 / k) for k in range(1, n + 1, 2)]
    if kind == 'triangle': return [(k, 1 / k**2) for k in range(1, n + 1, 2)]

def diss(f0, ratio, kind):
    T = timbre(kind)
    parts = [(f0 * k, a) for k, a in T] + [(f0 * ratio * k, a) for k, a in T]
    return sum(d(p[0], q[0], p[1], q[1]) for i, p in enumerate(parts) for q in parts[i + 1:])

ivals = [('unison',1,1),('m2 16:15',16,15),('M2 9:8',9,8),('m3 6:5',6,5),('M3 5:4',5,4),('P4 4:3',4,3),
         ('tritone 45:32',45,32),('P5 3:2',3,2),('m6 8:5',8,5),('M6 5:3',5,3),('h7 7:4',7,4),('m7 16:9',16,9),('M7 15:8',15,8),('octave',2,1)]
f0 = 261.63
base = {k: diss(f0, 1.0, k) for k in ['sine','sawtooth','square','triangle']}
print(f"{'interval':14}{'cents JI':>9}{'ET':>6}{'ET-JI':>7} | roughness (added vs unison) saw / square / tri / sine")
for name, p, q in ivals:
    r = p / q; c = 1200 * math.log2(r); et = round(c / 100) * 100
    row = [diss(f0, r, k) - base[k] for k in ['sawtooth','square','triangle','sine']]
    print(f"{name:14}{c:9.1f}{et:6}{et-c:7.1f} | " + "  ".join(f"{x:6.3f}" for x in row))

print("\nET vs JI roughness (saw, C4):")
for name, p, q in ivals[2:13]:
    r = p / q; c = 1200*math.log2(r); et = 2 ** (round(c/100)/12)
    print(f"{name:14} JI {diss(f0,r,'sawtooth')-base['sawtooth']:.3f}  ET {diss(f0,et,'sawtooth')-base['sawtooth']:.3f}")

print("\nSame interval, different register (saw M3 5:4, roughness):")
for f in [55, 110, 220, 440, 880]:
    print(f"  root {f:4} Hz: M3 {diss(f,1.25,'sawtooth')-diss(f,1,'sawtooth'):.3f}   P5 {diss(f,1.5,'sawtooth')-diss(f,1,'sawtooth'):.3f}  m2 {diss(f,16/15,'sawtooth')-diss(f,1,'sawtooth'):.3f}")

print("\nBeat rates of ET intervals vs pure, root A3=220 Hz (coinciding partials):")
for name, p, q, semis in [('P5',3,2,7),('P4',4,3,5),('M3',5,4,4),('m3',6,5,3),('M6',5,3,9)]:
    et = 220 * 2 ** (semis / 12)
    print(f"  {name}: partial {q} of upper vs partial {p} of root: {abs(q*et - p*220):.2f} Hz beating")

print("\nHarmonic series vs 12-TET (cents off nearest piano key):")
for h in range(1, 17):
    c = 1200 * math.log2(h) % 1200; et = round(c / 100) * 100
    print(f"  h{h:2}: {c:7.1f} cents in octave, {c-et:+6.1f} from ET")

print("\nSyntonic comma: I-vi-ii-V-I in pure ratios =", (5/6)*(4/3)*(2/3)*(4/3), "->", 1200*math.log2((5/6)*(4/3)*(2/3)*(4/3)), "cents")
