// HOW THE CATALOG WORKS. Be careful here: a small mistake can stop it opening.
{
const S=window.SETTINGS,W=S.words,PRE=window.PREVIEW||null,$=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>S.currency+Math.round(n).toLocaleString('en-US');
const I={lens:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21"/>',back:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',dots:'<g fill="currentColor"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></g>',tick:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',send:'<path d="m3 12 18-8-6 17-3.500-7z"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>'};
//<shared>
// Every part of the screen that can have its own look, and how each choice becomes a style
const PART={page:'body',top:'#top',store:'#store,.gift>h1',menu:'#more',search:'.search',types:'#types button',typesOn:'#types button[aria-pressed=true]',count:'#count',sort:'#sort',heading:'#rows h2',row:'.r',rowOn:'.r.on',tick:'.tick i,.pick i',tickOn:'[aria-pressed=true]>i',photo:'.go img',name:'.go b',facts:'.go small',price:'.go .p strong',old:'.go .p s',bar:'#picked',barText:'#picked p',hero:'.hero',title:'.hero h2,.gift h2',price2:'.pr',old2:'.pr s',saving:'.save',photo2:'.hero img',factBig:'.facts dd',factSmall:'.facts dt',more:'.more',back:'.head .icon',pos:'#pos',details:'.full',detailsHead:'.full h3',specName:'.dl dt',specValue:'.dl dd',foot:'.foot',btn2:'.btn:not(.main)',btn:'.btn.main',cmpPhoto:'.cmp .pic',cmpCell:'.cmp>div:not(.pic)',cmpPrice:'.cmp strong',cmpSmall:'.cmp small',missing:'.cmp .no',giftText:'.gift>p',giftPhoto:'.gift .pic',sheet:'#sheet',sheetHead:'#sheet h2',sheetText:'#sheet p,#sheet li',empty:'.none',out:'.out',toast:'#toast'};
const SHADOW=['none','0 1px 4px #0003','0 4px 14px #0003','0 10px 28px #0005','4px 4px 0 currentColor'];
const PROP={size:v=>`font-size:${v}px`,font:v=>`font-family:'${v}',Figtree,system-ui,sans-serif`,weight:v=>`font-weight:calc(${v} + var(--wt,0))`,color:v=>`color:${v}`,radius:v=>`border-radius:${v>=40?999:v}px`,bw:v=>`border-width:${v}px;border-style:solid`,bc:v=>`border-color:${v}`,h:v=>`min-height:${v}px`,sh_:v=>`height:${v}px`,box:v=>`width:${v}px;height:${v}px`,pad:v=>`padding-top:${v}px;padding-bottom:${v}px`,gap:v=>`margin:${v}px ${v*1.4}px`,sh:v=>`box-shadow:${SHADOW[v]}`,align:v=>`text-align:${v};justify-content:${v}`,ls:v=>`letter-spacing:${v}px`,up:v=>`text-transform:${v?'uppercase':'none'}`,it:v=>`font-style:${v?'italic':'normal'}`,op:v=>`opacity:${v/100}`,sc:v=>`scale:${v/100}`,blend:v=>`mix-blend-mode:${v?'multiply':'normal'}`,fit:v=>`object-fit:${v?'cover':'contain'}`,hide:v=>v?'display:none':''};
const decl=(o,pic=x=>x)=>{let d=[];for(const p in o)if(PROP[p]&&o[p]!=='')d.push(PROP[p](o[p]));if(o.x||o.y)d.push(`translate:${o.x||0}px ${o.y||0}px`);
  if(o.pic)d.push(`background:url('${pic(o.pic)}') center/cover`);else if(o.bg&&o.bg2)d.push(`background:linear-gradient(${o.bg},${o.bg2})`);else if(o.bg)d.push('background:'+o.bg);
  return d.join(';').split(';').filter(Boolean).map(x=>x.replace(/[{}<>]/g,'')+'!important').join(';')};
const ICON={tick:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',dot:'<circle cx="12" cy="12" r="5" fill="currentColor"/>',plus:'<path d="M12 5v14M5 12h14"/>',star:'<path fill="currentColor" d="m12 3 2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z"/>',heart:'<path fill="currentColor" d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7.300a4.200 4.200 0 0 1 8 1.900C20 15 12 20 12 20z"/>',cross:'<path d="M6 6l12 12M18 6 6 18"/>',plane:'<path d="m3 12 18-8-6 17-3.500-7z"/>',chat:'<path d="M4 5h16v11H10l-6 4z"/>',phone:'<path d="M6 3h4l1.500 5L9 10a12 12 0 0 0 5 5l2-2.500 5 1.500v4c0 2-1 3-3 3C10 21 3 14 3 6c0-2 1-3 3-3z"/>',arrow:'<path d="M4 12h16M14 6l6 6-6 6"/>',cart:'<path d="M3 4h3l2.500 11h10L21 7H7"/><circle cx="10" cy="19.500" r="1"/><circle cx="17" cy="19.500" r="1"/>',dots:'<g fill="currentColor"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></g>',lines:'<path d="M4 7h16M4 12h16M4 17h16"/>',grid:'<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/>',back:'<path d="m15 5-7 7 7 7"/>',left:'<path d="M20 12H4M10 6l-6 6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',lens:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21"/>',barbell:'<path d="M8 12h8M5.500 7v10M8 5v14M16 5v14M18.500 7v10"/>',none:''};
//</shared>
const ICP={tick:'tickOn',send:'btn',dots:'menu',back:'back',lens:'search',down:'more'};
const ic=n=>{const c=S.styles?.[ICP[n]]?.icon;return c=='none'?'':`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[c]??I[n]}</svg>`};
// T = one of the words from settings.js. H = the same, ready to put on the page
const T=(k,v={})=>String(W[k]??'').replace(/\{(\w+)\}/g,(m,x)=>x in v?v[x]:m),H=(k,v)=>`<span data-w="${k}">${esc(T(k,v))}</span>`;
const shop=()=>S.logo?`<img src="${esc(src(S.logo))}" alt="${esc(S.storeName)}">${S.logoAndName?`<span>${esc(S.storeName)}</span>`:''}`:esc(S.storeName);
// Size of everything: the phone draws a wider or narrower page and fits it to the screen
function size(){const k=(S.scale||100)/100,a=screen.width,b=screen.height,w=matchMedia('(orientation:landscape)').matches?Math.max(a,b):Math.min(a,b);if(!PRE)$('meta[name=viewport]').content=k==1?'width=device-width,initial-scale=1,viewport-fit=cover':`width=${Math.round(w/k)},initial-scale=${k},viewport-fit=cover`}
function look(){size();const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
  const px=n=>n+'px',css={'--main':S.mainColour,'--ink':S.textColour,'--drop':S.backdrop,'--old':S.oldPriceLine,'--soft':S.softColour,'--page':S.pageColour,'--btn2':S.buttonColour,'--line':S.lineColour,'--strip':S.stripColour||'var(--tint)','--font':`"${S.font}"`,'--corner':px(S.corners),'--edge':px(S.outline),'--edgec':S.outlineColour,'--on':lum(S.mainColour)>.3?'#111':'#fff','--lp':px(S.listPicture),'--rs':px(S.rowSpace),'--wt':S.boldness||0,'--ns':px(S.nameSize),'--nw':S.nameWeight,'--ps':px(S.priceSize),'--ts':px(S.titleSize),'--bp':px(S.bigPriceSize)};
  for(const k in css)document.documentElement.style.setProperty(k,css[k]);
  for(const k of['Search','Types','Sort','Count','Compare','Send','More'])document.body.classList.toggle('no-'+k.toLowerCase(),!S['show'+k]);document.body.classList.toggle('pic-first',S.pictureFirst);
  let el=$('#looks');if(!el){el=document.createElement('style');el.id='looks';document.head.append(el)}
  el.textContent=Object.keys(PART).filter(k=>S.styles?.[k]).map(k=>{const o=S.styles[k],all=(x,t)=>PART[k].split(',').map(p=>p+x).join()+`{${t}}`;return all('',decl(o,p=>src(p)))+(o.is?all(' svg',`width:${+o.is}px!important;height:${+o.is}px!important`):'')+(o.lh?all(' img',`height:${+o.lh}px!important`):'')}).join('\n');
  $('#more').innerHTML=ic('dots');$('#lens').innerHTML=ic('lens');
  document.title=S.storeName+' catalog';$('#store').innerHTML=shop();$('#store').classList.toggle('both',!!S.logo&&S.logoAndName);$('#q').placeholder=W.search;
  ['sortType','sortLow','sortHigh'].forEach((k,i)=>$('#sort').options[i].textContent=W[k])}

// ---- goods.csv -> items
let G=[],BY={},view=[],picks=new Set(),type='All',online=false;
function readCSV(t){const R=[[]];let c='',q=false;t=t.replace(/^\uFEFF/,'');
  const sep=(t.split('\n')[0].match(/;/g)||[]).length>(t.split('\n')[0].match(/,/g)||[]).length?';':',';
  for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=h}else if(h=='"')q=true;else if(h==sep){R.at(-1).push(c);c=''}else if(h=='\n'){R.at(-1).push(c);c='';R.push([])}else if(h!='\r')c+=h}
  R.at(-1).push(c);return R}
function load(t){const[H,...rows]=readCSV(t),h=H.map(x=>x.trim().toLowerCase().replace(/ /g,'_')),num=x=>parseFloat(String(x).replace(/[^\d.]/g,''));
  const g=[],seen=new Set();/*EDIT-ROWS*/
  for(const r of rows){const o={};h.forEach((k,i)=>o[k]=(r[i]||'').trim());const price=num(o.normal_price)||0,code=(o.code||'').replace(/\D/g,'');
    if(!o.name||!code||seen.has(code))continue;seen.add(code);
    const d=!price?0:o.discount===''||o.discount==null?S.discount:num(o.discount)||0;
    const spec=(o.specifications||'').split('|').map(x=>{const i=x.indexOf(':');return i<0?[x.trim(),'Yes']:[x.slice(0,i).trim(),x.slice(i+1).trim()]}).filter(x=>x[0]);
    g.push({raw:o,code,name:o.name,type:o.type||'Other',was:price,off:d,now:Math.round(price*(1-d/100)),spec,pic:o.picture,stock:!/^(no|0|out)/i.test(o.in_stock||'yes'),find:(o.name+' '+o.type+' '+o.specifications).toLowerCase()})}
  if(!g.length&&!PRE)throw Error('No goods found in goods.csv');
  G=g;BY=Object.fromEntries(g.map(x=>[x.code,x]));picks=new Set([...picks].filter(c=>BY[c]))}
const src=(p,small)=>!p?'phone-icon.png':PRE?PRE.pictures[(small?'small/':'')+p]:'pictures/'+(small?'small/':'')+encodeURIComponent(p);
const pic=(x,small)=>`<img src="${esc(src(x.pic,small))}" alt="${small?'':esc(x.name)}" ${small?'loading="lazy" decoding="async"':''} draggable="false">`;
const cost=x=>x.now?money(x.now):H('askPrice');
const price=x=>x.off>0?`<p class="pr">${S.showOldPrice?`<s>${money(x.was)}</s>`:''}${money(x.now)}</p>${S.showSaving?`<p class="save">${H('saving',{percent:x.off,amount:money(x.was-x.now)})}</p>`:''}`:`<p class="pr">${cost(x)}</p>`;
const stock=x=>x.stock?'':`<p class="out">${H('outOfStock')}</p>`;
const specs=x=>x.spec.length?`<dl class="dl">${x.spec.map(s=>`<div><dt>${esc(s[0])}</dt><dd>${esc(s[1])}</dd></div>`).join('')}</dl>`:`<p>${H('noSpecs')}</p>`;

// ---- 1. the list
look();

const row=x=>`<div class="r${picks.has(x.code)?' on':''}" data-c="${x.code}"><button class="tick" aria-pressed="${picks.has(x.code)}" aria-label="Pick ${esc(x.name)}"><i>${ic('tick')}</i></button><a class="go" href="#i-${x.code}">${S.listPicture?pic(x,1):'<i></i>'}<span><b>${esc(x.name)}</b>${x.stock?`<small>${esc(x.spec.slice(0,S.listFacts).map(s=>s[1]=='Yes'?s[0]:s[1]).join(', '))}</small>`:`<small class="out">${H('outOfStock')}</small>`}</span><span class="p">${x.off>0&&S.showOldPrice?`<s>${money(x.was)}</s>`:''}<strong>${cost(x)}</strong></span></a></div>`;
function list(){const ty=[...new Set(G.map(x=>x.type))];if(type!='All'&&!ty.includes(type))type='All';
  $('#types').innerHTML=['All',...ty].map(t=>`<button aria-pressed="${t==type}" data-t="${esc(t)}">${t=='All'?H('all'):esc(t)}</button>`).join('');
  const w=$('#q').value.toLowerCase().split(/\s+/).filter(Boolean),so=$('#sort').value;
  view=G.filter(x=>(type=='All'||x.type==type)&&w.every(k=>x.find.includes(k)));
  if(so)view.sort((a,b)=>so=='low'?(a.now||1/0)-(b.now||1/0):b.now-a.now);else view.sort((a,b)=>ty.indexOf(a.type)-ty.indexOf(b.type));
  $('#count').innerHTML=H(view.length==1?'countOne':'countMany',{n:view.length});
  let last;$('#rows').innerHTML=view.map(x=>{const h=!so&&type=='All'&&x.type!=last?`<h2>${esc(x.type)}</h2>`:'';last=x.type;return h+row(x)}).join('')||`<div class="none"><b>${H('emptyTitle')}</b>${H('emptyText')}<button class="btn" id="clear">${H('showAll')}</button></div>`}
function bar(){const n=picks.size,e=$('#picked');e.hidden=!n||!$('#screen').hidden;if(!n)return;
  e.innerHTML=`<div><p>${H('picked',{n})}<button id="unpick">${H('clear')}</button></p>${n==2?`<button class="btn" id="docmp">${H('compare')}</button>`:''}<a class="btn main send" target="_blank" rel="noopener" href="${esc(wa([...picks]))}">${ic('send')}${H('sendShort')}</a></div>`}
function pick(c){picks.has(c)?picks.delete(c):picks.add(c);const r=$(`.r[data-c="${c}"]`);if(r){r.classList.toggle('on',picks.has(c));r.firstChild.setAttribute('aria-pressed',picks.has(c))}bar()}
const base=()=>S.link||location.origin+location.pathname;
const wa=c=>'https://wa.me/?text='+encodeURIComponent(`${W.message}\n\n${c.map(k=>BY[k]).filter(Boolean).slice(0,12).map(x=>`*${x.name}*\n${x.off>0?`${S.showOldPrice?`~${money(x.was)}~ `:''}${money(x.now)} ${T('messageOff',{percent:x.off})}`:x.now?money(x.now):W.askPrice}`).join('\n\n')}\n\n${W.messageLink}\n${base()}#s-${c.join('-')}`);
const scrollTop=()=>scrollTo(0,0);
$('#types').onclick=e=>{const b=e.target.closest('button');if(b){type=b.dataset.t;const x=$('#types').scrollLeft;list();$('#types').scrollLeft=x;scrollTop()}};
$('#q').oninput=()=>{list();scrollTop()};$('#q').onkeydown=e=>{if(e.key=='Enter')e.target.blur()};$('#sort').onchange=()=>{list();scrollTop()};
$('#rows').onclick=e=>{const t=e.target.closest('.tick');if(t)pick(t.parentNode.dataset.c);if(e.target.closest('#clear')){$('#q').value='';type='All';list()}};
$('#picked').onclick=e=>{if(e.target.closest('#unpick')){picks.clear();list();bar()}if(e.target.closest('#docmp'))go('c-'+[...picks].join('-'))};

// ---- 2. one machine, swipe for the next
let cur=null,run=[],depth=0;
const go=h=>{depth++;location.hash=h};
addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))depth++},true);
const close=()=>{if(depth>0){depth--;history.back()}else location.hash=''};
const slide=x=>`<div class="hero" data-g="${x.code}"><h2>${esc(x.name)}</h2>${price(x)}${stock(x)}${pic(x)}${x.spec.length&&S.keyFacts?`<dl class="facts">${x.spec.slice(0,S.keyFacts).map(s=>`<div><dt>${esc(s[0])}</dt><dd>${esc(s[1])}</dd></div>`).join('')}</dl>`:''}<button class="more">${H('details')}${ic('down')}</button></div><div class="full in" data-g="${x.code}"><h3>${H('details')}</h3>${specs(x)}</div>`;
const W0=()=>$('#slides').clientWidth;
function put(el,i){el.dataset.i=i;const x=run[i];el.hidden=!x;if(x&&el.dataset.code!=x.code){el.innerHTML=slide(x);el.dataset.code=x.code;el.scrollTop=0}}
function place(dx=0,ms=0){for(const el of document.querySelectorAll('.slide')){const k=el.dataset.i-cur;el.style.transition=ms?`transform ${ms}ms var(--ease)`:'none';el.style.transform=`translateX(${k*W0()+dx}px)`;el.inert=k!=0}}
function foot(){const x=run[cur];$('#pos').innerHTML=H('position',{n:cur+1,total:run.length});const p=$('.pick');p.setAttribute('aria-pressed',picks.has(x.code));$('#sendone').href=wa([x.code]);$('.arrow.l').hidden=cur==0;$('.arrow.n').hidden=cur==run.length-1}
let busy=false;
function step(d){if(busy)return;if(!run[cur+d]){place(0,220);return}busy=true;cur+=d;const ms=matchMedia('(prefers-reduced-motion:reduce)').matches?0:280;place(0,ms);foot();history.replaceState(null,'','#i-'+run[cur].code);
  setTimeout(()=>{for(const el of document.querySelectorAll('.slide')){const k=el.dataset.i-cur;if(Math.abs(k)>1)put(el,cur+d)}place();busy=false},ms+20)}
function machine(c){run=view.some(x=>x.code==c)?view:G;cur=run.findIndex(x=>x.code==c);
  $('#screen').innerHTML=`<div class="head"><button class="icon" data-x aria-label="Back">${ic('back')}</button><span id="pos"></span><span style="width:44px"></span></div><div id="slides"><div class="slide"></div><div class="slide"></div><div class="slide"></div></div><button class="icon arrow l" aria-label="Previous">${ic('back')}</button><button class="icon arrow n" aria-label="Next">${ic('next')}</button><div class="foot"><div class="in"><button class="btn pick"><i>${ic('tick')}</i>${H('compare')}</button><a class="btn main send" id="sendone" target="_blank" rel="noopener">${ic('send')}${H('send')}</a></div></div>`;
  document.querySelectorAll('.slide').forEach((el,k)=>put(el,cur+k-1));place();foot();
  const z=$('#slides');let x0,y0,t0,dx=0,drag=0,id;
  z.onpointerdown=e=>{if(busy||e.pointerType=='mouse')return;x0=e.clientX;y0=e.clientY;t0=e.timeStamp;dx=0;drag=0;id=e.pointerId};
  z.onpointermove=e=>{if(e.pointerId!==id)return;const mx=e.clientX-x0,my=e.clientY-y0;if(!drag&&Math.abs(mx)>8&&Math.abs(mx)>Math.abs(my)){drag=1;z.setPointerCapture(id)}if(drag){dx=run[cur+(mx<0?1:-1)]?mx:mx*.25;place(dx)}};
  z.onpointerup=z.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;if(!drag)return;const v=Math.abs(dx)/(e.timeStamp-t0);if(e.type=='pointerup'&&(Math.abs(dx)>W0()*.28||v>.45&&Math.abs(dx)>24))step(dx<0?1:-1);else place(0,220)}}

// ---- 3. compare two machines
function compare(a,b){const two=[a,b],k=[...new Set(two.flatMap(x=>x.spec.map(s=>s[0])))],val=(x,n)=>x.spec.find(s=>s[0]==n)?.[1];
  const line=(n,f)=>two.map(x=>{const v=f(x);return`<div data-g="${x.code}"><small>${n==W.youSave?H('youSave'):esc(n)}</small>${v?esc(v):`<span class="no" data-w="missing">${esc(W.missing)}</span>`}</div>`}).join('');
  $('#screen').innerHTML=`<div class="head"><button class="icon" data-x aria-label="Back">${ic('back')}</button><span>${H('compare')}</span><span style="width:44px"></span></div><div class="scroll"><div class="in" style="padding-bottom:calc(100px + var(--sb))"><div class="cmp">${two.map(x=>`<div class="pic" data-g="${x.code}">${pic(x)}${esc(x.name)}</div>`).join('')}${two.map(x=>`<div data-g="${x.code}">${x.off>0&&S.showOldPrice?`<s style="font-weight:400">${money(x.was)}</s>`:''}<strong>${cost(x)}</strong></div>`).join('')}${!S.showSaving?'':line(W.youSave,x=>money(x.was-x.now))}${k.map(n=>line(n,x=>val(x,n))).join('')}</div></div></div><div class="foot"><div class="in"><a class="btn main send" target="_blank" rel="noopener" href="${esc(wa([a.code,b.code]))}">${ic('send')}${H('sendBoth')}</a></div></div>`}

// ---- 4. what a customer sees from a link
function gift(xs){const ask=S.whatsapp&&`https://wa.me/${S.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(W.chatMessage+' '+xs.map(x=>x.name).join(', '))}`;
  $('#screen').innerHTML=`<div class="scroll"><div class="in gift"><h1 class="${S.logo&&S.logoAndName?'both':''}">${shop()}</h1><p>${H(xs.length==1?'giftOne':'giftMany',{n:xs.length})}</p>${xs.map(x=>`<article data-g="${x.code}"><div class="pic">${pic(x)}</div><h2>${esc(x.name)}</h2>${price(x)}${stock(x)}${specs(x)}</article>`).join('')}</div></div>${ask||S.customersSeeEverything?`<div class="foot"><div class="in">${S.customersSeeEverything?`<button class="btn" id="all">${H('seeAll')}</button>`:''}${ask?`<a class="btn main" target="_blank" rel="noopener" href="${esc(ask)}">${H('chat')}</a>`:''}</div></div>`:''}`}

// ---- moving between screens
function route(){const m=location.hash.match(/^#([ics])-([\d-]+)$/),c=m?m[2].split('-').filter(k=>BY[k]):[],s=$('#screen'),was=!s.hidden;
  const ok=m&&c.length&&(m[1]!='c'||c.length==2);if(!ok)depth=0;$('#toast').classList.remove('show');
  s.classList.toggle('still',was||!ready);s.hidden=!ok;document.body.classList.toggle('open',!!ok);$('#list').inert=!!ok;
  if(ok){if(m[1]=='i')machine(c[0]);if(m[1]=='c')compare(BY[c[0]],BY[c[1]]);if(m[1]=='s')gift(c.map(k=>BY[k]));document.hasFocus()&&s.focus({preventScroll:true})}else s.innerHTML='';bar()}
let ready=false;addEventListener('hashchange',route);screen.orientation?.addEventListener?.('change',size);addEventListener('resize',()=>{if($('#slides'))place()});
$('#screen').onclick=e=>{const t=e.target;if(t.closest('[data-x]'))close();if(t.closest('.l'))step(-1);if(t.closest('.n'))step(1);if(t.closest('#all'))location.hash='';
  if(t.closest('.pick')){pick(run[cur].code);foot();toast(!picks.has(run[cur].code)?W.removed:picks.size==1?W.pickedOne:picks.size==2?W.pickedTwo:T('picked',{n:picks.size}))}
  const m=t.closest('.more');if(m){const q=m.closest('.slide');q.scrollTo({top:q.querySelector('.full').offsetTop-50,behavior:'smooth'})}};
addEventListener('keydown',e=>{if($('#screen').hidden||$('#sheet').open)return;if(e.key=='Escape')close();if($('#slides')){if(e.key=='ArrowLeft')step(-1);if(e.key=='ArrowRight')step(1)}});
let tt;function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('show'),2600)}

// ---- small menu: add to phone, check prices
let ask=null,saved='';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}};
$('#more').onclick=()=>{const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent),on=matchMedia('(display-mode:standalone)').matches||navigator.standalone,d=keep('checked');
  $('#sheet').innerHTML=`<h2>${H('menuTitle')}</h2><p id="saved">${esc(saved)}</p>${d?`<p>${H('lastChecked')} ${esc(new Date(+d).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))}</p>`:''}<button class="btn main" id="fresh">${H('checkPrices')}</button>${on?'':`<h2 style="margin-top:22px">${H('phoneTitle')}</h2>${ask?`<button class="btn" id="inst">${H('addButton')}</button>`:`<ol data-w="${ios?'iphoneSteps':'androidSteps'}">${W[ios?'iphoneSteps':'androidSteps'].split('|').map(x=>`<li>${esc(x.trim())}</li>`).join('')}</ol>`}`}<button class="btn" id="shut">${H('close')}</button>`;$('#sheet').showModal()};
$('#sheet').onclick=async e=>{if(e.target==$('#sheet')||e.target.closest('#shut'))$('#sheet').close();if(e.target.closest('#inst')){ask.prompt();ask=null;$('#sheet').close()}const fb=e.target.closest('#fresh');if(fb){fb.disabled=true;const r=await refresh();$('#sheet').close();toast(r==null?(PRE?'This is a preview, so there is nothing to check':W.noInternet):r?W.newPrices:W.samePrices)}};
const say=t=>{saved=t;const e=$('#saved');if(e)e.textContent=t};

// ---- prices: open from the phone straight away, then look for newer ones
let text='';
async function refresh(){if(PRE)return null;try{const r=await fetch('goods.csv?new='+Date.now(),{cache:'no-store'});if(!r.ok)return null;const t=await r.text();keep('checked',Date.now());online=true;
    if(t!=text){load(t);text=t;const c=await caches.open('data');await c.put('goods.csv',new Response(t,{headers:{'Content-Type':'text/csv'}}));const y=scrollY;list();if($('#slides')||location.hash)route();scrollTo(0,y);pictures();return true}
    pictures();return false}catch{return null}}
async function pictures(){if(!('caches'in window)||PRE)return;try{const c=await caches.open('pictures'),all=[...new Set([...G.flatMap(x=>x.pic?[src(x.pic,1),src(x.pic)]:[]),...[S.logo,...Object.values(S.styles||{}).map(s=>s.pic)].filter(Boolean).map(p=>src(p)),...[...new Set(['Figtree',S.font,...Object.values(S.styles||{}).map(s=>s.font)])].filter(Boolean).concat('Inter').flatMap(f=>{f=f.toLowerCase().replace(/ /g,'-');return['fonts/'+f+'.woff2','fonts/'+f+'-naira.woff2']})])].map(u=>new URL(u,location).href),have=new Set((await c.keys()).map(r=>r.url)),want=all.filter(u=>!have.has(u));
    for(const u of have)if(!all.includes(u))c.delete(u);let left=want.length,bad=0;
    await Promise.all([0,1,2,3].map(async()=>{let u;while(u=want.shift()){try{const r=await fetch(u);if(r.ok)await c.put(u,r);else if(!u.includes('naira'))bad++}catch{bad++}left--;if(left)say(T('savingNote',{n:left}))}}));
    say(bad?T('notSaved',{n:bad}):navigator.serviceWorker?.controller||sw?W.savedNote:W.cannotSave);navigator.storage?.persist?.()}catch{say(W.cannotSave)}}
let sw=null;
(async()=>{try{if(PRE)text=PRE.goods;else{const c='caches'in window&&await caches.match('goods.csv').catch(()=>null);text=c?await c.text():await(await fetch('goods.csv')).text()}load(text)}
  catch(e){$('#rows').innerHTML=`<div class="none"><b>${H('errorTitle')}</b>${H('errorText')}</div>`;console.error(e);return}
  if(PRE)say('This is a preview. The real one saves itself on the phone.');
  list();route();ready=true;/*EDIT-READY*/
  if(!PRE&&'serviceWorker'in navigator){try{await navigator.serviceWorker.register('offline.js');sw=await navigator.serviceWorker.ready}catch(e){console.error(e)}}
  refresh()})();
addEventListener('online',()=>refresh());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready)refresh()});
/*EDIT*/
}
