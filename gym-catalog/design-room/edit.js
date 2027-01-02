ED=ED||{goods:{},types:{}};if(ED.noSamples)rows.length=0;
  for(const r of rows){const x=ED.goods[(r[h.indexOf('code')]||'').trim()];if(x)h.forEach((n,i)=>{if(n in x)r[i]=x[n]})}
  for(const c in ED.goods)if(ED.goods[c].added)rows.push(h.map(n=>n=='code'?c:ED.goods[c][n]??''));
  for(const r of[...rows]){const c=(r[h.indexOf('code')]||'').trim(),t=h.indexOf('type');if(ED.goods[c]?.gone)rows.splice(rows.indexOf(r),1);else if(ED.types[r[t]])r[t]=ED.types[r[t]]}
  ROWS=[h,...rows.filter(r=>r.some(Boolean))];
//----
parent.postMessage({ready:1},'*');
//----
// Used only in the design room: lets a tap on the phone open the thing to change.
var ED,ROWS,AT;
const up=m=>parent.postMessage(m,'*'),editOn=()=>document.body.classList.contains('editing'),KEYS=Object.keys(PART).reverse();
const now=e=>{const c=getComputedStyle(e),n=x=>parseFloat(x)||0;return{size:n(c.fontSize),font:c.fontFamily.split(',')[0].replace(/"/g,''),weight:n(c.fontWeight),color:c.color,bg:c.backgroundColor,radius:Math.min(40,n(c.borderTopLeftRadius)),bw:n(c.borderTopWidth),bc:c.borderTopColor,h:Math.round(e.offsetHeight),box:e.offsetWidth,is:Math.round(e.querySelector('svg')?.getBoundingClientRect().width||0),lh:e.querySelector('img')?.offsetHeight||40,pad:n(c.paddingTop),gap:n(c.marginTop),ls:n(c.letterSpacing),align:c.textAlign,up:c.textTransform=='uppercase',it:c.fontStyle=='italic',sc:100,op:100,x:0,y:0}};
function hit(t){const hits=[];for(let e=t;e&&e!=document.documentElement;e=e.parentElement)for(const k of KEYS)if(e.matches(PART[k]))hits.push({k,now:now(e),e});
  if(t.closest('.tick')&&!hits.some(h=>h.k=='tick'))hits.unshift({k:'tick',now:now(t.closest('.tick').firstChild)});
  if(!hits.some(h=>h.k=='page'))hits.push({k:'page',now:now(document.body)});
  const sm=hits[0],g=t.closest('[data-g],.r'),code=g&&(g.dataset.g||g.dataset.c);AT=t;
  return{hits:hits.map(({k,now})=>({k,now})),word:t.closest('[data-w]')?.dataset.w||(t.closest('button,a.btn')?.querySelector('[data-w]')?.dataset.w),item:code,raw:code&&BY[code]?.raw,type:t.closest('[data-t]')?.dataset.t||(t.closest('#rows h2')?t.closest('#rows h2').textContent:undefined)}}
addEventListener('click',e=>{if(!editOn()||e.target.closest('.arrow'))return;e.preventDefault();e.stopImmediatePropagation();up({hit:hit(e.target)})},true);
$('#sort').addEventListener('pointerdown',e=>{if(editOn()){e.preventDefault();up({hit:hit(e.target)})}});
$('#q').addEventListener('focus',e=>{if(editOn())e.target.blur()});
function flash(k){let s=$('#flash');if(!s){s=document.createElement('style');s.id='flash';document.head.append(s)}s.textContent=PART[k].split(',').join()+'{outline:3px solid #ff6a2b!important;outline-offset:1px}';clearTimeout(flash.t);flash.t=setTimeout(()=>s.textContent='',900)}
addEventListener('message',e=>{const m=e.data||{};if(e.source!=parent)return;
  if(m.pics)Object.assign(PRE.pictures,m.pics);
  if(m.settings){const{words,...o}=m.settings;Object.assign(S,o);Object.assign(W,words||{});ED=m.edits;look();
    if(ready){const a=document.querySelector('.slide:not([inert]),.scroll')?.scrollTop,tx=$('#types').scrollLeft,y=scrollY;try{load(text)}catch(x){console.error(x)}list();route();$('#types').scrollLeft=tx;scrollTo(0,y);const q=document.querySelector('.slide:not([inert]),.scroll');if(q&&a)q.scrollTop=a;
      if($('#sheet').open){$('#sheet').close();$('#more').onclick()}
      up({info:{next:Math.max(1000,...ROWS.slice(1).map(r=>+r[0]||0),...Object.keys(ED.goods).map(Number))+1,n:G.length,types:[...new Set(G.map(x=>x.type))],items:G.map(x=>({code:x.code,name:x.name,pic:x.pic,price:x.was,raw:x.raw}))}})}}
  if('editing'in m)document.body.classList.toggle('editing',m.editing);
  if(m.flash)flash(m.flash);if(m.pop)toast(T(m.pop,{n:3}));
  if(m.center&&AT?.isConnected)AT.scrollIntoView({block:'center',behavior:'smooth'});
  if(m.ticked){if(G[0]&&!picks.has(G[0].code))pick(G[0].code)}
  if(typeof m.show=='string'){const A=G[0]?.code,Z=G.find(x=>x.type!=G[0].type)?.code||G[1]?.code,v={one:'i-'+A,compare:'c-'+A+'-'+Z,customer:'s-'+A+(Z?'-'+Z:'')}[m.show]??m.show;$('#sheet').close();picks=new Set(m.show=='picks'?[A,Z].filter(Boolean):[]);$('#q').value=m.show=='empty'?'zzzz':'';type='All';depth=0;location.hash=/-/.test(v)&&A?v:'';list();route();if(m.show=='menu')$('#more').onclick();document.querySelectorAll('.scroll').forEach(x=>x.scrollTop=0)}
  if(m.pick)up({hit:hit($(m.pick)||document.body)})});
