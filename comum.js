/* Peças comuns do Salão de Jogos: o Firebase (login único) e o "quem está jogando o quê".
   A configuração do Firebase do Salão fica AQUI. Guia geral: README.md */
(()=>{
"use strict";
if(window.SALAO)return;
const eu=document.currentScript,base=new URL('.',eu.src).href,jogo=eu.dataset.jogo||'';
const cfg={apiKey:'AIzaSyCeeirfLG-ofSp2uHe5y14iWBeJJ15e154',authDomain:'arte-e-caos.firebaseapp.com',projectId:'arte-e-caos',appId:'1:566310820406:web:6e7f3c5118ce82e4c91697'};
function script(n){const tem=()=>window.firebase&&window.firebase[n];if(tem())return Promise.resolve();
 return new Promise((ok,no)=>{let s=document.querySelector('script[src*="firebase-'+n+'-compat"]');
  if(!s){s=document.createElement('script');s.src=base+'arte/client/vendor/firebase-'+n+'-compat.js';document.head.appendChild(s)}
  let v=0;const t=setInterval(()=>{if(tem()){clearInterval(t);ok()}else if(++v>200){clearInterval(t);s.remove();no(Error(n))}},100)})}
let pronto=null;
const firebaseDoSalao=()=>pronto||(pronto=(async()=>{for(const n of['app','auth','firestore'])await script(n);
 if(!firebase.apps.length)firebase.initializeApp(cfg);return firebase})().catch(e=>{pronto=null;throw e}));
window.SALAO={cfg,firebase:firebaseDoSalao};
/* dentro de um jogo: quem entrou pelo Salão aparece lá como "jogando <jogo>" */
let logado='';try{logado=localStorage.getItem('salao_nome')||''}catch(e){}
if(!jogo||!logado||location.origin!==new URL(base).origin)return;
setTimeout(()=>firebaseDoSalao().then(fb=>{const auth=fb.auth();let u=null;
 const avisa=()=>{if(!u||document.hidden)return;let nome='';try{nome=localStorage.getItem('salao_nome')||''}catch(e){}
  if(nome)fb.firestore().collection('salao_online').doc(u.uid).set({nome:nome.slice(0,24),jogo:jogo.slice(0,40),em:fb.firestore.FieldValue.serverTimestamp()}).catch(()=>{})};
 auth.onAuthStateChanged(x=>{u=x;avisa()});setInterval(avisa,60000);document.addEventListener('visibilitychange',avisa)}).catch(()=>{}),4000);
})();
