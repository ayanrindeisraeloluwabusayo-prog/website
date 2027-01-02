ED=ED||{goods:{},types:{}};for(const r of rows){const k=h.indexOf('code'),x=ED.goods[(r[k]||'').trim()];if(x)h.forEach((n,i)=>{if(n in x)r[i]=x[n]})}
  for(const c in ED.goods)if(ED.goods[c].added)rows.push(h.map(n=>n=='code'?c:ED.goods[c][n]??''));
  for(const r of[...rows]){const c=(r[h.indexOf('code')]||'').trim(),t=h.indexOf('type');if(ED.goods[c]?.gone)rows.splice(rows.indexOf(r),1);else if(ED.types[r[t]])r[t]=ED.types[r[t]]}
  ROWS=[h,...rows.filter(r=>r.some(Boolean))];
//----
parent.postMessage({ready:1},'*');
//----
// Used only in the design room: lets a tap on the phone open the thing to change.
var ED,ROWS;
{const st=document.createElement('style');st.textContent='.editing [data-w],.editing [data-t],.editing #store,.editing [data-s],.editing #rows h2,.editing .search{outline:2px dashed #e0592a;outline-offset:2px;border-radius:3px}.editing #types{padding-block:4px}.editing .go b,.editing .p strong,.editing [data-g] h2,.editing .pr,.editing .facts dd,.editing .facts dt,.editing .dl dt,.editing .dl dd,.editing .cmp>div.pic{text-decoration:underline dashed #e0592a 2px;text-underline-offset:4px}.editing .pr s,.editing .p s{text-decoration:line-through}';document.head.append(st)}
const sendUp=m=>parent.postMessage(m,'*');
addEventListener('click',e=>{if(!document.body.classList.contains('editing'))return;const t=e.target;
  if(t.closest('[data-x],.arrow,#more'))return;
  e.preventDefault();e.stopImmediatePropagation();
  const w=t.closest('[data-w]'),b=t.closest('button,a.btn')?.querySelector('[data-w]'),ty=t.closest('[data-t]'),g=t.closest('[data-g],.r');
  if(w||b)return sendUp({edit:'words.'+(w||b).dataset.w});
  if(t.closest('.search'))return sendUp({edit:'words.search'});if(t.closest('#store,[data-s]'))return sendUp({edit:'storeName'});
  if(t.closest('#rows h2'))return sendUp({type:t.textContent});if(ty)return sendUp({type:ty.dataset.t});
  if(g){const c=g.dataset.g||g.dataset.c;sendUp({item:c,raw:BY[c].raw})}},true);
$('#sort').addEventListener('pointerdown',e=>{if(document.body.classList.contains('editing')){e.preventDefault();sendUp({edit:'words.sortType'})}});
addEventListener('message',e=>{const m=e.data||{};if(e.source!=parent)return;
  if(m.settings){const{words,...o}=m.settings;Object.assign(S,o);Object.assign(W,words||{});if(m.edits)ED=m.edits;look();
    if(ready){const a=document.querySelector('.slide:not([inert]),.scroll')?.scrollTop,tx=$('#types').scrollLeft,y=scrollY;try{load(text)}catch(x){console.error(x)}list();route();$('#types').scrollLeft=tx;scrollTo(0,y);const q=document.querySelector('.slide:not([inert]),.scroll');if(q&&a)q.scrollTop=a;
      if($('#sheet').open){$('#sheet').close();$('#more').onclick()}
      sendUp({info:{next:String(Math.max(...ROWS.slice(1).map(r=>+r[0]||0))+1),n:G.length,types:[...new Set(G.map(x=>x.type))]}})}}
  if('editing'in m)document.body.classList.toggle('editing',m.editing);
  if(m.pop)toast(T(m.pop));
  if(m.csv)sendUp({csv:ROWS.map(r=>r.map(x=>/[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x).join(',')).join('\n')});
  if(typeof m.show=='string'){$('#sheet').close();if(m.show=='menu'||m.show=='picks'||m.show=='empty'){picks=new Set(m.show=='picks'?G.slice(0,1).concat(G.slice(24,25)).map(x=>x.code):[]);$('#q').value=m.show=='empty'?'zzz':'';location.hash='';list();route();if(m.show=='menu')$('#more').onclick()}else{picks.clear();$('#q').value='';type='All';depth=0;list();location.hash=m.show;route();document.querySelectorAll('.scroll').forEach(x=>x.scrollTop=0)}}});
