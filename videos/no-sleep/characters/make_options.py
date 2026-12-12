"""Draw the "You" character options (SVG) and a comparison sheet (PNG via the pre-installed Playwright/Chromium).
usage: python3 make_options.py  -> options/*.svg, you-options.html, you-options.png
Each option is drawn in three moods used by the sleep video: normal, tired, shocked."""
import os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "options"); os.makedirs(OUT, exist_ok=True)
INK, PAPER, NAVY, WHITE = "#1d1b26", "#f4efe4", "#2b3a8f", "#ffffff"
SW = 7  # outline width


def limb(x1, y1, x2, y2, fill, w=26):
    """A thick limb with an outline: dark wide stroke under a coloured narrower one."""
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="{w + 2 * SW - 2}" stroke-linecap="round"/>'
            f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{fill}" stroke-width="{w}" stroke-linecap="round"/>')


def mouth(cx, cy, mood, s=1.0, col=INK):
    if mood == "normal":
        return f'<path d="M{cx-14*s},{cy} Q{cx},{cy+12*s} {cx+14*s},{cy}" fill="none" stroke="{col}" stroke-width="{SW-1}" stroke-linecap="round"/>'
    if mood == "tired":
        return f'<path d="M{cx-13*s},{cy+5} Q{cx},{cy-3*s} {cx+13*s},{cy+5}" fill="none" stroke="{col}" stroke-width="{SW-1}" stroke-linecap="round"/>'
    return f'<ellipse cx="{cx}" cy="{cy+4}" rx="{10*s}" ry="{14*s}" fill="{col}"/>'


def big_eyes(cx, cy, gap, r, mood, lid, pupil=0.42, col=INK):
    """White eyes with pupils. Tired: heavy lids + bags. Shocked: wider eyes, tiny pupils, raised brows."""
    out = ""
    for x in (cx - gap, cx + gap):
        rr = r * (1.15 if mood == "shocked" else 1.0)
        pr = rr * (0.22 if mood == "shocked" else pupil)
        out += f'<ellipse cx="{x}" cy="{cy}" rx="{rr}" ry="{rr*1.12}" fill="{WHITE}" stroke="{col}" stroke-width="{SW-2}"/>'
        out += f'<circle cx="{x}" cy="{cy + (4 if mood == "tired" else 0)}" r="{pr}" fill="{col}"/>'
        if mood == "tired":
            out += (f'<path d="M{x-rr-3},{cy+2} A{rr+3},{rr*1.12+3} 0 0 1 {x+rr+3},{cy+2} Z" fill="{lid}" stroke="{col}" stroke-width="{SW-2}"/>'
                    f'<path d="M{x-rr*0.8},{cy+rr*1.35} Q{x},{cy+rr*1.75} {x+rr*0.8},{cy+rr*1.35}" fill="none" stroke="{col}" stroke-width="3" opacity=".55"/>')
        if mood == "shocked":
            out += f'<path d="M{x-rr*0.8},{cy-rr*1.65} Q{x},{cy-rr*2.05} {x+rr*0.8},{cy-rr*1.65}" fill="none" stroke="{col}" stroke-width="{SW-1}" stroke-linecap="round"/>'
        else:
            tilt = 6 if mood == "tired" else 0
            sgn = -1 if x < cx else 1
            out += (f'<path d="M{x-rr*0.8},{cy-rr*1.45 - tilt*sgn} L{x+rr*0.8},{cy-rr*1.45 + tilt*sgn}" fill="none" stroke="{col}" '
                    f'stroke-width="{SW-1}" stroke-linecap="round"/>')
    return out


def dot_eyes(cx, cy, gap, mood, col=INK):
    out = ""
    for x in (cx - gap, cx + gap):
        if mood == "normal":
            out += f'<circle cx="{x}" cy="{cy}" r="9" fill="{col}"/><circle cx="{x+3}" cy="{cy-3}" r="2.6" fill="{WHITE}"/>'
        elif mood == "tired":
            out += (f'<path d="M{x-12},{cy} Q{x},{cy+7} {x+12},{cy}" fill="none" stroke="{col}" stroke-width="{SW-1}" stroke-linecap="round"/>'
                    f'<path d="M{x-10},{cy+15} Q{x},{cy+21} {x+10},{cy+15}" fill="none" stroke="{col}" stroke-width="3" opacity=".5"/>')
        else:
            out += (f'<circle cx="{x}" cy="{cy}" r="15" fill="{WHITE}" stroke="{col}" stroke-width="{SW-2}"/><circle cx="{x}" cy="{cy}" r="4" fill="{col}"/>'
                    f'<path d="M{x-12},{cy-28} Q{x},{cy-36} {x+12},{cy-28}" fill="none" stroke="{col}" stroke-width="{SW-1}" stroke-linecap="round"/>')
    return out


def sweat(x, y, mood):
    if mood != "shocked": return ""
    return f'<path d="M{x},{y} Q{x+11},{y+20} {x},{y+26} Q{x-11},{y+20} {x},{y} Z" fill="#9fd3f0" stroke="{INK}" stroke-width="4"/>'


def zz(x, y, mood):
    if mood != "tired": return ""
    return (f'<text x="{x}" y="{y}" font-family="Arial Black,Arial" font-weight="900" font-size="30" fill="{NAVY}">z</text>'
            f'<text x="{x+22}" y="{y-24}" font-family="Arial Black,Arial" font-weight="900" font-size="22" fill="{NAVY}">z</text>')


# ------------------------------------------------------------------ the options
def opt_a(mood):
    """A: Bean. Head and body are one soft bean; pyjama bottom half in the accent colour."""
    skin = "#f2c39b"
    bean = "M150,40 C232,40 246,125 241,205 C236,300 218,352 150,352 C82,352 64,300 59,205 C54,125 68,40 150,40 Z"
    return (limb(82, 236, 46, 286, skin, 20) + limb(218, 236, 254, 286, skin, 20) +
            limb(122, 340, 118, 384, NAVY, 22) + limb(178, 340, 182, 384, NAVY, 22) +
            f'<clipPath id="ba{mood}"><path d="{bean}"/></clipPath>'
            f'<path d="{bean}" fill="{skin}"/><rect x="40" y="222" width="220" height="140" fill="{NAVY}" clip-path="url(#ba{mood})"/>'
            f'<circle cx="150" cy="272" r="6" fill="{PAPER}" clip-path="url(#ba{mood})"/><circle cx="150" cy="304" r="6" fill="{PAPER}"/>'
            f'<path d="{bean}" fill="none" stroke="{INK}" stroke-width="{SW}"/>' +
            dot_eyes(150, 138, 30, mood) + mouth(150, 176, mood) + sweat(222, 110, mood) + zz(226, 70, mood))


def opt_b(mood):
    """B: Round head + hoodie. A classic explainer person: big round head, ears, short hair, navy hoodie."""
    skin, hair = "#c98b62", "#2a1d17"
    return (limb(112, 222, 78, 300, NAVY) + limb(188, 222, 222, 300, NAVY) +
            limb(130, 318, 126, 380, "#4a4a58") + limb(170, 318, 174, 380, "#4a4a58") +
            f'<ellipse cx="120" cy="388" rx="22" ry="11" fill="{INK}"/><ellipse cx="180" cy="388" rx="22" ry="11" fill="{INK}"/>'
            f'<rect x="96" y="196" width="108" height="132" rx="42" fill="{NAVY}" stroke="{INK}" stroke-width="{SW}"/>'
            f'<path d="M130,200 L150,238 L170,200" fill="none" stroke="{PAPER}" stroke-width="5" stroke-linecap="round"/>'
            f'<circle cx="82" cy="122" r="15" fill="{skin}" stroke="{INK}" stroke-width="{SW}"/><circle cx="218" cy="122" r="15" fill="{skin}" stroke="{INK}" stroke-width="{SW}"/>'
            f'<circle cx="150" cy="118" r="72" fill="{skin}" stroke="{INK}" stroke-width="{SW}"/>'
            f'<path d="M80,108 C82,46 128,36 152,40 C196,42 222,66 220,108 C206,84 186,74 160,76 C140,92 104,98 80,108 Z" fill="{hair}" stroke="{INK}" stroke-width="{SW}" stroke-linejoin="round"/>'
            + big_eyes(150, 128, 26, 15, mood, skin) + mouth(150, 168, mood) + sweat(206, 96, mood) + zz(226, 60, mood))


def opt_c(mood):
    """C: Capsule head, big eyes, stick limbs. The most expressive face, good for psychology close-ups."""
    skin = "#e9b38b"
    return (f'<line x1="118" y1="236" x2="78" y2="300" stroke="{INK}" stroke-width="{SW+1}" stroke-linecap="round"/>'
            f'<line x1="182" y1="236" x2="222" y2="300" stroke="{INK}" stroke-width="{SW+1}" stroke-linecap="round"/>'
            f'<line x1="134" y1="318" x2="128" y2="384" stroke="{INK}" stroke-width="{SW+1}" stroke-linecap="round"/>'
            f'<line x1="166" y1="318" x2="172" y2="384" stroke="{INK}" stroke-width="{SW+1}" stroke-linecap="round"/>'
            f'<path d="M116,222 L184,222 L200,322 L100,322 Z" fill="{NAVY}" stroke="{INK}" stroke-width="{SW}" stroke-linejoin="round"/>'
            f'<rect x="82" y="34" width="136" height="186" rx="68" fill="{skin}" stroke="{INK}" stroke-width="{SW}"/>'
            f'<path d="M96,70 C112,30 188,30 204,70 C186,58 168,56 150,64 C134,56 112,58 96,70 Z" fill="{INK}"/>'
            + big_eyes(150, 118, 30, 22, mood, skin, pupil=0.5) + mouth(150, 178, mood, 1.1) + sweat(214, 100, mood) + zz(228, 60, mood))


def opt_d(mood):
    """D: Soft square head, dark brown skin, white tee with a navy stripe. Bold and geometric."""
    skin, hair = "#7b4a2e", "#14100e"
    return (limb(108, 230, 76, 300, skin, 22) + limb(192, 230, 224, 300, skin, 22) +
            limb(130, 322, 128, 382, "#3b3f52", 24) + limb(170, 322, 172, 382, "#3b3f52", 24) +
            f'<rect x="98" y="206" width="104" height="124" rx="20" fill="{WHITE}" stroke="{INK}" stroke-width="{SW}"/>'
            f'<rect x="101" y="254" width="98" height="22" fill="{NAVY}"/>'
            f'<rect x="84" y="50" width="132" height="150" rx="42" fill="{skin}" stroke="{INK}" stroke-width="{SW}"/>'
            f'<path d="M84,104 L84,84 C84,62 102,46 126,46 L176,46 C200,46 216,62 216,84 L216,100 C200,90 186,84 170,84 L110,86 C100,90 92,96 84,104 Z" '
            f'fill="{hair}" stroke="{INK}" stroke-width="{SW}" stroke-linejoin="round"/>'
            + big_eyes(150, 130, 28, 14, mood, skin) + mouth(150, 172, mood, col="#1a0f0a") + sweat(204, 92, mood) + zz(224, 58, mood))


def opt_e(mood):
    """E: Navy silhouette with white eyes. No skin colour, age or gender, so any viewer can be "You"."""
    col = NAVY
    return (f'<line x1="112" y1="236" x2="74" y2="300" stroke="{col}" stroke-width="26" stroke-linecap="round"/>'
            f'<line x1="188" y1="236" x2="226" y2="300" stroke="{col}" stroke-width="26" stroke-linecap="round"/>'
            f'<line x1="132" y1="320" x2="128" y2="384" stroke="{col}" stroke-width="28" stroke-linecap="round"/>'
            f'<line x1="168" y1="320" x2="172" y2="384" stroke="{col}" stroke-width="28" stroke-linecap="round"/>'
            f'<rect x="100" y="200" width="100" height="130" rx="46" fill="{col}"/>'
            f'<circle cx="150" cy="120" r="76" fill="{col}"/>'
            + big_eyes(150, 118, 28, 19, mood, col, pupil=0.45, col=INK).replace(f'stroke="{INK}" stroke-width="{SW-2}"', 'stroke="none"')
            + mouth(150, 166, mood, col=WHITE) + sweat(214, 92, mood) + zz(230, 56, mood))


OPTIONS = [
    ("A", "Bean", "Head and body in one soft shape, in pyjamas. Cute, very simple to animate.", opt_a),
    ("B", "Round head + hoodie", "The classic explainer person. Clear hands and feet for actions.", opt_b),
    ("C", "Capsule head, big eyes", "Biggest, most readable face. Best for emotions and close-ups.", opt_c),
    ("D", "Soft square, bold", "Geometric and graphic; a Nigerian-looking 'You'.", opt_d),
    ("E", "Silhouette", "No skin colour, age or gender: anyone watching can be 'You'.", opt_e),
]
MOODS = ["normal", "tired", "shocked"]


def svg(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400">'
            f'<g stroke-linejoin="round">{body}</g></svg>')


cells = ""
for key, name, note, fn in OPTIONS:
    row = f'<div class="label"><div class="k">{key}</div><div class="n">{name}</div><div class="t">{note}</div></div>'
    for m in MOODS:
        s = svg(fn(m)); open(os.path.join(OUT, f"you-{key}-{m}.svg"), "w").write(s)
        row += f'<div class="cell">{s}<div class="m">{m}</div></div>'
    cells += f'<div class="row">{row}</div>'

html = f"""<!doctype html><html><head><meta charset="utf-8"><title>You character options</title><style>
body{{margin:0;background:{PAPER};font-family:Georgia,serif;color:{INK}}}
h1{{font-size:34px;margin:28px 36px 4px}} p.sub{{margin:0 36px 18px;font-size:17px;opacity:.75}}
.row{{display:grid;grid-template-columns:270px repeat(3,230px);align-items:center;margin:0 24px;border-top:2px solid #e2dacb}}
.label{{padding:0 14px}} .k{{font:900 46px Arial Black,Arial;color:{NAVY}}} .n{{font-size:22px;font-weight:bold;margin:2px 0 6px}}
.t{{font-size:15px;line-height:1.35;opacity:.8}} .cell{{text-align:center}} .cell svg{{width:200px;height:267px}}
.m{{font:13px Arial;letter-spacing:2px;text-transform:uppercase;opacity:.6;margin:-4px 0 12px}}
</style></head><body><h1>"You": character options</h1>
<p class="sub">Each in the three moods the sleep video needs. Colours, skin tone and clothes can be mixed between options.</p>
{cells}</body></html>"""
open(os.path.join(HERE, "you-options.html"), "w").write(html)
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1010,height:800}},deviceScaleFactor:2}});
await p.goto('file://{HERE}/you-options.html');await p.screenshot({{path:'{HERE}/you-options.png',fullPage:true}});await b.close();}})();"""
subprocess.run(["node", "-e", js], check=True)
print("done")
