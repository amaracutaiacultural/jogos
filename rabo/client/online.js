/* Sala online: criar, convidar, entrar e receber a partida do servidor. */
(function(){
"use strict";
const $=id=>document.getElementById(id),G=window.GAME;
/* endereço do servidor de partidas; no próprio servidor usa a mesma origem */
const SERVIDOR=/github\.io$/.test(location.hostname)?"https://rabo-solto.onrender.com":location.origin;
let so=null,sala=null,info=null,carregando=null,rede=null;
const guarda=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}},le=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const aviso=t=>{$("onaviso").textContent=t||""};
function biblioteca(){return carregando||(carregando=new Promise((ok,erro)=>{const s=document.createElement("script");s.src="client/vendor/socket.io.min.js";s.onload=ok;s.onerror=()=>{carregando=null;erro()};document.head.appendChild(s)}))}
function conecta(){
 return biblioteca().then(()=>{
  if(so)return so;
  so=io(SERVIDOR,{reconnectionDelayMax:3000});
  let cheio=null;
  so.on("connect",()=>{aviso("");if(sala)so.emit("entrar",{code:sala.code,token:sala.token,g:1},r=>{if(r.erro){G.say(r.erro);volta(r.erro)}})});
  so.on("connect_error",()=>aviso("Acordando o servidor… pode levar até 1 minuto."));
  so.on("disconnect",()=>{aviso("Conexão caiu. Reconectando…");if(sala)G.say("Reconectando…")});
  so.on("pedido",pedido_);
  so.on("aceito",r=>{entrou(r);if(r.assiste)setTimeout(()=>G.say("Você assiste esta e joga a próxima."),900)});
  so.on("recusado",r=>aviso(r.erro));
  so.on("troca",m=>G.troca(m.t,m.nome,m.veste));
  so.on("sala",m=>{info=m;if(rede){rede.anfitriao=m.anfitriao;G.anfitriao(m.anfitriao)}pinta()});
  so.on("inicio",m=>(cheio=Object.assign({ev:[]},m.estado))&&G.inicia(m,rede={team:m.equipe,anfitriao:!!(info&&info.anfitriao),
    cmd:d=>so.emit("cmd",d),chat:m=>so.emit("chat",m),voz:a=>so.emit("voz",a),mira:a=>so.emit("mira",a),revanche:()=>so.emit("comecar"),sair}));
  so.on("estado",d=>{if(!cheio)return;cheio=RS.remonta(cheio,d);G.estado(cheio)});
  so.on("mira",a=>G.mira(a));
  so.on("chat",d=>CONVERSA.chegou(d.t,d.nome,d.m));
  so.on("voz",d=>CONVERSA.voz(d.t,d.nome,d.a));
  return so});
}
function entrou(r){
 if(r.erro){aviso(r.erro);return}
 if(r.pendente){aviso("A partida está rolando. Esperando o dono da sala aceitar…");return}
 sala={code:r.code,token:r.token};guarda("rabo_sala",JSON.stringify(sala));aviso("");
}
/* alguém quer entrar no meio da partida: o dono decide sem sair do jogo */
function pedido_(m){
 const c=document.createElement("div"),p=document.createElement("p");c.className="pedido";p.textContent=m.nome+" quer entrar na partida";
 c.style.cssText="position:fixed;left:50%;top:calc(70px + env(safe-area-inset-top));transform:translateX(-50%);z-index:60;width:min(320px,90vw);box-sizing:border-box;padding:12px;border-radius:16px;background:#1c1933f5;color:#fff;border:2px solid #ffd23f;text-align:center;font:700 15px system-ui,sans-serif";
 p.style.margin="0 0 10px";c.appendChild(p);
 const fim=setTimeout(()=>c.remove(),30000);
 for(const[txt,sim,cor]of[["Aceitar",true,"#8ee85a"],["Recusar",false,"#ff8a9a"]]){const b=document.createElement("button");b.textContent=txt;
  b.style.cssText="min-height:44px;width:46%;margin:0 2%;border:0;border-radius:12px;font:700 15px system-ui,sans-serif;color:#141021;background:"+cor;
  b.onclick=()=>{clearTimeout(fim);c.remove();so&&so.emit("responder",{id:m.id,sim})};c.appendChild(b)}
 document.body.appendChild(c);if(navigator.vibrate)try{navigator.vibrate(80)}catch(e){}
}
function esquece(){sala=null;info=null;guarda("rabo_sala",null)}
function sair(){if(so&&sala)so.emit("sair");esquece();pinta()}
function volta(msg){esquece();G.sai();G.tela("online");pinta();aviso(msg)}
function nome(){const n=$("apelido").value.trim();if(!n){aviso("Escreva seu apelido primeiro.");$("apelido").focus();return null}guarda("rabo_nome",n);return n}
function pede(ev,d){aviso("Conectando…");conecta().then(s=>{const t=setTimeout(()=>aviso("Acordando o servidor… pode levar até 1 minuto."),2500);s.emit(ev,d,r=>{clearTimeout(t);entrou(r)})}).catch(()=>aviso("Sem conexão. Tente de novo."))}

function pinta(){
 const dentro=!!(sala&&info);$("onfora").hidden=dentro;$("onsala").hidden=!dentro;botaoVolta();
 if(!dentro)return;
 $("oncodigo").textContent=info.code;
 const box=$("onlista");box.innerHTML="";
 info.jogadores.forEach((j,i)=>{const d=document.createElement("span");d.style.background=ART.CORES[i%6];d.textContent=j.nome+(i===info.eu?" (você)":"")+(j.on?"":" · fora");box.appendChild(d)});
 const c=info.cfg;
 for(const b of document.querySelectorAll("[data-on]")){const[k,v]=b.dataset.on.split(":");b.classList.toggle("on",String(c[k])===v);b.disabled=!info.anfitriao||(k==="robos"&&+v>6-info.jogadores.length)}
 G.miniaturas($("onmapas"),id=>so&&so.emit("ajustar",{mapa:id}));
 for(const b of $("onmapas").children){b.classList.toggle("on",b.dataset.mapa===c.mapa);b.disabled=!info.anfitriao}
 const box_=$("onmapas"),sel=box_.querySelector(".on");if(sel)box_.scrollLeft+=sel.getBoundingClientRect().left-box_.getBoundingClientRect().left-(box_.clientWidth-sel.offsetWidth)/2;
 const m=RS.MAPAS.find(q=>q.id===c.mapa);$("onmapanome").textContent="Mapa: "+(m?m.nome:"Surpresa")+(info.anfitriao?" (toque para trocar)":" · quem criou a sala escolhe");
 const sozinho=info.jogadores.length<2&&!c.robos;
 $("oncomecar").hidden=!info.anfitriao;$("oncomecar").disabled=sozinho;
 $("onespera").textContent=info.anfitriao?(sozinho?"Convide um amigo ou coloque um robô.":""):"Esperando o anfitrião começar…";
}
$("onlinebtn").onclick=()=>{ART.unlock();G.tela("online");pinta();aviso("");fetch(SERVIDOR+"/ok").catch(()=>{});biblioteca().catch(()=>{})};
$("oncriar").onclick=()=>{const n=nome();if(n)pede("criar",{nome:n,veste:PERFIL.le().veste,g:1})};
$("onentrar").onclick=()=>{const n=nome(),c=$("codigo").value.trim().toUpperCase();if(!n)return;if(c.length!==4){aviso("O código tem 4 letras.");return}pede("entrar",{nome:n,code:c,veste:PERFIL.le().veste,aceite:true,g:1})};
$("oncomecar").onclick=()=>so&&so.emit("comecar");
$("onconvidar").onclick=()=>{const url=location.origin+location.pathname+"?sala="+info.code,texto="Bora jogar Rabo Solto! Sala "+info.code;
 const copia=()=>navigator.clipboard.writeText(url).then(()=>aviso("Link copiado. Cole no grupo!"),()=>aviso(url));
 if(window.Android)Android.compartilha(texto+" "+url);else if(navigator.share)navigator.share({title:"Rabo Solto",text:texto,url}).catch(e=>{if(e.name!=="AbortError")copia()});else copia()};
$("onsair").onclick=()=>{sair();aviso("")};
$("onvoltar").onclick=()=>{sair();aviso("");G.tela("menu")};
for(const b of document.querySelectorAll("[data-on]"))b.onclick=()=>{const[k,v]=b.dataset.on.split(":");so.emit("ajustar",{[k]:k==="mapa"||k==="clima"||k==="formato"?v:+v})};
$("apelido").value=le("rabo_nome")||"";
/* convite (?sala=ABCD) ou volta depois de o celular recarregar a página */
const convite=(new URLSearchParams(location.search).get("sala")||"").toUpperCase().slice(0,4);
/* ao abrir o jogo ninguém é jogado numa sala: o convite só preenche o código, e a sala anterior vira um botão */
function salva(){try{return JSON.parse(le("rabo_sala"))}catch(e){return null}}
function botaoVolta(){const v=salva();$("onretorna").hidden=!v||!!sala;if(v)$("onretorna").textContent="Voltar à sala "+v.code}
$("onretorna").onclick=()=>{const v=salva();if(!v)return;aviso("Conectando…");
 conecta().then(so_=>so_.emit("entrar",{code:v.code,token:v.token,g:1},r=>{if(r.erro){esquece();botaoVolta();aviso("A sala "+v.code+" já fechou. Crie outra ou digite um código.")}else{entrou(r);pinta()}})).catch(()=>aviso("Sem conexão. Tente de novo."))};
window.SALA_ATUAL=()=>sala?sala.code:'';
/* convite do Salão: ?criar= abre a sala e ?entrar=LETRAS entra nela (o número do ?criar= não vale aqui: o servidor sorteia 4 letras) */
const pedido=new URLSearchParams(location.search),criar=pedido.get("criar"),entrar=(pedido.get("entrar")||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4);
G.pronto.then(()=>{
 if(criar||entrar){
  {const para=pedido.get('para');if(criar&&para)try{sessionStorage.setItem('salao_avisar',JSON.stringify({para,em:Date.now()}))}catch(e){}}
  try{history.replaceState(null,"",location.pathname)}catch(e){}
  if(!$("apelido").value)$("apelido").value=(le("salao_apelido")||le("salao_nome")||"Jogador").slice(0,$("apelido").maxLength>0?$("apelido").maxLength:12);
  $("onlinebtn").onclick();if(!criar)$("codigo").value=entrar;$(criar?"oncriar":"onentrar").onclick();return}
 if(!convite)return;
 try{history.replaceState(null,"",location.pathname)}catch(e){}
 $("onlinebtn").onclick();$("codigo").value=convite;aviso($("apelido").value?"Toque em Entrar para ir à sala "+convite+".":"Escreva seu apelido e toque em Entrar.")
});
})();
