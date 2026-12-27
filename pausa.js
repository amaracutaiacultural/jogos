/* Botão de pausa dos jogos do Pisca Games.
   Cada jogo chama Pausa({...}) dizendo quando a partida está rolando e como congelar.
     ativo()     partida em andamento (só então o botão aparece)
     aviso()     texto quando é on-line: a partida NÃO para, o botão só abre o menu
     pausar()    congela o jogo (não é chamada no on-line)
     continuar() descongela
     sair()      volta ao começo do jogo
     reiniciar() opcional
     extras      opcional: [{rotulo:()=>texto, fn}] (som, qualidade...)
     dentro      opcional: seletor do elemento onde o botão entra (antes de "antes"); sem isso fica solto na tela
     lugar       opcional: CSS do botão solto
     botao:false o jogo já tem o próprio botão e só usa o menu (abrir) */
(()=>{
window.Pausa=cfg=>{
 const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
 if(!document.getElementById('pausa-css')){const s=el('style');s.id='pausa-css';s.textContent=
  '.pausa-b{box-sizing:border-box;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;max-width:44px;padding:0!important;margin:0;flex:0 0 44px!important;display:inline-grid;place-items:center;border:1px solid #ffffff66!important;border-radius:12px!important;background:#141021b8!important;color:#fff!important;box-shadow:0 2px 8px #0006;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
  '.pausa-b svg{width:18px;height:18px;fill:currentColor;pointer-events:none}.pausa-b[hidden]{display:none!important}'+
  '.pausa-solto{position:fixed;z-index:9000;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right))}'+
  '.pausa-v{position:fixed;inset:0;z-index:2147482000;display:flex;overflow:auto;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));box-sizing:border-box;background:#0b0816d9;font:16px/1.4 system-ui,sans-serif;color:#fff;touch-action:pan-y}'+
  '.pausa-c{margin:auto;width:100%;max-width:320px;display:flex;flex-direction:column;gap:10px;text-align:center;background:#1d1730;border:1px solid #ffffff33;border-radius:18px;padding:18px}'+
  '.pausa-c h2{margin:0;font:800 24px/1.2 system-ui,sans-serif;color:#ffd23f;letter-spacing:0;text-transform:none;text-shadow:none}.pausa-c p{margin:0;font-size:14px;color:#e6dcff}'+
  '.pausa-c button{all:unset;box-sizing:border-box;min-height:46px;padding:10px 14px;border-radius:12px;border:1px solid #ffffff55;text-align:center;font:700 16px/1.3 system-ui,sans-serif;cursor:pointer;touch-action:manipulation}'+
  '.pausa-c button:focus-visible{outline:3px solid #35d9ff}.pausa-c button.ok{background:#ffd23f;border-color:#ffd23f;color:#1a1326}'+
  '@media (max-height:430px){.pausa-c{max-width:520px;display:grid;grid-template-columns:1fr 1fr;padding:14px}.pausa-c h2,.pausa-c p,.pausa-c button.ok{grid-column:1/-1}}';
  document.head.appendChild(s)}
 let veu=null,congelado=false;
 const b=el('button','pausa-b');b.type='button';b.hidden=true;b.setAttribute('aria-label','Pausar');b.title='Pausar';
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
 const ativo=()=>{try{return !!cfg.ativo()}catch(e){return false}};
 const aviso=()=>{try{return cfg.aviso&&cfg.aviso()||''}catch(e){return''}};
 function fechar(){if(!veu)return;veu.remove();veu=null;if(congelado){congelado=false;cfg.continuar&&cfg.continuar()}pinta()}
 function abrir(){
  if(veu||!ativo())return;
  const online=aviso();
  congelado=!online;if(congelado)cfg.pausar&&cfg.pausar();
  veu=el('div','pausa-v');veu.setAttribute('role','dialog');veu.setAttribute('aria-modal','true');veu.setAttribute('aria-label',online?'Menu da partida':'Jogo pausado');
  const c=el('div','pausa-c');c.append(el('h2',null,online?'Menu':'Jogo pausado'));if(online)c.append(el('p',null,online));
  const botao=(t,cls,f)=>{const x=el('button',cls,t);x.type='button';x.onclick=f;c.append(x);return x};
  const cont=botao(online?'Voltar ao jogo':'Continuar','ok',fechar);
  (cfg.extras||[]).forEach(x=>{const n=botao(x.rotulo(),'',()=>{x.fn();n.textContent=x.rotulo()})});
  if(cfg.reiniciar&&!online){let certo=0;const r=botao('Reiniciar','',()=>{if(!certo){certo=1;r.textContent='Reiniciar mesmo?';return}fechar();cfg.reiniciar()})}
  if(cfg.sair){let certo=0;const s=botao('Sair','',()=>{if(!certo&&!cfg.saidaConfirma){certo=1;s.textContent='Sair mesmo?';return}fechar();cfg.sair()})}
  veu.append(c);
  ['pointerdown','pointerup','touchstart','touchmove','touchend','mousedown','mouseup','click'].forEach(n=>veu.addEventListener(n,e=>e.stopPropagation()));
  document.body.appendChild(veu);pinta();cont.focus({preventScroll:true});
 }
 b.addEventListener('pointerdown',e=>e.stopPropagation());
 b.addEventListener('click',e=>{e.stopPropagation();b.blur();abrir()});
 /* com o menu aberto, as teclas não chegam ao jogo */
 addEventListener('keydown',e=>{if(!veu||e.key==='Tab'||e.key==='Enter'||e.key===' ')return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();fechar()}},true);
 function pinta(){
  if(cfg.botao===false)return;
  if(!b.isConnected||cfg.dentro){const casa=cfg.dentro&&document.querySelector(cfg.dentro);
   if(casa){if(b.parentNode!==casa)casa.insertBefore(b,cfg.antes?casa.querySelector(cfg.antes):null)}
   else if(!cfg.dentro){b.classList.add('pausa-solto');if(cfg.lugar)b.style.cssText+=';'+cfg.lugar;document.body.appendChild(b)}}
  b.hidden=!!veu||!ativo();
 }
 /* a partida acabou com o menu aberto (só acontece no on-line): fecha sozinho */
 setInterval(()=>{if(veu&&!ativo())fechar();pinta()},200);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!veu&&ativo()&&!aviso())abrir()});
 pinta();
 return{abrir,fechar,aberto:()=>!!veu,botao:b};
};
})();
