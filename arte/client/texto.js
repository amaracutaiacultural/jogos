'use strict';
/* frases curtas: aparecem como balão e ficam pintadas no chão */
(()=>{
const FRASES=['Que obra!','Bora!','Kkkkk','Ops...','Vem que tem','Valeu!'];
const el=(t,a)=>Object.assign(document.createElement(t),a);
const btn=el('button',{id:'escrever',type:'button',textContent:'Escrever'});
const box=el('form',{id:'frase',hidden:true}),inp=el('input',{maxLength:30,placeholder:'frase curta',autocomplete:'off',enterKeyHint:'send'}),
 ok=el('button',{type:'submit',textContent:'Pintar'}),x=el('button',{type:'button',textContent:'✕'}),chips=el('div',{});
let ultima=0,parou=false;
function fechar(){box.hidden=true;inp.blur();if(parou){parou=false;if(APP.screen===null)APP.paused=false;}}
function abrir(){if(!box.hidden){fechar();return;}box.hidden=false;if(!APP.online&&!APP.paused){APP.paused=true;parou=true;}}
function enviar(t){t=String(t||'').replace(/\s+/g,' ').trim().slice(0,30);fechar();inp.value='';const G=APP.G;if(!t||!G||Date.now()-ultima<1300)return;ultima=Date.now();
 if(APP.online){if(APP.net)APP.net.say({t});return;}
 const p=G.players[APP.me];if(!p||!p.alive)return;APP.say(p.i,t);APP.paint.write(p.x,p.y,t,p.a);}
for(const f of FRASES)chips.append(el('button',{type:'button',textContent:f,onclick:()=>enviar(f)}));
box.onsubmit=e=>{e.preventDefault();enviar(inp.value);};x.onclick=fechar;btn.onclick=abrir;
box.append(el('div',{}),chips);box.firstChild.append(inp,ok,x);document.body.append(box);document.getElementById('info').append(btn);
new MutationObserver(()=>{if(APP.screen!==null&&!box.hidden){parou=false;box.hidden=true;}}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();

/* em pé, o poder do artista escolhido aparece numa linha só, abaixo dos cartões (dentro do cartão ele esticava a fileira) */
(()=>{const cards=document.getElementById('cards');if(!cards)return;
const p=document.createElement('p');p.id='poder';cards.after(p);
const mostra=()=>{const c=cards.querySelector('.card[aria-pressed=true]'),e=c&&c.querySelector('em'),n=c&&c.querySelector('b');p.textContent=e?(n?n.textContent+' · ':'')+e.textContent:''};
new MutationObserver(mostra).observe(cards,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});mostra();})();
