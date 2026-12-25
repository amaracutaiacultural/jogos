'use strict';
/* favoritar artistas, mapas e quadros: a estrela leva o favorito para a frente da fila */
(()=>{
const KEY='ac-fav';let F;try{F=new Set(JSON.parse(localStorage.getItem(KEY))||[]);}catch(_){F=new Set();}
const tem=k=>F.has(k)?1:0;
function troca(k){F.has(k)?F.delete(k):F.add(k);try{localStorage.setItem(KEY,JSON.stringify([...F]));}catch(_){}}
function pinta(s,k){const on=!!tem(k);s.textContent=on?'★':'☆';s.classList.toggle('on',on);s.setAttribute('aria-pressed',on);s.setAttribute('aria-label',on?'Tirar dos favoritos':'Favoritar');}
function estrela(k,depois){const s=document.createElement('span');s.className='fav';s.setAttribute('role','button');pinta(s,k);
 for(const ev of['pointerdown','pointerup'])s.addEventListener(ev,e=>e.stopPropagation());
 s.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();troca(k);pinta(s,k);if(depois)depois();});return s;}
APP.fav={tem,estrela,troca};
/* artistas e mapas: a ordem muda só na tela (os índices continuam os mesmos) */
function marca(sel,chave){document.querySelectorAll(sel).forEach((el,i)=>{const k=chave(i);if(!k)return;
 if(!el.querySelector(':scope>.fav'))el.append(estrela(k,()=>marca(sel,chave)));el.style.order=tem(k)?-1:0;});}
const artistas=()=>marca('#cards .card',i=>ARTISTS[i]&&'art:'+ARTISTS[i].id),mapas=()=>marca('#maps .mapa',i=>{const id=Object.keys(AC.MAPS)[i];return id&&'map:'+id;});
artistas();mapas();
new MutationObserver(mapas).observe(document.getElementById('maps'),{childList:true});
})();
