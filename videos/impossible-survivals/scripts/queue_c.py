"""Render each chapter as soon as all its sentences are voiced in voice C (one render at a time).
usage: python3 scripts/queue_c.py <scratch_dir>  ->  out/ch/<Comp>.mp4"""
import json, os, subprocess, sys, time
SC = sys.argv[1]; O = json.load(open("voice/ep1.wav.sents.json"))
CH = [("Hook", 0, 49.4), ("Ch7", 49.4, 143.0), ("Ch6", 143.0, 231.2), ("Ch5", 231.2, 314.6), ("Ch4", 314.6, 431.0),
      ("Ch3", 431.0, 531.0), ("Ch2", 531.0, 637.0), ("Ch1", 635.2, 718.1), ("Close", 718.1, 768.0)]
rng = {c: [i for i, s in enumerate(O) if s["start"] >= a - 0.3 and s["start"] < b - 0.3] for c, a, b in CH}
rng = {c: (r[0], r[-1] + 1 + (1 if r[-1] + 1 < len(O) else 0)) for c, r in rng.items()}  # include the next sentence's start
done = lambda c: all(os.path.exists(f"voice/ep1c-raw.wav.parts/{i:04d}.wav") for i in range(*rng[c]))
todo = [c for c, _, _ in CH if c not in sys.argv[2:] and not os.path.exists(f"out/ch/{c}.mp4") and not os.path.exists(f"out/ch/{c}.tmp.mp4") and not (c == "Ch7" and os.path.exists("out/ch/Ch7b.mp4"))]
print({c: rng[c] for c in todo}, flush=True)
while todo:
    ready = [c for c in todo if done(c)]
    busy = subprocess.run("pgrep -f '[r]emotion render'", shell=True, capture_output=True).stdout.strip()
    if not ready or busy: time.sleep(30); continue
    c = ready[0]; todo.remove(c)
    subprocess.run(["python3", "scripts/build_c.py"], check=True)
    b = f"{SC}/qb_{c}"; subprocess.run(f"rm -rf {b}; npx remotion bundle src/index.ts --out-dir {b} > /dev/null 2>&1", shell=True)
    print("render", c, time.strftime("%H:%M"), flush=True); t0 = time.time()
    if c == "Ch7":
        NW = json.load(open("voice/ep1c.wav.sents.json")); ko, kn = [0.0], [0.0]
        for x, y in zip(O, NW): ko += [x["start"], x["end"]]; kn += [y["start"], y["end"]]
        def m(t):
            for i in range(1, len(ko)):
                if t <= ko[i]: k = (t - ko[i - 1]) / max(1e-6, ko[i] - ko[i - 1]); return kn[i - 1] + k * (kn[i] - kn[i - 1])
        total = round((m(143.0) - m(49.4)) * 24)
        job = f"Ch7:{open(SC + '/ch7a_N').read().strip()}-{total - 1}:Ch7b"
    else: job = c
    subprocess.run([f"{SC}/rend.sh", b, job])
    print("finished", c, round((time.time() - t0) / 60, 1), "min", flush=True)
    subprocess.run(f"rm -rf {b}", shell=True)
