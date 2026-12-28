/* Compartilhar do Pisca Games: monta o cartão 1080x1350, mostra a prévia e entrega ao Pisca Pisca, a outros apps ou salva.
   Autônomo (estilos próprios). Fontes DM Sans, Space Grotesk e Barlow Condensed (SIL OFL, em assets/fontes).
   Nada é enviado sem o toque na folha com a prévia.

   PiscaShare.botao(container, dadosOuFuncao, {texto, classe}) -> <button>
   PiscaShare.abrir(dados)        -> folha com a prévia
   PiscaShare.aoTerminar(dados)   -> fim de partida: gera o cartão sozinho e mostra uma miniatura com o botão
   PiscaShare.fechar()            -> chame ao começar outra partida (some a miniatura e a folha)

   dados = {jogo, tipo:'vitoria'|'conquista'|'card'|'ranking'|'recorde', titulo, destaque, apelido,
            linhas:[[rotulo,valor]] (até 6) ou ranking:[{pos,nome,valor,eu}] (até 10),
            imagem: canvas|Blob|URL, capa, cores:{fundo,tinta,realce}, legenda,
            id (opcional: identifica a partida no aoTerminar), em (opcional: elemento onde pôr a miniatura),
            canto (opcional: 'topo'|'topo-dir'|'topo-esq'|'base'|'base-dir'|'base-esq')} */
(()=>{
'use strict';
if(window.PiscaShare)return;
const ORIGEM='https://pisca-pisca.onrender.com';
const PISCA_RECEBE=false; /* ligar quando o Pisca Pisca aceitar receber fora do iframe (/?receber=jogos) */
const eu=document.currentScript;
const BASE=eu&&eu.src?new URL('.',eu.src).href:new URL('.',location.href).href;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
/* app Android a partir da versão 1.2: a ponte do app salva e compartilha a imagem */
const ponte=()=>window.AndroidSalao&&typeof window.AndroidSalao.compartilharImagem==='function'?window.AndroidSalao:null;
const noApp=()=>!ponte()&&(!!window.AndroidSalao||/; wv\)/.test(navigator.userAgent));
const emBase64=b=>new Promise((ok,no)=>{const l=new FileReader();l.onload=()=>ok(String(l.result).split(',')[1]);l.onerror=no;l.readAsDataURL(b)});

/* ---------- identidade de cada jogo ---------- */
const T=(capa,fundo,fundo2,tinta,realce,fonte,motivo)=>({capa,fundo,fundo2,tinta,realce,fonte,motivo});
const TEMAS={
 'pisca-games':T(null,'#3a2257','#1a1326','#fff1db','#f2cb58','barlow','luzes'),
 'arte-caos':T('arte','#fbf1d6','#f3dfae','#1d1526','#d81f63','barlow','respingos'),
 'bolha':T('bolha','#1583cc','#0a4f8c','#ffffff','#ffe14d','space','bolhas'),
 'breu':T('breu','#17121d','#07060a','#f1e6cf','#d9b24c','serif','moldura'),
 'caipivara':T('capivara','#2b2466','#12102f','#fff4e0','#ffa348','space','pixels'),
 'chumbo-grosso':T('chumbo','#2a2d36','#101116','#f8f2e3','#ffc928','barlow','mira'),
 'edgar-aventureiro':T('edgar','#432366','#1a1038','#fff3d6','#ffd23f','space','estrelas'),
 'empilha':T('empilha','#12532f','#08281a','#fdf6e0','#ffc629','space','fichas'),
 'mar-compartilhado':T('mar','#155462','#08262f','#f6edd5','#ff7564','barlow','ondas'),
 'maracutaia-tycoon':T('maracutaia','#2a2650','#100f24','#fff3d0','#ffd02e','barlow','luzes'),
 'marinoca-fome-fome':T('marinoca','#4d2f86','#21123f','#fff6e8','#f9cd4b','barlow','raios'),
 'matiz':T('matiz','#20202c','#0b0b10','#ffffff','#ff5a9b','space','espectro'),
 'miragem':T('miragem','#431a5c','#190826','#f8ead0','#ecbd66','serif','confete'),
 'mutirao':T('mutirao','#f6eed9','#e9dbb6','#23202b','#c92f22','serif','pinceladas'),
 'orixa-dll':T('orixa','#155049','#071f1f','#f4e6c0','#eda447','barlow','folhas'),
 'palavra-chave':T('palavra','#1d3261','#0a1228','#ffffff','#ffc928','space','confete'),
 'rabo-solto':T('rabo','#1b7445','#0a3320','#fff6da','#ffd93b','barlow','tijolos'),
 'sisifo':T('sisifo','#5a3d4c','#21141d','#f7e6c8','#eeb055','serif','ladeira')};
const slug=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').replace(/^capivara$/,'caipivara');
const FONTES={barlow:'PSBarlow,"Barlow Condensed","Arial Narrow",sans-serif',space:'PSSpace,"Space Grotesk",system-ui,sans-serif',serif:'Georgia,"Noto Serif",serif',texto:'PSDM,system-ui,-apple-system,Roboto,sans-serif'};
let fontesP=null;
function fontes(){
 if(fontesP)return fontesP;
 if(!window.FontFace||!document.fonts)return fontesP=Promise.resolve();
 const carrega=[['PSBarlow','BarlowCondensed_700Bold','700'],['PSSpace','SpaceGrotesk_700Bold','700'],['PSDM','DMSans_400Regular','400'],['PSDM','DMSans_700Bold','700']]
  .map(([f,a,w])=>new FontFace(f,'url("'+BASE+'assets/fontes/'+a+'.ttf")',{weight:w}).load().then(x=>document.fonts.add(x)).catch(()=>{}));
 return fontesP=Promise.race([Promise.all(carrega),new Promise(ok=>setTimeout(ok,3000))]);
}

/* ---------- dados ---------- */
const semEmoji=t=>String(t==null?'':t).replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu,'').replace(/\s+/g,' ').trim();
const ler=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
const TIPOS={vitoria:'Vitória',conquista:'Conquista',card:'Card',ranking:'Ranking',recorde:'Recorde'};
/* fotografa o canvas do jogo na hora: ele pode ser apagado logo depois */
function copiaCanvas(c){
 try{if(!c.width||!c.height)return null;
  const k=Math.min(1,1400/Math.max(c.width,c.height)),n=document.createElement('canvas');n.width=Math.max(1,Math.round(c.width*k));n.height=Math.max(1,Math.round(c.height*k));
  const x=n.getContext('2d');x.drawImage(c,0,0,n.width,n.height);
  const p=document.createElement('canvas');p.width=p.height=24;const y=p.getContext('2d');y.drawImage(n,0,0,24,24);
  return y.getImageData(0,0,24,24).data.some((v,i)=>i%4===3&&v>0)?n:null; /* WebGL já descartado sai todo transparente */
 }catch(e){return null}
}
function normaliza(d){
 if(typeof d==='function')d=d();
 if(!d||typeof d!=='object')return null;
 const jogo=semEmoji(d.jogo)||'Pisca Games',tipo=TIPOS[d.tipo]?d.tipo:'card';
 const n={jogo,tipo,titulo:semEmoji(d.titulo)||TIPOS[tipo],destaque:semEmoji(d.destaque),
  apelido:String(d.apelido!=null?d.apelido:ler('salao_apelido')||ler('salao_nome')).trim().slice(0,40),
  linhas:(d.linhas||[]).filter(l=>l&&l[1]!=null&&l[1]!=='').slice(0,6).map(l=>[semEmoji(l[0]),semEmoji(l[1])]),
  ranking:(d.ranking||[]).slice(0,10).map(r=>({pos:semEmoji(r.pos),nome:String(r.nome==null?'':r.nome).trim().slice(0,40),valor:semEmoji(r.valor),eu:!!r.eu})),
  imagem:d.imagem||null,capa:d.capa||null,cores:d.cores||null,legenda:d.legenda,data:new Date()};
 if(typeof HTMLCanvasElement!=='undefined'&&n.imagem instanceof HTMLCanvasElement)n.imagem=copiaCanvas(n.imagem);
 if(typeof n.legenda!=='string')n.legenda=[n.apelido?n.apelido+':':'',n.titulo+(n.destaque?' · '+n.destaque:''),'em '+n.jogo].filter(Boolean).join(' ');
 return n;
}
function carregaImg(src,base){
 return new Promise(ok=>{if(!src)return ok(null);
  const blob=typeof Blob!=='undefined'&&src instanceof Blob;let u;
  try{u=blob?URL.createObjectURL(src):new URL(src,base).href}catch(e){return ok(null)}
  const im=new Image(),fim=v=>{clearTimeout(t);if(blob)setTimeout(()=>URL.revokeObjectURL(u),0);ok(v)},t=setTimeout(()=>fim(null),5000);
  if(/^https?:/.test(u)&&new URL(u).origin!==location.origin)im.crossOrigin='anonymous';
  im.onload=()=>fim(im);im.onerror=()=>fim(null);im.src=u;
 });
}
/* capa: prefere a arte quadrada de assets/capas; cai para o arquivo pedido */
async function carregaCapa(d,tema){
 const pedidas=[];
 const nome=d.capa&&/capa-([a-z0-9-]+)\.webp/i.exec(d.capa);
 if(nome)pedidas.push('assets/capas/capa-'+nome[1]+'.webp');
 if(d.capa)pedidas.push(d.capa);
 if(tema.capa)pedidas.push('assets/capas/capa-'+tema.capa+'.webp');
 pedidas.push('assets/pisca-icon-512.png');
 for(const p of pedidas){const im=await carregaImg(p,BASE);if(im)return im}
 return null;
}

/* ---------- desenho do cartão ---------- */
const W=1080,H=1350,M=72;
function redondo(x,a,b,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function fonte(x,tam,fam,peso){x.font=(peso||700)+' '+tam+'px '+FONTES[fam]}
/* quebra em linhas; palavra maior que a largura é partida (nunca corta nem põe reticências) */
function quebra(x,texto,larg){
 const out=[];let l='';
 for(const p of String(texto).split(/\s+/).filter(Boolean)){
  const t=l?l+' '+p:p;
  if(x.measureText(t).width<=larg){l=t;continue}
  if(l){out.push(l);l=''}
  if(x.measureText(p).width<=larg){l=p;continue}
  for(const c of p){if(x.measureText(l+c).width>larg&&l){out.push(l);l=c}else l+=c}
 }
 if(l)out.push(l);return out;
}
/* escolhe o maior tamanho que cabe em até "max" linhas */
function ajusta(x,texto,larg,tam,min,max,fam,peso){
 let t=tam,l;
 for(;;t-=2){fonte(x,t,fam,peso);l=quebra(x,texto,larg);
  const palavras=String(texto).split(/\s+/).every(p=>x.measureText(p).width<=larg);
  if(l.length<=max&&(palavras||t<=min))break;if(t<=12)break}
 return{t,l,alt:l.length*t*1.08};
}
function escreve(x,a,px,py,fam,peso,passo){fonte(x,a.t,fam,peso);a.l.forEach((s,i)=>x.fillText(s,px,py+i*a.t*(passo||1.08)+a.t*.86))}
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;

function motivo(x,t){
 const r=rnd(7919),c=t.realce,i2=t.tinta;
 x.save();x.strokeStyle=c;x.fillStyle=c;x.lineCap='round';x.lineJoin='round';
 const circ=(a,b,rr,cheio)=>{x.beginPath();x.arc(a,b,rr,0,7);cheio?x.fill():x.stroke()};
 const m=t.motivo;
 if(m==='mira'){x.globalAlpha=.13;x.lineWidth=4;[220,360,500,640].forEach(v=>circ(540,520,v));x.beginPath();x.moveTo(0,520);x.lineTo(W,520);x.moveTo(540,0);x.lineTo(540,H);x.stroke();
  x.globalAlpha=.5;for(let a=-20;a<W;a+=64){x.beginPath();x.moveTo(a,0);x.lineTo(a+30,0);x.lineTo(a+6,24);x.lineTo(a-24,24);x.fill()}}
 else if(m==='ondas'){x.globalAlpha=.11;x.lineWidth=2;for(let a=0;a<=W;a+=90){x.beginPath();x.moveTo(a,0);x.lineTo(a,H);x.stroke()}for(let b=0;b<=H;b+=90){x.beginPath();x.moveTo(0,b);x.lineTo(W,b);x.stroke()}
  x.globalAlpha=.2;x.lineWidth=6;x.strokeStyle=i2;for(let b=120;b<H;b+=270){x.beginPath();for(let a=0;a<=W;a+=12){const y=b+Math.sin(a/48)*16;a?x.lineTo(a,y):x.moveTo(a,y)}x.stroke()}}
 else if(m==='bolhas'){x.lineWidth=5;x.strokeStyle=i2;for(let i=0;i<46;i++){const a=r()*W,b=r()*H,rr=10+r()*r()*90;x.globalAlpha=.16;circ(a,b,rr);x.globalAlpha=.3;x.beginPath();x.arc(a,b,rr*.65,3.5,4.6);x.stroke()}}
 else if(m==='moldura'){x.globalAlpha=.55;x.lineWidth=5;x.strokeRect(14,14,W-28,H-28);x.globalAlpha=.3;x.lineWidth=2;x.strokeRect(26,26,W-52,H-52);
  const g=x.createLinearGradient(0,H,700,300);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.globalAlpha=.16;x.beginPath();x.moveTo(0,H);x.lineTo(520,120);x.lineTo(900,460);x.fill()}
 else if(m==='pixels'){for(let i=0;i<150;i++){const a=Math.floor(r()*90)*12,b=Math.floor(r()*112)*12;x.globalAlpha=.12+r()*.3;x.fillStyle=r()>.5?c:i2;x.fillRect(a,b,r()>.85?18:9,r()>.85?18:9)}
  x.globalAlpha=.16;x.fillStyle=c;for(let a=0;a<W;a+=48){const h=48+Math.floor(r()*4)*24;x.fillRect(a,H-h,48,h)}}
 else if(m==='estrelas'){x.fillStyle=i2;for(let i=0;i<120;i++){x.globalAlpha=.15+r()*.45;circ(r()*W,r()*H,1+r()*3.5,true)}x.globalAlpha=.14;x.fillStyle=c;circ(930,200,150,true);x.globalAlpha=.2;circ(930,200,100,true)}
 else if(m==='fichas'){x.lineWidth=14;for(let i=0;i<16;i++){const a=r()*W,b=r()*H,rr=40+r()*60;x.globalAlpha=.13;circ(a,b,rr);x.setLineDash([22,26]);circ(a,b,rr-22);x.setLineDash([])}}
 else if(m==='tijolos'){x.globalAlpha=.13;x.lineWidth=5;for(let b=0,k=0;b<H;b+=62,k++){x.beginPath();x.moveTo(0,b);x.lineTo(W,b);x.stroke();for(let a=k%2?60:0;a<W;a+=120){x.beginPath();x.moveTo(a,b);x.lineTo(a,b+62);x.stroke()}}}
 else if(m==='respingos'){const cs=[c,'#1f64d8','#f5b50a'];for(let i=0;i<11;i++){x.fillStyle=cs[i%3];const a=i%2?r()*260:W-r()*260,b=r()*H,rr=34+r()*78;x.globalAlpha=.22;circ(a,b,rr,true);for(let k=0;k<9;k++){const an=r()*7,d=rr*(1.1+r()*.7);circ(a+Math.cos(an)*d,b+Math.sin(an)*d,4+r()*16,true)}}}
 else if(m==='raios'){x.globalAlpha=.09;x.fillStyle=i2;x.translate(540,430);for(let i=0;i<18;i++){x.rotate(Math.PI/9);x.beginPath();x.moveTo(0,0);x.lineTo(1500,-110);x.lineTo(1500,110);x.fill()}}
 else if(m==='espectro'){for(let i=0;i<72;i++){x.globalAlpha=.75;x.fillStyle='hsl('+i*5+',85%,58%)';x.fillRect(i*15,0,15.5,20);x.fillRect(W-(i+1)*15,H-20,15.5,20)}x.globalAlpha=.14;x.lineWidth=70;for(let i=0;i<36;i++){x.strokeStyle='hsl('+i*10+',85%,58%)';x.lineCap='butt';x.beginPath();x.arc(540,470,500,i*Math.PI/18,(i+1)*Math.PI/18);x.stroke()}}
 else if(m==='pinceladas'){const cs=[c,'#2b66c9','#0f9d74','#e8a400'];for(let i=0;i<9;i++){x.strokeStyle=cs[i%4];x.globalAlpha=.2;x.lineWidth=26+r()*34;const b=r()*H,a=r()*W-200;x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+160,b-150*r(),a+300,b+150*r(),a+480,b+(r()-.5)*120);x.stroke()}}
 else if(m==='folhas'){for(let i=0;i<38;i++){const a=i%2?r()*220:W-r()*220,b=r()*H,s=40+r()*90;x.save();x.translate(a,b);x.rotate(r()*6.3);x.globalAlpha=.13;x.beginPath();x.moveTo(-s,0);x.quadraticCurveTo(0,-s*.55,s,0);x.quadraticCurveTo(0,s*.55,-s,0);x.fill();x.restore()}x.globalAlpha=.2;x.lineWidth=6;circ(540,430,430)}
 else if(m==='ladeira'){x.globalAlpha=.16;x.beginPath();x.moveTo(0,H);x.lineTo(0,1180);x.lineTo(W,640);x.lineTo(W,H);x.fill();x.globalAlpha=.3;x.lineWidth=5;for(let i=0;i<60;i++){const a=r()*W,b=1180-a*.5+r()*300;x.beginPath();x.moveTo(a,b);x.lineTo(a+18,b-9);x.stroke()}}
 else if(m==='confete'){x.lineWidth=6;for(let i=0;i<60;i++){const a=r()*W,b=r()*H,k=i%3;x.save();x.translate(a,b);x.rotate(r()*6.3);x.globalAlpha=.24;x.strokeStyle=x.fillStyle=i%2?c:i2;if(k===0)circ(0,0,9);else if(k===1){x.beginPath();x.moveTo(-20,8);x.lineTo(-7,-8);x.lineTo(7,8);x.lineTo(20,-8);x.stroke()}else{x.beginPath();x.moveTo(0,-13);x.lineTo(12,9);x.lineTo(-12,9);x.fill()}x.restore()}}
 else{const cs=['#ff5da2','#35d9ff','#6ee07f','#f2cb58'];[-8].forEach((y0,k)=>{x.globalAlpha=.55;x.strokeStyle=i2;x.lineWidth=3;x.beginPath();for(let a=0;a<=W;a+=10){const y=y0+Math.abs(Math.sin(a/170+k))*26;a?x.lineTo(a,y):x.moveTo(a,y)}x.stroke();
  for(let a=60,i=0;a<W;a+=118,i++){const y=y0+Math.abs(Math.sin(a/170+k))*26;x.fillStyle=cs[i%4];x.globalAlpha=.18;circ(a,y+18,30,true);x.globalAlpha=.75;x.beginPath();x.ellipse(a,y+17,10,15,0,0,7);x.fill()}})}
 x.restore();
}
/* selo do tipo de resultado, desenhado (coroa, estrela, seta, carta, pódio) */
function selo(x,tipo,cx,cy,r,t){
 x.save();x.translate(cx,cy);x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=22;x.shadowOffsetY=8;
 x.fillStyle=t.realce;x.beginPath();for(let i=0;i<36;i++){const a=i*Math.PI/18,k=i%2?r*.9:r;i?x.lineTo(Math.cos(a)*k,Math.sin(a)*k):x.moveTo(k,0)}x.closePath();x.fill();x.shadowColor='transparent';
 x.strokeStyle=t.fundo2;x.fillStyle=t.fundo2;x.lineWidth=r*.04;x.beginPath();x.arc(0,0,r*.74,0,7);x.stroke();x.scale(r/100,r/100);x.lineJoin='round';
 const poli=p=>{x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.closePath();x.fill()};
 if(tipo==='vitoria'){poli([[-44,22],[-50,-30],[-22,-6],[0,-42],[22,-6],[50,-30],[44,22]]);x.fillRect(-44,30,88,12)}
 else if(tipo==='recorde'){poli([[0,-46],[40,-4],[17,-4],[17,44],[-17,44],[-17,-4],[-40,-4]])}
 else if(tipo==='ranking'){x.fillRect(-16,-34,32,72);x.fillRect(-50,-8,30,46);x.fillRect(20,8,30,30)}
 else if(tipo==='card'){x.rotate(-.2);redondo(x,-30,-42,56,80,9);x.fill();x.rotate(.38);x.fillStyle=t.realce;redondo(x,-24,-40,58,84,11);x.fill();x.fillStyle=t.fundo2;redondo(x,-18,-34,46,72,7);x.fill()}
 else{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?22:52;p.push([Math.cos(a)*k,Math.sin(a)*k+3])}poli(p)}
 x.restore();
}
function imagemEm(x,im,a,b,w,h,r){x.save();redondo(x,a,b,w,h,r);x.clip();x.drawImage(im,a,b,w,h);x.restore()}
/* arte principal dentro da caixa dada: a imagem do jogo (inteira) ou a capa como um pôster levemente inclinado */
function arte(x,d,t,capa,img,cy0,alt){
 const larg=W-2*M,cx=W/2,cy=cy0+alt/2,fonteImg=img||capa;if(!fonteImg||alt<80)return;
 const iw=fonteImg.width,ih=fonteImg.height,k=Math.min((larg-(img?0:80))/iw,(alt-(img?16:36))/ih,img?3.2:9),w=iw*k,h=ih*k,borda=12;
 x.save();x.translate(cx,cy);if(!img)x.rotate(-.035);
 x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=44;x.shadowOffsetY=22;x.fillStyle=t.tinta;redondo(x,-w/2-borda/2,-h/2-borda/2,w+borda,h+borda,32);x.fill();x.shadowColor='transparent';
 x.fillStyle=t.fundo2;redondo(x,-w/2,-h/2,w,h,26);x.fill();imagemEm(x,fonteImg,-w/2,-h/2,w,h,26);x.restore();
 const r=Math.min(78,alt*.17);selo(x,d.tipo,Math.min(W-r-34,cx+w/2-r*.15),Math.max(cy-h/2+r*.35,cy0+r),r,t);
}
function cabecalho(x,d,t,capa,comMini){
 let px=M;
 if(comMini&&capa){imagemEm(x,capa,M,48,104,104,20);x.strokeStyle=t.tinta;x.lineWidth=4;redondo(x,M,48,104,104,20);x.stroke();px=M+128}
 const tipo=TIPOS[d.tipo].toUpperCase();fonte(x,30,'texto',700);const tw=x.measureText(tipo).width+52;
 x.fillStyle=t.realce;redondo(x,W-M-tw,72,tw,56,10);x.fill();x.fillStyle=t.fundo2;x.textAlign='center';x.fillText(tipo,W-M-tw/2,111);x.textAlign='left';
 const a=ajusta(x,d.jogo,W-M-tw-28-px,52,30,2,t.fonte);x.fillStyle=t.tinta;escreve(x,a,px,100-a.alt/2,t.fonte);
}
function rodape(x,d,t){
 x.save();x.globalAlpha=.35;x.fillStyle=t.tinta;x.fillRect(M,1262,W-2*M,2);x.globalAlpha=1;
 [['#ff5da2',0],['#35d9ff',24],['#6ee07f',48]].forEach(([c,dx])=>{x.fillStyle=c;x.beginPath();x.ellipse(M+10+dx,1299,8,12,0,0,7);x.fill();x.fillStyle=t.tinta;x.fillRect(M+6+dx,1282,8,6)});
 x.fillStyle=t.tinta;fonte(x,28,'texto',700);x.fillText('PISCA GAMES',M+82,1308);
 x.textAlign='right';x.globalAlpha=.85;fonte(x,28,'texto',400);x.fillText(d.data.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}),W-M,1308);x.restore();
}
function lista(x,d,t,y,alt){
 const n=d.ranking.length,passo=Math.min(96,alt/n),h=passo-8,larg=W-2*M;
 const medalhas=['#f7c948','#d5dbe6','#e59b62'];
 d.ranking.forEach((r,i)=>{const py=y+i*passo,meio=py+h/2;
  x.save();redondo(x,M,py,larg,h,18);x.fillStyle=r.eu?t.realce:t.tinta;x.globalAlpha=r.eu?1:.11;x.fill();x.restore();
  const tinta=r.eu?t.fundo2:t.tinta,num=parseInt(r.pos,10),med=medalhas[num-1],rr=Math.min(27,h*.4);
  if(med){x.fillStyle=med;x.beginPath();x.arc(M+48,meio,rr,0,7);x.fill();x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.stroke()}
  x.textAlign='center';x.textBaseline='middle';const np=ajusta(x,String(r.pos||i+1),60,Math.round(rr*1.15),14,1,'texto');x.fillStyle=med?'#211a10':tinta;x.fillText(np.l.join(''),M+48,meio+1);
  const v=ajusta(x,r.valor,300,Math.min(36,h*.5),18,1,'texto');const vw=Math.max(...v.l.map(s=>x.measureText(s).width),0);
  x.textAlign='right';x.fillStyle=tinta;x.fillText(v.l.join(' '),W-M-26,meio+1);
  x.textAlign='left';const larguraNome=larg-96-vw-70;
  let a=ajusta(x,r.nome,larguraNome,Math.min(40,Math.round(h*.52)),26,1,'texto');
  if(a.l.length>1)a=ajusta(x,r.nome,larguraNome,Math.floor(h*.4),12,2,'texto');
  fonte(x,a.t,'texto',700);a.l.forEach((s,k)=>x.fillText(s,M+96,meio+1+(k-(a.l.length-1)/2)*a.t*1.05));
  x.textBaseline='alphabetic';
 });
 return n*passo;
}
/* bloco de texto (apelido, título, destaque e números); devolve a altura e uma função que desenha em y */
function bloco(x,d,t,escala,larg){
 const partes=[];let alt=0;const poe=(h,f)=>{const y0=alt;partes.push(y=>f(y+y0));alt+=h};
 if(d.apelido&&d.tipo!=='ranking'){const a=ajusta(x,d.apelido,larg,46*escala,26,2,'texto');poe(a.alt+10,y=>{x.fillStyle=t.realce;x.textAlign='center';escreve(x,a,W/2,y,'texto')})}
 const ti=ajusta(x,d.titulo,larg,(d.destaque?96:124)*escala,40,2,t.fonte);
 poe(ti.alt+12,y=>{x.fillStyle=t.tinta;x.textAlign='center';escreve(x,ti,W/2,y,t.fonte)});
 if(d.destaque){const a=ajusta(x,d.destaque,larg,164*escala,56,2,t.fonte);poe(a.alt+14,y=>{x.fillStyle=t.realce;x.textAlign='center';escreve(x,a,W/2,y,t.fonte)})}
 if(d.linhas.length&&!d.ranking.length){
  poe(16,()=>{});
  for(let i=0;i<d.linhas.length;i+=2){const par=d.linhas.slice(i,i+2),w=(larg-(par.length-1)*20)/par.length;
   const cel=par.map(([r,v])=>({r:ajusta(x,r.toUpperCase(),w-36,26*escala,18,2,'texto'),v:ajusta(x,v,w-36,58*escala,26,2,t.fonte)}));
   const h=Math.max(...cel.map(c=>c.r.alt+c.v.alt))+26;
   poe(h+14,y=>cel.forEach((c,k)=>{const px=M+k*(w+20);x.save();x.globalAlpha=.11;x.fillStyle=t.tinta;redondo(x,px,y,w,h,18);x.fill();x.restore();
    x.textAlign='center';x.globalAlpha=.82;x.fillStyle=t.tinta;escreve(x,c.r,px+w/2,y+12,'texto');x.globalAlpha=1;escreve(x,c.v,px+w/2,y+14+c.r.alt,t.fonte)}))}
 }
 return{alt,desenha:y=>{partes.forEach(f=>f(y));x.textAlign='left'}};
}
function pinta(d,capa,img){
 const base=TEMAS[slug(d.jogo)]||TEMAS['pisca-games'],t={...base,...(d.cores||{})};
 if(d.cores&&d.cores.fundo)t.fundo2=d.cores.fundo;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,t.fundo);g.addColorStop(1,t.fundo2);x.fillStyle=g;x.fillRect(0,0,W,H);
 motivo(x,t);
 const TOPO=178,FIM=1236,larg=W-2*M;
 if(d.ranking.length){
  const n=d.ranking.length,heroi=FIM-TOPO-n*92;
  let ti=ajusta(x,d.titulo,larg,86,40,2,t.fonte);
  const dt=d.destaque?ajusta(x,d.destaque,larg,64,32,1,t.fonte):null,extra=ti.alt+(dt?dt.alt+8:0)+44;
  if(heroi-extra>=300){ /* poucos nomes: arte grande em cima */
   cabecalho(x,d,t,capa,!!img);arte(x,d,t,capa,img,TOPO,heroi-extra);
   let y=TOPO+heroi-extra+18;x.textAlign='center';x.fillStyle=t.tinta;escreve(x,ti,W/2,y,t.fonte);y+=ti.alt+8;
   if(dt){x.fillStyle=t.realce;escreve(x,dt,W/2,y,t.fonte);y+=dt.alt+8}
   x.textAlign='left';lista(x,d,t,y+14,FIM-y-14);
  }else{
   cabecalho(x,d,t,capa,true);let y=TOPO+4;x.textAlign='center';x.fillStyle=t.tinta;escreve(x,ti,W/2,y,t.fonte);y+=ti.alt+10;
   if(dt){x.fillStyle=t.realce;escreve(x,dt,W/2,y,t.fonte);y+=dt.alt+8}
   x.textAlign='left';const h=Math.min(n*96,FIM-y-16);lista(x,d,t,y+16+Math.max(0,(FIM-y-16-h)/2),h);
  }
 }else{
  let esc=1,b=bloco(x,d,t,esc,larg);
  const minArte=img?540:440;
  while(FIM-TOPO-b.alt-24<minArte&&esc>.64){esc-=.06;b=bloco(x,d,t,esc,larg)}
  cabecalho(x,d,t,capa,!!img);
  const altArte=Math.min(FIM-TOPO-b.alt-24,940),sobra=FIM-TOPO-altArte-24-b.alt;
  arte(x,d,t,capa,img,TOPO+sobra/3,altArte);
  b.desenha(TOPO+altArte+24+sobra*2/3);
 }
 rodape(x,d,t);
 return cv;
}
const paraBlob=cv=>new Promise((ok,no)=>{try{cv.toBlob(b=>b?ok(b):no(new Error('sem imagem')),'image/jpeg',.9)}catch(e){no(e)}});
async function montar(d){
 const tema=TEMAS[slug(d.jogo)]||TEMAS['pisca-games'];
 const [,capa,img]=await Promise.all([fontes(),carregaCapa(d,tema),
  typeof HTMLCanvasElement!=='undefined'&&d.imagem instanceof HTMLCanvasElement?d.imagem:carregaImg(d.imagem,document.baseURI)]);
 try{return await paraBlob(pinta(d,capa,img))}
 catch(e){return paraBlob(pinta(d,null,null))} /* imagem de outra origem sem permissão: sai sem ela */
}

/* ---------- conversa com o Pisca Pisca ---------- */
let pronto=false,popup=null;const ouvintes=new Set(),esperas=new Map();
const embutido=window.parent!==window;
const manda=(janela,m)=>{try{janela.postMessage(m,ORIGEM)}catch(e){}};
addEventListener('message',e=>{
 if(e.origin!==ORIGEM||!e.source)return;
 const doPai=embutido&&e.source===window.parent,daJanela=popup&&e.source===popup;if(!doPai&&!daJanela)return;
 const m=e.data;if(!m||typeof m!=='object')return;
 if(m.tipo==='pisca-games:pronto'&&m.v===1){if(doPai){pronto=true;ouvintes.forEach(f=>f())}const f=esperas.get('pronto:popup');if(daJanela&&f)f()}
 else if(m.tipo==='pisca-games:recebido'){const f=esperas.get(m.id);if(f)f(m.ok===true)}
});
const ola=()=>{if(embutido&&!pronto)manda(window.parent,{tipo:'pisca-games:ola',v:1})};
ola();[600,2000,5000].forEach(t=>setTimeout(ola,t));
const piscaPode=()=>pronto||PISCA_RECEBE&&!embutido&&!noApp();
/* chamado dentro do toque: a janela do Pisca precisa abrir na hora */
function enviarAoPisca(blob,legenda,d){
 const id='pg-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 const msg={tipo:'pisca-games:compartilhar',v:1,id,imagem:blob,legenda,jogo:d.jogo,categoria:d.tipo};
 return new Promise(ok=>{
  let t,repete;const fim=v=>{clearTimeout(t);clearInterval(repete);esperas.delete(id);esperas.delete('pronto:popup');ok(v)};
  esperas.set(id,v=>fim(v?'ok':'recusou'));
  if(pronto){manda(window.parent,msg);t=setTimeout(()=>fim('mudo'),20000);return}
  popup=window.open(ORIGEM+'/?receber=jogos','pisca-receber');
  if(!popup)return fim('bloqueado');
  let foi=false;esperas.set('pronto:popup',()=>{if(foi)return;foi=true;clearInterval(repete);manda(popup,msg)});
  repete=setInterval(()=>{if(popup.closed)return fim('fechou');manda(popup,{tipo:'pisca-games:ola',v:1})},700);
  t=setTimeout(()=>fim('mudo'),90000);
 });
}

/* ---------- interface ---------- */
const EVENTOS=['pointerdown','pointerup','pointermove','pointercancel','touchstart','touchend','touchmove','mousedown','mouseup','click','dblclick','keydown','keyup','keypress','wheel','contextmenu'];
/* nada do que acontece nos nossos controles chega aos comandos do jogo */
const isola=e=>EVENTOS.forEach(n=>e.addEventListener(n,ev=>ev.stopPropagation(),{passive:true}));
const ICONE='<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.7l7.4-4.4M8.3 13.3l7.4 4.4"/></svg>';
let estiloBotao=false;
function botao(container,dados,op){
 op=op||{};
 if(!estiloBotao){estiloBotao=true;const s=document.createElement('style');
  s.textContent='button.pisca-share-bt{display:inline-flex!important;align-items:center;justify-content:center;gap:8px;min-height:44px;margin:8px 4px;padding:0 18px;border:1px solid #ffe18d!important;border-radius:10px!important;background:#f2cb58!important;color:#2c1c31!important;box-shadow:0 2px 0 #a57c34;font:700 15px/1.2 system-ui,-apple-system,Roboto,sans-serif!important;letter-spacing:0;text-transform:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;pointer-events:auto}button.pisca-share-bt svg{width:20px;height:20px;flex:0 0 auto;fill:none;stroke:currentColor;pointer-events:none}button.pisca-share-bt:focus-visible{outline:3px solid #35d9ff;outline-offset:2px}';
  document.head.appendChild(s)}
 const b=document.createElement('button');b.type='button';b.className=op.classe||'pisca-share-bt';
 b.innerHTML=ICONE;const s=document.createElement('span');s.textContent=op.texto||'Compartilhar';b.appendChild(s);
 isola(b);b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();abrir(dados)});
 if(container)container.appendChild(b);
 return b;
}
/* dentro da tela cheia ou de um <dialog> aberto, o que fica no body não aparece */
function onde(){
 const d=[...document.querySelectorAll('dialog')].reverse().find(e=>{try{return e.matches(':modal')}catch(x){return false}});if(d)return d;
 const f=document.fullscreenElement||document.webkitFullscreenElement;
 return f&&f!==document.documentElement&&!/^(CANVAS|VIDEO|IFRAME|IMG)$/.test(f.tagName)?f:document.body||document.documentElement;
}
function hospedeiro(css){
 const h=document.createElement('pisca-share'),r=h.attachShadow({mode:'open'}),s=document.createElement('style');
 s.textContent=':host{all:initial}*{box-sizing:border-box;margin:0;padding:0}button,textarea{font:inherit;color:inherit}button{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;border:0;background:none}button:focus-visible,textarea:focus-visible{outline:3px solid #35d9ff;outline-offset:2px}svg{flex:0 0 auto;pointer-events:none}[hidden]{display:none!important}'+css;
 r.appendChild(s);isola(h);return{h,r};
}
const cria=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};

const CSS_FOLHA=`
.v{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,6,18,.82);font:15px/1.35 system-ui,-apple-system,Roboto,sans-serif;color:#fff1db;pointer-events:auto;-webkit-user-select:none;user-select:none}
.f{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px;width:100%;max-width:460px;height:96%;height:min(96dvh,860px);max-height:100%;padding:12px 14px calc(14px + env(safe-area-inset-bottom));background:#2a1d3b;border:1px solid #6d558a;border-bottom:0;border-radius:20px 20px 0 0}
.t{display:flex;align-items:center;justify-content:space-between;gap:10px}.t strong{font-size:17px}
.x{width:44px;height:44px;border-radius:50%;background:#43305a;display:grid;place-items:center}
.p{min-height:0;display:flex;align-items:center;justify-content:center}
.p img{display:block;max-width:100%;max-height:100%;border-radius:12px;box-shadow:0 8px 26px rgba(0,0,0,.5);-webkit-touch-callout:default}
.p span{color:#c5b8d7;text-align:center;padding:20px}
.a{display:flex;flex-direction:column;gap:8px;min-height:0}
textarea{width:100%;height:62px;resize:none;padding:8px 10px;border-radius:10px;border:1px solid #71558b;background:#1c1229;font-size:16px;line-height:1.3;-webkit-user-select:text;user-select:text}
.b{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:6px 12px;border-radius:12px;border:1px solid #775e94;background:#43305a;font-weight:700;text-align:center}
.b.um{background:#f2cb58;border-color:#ffe18d;color:#2c1c31;box-shadow:0 2px 0 #a57c34}
.b:disabled{opacity:.55;cursor:default}
.d{display:flex;gap:8px}.d .b{flex:1;min-width:0}
.m{font-size:13px;color:#d9cdea;text-align:center;min-height:18px}
@media(orientation:landscape) and (max-height:560px){
 .v{align-items:center}
 .f{grid-template-columns:minmax(0,1fr) minmax(230px,320px);grid-template-rows:auto minmax(0,1fr);height:calc(100% - 12px);max-width:720px;border-radius:16px;border-bottom:1px solid #6d558a;padding:10px max(12px,env(safe-area-inset-right)) 10px max(12px,env(safe-area-inset-left))}
 .p{grid-column:1;grid-row:1/3}.t{grid-column:2;grid-row:1}.a{grid-column:2;grid-row:2;justify-content:safe center;overflow-y:auto;overscroll-behavior:contain}
 textarea{height:56px}.b{min-height:44px}
}`;
let folha=null;
function fechaFolha(){if(folha){folha.fim();folha=null}}
function abrir(dados,pre){
 let d;try{d=pre?pre.d:normaliza(dados)}catch(e){d=null}
 if(!d)return false;
 fechaFolha();
 const {h,r}=hospedeiro(CSS_FOLHA),v=cria('div','v'),f=cria('div','f'),topo=cria('div','t'),x=cria('button','x'),palco=cria('div','p'),acoes=cria('div','a');
 f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label','Compartilhar');
 x.type='button';x.setAttribute('aria-label','Fechar');x.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
 topo.append(cria('strong','',d.ranking.length?'Compartilhar ranking':'Compartilhar'),x);
 const esperando=cria('span','','Montando o cartão…');palco.appendChild(esperando);
 const legenda=cria('textarea');legenda.value=d.legenda;legenda.maxLength=280;legenda.setAttribute('aria-label','Legenda');
 const fazBt=(txt,cls)=>{const b=cria('button','b'+(cls?' '+cls:''),txt);b.type='button';b.disabled=true;return b};
 const pisca=fazBt('Mandar no Pisca Pisca','um'),outros=fazBt('Outros apps'),salvar=fazBt('Salvar imagem'),dupla=cria('div','d'),msg=cria('div','m');
 msg.setAttribute('role','status');dupla.append(outros,salvar);acoes.append(legenda,pisca,dupla,msg);
 f.append(topo,palco,acoes);v.appendChild(f);r.appendChild(v);onde().appendChild(h);
 let blob=null,url='',arquivo=null,enviado=false,indo=false,vivo=true;const nasceu=Date.now();
 const nome=(slug(d.jogo)+'-'+d.tipo+'-'+d.data.toISOString().slice(0,10))+'.jpg';
 const podeShare=()=>{try{if(ponte())return !!arquivo;return !!(arquivo&&navigator.canShare&&navigator.canShare({files:[arquivo]}))}catch(e){return false}};
 function atualiza(){
  const sh=podeShare(),preso=noApp()&&!sh; /* o app Android (WebView) não baixa imagem montada na página */
  pisca.hidden=!piscaPode();outros.hidden=!!blob&&!sh;salvar.hidden=preso;
  pisca.disabled=!blob||enviado||indo;outros.disabled=salvar.disabled=!blob;
  salvar.classList.toggle('um',!piscaPode()&&!sh);outros.classList.toggle('um',!piscaPode()&&sh);
  legenda.hidden=!piscaPode()&&!sh&&!!blob;
  if(blob&&preso&&!piscaPode()&&!msg.textContent)msg.textContent='O app ainda não salva nem envia imagens. Abra o Pisca Games no navegador.';
 }
 const fim=()=>{vivo=false;ouvintes.delete(atualiza);removeEventListener('keydown',tecla,true);document.removeEventListener('fullscreenchange',muda);h.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),60000)};
 const tecla=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();fechaFolha()}};
 const muda=()=>{const p=onde();if(h.parentNode!==p)p.appendChild(h)};
 folha={fim};ouvintes.add(atualiza);addEventListener('keydown',tecla,true);document.addEventListener('fullscreenchange',muda);
 x.onclick=fechaFolha;v.addEventListener('click',e=>{if(e.target===v&&Date.now()-nasceu>500)fechaFolha()});
 /* a imagem já está pronta antes do toque: o Safari só compartilha dentro do gesto */
 pisca.onclick=()=>{if(!blob||indo||enviado)return;indo=true;atualiza();msg.textContent='Enviando para o Pisca Pisca…';
  enviarAoPisca(blob,legenda.value.trim(),d).then(res=>{indo=false;enviado=res==='ok';
   msg.textContent={ok:'Entregue ao Pisca Pisca.',recusou:'O Pisca Pisca não aceitou. Tente de novo ou salve a imagem.',bloqueado:'O navegador bloqueou a janela do Pisca Pisca. Libere pop-ups e toque de novo.',fechou:'A janela do Pisca Pisca foi fechada antes de receber.',mudo:'O Pisca Pisca não respondeu. Confira lá antes de mandar outra vez.'}[res];
   if(enviado)pisca.textContent='Enviado';atualiza()})};
 outros.onclick=()=>{if(!podeShare())return;const app=ponte();
  if(app){emBase64(blob).then(t=>{if(!app.compartilharImagem(t,nome,legenda.value.trim()))msg.textContent='Não deu para abrir os apps.'});return}
  navigator.share({files:[arquivo],text:legenda.value.trim()}).catch(e=>{if(e&&e.name!=='AbortError')msg.textContent='Não deu para abrir os apps. Salve a imagem.'})};
 salvar.onclick=()=>{if(!blob)return;const app=ponte();
  if(app){emBase64(blob).then(t=>{msg.textContent=app.salvarImagem(t,nome)?'Imagem salva na galeria, em Pisca Games.':'Não deu para salvar. Use "Outros apps".'});return}
  const a=cria('a');a.href=url;a.download=nome;a.rel='noopener';a.style.display='none';r.appendChild(a);a.click();a.remove();
  msg.textContent=ios?'Se não aparecer nas Fotos, toque e segure a imagem e escolha salvar.':'Imagem salva nos downloads.'};
 atualiza();ola();x.focus({preventScroll:true});
 const usa=b=>{if(!vivo)return;blob=b;url=URL.createObjectURL(b);try{arquivo=new File([b],nome,{type:'image/jpeg'})}catch(e){}
  const im=cria('img');im.alt='Prévia do cartão: '+d.titulo+(d.destaque?', '+d.destaque:'');im.src=url;palco.replaceChildren(im);atualiza()};
 if(pre&&pre.blob)usa(pre.blob);else montar(d).then(usa,()=>{if(vivo){esperando.textContent='Não deu para montar o cartão.'}});
 return true;
}

/* ---------- miniatura de fim de partida ---------- */
const CSS_MINI=`
.w{position:fixed;z-index:2147483000;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 16px);padding:6px;border-radius:14px;background:#2a1d3b;border:1px solid #8a6fae;box-shadow:0 8px 24px rgba(0,0,0,.45);font:700 14px/1.2 system-ui,-apple-system,Roboto,sans-serif;color:#fff1db;pointer-events:auto;-webkit-user-select:none;user-select:none;animation:e .25s ease-out}
.w.dentro{position:static;margin:8px auto;width:max-content;max-width:100%}
@keyframes e{from{opacity:0;transform:scale(.94)}}
@media(prefers-reduced-motion:reduce){.w{animation:none}}
.i{width:40px;height:50px;padding:0;flex:0 0 auto;border-radius:6px;overflow:hidden}.i img{display:block;width:100%;height:100%}
.c{display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;min-width:0;padding:4px 12px;border-radius:10px;background:#f2cb58;color:#2c1c31;border:1px solid #ffe18d;text-align:center}
.x{width:36px;height:44px;flex:0 0 auto;display:grid;place-items:center;color:#d9cdea}`;
let mini=null,geracao=0,ultimo='';const vistos=new Set();
function tiraMini(){if(mini){mini.fim();mini=null}}
const CLICAVEL='button,a[href],input,select,textarea,label,[onclick],[role=button],.btn';
function ocupado(a,b,w,h,host){
 let n=0;
 for(let i=0;i<=6;i++)for(let j=0;j<=2;j++){const e=document.elementFromPoint(Math.min(innerWidth-1,a+w*i/6),Math.min(innerHeight-1,b+h*j/2));
  if(!e||e===host)continue;if(e.closest(CLICAVEL))n+=10;else if(e.childElementCount===0&&e.textContent.trim())n+=1}
 return n;
}
function posiciona(w,host,canto){
 w.style.cssText='left:0;top:0;visibility:hidden';
 const s=getComputedStyle(w),lw=w.offsetWidth,lh=w.offsetHeight,iw=innerWidth,ih=innerHeight,m=8;
 const sonda=document.createElement('div');sonda.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(sonda);
 const c=getComputedStyle(sonda),st=parseFloat(c.paddingTop)||0,sr=parseFloat(c.paddingRight)||0,sb=parseFloat(c.paddingBottom)||0,sl=parseFloat(c.paddingLeft)||0;sonda.remove();
 const cx=Math.max(m,(iw-lw)/2),dir=iw-lw-m-sr,esq=m+sl,topo=m+st,base=ih-lh-m-sb;
 const P={'topo':[cx,topo],'topo-dir':[dir,topo],'topo-esq':[esq,topo],'base':[cx,base],'base-dir':[dir,base],'base-esq':[esq,base]};
 let melhor=P[canto];
 if(!melhor){let min=1e9;w.style.pointerEvents='none';
  for(const p of [P.topo,P['topo-dir'],P['topo-esq'],P.base,P['base-dir'],P['base-esq'],[cx,topo+64],[cx,base-72]]){const o=ocupado(p[0],p[1],lw,lh,host);if(o<min){min=o;melhor=p;if(!o)break}}}
 w.style.cssText='left:'+Math.round(melhor[0])+'px;top:'+Math.round(melhor[1])+'px';
 void s;
}
function mostraMini(pre,op){
 tiraMini();
 const {h,r}=hospedeiro(CSS_MINI),w=cria('div','w'),ver=cria('button','i'),im=cria('img'),bt=cria('button','c'),x=cria('button','x'),txt=cria('span');
 const url=URL.createObjectURL(pre.blob);im.src=url;im.alt='';ver.type=bt.type=x.type='button';ver.appendChild(im);ver.setAttribute('aria-label','Ver o cartão');
 bt.innerHTML=ICONE;bt.appendChild(txt);x.setAttribute('aria-label','Fechar');x.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
 w.append(ver,bt,x);r.appendChild(w);
 const dentro=op.em&&op.em.isConnected;
 if(dentro){w.classList.add('dentro');isola(h);op.em.appendChild(h)}else onde().appendChild(h);
 const nasceu=Date.now();
 /* quem ainda está batendo na tela no fim da partida não abre a folha sem querer */
 const toque=()=>{if(Date.now()-nasceu>600)abrir(null,pre)};
 ver.onclick=bt.onclick=toque;x.onclick=()=>{if(Date.now()-nasceu>300)tiraMini()};
 const arruma=()=>{if(!dentro){const p=onde();if(h.parentNode!==p)p.appendChild(h);posiciona(w,h,op.canto)}};
 const rotulo=()=>{txt.textContent=piscaPode()?'Compartilhar no Pisca Pisca':'Compartilhar';arruma()};
 rotulo();ouvintes.add(rotulo);
 const t=setTimeout(arruma,700);addEventListener('resize',arruma);document.addEventListener('fullscreenchange',arruma);
 mini={fim:()=>{clearTimeout(t);ouvintes.delete(rotulo);removeEventListener('resize',arruma);document.removeEventListener('fullscreenchange',arruma);h.remove();URL.revokeObjectURL(url)}};
}
async function aoTerminar(dados){
 try{
  const bruto=typeof dados==='function'?dados():dados;if(!bruto)return false;
  const d=normaliza(bruto);if(!d)return false;
  if(bruto.id!=null){const k=d.jogo+'|'+bruto.tipo+'|'+bruto.id;if(vistos.has(k))return false;vistos.add(k)}
  else{const k=JSON.stringify([d.jogo,d.tipo,d.titulo,d.destaque,d.apelido,d.linhas,d.ranking]);if(k===ultimo)return false;ultimo=k}
  tiraMini();const g=++geracao;ola();
  if(noApp()&&!navigator.canShare&&!piscaPode())return false; /* não há o que fazer com a imagem: não oferece */
  const blob=await montar(d);if(g!==geracao)return false;
  mostraMini({d,blob},{em:bruto.em,canto:bruto.canto});return true;
 }catch(e){return false}
}
function fechar(){geracao++;ultimo='';tiraMini();fechaFolha()}

window.PiscaShare={botao,abrir:d=>abrir(d),aoTerminar,fechar};
})();
