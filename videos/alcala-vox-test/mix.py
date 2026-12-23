"""Voice + sound effects for the Alcala sample. Owner's rules: no music; effects only on visible actions, ducked about 14 dB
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

# (file, start second, gain)
cues = [(TV_ON, 3.30, 1.0), (KEY, 10.80, 0.8), (KEY2, 11.94, 0.8), (SHUTTER, 13.34, 1.2), (MARKER, 14.86, 1.2),
        (STATIC, 16.0, 0.9), (THUMP, 21.34, 1.4), (CLICK, 23.4, 1.0), (STAMP, 24.94, 1.3), (STATIC, 25.86, 0.9),
        (WHOOSH, 29.5, 0.8), (WHOOSH, 31.0, 0.7), (WHOOSH, 34.35, 0.7), (MARKER2, 40.2, 1.0), (MARKER, 41.0, 1.1),
        (WHOOSH, 41.95, 0.8), (CLICK, 45.28, 1.1), (THUMP, 48.72, 1.5), (KEY, 56.66, 0.8), (KEY2, 56.92, 0.8),
        (KEY, 57.26, 0.8), (REWIND, 60.2, 0.9), (STATIC, 60.22, 0.6), (WHOOSH, 61.62, 0.7), (WHOOSH, 62.5, 0.7), (WHOOSH, 63.4, 0.7)]
# a few typewriter keys under the typed lines
for k, at in enumerate([16.3, 16.45, 16.62, 16.8, 17.0, 17.2, 42.72, 42.85, 43.0, 43.15, 43.4, 43.6]):
    cues.append((KEY if k % 2 else KEY2, at, 0.5))

def run(args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)

run(["-i", "voice/sample.wav", "-af", f"apad=whole_dur={DUR},atrim=0:{DUR},highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000",
     "-ac", "2", f"{TMP}/alc_voice.wav"])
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
run([*ins, "-filter_complex", fc, "-ac", "2", f"{TMP}/alc_sfx_raw.wav"])
# plain gain (loudnorm misreads short, sparse hits): bring the effects to -40 LUFS, 24 LU under the -16 voice
run(["-i", f"{TMP}/alc_sfx_raw.wav", "-af", f"volume={-40 - lufs(f'{TMP}/alc_sfx_raw.wav'):.2f}dB,alimiter=limit=0.35:level=0", f"{TMP}/alc_sfx.wav"])
print("effects:", lufs(f"{TMP}/alc_sfx.wav"), "LUFS")
os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
run(["-i", f"{TMP}/alc_voice.wav", "-i", f"{TMP}/alc_sfx.wav", "-filter_complex",
     "[0]asplit[v][sc];[1][sc]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=350:makeup=1[d];[v][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=9,aresample=48000", OUT])
r = subprocess.run(["ffmpeg", "-v", "info", "-i", OUT, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
print([l.strip() for l in r.splitlines() if "I:" in l][-1])
