// The old address. This clears away what the old app kept on the phone, and keeps only the page that sends you on.
const C='kids-root-1',F=['./','index.html'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  let old=0;for(const k of await caches.keys())if(k.startsWith('pepe-')||(k.startsWith('kids-root-')&&k!==C)){old=1;await caches.delete(k);}
  await self.clients.claim();
  // a phone with the old app open goes straight to the new one
  if(old)for(const w of await self.clients.matchAll({type:'window'})){const u=new URL(w.url);if(u.pathname===new URL('./',self.location).pathname||u.pathname.endsWith('/kids-explorer/index.html'))w.navigate(w.url).catch(()=>{});}
})());});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.mode!=='navigate'||u.origin!==location.origin||u.pathname.replace(/index\.html$/,'')!==new URL('./',self.location).pathname)return;
  e.respondWith(fetch(e.request).catch(()=>caches.match('index.html')));});
