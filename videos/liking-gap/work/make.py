import json,os
W=json.load(open('work/words.json'))
# from,to,key range,x align,top,colour,italic   (words before the key sit above it, words after sit below)
P=[(0,4,3,4,'l',230),(5,6,6,6,'c',230),(7,8,8,8,'c',230),(9,11,11,11,'c',230),(12,18,18,18,'l',230),(19,20,20,20,'c',230),
(21,25,24,24,'c',230,'i'),(26,29,28,29,'c',230,'i'),(30,34,34,34,'c',230,'i'),(35,40,38,38,'c',230),(41,47,44,45,'c',230),(48,54,53,53,'l',230),
(55,60,59,59,'c',230,'k'),(61,69,67,68,'c',230,'k'),(70,77,76,77,'c',230),(78,86,83,83,'c',230),(87,91,90,91,'c',230),(92,99,96,97,'c',230,'k'),
(100,102,102,102,'c',230,'k'),(103,110,106,106,'c',230),(111,115,113,113,'c',230),(116,119,117,117,'c',230),(120,123,123,123,'c',230),
(124,128,127,128,'c',230),(129,135,132,132,'c',230),(136,138,137,137,'c',230),(139,144,143,143,'c',230),(145,151,147,147,'c',230),(152,156,155,156,'c',230),
(157,163,161,161,'c',230),(164,169,169,169,'c',230),(170,174,172,172,'c',230),(175,180,179,179,'c',230)]
LOW={0,7,8,2,11,20,22,23,25,26,32}
D=60.0; ph=[]
for n,p in enumerate(P):
    a,b,k0,k1,al,top=p[:6]; fl=p[6] if len(p)>6 else ''
    end=W[P[n+1][0]][1] if n+1<len(P) else D+1
    end=min(end,W[b][2]+.55) if n+1<len(P) else end
    f=lambda r:[[W[i][0],W[i][1]] for i in r]
    ph.append(dict(s=W[a][1],e=round(end,2),pre=f(range(a,k0)),key=f(range(k0,k1+1)),post=f(range(k1+1,b+1)),al=al,top=1190 if n in LOW else top,fl=fl))
open('motion/data.js','w').write('window.PH='+json.dumps(ph)+';')
C=[(0,41820,9.6,.58,'push'),(1.94,286879,.6,.85,'drift'),(2.56,19706,6.6,.35,'push'),(3.2,46284,1.2,.5,'pull'),(4.42,11285,7.7,.8,'push'),
(6.1,None),(8.5,122389,0.2,.55,'push'),(9.92,209855,0,.5,'push'),(11.95,None),(14.78,6409,9.5,.75,'push'),(16.72,159024,8,.5,'push'),
(19.03,None),(25.7,45283,3.2,.5,'push'),(27.0,None),(33.95,159029,20,.4,'drift'),(36.95,43459,1,.3,'push'),(38.5,None),
(39.98,73711,9,.5,'push'),(41.5,43631,3.4,.4,'push'),(43.2,80615,1.0,.09,'push'),(45.8,171044,0,.5,'push'),(47.4,None),
(49.8,160975,3,.5,'push'),(51.3,202743,5,.5,'drift'),(52.95,3681,1.2,.5,'push'),(55.95,174008,2,.45,'push'),(56.9,45132,2.2,.45,'push')]
fr=lambda t:round(t*30)/30
clips=[]
for n,c in enumerate(C):
    L=fr(C[n+1][0] if n+1<len(C) else D)-fr(c[0])
    if c[1] is None: clips.append(dict(src='work/blue.mp4',**{'in':0,'out':round(L,4)},mute=True)); continue
    clips.append(dict(src=f'clips/{c[1]}.mp4',**{'in':c[2],'out':round(c[2]+L,4)},x=c[3],move=c[4],mute=True,transition='cut'))
json.dump(dict(size='1080x1920',fps=30,out='work/built.mp4',clips=clips,overlays=[dict(src=f'work/ov{i}.mov',start=i*15) for i in range(4)],
 music=dict(src='work/mix.wav',start=0,gain_db=0,duck=False,fade_out=.3),master=True),open('edit.json','w'),indent=1)
