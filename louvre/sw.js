// Keeps every file of this page on the phone, so it works with no signal. Made by build.py. Version trufflelouvre-0d7198c6b8
const PRE='trufflelouvre-';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{
  const l=await (await fetch('assets.json',{cache:'no-store'})).json(),c=await caches.open(l.cache),old=[];
  for(const k of await caches.keys())if(k.startsWith(PRE)&&k!==l.cache){const o=await caches.open(k),r=await o.match('__list');if(r)old.push({o,h:(await r.json()).hash||{}});}
  const one=async f=>{for(const x of old)if(x.h[f]===l.hash[f]){const r=await x.o.match(f);if(r)return c.put(f,r);}await c.add(new Request(f,{cache:'reload'}));};
  for(let i=0;i<l.files.length;i+=6)await Promise.all(l.files.slice(i,i+6).map(f=>one(f).catch(()=>one(f).catch(()=>{}))));
  await c.put('__list',new Response(JSON.stringify(l)));})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const l=await (await fetch('assets.json',{cache:'no-store'})).json().catch(()=>null);
  if(l)for(const k of await caches.keys())if(k.startsWith(PRE)&&k!==l.cache)await caches.delete(k);await self.clients.claim();})().catch(()=>{}));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/assets.json'))return;
  e.respondWith((async()=>{const hit=await match(e.request);if(hit)return hit;
    try{return await fetch(e.request);}catch(err){if(e.request.mode==='navigate'){const i=await match('./');if(i)return i;}throw err;}})());});
// audio players ask for part of a file: answer from the saved copy
async function match(req){for(const k of (await caches.keys()).filter(k=>k.startsWith(PRE)).reverse()){const c=await caches.open(k),r=await c.match(req,{ignoreSearch:true,ignoreVary:true});if(!r)continue;
  const g=req.headers&&req.headers.get('range'),m=g&&/bytes=(\d+)-(\d*)/.exec(g);if(!m)return r;
  const b=await r.arrayBuffer(),s=+m[1],n=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(s,n+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${s}-${n}/${b.byteLength}`,'Content-Length':String(n-s+1)}});}}
