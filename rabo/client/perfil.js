/* Pontos, loja "Meu bando" e ranking geral. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const le_=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}},grava_=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const PERFIL={
 le(){const p=Object.assign({pontos:0,total:0,vitorias:0,partidas:0,quedas:0,comprados:[],veste:{}},le_("rabo_perfil",{}));return p},
 grava(p){grava_("rabo_perfil",p)}};

/* ---------- loja ---------- */
let sel=0;
const GRUPOS=[["c","Cabeça"],["r","Rosto"],["n","Pescoço"],["t","Costas"],["p","Pele"],["f","Rastro do tiro"]];
let aba="c";
function desenha(cv,n,q){const x=cv.getContext("2d");x.clearRect(0,0,cv.width,cv.height);x.save();x.scale(cv.width/172,cv.height/172);x.translate(-14,-16);ART.desenha(x,n,n,q,0);x.restore()}
function loja(){
 const p=PERFIL.le();$("saldo").textContent=p.pontos+" pontos para gastar · "+p.comprados.length+" de "+RS.ITENS.length+" itens";
 const abas=$("lojaabas");abas.innerHTML="";for(const[tipo,titulo]of GRUPOS){const b=document.createElement("button");b.textContent=titulo;b.dataset.aba=tipo;if(tipo===aba)b.className="on";b.onclick=()=>{aba=tipo;loja()};abas.appendChild(b)}
 const c=$("chars");c.innerHTML="";
 ART.CHARS.forEach((nome,n)=>{const b=document.createElement("button"),cv=document.createElement("canvas");cv.width=cv.height=96;desenha(cv,n,p.veste[n]);
  b.append(cv,document.createTextNode(nome[0].toUpperCase()+nome.slice(1)));if(n===sel)b.className="on";b.onclick=()=>{sel=n;loja()};c.appendChild(b)});
 desenha($("prova"),sel,p.veste[sel]);
 const box=$("itens");box.innerHTML="";
 for(const tipo of[aba]){
  for(const i of RS.ITENS.filter(i=>i.tipo===tipo)){const tem=p.comprados.includes(i.id),usa=p.veste[sel]&&p.veste[sel][tipo]===i.id,b=document.createElement("button"),s=document.createElement("small");
   b.textContent=i.nome;s.textContent=usa?"usando · toque para tirar":tem?"toque para usar":i.preco+" pontos";b.appendChild(s);b.dataset.item=i.id;
   if(usa)b.className="on";else if(!tem&&p.pontos<i.preco)b.className="falta";
   b.onclick=()=>{const q=PERFIL.le();if(!q.comprados.includes(i.id)){if(q.pontos<i.preco){s.textContent="faltam "+(i.preco-q.pontos)+" pontos";return}q.pontos-=i.preco;q.comprados.push(i.id);ART.play("s_vitoria","efeitos",.5)}else ART.play("s_selecao","efeitos",.6);
    const v=q.veste[sel]||(q.veste[sel]={});if(v[tipo]===i.id&&tem)delete v[tipo];else v[tipo]=i.id;PERFIL.grava(q);loja()};
   box.appendChild(b)}}
}
$("vestetodas").onclick=()=>{const p=PERFIL.le(),v=p.veste[sel]||{};for(let n=0;n<6;n++)p.veste[n]=Object.assign({},v);PERFIL.grava(p);loja()};
$("bandobtn").onclick=()=>{ART.unlock();loja();window.GAME.tela("loja")};

/* ---------- ranking geral: mensagens retidas em servidores MQTT públicos, como no Empilha ---------- */
const URLS=window.BROKERS||["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt"],RAIZ="maracutaia/rabosolto/v1/ranking/";
const dados=new Map();let ordem="s";let cl=[],carregando=null,desde=0,pintando=0;
const limpa=t=>String(t).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,"").trim().slice(0,12);
function pid(){let p=le_("rabo_pid","");if(!p){p=Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>b.toString(36).padStart(2,"0")).join("");grava_("rabo_pid",p)}return p}
const nome=()=>{try{return limpa(localStorage.getItem("rabo_rank")||"")}catch(e){return""}};
function meu(){const p=PERFIL.le(),n=nome();return n&&p.total>0?{n,s:p.total,v:p.vitorias,q:p.quedas,d:p.dano||0,a:p.acertos||0,t:p.tiros||0,m:p.maior||0,u:window.CONTA&&CONTA.uid||undefined}:null}
function lib(){return window.mqtt?Promise.resolve():carregando||(carregando=new Promise((ok,no)=>{const s=document.createElement("script");s.src="client/vendor/mqtt.min.js";s.onload=ok;s.onerror=()=>{carregando=null;no()};document.head.appendChild(s)}))}
function envia(c){const m=meu();if(m&&c.connected)c.publish(RAIZ+pid(),JSON.stringify(m),{retain:true,qos:1})}
function recebe(topico,msg){try{
 if(!topico.startsWith(RAIZ)||!msg.length||msg.length>260)return;let id=topico.slice(RAIZ.length);if(!/^[a-z0-9]{8,24}$/.test(id))return;
 const o=JSON.parse(msg.toString()),num=v=>Number.isInteger(v)&&v>=0&&v<1e7?v:0,n=limpa(o.n);if(!n||!num(o.s))return;
 if(typeof o.u==="string"&&/^[A-Za-z0-9]{20,40}$/.test(o.u))id=o.u;
 if(!dados.has(id)&&dados.size>=2000)return;const velho=dados.get(id);if(!velho||num(o.s)>=velho.s){dados.set(id,{n,s:num(o.s),v:num(o.v),q:num(o.q),d:num(o.d),a:num(o.a),t:num(o.t),m:num(o.m)});agenda()}
}catch(e){}}
function conecta(){
 return lib().then(()=>{if(cl.length)return;desde=Date.now();setTimeout(agenda,9000);
  for(const u of URLS){const c=mqtt.connect(u,{clientId:"rabo-"+Math.random().toString(36).slice(2,12),connectTimeout:8000,reconnectPeriod:5000,keepalive:30});
   c.on("connect",()=>{c.subscribe(RAIZ+"+");envia(c);agenda()});c.on("message",recebe);c.on("error",()=>{});c.on("close",agenda);cl.push(c)}})}
function agenda(){clearTimeout(pintando);pintando=setTimeout(pinta,150)}
function pinta(){
 const eu=window.CONTA&&CONTA.uid||pid(),todos=new Map(dados),m=meu();if(m){todos.delete(pid());todos.set(eu,m)}
 const mira=e=>(e.t||0)>=5?Math.round(100*e.a/e.t):0,por={s:e=>e.s,d:e=>e.d||0,mira,q:e=>e.q,v:e=>e.v,m:e=>e.m||0}[ordem];
 const l=[...todos].sort((a,b)=>por(b[1])-por(a[1])||b[1].s-a[1].s),ol=$("ranklista");ol.innerHTML="";
 const abas=$("rankabas");abas.innerHTML="";for(const[k,t]of[["s","Pontos"],["d","Dano"],["mira","Mira"],["q","Quedas"],["v","Vitórias"],["m","Porrada"]]){const b=document.createElement("button");b.textContent=t;b.dataset.ord=k;if(k===ordem)b.className="on";b.onclick=()=>{ordem=k;pinta()};abas.appendChild(b)}
 const linha=([id,e],i)=>{const li=document.createElement("li"),a=document.createElement("span"),d=document.createElement("small"),b=document.createElement("b");a.textContent=(i+1)+"º "+e.n;d.textContent=e.v+" vit. · "+e.q+" quedas · "+(e.d||0)+" dano"+((e.t||0)>=5?" · mira "+mira(e)+"%":"");b.textContent=ordem==="mira"?((e.t||0)>=5?mira(e)+"%":"-"):por(e);li.append(a,d,b);if(id===eu)li.className="eu";ol.appendChild(li)};
 l.slice(0,20).forEach(linha);const pos=l.findIndex(x=>x[0]===eu);if(pos>=20)linha(l[pos],pos);
 $("rankentra").hidden=!!nome();
 piscaBotao(l,eu,por,mira);
 $("rankestado").textContent=cl.some(c=>c.connected)?(l.length?"● ao vivo":"● ao vivo · ninguém pontuou ainda"):desde&&Date.now()-desde>8500?"Sem conexão com o ranking agora.":"Conectando…";
}
/* ranking no Pisca Pisca: um botão só, que lê a lista do momento */
let visto=null,botaoPisca=null;
function piscaBotao(l,eu,por,mira){
 visto={l,eu,por,mira,ordem};
 if(!botaoPisca&&l.length&&window.PiscaShare)botaoPisca=PiscaShare.botao($("ranking"),()=>{const{l,eu,por,mira,ordem}=visto,titulo={s:"Pontos",d:"Dano",mira:"Mira",q:"Quedas",v:"Vitórias",m:"Porrada"}[ordem],valor=e=>ordem==="mira"?((e.t||0)>=5?mira(e)+"%":"-"):String(por(e));
  const top=l.slice(0,10).map(([id,e],i)=>({pos:i+1,nome:e.n,valor:valor(e),eu:id===eu})),pos=l.findIndex(x=>x[0]===eu);if(pos>=10)top[9]={pos:pos+1,nome:l[pos][1].n,valor:valor(l[pos][1]),eu:true};
  return{jogo:"Rabo Solto",tipo:"ranking",titulo:"Ranking geral · "+titulo,destaque:pos>=0?(pos+1)+"º lugar":undefined,ranking:top,cores:{fundo:"#1d1630",tinta:"#fff3d6",realce:"#ffc43d"},legenda:"Ranking geral do Rabo Solto"}},{texto:"Compartilhar ranking"});
}
const RANK={publica(){if(meu())conecta().then(()=>cl.forEach(envia)).catch(()=>{})},
 /* no fim da partida: quem já tem apelido sobe sozinho; quem não tem é convidado */
 convida(modo){const n=nome(),caixa=$("endrank");caixa.hidden=false;$("endform").hidden=!!n;
  $("endestado").textContent=n?"Enviando para o ranking online como "+n+"…":"Coloque um apelido para aparecer no ranking online (todos podem ver).";
  if(!n)try{$("endnome").value=localStorage.getItem("rabo_nome")||""}catch(e){}else confirma(n)}};
function confirma(n){conecta().then(()=>{let t=0;const ve=()=>{if(cl.some(c=>c.connected)){cl.forEach(envia);$("endestado").textContent="✔ Enviado ao ranking online como "+n}else if(++t<20)setTimeout(ve,500);else $("endestado").textContent="Sem conexão agora: os pontos sobem na próxima partida."};ve()}).catch(()=>{$("endestado").textContent="Sem conexão agora: os pontos sobem na próxima partida."})}
$("endok").onclick=()=>{const n=limpa($("endnome").value);if(!n){$("endnome").focus();return}try{localStorage.setItem("rabo_rank",n)}catch(e){}if(window.CONTA)CONTA.salva();$("endform").hidden=true;$("endestado").textContent="Enviando…";confirma(n)};
$("rankbtn").onclick=()=>{ART.unlock();window.GAME.tela("ranking");try{$("ranknome").value=localStorage.getItem("rabo_nome")||""}catch(e){}pinta();if(window.CONTA)CONTA.ranking().then(l=>{for(const[id,e]of l){const v=dados.get(id);if(!v||e.s>=v.s)dados.set(id,e)}agenda()}).catch(()=>{});conecta().catch(()=>{$("rankestado").textContent="Sem conexão com o ranking agora."})};
$("rankok").onclick=()=>{const n=limpa($("ranknome").value);if(!n){$("ranknome").focus();return}try{localStorage.setItem("rabo_rank",n)}catch(e){}if(window.CONTA)CONTA.salva();cl.forEach(envia);pinta()};
window.PERFIL=PERFIL;window.RANK=RANK;
})();
