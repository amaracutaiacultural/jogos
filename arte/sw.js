/* Arte & Caos offline. REDE PRIMEIRO, sempre revalidando: quem está online recebe a versão nova
 * na hora; o cache só entra sem internet. Suba V apenas para jogar fora arquivos antigos guardados.
 * O nome tem prefixo porque o github.io divide o cache entre todos os jogos do mesmo endereço. */
const PRE='arte-caos-',V=PRE+'v1';
const BASE=['./','index.html','manifest.webmanifest','assets/marker.woff2','assets/icon-180.png','assets/icon-192.png','assets/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(V),list=[...BASE];
 // tudo o que o index.html carrega, sem precisar manter lista à mão
 const html=await(await fetch('index.html',{cache:'no-cache'})).text();
 for(const m of html.matchAll(/(?:src|href)="((?:client|shared|assets)\/[^"]+)"/g))list.push(m[1]);
 await Promise.allSettled([...new Set(list)].map(u=>c.add(new Request(u,{cache:'no-cache'}))));
 await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PRE)&&k!==V)await caches.delete(k);
 await self.clients.claim();})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||!r.url.startsWith(self.registration.scope)||/\/socket\.io\/|login-app\.html/.test(u.pathname)||r.headers.has('range'))return;
 e.respondWith((async()=>{
  const nav=r.mode==='navigate';
  try{const res=await fetch(r.url,{cache:'no-cache',credentials:'same-origin'});
   if(res.status===200&&!res.redirected){const copy=res.clone();e.waitUntil(caches.open(V).then(c=>c.put(nav?u.pathname:r,copy)));}
   return res.redirected&&nav?Response.redirect(res.url):res;}
  catch(err){const c=await caches.open(V),hit=await c.match(nav?u.pathname:r)||await c.match(r,{ignoreSearch:true})||(nav&&await c.match('index.html'));if(hit)return hit;throw err;}})());});
