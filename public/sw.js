const CACHE_PREFIX='chemistry-shell-';
const VERSION_URL='./version.json';
let currentVersion='1';
self.addEventListener('install',event=>{event.waitUntil((async()=>{try{const r=await fetch(VERSION_URL,{cache:'no-store'});if(r.ok){const v=await r.json();currentVersion=String(v.version||1);}}catch{}const cache=await caches.open(CACHE_PREFIX+currentVersion);await cache.addAll(['./','./index.html','./manifest.json','./icon.svg','./version.json']);})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith(CACHE_PREFIX)&&k!==CACHE_PREFIX+currentVersion).map(k=>caches.delete(k)));await self.clients.claim();})());});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin||url.pathname.includes('/version.json'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_PREFIX+currentVersion);
    const cached=await cache.match(request);
    if(request.mode==='navigate'){
      try{const fresh=await fetch(request);if(fresh.ok)cache.put(request,fresh.clone());return fresh;}catch{return cached||Response.error();}
    }
    if(cached)return cached;
    try{const response=await fetch(request);if(response.ok&&url.pathname.startsWith(new URL('./',self.registration.scope).pathname))cache.put(request,response.clone());return response;}catch{return Response.error();}
  })());
});