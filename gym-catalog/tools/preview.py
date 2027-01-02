"""Packs the whole catalog into one page for showing it before launch: python3 preview.py <out.html>"""
import sys,json,base64,pathlib
S=pathlib.Path(__file__).resolve().parent.parent/'site';r=lambda f:(S/f).read_text(encoding='utf-8-sig')
b=lambda f,m:f'data:{m};base64,'+base64.b64encode((S/f).read_bytes()).decode()
css=r('style.css')
for f in sorted('fonts/'+p.name for p in (S/'fonts').glob('*.woff2')):css=css.replace(f'url({f})',f"url({b(f,'font/woff2')})")
pics={str(p.relative_to(S/'pictures')):b(p.relative_to(S),'image/webp') for p in (S/'pictures').rglob('*.webp')}
pics['']=b('phone-icon.png','image/png')
E=(S.parent/'design-room'/'edit.js').read_text().split('//----\n')
app=r('app.js').replace('/*EDIT-ROWS*/',E[0]).replace('/*EDIT-READY*/',E[1]).replace('/*EDIT*/',E[2]).replace("!p?'phone-icon.png':PRE?","PRE?")
data=json.dumps({'goods':r('goods.csv'),'pictures':pics},ensure_ascii=False).replace('<','\\u003c')
h=r('index.html')
import re
h=re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>','',h).replace('<link rel="stylesheet" href="style.css">',f'<style>{css}</style>')
h=h.replace('</title>','</title>\n<meta name="claude:search" content="A phone catalog of sample gym equipment. Search or filter a price list, tap an item for a full-screen picture, prices and specifications, swipe to the next one, compare two items and send them on WhatsApp.">',1)
h=h.replace('<script src="settings.js"></script>',f"<script>{r('settings.js')}\nSETTINGS.link='https://your-store.pages.dev/';window.PREVIEW={data};</script>").replace('<script src="app.js"></script>',f"<script>{app}</script>")
open(sys.argv[1],'w',encoding='utf-8').write(h);print(len(h)//1024,'KB')
