# tone-match: match the long-term average spectrum (overall EQ) of src to ref. usage: match.py ref src out [strength]
import sys, numpy as np, librosa, soundfile as sf
from scipy.signal import firwin2, fftconvolve
ref, src, out = sys.argv[1:4]; k = float(sys.argv[4]) if len(sys.argv)>4 else 1.0
sr=44100
def ltas(y):
    S=np.abs(librosa.stft(y,n_fft=4096,hop_length=1024))**2
    e=S.sum(0); S=S[:,e>np.percentile(e,40)]
    return 10*np.log10(S.mean(1)+1e-12)
yr,_=librosa.load(ref,sr=sr); ys,_=librosa.load(src,sr=sr)
f=librosa.fft_frequencies(sr=sr,n_fft=4096)
d=ltas(yr)-ltas(ys)
# smooth over 1/3 octave
sm=np.zeros_like(d)
for i,fc in enumerate(f):
    if fc<20: continue
    m=(f>fc/2**(1/6))&(f<fc*2**(1/6)); sm[i]=d[m].mean()
sm[f<20]=sm[f>=20][0]
sm-=np.interp(1000,f,sm); sm=np.clip(sm*k,-9,9)
sm[f<50]=np.minimum(sm[f<50],-6)
h=firwin2(2049,f/(sr/2),10**(sm/20))
y=fftconvolve(ys,h,mode='same')
sf.write(out,y/np.max(np.abs(y))*0.9,sr)
