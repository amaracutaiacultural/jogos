const C='empilha-v1',F=['empilha-app.html','empilha-app.webmanifest','empilha-icone.png','empilha-icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* rede primeiro (pega atualizações); sem internet, usa a cópia guardada */
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),f=u.pathname.split('/').pop();
  if(e.request.method!=='GET'||!F.includes(f))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(f,k))}return r}).catch(()=>caches.match(f)));
});
