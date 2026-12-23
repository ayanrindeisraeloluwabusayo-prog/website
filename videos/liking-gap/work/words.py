# script words + sentence-accurate times (Whisper timing clamped to each sentence's real start/end)
import json,re,sys
sents=json.load(open(sys.argv[1])); W=json.load(open(sys.argv[2])); out=[]; i=0
for s in sents:
    a,b=s["start"]+.2,s["end"]+.2; t=s["text"].split()
    ws=W[i:i+len(t)]; i+=len(t)
    st=[w["start"] for w in ws]; st[0]=a+.02
    for k in range(1,len(st)): st[k]=min(max(st[k],st[k-1]+.05),b-.05*(len(st)-k))
    for k,w in enumerate(t): out.append([w,round(st[k],2),round(b,2)])
assert i==len(W),(i,len(W)); json.dump(out,open(sys.argv[3],"w"))
print(' '.join(f"{n}:{w}@{s}" for n,(w,s,_) in enumerate(out)))
