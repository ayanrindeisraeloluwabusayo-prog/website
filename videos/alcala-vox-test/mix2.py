"""Voice + sound effects for the Alcala MIX sample (src/Mix.tsx). Owner's rules: no music; effects only on visible actions, ducked about 14 dB
under the voice while it speaks and about 24 LU quieter overall; final -14 LUFS.
usage: python3 -I mix.py <out.wav>   (run from this folder)"""
import os, subprocess, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else "out/mix.wav"
TMP = "/tmp/claude-0/s/133595503573/scratchpad"
DUR = 67.6
S = "sfx_src/"
TV_ON, STATIC, SHUTTER, MARKER, MARKER2 = S + "881761_CRT_TV_Turn_On.mp3", S + "881756_TV_Static_Burst.mp3", S + "579876_Canon_A1_Camera_Shutter_wav.mp3", S + "321137_Sharpie_marker_drawing_circle_01_wav.mp3", S + "687127_Drawing_circles_by_pen_m4a.mp3"
STAMP, THUMP, KEY, KEY2, CLICK = S + "470710_traditional_stamp_wav.mp3", S + "683031_Thump_mp3.mp3", S + "380142_Computer_Keyboard_single_key_type_1_wav.mp3", S + "380143_Computer_Keyboard_single_key_type_7_spac.mp3", S + "410359_Torch_Click_1.mp3"
REWIND, WHOOSH = S + "832279_tape_rewind_imitation.mp3", S + "485277_Wooden_Stick_Swing_1_2.mp3"

S2 = "sfx_src2/"
TACK, PICDROP, SWITCH, APPLAUSE, SOFTW, KODAK = S2 + "446634_ThumbTack.mp3", S2 + "406586_Picture_Drop_Heavy_Paper_Near_Mono.mp3", S2 + "886834_Big_Switch_Off_with_Hum.mp3", S2 + "455580_lightapplause_mp3.mp3", S2 + "802465_Stick_Whoosh_7_Soft_.mp3", S2 + "579881_Kodak_Box_620_Camera_Shutter_wav.mp3"
# (file, start second, gain)
cues = [(THUMP, 0.22, 0.9), (TV_ON, 3.30, 1.0), (SOFTW, 4.02, 0.8), (PICDROP, 4.18, 0.6), (TACK, 4.34, 0.5), (TACK, 6.02, 0.5), (TACK, 6.16, 0.45),
        (TACK, 6.30, 0.5), (SOFTW, 6.55, 0.5), (MARKER2, 7.18, 0.8), (SOFTW, 7.62, 0.7), (SHUTTER, 13.34, 1.0), (APPLAUSE, 14.8, 0.5),
        (STAMP, 14.86, 0.9), (STATIC, 15.98, 0.9), (THUMP, 21.34, 1.4), (APPLAUSE, 22.3, 0.45), (CLICK, 23.4, 0.8), (THUMP, 24.94, 0.9),
        (STATIC, 25.86, 0.9), (PICDROP, 26.0, 0.4), (KEY, 27.62, 0.7), (KEY2, 27.78, 0.7), (KEY, 27.92, 0.7), (CLICK, 28.76, 0.7),
        (SOFTW, 29.56, 0.6), (PICDROP, 31.0, 0.6), (STAMP, 31.94, 0.8), (SOFTW, 33.12, 0.6), (TACK, 33.3, 0.6), (SOFTW, 37.06, 0.6),
        (PICDROP, 37.1, 0.6), (TACK, 38.5, 0.5), (SOFTW, 40.04, 0.6), (KODAK, 40.25, 0.9), (TACK, 40.5, 0.5), (SOFTW, 42.04, 0.5),
        (PICDROP, 42.3, 0.4), (MARKER, 43.18, 1.1), (WHOOSH, 43.5, 0.8), (SWITCH, 44.92, 1.3), (THUMP, 48.72, 1.5), (SOFTW, 49.75, 0.5),
        (PICDROP, 54.28, 0.5), (SOFTW, 55.1, 0.6), (STAMP, 55.4, 0.7), (STAMP, 56.66, 1.0), (STAMP, 56.92, 1.0), (STAMP, 57.26, 1.0),
        (SOFTW, 58.1, 0.6), (REWIND, 60.2, 0.9), (WHOOSH, 60.3, 0.8), (SOFTW, 61.5, 0.5), (PICDROP, 61.66, 0.7), (PICDROP, 62.54, 0.7),
        (PICDROP, 63.44, 0.7), (TACK, 61.8, 0.4), (TACK, 62.68, 0.4), (TACK, 63.58, 0.4), (CLICK, 64.14, 0.5), (SOFTW, 65.3, 0.5)]
# typewriter keys under the typed cards
for k, at in enumerate([33.7, 33.85, 34.0, 34.2, 34.56, 34.7, 34.9, 35.1, 35.3, 38.72, 38.9, 39.1, 39.3, 42.72, 42.85, 43.0, 43.15, 43.3]):
    cues.append((KEY if k % 2 else KEY2, at, 0.45))

def run(args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)

run(["-i", "voice/sample.wav", "-af", f"apad=whole_dur={DUR},atrim=0:{DUR},highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000",
     "-ac", "2", f"{TMP}/alc2_voice.wav"])
ins, chains = [], []
for i, (f, at, g) in enumerate(cues):
    ins += ["-i", f]
    ms = int(at * 1000)
    chains.append(f"[{i}]aresample=48000,aformat=channel_layouts=stereo,volume={g},adelay={ms}|{ms}[s{i}]")
mixin = "".join(f"[s{i}]" for i in range(len(cues)))
def lufs(path):
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([l for l in r.splitlines() if "I:" in l][-1].split()[1])
fc = ";".join(chains) + f";{mixin}amix=inputs={len(cues)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR},aresample=48000"
run([*ins, "-filter_complex", fc, "-ac", "2", f"{TMP}/alc2_sfx_raw.wav"])
# plain gain (loudnorm misreads short, sparse hits): bring the effects to -40 LUFS, 24 LU under the -16 voice
run(["-i", f"{TMP}/alc2_sfx_raw.wav", "-af", f"volume={-40 - lufs(f'{TMP}/alc2_sfx_raw.wav'):.2f}dB,alimiter=limit=0.35:level=0", f"{TMP}/alc2_sfx.wav"])
print("effects:", lufs(f"{TMP}/alc2_sfx.wav"), "LUFS")
os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
run(["-i", f"{TMP}/alc2_voice.wav", "-i", f"{TMP}/alc2_sfx.wav", "-filter_complex",
     "[0]asplit[v][sc];[1][sc]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=350:makeup=1[d];[v][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=9,aresample=48000", OUT])
r = subprocess.run(["ffmpeg", "-v", "info", "-i", OUT, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
print([l.strip() for l in r.splitlines() if "I:" in l][-1])
