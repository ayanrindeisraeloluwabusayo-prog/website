# voice + sound for the Recut tour. Drums play only in the hype look (0-10 s) and the short recap (51.6-54.6 s).
import numpy as np,subprocess,re,json
RT='/tmp/claude-0/s/339344806936/scratchpad/rt/'
src=open('../liking-gap/work/mix.py').read(); exec(src[src.index('import numpy'):src.index("v=load(")])
def cl(f): 
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80','-ar','48000','work/_t.wav'],check=True); return load('work/_t.wav')
vo=np.zeros((N,2),np.float32)
def say(x,at,f=.01):
    n=int(f*SR);x=x.copy();x[:n]*=np.linspace(0,1,n)[:,None];x[-n:]*=np.linspace(1,0,n)[:,None];s=int(at*SR);vo[s:s+len(x)]+=x[:N-s]
say(cl(RT+'hype.wav'),.25); m=cl(RT+'minimal.wav'); c=int(7.85*SR); say(m[:c],10.5); say(cl(RT+'sp4.wav'),10.5+8.06)
say(cl(RT+'premium.wav'),21.7); say(cl(RT+'doc.wav'),34.0); e=cl(RT+'end.wav'); c=int(5.0*SR); say(e[:c],45.6); say(e[c:],46.9+5.0)
vo*=10**((-16-lufs(vo))/20)
fx=np.zeros((N,2),np.float32);S='sounds/'
exec(src[src.index('def put('):src.index("put('846891")])
import glob; g=lambda k:glob.glob(S+k+'*')[0][len(S):]
whoosh=[g('742942'),g('743001'),g('742903')]
put(whoosh[0],4.0,-10);put(g('746474'),5.5,-6);put(whoosh[1],7.5,-10)
sub='802130_sub_drop.mp3'
W=json.load(open('work/cw2.json'))['words']+[dict(w,start=w['start']+5.6) for w in json.load(open('work/cw2b.json'))['words']]
for w in W:
    if w.get('hero') and not w['word'].lower().startswith('wide'): put(sub,10+w['start'],-5,0,.9,.005,.3)
put(g('751976'),20.65,-10)                                       # box opens into look 3
put(g('489037'),27.9,-8,0,1.8,.1,.4,False)                      # coffee grounds
put(sub,21.3+[w for w in json.load(open('work/cw3.json'))['words'] if w['word'].startswith('grows')][0]['start'],-6,0,1,.005,.3)
put(g('757897'),51.6,-6);put(g('855953'),32.0,-12,0,9.7,.6,1,False);put(g('517945'),41.0,-9,2,4.2,.8,.6,False)   # room tone
for t in (2.88,3.38,4.2,5.1): put(g('810938'),45.1+t,-8)          # each PASS lands
put(sub,55.16,-4,0,1.2,.005,.4);put(g('521854'),57.0,-9)
env=np.abs(vo).max(1);k=int(.05*SR);e=np.convolve(env,np.ones(k)/k,'same');on=(e>.012).astype(float)
h=int(.16*SR);on=np.clip(np.convolve(on,np.ones(h)/h,'same')*1.3,0,1)[:,None]
fx*=10**(-14*on/20);fx*=10**((lufs(vo)-24-lufs(fx))/20);fx=np.tanh(fx/.35)*.35
lp=load(S+g('212925'));a=np.abs(lp).max(1);st=int(np.argmax(a>.1*a.max()));lp=lp[st:st+2*SR];lp=np.vstack([lp,np.zeros((2*SR-len(lp),2))])
dr=np.zeros((N,2),np.float32)
for s,d in((0,10),(51.6,3)):
    x=np.tile(lp,(6,1))[:int(d*SR)];x[-2400:]*=np.linspace(1,0,2400)[:,None];i=int(s*SR);dr[i:i+len(x)]=x
dr*=10**(-7*on/20);i=slice(0,10*SR);dr*=10**((lufs(vo)-11-lufs(dr[i]))/20)
print('voice',lufs(vo),'effects',lufs(fx),'drums while playing',lufs(dr[i]));save('work/mix.wav',vo+fx+dr)
