# usage: shape.py in.wav out.wav median range_factor formant_ratio
import sys, parselmouth
from parselmouth.praat import call
src, out, med, rng, fmt = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
s = parselmouth.Sound(src)
r = call(s, "Change gender", 60, 300, fmt, med, rng, 1.0)
r.save(out, "WAV")
