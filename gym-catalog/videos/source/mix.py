import json,sys,glob,numpy as np,soundfile as sf,librosa,subprocess
d=sys.argv[1];m=json.load(open(d+'.meta.json'));B,D,L,snd=m['B'],m['DUR'],m['L'],m['snd'];sr=48000;n=int(D*sr);v=np.zeros(n);x=np.zeros(n)
for i,b in enumerate(B):
    a,_=librosa.load(f'../voice/{d}{i}.wav',sr=sr);p=int(b*sr);a=a[:n-p];v[p:p+len(a)]+=a
S={k:librosa.load(glob.glob(f'../voice/sfx/{q}*')[0],sr=sr)[0] for k,q in dict(tap='876010',sw='878248',big='449645',pop='878254',drop='868240').items()}
S={k:a/np.abs(a).max() for k,a in S.items()}
def put(k,t,g):
    p=int(max(0,t)*sr);a=S[k][:max(0,n-p)];x[p:p+len(a)]+=a*g
for k in m['KEY']: put('sw' if k.get('drag') else 'tap',k['t'],.5)
put('drop',B[3]+.6,.5);put('sw',B[5]+.8,.5);put('pop',snd+2.1,.5);put('drop',snd+2.8,.4);put('sw',B[L-2],.6);put('pop',B[L-2]+.35,.4);put('big',B[L]+.2,.45);put('tap',B[L]+2.65,.6)
env=librosa.feature.rms(y=v,frame_length=4096,hop_length=1024)[0];on=np.interp(np.arange(n),np.arange(len(env))*1024,(env>.01).astype(float));k=int(.12*sr);on=np.convolve(on,np.ones(k)/k,'same')
x*=10**(-14*np.clip(on,0,1)/20)
import re
def lufs(a):
    sf.write('/tmp/claude-0/s/106676953195/scratchpad/film/_'+d+'.wav',a,sr);o=subprocess.run(['ffmpeg','-hide_banner','-i','_'+d+'.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1])
v*=10**((-14-lufs(v))/20);g=(-38-lufs(x));x*=10**(g/20);y=v+x
y=np.tanh(y/.89)*.89 if np.abs(y).max()>.89 else y
sf.write(d+'.wav',y,sr);print(d,'mix',lufs(y),'peak',np.abs(y).max(),'sfx',lufs(x))
