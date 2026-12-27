"""Join the rendered chapters with the full mix into the final long-form file (+ a 720p phone copy).
usage: python3 scripts/assemble.py <scratch_dir>"""
import json, subprocess, sys
SC = sys.argv[1]; O = json.load(open("voice/ep1.wav.sents.json")); N = json.load(open("voice/ep1c.wav.sents.json"))
ko, kn = [0.0], [0.0]
for x, y in zip(O, N): ko += [x["start"], x["end"]]; kn += [y["start"], y["end"]]
def m(t):
    for i in range(1, len(ko)):
        if t <= ko[i]: k = (t - ko[i - 1]) / max(1e-6, ko[i] - ko[i - 1]); return kn[i - 1] + k * (kn[i] - kn[i - 1])
    return kn[-1] + (t - ko[-1])
def frames(f): return int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip().strip(","))
n2 = round((m(635.2) - m(531.0)) * 24)
print("Ch2 frames", frames("out/ch/Ch2.mp4"), "-> keep", n2, flush=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "out/ch/Ch2.mp4", "-frames:v", str(n2), "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuvj420p", "out/ch/Ch2cut.mp4"], check=True)
parts = ["Hook", "Ch7a", "Ch7b", "Ch6", "Ch5", "Ch4", "Ch3", "Ch2cut", "Ch1", "Close"]
tot = 0
for p in parts: f = frames(f"out/ch/{p}.mp4"); tot += f; print(p, f, round(tot / 24, 2), flush=True)
# join by decoding every chapter (concat filter): joining with stream copy froze the re-encoded Ch2cut part on 27 Dec 2026
ins = sum((["-i", f"out/ch/{p}.mp4"] for p in parts), [])
fc = "".join(f"[{i}:v]settb=1/24,setpts=N/24/TB[v{i}];" for i in range(len(parts))) + "".join(f"[v{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=1:a=0[v]"
subprocess.run(["ffmpeg", "-y", "-v", "error"] + ins + ["-filter_complex", fc, "-map", "[v]", "-c:v", "libx264", "-crf", "12", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", "24", "out/ep-video.mp4"], check=True)
out = "../../final/impossible-survivals-ep1.mp4"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "out/ep-video.mp4", "-i", "out/ep-mix.wav", "-map", "0:v", "-map", "1:a",
    "-vf", "scale=1920:1080:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-b:v", "8M", "-maxrate", "10M", "-bufsize", "16M",
    "-pix_fmt", "yuv420p", "-r", "24", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "out/ep-video.mp4", "-i", "out/ep-mix.wav", "-map", "0:v", "-map", "1:a",
    "-vf", "scale=1920:1080:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-b:v", "4.3M", "-maxrate", "5M", "-bufsize", "8M",
    "-pix_fmt", "yuv420p", "-r", "24", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
    "../../final/impossible-survivals-ep1-YOUTUBE-1080p.mp4"], check=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", out, "-vf", "scale=1280:720:flags=lanczos", "-c:v", "libx264", "-preset", "medium",
    "-b:v", "2.6M", "-maxrate", "3.2M", "-bufsize", "5M", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
    "../../final/impossible-survivals-ep1-720p.mp4"], check=True)
print("DONE", flush=True)
