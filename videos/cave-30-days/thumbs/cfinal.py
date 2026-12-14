exec(open("c.py").read().split("# ---- C1")[0])
b=plate("g2.jpg",600,600,1.5)
b=ImageEnhance.Brightness(b).enhance(1.15).convert("RGBA")
# phone light halo
L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); px,py=742,165
for r,a in [(330,60),(220,100),(130,160),(70,230),(34,255)]: d.ellipse((px-r,py-r,px+r,py+r),fill=(235,242,255,a))
b.alpha_composite(L.filter(ImageFilter.GaussianBlur(40)))
# dark the text side
sh=Image.new("RGBA",(W,H),(0,0,0,0)); m=Image.linear_gradient("L").rotate(90).resize((W,H)).point(lambda v:int(max(0,255-v*1.7)*0.85)); sh.putalpha(m); b.alpha_composite(sh)
d=ImageDraw.Draw(b)
T(d,(50,60),"DAY 21",130,WH,sw=8)
b=glow(b,lambda d:T(d,(42,190),"12%",290,RD,sw=0),(255,0,0),r=30,strength=3)
d=ImageDraw.Draw(b); T(d,(42,190),"12%",290,RD,sw=8,sc=(40,0,0))
T(d,(50,540),"LAST CHANCE",115,Y,sw=9)
save(b,"C_final.jpg")
