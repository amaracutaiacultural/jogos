'use strict';
/* Cartão do Pisca Pisca (compartilhar.js na raiz do site): obra pronta, vitória e recorde. Sem ele o jogo segue igual. */
(()=>{
const CORES={fundo:'#24130f',tinta:'#f3ead0',realce:'#f4bc24'};
function blob(u){const[h,b]=u.split(','),bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:h.slice(5,h.indexOf(';'))});}
const fechar=()=>window.PiscaShare&&PiscaShare.fechar&&PiscaShare.fechar();
let feito='',quando=0;
APP.on((e,G)=>{
 if(e.t!=='result'||!G||e.replay)return;
 /* a reconexão on-line pode repetir o fim da mesma rodada */
 const chave=[APP.online,APP.round,e.winner,e.champ].join(),agora=Date.now();if(APP.online&&chave===feito&&agora-quando<15000)return;feito=chave;quando=agora;
 /* espera os prêmios da noite (show.js) */
 setTimeout(()=>{const P=window.PiscaShare;if(APP.screen!=='result'||APP.G!==G||!P||!P.aoTerminar||!APP.obra)return;
  const venci=e.winner===e.me||e.champ===e.me,campeao=e.champ>=0&&e.champ===e.me,recorde=APP.recorde||0;
  const quadro=(document.getElementById('qtitle')||{}).value||'';
  const linhas=[...document.querySelectorAll('#show-premios li')].map(li=>[li.querySelector('b').textContent,li.querySelector('span').textContent]).slice(0,4);
  if(APP.wins[e.me]!==undefined)linhas.unshift(['Minhas rodadas vencidas',String(APP.wins[e.me])]);
  if(recorde)linhas.unshift(['Recorde neste aparelho',recorde+' pts']);
  let caixa=document.getElementById('piscaBox');
  if(!caixa){caixa=document.createElement('div');caixa.id='piscaBox';const r=document.getElementById('resrow');if(r)r.after(caixa);}
  P.aoTerminar({em:caixa,jogo:'Arte & Caos',tipo:recorde?'recorde':venci?'vitoria':'card',titulo:recorde?'Novo recorde!':document.getElementById('res').textContent,
   destaque:quadro?'“'+quadro+'”':campeao?'Campeão da exposição':undefined,linhas:linhas.slice(0,6),imagem:blob(APP.obra),capa:'capa-arte.webp',cores:CORES,
   legenda:quadro?'“'+quadro+'”, pintado no Arte & Caos':'Fim de rodada no Arte & Caos'});
 },400);
});
/* saiu da tela de resultado: o cartão fecha */
const tela=document.getElementById('result');
new MutationObserver(()=>{if(tela.hidden)fechar();}).observe(tela,{attributes:true,attributeFilter:['hidden']});
})();
