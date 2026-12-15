exec(open("lib.py").read())
def dark_left(b,k=1.6,a=0.8):
    sh=Image.new("RGBA",(W,H),(0,0,0,0)); m=Image.linear_gradient("L").rotate(90).resize((W,H)).point(lambda v:int(max(0,255-v*k)*a)); sh.putalpha(m); b.alpha_composite(sh); return b
def big(b,xy,s,n,col,gc):
    b=glow(b,lambda d:T(d,xy,s,n,col,sw=0),gc,r=30,strength=3); d=ImageDraw.Draw(b); T(d,xy,s,n,col,sw=8,sc=(30,0,0)); return b
# A: fire behind
b=dark_left(vign(plate("n0.jpg",960,540,1.0),0.45).convert("RGBA"))
b=big(b,(40,120),"NO",230,WH,(255,120,40)); b=big(b,(40,330),"LAWS",230,RD,(255,0,0))
tape(b,(44,40),"DAY 1",64,-3); save(b,"A.jpg")
# B: police car, nobody coming
b=dark_left(vign(plate("n1.jpg",960,540,1.0),0.5).convert("RGBA"),a=0.85)
d=ImageDraw.Draw(b); T(d,(44,60),"POLICE:",110,WH,sw=7)
b=big(b,(36,170),"0",330,RD,(255,0,0)); tape(b,(44,565),"WHO STOPS THEM?",60,-2); save(b,"B.jpg")
# C: phone up, the news
b=dark_left(vign(plate("n2.jpg",960,540,1.0),0.45).convert("RGBA"))
d=ImageDraw.Draw(b); T(d,(44,50),"ALL LAWS",140,WH,sw=8)
b=big(b,(40,200),"GONE",250,Y,(255,170,0)); tape(b,(44,570),"WHAT WOULD YOU DO?",56,2,bg=RD,fg=WH); save(b,"C.jpg")
# D: daytime looting behind him
b=dark_left(vign(plate("n3.jpg",960,540,1.0),0.4).convert("RGBA"),k=1.4,a=0.9)
d=ImageDraw.Draw(b); T(d,(44,60),"NO RULES",150,WH,sw=8)
b=big(b,(40,220),"DAY 3",210,RD,(255,0,0)); tape(b,(44,560),"WHO DO YOU TRUST?",58,-2); save(b,"D.jpg")
g=Image.new("RGB",(2560,1440))
for i,n in enumerate("ABCD"): g.paste(Image.open(f"{n}.jpg"),((i%2)*1280,(i//2)*720))
g.resize((1920,1080)).save("grid.jpg")
# FINAL: C words on A picture
b=dark_left(vign(plate("n0.jpg",960,540,1.0),0.45).convert("RGBA"))
d=ImageDraw.Draw(b); T(d,(44,50),"ALL LAWS",140,WH,sw=8)
b=big(b,(40,200),"GONE",250,Y,(255,170,0)); tape(b,(44,570),"WHAT WOULD YOU DO?",56,2,bg=RD,fg=WH); save(b,"F.jpg")
