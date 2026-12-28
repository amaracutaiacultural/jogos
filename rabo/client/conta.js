/* Login com Google: guarda apelido, pontos, loja e partidas na conta (Firebase, plano gratuito).
   No site: é o MESMO login do Salão de Jogos (../comum.js), coleção "rabo_jogadores".
   No app Android (APK atual): continua no projeto antigo "rabo-solto" até o app ser recompilado. */
(()=>{
"use strict";
const APP=/RaboApp/.test(navigator.userAgent); // no app o Google não deixa a janela de login: entra pelo navegador do aparelho
if(APP&&!(window.Android&&Android.entrar))return;
const SALAO_ON=!APP;
/* dentro do Pisca Pisca só há conta se o Pisca já entregou o passe (login-pisca.js) */
try{if(window.self!==window.top&&(sessionStorage.getItem("salao_embutido")||/[?&]de=pisca(&|$)/.test(location.search))&&!localStorage.getItem("salao_pisca_uid"))return}catch(e){}
if(!window.FIREBASE_TESTE&&!/(^|\.)github\.io$/.test(location.hostname))return; // o Google só libera o login no endereço do jogo
const CFG={apiKey:"AIzaSyBXP4FU830Kzg5kS9pCFUIkVYCdB2cJCKE",authDomain:"rabo-solto.firebaseapp.com",projectId:"rabo-solto",storageBucket:"rabo-solto.firebasestorage.app",messagingSenderId:"59503350812",appId:"1:59503350812:web:d3f5f523807d0f2192bbd9"};
const $=id=>document.getElementById(id);
const le=k=>{try{return localStorage.getItem(k)||""}catch(e){return""}},grava=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const limpa=t=>String(t).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,"").trim().slice(0,12);
const NUM=["pontos","total","vitorias","partidas","quedas","dano","acertos","tiros","maior"];
const gravaLocal=PERFIL.grava.bind(PERFIL);
let auth=null,db=null,uid="",user=null,pronto=null,espera=0,sincronizado=false,aviso="";

const botao=document.createElement("button");botao.className="conta";$("menu").appendChild(botao);
function rotulo(){botao.innerHTML="";botao.append(aviso||(user?"✔ "+(le("rabo_rank")||"Minha conta"):APP?"Entrar com Google":"Entrar ou criar conta"));
 const s=document.createElement("small");s.textContent=aviso?"":user?(sincronizado?"pontos salvos · tocar para sair":"salvando…"):"salva pontos e loja";if(s.textContent)botao.appendChild(s)}
function avisa(t){aviso=t;rotulo();setTimeout(()=>{aviso="";rotulo()},6000)}

function script(src){return new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.appendChild(s)})}
function lib(){return pronto||(pronto=(async()=>{
 if(!SALAO_ON)for(const n of["app","auth","firestore"])await script("client/vendor/firebase-"+n+"-compat.js");
 if(SALAO_ON){if(!window.SALAO)await script("../comum.js");await SALAO.firebase()}else firebase.initializeApp(CFG);
 auth=firebase.auth();db=firebase.firestore();auth.useDeviceLanguage();
 auth.onAuthStateChanged(entrou);
})().catch(e=>{pronto=null;throw e}))}

const COL=SALAO_ON?"rabo_jogadores":"jogadores",DONO=SALAO_ON?"salao_rabo_uid":"rabo_uid";
const doc=()=>db.collection(COL).doc(uid);
function dados(){const p=PERFIL.le(),d={nome:limpa(le("rabo_rank")),comprados:p.comprados||[],veste:p.veste||{},em:p.em||Date.now()};for(const k of NUM)d[k]=Math.max(0,Math.round(+p[k]||0));return d}
function sobe(){if(!uid||!sincronizado)return;doc().set(dados()).catch(()=>{sincronizado=false;rotulo()})}

/* junta o que está no aparelho com o que está na conta */
function junta(nuvem){
 const local=PERFIL.le(),dono=le(DONO),outro=dono&&dono!==uid;
 if(outro){ // este aparelho era de outra conta: não mistura o progresso de uma pessoa com o de outra
  grava("rabo_rank",nuvem?nuvem.nome||"":"");
  return Object.assign({pontos:0,total:0,vitorias:0,partidas:0,quedas:0,dano:0,acertos:0,tiros:0,maior:0,comprados:[],veste:{}},nuvem||{})}
 if(!nuvem)return local;
 const vale=(nuvem.total||0)>(local.total||0)||((nuvem.total||0)===(local.total||0)&&(nuvem.em||0)>(local.em||0))?nuvem:local,p=Object.assign({},local);
 for(const k of NUM)p[k]=vale[k]||0;p.veste=vale.veste||{};p.em=vale.em||Date.now();
 p.comprados=[...new Set([...(local.comprados||[]),...(nuvem.comprados||[])])];
 if(nuvem.nome&&(vale===nuvem||!le("rabo_rank")))grava("rabo_rank",nuvem.nome);
 return p}

async function entrou(u){
 user=u;uid=u?u.uid:"";sincronizado=false;rotulo();
 if(!u)return;
 try{const s=await doc().get({source:"server"}),p=junta(s.exists?s.data():null);delete p.nome;
  gravaLocal(p);if(SALAO_ON&&le("salao_nome"))grava("rabo_rank",limpa(le("salao_nome")));grava(DONO,uid);sincronizado=true;sobe();rotulo();RANK.publica();
  if(!le("rabo_rank"))avisa("Escolha um apelido no Ranking");
 }catch(e){avisa("Sem conexão com a sua conta")}
}

PERFIL.grava=p=>{p.em=Date.now();gravaLocal(p);clearTimeout(espera);espera=setTimeout(sobe,1500)};

botao.onclick=()=>{
 if(window.ART&&ART.unlock)ART.unlock();
 if(user){if(confirm(APP?"Sair da conta Google neste aparelho?":"Sair da conta neste aparelho?")){sobe();auth.signOut()}return}
 if(SALAO_ON&&window.SALAO&&SALAO.abrirConta){SALAO.abrirConta();return}
 if(APP){const e=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("");grava("rabo_estado",e);avisa("Abrindo o navegador…");Android.entrar(e);return}
 if(/FBAN|FBAV|Instagram|; wv\)/.test(navigator.userAgent))return avisa("Abra o jogo no Chrome ou Safari para entrar");
 if(!auth){avisa("Carregando… toque de novo");lib().catch(()=>avisa("Sem internet agora"));return}
 auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>{
  if(e.code==="auth/popup-blocked")avisa("O navegador bloqueou a janela do Google");
  else if(e.code!=="auth/popup-closed-by-user"&&e.code!=="auth/cancelled-popup-request")avisa("Não deu para entrar agora")});
};

/* volta do navegador para o app: só aceita a resposta do pedido que este aparelho fez */
async function volta(){
 if(!APP)return;let r=null;try{r=JSON.parse(Android.pegaLogin()||"null")}catch(e){}
 if(!r||!r.t||!r.s||r.s!==le("rabo_estado"))return;grava("rabo_estado","");avisa("Entrando…");
 try{await lib();await auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(r.t))}catch(e){avisa("Não deu para entrar agora")}}

window.CONTA={
 volta,
 get uid(){return uid},
 salva:sobe,
 partida(r){if(uid&&sincronizado)doc().collection("historico").add(Object.assign({em:Date.now()},r)).catch(()=>{})},
 /* os melhores de todas as contas, para o ranking geral */
 ranking(){return lib().then(()=>db.collection(COL).orderBy("total","desc").limit(50).get()).then(s=>s.docs.map(d=>{const o=d.data();return[d.id,{n:limpa(o.nome||""),s:o.total|0,v:o.vitorias|0,q:o.quedas|0,d:o.dano|0,a:o.acertos|0,t:o.tiros|0,m:o.maior|0}]}).filter(x=>x[1].n&&x[1].s>0))}};
rotulo();
setTimeout(()=>lib().catch(()=>{}),800);
volta();
})();
