# voice + scene sounds: every effect ducks ~14 dB while the voice speaks; effects sit ~24 LU under the voice
import numpy as np,subprocess,re
SR=48000;D=60;N=SR*D
def load(f,ss=0,t=None):
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def lufs(x):
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
def save(f,x): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',f],input=x.astype(np.float32).tobytes(),check=True)
v=load('work/vo.wav');vo=np.zeros((N,2),np.float32);vo[:len(v)]=v[:N]
fx=np.zeros((N,2),np.float32);S='sounds/'
def put(f,at,db,ss=0,t=None,fi=.02,fo=.08,peak=True):
    x=load(S+f,ss,t);x*=10**(db/20)/max(1e-6,np.abs(x).max())
    a,b=int(fi*SR),int(fo*SR);a,b=min(a,len(x)),min(b,len(x));x[:a]*=np.linspace(0,1,a)[:,None];x[-b:]*=np.linspace(1,0,b)[:,None]
    s=int(at*SR)-(int(np.abs(x).max(1).argmax()) if peak else 0);x=x[max(0,-s):];s=max(0,s);x=x[:N-s];fx[s:s+len(x)]+=x
put('846891_People_Chating_in_an_Italian_Bar.mp3',0,-9,3,4.5,.05,.5,False)          # meeting people
put('471923_66_PuertaAbri_ndose2_wav.mp3',5.75,-6)                                   # door handle
put('761658_Pencil_Scribble_20_.mp3',6.9,-9); put('877805_Slow_Heartbeat_Deep_Steady_Pulse.mp3',6.15,-6,peak=False)
for i in range(3): put('849841_ui_popup_sfx.mp3',13.75+i*.24,-15)                    # pairs join
put('790019_Foley_Object_Clock_Old_Tick_Sequence_Ste.mp3',14.8,-9,0,1.95,.02,.2,False) # five minutes
put('825193_Mouse_Click.mp3',20.25,-8); put('825193_Mouse_Click.mp3',22.5,-8)          # cursor
put('485277_Wooden_Stick_Swing_1_2.mp3',27.5,-9); put('220180_Click_Pop.mp3',29.3,-9)  # the gap
put('867126_Short_Glitch_Riser_SFX.mp3',32.9,-14)
put('859482_Cinematic_Riser_3_subtle.mp3',39.95,-9,0,None,.3,.05); put('802130_sub_drop.mp3',40.1,-4,peak=False) # twist
put('395830_Bird_Sing_3_mp3.mp3',43.3,-12); put('761658_Pencil_Scribble_20_.mp3',48.3,-8); put('877805_Slow_Heartbeat_Deep_Steady_Pulse.mp3',47.45,-6,peak=False)
for i in range(5): put('384878_Right_Gravel_Footstep_4.mp3',49.95+i*.56,-13)          # walking away
put('363711_ambience_cafe_burger_king_city_Moscow.mp3',55.8,-7,8,4.2,.5,.6,False)      # hello again
for t in (6.1,19.03,33.95,49.8): put('737238_Gritty_woosh.mp3',t,-10)
env=np.abs(vo).max(1);k=int(.05*SR);e=np.convolve(env,np.ones(k)/k,'same');on=(e>.012).astype(float)
h=int(.16*SR);on=np.clip(np.convolve(on,np.ones(h)/h,'same')*1.3,0,1);fx*=(10**(-14*on/20))[:,None]
fx*=10**((lufs(vo)-24-lufs(fx))/20)
pk=np.abs(fx).max();print('fx peak dB',20*np.log10(pk))
if pk>.35: fx=np.tanh(fx/.35)*.35
print('voice',lufs(vo),'fx',lufs(fx));save('work/sfx.wav',fx);save('work/mix.wav',vo+fx)
