const CACHE='ggsr-v60-recovery-r1-r3-20261212';
const ASSETS=['./index.html','./manual.html','./manifest.json','./cover.jpg','./icon-192.png','./icon-512.png'];
const SCOPE=new URL(self.registration.scope);
const assetURLs=new Set(ASSETS.map(path=>new URL(path,SCOPE).href));
function cacheKey(url){
  const u=new URL(url);
  if(u.origin!==SCOPE.origin || !u.pathname.startsWith(SCOPE.pathname))return null;
  u.search='';u.hash='';
  if(u.pathname===SCOPE.pathname)return new URL('./index.html',SCOPE).href;
  return assetURLs.has(u.href)?u.href:null;
}
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(path=>new Request(new URL(path,SCOPE),{cache:'reload'})))));
});
// No skipWaiting: existing open sessions can finish naturally. Preserve other caches.
self.addEventListener('activate',e=>{
  e.waitUntil(self.clients.claim());
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const key=cacheKey(e.request.url);
  if(!key)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    if(e.request.mode==='navigate'){
      try{
        const r=await fetch(e.request,{cache:'no-cache'});
        if(r.ok && !r.redirected && (r.headers.get('content-type')||'').includes('text/html')){
          try{await c.put(key,r.clone());}catch(err){/* still return online page */}
        }
        return r;
      }catch(err){
        return (await c.match(key))||new Response('Offline: page not cached.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    }
    return (await c.match(key))||fetch(e.request);
  }));
});
