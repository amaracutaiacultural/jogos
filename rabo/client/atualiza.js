/* avisa quando há versão nova no site (vale também para o app Android, que abre o site) */
(()=>{
const tag=document.querySelector('script[src^="client/atualiza.js"]'),minha=+(tag.src.split("v=")[1]||0);
let nova=0,notas="",ultima=0;
const app=/RaboApp/.test(navigator.userAgent); // no app os arquivos vão dentro do APK: novidade = baixar o app de novo
function mostra(){for(const id of["menu","end"]){const t=document.getElementById(id);let b=t.querySelector(".atualiza");
 if(!b){b=document.createElement("button");b.className="atualiza";t.insertBefore(b,t.firstChild);b.onclick=()=>{if(app){location.href="Rabo-Solto.apk?v="+nova;return}const q=new URLSearchParams(location.search);q.set("v",nova);location.replace(location.pathname+"?"+q)}}
 b.textContent=app?"🔔 Novidade! Toque para baixar o app novo":"🔔 Novidade! Toque para atualizar";if(notas){const s=document.createElement("small");s.textContent=notas;b.appendChild(s)}}}
function olha(){if(Date.now()-ultima<30000)return;ultima=Date.now();
 fetch("versao.json?t="+ultima,{cache:"no-store"}).then(r=>r.json()).then(d=>{if(+d.v>minha){nova=+d.v;notas=String(d.notas||"").slice(0,120);mostra()}}).catch(()=>{})}
olha();setInterval(olha,120000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)olha()});
})();
