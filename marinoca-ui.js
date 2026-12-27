/* Marinoca Fome Fome: menus, botões, direcional, placar e ícones em "guache e recorte". Só aparência: não mexe em regras nem comandos.
 * Os ícones são desenhados aqui (SVG). Os símbolos e emojis que o jogo e os painéis do salão escrevem na tela são trocados por eles. */
(()=>{
'use strict';
const INK='#2a1626',PAPEL='#fff4dc';
const OURO='#f2b632',VERM='#d9493a',ROSA='#e8558b',AZUL='#2f86c4',VERDE='#3f9d6a',ROXO='#8b3fd1',TEAL='#3f8f98';
/* cada ícone: lista de [caminho, cor]; o recorte de papel e o contorno são iguais para todos */
const P={
 cima:[['M12 3.5 21 19 Q12 16.5 3.2 19.3Z',OURO]],baixo:[['M12 20.5 3 5 Q12 7.5 20.8 4.7Z',OURO]],
 dir:[['M20.5 12 5 21 Q7.5 12 4.7 3.2Z',OURO]],esq:[['M3.5 12 19 3 Q16.5 12 19.3 20.8Z',OURO]],
 menos:[['M15.5 3 18.5 6 12.5 12 18.3 18.2 15.2 21 6 12.2Z',OURO]],mais:[['M8.5 3 5.5 6 11.5 12 5.7 18.2 8.8 21 18 12.2Z',OURO]],
 jogar:[['M6 3.5 20.5 12.3 6.4 20.5 Q7.8 12 6 3.5Z',VERM]],
 pausa:[['M5 4 10.2 3.6 9.8 20.4 4.6 20Z',OURO],['M13.8 3.8 19.2 4.2 19.4 20 14.2 20.4Z',OURO]],
 som:[['M3 9 7.5 9 13 4 13.3 20 7.5 15 3.2 15Z',OURO],['M15.5 8 Q19.5 12 15.6 16 L14.8 13.8 Q16.6 12 14.9 10.2Z',VERM],['M17.6 4.8 Q24 12 17.8 19.2 L16.8 17 Q21.2 12 16.9 7Z',VERM]],
 mudo:[['M3 9 7.5 9 13 4 13.3 20 7.5 15 3.2 15Z',OURO],['M15 8.6 17 6.8 18.8 9.8 20.8 7.2 22.6 9 20.4 12 22.8 14.8 20.8 16.6 18.8 14.2 17 17 15.2 15.2 17.2 12Z',VERM]],
 ouvir:[['M6 9 C6 1.5 19 1.5 19 9.2 C19 14 15.5 13.8 15 17.5 C14.2 23 7.5 22.5 7.4 18 L10.2 18 C10.6 20 12.4 19.8 12.6 17.2 C13 12.8 16.2 12.6 16.2 9 C16 5.2 9 5.2 9 9.2Z',ROSA]],
 nota:[['M9 4 20 2.5 20.2 15.5 C20 19.8 13.8 20 14 16.6 C14.2 14 16.6 13.4 18 14 L18 6.5 11 7.6 11.2 18 C11 22.4 4.6 22.6 4.8 19 C5 16.4 7.6 15.8 9 16.4Z',ROXO]],
 efeito:[['M12 2 14.4 8.6 21.6 6.6 17 12.4 22 17.4 14.8 16.4 12.6 22.4 9.8 16 2.6 17.8 7 12 2.4 7 9.4 8.2Z',OURO]],
 voz:[['M3 4.5 21 3.6 21.4 15.6 12.5 16 6.5 21.4 7.6 16.2 3.4 16Z',AZUL],['M7 9h2.6v2.6H7Z',PAPEL],['M11 9h2.6v2.6H11Z',PAPEL],['M15 9h2.6v2.6H15Z',PAPEL]],
 lua:[['M14.5 2.5 C3 3 0 17 10 21 C15 23 20 20 21.5 16 C13 18.5 8.5 9 14.5 2.5Z',OURO]],
 controle:[['M6 7 18 6.6 C23 7 23.4 19 19.6 19 C17 19 16.4 15.6 14.6 15.4 L9.4 15.6 C7.4 15.8 7 19 4.4 19 C0.6 18.8 1 7.4 6 7Z',TEAL],['M6 9.5h2v1.7h1.7v2H8V15H6v-1.8H4.4v-2H6Z',PAPEL],['M15.5 10h2.4v2.4h-2.4Z',VERM]],
 dedo:[['M9 3.5 C10 1.8 12.4 2.4 12.4 4.4 L12.5 10 19 11.6 C21 12.2 20.4 14 19.8 17 L18.6 21.6 10.4 21.8 C8 18.6 5.4 16.6 4.2 14 C4 12.2 6 11.6 7.6 13 L9 14Z','#e9a06b']],
 coracao:[['M12 21 C6 16.5 2 12.8 2.6 8.2 C3.2 3 9.6 2.2 12 6.8 C14.6 2.2 21 3.2 21.4 8.4 C21.8 13 17.6 16.6 12 21Z',VERM]],
 escudo:[['M12 2.5 20.5 5.5 C20.5 14 17.5 19 12 21.8 C6.5 19 3.5 14 3.6 5.6Z',AZUL],['M12 6 16.5 7.6 C16.4 13 15 16 12 17.8Z',PAPEL]],
 peruca:[['M4 21 C1 16 2 5 12 2.8 C22 4.6 23 16 20 21.4 L16 20 16.4 11 C12 9 9 9.5 7.6 11 L8 20Z',ROXO]],
 amigas:[['M8.5 4 a3.6 3.6 0 1 0 .1 0Z M2.6 20 C2.6 10.6 14.4 10.6 14.4 20Z',ROSA],['M16.5 6 a3 3 0 1 0 .1 0Z M12.6 20 C11 11.4 21.8 11.4 21.6 20Z',AZUL]],
 certo:[['M3 12.5 6.6 9 10 12.6 18 4 21.4 7.6 10.2 20Z',VERDE]],
 fechar:[['M6 3 12 9 18.2 3.2 21 6 15 12 20.8 18.2 18 21 12 15 6 20.8 3.2 18 9 12 3 6Z',VERM]],
 enviar:[['M12 2.5 18.5 9.5 14.3 9.5 14.2 15 9.8 15.2 9.7 9.5 5.6 9.6Z',AZUL],['M3.5 13 7 13 7.2 18 17 17.8 17 13 20.6 12.8 20.8 21.4 3.4 21.6Z',OURO]],
 porta:[['M5 3 19 2.6 19.2 21.5 4.8 21.3Z','#a86b34'],['M14.6 12a1.5 1.5 0 1 0 .1 0Z',OURO]],
 lampada:[['M12 2.5 C3.5 3 4 12 8.6 14.6 L9 17 15 17 15.4 14.6 C20 12 20.6 3 12 2.5Z',OURO],['M9.2 18.4 14.8 18.2 14.4 21.6 9.8 21.8Z',TEAL]],
 ajuda:[['M5.6 8.4 C6 1 18.8 1.4 18.6 8.6 C18.5 12.6 14 12.4 13.8 15.4 L10 15.4 C9.8 10.4 14.6 10.8 14.6 8.4 C14.4 5.6 10 5.8 9.6 9Z',OURO],['M12 17.4a2.4 2.4 0 1 0 .1 0Z',VERM]],
 bola:[['M12 5 C21 4.6 21.4 19.2 12 19 C3 19.4 2.6 5.4 12 5Z','currentColor']],
 azul:[['M12 4 C22 3.6 22.4 20.2 12 20 C2 20.4 1.6 4.4 12 4Z',AZUL]],
 flor:[['M12 2.5 C16 2.5 16 7 14.6 8.4 C18 5.6 22.6 8.6 20.6 12 C23 16 17.6 19 15 16 C17 20.6 13 23 10.6 21 C8 20 9 17 9.6 16 C6 19 1.6 16 3.6 12.4 C1.4 9 6 5.6 9.4 8.4 C7.6 6 8.6 2.5 12 2.5Z',ROSA],['M12 9.6a2.6 2.6 0 1 0 .1 0Z',OURO]],
 tonta:[['M7 3 8.6 7.2 13 7.4 9.6 10.2 10.8 14.4 7 12 3.2 14.4 4.4 10.2 1 7.4 5.4 7.2Z',OURO],['M17 10 18.2 13.2 21.8 13.4 19 15.6 20 19 17 17 14 19 15 15.6 12.2 13.4 15.8 13.2Z',ROSA]]};
/* símbolo -> [ícone, texto para leitor de tela ('' = enfeite)] */
const MAPA={'▲':['cima',''],'▼':['baixo',''],'◀':['esq',''],'▶':['jogar',''],'‹':['menos',''],'›':['mais',''],'❚❚':['pausa',''],'❚':['pausa',''],
 '🔊':['som',''],'🔇':['mudo','som desligado'],'👂':['ouvir',''],'🎵':['nota',''],'🗣':['voz',''],'🌙':['lua',''],'🎮':['controle',''],'👆':['dedo',''],
 '♥':['coracao','vida'],'🛡':['escudo','escudo'],'💜':['peruca','com peruca roxa'],'👥':['amigas',''],'✓':['certo',''],'✔':['certo',''],'✕':['fechar',''],'✖':['fechar',''],
 '📤':['enviar',''],'🚪':['porta',''],'💡':['lampada',''],'❓':['ajuda',''],'●':['bola',''],'🔵':['azul','time azul'],'🌸':['flor','time rosa'],'💫':['tonta','caída'],
 '➡':['dir','para a direita'],'⬇':['baixo','para baixo'],'⬅':['esq','para a esquerda'],'⬆':['cima','para cima'],'←':['esq','']};
const RE=/❚❚|♥+|[▲▼◀▶‹›❚🔊🔇👂🎵🗣🌙🎮👆🛡💜👥✓✔✕✖📤🚪💡❓●🔵🌸💫➡⬇⬅⬆←]\uFE0F?/gu;
const svg=n=>`<svg viewBox="-2 -2 28 28" aria-hidden="true" focusable="false">${P[n].map(([d,c])=>`<path d="${d}" fill="${PAPEL}" stroke="${PAPEL}" stroke-width="4" stroke-linejoin="round"/>`).join('')}${P[n].map(([d,c])=>`<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`).join('')}</svg>`;
function icone(nome,rotulo){const s=document.createElement('span');s.className='ic ic-'+nome;s.innerHTML=svg(nome);
 if(rotulo){s.setAttribute('role','img');s.setAttribute('aria-label',rotulo)}else s.setAttribute('aria-hidden','true');return s}
function troca(t){const txt=t.data,pai=t.parentNode;RE.lastIndex=0;if(!pai||!RE.test(txt)||/^(SCRIPT|STYLE|TEXTAREA|TITLE|OPTION)$/.test(pai.nodeName)||pai.closest&&pai.closest('svg'))return;
 const f=document.createDocumentFragment();let de=0;RE.lastIndex=0;
 for(const m of txt.matchAll(RE)){if(m.index>de)f.append(txt.slice(de,m.index));de=m.index+m[0].length;const k=m[0].replace('\uFE0F','');
  if(k[0]==='♥'){const g=document.createElement('span');g.className='vidas';g.setAttribute('role','img');g.setAttribute('aria-label',k.length+(k.length>1?' vidas':' vida'));for(let i=0;i<k.length;i++)g.append(icone('coracao',''));f.append(g)}
  else if(k==='▶'&&pai.closest('#dp,.dp'))f.append(icone('dir',''));
  else f.append(icone(...MAPA[k]))}
 if(de<txt.length)f.append(txt.slice(de));pai.replaceChild(f,t)}
function varre(n){if(n.nodeType===3)return troca(n);if(n.nodeType!==1||n.nodeName==='svg')return;const w=document.createTreeWalker(n,4),l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(troca)}

/* ---------- papel pintado ---------- */
const R=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
function tela(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function grao(){const c=tela(160,160),g=c.getContext('2d'),r=R(11);for(let i=0;i<2200;i++){g.fillStyle=r()<.5?`rgba(255,246,228,${r()*.11})`:`rgba(30,10,20,${r()*.13})`;g.fillRect(r()*160,r()*160,1+r()*2,1+r())}
 g.lineCap='round';for(let i=0;i<34;i++){const x=20+r()*100,y=10+r()*140;g.strokeStyle=r()<.5?'rgba(255,240,220,.07)':'rgba(40,15,30,.08)';g.lineWidth=2+r()*4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y-5+r()*10,x+18+r()*22,y-6+r()*12);g.stroke()}return c.toDataURL()}
/* fundo dos menus: recortes de papel nas bordas, centro livre para ler */
function fundo(w,h){const c=tela(w,h),g=c.getContext('2d'),r=R(5);g.fillStyle='#2b1b3d';g.fillRect(0,0,w,h);
 const peca=(x,y,rx,ry,cor)=>{const p=[];for(let i=0;i<13;i++){const a=i/13*6.283,k=.82+r()*.36;p.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k])}
  const m=i=>[(p[i][0]+p[(i+1)%13][0])/2,(p[i][1]+p[(i+1)%13][1])/2];g.beginPath();g.moveTo(...m(12));for(let i=0;i<13;i++)g.quadraticCurveTo(...p[i],...m(i));
  g.save();g.shadowColor='#0007';g.shadowBlur=8;g.shadowOffsetY=5;g.fillStyle=cor;g.fill();g.restore();g.strokeStyle='#fff4dc55';g.lineWidth=2.5;g.stroke()};
 const s=Math.min(w,h);
 peca(0,0,s*.34,s*.2,'#2f6f7c');peca(w,h*.06,s*.2,s*.26,'#a83a4a');peca(w*.04,h,s*.3,s*.2,'#b9791f');peca(w,h*.97,s*.36,s*.22,'#56308a');peca(-s*.04,h*.55,s*.1,s*.22,'#56308a');peca(w+s*.03,h*.62,s*.1,s*.17,'#2f7546');
 for(let i=0;i<46;i++){const e=r()<.5,x=e?r()*w*.14+(r()<.5?0:w*.86):r()*w,y=e?r()*h:r()*h*.1+(r()<.5?0:h*.9);g.fillStyle=['#f2b632','#e8558b','#3fb4c4','#fff4dc'][i%4]+'bb';g.save();g.translate(x,y);g.rotate(r()*6);g.fillRect(-4,-2,8+r()*4,4+r()*2);g.restore()}
 return c.toDataURL('image/jpeg',.86)}

const CSS=`
.ic{display:inline-block;width:1.35em;height:1.35em;flex:0 0 auto;vertical-align:-.34em;line-height:0;color:#f2cb58;pointer-events:none}.ic svg{width:100%;height:100%;overflow:visible}
.vidas{display:inline-flex;vertical-align:-.2em}.vidas .ic{width:1.05em;height:1.05em;vertical-align:0;margin-right:-1px}
html body{background:#24172f var(--grao)}
html body .ov,html body #mo{background-color:#2b1b3d;background-image:var(--grao),var(--fundo-pe);background-size:160px,cover;background-position:0 0,center}
html body.land .ov,html body.land #mo{background-image:var(--grao),var(--fundo-deitado)}
html body #mo .fim{background:#1a1024e8 var(--grao)}
/* botões: tiras de papel pintado, recortadas, com sombra */
html body :is(#app,.ov,#mo,#moj,#mSom) :is(button,a.b){background:#553169 var(--grao);color:#fff4dc;border:2px solid #fff4dc;border-radius:15px 11px 16px 10px/11px 15px 10px 14px;box-shadow:0 0 0 1px #2a1626,0 4px 0 1px #2a1626aa,0 6px 9px #0006}
html body :is(#app,.ov,#mo,#moj,#mSom) :is(button,a.b):active:not(:disabled){transform:translateY(3px);box-shadow:0 0 0 1px #2a1626,0 1px 0 1px #2a1626aa}
html body :is(.ov,#mo,#moj) button.ouro,html body :is(.ov,#_) .seg button[aria-pressed=true],html body #mo button[aria-pressed=true]{background:#f2b632 var(--grao);color:#2a1626;border-color:#fff4dc;font-weight:700}
html body :is(.ov,#mo) button.ouro{font-size:17px;letter-spacing:.3px}
html body :is(.ov,#_) .seg button[aria-pressed=true],html body #mo button[aria-pressed=true]{outline:2px solid #2a1626;outline-offset:-6px}
html body :is(.ov,#mo,#app,#moj,#mSom) button:focus-visible,html body a.b:focus-visible{outline:3px solid #35d9ff;outline-offset:2px}
html body :is(.ov,#_) .linha.modos button[data-v=lab]:not([aria-pressed=true]){background-color:#2f6f7c}
html body :is(.ov,#_) .linha.modos button[data-v=cob]:not([aria-pressed=true]){background-color:#2f7546}
html body :is(.ov,#_) #bOnline{background-color:#b23f55}
html body .modos small{opacity:1}
/* títulos e textos */
html body :is(.ov,#mo) :is(h1,h2){color:#fff4dc;text-shadow:2px 2px 0 #2a1626,-1px -1px 0 #2a1626,1px -1px 0 #2a1626,-1px 1px 0 #2a1626,0 5px 0 #0005}
html body .ov h1 span{color:#f2b632}
html body .ov h2{align-self:center;background:#d9493a var(--grao);padding:6px 22px 8px;border:2px solid #fff4dc;border-radius:8px 14px 7px 13px;box-shadow:0 0 0 1px #2a1626,0 5px 10px #0007;transform:rotate(-1.2deg)}
html body .ov :is(h2){justify-self:center}
html body .ov>div>p,html body #mo .cx>p{color:#fff4dc;text-shadow:0 1px 3px #000c}
html body .cartao{background:#fff1d6 var(--grao);color:#2a1626;border:0;border-radius:6px 14px 8px 12px;box-shadow:0 0 0 1px #2a1626,0 5px 10px #0007}
html body .cartao h3{color:#a32f2a}
html body .fala,html body #balao{background:#fff4dc var(--grao);border-color:#8b3fd1}
html body #mo li{background:#fff1d6 var(--grao);color:#2a1626;border:0;box-shadow:0 0 0 1px #2a1626,0 3px 6px #0006}
html body #mo li small{color:#5d3f52}
html body #mo .fim li{justify-content:flex-start}
html body #mo input{background:#fff4dc var(--grao);color:#2a1626;border:2px solid #2a1626;box-shadow:0 0 0 2px #fff4dc,0 4px 8px #0006}
html body #mo input::placeholder{color:#7a5f70}
html body #mo .cod{color:#f2b632;text-shadow:3px 3px 0 #2a1626}
html body #mo .pedidos>div,html body #mSom{background:#2b1b3d var(--grao);border:2px solid #fff4dc;box-shadow:0 0 0 1px #2a1626,0 8px 18px #0008}
/* placar e avisos */
html body #hud,html body #moj .topo{background:#3a2450 var(--grao);box-shadow:0 2px 0 #fff4dc,0 3px 0 #2a1626}
html body #hud .info>div{min-width:0}
html body #hud small{color:#f0dfc4}
html body #hud b,html body #moj .st{color:#ffd25e;text-shadow:1px 2px 0 #2a1626}
html body #hPer{background:#fff4dc33}
html body :is(#aviso,#nome),html body #mo :is(.faixa,.conta){background:#fff1d6 var(--grao);color:#2a1626;border:1px solid #2a1626;border-radius:6px 13px 7px 12px;box-shadow:0 2px 0 #2a1626aa}
html body #aviso small,html body #nome small{color:#5d3f52}
html body #mo .msg .conta{color:#8a2c22}
html body #moj .chip{background:#fff1d6 var(--grao);color:#2a1626;border:1px solid #2a1626}
html body #moj .chip.eu{background-color:#ffd25e}
html body #moj .chip i{box-shadow:0 0 0 1px #2a1626}
html body #moj .chip .ic{width:13px;height:13px;vertical-align:middle}
/* direcional: quatro peças recortadas e um botão de guache no meio */
html body :is(#dp,#moj .dp){filter:drop-shadow(0 5px 3px #0007)}
html body :is(#dp i,#moj .dp i){background:#2f6f7c var(--grao);border:2px solid #fff4dc;box-shadow:inset 0 0 0 1px #2a162688}
html body :is(#dp i,#moj .dp i).on{background:#f2b632 var(--grao)}
html body :is(#dp i,#moj .dp i) .ic{width:56%;height:56%;pointer-events:none}
html body :is(#dp i,#moj .dp i).on .ic path:last-child{fill:#d9493a}
html body #dp::after{background:#2f6f7c var(--grao)}
html body #dp::before,html body #moj .dp::before{content:"";position:absolute;left:40%;top:40%;width:20%;height:20%;border-radius:48% 52% 45% 55%;background:#d9493a var(--grao);border:2px solid #fff4dc;z-index:1;pointer-events:none}
html body :is(#bPausa,#bSom) .ic,html body #moj .topo button .ic{width:24px;height:24px;vertical-align:middle}
html body .passo button .ic{width:22px;height:22px}
@media(orientation:landscape) and (max-height:380px){html body :is(.ov,#_) h2{font-size:24px;padding:1px 16px 2px}html body :is(.ov,#_) .cartao{padding:9px}}
/* painéis do salão que aparecem por cima (convite, ideia, ajuda) */
html body .ij-b,html body .tut-b{background:#fff1d6 var(--grao)!important;border:2px solid #2a1626!important;min-width:44px!important;min-height:44px!important;box-shadow:0 3px 8px #0006!important;opacity:1!important;display:inline-flex;align-items:center;justify-content:center}
html body .ij-b .ic,html body .tut-b .ic{width:24px;height:24px}
html body .ij-c{background:#2b1b3d var(--grao)!important;border:2px solid #fff4dc!important;color:#fff4dc!important}
html body .ij-c button{min-height:44px;background:#f2b632 var(--grao)!important;color:#2a1626!important;border:2px solid #fff4dc!important;border-radius:14px 10px 15px 9px!important}
html body .salao-convite{background:#2b1b3d var(--grao)!important;border:2px solid #fff4dc!important;box-shadow:0 0 0 1px #2a1626,0 10px 30px #000a!important}
html body .salao-convite button{background:#553169 var(--grao)!important;color:#fff4dc!important;border:2px solid #fff4dc!important;border-radius:14px 10px 15px 9px!important;min-height:44px}
html body button.salao-aba{background:#553169 var(--grao)!important;border-color:#fff4dc!important}
html body button.salao-aba::before{content:"";position:absolute;top:0;bottom:0;right:0;width:44px}
`;
function inicia(){
 const raiz=document.documentElement.style;
 try{raiz.setProperty('--grao',`url(${grao()})`);raiz.setProperty('--fundo-pe',`url(${fundo(420,880)})`);raiz.setProperty('--fundo-deitado',`url(${fundo(880,420)})`)}catch(e){}
 const s=document.createElement('style');s.id='mfUI';s.textContent=CSS;document.head.appendChild(s);
 varre(document.body);
 new MutationObserver(l=>{for(const m of l){if(m.type==='characterData')troca(m.target);else m.addedNodes.forEach(varre)}}).observe(document.body,{childList:true,subtree:true,characterData:true});
}
document.readyState==='loading'?addEventListener('DOMContentLoaded',inicia):inicia();
})();
