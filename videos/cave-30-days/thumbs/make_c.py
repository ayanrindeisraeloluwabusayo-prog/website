from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
import random, math
A="/home/user/website/.claude/skills/effects/fonts/Anton-Regular.ttf"
W,H=1280,720; Y=(255,206,0); WH=(255,255,255); RD=(255,38,38); BK=(0,0,0)
def F(n): return ImageFont.truetype(A,n)
def plate(name,cx,cy,zoom):  # place source so that point (cx,cy) of source lands at frame center, scaled by zoom
    im=Image.open(name).convert("RGB"); s=W/1920*zoom; im=im.resize((int(1920*s),int(1080*s)),Image.LANCZOS)
    out=Image.new("RGB",(W,H)); out.paste(im,(int(W/2-cx*s),int(H/2-cy*s))); return out
def shift(im,dx): o=Image.new("RGB",(W,H)); o.paste(im,(dx,0)); return o
def vign(im,k=0.85,col=(0,0,0)):
    m=Image.new("L",(W,H),0); d=ImageDraw.Draw(m); d.ellipse((-W*0.15,-H*0.25,W*1.15,H*1.25),fill=255); m=m.filter(ImageFilter.GaussianBlur(160))
    return Image.composite(im,Image.blend(im,Image.new("RGB",(W,H),col),k),m)
def glow(base,draw_fn,col,r=22,strength=2):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); draw_fn(ImageDraw.Draw(L)); g=L.filter(ImageFilter.GaussianBlur(r))
    tint=Image.new("RGBA",(W,H),col+(0,)); tint.putalpha(g.split()[3])
    for _ in range(strength): base.alpha_composite(tint)
    base.alpha_composite(L); return base
def T(d,xy,s,n,col,anchor="la",sw=8,sc=BK): d.text(xy,s,font=F(n),fill=col,anchor=anchor,stroke_width=sw,stroke_fill=sc)
def tape(base,xy,s,n,ang,bg=Y,fg=BK):
    f=F(n); b=ImageDraw.Draw(Image.new("L",(1,1))).textbbox((0,0),s,font=f); w,h=b[2]-b[0]+44,b[3]+26
    t=Image.new("RGBA",(w,h),bg+(255,)); d=ImageDraw.Draw(t); d.text((22,6),s,font=f,fill=fg)
    for x in range(0,w,7): d.line([(x,0),(x+3,0)],fill=(0,0,0,0)); d.line([(x,h-1),(x+3,h-1)],fill=(0,0,0,0))
    t=t.rotate(ang,expand=True,resample=Image.BICUBIC)
    sh=Image.new("RGBA",t.size,(0,0,0,0)); sh.putalpha(t.split()[3].point(lambda a:a*0.6)); sh=sh.filter(ImageFilter.GaussianBlur(6))
    base.alpha_composite(sh,(xy[0]+6,xy[1]+8)); base.alpha_composite(t,xy)
def battery(d,x,y,w,h,pct,lw=12,col=WH,fill=RD):
    d.rounded_rectangle((x,y,x+w,y+h),radius=h//5,outline=col,width=lw); d.rounded_rectangle((x+w+4,y+h*0.3,x+w+4+lw*1.6,y+h*0.7),radius=4,fill=col)
    p=lw+8; d.rounded_rectangle((x+p,y+p,x+p+(w-2*p)*pct,y+h-p),radius=6,fill=fill)
def grain(im,a=10):
    n=Image.effect_noise((W,H),40).convert("RGB"); return Image.blend(im,ImageChops.add(im,n,2,-64),0.12)
def tally(d,x,y,count,h=70,gap=16,col=WH,w=7):
    random.seed(4); i=0
    while i<count:
        g=min(5,count-i); 
        for k in range(min(4,g)):
            xx=x+k*gap; d.line([(xx+random.randint(-3,3),y),(xx+random.randint(-4,4),y+h)],fill=col,width=w)
        if g==5: d.line([(x-8,y+h*0.75),(x+3*gap+10,y+h*0.25)],fill=col,width=w)
        x+=4*gap+26; i+=5
def save(im,n): grain(im.convert("RGB")).save(n,quality=94)

# ---- C1: face right, battery + 12% left ----
b=vign(plate("f3.jpg",600,600,1.25),0.6).convert("RGBA")
red=Image.new("RGBA",(W,H),(160,0,0,0)); m=Image.linear_gradient("L").rotate(90).resize((W,H)).point(lambda v:int(v*0.55)); red.putalpha(m); b.alpha_composite(red)
b=glow(b,lambda d:T(d,(40,230),"12%",270,RD,sw=0),(255,0,0),r=30,strength=3)
d=ImageDraw.Draw(b); T(d,(40,230),"12%",270,RD,sw=6,sc=(40,0,0))
battery(d,330,60,190,86,0.12,lw=10); tape(b,(30,40),"DAY 21",70,-4); tape(b,(40,575),"LAST CHANCE",64,-2,bg=WH)
save(b,"C1.jpg")

# ---- C2: seen from above, like down a hole ----
b=plate("f1.jpg",548,560,1.4); m=Image.new("L",(W,H),0); ImageDraw.Draw(m).ellipse((640,-40,1270,700),fill=255); m=m.filter(ImageFilter.GaussianBlur(50))
b=Image.composite(b,Image.new("RGB",(W,H),(6,4,8)),m).convert("RGBA")
b=glow(b,lambda d:T(d,(30,170),"12%",330,RD,sw=0),(255,0,0),r=34,strength=3)
d=ImageDraw.Draw(b); T(d,(30,170),"12%",330,RD,sw=6,sc=(40,0,0)); T(d,(40,40),"DAY 21",120,WH,sw=6)
tape(b,(40,560),"LAST CHANCE",72,3)
d.line([(560,610),(700,590),(800,500)],fill=Y,width=12,joint="curve"); d.polygon([(812,468),(780,512),(830,510)],fill=Y)
save(b,"C2.jpg")

# ---- C3: phone up, phone screen callout ----
b=vign(plate("f2.jpg",972,560,1.6),0.5).convert("RGBA")
ph=(1280*0.0,0); px,py,pw,phh=850,60,330,600
sh=Image.new("RGBA",(W,H),(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((px+10,py+14,px+pw+10,py+phh+14),48,fill=(0,0,0,200)); b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
b=glow(b,lambda d:d.rounded_rectangle((px,py,px+pw,py+phh),48,outline=(255,60,60),width=6),(255,0,0),r=26,strength=2)
d=ImageDraw.Draw(b); d.rounded_rectangle((px,py,px+pw,py+phh),48,fill=(12,12,16),outline=(70,70,80),width=10)
d.text((px+pw/2,py+70),"NO SIGNAL",font=F(44),fill=(200,200,210),anchor="mm")
battery(d,px+70,py+140,170,78,0.12,lw=9); 
d.text((px+pw/2,py+330),"12%",font=F(170),fill=RD,anchor="mm")
d.rounded_rectangle((px+50,py+460,px+pw-50,py+550),26,fill=RD); d.text((px+pw/2,py+505),"SOS",font=F(64),fill=WH,anchor="mm")
T(d,(40,40),"DAY 21",130,Y,sw=8); tape(b,(30,560),"LAST CHANCE",72,-3,bg=RD,fg=WH)
save(b,"C3.jpg")

# ---- C4: 21 tally marks + face ----
b=vign(plate("f0.jpg",512,690,1.2),0.55).convert("RGBA")
d=ImageDraw.Draw(b); tally(d,50,60,21,h=90,gap=17,col=(235,235,235),w=8)
T(d,(46,170),"DAY 21",110,WH,sw=6)
b=glow(b,lambda d:T(d,(36,300),"12%",250,RD,sw=0),(255,0,0),r=30,strength=3)
d=ImageDraw.Draw(b); T(d,(36,300),"12%",250,RD,sw=6,sc=(40,0,0)); tape(b,(40,580),"LAST CHANCE",64,2)
save(b,"C4.jpg")
g=Image.new("RGB",(2560,1440))
for i in range(4): g.paste(Image.open(f"C{i+1}.jpg"),((i%2)*1280,(i//2)*720))
g.resize((1600,900)).save("Cgrid.jpg")
