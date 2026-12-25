/* Peças comuns do Salão de Jogos: o Firebase (login único) e o "quem está jogando o quê".
   A configuração do Firebase do Salão fica AQUI. Guia geral: README.md */
(()=>{
"use strict";
if(window.SALAO)return;
const eu=document.currentScript,base=new URL('.',eu.src).href,jogo=eu.dataset.jogo||'',titulo=jogo||eu.dataset.trava||'';
const cfg={apiKey:'AIzaSyCeeirfLG-ofSp2uHe5y14iWBeJJ15e154',authDomain:'arte-e-caos.firebaseapp.com',projectId:'arte-e-caos',appId:'1:566310820406:web:6e7f3c5118ce82e4c91697'};
function script(n){const tem=()=>window.firebase&&window.firebase[n];if(tem())return Promise.resolve();
 return new Promise((ok,no)=>{let s=document.querySelector('script[src*="firebase-'+n+'-compat"]');
  if(!s){s=document.createElement('script');s.src=base+'arte/client/vendor/firebase-'+n+'-compat.js';document.head.appendChild(s)}
  let v=0;const t=setInterval(()=>{if(tem()){clearInterval(t);ok()}else if(++v>200){clearInterval(t);s.remove();no(Error(n))}},100)})}
let pronto=null;
const firebaseDoSalao=()=>pronto||(pronto=(async()=>{for(const n of['app','auth','firestore'])await script(n);
 if(!firebase.apps.length)firebase.initializeApp(cfg);return firebase})().catch(e=>{pronto=null;throw e}));
window.SALAO={cfg,firebase:firebaseDoSalao,
 /* o app Android entra pelo navegador (app-entrar.html) e devolve os tokens aqui */
 doApp:(i,a)=>firebaseDoSalao().then(fb=>fb.auth().signInWithCredential(fb.auth.GoogleAuthProvider.credential(i,a)))};
/* só joga quem entrou com o Google (os apps APK levam os arquivos dentro e ficam de fora) */
function trava(){
 if(!titulo||location.origin!==new URL(base).origin||/RaboApp|ArteCaosApp/.test(navigator.userAgent))return;
 let porta=null,auth=null;
 const le=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
 const el=(t,css,txt)=>{const e=document.createElement(t);e.style.cssText=css;if(txt)e.textContent=txt;return e};
 const interno=!window.AndroidSalao&&/FBAN|FBAV|Instagram|WhatsApp|; wv\)/.test(navigator.userAgent);
 const msg=el('p','margin:0;max-width:320px'),botao=el('button','font:bold 18px system-ui;padding:14px 22px;border:0;border-radius:10px;background:#ffe14d;color:#1a0b33','Entrar com Google');
 function fecha(){if(porta)return;porta=el('div','position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;background:#12072a;color:#fff;font:16px/1.4 system-ui;touch-action:manipulation');
  const volta=el('a','color:#3ee0ff','← Salão de Jogos');volta.href=base;
  msg.textContent=interno?'Para entrar, abra este link no Chrome ou no Safari.':'Entre com sua conta Google para jogar.';botao.disabled=!auth;botao.hidden=interno;
  porta.append(el('strong','font-size:22px',titulo),msg,botao);if(jogo)porta.append(volta);
  ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click'].forEach(n=>porta.addEventListener(n,e=>e.stopPropagation()));
  document.documentElement.appendChild(porta)}
 function abre(){if(porta){porta.remove();porta=null}}
 ['keydown','keyup','keypress'].forEach(n=>window.addEventListener(n,e=>{if(porta&&e.key!=='Tab'&&e.key!=='Enter')e.stopImmediatePropagation()},true));
 botao.onclick=()=>{if(window.AndroidSalao)return window.AndroidSalao.login();if(!auth)return;auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>{if(!/popup-closed|cancelled-popup/.test(e.code))msg.textContent='Não deu para entrar. Permita a janela do Google e tente de novo.'})};
 if(!le('salao_nome'))fecha();
 firebaseDoSalao().then(fb=>{auth=fb.auth();botao.disabled=false;auth.onAuthStateChanged(u=>{
   if(!u){try{localStorage.removeItem('salao_nome')}catch(e){}return fecha()}
   if(!le('salao_nome')){try{localStorage.setItem('salao_nome',(le('salao_apelido')||(u.displayName||'Jogador').split(' ')[0]).slice(0,24))}catch(e){}if(le('salao_nome'))return location.reload()} /* sem armazenamento, não recarrega em laço */
   abre()})})
  .catch(()=>{if(porta)msg.textContent='Sem internet. Conecte e recarregue para entrar.'});
}
trava();
/* veio do Mar Compartilhado sem passar pelo Salão: depois do login, volta para lá (endereço fixo) */
const q=new URLSearchParams(location.search);
if(eu.dataset.trava&&q.get('ir')==='mar')firebaseDoSalao().then(fb=>fb.auth().onAuthStateChanged(u=>{if(!u)return;
 let n='';try{n=localStorage.getItem('salao_apelido')||localStorage.getItem('salao_nome')||''}catch(e){}
 const sala=(q.get('sala')||'').replace(/[^A-Za-z0-9]/g,'').slice(0,6);
 location.replace('https://mar-compartilhado.onrender.com/'+(sala?'?sala='+sala:'')+'#jogador='+encodeURIComponent(n||(u.displayName||'Jogador').split(' ')[0]))})).catch(()=>{});
/* dentro de um jogo: quem entrou pelo Salão aparece lá como "jogando <jogo>" */
let logado='';try{logado=localStorage.getItem('salao_nome')||''}catch(e){}
if(!jogo||!logado||location.origin!==new URL(base).origin)return;
setTimeout(()=>firebaseDoSalao().then(fb=>{const auth=fb.auth();let u=null;
 const avisa=()=>{if(!u||document.hidden)return;let nome='';try{nome=localStorage.getItem('salao_nome')||''}catch(e){}
  if(nome)fb.firestore().collection('salao_online').doc(u.uid).set({nome:nome.slice(0,24),jogo:jogo.slice(0,40),em:fb.firestore.FieldValue.serverTimestamp()}).catch(()=>{})};
 auth.onAuthStateChanged(x=>{u=x;avisa()});setInterval(avisa,60000);document.addEventListener('visibilitychange',avisa)}).catch(()=>{}),4000);
})();
