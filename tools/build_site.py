"""Build the GitHub Pages site in docs/ and refresh the track table in README.md.

    pip install markdown
    python tools/build_site.py

Sources: tools/tracks.json (titles, descriptions), tracks/*.js (code and
sliders), theory/sound-math.md (theory page), tools/site/ (CSS and JS).
"""
import base64
import html
import json
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import quote

import markdown

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from controls import extract  # noqa: E402

OUT = ROOT / "docs"
META = json.loads((ROOT / "tools" / "tracks.json").read_text(encoding="utf-8"))
SITE = META["site"]
REPO = SITE["repo"]
GH = f"https://github.com/{REPO}"
RAW = f"https://raw.githubusercontent.com/{REPO}/main"
FONTS = ("https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,400..900"
         "&family=Instrument+Sans:wght@400..700&family=JetBrains+Mono:wght@400;500;600&display=swap")
e = html.escape
NUM_PREFIX = re.compile(r"^[0-9]+[.]\s*")
CURRENT = ' aria-current="page"'


def toc_name(name):
    return e(NUM_PREFIX.sub("", name))


def strudel_link(code: str) -> str:
    """Same encoding as Strudel's code2hash(): base64 of UTF-8, URI-encoded."""
    return "https://strudel.cc/#" + quote(base64.b64encode(code.encode("utf-8")).decode("ascii"), safe="")


def highlight(code: str) -> str:
    """Tiny JS highlighter: comments, strings, and slider( calls."""
    out, i, n = [], 0, len(code)
    while i < n:
        ch = code[i]
        if code.startswith("//", i):
            j = code.find("\n", i)
            j = n if j == -1 else j
            out.append(f'<span class="c-cm">{e(code[i:j])}</span>')
            i = j
        elif ch in "\"'`":
            j = i + 1
            while j < n and code[j] != ch and code[j] != "\n":
                j += 2 if code[j] == "\\" else 1
            j = min(j + 1, n)
            out.append(f'<span class="c-str">{e(code[i:j])}</span>')
            i = j
        elif code.startswith("slider(", i) and (i == 0 or not (code[i - 1].isalnum() or code[i - 1] == "_")):
            out.append('<span class="c-sl">slider</span>(')
            i += len("slider(")
        else:
            out.append(e(ch))
            i += 1
    return "".join(out)


def wrap_tables(html):
    return html.replace("<table>", '<div class="table-scroll"><table>').replace("</table>", "</table></div>")


def page(title, body, depth=0, current=""):
    up = "../" * depth
    nav = [("index.html", "The set", "set"), ("practice.html", "Practice", "practice"), ("theory.html", "Sound notes", "theory"), ("handbook.html", "Handbook", "handbook")]
    links = "".join(
        f'<a href="{up}{h}"{CURRENT if key == current else ""}>{label}</a>'
        for h, label, key in nav
    ) + f'<a href="{GH}">GitHub</a>'
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(SITE['intro'])}">
<link rel="icon" href="{up}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTS}">
<link rel="stylesheet" href="{up}assets/style.css">
</head>
<body>
<div class="wrap">
<header class="bar"><a class="home" href="{up}index.html">{e(SITE['title'])}</a><nav aria-label="Main">{links}</nav></header>
<main>
{body}
</main>
<footer>
<p>Made by <a href="https://github.com/{REPO.split('/')[0]}">{e(REPO.split('/')[0])}</a> with <a href="https://strudel.cc">Strudel</a>. Code is MIT licensed: remix it, credit it.</p>
<p>Source, issues and raw files on <a href="{GH}">GitHub</a>.</p>
</footer>
</div>
<script src="{up}assets/site.js"></script>
</body>
</html>
"""


def overprint(text, cls="", tag="h1"):
    return (f'<{tag} class="overprint {cls}"><span class="ink">{e(text)}</span>'
            f'<span class="pink" aria-hidden="true">{e(text)}</span></{tag}>')


def range_text(c):
    if c["kind"] == "switch":
        return "off / on"
    if c["kind"] == "selector":
        return f"pick {c['min']}–{c['max']}"
    return f"{c['min']} – {c['max']}"


def kind_text(c):
    return {"switch": "switch", "selector": "selector", "knob": "knob"}[c["kind"]]


def prepare(t, folder):
    t["code"] = (ROOT / folder / t["file"]).read_text(encoding="utf-8")
    t["path"] = f"{folder}/{t['file']}"
    t["open"] = strudel_link(t["code"])
    t["controls"] = extract(t["code"])
    return t


def track_page(t, siblings, idx, outdir):
    sections, current = [], None
    for c in t["controls"]:
        if c["section"] != current:
            current = c["section"]
            sections.append((current, []))
        sections[-1][1].append(c)
    tables = []
    for name, cs in sections:
        trs = []
        for c in cs:
            label = f"<code>{e(c['label'])}</code>" if c["label"] == c["name"] else e(c["name"])
            what = e(c["note"]) if c["note"] else f'<span class="kind">{kind_text(c)}</span>'
            trs.append(f'<tr><td class="name">{label}</td><td>{what}</td>'
                       f'<td class="def">{c["default"]}</td><td class="range">{range_text(c)}</td></tr>')
        tables.append(f"<h3>{e(name)}</h3><div class=\"table-scroll\"><table>"
                      f'<colgroup><col class="c-name"><col><col class="c-def"><col class="c-range"></colgroup><thead><tr>'
                      f"<th scope=\"col\">Control</th><th scope=\"col\">What it does</th>"
                      f"<th scope=\"col\">Default</th><th scope=\"col\">Range</th></tr></thead>"
                      f"<tbody>{''.join(trs)}</tbody></table></div>")
    n_sw = sum(c["kind"] == "switch" for c in t["controls"])
    prev_t = siblings[idx - 1] if idx > 0 else None
    next_t = siblings[idx + 1] if idx + 1 < len(siblings) else None
    pager = '<nav class="pager" aria-label="More tracks">'
    if prev_t:
        pager += f'<a href="{prev_t["slug"]}.html"><span>Previous</span>{prev_t["num"]} {e(prev_t["title"])}</a>'
    if next_t:
        pager += f'<a class="next" href="{next_t["slug"]}.html"><span>Next</span>{next_t["num"]} {e(next_t["title"])}</a>'
    pager += "</nav>"
    club = f'<div><dt>Club</dt><dd>{e(t["club"])}</dd></div>' if t.get("club") else ""
    quote = f'<p class="quote">{e(t["quote"])}</p>' if t.get("quote") else ""
    body = f"""<div class="track-head">
{overprint(t['num'], 'bignum', 'p')}
<div><h1>{e(t['title'])}</h1><p class="style">{e(t['style'])}</p></div>
</div>
<dl class="specs">
{club}<div><dt>Tempo</dt><dd>{t['bpm']} BPM</dd></div>
<div><dt>Key</dt><dd>{e(t['key'])}</dd></div>
<div><dt>Sound sources</dt><dd>{e(t['sources'])}</dd></div>
<div><dt>Sliders</dt><dd>{len(t['controls'])}, of which {n_sw} switches</dd></div>
</dl>
<div class="actions">
<a class="btn" href="{t['open']}" target="_blank" rel="noopener">Open in Strudel</a>
<button class="btn quiet" type="button" data-copy="code-{t['slug']}">Copy code</button>
<a class="btn quiet" href="{RAW}/{t['path']}" download>Download {t['file']}</a>
<a class="btn quiet" href="{GH}/blob/main/{t['path']}">View on GitHub</a>
</div>
<section class="about" aria-labelledby="about">
<h2 id="about">About this track</h2>
{quote}<p class="summary">{e(t['summary'])}</p>
<p>{e(t['idea'])}</p>
</section>
<section class="controls" aria-labelledby="controls">
<h2 id="controls">Controls</h2>
<p class="blurb">Every slider in the code, in the order it appears. Names in capitals are the switches and selectors defined at the top of each section; the rest are the knobs inside the sound chains.</p>
{''.join(tables)}
</section>
<section aria-labelledby="code">
<div class="code-head"><h2 id="code">Code</h2>
<button class="btn quiet" type="button" data-copy="code-{t['slug']}">Copy code</button></div>
<pre class="code"><code id="code-{t['slug']}">{highlight(t['code'])}</code></pre>
</section>
{pager}"""
    (OUT / outdir / f"{t['slug']}.html").write_text(
        page(f"{t['num']} {t['title']} | {SITE['title']}", body, 1), encoding="utf-8")


def build():
    SET = META["set"]
    tracks = [prepare(t, "tracks") for t in META["tracks"]]
    for t in tracks:
        t["num"] = t["file"][:2]
    done = [prepare(t, "set") for t in SET["tracks"] if t.get("file")]

    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "tracks").mkdir(parents=True)
    (OUT / "set").mkdir()
    (OUT / "assets").mkdir()
    for f in ("style.css", "site.js"):
        shutil.copy(ROOT / "tools" / "site" / f, OUT / "assets" / f)
    (OUT / "assets" / "favicon.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
        '<circle cx="14" cy="15" r="10" fill="#1f2a5c"/>'
        '<circle cx="18" cy="17" r="10" fill="#ff3ea5" style="mix-blend-mode:multiply"/></svg>',
        encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")

    # ---------- theory ----------
    md = markdown.Markdown(extensions=["tables", "toc", "fenced_code"])
    theory_src = (ROOT / "theory" / "sound-math.md").read_text(encoding="utf-8")
    theory_html = wrap_tables(md.convert(theory_src))
    toc = [(tok["id"], tok["name"]) for tok in md.toc_tokens[0]["children"]] if md.toc_tokens else []

    how = """<section aria-labelledby="how">
<h2 id="how">How to play a track</h2>
<ol class="steps">
<li>Press <strong>Open in Strudel</strong>. The code loads in your browser, no install or account needed.</li>
<li>Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to start, and again after any edit. <kbd>Ctrl</kbd> + <kbd>.</kbd> stops it.</li>
<li>Drag the sliders while it plays. A 0/1 slider is a switch, 0 to N picks from a list, anything else is a knob.</li>
</ol>
</section>"""

    # ---------- home: the set ----------
    set_rows = []
    for t in SET["tracks"]:
        if t.get("file"):
            set_rows.append(f"""<li class="row">
<a class="num" href="set/{t['slug']}.html" aria-hidden="true" tabindex="-1">{t['num']}</a>
<div><h3><a href="set/{t['slug']}.html">{e(t['title'])}</a></h3><p>{e(t['summary'])}</p></div>
<dl class="facts"><div><dt>Tempo</dt><dd>{t['bpm']} BPM</dd></div><div><dt>Key</dt><dd>{e(t['key'])}</dd></div></dl>
<a class="btn" href="{t['open']}" target="_blank" rel="noopener">Open in Strudel</a>
</li>""")
        else:
            set_rows.append(f"""<li class="row pending">
<span class="num" aria-hidden="true">{t['num']}</span>
<div><h3>{e(t['title'])}</h3><p>{e(t['summary'])}</p></div>
<p class="status">In the making</p>
</li>""")
    topics = "".join(f'<li><a href="theory.html#{i}">{toc_name(name)}</a></li>'
                     for i, name in toc if not name.lower().startswith("myth"))
    home = f"""<div class="hero">
{overprint(SITE['title'])}
<p class="knob"><code>$: title.stretch(slider(<output data-stretch-out>100</output>, 50, 150))</code>
<input type="range" min="50" max="150" value="100" data-stretch aria-label="Stretch the title"></p>
<p class="lede">{e(SET['tagline'])}</p>
</div>
<section aria-labelledby="set">
<h2 id="set">{e(SET['title'])}</h2>
<p class="blurb">{e(SET['intro'])}</p>
<ol class="catalogue">{''.join(set_rows)}</ol>
</section>
{how}
<section aria-labelledby="practice" class="theory-cta">
<div>
<h2 id="practice">Practice</h2>
<p class="blurb">{len(tracks)} tracks from the road to the set: hard techno, tuning studies, UK garage, song-design experiments and two bass instruments. Each one is playable and fully commented.</p>
</div>
<a class="btn" href="practice.html">See the practice tracks</a>
</section>
<section aria-labelledby="theory" class="theory-cta">
<div>
<h2 id="theory">Sound notes</h2>
<p class="blurb">The math behind the tracks, computed rather than guessed: why some intervals sound smooth, how each waveform changes that, and how to use it in reverse for screeches, reese basses and wobbles.</p>
<ol class="topics">{topics}</ol>
</div>
<a class="btn" href="theory.html">Read the sound notes</a>
</section>
<section aria-labelledby="handbook" class="theory-cta">
<div>
<h2 id="handbook">Handbook for agents</h2>
<p class="blurb">Music theory, psychoacoustics, synthesis recipes, mixing numbers and the history of electronic music, written so any AI agent (or human) can produce in any DAW, synth or code tool. Includes a full Strudel reference.</p>
</div>
<a class="btn" href="handbook.html">Read the handbook</a>
</section>"""
    (OUT / "index.html").write_text(page(SITE["title"], home, 0, "set"), encoding="utf-8")

    # ---------- practice page ----------
    rows_by_group = []
    for g in META["groups"]:
        rows = []
        for t in (t for t in tracks if t["group"] == g["id"]):
            rows.append(f"""<li class="row">
<a class="num" href="tracks/{t['slug']}.html" aria-hidden="true" tabindex="-1">{t['num']}</a>
<div><h3><a href="tracks/{t['slug']}.html">{e(t['title'])}</a></h3><p>{e(t['summary'])}</p></div>
<dl class="facts"><div><dt>Tempo</dt><dd>{t['bpm']} BPM</dd></div><div><dt>Key</dt><dd>{e(t['key'])}</dd></div></dl>
<a class="btn" href="{t['open']}" target="_blank" rel="noopener">Open in Strudel</a>
</li>""")
        rows_by_group.append(f"""<section aria-labelledby="g-{g['id']}">
<h2 id="g-{g['id']}">{e(g['title'])}</h2>
<p class="blurb">{e(g['blurb'])}</p>
<ol class="catalogue">{''.join(rows)}</ol>
</section>""")
    practice = f"""<div class="page-head">
<h1>Practice</h1>
<p class="lede">{e(SITE['intro'])}</p>
</div>
{''.join(rows_by_group)}"""
    (OUT / "practice.html").write_text(page(f"Practice | {SITE['title']}", practice, 0, "practice"), encoding="utf-8")

    # ---------- track pages ----------
    for idx, t in enumerate(tracks):
        track_page(t, tracks, idx, "tracks")
    for idx, t in enumerate(done):
        track_page(t, done, idx, "set")

    # ---------- theory page ----------
    toc_html = "".join(f'<li><a href="#{i}">{toc_name(name)}</a></li>' for i, name in toc)
    theory_body = f"""<div class="theory-layout">
<article class="prose">{theory_html}</article>
<nav class="toc" aria-label="On this page"><p class="toc-title">On this page</p><ol>{toc_html}</ol></nav>
</div>"""
    (OUT / "theory.html").write_text(page(f"Sound notes | {SITE['title']}", theory_body, 0, "theory"), encoding="utf-8")

    # ---------- agent handbook + generated Strudel reference ----------
    links = {"(sound-math.md)": "(theory.html)", "(strudel-reference.md)": "(reference.html)", "(agent-handbook.md)": "(handbook.html)"}
    for src, out, title, key in [("agent-handbook.md", "handbook.html", "Handbook", "handbook"),
                                 ("strudel-reference.md", "reference.html", "Strudel reference", "handbook")]:
        text = (ROOT / "theory" / src).read_text(encoding="utf-8")
        for a, b in links.items():
            text = text.replace(a, b)
        hmd = markdown.Markdown(extensions=["tables", "toc", "fenced_code"])
        body_html = wrap_tables(hmd.convert(text))
        htoc = [(tok["id"], tok["name"]) for tok in hmd.toc_tokens[0]["children"]] if hmd.toc_tokens else []
        nav_html = "".join(f'<li><a href="#{i}">{e(n)}</a></li>' for i, n in htoc)
        side = f'<nav class="toc" aria-label="On this page"><p class="toc-title">On this page</p><ol class="plain">{nav_html}</ol></nav>' if htoc else ""
        (OUT / out).write_text(page(f"{title} | {SITE['title']}",
                                    f'<div class="theory-layout"><article class="prose">{body_html}</article>{side}</div>', 0, key),
                               encoding="utf-8")

    # ---------- README tables ----------
    readme = ROOT / "README.md"
    text = readme.read_text(encoding="utf-8")
    lines = ["| # | Club | BPM | Key | What it is | Play |", "|---|---|---|---|---|---|"]
    refs = []
    for t in SET["tracks"]:
        if t.get("file"):
            lines.append(f"| {t['num']} | [{t['title']}](set/{t['file']}) | {t['bpm']} | {t['key']} | "
                         f"{t['summary']} | [Open in Strudel][set-{t['num']}] |")
            refs.append(f"[set-{t['num']}]: {t['open']}")
        else:
            lines.append(f"| {t['num']} | {t['title']} | | | {t['summary']} | in the making |")
    block = "<!-- set:start -->\n" + "\n".join(lines) + ("\n\n" + "\n".join(refs) if refs else "") + "\n<!-- set:end -->"
    text = re.sub(r"<!-- set:start -->.*?<!-- set:end -->", lambda _: block, text, flags=re.S)
    lines = ["| # | Track | BPM | Key | What it is | Play |", "|---|---|---|---|---|---|"]
    refs = []
    for t in tracks:
        lines.append(f"| {t['num']} | [{t['title']}](tracks/{t['file']}) | {t['bpm']} | {t['key']} | "
                     f"{t['summary']} | [Open in Strudel][play-{t['num']}] |")
        refs.append(f"[play-{t['num']}]: {t['open']}")
    block = "<!-- tracks:start -->\n" + "\n".join(lines) + "\n\n" + "\n".join(refs) + "\n<!-- tracks:end -->"
    text = re.sub(r"<!-- tracks:start -->.*?<!-- tracks:end -->", lambda _: block, text, flags=re.S)
    readme.write_text(text, encoding="utf-8")

    print(f"Built {len(done)} set pages, {len(tracks)} practice pages, home, practice and theory into {OUT}")


if __name__ == "__main__":
    build()
