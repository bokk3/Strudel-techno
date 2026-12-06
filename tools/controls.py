"""Extract the live controls (slider() calls) from a Strudel track file.

Used by build_site.py. Each control gets a section (from the
`// ===== NAME =====` headers), a label, a kind (switch / selector / knob),
its default and range, and the comment written next to it in the code.
"""
import re

SECTION = re.compile(r"^\s*//\s*(?:={3,}|-{3,})\s*(.+?)\s*(?:={3,}|-{3,})\s*$")
SLIDER = re.compile(r"slider\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*(?:,\s*([-\d.]+)\s*)?\)")
CONST = re.compile(r"^\s*const\s+([A-Za-z_][\w]*)\s*=\s*slider\(")
CALL = re.compile(r"([A-Za-z_]\w*)\($")
PLUMBING = {"mul", "add", "sub", "div", "range", "fmap", "pick", "slider"}

HUMAN = {
    "gain": "Level", "postgain": "Level", "velocity": "Level",
    "lpf": "Cutoff", "lpq": "Resonance", "hpf": "High-pass", "bpf": "Band-pass",
    "distort": "Drive", "drive": "Filter drive", "coarse": "Crush",
    "room": "Reverb", "delay": "Delay", "delayfeedback": "Echo feedback",
    "attack": "Attack", "decay": "Length", "sustain": "Sustain",
    "speed": "Pitch", "penv": "Pitch envelope", "pdecay": "Pitch-envelope speed",
    "pattack": "Scoop time", "lpenv": "Filter envelope", "lpdecay": "Filter decay",
    "detune": "Width", "fm": "FM amount", "fmh": "FM ratio",
    "vib": "Vibrato rate", "vibmod": "Vibrato depth", "freq": "Tune",
    "s": "Pattern or sound", "note": "Pattern", "bank": "Drum machine",
    "euclidRot": "Euclid", "degradeBy": "Random drop-outs",
    "tremolodepth": "Pulse depth", "lpdepthfrequency": "Wobble depth",
    "bpdepthfrequency": "Talk depth",
}


# fallback descriptions when the code has no comment next to a slider
KNOWN = {
    "MODE": "Arrangement: 0 drop, 1 breakdown, 2 four-bar build",
    "DUCK": "Sidechain: how hard the kick pumps the bass and synths",
    "KEY": "Key, in semitones from C",
    "ROOT": "Key shift in semitones",
}
PART = {"KICK": "kick", "CLAP": "clap", "HATS": "closed hats", "OPEN": "open hat", "RIDE": "ride",
        "PERC": "percussion", "SNARE": "snare", "RIM": "rimshot", "SHAKE": "shaker", "CRASH": "crash",
        "FILL": "drum fill", "TOM": "tuned tom", "METAL": "metal ticks", "T_ON": "kick tail",
        "B_ON": "bass"}
METHOD_DESC = {
    "gain": "Volume{of}", "postgain": "Volume{of}", "velocity": "Volume{of}",
    "lpf": "Low-pass cutoff{of}, in Hz", "hpf": "High-pass cutoff{of}, in Hz", "bpf": "Band-pass centre{of}, in Hz",
    "lpq": "Filter resonance{of}", "lpenv": "Filter envelope amount{of}", "lpdecay": "Filter envelope time{of}",
    "distort": "Distortion{of}", "drive": "Ladder filter drive{of}", "coarse": "Sample-rate crush{of}, 1 is off",
    "room": "Reverb amount{of}", "delay": "Echo amount{of}", "delayfeedback": "Echo feedback{of}",
    "attack": "Fade-in time{of}, in seconds", "decay": "Note length{of}, in seconds", "sustain": "Sustain level{of}",
    "speed": "Sample pitch{of}", "penv": "Pitch envelope{of}, in semitones", "pdecay": "Pitch envelope time{of}",
    "pattack": "Pitch scoop time{of}", "detune": "Supersaw spread{of}", "fm": "FM amount{of}", "fmh": "FM ratio{of}",
    "vib": "Vibrato rate{of}", "vibmod": "Vibrato depth{of}", "lpdepthfrequency": "Wobble depth{of}, in Hz",
    "bpdepthfrequency": "Talk depth{of}, in Hz", "tremolodepth": "Volume pulse depth{of}",
    "s": "Picks a pattern or sound{of}", "bank": "Picks the drum machine{of}", "freq": "Tuning{of}",
    "degradeBy": "Randomly drops notes{of}", "euclidRot": "Euclidean hits and rotation{of}",
}
SOUND_PART = {"bd": "kick", "sd": "snare", "cp": "clap", "hh": "closed hats", "oh": "open hat",
              "rd": "ride", "rim": "rimshot", "cr": "crash", "lt": "toms", "white": "noise layer",
              "pink": "clap", "sine": "sine layer"}
STATEMENT = re.compile(r"^\s*\$:\s*s\(")
FIRST_WORD = re.compile(r"[\"'`][^a-z\"'`]*([a-z]+)")


def _part_of(section):
    left, _, right = section.partition(":")
    words = [w if len(w) == 1 or any(c.isdigit() for c in w) else w.lower() for w in left.split()]
    while words and words[0].isdigit():               # "1 Notes" -> "notes"
        words = words[1:]
    part = " ".join(words)
    if part.startswith("synth") and right.strip():
        part += f" ({right.strip().lower()})"
    return part[4:] if part.startswith("the ") else part


def _the(part):
    return part if part.split()[0] in ("lane", "synth") else f"the {part}"


def describe(name, method, section, part=None):
    if name in KNOWN:
        return KNOWN[name]
    if name in PART:
        return f"Turns the {PART[name]} on or off"
    if name.endswith("_ON"):
        return f"Turns {_the(_part_of(section))} on or off"
    if method in METHOD_DESC:
        part = part or _part_of(section)
        return METHOD_DESC[method].format(of=f" of {_the(part)}" if part else "")
    return ""


def _enclosing_method(prefix):
    """Innermost meaningful call that is still open at the end of `prefix`."""
    stack, i = [], 0
    while i < len(prefix):
        ch = prefix[i]
        if ch == "(":
            m = CALL.search(prefix[: i + 1])
            stack.append(m.group(1) if m else "")
        elif ch == ")" and stack:
            stack.pop()
        i += 1
    for name in reversed(stack):
        if name and name not in PLUMBING:
            return name
    return ""


def _split_comment(line):
    """Return (code, comment) with string literals respected."""
    quote = None
    for i, ch in enumerate(line):
        if quote:
            if ch == quote:
                quote = None
        elif ch in "\"'`":
            quote = ch
        elif line.startswith("//", i):
            return line[:i], line[i + 2:].strip()
    return line, ""


def _num(s):
    v = float(s)
    return int(v) if v.is_integer() else v


def _kind(lo, hi, step):
    if step == 1 and lo == 0 and hi == 1:
        return "switch"
    if step == 1:
        return "selector"
    return "knob"


def _section_title(raw):
    # "DRUM PANEL (0 off · 1 on) — sines + noise" -> "Drum panel: sines + noise"
    title = re.sub(r"\s*\([^)]*\)", "", raw).strip()
    title = re.sub(r"\s+[—–]\s+", ": ", title)
    def fix(w):
        core = w.strip(":,+")
        if any(c.isdigit() for c in w) or len(core) == 1:
            return w
        if core in ("FM", "LFO", "UK", "DJ", "MC"):
            return w                                  # acronyms such as FM, LFO
        return w.lower()
    words = [fix(w) for w in title.split()]
    for i, w in enumerate(words):                     # capitalise the first word that starts with a letter
        if w[:1].isalpha():
            words[i] = w[:1].upper() + w[1:]
            break
    return " ".join(words)


def extract(code):
    controls, section, part = [], "Global", None
    for line in code.splitlines():
        if line.lstrip().startswith("$:"):
            part = None
            if STATEMENT.match(line) and not section.lower().startswith(("lane", "synth", "euclid")):
                w = FIRST_WORD.search(line)
                part = SOUND_PART.get(w.group(1)) if w else None
        m = SECTION.match(line)
        if m and any(ch.isalpha() for ch in m.group(1)):
            section = _section_title(m.group(1))
            part = None
            continue
        body, comment = _split_comment(line)
        hits = list(SLIDER.finditer(body))
        if not hits:
            continue
        const = CONST.match(body)
        for idx, h in enumerate(hits):
            default, lo, hi = (_num(h.group(i)) for i in (1, 2, 3))
            step = _num(h.group(4)) if h.group(4) else None
            method = ""
            if const and idx == 0:
                label = const.group(1)
            else:
                method = _enclosing_method(body[: h.start()])
                label = f".{method}()" if method else "slider"
            note = comment if (len(hits) == 1 or idx == 0) else ""
            if not note:
                note = describe(label if const and idx == 0 else "", method, section, part)
            controls.append({
                "section": section,
                "label": label,
                "name": label if const and idx == 0 else HUMAN.get(method, method or ("Level" if "level" in note.lower() else "Value")),
                "kind": _kind(lo, hi, step),
                "default": default, "min": lo, "max": hi, "step": step,
                "note": note,
            })
    return controls


if __name__ == "__main__":
    import sys, pathlib
    for p in sys.argv[1:]:
        cs = extract(pathlib.Path(p).read_text(encoding="utf-8"))
        print(f"== {p}: {len(cs)} controls")
        for c in cs:
            print(f"  [{c['section']}] {c['label']:<18} {c['name']:<16} {c['kind']:<8} {c['default']} ({c['min']}..{c['max']})  {c['note'][:50]}")
