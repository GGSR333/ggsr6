const CACHE='ggsr-v60-independent-icon-final';
const ASSETS=['./index.html','./manifest.json','./cover.jpg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 e.respondWith(caches.open(CACHE).then(async c=>{
 if(e.request.mode==='navigate')return (await c.match('./index.html'))||fetch(e.request);
 return (await c.match(e.request))||fetch(e.request);
 }));
});
