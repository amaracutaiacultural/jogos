/* Maracutaia Tycoon sem internet (principalmente para iPhone): rede primeiro, cópia guardada se falhar. */
const C='maracutaia-v2';
const ARQ=['maracutaia.html','compartilhar.js','comum.js','ideias.js','arte/client/vendor/firebase-app-compat.js','arte/client/vendor/firebase-auth-compat.js','arte/client/vendor/firebase-firestore-compat.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ARQ)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const nome=u.pathname.slice(new URL('./',location.href).pathname.length);if(!ARQ.includes(nome))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(nome,k)))}return r}).catch(()=>caches.match(nome,{ignoreSearch:true}).then(r=>r||Response.error())))});
