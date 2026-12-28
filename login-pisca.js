/* Login do Pisca Pisca nos jogos. Só roda com o jogo aberto DENTRO do Pisca (o comum.js confere a origem).
   O Pisca manda um passe (custom token do Firebase arte-e-caos) e o jogo entra sozinho. Sem resposta, segue como convidado.
   jogo -> pisca {tipo:'pisca-games:login-ola',v:1}
   pisca -> jogo {tipo:'pisca-games:passe',v:1,token,apelido,ligada}
   jogo -> pisca {tipo:'pisca-games:ligar',v:1,id,idToken}            (junta a conta antiga dos jogos)
   pisca -> jogo {tipo:'pisca-games:ligado',v:1,id,ok,token,apelido,motivo} */
(()=>{
"use strict";
if(!window.SALAO||!window.SALAO.embutido||window.__loginPisca)return;window.__loginPisca=1;
const PISCA='https://pisca-pisca.onrender.com',DOMINIO='@piscagames.example.com';
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||'';v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}return''};
const nomeLimpo=t=>Array.from(String(t||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim()).slice(0,12).join('').trim();
const manda=m=>window.parent.postMessage(m,PISCA);
const uidDe=t=>{try{const p=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return String(JSON.parse(atob(p)).uid||'')}catch(e){return''}};
let recebido=false,espera=null;

/* entra com o passe; recarrega uma vez para o jogo começar já logado */
async function entra(token,apelido){
 const uid=uidDe(token);if(!uid)return false;
 const fb=await window.SALAO.firebase(),auth=fb.auth();
 const atual=await new Promise(ok=>{const p=auth.onAuthStateChanged(u=>{setTimeout(()=>p(),0);ok(u)})});
 let u=atual;
 if(!u||u.uid!==uid){window.SALAO.fluxo=true;
  try{u=(await auth.signInWithCustomToken(token)).user}finally{window.SALAO.fluxo=false}}
 const nome=nomeLimpo(apelido)||nomeLimpo(u.displayName)||'Jogador';
 if(!u.displayName){try{await u.updateProfile({displayName:nome})}catch(e){}}
 ls('salao_visita','');document.documentElement.classList.remove('sem-conta');
 ls('salao_nome',nome);ls('salao_apelido',nome);ls('salao_pisca_uid',uid);
 if(!atual||atual.uid!==uid){let ja='';try{ja=sessionStorage.getItem('salao_pisca_recarregou')||''}catch(e){}
  if(ja!==uid){try{sessionStorage.setItem('salao_pisca_recarregou',uid)}catch(e){return true}location.reload()}}
 return true}

/* convite para juntar a conta antiga (apelido e senha): só na tela inicial, sem travar nada */
function oferece(uid){
 if(!/\/jogos\/(index\.html)?$/.test(location.pathname)||document.getElementById('pisca-ligar')||ls('salao_pisca_naoligar')===uid)return;
 try{if(sessionStorage.getItem('salao_pisca_depois'))return}catch(e){}
 const host=document.createElement('div');host.id='pisca-ligar';const r=host.attachShadow({mode:'open'});
 r.innerHTML=`<style>:host{all:initial}*{box-sizing:border-box;font-family:system-ui,sans-serif}
.f{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483000;max-width:420px;max-height:80vh;overflow:auto;margin:auto;padding:14px;border-radius:16px;background:#27222E;color:#F5EBDD;border:1px solid #574b66;box-shadow:0 8px 30px #0008}
p{margin:0 0 10px;font-size:14px;line-height:1.4}form{display:none;flex-direction:column;gap:8px;margin-bottom:8px}
input{width:100%;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #6a5c7d;background:#17151D;color:#F5EBDD;font-size:16px}
.l{display:flex;gap:8px}button{flex:1;min-height:44px;border-radius:10px;border:1px solid #6a5c7d;background:transparent;color:#F5EBDD;font-weight:700;font-size:14px}
.s{background:#F4B746;border-color:#F4B746;color:#17151D}.m{color:#E88786;margin:8px 0 0}</style>
<div class="f" role="dialog" aria-label="Juntar conta dos jogos"><p>Você já tinha apelido e senha nos jogos? Junte uma vez para manter seus pontos.</p>
<form novalidate><input name="a" placeholder="Apelido nos jogos" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="12" aria-label="Apelido nos jogos"><input name="s" type="password" placeholder="Senha dos jogos" autocomplete="current-password" maxlength="64" aria-label="Senha dos jogos"></form>
<div class="l"><button type="button" class="n">Não tinha</button><button type="button" class="s">Juntar</button></div><p class="m" role="status"></p></div>`;
 ['keydown','keyup','keypress','pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click','wheel','touchmove'].forEach(n=>host.addEventListener(n,e=>e.stopPropagation()));
 const f=r.querySelector('form'),msg=r.querySelector('.m'),sim=r.querySelector('.s'),nao=r.querySelector('.n');
 nao.onclick=()=>{ls('salao_pisca_naoligar',uid);host.remove()};
 let aberto=false,indo=false;
 const junta=async()=>{
  if(!aberto){aberto=true;f.style.display='flex';nao.textContent='Agora não';nao.onclick=()=>{try{sessionStorage.setItem('salao_pisca_depois','1')}catch(e){}host.remove()};f.a.focus();return}
  const k=f.a.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  if(indo||k.length<3||!f.s.value){if(!indo)msg.textContent='Escreva o apelido e a senha.';return}
  indo=true;sim.disabled=true;msg.textContent='Conferindo…';
  try{const fb=await window.SALAO.firebase();
   /* app separado e sem guardar: conferir a senha antiga não derruba o login atual */
   const outro=fb.apps.find(a=>a.name==='ligar')||fb.initializeApp(fb.app().options,'ligar'),auth=outro.auth();
   await auth.setPersistence('none');
   const idToken=await (await auth.signInWithEmailAndPassword(k+DOMINIO,f.s.value)).user.getIdToken();
   await auth.signOut();
   const id=String(Date.now());
   const resp=await new Promise(ok=>{const t=setTimeout(()=>ok(null),20000);espera={id,ok:d=>{clearTimeout(t);ok(d)}};manda({tipo:'pisca-games:ligar',v:1,id,idToken})});
   espera=null;
   if(!resp)msg.textContent='O Pisca Pisca não respondeu. Tente de novo.';
   else if(!resp.ok)msg.textContent=resp.motivo==='em-uso'?'Essa conta já está ligada a outra pessoa.':'O Pisca Pisca não aceitou. Tente de novo.';
   else{ls('salao_pisca_naoligar',uidDe(resp.token));host.remove();try{sessionStorage.removeItem('salao_pisca_recarregou')}catch(e){}await entra(resp.token,resp.apelido||k)}
  }catch(e){msg.textContent=/password|credential|not-found|invalid/.test(e&&e.code)?'Apelido ou senha não conferem.':'Não deu certo agora. Tente de novo.'}
  indo=false;sim.disabled=false};
 sim.onclick=junta;f.onsubmit=e=>{e.preventDefault();junta()};f.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();junta()}});
 document.documentElement.appendChild(host)}

addEventListener('message',e=>{
 if(e.origin!==PISCA||e.source!==window.parent)return;const d=e.data;if(!d||d.v!==1)return;
 if(d.tipo==='pisca-games:ligado'){if(espera&&d.id===espera.id)espera.ok(d);return}
 if(d.tipo!=='pisca-games:passe'||recebido||typeof d.token!=='string'||d.token.length>4096)return;
 recebido=true;
 entra(d.token,d.apelido).then(ok=>{if(ok&&d.ligada===false)oferece(uidDe(d.token))}).catch(()=>{recebido=false})});
const ola=()=>{if(!recebido)manda({tipo:'pisca-games:login-ola',v:1})};
ola();[800,2500,6000].forEach(t=>setTimeout(ola,t));
})();
