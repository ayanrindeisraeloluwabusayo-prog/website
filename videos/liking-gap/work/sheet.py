import sys,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
sys.path.insert(0,'/home/user/website/.claude/skills/recut/scripts'); import render_motion as R
ts=[float(x) for x in sys.argv[2:]]; c=8
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium');g=b.new_page(viewport=dict(width=1080,height=1920));g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(R.CLOCK);g.goto('file:///home/user/website/videos/liking-gap/motion/scene.html');g.wait_for_timeout(400)
    S=Image.new('RGB',(c*225,(len(ts)+c-1)//c*400),(90,110,90))
    for i,t in enumerate(ts):
        g.evaluate(R.SEEK,t);im=Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA').resize((225,400));S.paste(im,(i%c*225,i//c*400),im);ImageDraw.Draw(S).text((i%c*225+4,i//c*400+385),str(t),fill='yellow')
S.save(sys.argv[1])
