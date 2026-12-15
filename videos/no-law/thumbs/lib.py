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
def grain(im,a=10):
    n=Image.effect_noise((W,H),40).convert("RGB"); return Image.blend(im,ImageChops.add(im,n,2,-64),0.12)
    random.seed(4); i=0
    while i<count:
        g=min(5,count-i); 
        for k in range(min(4,g)):
            xx=x+k*gap; d.line([(xx+random.randint(-3,3),y),(xx+random.randint(-4,4),y+h)],fill=col,width=w)
        if g==5: d.line([(x-8,y+h*0.75),(x+3*gap+10,y+h*0.25)],fill=col,width=w)
        x+=4*gap+26; i+=5
def save(im,n): grain(im.convert("RGB")).save(n,quality=94)
