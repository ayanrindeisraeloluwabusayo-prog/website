import sys,json,numpy as np,soundfile as sf,librosa
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin'); st=k.get_voice_style('af_heart')
for d in 'AF':
    L=[]
    for i,s in enumerate(open(d+'.txt').read().strip().split('\n')):
        a,sr=k.create(s.replace('design A,','design "A",'),voice=st,speed=1.0,lang='en-us'); a,_=librosa.effects.trim(a,top_db=40); sf.write(f'{d}{i}.wav',a,sr); L.append(round(len(a)/sr,2))
    json.dump(L,open(d+'.json','w')); print(d,L,sum(L))
