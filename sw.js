const CACHE='ggsr-v60-language-20261205';
const ASSETS=['./index.html','./manifest.json','./cover.jpg','./icon-192.png','./icon-512.png'];

self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
});

self.addEventListener('activate',e=>{
 e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(CACHE).then(async c=>{
 if(e.request.mode==='navigate'){
 try{
 const r=await fetch(e.request);
 if(r.ok)await c.put('./index.html',r.clone());
 return r;
 }catch{
 return await c.match('./index.html');
 }
 }
 return (await c.match(e.request))||fetch(e.request);
 }));
});
