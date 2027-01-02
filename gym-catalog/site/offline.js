// KEEPS THE CATALOG ON THE PHONE. Change the number below whenever index, style or app is edited.
const VERSION='catalog-2';
const FILES=['./','style.css','app.js','settings.js','goods.csv','manifest.webmanifest','phone-icon.png','fonts/figtree-latin-ext.woff2','fonts/figtree-latin.woff2','fonts/inter-latin-ext.woff2','fonts/inter-latin.woff2','fonts/plus-jakarta-sans-latin-ext.woff2','fonts/plus-jakarta-sans-latin.woff2','fonts/archivo-latin-ext.woff2','fonts/archivo-latin.woff2','fonts/nunito-latin-ext.woff2','fonts/nunito-latin.woff2','fonts/sora-latin-ext.woff2','fonts/sora-latin.woff2'];
addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(VERSION);await c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));await skipWaiting()})()));
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('catalog-')&&k!=VERSION)await caches.delete(k);await clients.claim()})()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||u.search.startsWith('?new='))return;
  e.respondWith((async()=>{
    if(u.pathname.endsWith('/settings.js')){const c=await caches.open(VERSION),old=await c.match('settings.js');const fresh=fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok)c.put('settings.js',r.clone());return r});if(old){e.waitUntil(fresh.catch(()=>{}));return old}return fresh}
    if(e.request.mode=='navigate'){const c=await caches.open(VERSION);return await c.match('./')||fetch(e.request)}
    return await caches.match(e.request)||fetch(e.request)})())});
