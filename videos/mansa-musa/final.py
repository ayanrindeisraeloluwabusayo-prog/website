"""Final mix and delivery encode.

Takes out/mix.wav (voice + sound effects, from render.py), out/music.wav (from music.py) and out/video.mp4.
The music sits well under the voice and dips further whenever the narrator speaks (simple ducking from the
voice's own loudness), then the whole mix is levelled to -14 LUFS (YouTube's playback level).
Video: H.264 High, 1920x1080, 30 fps, ~8 Mb/s two-pass (YouTube's recommended 1080p rate). Audio: AAC 256 kb/s.

Usage: python3 final.py  -> final/mansa-musa.mp4
"""
import os, subprocess, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out"); FIN = os.path.join(HERE, "final"); os.makedirs(FIN, exist_ok=True)
SR = 44100
MUSIC_UNDER_VOICE_DB = -19     # music level while the narrator speaks, relative to the voice
MUSIC_IN_GAPS_DB = -12         # music level in pauses


def read(path):
    w = wave.open(path); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return x.reshape(-1, w.getnchannels())


def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


if __name__ == "__main__":
    vo_fx = read(f"{OUT}/mix.wav")[:, 0]
    mus = read(f"{OUT}/music.wav")
    n = len(vo_fx); mus = np.pad(mus, ((0, max(0, n - len(mus))), (0, 0)))[:n]

    # voice activity envelope (20 ms windows), smoothed: quick to duck, slow to come back
    win = int(0.02 * SR); m = n // win
    e = np.sqrt(np.mean(vo_fx[:m * win].reshape(m, win) ** 2, 1))
    speaking = (20 * np.log10(e + 1e-9) > -40).astype(np.float32)
    g = np.zeros(m, np.float32); cur = 0.0
    for i in range(m):
        tgt = speaking[i]
        cur += (tgt - cur) * (0.35 if tgt > cur else 0.025)     # ~60 ms attack, ~800 ms release
        g[i] = cur
    g = np.repeat(g, win); g = np.pad(g, (0, n - len(g)), mode="edge")

    voice_db = rms_db(vo_fx[np.repeat(speaking, win)[:n] > 0.5]) if speaking.any() else -20
    music_db = rms_db(mus.mean(1))
    under = 10 ** ((voice_db + MUSIC_UNDER_VOICE_DB - music_db) / 20)
    gaps = 10 ** ((voice_db + MUSIC_IN_GAPS_DB - music_db) / 20)
    mg = gaps + (under - gaps) * g
    mix = np.stack([vo_fx, vo_fx], 1) * 0.92 + mus * mg[:, None]
    mix /= max(1.0, np.abs(mix).max() / 0.98)
    with wave.open(f"{OUT}/final_mix.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    print(f"voice {voice_db:.1f} dB, music under {voice_db + MUSIC_UNDER_VOICE_DB:.1f} / gaps {voice_db + MUSIC_IN_GAPS_DB:.1f}")

    # level to -14 LUFS, true peak -1 dB
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/final_mix.wav", "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-ar", "48000",
                    f"{OUT}/final_mix_ln.wav"], check=True)

    vid = f"{OUT}/video.mp4"; dst = f"{FIN}/mansa-musa.mp4"; plog = f"{OUT}/x264pass"
    common = ["-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-b:v", "8M", "-maxrate", "12M", "-bufsize", "16M",
              "-pix_fmt", "yuv420p", "-r", "30", "-g", "60", "-bf", "2", "-passlogfile", plog]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid] + common + ["-pass", "1", "-an", "-f", "null", "/dev/null"], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", f"{OUT}/final_mix_ln.wav"] + common +
                   ["-pass", "2", "-c:a", "aac", "-b:a", "256k", "-map", "0:v", "-map", "1:a", "-shortest", "-movflags", "+faststart", dst],
                   check=True)
    print("wrote", dst, round(os.path.getsize(dst) / 1e6, 1), "MB")
