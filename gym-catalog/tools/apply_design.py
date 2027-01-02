"""Turns the design saved in the design room into the real catalog files.
python3 apply_design.py <saved.json> <photos_dir> [site_dir]
saved.json: {"design/look": {"j": "..."}, "goods/101": {"j": "..."}}; photos_dir: one file per uploaded photo, named by its id (any ending)."""
import sys,json,re,csv,io,pathlib,pictures
D=json.load(open(sys.argv[1]));P=pathlib.Path(sys.argv[2]);S=pathlib.Path(sys.argv[3]) if len(sys.argv)>3 else pathlib.Path(__file__).resolve().parent.parent/'site'
pictures.site=S/'pictures';L=json.loads(D['design/look']['j']);look=L['look'];missing=[]
def photo(v,name):
    if not str(v).startswith('up:'):return v
    f=[x for x in P.iterdir() if x.stem==v[3:]]
    if not f:missing.append(v);return v
    return pictures.add(f[0],re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-')[:40] or 'photo')
if look.get('logo'):look['logo']=photo(look['logo'],'logo')
for k,o in look.get('styles',{}).items():
    if o.get('pic'):o['pic']=photo(o['pic'],'background-'+k)
out=[];w=False
for l in (S/'settings.js').read_text().split('\n'):
    if re.match(r'\s*words: \{',l):w=True
    src=look.get('words',{}) if w else look;m=re.match(r'^(\s*(\w+): )("(?:[^"\\]|\\.)*"|-?[\d.]+|true|false|\{.*\})(,?.*)$',l)
    out.append(m[1]+json.dumps(src[m[2]],ensure_ascii=False)+m[4] if m and m[2] in src and m[2]!='words' else l)
(S/'settings.js').write_text('\n'.join(out))
rows=list(csv.DictReader(io.StringIO((S/'goods.csv').read_text(encoding='utf-8-sig'))));H=list(rows[0]) if rows else 'code name type normal_price discount specifications picture in_stock'.split()
if L.get('noSamples'):rows=[]
by={r['code']:r for r in rows}
for k,v in D.items():
    if k.startswith('goods/'):
        c=k[6:];g=json.loads(v['j'])
        if g.get('gone'):by.pop(c,None);continue
        if c not in by and not g.get('added'):continue
        r=by.setdefault(c,{h:'' for h in H}|{'code':c});r.update({h:g[h] for h in H if h in g})
for r in by.values():r['type']=L['types'].get(r['type'],r['type']);r['picture']=photo(r['picture'],r['name'])
with open(S/'goods.csv','w',newline='',encoding='utf-8-sig') as f:x=csv.DictWriter(f,H);x.writeheader();x.writerows(by.values())
used={r['picture'] for r in by.values()}|{look.get('logo')}|{o.get('pic') for o in look.get('styles',{}).values()}
for f in (S/'pictures').rglob('*.webp'):
    if f.name not in used:f.unlink()
v=S/'offline.js';v.write_text(re.sub(r"catalog-(\d+)",lambda m:f'catalog-{int(m[1])+1}',v.read_text(),1))
print(len(by),'goods;',sum(not r['normal_price'] for r in by.values()),'without a price; missing photos:',missing)
