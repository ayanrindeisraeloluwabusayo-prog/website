"""Cut vertical Shorts (1080x1920, under 30 MB) from the finished episode: a hook title on top, the episode picture in the
middle, captions under it, the episode's own sound. usage: python3 scripts/shorts.py"""
import json, re, subprocess
from PIL import Image, ImageDraw, ImageFont
MASTER = "../../final/impossible-survivals-ep1.mp4"; OUT = "../../final"; TMP = "out/shorts"
FONT = "/home/user/website/.claude/skills/effects/fonts/Anton-Regular.ttf"
N = json.load(open("voice/ep1c.wav.sents.json"))
FIX = {"Kerp-keh": "Koepcke", "Bo-gen-holm": "Bågenholm", "Jass-con": "Jascon", "Oh-keh-neh": "Okene"}
RED, WHITE, CYAN, INK = (224, 38, 27), (241, 234, 216), (63, 224, 240), (10, 13, 13)
SHORTS = [  # name, first sentence, first sentence of the next chapter, two title lines (white, red), label
    ("juliane", 82, 109, "SHE FELL 10,000 FT", "AND LIVED", "#4 OF 7 IMPOSSIBLE SURVIVALS"),
    ("anna", 109, 136, "HER HEART STOPPED", "UNDER THE ICE", "#3 OF 7 IMPOSSIBLE SURVIVALS"),
    ("harrison", 136, 162, "TRAPPED UNDER THE SEA", "FOR 60 HOURS", "#2 OF 7 IMPOSSIBLE SURVIVALS"),
    ("tsutomu", 162, 183, "HE SURVIVED", "2 ATOMIC BOMBS", "#1 OF 7 IMPOSSIBLE SURVIVALS"),
]
subprocess.run(["mkdir", "-p", TMP])

def text_box(d, xy, s, size, fill, anchor="mm", stroke=10):
    f = ImageFont.truetype(FONT, size); x, y = xy
    d.text((x + 9, y + 9), s, font=f, fill=INK, anchor=anchor, stroke_width=stroke, stroke_fill=INK)
    d.text((x, y), s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=INK)

def fit(s, maxw, size):
    while ImageFont.truetype(FONT, size).getlength(s) > maxw: size -= 4
    return size

def overlay(path, l1, l2, label):
    im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONT, 44); w = f.getlength(label)
    d.rectangle([540 - w / 2 - 26, 150, 540 + w / 2 + 26, 222], fill=CYAN, outline=INK, width=6)
    d.text((540, 184), label, font=f, fill=INK, anchor="mm")
    text_box(d, (540, 320), l1, fit(l1, 980, 150), WHITE)
    text_box(d, (540, 460), l2, fit(l2, 980, 150), RED)
    f2 = ImageFont.truetype(FONT, 40); s = "FULL STORY ON THE CHANNEL"; w = f2.getlength(s)
    d.rectangle([540 - w / 2 - 22, 1690 - 34, 540 + w / 2 + 22, 1690 + 34], fill=RED, outline=INK, width=5)
    d.text((540, 1690), s, font=f2, fill=WHITE, anchor="mm")
    im.save(path)

def ass_time(t):
    h, r = divmod(max(0, t), 3600); m, s = divmod(r, 60); return f"{int(h)}:{int(m):02d}:{s:05.2f}"

def captions(path, a, b, t0):
    lines = []
    for s in N[a:b]:
        txt = s["text"]
        for k, v in FIX.items(): txt = txt.replace(k, v)
        words = txt.split(); chunks = [words[i:i + 3] for i in range(0, len(words), 3)]
        tot = sum(len(" ".join(c)) for c in chunks); t = s["start"]
        for c in chunks:
            dt = (s["end"] - s["start"]) * len(" ".join(c)) / tot
            lines.append(f"Dialogue: 0,{ass_time(t - t0)},{ass_time(t + dt - t0)},Cap,,0,0,0,,{' '.join(c).upper()}")
            t += dt
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Anton,92,&H00D8EAF1,&H00D8EAF1,&H000D0D0A,&H000D0D0A,0,0,0,0,100,100,1,0,1,8,6,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    open(path, "w").write(head + "\n".join(f"{l.replace(',Cap,,0,0,0,,', ',Cap,,0,0,0,,{\\pos(540,1500)}')}" for l in lines) + "\n")

for name, a, b, l1, l2, label in SHORTS:
    t0 = N[a]["start"] - 0.12; t1 = N[b]["start"] - 0.08; dur = t1 - t0
    overlay(f"{TMP}/{name}.png", l1, l2, label); captions(f"{TMP}/{name}.ass", a, b, t0)
    vb = int((28 * 8 * 1024 * 1024 / dur - 128000) * 0.97)  # aim for about 28 MB
    fc = ("[0:v]split[a][b];[a]scale=-2:1920,crop=1080:1920,boxblur=24:2,eq=brightness=-0.32[bg];"
          "[b]crop=1440:1080,scale=1080:810:flags=lanczos[fg];[bg][fg]overlay=0:580[v1];[v1][1:v]overlay=0:0[v2];"
          f"[v2]subtitles={TMP}/{name}.ass:fontsdir=/home/user/website/.claude/skills/effects/fonts[v]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t0:.3f}", "-t", f"{dur:.3f}", "-i", MASTER, "-i", f"{TMP}/{name}.png",
        "-filter_complex", fc, "-map", "[v]", "-map", "0:a", "-af", f"afade=t=out:st={dur - 0.4:.2f}:d=0.4",
        "-c:v", "libx264", "-preset", "medium", "-b:v", str(vb), "-maxrate", str(int(vb * 1.4)), "-bufsize", str(vb * 2),
        "-pix_fmt", "yuv420p", "-r", "24", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
        f"{OUT}/impossible-survivals-short-{name}.mp4"], check=True)
    print(name, round(dur, 1), "s", flush=True)
