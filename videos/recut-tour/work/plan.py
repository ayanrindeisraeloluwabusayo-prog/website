# writes one Recut edit.json per look, then main.json that joins them
import json,re
RT='/tmp/claude-0/s/339344806936/scratchpad/rt/'; SEC=json.load(open('work/sections.json'))
HERO=dict(hype=[],minimal=['minimal','wide','hits','bounces','glows','space'],premium=['premium','calm','talk','quiet','grows','colour'],doc=[],end=['looks','tool'])
def words(k):
    d=json.load(open(RT+f'w_{k}/words.json'))['words']; t=SEC[k].split()
    if k=='minimal': d=d[:-3]+[dict(d[-3]),dict(d[-1],start=8.34)]
    assert len(d)==len(t),(k,len(d),len(t))
    for a,b in zip(d,d[1:]): a['end']=min(a['end'],b['start']-.1)
    return [dict(word=w,start=x['start'],end=max(x['end'],x['start']+.04),**({'hero':True} if re.sub(r'\W','',w.lower()) in HERO[k] else {})) for w,x in zip(t,d)]
W={k:words(k) for k in SEC}
def cap(k,off,out,f=lambda w:True): json.dump(dict(words=[dict(w,start=round(w['start']+off,3),end=round(w['end']+off,3)) for w in W[k] if f(w)]),open(f'work/{out}.json','w'))
def clips(L,D):  # (start,id,in,x,move,transition out,speed)
    o=[]
    for n,(t,i,a,x,m,*r) in enumerate(L):
        tr=r[0] if r else 'cut'; sp=r[1] if len(r)>1 else 1; d={'whip':.2,'zoom':.2,'flash':.16,'blur':.4,'fade':.6}.get(tr,0)
        n1=L[n+1][0] if n+1<len(L) else D; ln=n1-t+(d if n+1<len(L) else 0)
        o.append(dict(src=i if isinstance(i,str) else f'../clips/{i}.mp4',**{'in':a,'out':round(a+ln*sp,4)},speed=sp,x=x,move=m,transition=tr,tdur=d or .2,mute=True))
    return o
def plan(name,L,D,style=None,capf=None,tag=None,lut=1.0,**c):
    p=dict(size='1080x1920',fps=30,out=f'{name}.mp4',clips=clips(L,D),master=False)
    if tag: p['overlays']=[dict(src=f'tag{tag[0]}.mov',start=tag[1])]
    if lut: p.update(lut='grade.cube',lut_mix=lut)
    if style: p['captions']=dict(words=capf+'.json',style=style,accent='#E5141F',**c)
    json.dump(p,open(f'work/{name}.plan.json','w'),indent=1)
cap('hype',.25,'cw1'); cap('minimal',.5,'cw2',lambda w:w['start']<5); cap('minimal',.5-5.6,'cw2b',lambda w:w['start']>5)
cap('premium',.4,'cw3'); cap('doc',.9,'cw4'); cap('end',-4.7,'cw5',lambda w:5<w['start']<7.5)
plan('s1',[(0,211188,3.5,.5,'push'),(1,52101,3.2,.5,'push'),(2,275516,4.2,.6,'drift'),(3,110734,.4,.28,'push','whip'),(4,203719,6,.5,'push'),(4.5,15748,10,.8,'drift'),(5,208442,6,.25,'push','flash'),
 (5.5,213622,7.8,.5,'push','cut',1.6),(6.5,21827,1.4,.5,'push'),(7,42479,12.6,.85,'push','zoom'),(7.5,123748,11.6,.7,'push'),(8,29507,8,.5,'drift'),(8.5,283533,12,.5,'push'),(9,286082,1.2,.5,'push')],10,'pop','cw1',(1,4.7))
plan('s2',[(0,'d55527.mp4',0,.5,'drift'),(2.2,'d186845.mp4',0,.5,'push'),(4.0,'d32246.mp4',0,.5,'push')],5.6,None,None,(2,.3),lut=.5)
plan('s3',[(0,'d83859.mp4',0,.5,'push'),(4.0,'d177164.mp4',0,.5,'push'),(6.5,'d209420.mp4',0,.5,'push','blur'),(8.3,'wipe2.mp4',0,.5,'none')],11.8,'premium','cw3',(3,.3),lut=0,y=.62)
plan('s4',[(0,284566,2,.45,'push','fade'),(4.6,219323,1,.5,'drift','fade'),(8.3,181376,5,.45,'push')],12,'clean','cw4',(4,.5),lut=.8)
plan('s5',[(0,99890,4,.46,'push'),(.5,24153,10,.1,'push'),(1,129424,2,.2,'push'),(1.5,79087,2,.4,'push'),(2,211188,6.2,.5,'push')],3,'pop','cw5')
main=[('s1.mp4',10),('s2.mp4',5.6),('s2b.mp4',5.7),('s3.mp4',11.8),('s4.mp4',12),('qa.mp4',6.5),('s5.mp4',3),('end.mp4',3.7)]
t=0;T={}
for f,d in main: T[f]=round(t,2); t+=d
json.dump(dict(size='1080x1920',fps=30,out='built.mp4',clips=[dict(src=f,**{'in':0,'out':d},mute=True,transition='cut') for f,d in main],music=dict(src='mix.wav',start=0,gain_db=0,duck=False,fade_out=.2),master=True),open('work/main.plan.json','w'),indent=1)
json.dump(dict(T=T,D=t),open('work/times.json','w')); print(T,t)
