"""Word times for a voice file: faster-whisper small.en on the processor. usage: python3 -I words_tx.py <audio> <out.json>"""
import sys, json
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=1)
import subprocess, numpy as np
pcm = np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",sys.argv[1],"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout, np.float32)
segs, _ = m.transcribe(pcm, word_timestamps=True, beam_size=5)
out = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]
json.dump(out, open(sys.argv[2], "w")); print(" ".join(f"{w['w']}@{w['s']}" for w in out))
