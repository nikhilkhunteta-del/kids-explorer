// Pepe's Quest: keeps every file on the phone so the app works with no signal.
const LIST='assets.json';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{
  const list=await (await fetch(LIST,{cache:'no-store'})).json();const c=await caches.open(list.cache);
  // a few at a time, so a slow connection doesn't fail the whole lot
  for(let i=0;i<list.files.length;i+=8){await Promise.all(list.files.slice(i,i+8).map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})));}
})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const list=await (await fetch(LIST,{cache:'no-store'})).json().catch(()=>null);
  if(list){for(const k of await caches.keys())if(k.startsWith('pepe-')&&k!==list.cache)await caches.delete(k);}
  await self.clients.claim();})());});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.pathname.endsWith('/'+LIST))return;
  e.respondWith((async()=>{
    const hit=await caches.match(e.request,{ignoreSearch:true});if(hit)return hit;
    try{const r=await fetch(e.request);
      // fonts from Google are kept too, the first time they load
      if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)||u.origin===location.origin){const c=await caches.open('pepe-runtime');c.put(e.request,r.clone());}
      return r;}catch(err){const any=await caches.match(e.request,{ignoreSearch:true,ignoreVary:true});if(any)return any;
      if(e.request.mode==='navigate'){const idx=await caches.match('./');if(idx)return idx;}throw err;}
  })());});
