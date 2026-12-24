"""Sound for the 8-minute video: our voice + Freesound effects (CC0), no music.
Owner's mix rule: every effect ducks about 14 dB under the voice while it speaks and comes back up in the gaps;
the effects track sits about 24 LU under the voice overall. YouTube delivery: the final mix is -14 LUFS integrated with
true peaks at or below -1.5 dBTP (measured 4x oversampled), so YouTube neither turns it down hard nor clips it.
Every cue is placed by words: at("words") is when they are spoken (full8/voice.wav.words.json), S("line") when a line
starts (full8/voice.wav.sents.json), the same way src/F8.tsx times the pictures.
Run from videos/alcala-vox-test:  python3 -I full8/mix.py  -> full8/mix.wav (final) and full8/sfx_only.wav
"""
import json, re, subprocess, sys
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

SR = 48000
ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
D = f"{ROOT}/full8"
S1, S2, S3, S4 = (f"{ROOT}/sfx_src{x}/" for x in ("", "2", "3", "4"))

W = json.load(open(f"{D}/voice.wav.words.json"))
SENTS = json.load(open(f"{D}/voice.wav.sents.json"))
N = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
TOK = [(N(x["w"]), x["start"]) for x in W if N(x["w"])]
def at(ph, after=0.0):
    ps = [N(p) for p in ph.split() if N(p)]
    for i in range(len(TOK)):
        if TOK[i][1] < after - 0.6: continue
        j, ok = i, True
        for p in ps:
            acc = ""
            while len(acc) < len(p) and j < len(TOK): acc += TOK[j][0]; j += 1
            if acc != p: ok = False; break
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

F = {
    "tv_on": S1 + "881761_CRT_TV_Turn_On.mp3", "static": S1 + "881756_TV_Static_Burst.mp3", "shutter": S1 + "579876_Canon_A1_Camera_Shutter_wav.mp3",
    "kodak": S1 + "579881_Kodak_Box_620_Camera_Shutter_wav.mp3", "stamp": S1 + "470710_traditional_stamp_wav.mp3", "thump": S1 + "683031_Thump_mp3.mp3",
    "marker": S1 + "321137_Sharpie_marker_drawing_circle_01_wav.mp3", "key": S1 + "380142_Computer_Keyboard_single_key_type_1_wav.mp3",
    "click": S1 + "410359_Torch_Click_1.mp3", "soft": S1 + "843664_StuffedCreatureFur5.mp3",
    "applause": S2 + "333387_Applause_1_wav.mp3", "paper_drop": S2 + "406586_Picture_Drop_Heavy_Paper_Near_Mono.mp3", "tack": S2 + "446634_ThumbTack.mp3",
    "whoosh": S2 + "802465_Stick_Whoosh_7_Soft_.mp3", "switch_off": S2 + "886834_Big_Switch_Off_with_Hum.mp3",
    "murmur": S3 + "333415_Murmur_2_wav.mp3", "laugh": S3 + "242238_LongStockLaughter1_wav.mp3", "idle": S3 + "772236_Old_big_Toyota_car_idle.mp3",
    "door_close": S3 + "437039_Car_door_close.mp3", "door_open": S3 + "123020_cardooropen_2_wav.mp3", "typing": S3 + "467188_Key_Strokes_wav.mp3",
    "projector": S3 + "569532_Super_8mm_Film_Camera_Rolling_and_Stop_w.mp3", "rewind": S3 + "613353_16_REWIND_LOOP_wav.mp3", "woosh2": S3 + "737238_Gritty_woosh.mp3",
    "hum": S3 + "395223_substation1_wav.mp3", "gavel": S3 + "80448_LowerCrunchyHammerGavel_WAV.mp3", "traffic": S3 + "212197_120308_Manhattan59th01_wav.mp3",
    "car_arrive": S3 + "447974_S04_08_Car_arrive_wav.mp3", "paper": S3 + "551680_Thick_Hard_Hand_Paper_01_wav.mp3", "room": S3 + "457043_Busy_Room_Ambience_Small_crowd_People_ta.mp3",
    "car_away": S3 + "659547_Car_racing_away_1.mp3", "cell_door": S3 + "613498_Prison_Cell_Door_sound_effect_mp3.mp3", "gate": S3 + "530061_Gates_of_Hell_2_Gate_Slam_2_.mp3",
    "chime": S3 + "686265_Door_chime_bell_single_old_Ford_GM_and_o.mp3", "birds": S3 + "555407_Birdsong_and_river_Avon_at_dawn.mp3", "scribble": S3 + "761658_Pencil_Scribble_20_.mp3",
    "power": S3 + "683185_Power_Up.mp3",
    "siren": S4 + "469363_Distant_Ambulance_Siren.mp3", "waves": S4 + "517945_Ocean_gentle_waves_on_beach_fizzing_bubb.mp3",
    "pencil": S4 + "632477_Pencil_writing_on_paper_4_strokes_.mp3", "heart": S4 + "390425_249716_daandraait_slow_heartbeat_mezceli.mp3",
    "metal_door": S4 + "483225_R18_37_Sliding_Metal_Door_Closes_wav.mp3", "kids": S4 + "479845_R29_45_Group_of_Children_Playing_wav.mp3",
}

# (time, sound, gain dB, offset into file, length or None, fade in, fade out, loop)
C = []
def cue(t, s, g=0, off=0.0, ln=None, fi=0.005, fo=0.04, loop=False): C.append((t, s, g, off, ln, fi, fo, loop))
def bed(a, b, s, g, fi=0.6, fo=0.8): cue(a, s, g, 0.0, b - a, fi, fo, True)
def gavel(t, g=-4): cue(t - 0.9, "gavel", g, 0.0, 1.5, 0.005, 0.3)   # first hit is 0.9 s into the file
def cell(t, g=-2): cue(t - 0.65, "cell_door", g, 1.2, 2.6, 0.05, 0.6)  # slam lands 0.65 s into this cut

# ---------- cold open ----------
onT, sepT = at("is on"), at("September 1978")
cue(onT - 0.05, "tv_on", 2); cue(onT + 0.2, "static", -8, 0.2, 0.4)
cue(sepT - 0.1, "whoosh", -6)
bed(sepT + 0.3, SC("And then she makes"), "murmur", -14, 0.5, 0.4)
a = SC("A young woman is"); cue(a, "thump", -10); cue(at("young woman") + 0.1, "paper", -12)
m = at("three men"); [cue(m + d, "tack", -10) for d in (0, 0.18, 0.36)]
cue(at("cheeky questions"), "scribble", -8)
cue(at("laugh", 13) + 0.1, "laugh", -3, 0.15, 2.4, 0.08, 0.8)
ch = at("her choice"); cue(ch - 0.3, "click", -6)
one = at("bachelor number one", 15); cue(one - 0.05, "thump", -4); cue(one, "paper_drop", -10)
a = SC("He's handsome"); bed(a, SC("And what nobody"), "murmur", -16)
cue(at("photographer", a) + 0.05, "shutter", 0); cue(at("photographer", a) + 0.7, "applause", -5, 0.0, 2.4, 0.15, 1.0)
a = SC("And what nobody"); cue(a - 0.02, "static", -12, 0.3, 0.16)
bed(a, SC("And there he was"), "hum", -22, 1.5, 0.6)
for k in ("not her", "not the host", "not the people"): cue(at(k, a), "key", -12)
cue(at("man she just", a) - 0.08, "click", -6)
cue(at("five women", 33) - 0.05, "thump", 0)
a = SC("His face had been"); cue(a + 0.1, "paper_drop", -8); cue(at("FBI", a) + 0.9, "stamp", -2)
cell(at("prison", a)); cue(at("twice", a), "gate", -6, 0.0, 1.8, 0.005, 0.5)
a = SC("And there he was"); bed(a, SC("It would take"), "murmur", -16, 0.3, 0.3)
cue(at("national television", a), "whoosh", -8); cue(at("completely free", a) + 0.45, "thump", -4)
a = SC("It would take"); tr = at("three trials", a)
for d in (0, 0.22, 0.44): cue(tr + d, "stamp", -4)
cue(at("40 years", a) - 0.2, "marker", -8, 0.0, 1.0)
cue(at("for good", a), "thump", -10)
a = SC("And the strangest"); bed(a, SC("We'll get there"), "room", -18, 0.4, 0.6)
gavel(at("2010", a), -6)
asks = at("asking himself", a); [cue(asks + d, "key", -14) for d in (0, 0.5, 1.0, 1.5, 2.0)]
a = SC("We'll get there"); cue(a - 0.02, "static", -12, 0.0, 0.25)
back = at("go back", a); cue(back, "rewind", -6, 0.0, 0.9, 0.02, 0.2)
for k in ("little girl", "passing car", "stranger who"): cue(at(k, a), "kodak", -6)

# chapter cards: a film-projector roll under each title
CHAPTERS = ["Los Angeles, September 1968", "He ran to New York", "Tali's family had moved", "Back in Los Angeles", "On The Dating Game",
            "June 1979", "In 1980", "2010", "That same year"]
for lead in CHAPTERS:
    c = S(lead, 60); cue(c - 1.2, "projector", -12, 0.0, 1.9, 0.15, 0.5)

# ---------- 1: the driver ----------
a1 = SC("Los Angeles, September 1968", 60); e1 = SC("Officers forced")
bed(a1, e1, "birds", -16, 1.2, 1.0); bed(a1, e1, "traffic", -26, 1.5, 1.0)
a = SC("Rodney Alcala is twenty"); cue(a, "whoosh", -8); cue(a + 0.1, "paper", -10); cue(a + 0.3, "typing", -14, 0.0, 1.0, 0.02, 0.2)
cue(at("25", a), "typing", -14, 1.0, 0.5, 0.02, 0.1); cue(at("fine arts", a), "typing", -14, 0.4, 1.4, 0.02, 0.2)
cue(at("camera", a) + 0.05, "shutter", -2)
a = SC("One morning on Sunset")
arrive, inCar, leave = at("pulls up beside", a), at("gets into his car", a) + 0.4, at("followed them", a)
blueIn, follow = at("One driver saw", a) - 0.3, leave + 0.5
cue(arrive - 2.6, "car_arrive", -6, 1.4, 4.4, 0.8, 1.2)
bed(arrive + 0.9, leave + 0.4, "idle", -14, 1.0, 0.6)
cue(at("Sunset Boulevard", a), "tack", -14)
cue(inCar - 0.2, "door_open", -4); cue(inCar - 0.05, "chime", -16, 0.0, 0.9); cue(inCar + 0.95, "door_close", -2)
cue(blueIn, "car_arrive", -10, 2.0, 2.4, 0.6, 0.8)
cue(leave, "car_away", -2, 0.0, 4.5, 0.6, 1.6)
cue(at("called the police", a), "stamp", -2)
a = SC("Officers forced"); bed(a, SC("And while they were"), "siren", -12, 0.8, 1.0)
cue(at("but alive", a), "thump", -10)
a = SC("And while they were"); cue(at("back door", a) - 0.2, "door_open", -8, 0.0, 1.2, 0.01, 0.4)
cue(S("Gone", a), "woosh2", -8)

# ---------- 2: two names ----------
a = SC("He ran to New York"); cue(a + 0.1, "paper", -12); cue(a + 0.4, "tack", -12); cue(at("New York and", a), "marker", -10, 0.0, 0.8)
nyu = at("University's", a); cue(nyu, "paper", -10); cue(nyu + 0.1, "typing", -14, 0.0, 1.4, 0.02, 0.2)
cue(at("as John", a), "paper_drop", -8)
a = SC("In the summer of 1971"); e = SC("But the people who")
bed(a, e, "birds", -18, 0.8, 0.8); bed(a + 0.6, e, "kids", -22, 1.2, 0.8)
cue(at("Now he called", a) - 0.2, "paper_drop", -10); cue(at("one letter", a), "click", -6)
a = SC("But the people who"); bed(a, SC("In August 1971"), "hum", -24, 0.8, 0.4)
cue(at("on the wall", a) - 0.3, "paper", -10); cue(at("their counselor", a), "thump", -4)
a = SC("In August 1971"); cue(at("arrested", a), "stamp", 0); cell(at("arrested", a) + 0.1, -10)
cue(at("three years", a), "thump", -6)

# ---------- 3: the deal ----------
a = SC("Tali's family had moved"); cue(a, "paper", -10); cue(a + 0.3, "typing", -14, 0.0, 0.8, 0.02, 0.2)
cue(at("Mexico", a) - 0.2, "typing", -14, 0.6, 1.0, 0.02, 0.2); cue(at("let her testify", a), "stamp", -2)
cue(at("no attempted", a), "marker", -6, 0.0, 0.6)
deal = at("made a deal", a); cue(deal, "paper_drop", -6); cue(at("lesser charge", a), "typing", -14, 0.2, 1.0, 0.02, 0.2)
cue(at("parole board", a), "stamp", -2)
a = SC("Within weeks"); cell(at("sent back", a), -4)
cue(at("released again", a), "whoosh", -8); cue(at("with permission", a) - 0.2, "paper_drop", -10)
ny = at("travel to New York", a); cue(ny, "typing", -14, 0.0, 1.0, 0.02, 0.2); cue(ny + 1.0, "stamp", -2)
a = SC("That July, in New York"); bed(a, SC("Back in Los Angeles", 200), "hum", -26, 1.0, 1.0)
cue(at("plead guilty", a), "pencil", -10)

# ---------- 4: the photographer ----------
a = SC("Back in Los Angeles", 200); cue(a, "paper_drop", -10)
cue(at("registered sex offender", a), "stamp", -2); cue(at("typesetter", a), "typing", -14, 0.0, 1.2, 0.02, 0.2)
cue(at("nobody checked", a), "thump", -6)
a = SC("In his spare time"); ph = at("fashion photographer", a)
for d in (0, 0.5, 0.8): cue(ph + d, "shutter", -4)
a = SC("Between November 1977"); bed(a, SC("That's five"), "hum", -26, 1.0, 0.5)
a = SC("That's five"); cue(a + 0.25, "thump", -4)
tv = at("television studio", a); cue(tv - 0.2, "whoosh", -8); bed(tv - 0.2, SC("On The Dating Game"), "murmur", -16, 0.3, 0.2)

# ---------- 5: Bachelor Number One ----------
a = SC("On The Dating Game"); bed(a, SC("And then the cameras"), "murmur", -16, 0.2, 0.3)
cue(at("Cheryl Bradshaw", a) - 0.2, "whoosh", -10); cue(at("she picked", a) + 0.4, "applause", -6, 0.0, 1.8, 0.1, 0.8)
a = SC("And then the cameras"); cue(a + 0.75, "switch_off", -2)
a = SC("She said no"); cue(a + 0.08, "thump", -2)
cue(at("just a feeling", a), "heart", -16, 0.0, 2.6, 0.3, 1.0)
a = SC("In 2024"); cue(a, "projector", -14, 0.0, 4.0, 0.3, 1.0)
a = SC("Think about it")
for k in ("a wanted poster", "prison twice", "five women dead"): cue(at(k, a), "key", -10)
beam = at("beamed into homes", a); cue(beam - 0.4, "tv_on", -6); bed(beam, SC("And he wasn't"), "hum", -24, 0.5, 0.5)
a = SC("And he wasn't"); cue(a + 0.3, "soft", -12)

# ---------- 6: the borrowed bike ----------
a = SC("June 1979"); cue(a, "whoosh", -10); cue(at("through a window", a), "metal_door", -18, 0.0, 1.5, 0.05, 0.5)
cue(at("his blood", a), "paper_drop", -10)
a = SC("Six days later"); e = SC("She never got there")
bed(a, e, "waves", -14, 1.0, 1.0); bed(a, e, "birds", -24, 1.0, 1.0)
cue(at("a man with a camera", a) + 1.4, "shutter", -6); cue(at("a man with a camera", a) + 1.8, "shutter", -8)
cue(at("borrowed a friend's bike", a), "whoosh", -12)
a = SC("She never got there"); cue(a, "heart", -16, 0.0, 3.0, 0.4, 1.4)
a = SC("A police sketch"); cue(a + 0.2, "scribble", -6); cue(a + 1.2, "pencil", -10)
cue(at("parole officer", a), "stamp", -2)
cue(at("storage locker", a), "metal_door", -6)
ph = at("hundreds of photographs", a); [cue(ph + d, "tack", -14) for d in (0, 0.18, 0.36, 0.54, 0.72)]
cue(at("gold ball earrings", a) - 0.3, "paper_drop", -10); cue(at("gold ball earrings", a) + 0.2, "click", -8)
a = SC("In July 1979"); cue(at("arrested for murder", a), "stamp", 0); cell(at("arrested for murder", a) + 0.15, -8)

# ---------- 7: three trials ----------
a = SC("In 1980", 300)
gavel(at("in 1980", a) - 0.1 + 0.3, -6); cue(at("in 1984", a) + 0.3, "marker", -8, 0.0, 0.6)
gavel(at("in 1986", a) + 0.2, -6); cue(at("in 2003", a) + 0.3, "marker", -8, 0.0, 0.6)
cue(at("thrown out again", a), "thump", -4)
a = SC("Robin's family had heard"); bed(a, SC("And while the lawyers"), "hum", -26, 0.8, 0.5)
a = SC("And while the lawyers"); cue(at("DNA linked", a) - 0.3, "power", -10)
dna = at("DNA linked", a)
for k in ("Jill", "Georgia", "Charlotte", "and Jill"): cue(at(k, dna), "key", -12)
a = SC("So the third trial"); cue(at("about five", a) + 0.3, "thump", -4)

# ---------- 8: the trial ----------
a = SC("2010", 370); bed(a, SC("On February 25th"), "room", -20, 0.5, 0.6)
gavel(a + 0.3, -6)
cue(at("dating game clip", a), "tv_on", -8)
asks, ans, qa0 = at("asks the questions", a), at("answers them as himself", a), at("question answer", a)
for x in (asks, ans, qa0, qa0 + 0.5, qa0 + 1.0, qa0 + 1.5, qa0 + 2.0, qa0 + 2.5): cue(x, "key", -14)
cue(asks + 0.4, "typing", -16, 0.0, 1.0, 0.02, 0.2)
a = SC("On February 25th"); g = at("guilty of all five", a); gavel(g, -2)
for i in range(5): cue(g + 0.5 + i * 0.12, "tack", -14)
a = SC("And at sentencing"); bed(a, SC("He was sentenced to death"), "room", -24, 0.5, 0.5)
cue(at("stood up to speak", a), "soft", -10)
a = SC("He was sentenced to death"); gavel(at("death", a), -4)
th = at("the third time", a); [cue(th + i * 0.2, "tack", -12) for i in range(3)]

# ---------- 9: the photographs ----------
a = SC("That same year"); rel = at("more than 100", a)
for i in range(12): cue(rel - 0.4 + i * 0.1, "tack", -16)
cue(rel + 1.4, "kodak", -10)
idt = at("21 women", a); cue(idt, "whoosh", -10); cue(at("alive", idt), "thump", -10)
a = SC("In 2012"); cue(a, "paper", -10); cue(a + 0.5, "typing", -14, 0.0, 1.0, 0.02, 0.2)
cue(at("in 2013", a), "paper", -10); cue(at("Christine", a), "typing", -14, 0.4, 1.2, 0.02, 0.2)
cue(at("Wyoming charged", a), "stamp", -2); cue(at("never stood trial", a), "stamp", -4)
a = SC("On July 24th"); cue(a, "typing", -16, 0.0, 1.0, 0.02, 0.2)
sev = at("seven murders", a); [cue(sev + i * 0.08, "key", -14) for i in range(7)]
cue(at("there were more", a) - 0.6, "heart", -18, 0.0, 2.4, 0.3, 1.0)

# ---------- close ----------
a = SC("Go back to that studio"); cue(a - 0.02, "static", -12, 0.0, 0.2)
lst = at("a wanted poster didn't", a); bed(a, lst + 0.3, "murmur", -18, 0.4, 0.6)
for k in ("a wanted poster didn't", "prison didn't", "national television didn't"): cue(at(k, a) + 0.6, "marker", -8, 0.0, 0.5)
a = SC("But two people did"); cue(at("a driver who saw", a), "kodak", -8); cue(at("and a woman who", a), "kodak", -8)
cue(at("said no", at("and a woman who", a)), "stamp", -2)
a = SC("So if someone ever"); bed(a, SC("And tell me in the"), "hum", -26, 0.8, 0.5)
a = SC("And tell me in the"); cue(a + 0.1, "whoosh", -10)
end = at("gone on the date", a) + 0.3
cue(end + 0.85, "click", -4)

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
total = len(voice) / SR + 2.0  # the video runs 2 s past the last word (the end card)
voice = np.concatenate([voice, np.zeros((int(2.0 * SR), 2), np.float32)])
fx = place(total)[: len(voice)]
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
mix = voice + fx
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
