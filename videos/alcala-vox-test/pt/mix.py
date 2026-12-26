"""Sound for the Missed Signs Petito preview (pt/), same engine and rules as v8/mix.py: our voice + Freesound effects (CC0) + a quiet CC0 ambient bed.
Owner's mix rule: every effect ducks about 14 dB under the voice while it speaks and comes back up in the gaps;
the effects track sits about 24 LU under the voice overall. YouTube delivery: the final mix is -14 LUFS integrated with
true peaks at or below -1.5 dBTP (measured 4x oversampled), so YouTube neither turns it down hard nor clips it.
Every cue is placed by words: at("words") is when they are spoken (v8/voice.wav.words.json), S("line") when a line
starts (v8/voice.wav.sents.json), the same way src/V8.tsx times the pictures.
Run from videos/alcala-vox-test:  python3 -I pt/mix.py  -> pt/mix.wav (final) and pt/sfx_only.wav
"""
import json, re, subprocess, sys
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

SR = 48000
ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
D = f"{ROOT}/pt"
S1, S2, S3, S4, S5, S6 = (f"{ROOT}/sfx_src{x}/" for x in ("", "2", "3", "4", "5", "6"))

W = json.load(open(f"{D}/voice.wav.words.json"))
SENTS = json.load(open(f"{D}/voice.wav.sents.json"))
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
def n2w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else ONES[n % 10])
    if 1100 <= n < 2000 or n >= 2010: return n2w(n // 100) + ("hundred" if n % 100 == 0 else ("oh" + ONES[n % 100] if n % 100 < 10 else n2w(n % 100)))
    if 2000 <= n < 2010: return "twothousand" + ("" if n == 2000 else ONES[n - 2000])
    if n < 1000: return ONES[n // 100] + "hundred" + ("" if n % 100 == 0 else n2w(n % 100))
    return str(n)
# words as letters only, numbers spelled out (the word checker writes "1979", the script says "nineteen seventy-nine")
N = lambda s: re.sub(r"[^a-z]", "", re.sub(r"\d+", lambda m: n2w(int(m.group(0))), re.sub(r"(\d+)(st|nd|rd|th)\b", r"\1", re.sub(r"\bmr\b\.?", "mister", s.lower()))))
TOK = [(N(x["w"]), x["start"]) for x in W if N(x["w"])]
def sim(x, y):
    import difflib
    return difflib.SequenceMatcher(None, x, y).ratio()
def at(ph, after=0.0):
    """when these words are spoken; "a|b" tries each spelling; one near miss on a name ("Barcom") still counts"""
    for alt in ph.split("|"):
        ps = [N(p) for p in alt.split() if N(p)]
        for i in range(len(TOK)):
            if TOK[i][1] < after - 0.6: continue
            j, ok = i, True
            for p in ps:
                j0, acc = j, ""
                while len(acc) < len(p) and j < len(TOK): acc += TOK[j][0]; j += 1
                if acc != p:
                    if len(p) >= 4 and j0 < len(TOK) and TOK[j0][0][:1] == p[:1] and sim(TOK[j0][0], p) >= 0.7: j = j0 + 1; continue
                    ok = False; break
            if ok: return TOK[i][1]
    raise SystemExit(f"cue not found: {ph!r} after {after}")
NS = lambda s: re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", "", s.lower())).strip()
def S(lead, after=0.0):
    for x in SENTS:
        if x["start"] >= after - 0.01 and NS(x["text"]).startswith(NS(lead)): return x["start"]
    raise SystemExit(f"line not found: {lead!r}")
SC = lambda lead, after=0.0: S(lead, after) - 0.12  # the picture cuts 0.12 s before the line

def rd(path):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).copy()


P = f"{ROOT}/sfx_pt/"
F = {
    "shutter": S1 + "579876_Canon_A1_Camera_Shutter_wav.mp3", "pentax": P + "337226_pentax_me_shutter_01_wav.mp3", "stamp": S1 + "470710_traditional_stamp_wav.mp3",
    "thump": S1 + "683031_Thump_mp3.mp3", "marker": S1 + "321137_Sharpie_marker_drawing_circle_01_wav.mp3", "key": S1 + "380142_Computer_Keyboard_single_key_type_1_wav.mp3",
    "paper_drop": S2 + "406586_Picture_Drop_Heavy_Paper_Near_Mono.mp3", "whoosh": S2 + "802465_Stick_Whoosh_7_Soft_.mp3",
    "typing": S3 + "467188_Key_Strokes_wav.mp3", "projector": S3 + "569532_Super_8mm_Film_Camera_Rolling_and_Stop_w.mp3", "woosh2": S3 + "737238_Gritty_woosh.mp3",
    "birds": S3 + "555407_Birdsong_and_river_Avon_at_dawn.mp3", "car_away": S3 + "659547_Car_racing_away_1.mp3",
    "heart": S4 + "390425_249716_daandraait_slow_heartbeat_mezceli.mp3",
    "riser": S5 + "806664_BASIC_RISER_ONE.mp3", "impact": S5 + "749466_Sound_Design_Elements_Impact_SFX_PS_002.mp3", "impact2": S5 + "755054_Sound_Design_Elements_Impact_SFX_PS_017.mp3",
    "whoosh3": S5 + "812689_Sound_Design_Elements_Whoosh_SFX_052.mp3", "whoosh4": S5 + "812685_Sound_Design_Elements_Whoosh_SFX_048.mp3",
    "typewriter": S5 + "742884_Rythmic_next_gen_typewriter_sfx.mp3", "wind": S5 + "693461_wind4_wav.mp3", "low": S5 + "638265_TwoFortySixBase_wav.mp3",
    "leaves": P + "718900_footsteps_in_wet_leaves_ulu_sembawang_pa.mp3", "radio": P + "648463_Police_Chatter.mp3", "text": P + "422843_Reply1_wav.mp3",
    "dial": P + "800659_dial_tone2.mp3", "ring": P + "85344_phone02_j008b_wav.mp3", "van": P + "829147_VEHInt_Van_Interior_Start_Engine_Seat_Be.mp3",
    "crickets": P + "746365_Southern_Summer_Evening_Ambience_with_Cr.mp3", "glitch": P + "474209_Glitching_Vocal_Chop_m4a.mp3", "ui": P + "881018_Low_Hum_UI_Click_11.mp3",
    "blip": P + "220190_Blip_Pop.mp3", "sub": P + "802130_sub_drop.mp3", "heart2": P + "701100_Heartbeat_Loop_73_146_BPM_wav.mp3", "creak": P + "797993_tree_creak_3.mp3",
    "tape_stop": P + "832535_Film_Pause_Effect_Tape_Stop.mp3", "scan": P + "536801_Scanner_ogg.mp3", "impact3": P + "749465_Sound_Design_Elements_Impact_SFX_PS_001.mp3",
    "car15": P + "663280_car15_wav.mp3", "steps": P + "744710_Forest_footsteps_6x.mp3",
}
C = []
def cue(t, s, g=0, off=0.0, ln=None, fi=0.005, fo=0.04, loop=False): C.append((t, s, g, off, ln, fi, fo, loop))
def bed(a, b, s, g, fi=0.6, fo=0.8): cue(a, s, g, 0.0, b - a, fi, fo, True)
def card(t): cue(t - 0.35, "whoosh3", -8); cue(t, "impact2", -6)  # chapter cards land 1.3 s before their line

# ---------- cold open ----------
a = 0.0
bed(0.0, SC("Her name was"), "wind", -16, 1.2, 1.0)
[cue(0.1 + k * 0.06, "key", -14) for k in range(0, 18, 2)]
w = at("Wyoming"); cue(w - 0.05, "impact", -4); cue(w, "sub", -6)
a = SC("Search teams"); cue(a, "leaves", -10, 0.0, 4.0, 0.2, 0.8); bed(a, SC("And there, a few"), "radio", -22, 0.4, 0.5)
gt = at("Grand Teton", a); cue(gt - 0.15, "whoosh3", -8); cue(gt, "glitch", -16, 0.0, 0.3)
cue(at("Spread Creek", a), "ui", -6); cue(at("Spread Creek", a) + 0.2, "blip", -10)
a = SC("And there, a few"); cue(at("few weeks", a), "heart", -6, 0.0, 3.2, 0.1, 0.8); cue(at("find her", a) + 0.2, "sub", -4)
a = SC("Her name was"); cue(a + 0.05, "pentax", -4); cue(at("Twenty-two", a), "typing", -14, 0.0, 0.7)
a = SC("By then, millions"); m = at("millions", a)
[cue(m - 0.4 + k * 0.09, "key", -18 - k) for k in range(12)]
cue(m - 0.2, "whoosh4", -8); d = at("disappearance", a); cue(d + 0.2, "typing", -12, 0.0, 0.9)
[cue(d + 1.0 + k * 0.18, "blip", -16) for k in range(4)]
a = SC("Strangers were studying"); bed(a, SC("But here's what"), "projector", -16, 0.2, 0.3)
cue(at("frame by frame", a) + 0.2, "marker", -10, 0.0, 0.5); cue(at("clues", a), "typing", -14, 0.0, 0.6)
a = SC("But here's what"); cue(a, "tape_stop", -10); m = at("missed", a); cue(m - 0.02, "impact3", -6); cue(m + 0.25, "marker", -8, 0.0, 0.5)
a = SC("Before that day"); cue(at("signs", a) + 0.2, "marker", -10, 0.0, 0.5)
sv = at("Seven", a); cue(sv - 0.02, "impact", -4); [cue(sv + 0.25 + i * 0.09, "ui", -14) for i in range(7)]
a = SC("One was a phone"); cue(at("phone call", a), "ring", -14, 0.0, 0.8, 0.005, 0.3)
a = SC("One was caught"); cue(at("police camera", a), "shutter", -8)
a = SC("One was a fight"); cue(at("restaurant", a), "thump", -8)
a = SC("And one was a single"); cue(at("text message", a), "text", -8); cue(at("a name", a), "glitch", -14, 0.0, 0.4); cue(at("a name", a) + 0.1, "marker", -10, 0.0, 0.5)
cue(at("very wrong", a), "heart2", -12, 0.0, 2.0, 0.05, 0.6)
a = SC("People saw these"); cue(a, "paper_drop", -6); bed(a, SC("And still, nobody"), "radio", -24, 0.3, 0.4)
wr = at("wrote them down", a); cue(wr - 0.6, "typewriter", -14, 0.0, 2.2, 0.02, 0.3)
a = SC("And still, nobody"); bed(a, SC("So let's count"), "wind", -18, 0.4, 0.6)
a = SC("So let's count"); cue(a + 0.3, "whoosh", -10); [cue(a + 1.2 + i * 0.03, "ui", -18) for i in range(3)]
cue(at("one question", a), "key", -10); wh = at("Which sign", a); cue(wh - 1.4, "riser", -14, 0.0, 1.5, 0.3, 0.05); cue(at("caught", a) + 0.25, "impact2", -8)
# ---------- chapter 1 ----------
c1 = SC("Gabby grew up"); card(c1 - 1.3)
a = c1; cue(a + 0.1, "whoosh4", -10); cue(at("Long Island", a), "ui", -8)
a = SC("She was bright"); bed(a, SC("Her fianc"), "birds", -22, 0.6, 0.6); cue(a, "pentax", -6); cue(a + 0.4, "shutter", -8)
a = SC("She loved yoga"); [cue(at(k, a) - 0.15, "pentax", -8) for k in ("yoga", "painting", "outdoors")]
a = SC("Her fianc"); cue(a, "shutter", -6); cue(at("Brian", a) + 0.1, "marker", -10, 0.0, 0.5); cue(at("since school", a), "typing", -14, 0.0, 0.7)
a = SC("They were living"); bed(a, SC("And in the summer"), "birds", -20, 0.3, 0.5); cue(at("Northport|North Port", a), "typing", -14, 0.0, 0.6)
a = SC("And in the summer"); cue(at("set off", a) - 0.2, "van", -12, 1.0, 5.0, 0.3, 1.0); cue(a + 0.05, "whoosh4", -10)
a = SC("A white Ford"); cue(a, "car15", -14, 0.0, 1.5, 0.1, 0.5); cue(at("tiny home", a), "whoosh", -10); mo = at("months", a)
[cue(mo + k * 0.75, "pentax", -10) for k in range(4)]
a = SC("Gabby filmed"); cue(a, "blip", -10); [cue(at(k, a), "shutter", -10) for k in ("Sunrises", "Mountain roads", "two of them")]
a = SC("To anyone watching"); [cue(a + 0.4 + i * 0.22, "blip", -18) for i in range(9)]
a = SC("And that's the thing"); cue(at("warning signs", a), "impact3", -10); cue(at("warning signs", a), "glitch", -18, 0.0, 0.3); cue(at("never show", a), "sub", -8)
# ---------- sign one ----------
c2 = SC("August 12th"); card(c2 - 1.3)
a = c2; cue(a + 0.1, "whoosh4", -10); cue(at("Moab|Emoab|Utah", a), "ui", -8); cue(at("Moab|Emoab|Utah", a) + 0.15, "blip", -12)
a = SC("A man picks up"); n9 = at("nine|911", a); [cue(n9 - 0.05 + d, "key", -8) for d in (0, 0.35, 0.65)]
cue(n9 + 0.9, "ring", -12, 0.0, 1.6, 0.005, 0.4)
a = SC("He tells the dispatcher"); bed(a, SC("That's sign one"), "radio", -20, 0.3, 0.3)
[cue(at(k, a), "ui", -10) for k in ("a couple", "white van", "Florida plates")]
a = SC("And he says the man"); cue(at("slapping", a), "thump", -10); cue(at("ran up", a), "steps", -12, 0.0, 2.2, 0.05, 0.4)
cue(at("he hit her", a), "thump", -6); cue(at("drove off", a) - 0.1, "car_away", -10, 0.0, 2.5, 0.05, 1.2)
a = SC("That's sign one"); o1 = at("sign one", a); cue(o1 - 0.02, "impact", -2); cue(o1, "glitch", -12, 0.0, 0.3); cue(o1 + 0.3, "marker", -6, 0.0, 0.6)
cue(at("A stranger", a), "heart", -10, 0.0, 3.0, 0.1, 0.8); cue(at("made the call", a), "ring", -18, 0.0, 1.0, 0.01, 0.4)
a = SC("Remember him"); cue(a, "paper_drop", -6); cue(at("statement", a), "stamp", -2)
end = W[-1]["end"]; cue(end + 0.6, "low", -8, 0.0, 2.5, 0.01, 1.2); cue(end + 0.6, "impact2", -8)

def place(total):
    bus = np.zeros((int(total * SR), 2), np.float32)
    cache = {}
    for t, s, g, off, ln, fi, fo, loop in C:
        if s not in cache:
            y = rd(F[s]); pk = np.abs(y).max() + 1e-9
            act = y[np.abs(y).max(1) > pk * 0.03]
            rms = np.sqrt((act ** 2).mean()) if len(act) else pk
            cache[s] = y * (10 ** (-20 / 20) / rms)  # every sound to the same loudness first, then the cue's gain
        y = cache[s][int(off * SR):]
        n = int((ln if ln else len(y) / SR) * SR)
        if loop and len(y) < n:
            reps = int(np.ceil(n / len(y))) + 1; xf = int(min(0.3, len(y) / SR / 4) * SR)
            out = y.copy()
            for _ in range(reps):
                r = np.linspace(0, 1, xf)[:, None]
                out = np.concatenate([out[:-xf], out[-xf:] * (1 - r) + y[:xf] * r, y[xf:]])
            y = out
        y = y[:n].copy()
        a_, b_ = int(fi * SR), int(fo * SR)
        if a_ > 0: y[:a_] *= np.linspace(0, 1, min(a_, len(y)))[:, None]
        if b_ > 0: y[-b_:] *= np.linspace(1, 0, min(b_, len(y)))[:, None]
        y *= 10 ** (g / 20)
        i = max(0, int(t * SR)); j = min(len(bus), i + len(y))
        bus[i:j] += y[: j - i]
    return bus

def true_peak(path):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
    return i, tp

voice = rd(f"{D}/voice.wav")
# Owner's note (24 Dec 2026): the pictures felt slower than the voice, because each one started on its word and then took a
# quarter second to land. Fix: pictures and effects keep their times; the voice starts VOICE_DELAY later, so every picture is
# already in place when its word is heard (editors lead the picture by a few frames).
VOICE_DELAY = float(__import__("os").environ.get("VOICE_DELAY", "0.3"))
voice = np.concatenate([np.zeros((int(VOICE_DELAY * SR), 2), np.float32), voice])
TAIL = 3.2  # the end card
total = len(voice) / SR + TAIL
voice = np.concatenate([voice, np.zeros((int(TAIL * SR), 2), np.float32)])
fx = place(total + 0.1)[: len(voice)]
# duck under the voice: -14 dB while it speaks, fast down, slower back up
hop = SR // 100
v = voice.mean(1)
env = np.sqrt(np.convolve(v ** 2, np.ones(hop * 3) / (hop * 3), "same"))[::hop]
active = (20 * np.log10(env + 1e-9) > 20 * np.log10(env.max()) - 38).astype(float)
g = np.zeros_like(active); cur = 0.0
for k, a_ in enumerate(active):
    cur += (a_ - cur) * (0.5 if a_ > cur else 0.04)
    g[k] = cur
duck = 10 ** (-14 * g / 20)
duck = np.interp(np.arange(len(fx)) / hop, np.arange(len(duck)), duck).astype(np.float32)
fx *= duck[:, None]
meter = pyln.Meter(SR)
lv, lf = meter.integrated_loudness(voice), meter.integrated_loudness(fx)
fx *= 10 ** (((lv - 24) - lf) / 20)
MU = 0
if __import__("os").environ.get("MUSIC", "1") == "1": exec(open(f"{ROOT}/pt/bed.py").read())
mix = voice + fx + MU
end_i = int((total - 1.0) * SR); mix[end_i:] *= np.linspace(1, 0, len(mix) - end_i)[:, None]
fx_out = fx.copy()
# loudness: aim -14 LUFS, then a 4x-oversampled limiter keeps true peaks under -1.5 dBTP; repeat until both hold
gain_db = -14 - meter.integrated_loudness(mix)
for it in range(4):
    sf.write(f"{D}/mix_raw.wav", mix * 10 ** (gain_db / 20), SR, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/mix_raw.wav", "-af",
                    "aresample=192000,alimiter=limit=0.82:attack=1:release=60:level=false,aresample=48000",
                    "-c:a", "pcm_s24le", f"{D}/mix.wav"], check=True)
    I, TP = true_peak(f"{D}/mix.wav")
    print(f"pass {it + 1}: integrated {I:.2f} LUFS, true peak {TP:.2f} dBTP")
    if abs(I + 14) <= 0.2 and TP <= -1.5: break
    gain_db += -14 - I
sf.write(f"{D}/sfx_only.wav", fx_out * 10 ** (gain_db / 20), SR, subtype="FLOAT")
print(f"voice {lv:.1f} LUFS, effects {meter.integrated_loudness(fx):.1f} LUFS (target voice-24); {len(C)} cues; length {total:.2f}s")

