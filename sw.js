/* MAIR Asset Tracker service worker — works fully offline */
const CDN=["https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js", "https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/iife/reader/index.js", "https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/reader/zxing_reader.wasm", "https://cdn.jsdelivr.net/npm/jsbarcode@3.12.3/dist/JsBarcode.all.min.js"];const V='545758cdab',SHELL='at-shell-'+V,DATA='at-data';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(SHELL);await c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})));await Promise.all(CDN.map(u=>fetch(u,{mode:'cors'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})));
  const d=await caches.open(DATA);try{const r=await fetch('data.json',{cache:'reload'});if(r.ok)await d.put('data.json',r);}catch(err){}})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('at-shell-')&&k!==SHELL)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;if(CDN.includes(u.href)){e.respondWith(caches.open(SHELL).then(c=>c.match(u.href).then(h=>h||fetch(e.request).then(r=>{if(r.ok)c.put(u.href,r.clone());return r;}))));return;}if(u.origin!==location.origin)return;
  if(u.pathname.endsWith('/data.json')||u.pathname.endsWith('/config.js')){ // network first so a newly published list is seen; offline → last copy
    e.respondWith((async()=>{const d=await caches.open(DATA);try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok){d.put(u.pathname,r.clone());return r;}}catch(err){}return (await d.match(u.pathname))||new Response('{"version":"empty","rows":[]}',{headers:{'Content-Type':'application/json'}});})());return;}
  const page=e.request.mode==='navigate'||/(\/|index\.html)$/.test(u.pathname);
  if(page){e.respondWith((async()=>{const c=await caches.open(SHELL);try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok){c.put('index.html',r.clone());return r;}}catch(err){}return (await c.match('index.html'))||Response.error();})());return;}
  e.respondWith((async()=>{const c=await caches.open(SHELL);const hit=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await c.match('index.html'):null);
    if(hit)return hit;try{return await fetch(e.request);}catch(err){return e.request.mode==='navigate'?(await c.match('index.html')):Response.error();}})());
});
