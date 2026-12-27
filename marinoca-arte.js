/* Marinoca Fome Fome: identidade "Ateliê de guache e recorte". Arte original desenhada em código (sem arquivos de terceiros).
 * Substitui só os desenhos de marinoca.html; regras, caixas de colisão e comandos não mudam. Se este arquivo falhar, o jogo usa os desenhos antigos. */
(()=>{
'use strict';
const R=(s)=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const cria=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const INK='#2a1626',PAPEL='#f3e6cf';
/* grão de papel e pinceladas */
const grao=(()=>{const c=cria(256,256),g=c.getContext('2d'),r=R(7);for(let i=0;i<5200;i++){g.fillStyle=r()<.5?`rgba(255,246,228,${r()*.09})`:`rgba(30,10,20,${r()*.12})`;g.fillRect(r()*256,r()*256,1+r()*2,1+r())}
 g.lineCap='round';for(let i=0;i<90;i++){const x=r()*256,y=r()*256;g.strokeStyle=`rgba(${r()<.5?'255,240,220':'40,15,30'},.05)`;g.lineWidth=2+r()*5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+20,y-6+r()*12,x+30+r()*30,y-8+r()*16);g.stroke()}return c})();
/* mancha orgânica: contorno irregular suave */
function blob(c,x,y,rx,ry,irr,r,n=14){const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,k=1+(r()-.5)*irr;p.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k])}
 c.beginPath();const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.moveTo(...m(p[n-1],p[0]));for(let i=0;i<n;i++)c.quadraticCurveTo(...p[i],...m(p[i],p[(i+1)%n]));c.closePath()}
function pinta(c,cor,borda=0){c.fillStyle=cor;c.fill();if(borda){c.strokeStyle=INK;c.lineWidth=borda;c.lineJoin='round';c.stroke()}}
function textura(c,alpha=1){c.save();c.clip();c.globalAlpha=alpha;c.fillStyle=c.createPattern(grao,'repeat');c.fillRect(-600,-600,1600,1600);c.restore()}
function traco(c,d,cor,w){c.strokeStyle=cor;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(d))}
function forma(c,d,cor,borda=5){const p=new Path2D(d);c.fillStyle=cor;c.fill(p);c.save();c.clip(p);c.fillStyle=c.createPattern(grao,'repeat');c.fillRect(-600,-600,1600,1600);c.restore();if(borda){c.strokeStyle=INK;c.lineWidth=borda;c.lineJoin=c.lineCap='round';c.stroke(p)}}
/* adesivo recortado: borda de papel e sombra projetada */
function recorte(src,papel=9,z=1){const w=src.width,h=src.height,sil=cria(w,h),s=sil.getContext('2d');s.drawImage(src,0,0);s.globalCompositeOperation='source-in';s.fillStyle=PAPEL;s.fillRect(0,0,w,h);
 const o=cria(w,h),g=o.getContext('2d');g.save();g.shadowColor='rgba(10,3,10,.55)';g.shadowBlur=6*z;g.shadowOffsetX=8*z;g.shadowOffsetY=11*z;const borda=cria(w,h),b=borda.getContext('2d');for(let i=0;i<12;i++){const a=i/12*6.283;b.drawImage(sil,Math.cos(a)*papel,Math.sin(a)*papel)}g.drawImage(borda,0,0);g.restore();g.drawImage(src,0,0);return o}

/* ---------- cache de figurinhas: cada pose é pintada uma vez e depois só copiada ---------- */
const cache=new Map();
function figura(chave,res,desenho,papel=9){const k=chave+'@'+res;let s=cache.get(k);if(s)return s;
 const c=cria(res,res),g=c.getContext('2d'),z=res/400;g.translate(res/2,res/2);g.scale(z,z);desenho(g);s=recorte(c,papel*z,z);cache.set(k,s);return s}
/* quantos pixels de verdade a figura vai ocupar: decide a resolução */
const resolucao=(c,lado)=>{const m=c.getTransform(),px=lado*Math.hypot(m.a,m.b);return px>210?400:px>100?200:128};

/* ---------- Marina ---------- */
function desenhaMarina(c,p,f,h,v){const r=R(31);
 const cab=p?'#8b2fd1':'#4a2317',luz=p?'#d9a2ff':'#a8592f',sombra=p?'#5d1d94':'#2c130d';
 const passo=[0,1,0,-1][f],bal=passo*7;
 const cacho=(x,y,s,cor,l)=>{blob(c,x,y,s,s,.22,r,12);pinta(c,cor,4.5);traco(c,`M${x-s*.55} ${y+s*.1} C${x-s*.6} ${y-s*.7} ${x+s*.45} ${y-s*.75} ${x+s*.5} ${y-s*.05} C${x+s*.52} ${y+s*.42} ${x-s*.08} ${y+s*.45} ${x-s*.08} ${y+s*.05}`,l,s*.17)};
 if(!p)[[-82,-44,42],[82,-44,42],[-98,6,40],[98,6,40],[-84,56,36],[84,56,36],[-52,-90,44],[52,-90,44],[0,-108,48],[-62,86,28],[62,86,28]].forEach(([x,y,s])=>cacho(x,y+(y>0?Math.abs(bal)*.5:0),s,sombra,cab));
 else forma(c,`M${-118-bal} 118 C-104 40 -132 -60 -80 -108 C-40 -146 50 -144 88 -104 C130 -58 104 44 ${118-bal} 116 L${64-bal} 126 L48 10 L-48 10 L${-62-bal} 126 Z`,sombra);
 /* pernas e sapatos */
 const le=passo>0?-14:0,ld=passo<0?-14:0,ax=passo*9;
 traco(c,`M-22 112 L${-30+ax} ${150+le}`,INK,20);traco(c,`M24 112 L${36+ax} ${146+ld}`,INK,20);traco(c,`M-22 112 L${-30+ax} ${148+le}`,'#3f7d8c',11);traco(c,`M24 112 L${36+ax} ${144+ld}`,'#3f7d8c',11);
 const sapato=(x,y)=>{blob(c,x,y,23,14,.08,r,10);pinta(c,'#d4483b',5)};sapato(-36+ax,153+le);sapato(44+ax,151+ld);
 /* avental */
 forma(c,'M-40 48 C-12 60 14 60 40 48 L64 122 C24 136 -28 136 -66 122 Z',p?'#1d1424':'#e9a72f');
 if(p){traco(c,'M-58 112 C-20 124 22 124 58 112','#f6c63c',8);[[-24,78],[20,94],[-4,100],[28,70]].forEach(([x,y])=>{blob(c,x,y,5,5,.3,r,7);pinta(c,'#ffe27a')})}
 else{[[-22,86,13,'#2f7fb8'],[20,104,10,'#e0457b'],[26,76,7,'#3f9d6a'],[-34,108,7,'#f3e6cf']].forEach(([x,y,s,k])=>{blob(c,x,y,s,s*.8,.6,r,11);pinta(c,k)});forma(c,'M-24 92 L22 90 L18 112 L-20 114Z','#c9861f',3.5);traco(c,'M-8 90 L-14 68','#7a4a22',6);traco(c,'M6 90 L12 72','#7a4a22',6)}
 /* braços e pincel: no susto ela joga os braços para o alto */
 const alto=h==='susto'||h==='tonta',mz=alto?[-92,20]:[-70,102+bal],dz=alto?[96,6]:[88,40-bal];
 const braco=(d)=>{traco(c,d,INK,22);traco(c,d,'#e9b08a',13)};
 braco(`M-40 62 C-66 ${alto?60:72} -74 ${alto?40:88} ${mz[0]} ${mz[1]}`);braco(`M40 62 C66 66 82 ${alto?40:58} ${dz[0]} ${dz[1]}`);
 c.save();c.translate(dz[0]-88,dz[1]-40);if(alto){c.translate(88,40);c.rotate(.55);c.translate(-88,-40)}
 traco(c,'M80 56 L124 -6',INK,13);traco(c,'M80 56 L124 -6','#d9a25a',7);forma(c,'M118 -4 C114 -26 130 -44 150 -46 C150 -26 142 -8 128 2Z',p?'#ffe27a':'#e0457b');c.restore();
 blob(c,dz[0],dz[1],14,14,.2,r,8);pinta(c,'#e9b08a',4);blob(c,mz[0],mz[1],13,13,.2,r,8);pinta(c,'#e9b08a',4);
 /* rosto */
 forma(c,'M-68 -22 C-70 -82 68 -84 70 -20 C72 34 38 62 0 62 C-40 62 -68 30 -68 -22Z','#eeb791');
 const oy=v*4;
 [[-1,-30],[1,32]].forEach(([s,x])=>{
  if(h==='pisca')traco(c,`M${x-14} -8 Q${x} 2 ${x+14} -8`,INK,6);
  else if(h==='nham')traco(c,`M${x-14} -4 Q${x} -24 ${x+14} -4`,INK,7);
  else if(h==='tonta'){traco(c,`M${x-11} -20 L${x+11} 2 M${x+11} -20 L${x-11} 2`,INK,7)}
  else{const g=h==='susto'?1.22:1;blob(c,x,-10,15*g,18*g,.08,r);pinta(c,'#fff8ec',4);const q=h==='susto'?.55:1;blob(c,x+4,-7+oy,8.5*q,11*q,.05,r);pinta(c,INK);blob(c,x+7*q,-12+oy,3.2*q,3.2*q,0,r);pinta(c,'#fff')}});
 if(h==='susto'||h==='tonta'){traco(c,'M-48 -42 C-36 -44 -22 -50 -14 -52',sombra,7);traco(c,'M14 -52 C24 -50 40 -46 50 -42',sombra,7)}
 else{traco(c,'M-48 -36 C-38 -46 -22 -46 -14 -38',sombra,7);traco(c,'M14 -38 C24 -48 40 -46 50 -36',sombra,7)}
 c.globalAlpha=.55;blob(c,-46,18,16,10,.3,r);pinta(c,'#e4645c');blob(c,48,18,16,10,.3,r);pinta(c,'#e4645c');c.globalAlpha=1;
 traco(c,'M2 4 C9 14 6 19 -2 18','#b9744f',4.5);
 if(h==='nham'){blob(c,0,36,21,19,.05,r);pinta(c,'#8c2338',4);forma(c,'M-13 46 C-4 36 10 36 15 45 C8 55 -6 55 -13 46Z','#e9737a',0);blob(c,-56,22,13,11,.1,r);pinta(c,'#eeb791',0)}
 else if(h==='susto'){blob(c,0,37,13,17,.06,r);pinta(c,'#8c2338',4);forma(c,'M76 -62 C92 -40 96 -30 86 -22 C74 -16 66 -30 76 -62Z','#8fd8f0',4)}
 else if(h==='tonta'){traco(c,'M-24 40 Q-12 28 0 40 T24 38','#8c2338',7)}
 else{forma(c,'M-24 28 C-8 34 10 34 26 26 C20 52 -16 54 -24 28Z','#8c2338',4);forma(c,'M-8 44 C0 36 14 38 16 42 C8 50 -2 50 -8 44Z','#e9737a',0)}
 blob(c,42,34,8,5,.7,r,9);pinta(c,'#2f7fb8');
 if(!p)[[-58,-54,26],[-28,-70,27],[6,-76,28],[38,-68,26],[64,-46,23],[-70,-22,18],[70,-20,18]].forEach(([x,y,s])=>cacho(x,y,s,cab,luz));
 else{forma(c,'M-74 -30 C-86 -112 86 -116 76 -30 L58 -42 C20 -52 -20 -52 -56 -40Z',cab);forma(c,`M-74 -44 C-92 0 -86 40 ${-90-bal} 100 L${-62-bal} 100 C-58 50 -66 8 -54 -36Z`,cab);forma(c,`M74 -44 C92 0 88 40 ${92-bal} 98 L${64-bal} 100 C60 50 68 8 54 -36Z`,cab);
  traco(c,'M-52 -76 C-18 -98 24 -98 56 -74',luz,11);[-30,-4,22,44].forEach(x=>traco(c,`M${x} -80 L${x+4} -52`,sombra,3))}}
/* o.humor: 'nham' | 'susto' | 'tonta'; o.queda (0..1): perdeu a vida */
window.marina=function(c,x,y,s,o={}){
 const t=o.t||0,p=!!o.peruca,f=o.andando?Math.floor(t*11)&3:0;
 const h=o.humor||((t%3.4)>3.25?'pisca':'normal'),v=o.olhar===1?1:o.olhar===3?-1:0,vira=o.olhar===2;
 const k=s/100*.29,lado=400*k,img=figura(`m${p?1:0}${f}${h}${v}`,resolucao(c,lado),g=>desenhaMarina(g,p,f,h,v));
 c.save();c.translate(x,y);
 if(o.queda!=null){const q=Math.min(1,o.queda);c.rotate(q*Math.PI*3);const z=1-q*.35;c.scale(z,z)}
 else if(o.andando){const b=Math.abs(Math.sin(t*17));c.translate(0,-b*lado*.022);c.scale(1-b*.025,1+b*.035);c.rotate(Math.sin(t*8.5)*.045)}
 else{const b=Math.sin(t*2.6)*.015;c.scale(1-b,1+b)}
 if(o.humor==='nham'){const b=Math.sin(t*26)*.07;c.scale(1+b,1-b)}
 if(vira)c.scale(-1,1);
 c.drawImage(img,-lado/2,-lado/2,lado,lado);c.restore()};

/* ---------- as dores de quem cria ---------- */
const prazo=(c,f)=>{const r=R(5),p=[0,1,0,-1][f]*14;traco(c,`M-44 92 L${-58+p} ${140-Math.abs(p)*(p>0)} L${-82+p} ${142-Math.abs(p)*(p>0)}`,INK,16);traco(c,`M46 92 L${58+p} ${138-Math.abs(p)*(p<0)} L${84+p} ${140-Math.abs(p)*(p<0)}`,INK,16);c.rotate(p*.004);
 forma(c,'M-118 -68 C-122 -124 -62 -142 -30 -108 C-58 -92 -90 -76 -118 -68Z','#e9a72f',6);forma(c,'M118 -68 C122 -124 62 -142 30 -108 C58 -92 90 -76 118 -68Z','#e9a72f',6);traco(c,'M0 -108 L0 -138',INK,12);blob(c,0,-140,13,11,.2,r);pinta(c,'#d9d2c4',5);
 blob(c,0,4,108,106,.04,r,18);pinta(c,'#c93a3f',6);textura(c);blob(c,2,6,82,80,.05,r,18);pinta(c,'#f7ecd6',5);textura(c);
 for(let i=0;i<12;i++){const a=i/12*6.283;traco(c,`M${2+Math.cos(a)*68} ${6+Math.sin(a)*66} L${2+Math.cos(a)*76} ${6+Math.sin(a)*74}`,INK,5)}
 [-28,32].forEach(x=>{blob(c,x,-10,20,22,.08,r);pinta(c,'#fff',5);blob(c,x*.82,-5,9,11,.05,r);pinta(c,INK)});traco(c,'M-58 -44 L-10 -24',INK,11);traco(c,'M62 -44 L14 -24',INK,11);
 forma(c,'M-34 46 C-14 26 18 26 40 46 C16 38 -10 38 -34 46Z','#3a1420',5);traco(c,'M2 6 L-40 22',INK,6);traco(c,'M2 6 L18 -42',INK,6)};
const critico=(c,f)=>{const r=R(12),w=[0,9,0,-9][f];const d=`M-96 ${118+w} C-118 60 -100 -40 -62 -82 C-24 -120 44 -116 74 -74 C108 -28 116 66 98 ${118-w} C82 ${138-w} 68 ${96+w} 50 ${112+w} C32 ${134+w} 18 ${100-w} 0 ${112-w} C-20 ${134-w} -34 ${98+w} -52 ${112+w} C-70 ${134+w} -84 136 -96 ${118+w}Z`;forma(c,d,'#2f8f86',6);
 c.globalAlpha=.35;blob(c,-44,40,30,54,.3,r);pinta(c,'#14555a');c.globalAlpha=1;
 forma(c,'M-78 -76 C-60 -128 40 -142 84 -96 C44 -86 -20 -78 -78 -76Z','#2a1626',5);traco(c,'M2 -122 L10 -142',INK,9);
 blob(c,-30,-30,24,26,.06,r);pinta(c,'#fff8ec',5);blob(c,-26,-26,9,9,0,r);pinta(c,INK);
 blob(c,36,-30,34,34,.02,r,18);pinta(c,'#d8f2f0',0);c.lineWidth=9;c.strokeStyle='#e9a72f';c.stroke();blob(c,38,-28,11,11,0,r);pinta(c,INK);traco(c,'M66 -14 C88 22 72 50 84 70','#e9a72f',4);
 traco(c,'M-58 -68 L-8 -54',INK,9);traco(c,'M4 -76 C26 -92 52 -86 68 -70',INK,9);forma(c,'M-22 38 C-4 24 20 24 34 34 C18 40 -4 42 -22 38Z','#7a2036',5);
 traco(c,'M-118 58 L-62 12',INK,18);traco(c,'M-118 58 L-62 12','#d23b3b',10);forma(c,'M-66 6 L-44 -6 L-52 20Z','#f7ecd6',4);blob(c,-96,42,17,16,.25,r);pinta(c,'#2f8f86',5)};
const bloqueio=(c,f)=>{const r=R(44+f);c.translate(0,[0,5,0,-5][f]);blob(c,0,6,112,96,.2,r,22);pinta(c,'#7d7488',6);textura(c);
 c.lineCap='round';for(let i=0;i<34;i++){c.strokeStyle=['rgba(42,22,38,.75)','rgba(243,230,207,.35)','rgba(42,22,38,.45)'][i%3];c.lineWidth=2.5+r()*3;c.beginPath();const a=r()*6.28,x=Math.cos(a)*70*r(),y=Math.sin(a)*60*r()+6;c.ellipse(x,y,24+r()*56,12+r()*34,r()*3,0,4+r()*2);c.stroke()}
 [-34,36].forEach(x=>{blob(c,x,-12,27,25,.08,r);pinta(c,'#fff8ec',5);blob(c,x,-4,10,10,0,r);pinta(c,INK);forma(c,`M${x-29} -14 C${x-27} -46 ${x+27} -46 ${x+29} -14 C${x+10} -8 ${x-10} -8 ${x-29} -14Z`,'#5d5468',4)});
 traco(c,'M-26 42 C-12 30 -2 52 12 40 C22 32 30 38 34 44',INK,8);forma(c,'M46 58 L112 40 L128 112 L64 130Z','#f7ecd6',5);traco(c,'M70 74 L104 66',"#b9ae9a",4)};

const traca=(c,f)=>{const r=R(61),a=[1,.72,.45,.72][f];
 for(const s of [-1,1]){c.save();c.scale(s*a,1);forma(c,'M10 -20 C50 -112 148 -108 138 -36 C132 6 80 20 14 18Z','#d9b27c',6);forma(c,'M14 20 C70 18 124 52 104 102 C76 136 30 96 12 46Z','#b9854f',6);
  blob(c,86,-48,24,24,.1,r);pinta(c,'#7a4a2c',4);blob(c,86,-48,9,9,0,r);pinta(c,'#f3e6cf');traco(c,'M24 -8 C54 -20 82 -20 116 -26M28 40 C52 52 70 70 84 90','#7a4a2c',5);c.restore()}
 forma(c,'M-30 -30 C-40 40 -22 118 0 124 C22 118 40 40 30 -30 C18 -66 -18 -66 -30 -30Z','#8a5c3a',6);[32,58,84].forEach(y=>traco(c,`M-26 ${y} Q0 ${y+12} 26 ${y}`,'#5e3a22',6));
 [-22,24].forEach(x=>{blob(c,x,-30,23,25,.06,r);pinta(c,'#fff8ec',5);blob(c,x*.8,-26,11,13,.05,r);pinta(c,INK);blob(c,x*.8+4,-32,4,4,0,r);pinta(c,'#fff')});
 traco(c,'M-12 -58 C-24 -96 -48 -108 -66 -104M12 -58 C24 -96 48 -108 66 -104',INK,7);traco(c,'M-12 8 Q0 -2 14 8',INK,7);forma(c,'M2 6 L12 6 L8 20Z','#fff8ec',3)};
/* assustados: viram rascunho amassado (bem claro, para saber de longe quem dá para pegar) */
const rasc=(c,f,rosa)=>{const r=R(70);c.rotate([0,.08,0,-.08][f]);
 forma(c,'M-92 -50 L-44 -102 L4 -74 L62 -100 L96 -44 L76 -8 L112 40 L58 66 L46 112 L-16 84 L-78 100 L-72 40 L-108 4Z',rosa?'#ffb3c4':'#dff0ff',7);
 traco(c,'M-70 -34 L-24 -12 L44 -70M-24 -12 L-6 70 L-60 78M-6 70 L70 44',rosa?'#c75a78':'#7f9ab8',4);
 [-30,34].forEach(x=>{blob(c,x,-4,21,23,.1,r);pinta(c,'#fff',5);blob(c,x,2,7,8,0,r);pinta(c,INK)});traco(c,'M-58 -44 L-18 -34M20 -36 L60 -46',INK,7);
 traco(c,'M-32 48 Q-18 34 -4 48 T24 48 T42 44',INK,7)};
const CACADORES=[prazo,critico,bloqueio,traca];
window.cacador=function(c,tipo,x,y,s,t=0){const f=Math.floor(t*8)&3,k=s/100*.31,lado=400*k,img=figura(`c${tipo}${f}`,resolucao(c,lado),g=>(CACADORES[tipo]||prazo)(g,f));
 c.save();c.translate(x,y-Math.abs(Math.sin(t*9))*lado*.02);c.rotate(Math.sin(t*5+tipo)*.05);c.drawImage(img,-lado/2,-lado/2,lado,lado);c.restore()};
window.rascunho=function(c,x,y,s,t,fim){const f=Math.floor(t*9)&3,rosa=fim&&Math.floor(t*8)%2&&!(window.calmo&&calmo()),k=s/100*.31,lado=400*k;
 c.drawImage(figura(`r${f}${rosa?1:0}`,resolucao(c,lado),g=>rasc(g,f,rosa)),x-lado/2,y-lado/2,lado,lado)};

/* ---------- comidas, tintas e lâmpada ---------- */
const comidaAntiga=window.comida;
window.comida=function(c,tipo,x,y,s){const lado=s*1.24;
 c.drawImage(figura('f'+tipo,resolucao(c,lado)>128?200:128,g=>{const t=cria(400,400);comidaAntiga(t.getContext('2d'),tipo,200,200,318);g.drawImage(t,-200,-200)},12),x-lado/2,y-lado/2,lado,lado)};
const CORES_TINTA=['#e0457b','#2f9fc0','#eda913','#3c9f63'];
const tintas=[];
window.pingo=function(c,i,a,b,ts){let s=tintas[i];if(!s){const k=cria(96,96),g=k.getContext('2d'),r=R(90+i);g.translate(48,48);blob(g,0,2,24,22,.34,r,11);pinta(g,CORES_TINTA[i],5);textura(g);g.globalAlpha=.75;blob(g,-7,-6,8,6,.3,r,8);pinta(g,'#fff4e2');g.globalAlpha=1;blob(g,24,12,6,5,.5,r,7);pinta(g,CORES_TINTA[i]);s=tintas[i]=recorte(k,4)}
 const t=ts*.6;c.drawImage(s,a-t/2,b-t/2,t,t)};
window.lampada=function(c,x,y,s,t){const q=1+Math.sin(t*6)*.09,lado=s*1.12*q;
 c.fillStyle='rgba(255,214,70,.28)';c.beginPath();c.arc(x,y,s*.5*q,0,7);c.fill();
 c.drawImage(figura('L',128,g=>{g.scale(2,2);forma(g,'M-48 -18 C-48 -86 48 -86 48 -18 C46 10 24 20 22 44 L-22 44 C-24 20 -46 10 -48 -18Z','#ffd45a',6);traco(g,'M-24 -34 C-18 -52 -2 -58 10 -56','#fff8ec',9);traco(g,'M-12 40 L-12 6 L0 -8 L12 6 L12 40','#b3601f',5);forma(g,'M-24 44 L24 44 L20 72 L-20 72Z','#9fa3b5',5);traco(g,'M-22 54 L22 52M-21 64 L21 62',INK,4)},7),x-lado/2,y-lado/2,lado,lado)};

/* ---------- os oito cenários ---------- */
/* chão, manchas, parede (borda, meio, luz) na ordem de CENARIOS */
const TEMAS=[
 {chao:'#d9c6a5',mancha:['rgba(120,82,50,.10)','rgba(255,246,226,.22)'],par:['#9c4a2e','#c0643a','#ffd6aa'],det:'madeira',obst:'cavalete'},
 {chao:'#3b2f47',mancha:['rgba(255,235,210,.07)','rgba(10,5,20,.14)'],par:['#b79a62','#eadfc9','#fff8ea'],det:'moldura',obst:'busto'},
 {chao:'#b9c494',mancha:['rgba(70,100,50,.14)','rgba(245,250,215,.2)'],par:['#1f5c3a','#35804c','#a6d97e'],det:'folha',obst:'arbusto'},
 {chao:'#d2ac7a',mancha:['rgba(110,70,35,.13)','rgba(255,240,210,.2)'],par:['#a32b52','#e04f76','#fff0d8'],det:'toldo',obst:'barraca'},
 {chao:'#423941',mancha:['rgba(255,230,200,.06)','rgba(0,0,0,.16)'],par:['#8a5f30','#bd8a4c','#f0cf96'],det:'caixa',obst:'caixote'},
 {chao:'#1c1a36',mancha:['rgba(120,100,230,.10)','rgba(0,0,0,.18)'],par:['#3f3494','#5a4cc0','#5fe6ff'],det:'neon',obst:'escultura'},
 {chao:'#22425c',mancha:['rgba(190,235,255,.09)','rgba(5,20,40,.16)'],par:['#6fa9cc','#cdeefb','#ffffff'],det:'gelo',obst:'gelo'},
 {chao:'#3b1c49',mancha:['rgba(255,120,200,.10)','rgba(10,0,25,.18)'],par:['#c95f18','#f29b2c','#fff2a8'],det:'carnaval',obst:'mascara'}];
const CONF=['#ff5da2','#35d9ff','#ffd23c','#3df5a6','#b57bff'];
function detalhe(c,T,x,y,a,b,s,r){const k=(x*7+y*13)%9,l=T.par[2];c.lineCap='round';
 const risco=(cor,w,pts)=>{c.strokeStyle=cor;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(a+p[0]*s,b+p[1]*s):c.moveTo(a+p[0]*s,b+p[1]*s));c.stroke()};
 const bola_=(dx,dy,raio,cor)=>{c.fillStyle=cor;c.beginPath();c.arc(a+dx*s,b+dy*s,raio*s,0,7);c.fill()};
 risco(l,Math.max(1,s*.05),[[-.24,-.3],[.18,-.32]]);
 if(T.det==='madeira'){risco('rgba(70,25,20,.45)',s*.05,[[-.3,-.14],[-.05,-.2],[.3,-.12]]);risco('rgba(70,25,20,.45)',s*.05,[[-.28,.12],[.04,.05],[.28,.13]]);if(k<3){blob(c,a,b,s*.14,s*.11,.9,r,11);pinta(c,['#3aa7c4','#f0b429','#e0457b'][k])}else if(k===4)bola_(.2,-.16,.05,INK)}
 else if(T.det==='moldura'){if(k<4){c.fillStyle='#b98f3f';c.fillRect(a-s*.24,b-s*.2,s*.48,s*.4);c.fillStyle=['#e0457b','#2f9fc0','#eda913','#3c9f63'][k];c.fillRect(a-s*.17,b-s*.13,s*.34,s*.26);bola_(.04,0,.07,'#fff4e2')}else risco('rgba(120,95,60,.4)',s*.04,[[-.2,.2],[.2,.2]])}
 else if(T.det==='folha'){for(let i=0;i<4;i++){const u=(r()-.5)*.55,w=(r()-.5)*.55;blob(c,a+u*s,b+w*s,s*.14,s*.08,.3,r,8);pinta(c,i%2?'#5aa85a':'#2b6c40')}if(k<3)bola_((r()-.5)*.3,(r()-.5)*.3,.08,['#ff8fc0','#ffe27a','#fff4e2'][k])}
 else if(T.det==='toldo'){c.fillStyle='#fbe9c9';for(const u of [-.22,.1])c.fillRect(a+u*s,b-s*.34,s*.14,s*.62);risco('rgba(90,20,40,.5)',s*.04,[[-.36,.28],[.36,.28]])}
 else if(T.det==='caixa'){risco('rgba(80,50,20,.6)',s*.06,[[-.3,-.24],[.3,.24]]);risco('rgba(80,50,20,.6)',s*.06,[[-.3,.26],[.3,.26]]);if(k<3){c.fillStyle='#e8d9b0';c.fillRect(a-s*.14,b-s*.1,s*.28,s*.18);risco('#7a2a2a',s*.04,[[-.09,0],[.09,0]])}}
 else if(T.det==='neon'){risco(k%2?'#5fe6ff':'#ff6ac8',s*.07,[[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2],[-.2,-.2]]);if(k<2)bola_(0,0,.07,'#ffe27a')}
 else if(T.det==='gelo'){risco('rgba(255,255,255,.95)',s*.06,[[-.28,.1],[-.02,-.18]]);risco('rgba(60,130,170,.55)',s*.04,[[.02,.28],[.14,.02],[.3,-.04]])}
 else{for(let i=0;i<4;i++)bola_((r()-.5)*.6,(r()-.5)*.6,.065,CONF[(k+i)%5])}}
/* pinta o fundo de uma fase inteira (uma vez só por fase ou mudança de tela) */
let fila=[],aquecendo=0;
function proximo(){const f=fila.shift();if(!f){aquecendo=0;return}try{f()}catch(e){}setTimeout(proximo,24)}
function aquece(ts,esc){const m={getTransform:()=>({a:esc,b:0})},res=l=>resolucao(m,l);
 const mar=(p,f,h,v)=>fila.push(()=>figura(`m${p}${f}${h}${v}`,res(ts*1.85*1.16),g=>desenhaMarina(g,!!p,f,h,v)));
 fila=[];for(const p of [0,1]){for(const h of ['normal','nham'])for(let f=0;f<4;f++)mar(p,f,h,0);mar(p,0,'pisca',0);mar(p,0,'susto',0);mar(p,0,'tonta',0)}
 for(let t=0;t<4;t++)for(let f=0;f<4;f++)fila.push(()=>figura(`c${t}${f}`,res(ts*1.38*1.24),g=>CACADORES[t](g,f)));
 const tela=cria(4,4).getContext('2d');tela.setTransform(esc,0,0,esc,0,0);
 for(let t=0;t<14;t++)for(const k of [.95,1.25])fila.push(()=>window.comida(tela,t,-999,-999,ts*k));
 if(!aquecendo){aquecendo=1;setTimeout(proximo,60)}}
function cenario(c,o){aquece(o.TS,o.esc);const {cols,rows,TS:s,P,parede,esc,larg,alt,lab,obst,sem}=o,T=TEMAS[o.tema]||TEMAS[0],r=R(3+o.tema),W=larg/esc,H=alt/esc;
 c.setTransform(esc,0,0,esc,0,0);c.fillStyle=T.chao;c.fillRect(0,0,W,H);
 for(let i=0;i<60;i++){blob(c,r()*W,r()*H,s*(.6+r()*1.6),s*(.4+r()),.7,r,13);c.fillStyle=T.mancha[i%2];c.fill()}
 for(let i=0;i<22;i++){const x=r()*W,y=r()*H,cor=CONF[i%5];c.globalAlpha=o.tema===7?.4:.17;blob(c,x,y,s*(.08+r()*.16),s*(.07+r()*.12),.8,r,11);pinta(c,cor);c.globalAlpha=1}
 const pat=c.createPattern(grao,'repeat');c.fillStyle=pat;c.globalAlpha=.8;c.fillRect(0,0,W,H);c.globalAlpha=1;
 const e=(x,y)=>x>=0&&y>=0&&x<cols&&y<rows&&parede(x,y);
 const cel=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(e(x,y))cel.push([x,y,...P(x,y)]);
 if(lab){
  const camada=(dx,dy,folga,cor)=>{c.fillStyle=cor;c.beginPath();for(const [x,y,a,b] of cel){const q=s*folga,raio=s*.22;
     if(c.roundRect)c.roundRect(a-q+dx,b-q+dy,q*2,q*2,raio);else c.rect(a-q+dx,b-q+dy,q*2,q*2);
     for(const [u,v] of [[1,0],[0,1]])if(e(x+u,y+v)){const [g,h]=P(x+u,y+v);c.rect((a+g)/2-(a===g?q:s*.12)+dx,(b+h)/2-(b===h?q:s*.12)+dy,a===g?q*2:s*.24,b===h?q*2:s*.24)}}c.fill()};
  camada(s*.13,s*.18,.45,'rgba(20,8,20,.32)');camada(0,0,.47,INK);camada(0,0,.41,T.par[0]);camada(-s*.02,-s*.06,.355,T.par[1]);
  for(const [x,y,a,b] of cel)detalhe(c,T,x,y,a,b,s,r)}
 else if(!sem)for(const [x,y,a,b] of cel)obstaculo(c,o.tema,a,b,s,(x*7+y*13)%5);
 c.save();c.globalAlpha=.5;c.globalCompositeOperation='soft-light';c.fillStyle=pat;c.fillRect(0,0,W,H);c.restore();
 const v=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.72);v.addColorStop(0,'rgba(30,10,25,0)');v.addColorStop(1,'rgba(30,10,25,.34)');c.fillStyle=v;c.fillRect(0,0,W,H)}
/* obstáculos da cobrinha: um objeto recortado por cenário */
const OBST={
 cavalete:(c,k)=>{traco(c,'M-70 150 L0 -150 L70 150M0 -60 L0 140','#8a5a2c',24);forma(c,'M-110 -100 L106 -108 L112 64 L-104 70Z','#fff4e0',8);blob(c,-20,-30,50,42,.6,R(k+2),11);pinta(c,CONF[k]);blob(c,44,18,28,24,.6,R(k+9),9);pinta(c,CONF[(k+2)%5])},
 busto:(c,k)=>{forma(c,'M-90 80 L90 80 L104 150 L-104 150Z','#b98f3f',8);forma(c,'M-84 82 C-80 20 -44 14 -30 6 C-84 -34 -66 -138 0 -140 C66 -138 84 -34 30 6 C44 14 80 20 84 82Z','#f1ead8',8);traco(c,'M-30 -66 Q-18 -76 -6 -66M14 -66 Q26 -76 38 -66M4 -62 L-4 -30 L10 -28M-14 -8 Q4 2 22 -10',INK,7);if(k%2){blob(c,0,-132,54,20,.3,R(k),9);pinta(c,CONF[k],6)}},
 arbusto:(c,k)=>{const r=R(k+4);for(const [x,y,q] of [[-70,40,70],[70,44,68],[0,66,82],[-34,-42,70],[42,-36,66],[0,8,80]]){blob(c,x,y,q,q,.25,r,12);pinta(c,y<0?'#4a9a55':'#2f7546',7)}for(let i=0;i<5;i++){blob(c,(r()-.5)*190,(r()-.5)*150,17,17,.4,r,8);pinta(c,['#ff8fc0','#ffe27a','#fff4e2'][k%3],4)}},
 barraca:(c,k)=>{forma(c,'M-108 -6 L108 -6 L98 140 L-98 140Z','#fbe9c9',8);traco(c,'M-60 40 L60 40','#c9a06a',10);for(let i=0;i<3;i++){blob(c,-52+i*52,26,24,22,.2,R(i+k),9);pinta(c,CONF[(i+k)%5],5)}forma(c,'M-142 -4 L-90 -122 L90 -122 L142 -4 Q104 34 70 -4 Q36 34 0 -4 Q-36 34 -70 -4 Q-104 34 -142 -4Z',['#e04f76','#2f9fc0','#3c9f63','#eda913','#8a4fc0'][k],8);traco(c,'M-44 -116 L-66 -8M44 -116 L66 -8','#fff4e2',16)},
 caixote:(c,k)=>{forma(c,'M-122 -112 L120 -122 L126 118 L-118 126Z','#b98548',9);traco(c,'M-92 -86 L92 -92 L96 90 L-90 96 Z M-92 -86 L96 90','#7a5024',16);if(k<2){forma(c,'M-42 -40 L40 -44 L44 10 L-40 14Z','#f1e3bd',5);traco(c,'M-24 -16 L24 -18','#8a2a2a',9)}},
 escultura:(c,k)=>{forma(c,'M-78 92 L78 92 L96 146 L-96 146Z','#5a4cc0',8);if(k%2){forma(c,'M-24 90 C-104 40 -84 -76 -10 -72 C-60 -102 -10 -160 36 -126 C100 -80 98 40 26 90Z',CONF[k],8);blob(c,4,-4,30,34,.2,R(k),10);pinta(c,'#1c1a36',6)}else{forma(c,'M-70 88 L-30 -140 L18 -20 L66 -112 L80 90Z',CONF[k],8);traco(c,'M-30 -140 L4 88M66 -112 L30 88','#fff4e2',7)}},
 gelo:(c,k)=>{forma(c,'M-124 96 L-104 -46 L-42 -126 L6 -62 L62 -138 L118 -30 L128 98 L40 132 L-60 130Z','#cdeefb',9);traco(c,'M-42 -126 L-24 30 L-104 -46M62 -138 L48 34 L118 -30M-24 30 L48 34 L40 132M-24 30 L-60 130','#6fa9cc',9);traco(c,'M-86 -20 L-58 -56M24 -50 L52 -92','#ffffff',12)},
 mascara:(c,k)=>{const r=R(k+8);for(let i=0;i<5;i++){const a=-2.6+i*.55;c.save();c.rotate(a+1.57);forma(c,'M0 -40 C-34 -96 -18 -156 0 -168 C18 -156 34 -96 0 -40Z',CONF[(i+k)%5],6);c.restore()}forma(c,'M-118 -20 C-70 -74 -26 -30 0 -36 C26 -30 70 -74 118 -20 C108 62 46 78 0 34 C-46 78 -108 62 -118 -20Z','#f29b2c',9);for(const x of [-54,54]){blob(c,x,0,30,21,.1,r,10);pinta(c,'#2a1626',5)}traco(c,'M-20 90 L0 146 L20 90','#fff2a8',14)}};
function obstaculo(c,tema,a,b,s,k){const nome=(TEMAS[tema]||TEMAS[0]).obst,lado=s*1.22;
 c.drawImage(figura(`o${nome}${k}`,128,g=>{g.scale(.95,.95);OBST[nome](g,k)},12),a-lado/2,b-lado*.55,lado,lado)}
window.enfeite=function(c,C,a,b,k){obstaculo(c,Math.max(0,CENARIOS.indexOf(C)),a,b,TS,k)};
window.ARTE={cenario,tema:C=>Math.max(0,CENARIOS.indexOf(C))};
})();
