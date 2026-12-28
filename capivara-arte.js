/* Arte de "Caipivara": pixel art própria, feita para este jogo (paleta fixa de 26 cores).
   Quadros em assets/capivara/atlas.png; posições, fonte de pixel 5x7 e temas em capivara-dados.js.
   Só desenha: nada aqui muda física, fases ou salvamento. Usa as variáveis do jogo (g, T, P, ...).
   O mundo continua em 480x270; cada unidade vale S pontos da tela de pixels. */
const S=9/16,PALETA=CAPI_PAL;
let leve=false;
try{const v=localStorage.getItem('capi_leve');leve=v!=null?v==='1':matchMedia('(prefers-reduced-motion:reduce)').matches}catch(_){}
const mod=(a,b)=>((a%b)+b)%b;

/* ---------- atlas ---------- */
const atlas=new Image();let espelho=null,pronto=false;
atlas.onload=()=>{const t=document.createElement('canvas');t.width=atlas.width;t.height=atlas.height;const x=t.getContext('2d');x.translate(t.width,0);x.scale(-1,1);x.drawImage(atlas,0,0);espelho=t;pronto=true};
atlas.src='assets/capivara/atlas.png?v=2';
// quadro n com a âncora no ponto (x,y) da tela de pixels
function q(n,x,y,flip){const r=CAPI_Q[n];if(!r||!pronto)return;const [sx,sy,w,h,ax,ay]=r;
 if(flip)g.drawImage(espelho,atlas.width-sx-w,sy,w,h,Math.round(x)-(w-1-ax),Math.round(y)-ay,w,h);
 else g.drawImage(atlas,sx,sy,w,h,Math.round(x)-ax,Math.round(y)-ay,w,h)}
// pelo meio do quadro
function qc(n,x,y,flip){const r=CAPI_Q[n];if(r)q(n,x-(r[2]>>1)+(flip?r[2]-1-r[4]:r[4]),y-(r[3]>>1)+r[5],flip)}
// peça esticável: pontas iguais, miolo repetido
function peca(n,x,y,w){const r=CAPI_Q[n];if(!r||!pronto)return;const [sx,sy,rw,h]=r,cap=Math.min(8,w>>1,rw>>1);
 g.drawImage(atlas,sx,sy,cap,h,x,y,cap,h);g.drawImage(atlas,sx+rw-cap,sy,cap,h,x+w-cap,y,cap,h);
 const meio=rw-2*cap;for(let i=cap;i<w-cap&&meio>0;i+=meio){const l=Math.min(meio,w-cap-i);g.drawImage(atlas,sx+cap,sy,l,h,x+i,y,l,h)}}
const ret=(cor,x,y,w,h)=>{g.fillStyle=PALETA[cor]||cor;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
// xadrez de uma cor, para as passagens do céu e sombras
const xadrezes={};function xadrez(cor){return xadrezes[cor]||(xadrezes[cor]=(()=>{const t=document.createElement('canvas');t.width=t.height=2;const x=t.getContext('2d');x.fillStyle=PALETA[cor]||cor;x.fillRect(0,0,1,1);x.fillRect(1,1,1,1);return g.createPattern(t,'repeat')})())}

/* ---------- fonte de pixel 5x7 própria ---------- */
const FONTE_X={'◀':['00001','00111','01111','11111','01111','00111','00001'],'▶':['10000','11100','11110','11111','11110','11100','10000'],
 '▲':['00000','00100','00100','01110','01110','11111','11111'],'✦':['00100','00100','11111','01110','01110','11011','10001'],'♥':['00000','01010','11111','11111','01110','00100','00000']};
const glifo=ch=>{const [b,a]=CAPI_ACENTO[ch]||[ch];return [CAPI_FONTE[b]||FONTE_X[b]||CAPI_FONTE['?'],a]};
const PONTOS={ag:m=>[[m+1,-3],[m,-2]],gr:m=>[[m-1,-3],[m,-2]],ci:m=>[[m,-3],[m-1,-2],[m+1,-2]],ti:()=>[[0,-2],[1,-3],[2,-2],[3,-2],[4,-3]],ce:()=>[[2,7],[1,8]]};
const largura=s=>[...s.toUpperCase()].reduce((n,c)=>n+glifo(c)[0][0].length+1,0)-1;
let frases=new Map();
function frase(s,cor){const k=s+cor;let t=frases.get(k);if(t)return t;if(frases.size>250)frases=new Map();
 t=document.createElement('canvas');t.width=Math.max(1,largura(s))+2;t.height=14;const x=t.getContext('2d');
 const pinta=(dx,dy,c)=>{x.fillStyle=c;let px=1;for(const ch of s.toUpperCase()){const [l,a]=glifo(ch),w=l[0].length;l.forEach((r,j)=>{for(let i=0;i<w;i++)if(r[i]==='1')x.fillRect(px+i+dx,4+j+dy,1,1)});if(a)for(const [i,j] of PONTOS[a](w>>1))x.fillRect(px+i+dx,4+j+dy,1,1);px+=w+1}};
 if(cor!=='k')for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[0,2]])pinta(a,b,PALETA.k);
 pinta(0,0,PALETA[cor]);frases.set(k,t);return t}
// y é o topo das letras; k amplia em número inteiro
function txt(s,x,y,cor='w',al='c',k=1){s=String(s);const t=frase(s,cor),w=(t.width-2)*k;if(al==='c')x-=w/2;else if(al==='d')x-=w;g.drawImage(t,Math.round(x)-k,Math.round(y)-4*k,t.width*k,t.height*k)}
function quebra(s,max){const out=[];let l='';for(const p of s.split(' ')){const n=l?l+' '+p:p;if(largura(n)>max&&l){out.push(l);l=p}else l=n}if(l)out.push(l);return out}
function placa(x,y,w,h){x=Math.round(x);y=Math.round(y);ret('k',x+1,y,w-2,h);ret('k',x,y+1,w,h-2);ret('L',x+1,y+1,w-2,h-2);ret('b',x+2,y+2,w-4,h-4);ret('B',x+3,y+3,w-6,h-6)}

/* ---------- câmera em pixels ---------- */
let ncam=0,noy=0;
const X=x=>Math.round(x*S)-ncam,Y=y=>Math.round(y*S)+noy;

/* ---------- céu e fundos ---------- */
const ceus={};
function ceu(tema,base){
 const k=tema+'|'+NH+'|'+base;let t=ceus[k];
 if(!t){for(const v in ceus)delete ceus[v];t=ceus[k]=document.createElement('canvas');t.width=2;t.height=NH;const x=t.getContext('2d'),f=CAPI_TEMAS[tema].ceu;
  f.forEach(([a,c],i)=>{const y=Math.round(a*base);x.fillStyle=c;x.fillRect(0,y,2,NH-y);if(i){x.fillStyle=c;for(let r=1;r<=6;r++)for(let px=0;px<2;px++)if((px+r)%2===0||r<3&&px)x.fillRect(px,y-r,1,1)}})}
 g.fillStyle=g.createPattern(t,'repeat');g.fillRect(0,0,NW,NH)}
function faixa(n,desl,base){const d=mod(Math.round(desl),360);for(let x=-d;x<NW;x+=360)q(n,x,base)}
function estrelas(n,vel){for(let i=0;i<n;i++){const s=1+i%3,x=mod(i*97-T*s*vel,NW),y=mod(i*61+(i*i%37)*7,NH);ret(['w','c','L'][i%3],x,y,1,1);if(s===3&&!leve&&(T+i*11)%50<12){ret('Y',x-1,y,3,1);ret('Y',x,y-1,1,3)}}}

/* ---------- chão ---------- */
function chao(i,a,b){ // a,b em pontos do mundo já em pixels
 const gy=Y(GY),x0=Math.max(a-ncam,-2),x1=Math.min(b-ncam,NW+2);if(x1<=x0)return;
 const tp=CAPI_Q['topo'+i],fd=CAPI_Q['fundo'+i];
 for(let tx=Math.floor((x0+ncam)/32)*32;tx<x1+ncam;tx+=32){const sx=Math.max(x0,tx-ncam),w=Math.min(x1,tx-ncam+32)-sx;if(w<=0)continue;const o=sx+ncam-tx;
  g.drawImage(atlas,tp[0]+o,tp[1],w,16,sx,gy,w,16);
  for(let y=gy+16;y<NH;y+=16)g.drawImage(atlas,fd[0]+o,fd[1],w,16,sx,y,w,16)}
 if(a-ncam>=-2)ret('k',a-ncam,gy,1,NH-gy);if(b-ncam<=NW+2)ret('k',b-ncam-1,gy,1,NH-gy);
}

/* ---------- luz da gruta: escuridão em retícula em volta da capivara ---------- */
let escuro=null;
function lanterna(x,y){
 const R=Math.max(NW,NH);
 if(!escuro||escuro.width!==R*2){escuro=document.createElement('canvas');escuro.width=escuro.height=R*2;const c=escuro.getContext('2d'),d=c.createImageData(R*2,R*2),B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  for(let j=0;j<R*2;j++)for(let i=0;i<R*2;i++){const r=Math.hypot(i-R,j-R),n=Math.max(0,Math.min(1,(r-34)/70));if(n*16>B[j&3][i&3]){const p=(j*R*2+i)*4;d.data[p]=20;d.data[p+1]=16;d.data[p+2]=28;d.data[p+3]=242}}
  c.putImageData(d,0,0)}
 g.drawImage(escuro,Math.round(x)-R,Math.round(y)-R)}

/* ---------- capivara ---------- */
function quadroHeroi(){
 if(P.quad>0)return 'h_quad'+(T/8&1);
 if(P.inv>55)return 'h_dano0';
 if(!P.on&&!P.pl)return P.vy<0?'h_pulo0':'h_cai0';
 if(cool>10)return 'h_tiro'+(cool>14?0:1);
 if(P.vx&&(key.l||key.r))return 'h_anda'+(T/5|0)%6;
 return 'h_parada'+(T%90>78?1:0);
}
const pisca=()=>P.inv%10<5||leve&&P.inv%30<22;

/* ---------- objetos das fases ---------- */
function objetos(){
 for(const [a,b] of esteiras){for(let x=X(a);x<X(b);x+=16){const w=Math.min(16,X(b)-x),r=CAPI_Q['esteira'+(leve?0:(T/6|0)%2)];g.drawImage(atlas,r[0],r[1],w,9,x,Y(GY)-1,w,9)}}
 for(const x of molas)q('mola'+(Math.abs(P.x-x)<24&&P.vy<-6?1:0),X(x),Y(GY));
 for(const [a,b] of esp){for(let x=X(a);x<X(b)-4;x+=6)q('espinho',x,Y(GY))}
 for(const m of movs){if(m.gone)continue;const sh=m.t0&&!leve?(T&2?1:-1):0,x=X(m.cx)+sh,y=Y(m.cy),w=Math.round(m.w*S);
  if(m.cr){ret('k',x+2,y-5,1,5);ret('k',x+w-3,y-5,1,5);ret('L',x+2,y-5,1,4);ret('L',x+w-3,y-5,1,4);peca('tabua',x-1,y-1,w+2);if(m.t0)for(let i=0;i<3;i++)ret('b',x+6+i*8,y+8+(T+i*7)%12,2,2)}
  else if(m.dy){const cx=x+(w>>1);ret('k',cx-2,y+6,5,NH-y);ret('S',cx-1,y+6,3,NH-y);for(let k=y+10;k<NH;k+=7)ret('s',cx-2,k,5,1);peca('elev',x-1,y-1,w+2)}
  else peca('regia'+((T/20|0)&1),x-3,y-4,w+6)}
 for(const p of prensas){const y=Y(pePrensa(p)),x=X(p.x);for(let k=y-20;k>-8;k-=8)q('haste',x,k-8);q('prensa',x,y);ret(pePrensa(p)>GY-60?'R':'h',x-1,y-23,3,3)}
 for(const e of estal){if(e.y>=GY)continue;const sh=e.f&&T-e.f<=16&&!leve?(T&2?1:-1):0;q('pedra',X(e.x)+sh,Y(e.y))}
}

/* ---------- turma ---------- */
const TURMA={0:['galinha','DONA CARIJÓ'],2:['bode','ZÉ BODE'],3:['jabuti','VÔ JABUTI'],4:['tatu','SEU TATU'],6:['paca','TIA PACA'],5:['galinha','DONA CARIJÓ'],8:['bode','ZÉ BODE'],10:['tatu','SEU TATU'],11:['paca','TIA PACA'],12:['jabuti','VÔ JABUTI']};
const amigo=(n,x,y,flip,f=0)=>q(n+(((T+f)/16|0)&1),x,y,flip);

function climaNativo(L,tema){
 if(L.rain)for(let i=0,n=NW*NH/(leve?2600:900)|0;i<n;i++){const y=mod(i*61+T*4,NH),x=mod(i*89-T,NW);ret('C',x,y,1,3);ret('c',x-1,y+3,1,2)}
 if(tema===5)for(let i=0,n=NW*NH/(leve?2400:900)|0;i<n;i++)ret('w',mod(i*89-T*.35+Math.sin(T/30+i)*5,NW),mod(i*61+T*(.35+i%3*.2),NH),1+(i%3===0),1+(i%3===0));
 if(!leve&&(tema===0||tema===10||tema===12))for(let i=0;i<6;i++){const x=mod(i*137-T*.5-ncam*.5,NW+20)-10,y=mod(i*53+T*.3,Y(GY)-30)+20;ret(tema===10?'h':tema===12?['Y','R','c'][i%3]:'Y',x,y,2,1)}
 if(L.wind&&T%300>140){const forte=T%300>170;for(let i=0;i<9;i++){const x=NW-((T*(forte?5:2)+i*97)%(NW+50));ret('w',x,30+i*13,forte?18:8,1)}if(T%300<=170)txt('◀ LÁ VEM O VENTO',NW/2,noy+34,'Y')}
 if(L.dark){lanterna(X(P.x),Y(P.y-24));
  for(const f of foes)if(f.t==='morcego'){ret('R',X(f.x)-3,Y(f.yy||f.y)-9,2,2);ret('R',X(f.x)+2,Y(f.yy||f.y)-9,2,2)}
  for(const e of estal)if(e.y<GY&&(T/10&1))ret('w',X(e.x),Y(e.y)+12,1,2)}
}

function drawRun(){
 const L=LEVELS[level],tema=level,gy=Y(GY);
 ceu(tema,gy);
 if(tema===4||tema===12)estrelas(tema===4?20:40,.02);
 if(tema===0){ret('Y',NW-46,Math.max(topoN()+34,gy-88),14,14);ret('w',NW-43,Math.max(topoN()+37,gy-85),8,8)}
 if(tema===12){qc('lua_queijo',NW-44,Math.max(topoN()+44,gy-110))}
 if(tema!==4){const n=tema===3||tema===8?'nuvemS':tema===2||tema===10?'nuvemP':tema===0?'nuvemL':'nuvemW';for(let i=0;i<(emPe?7:4);i++)q(n,mod(i*113-ncam*.1-T*.05,NW+80)-50,topoN()+24+(i*37)%Math.max(30,gy-150))}
 faixa('longe'+tema,ncam*.18,gy+2);
 faixa('perto'+tema,ncam*.45,gy+2);
 if(tema===4)faixa('teto',ncam*.6,Math.max(0,noy));
 if(tema===4&&noy>0)ret('k',0,0,NW,noy);
 if(tema===12){const h=Math.max(topoN()+30,gy-96);for(let x=-mod(Math.round(ncam*.8),12),i=Math.floor(ncam*.8/12);x<NW+12;x+=12,i++){const s=Math.round(Math.sin(mod(x+ncam*.8,96)/96*3.1416)*7);ret('k',x,h+s,12,1);q('flag'+mod(i,6),x+6,h+s+1)}}
 // buracos: água ou abismo
 for(const [a,b] of holes){const x=X(a),w=X(b)-x;if(x+w<0||x>NW)continue;
  if(tema===3){ret('n',x,gy,w,9);ret('T',x,gy+9,w,NH);ret('G',x,gy+18,w,NH);for(let i=3;i<w-5;i+=11)ret('C',x+i+((T/20+i|0)&1)*2,gy+10,4,1)}
  else{ret('n',x,gy,w,NH);g.fillStyle=xadrez('k');g.fillRect(x,gy+10,w,NH);ret('k',x,gy+24,w,NH)}}
 let x=-400;for(const [a,b] of [...holes].sort((p,r)=>p[0]-r[0]).concat([[len+900,len+900]])){chao(tema,Math.round(x*S),Math.round(a*S));x=b}
 // cafés nos pontos salvos e a barraca da chegada
 for(let m=850;m<len-200;m+=850){const c=chaoFirme(m);if(Math.abs(X(c))>NW+60)continue;q('barraca',X(c)+2,gy);q((checkpoint>=c?'bandV':'bandA')+((T/14|0)&1),X(c)-30,gy)}
 {const fx=X(len-60);if(fx<NW+90){q('barraca',fx,gy);const a=TURMA[level];if(a)amigo(a[0],fx-40,gy,false);txt('CHEGADA',fx,gy-58,'Y');q('d_mastro',fx+36,gy)}}
 if(level===0&&ncam<300){amigo('galinha',X(150),gy,true);if(P.x<300){const bx=Math.max(4,X(150)-40);placa(bx,gy-58,104,30);txt('SEU FORNO SUMIU!',bx+52,gy-52,'w');txt('CORRE, COMPADRE!',bx+52,gy-41,'Y')}}
 objetos();
 for(const [px,py,w] of plats){const x=X(px),n=Math.round(w*S);if(x+n<0||x>NW)continue;const y=Y(py);ret('k',x+4,y+5,3,7);ret('k',x+n-7,y+5,3,7);ret('B',x+5,y+5,1,6);ret('B',x+n-6,y+5,1,6);peca('tabua',x-1,y-1,n+2)}
 for(const i of items){const x=X(i.x);if(x>-12&&x<NW+12){q('pao'+((T+i.x|0)%60<8?1:0),x,Y(i.y)+Math.round(Math.sin(T/10+i.x)*1.2))}}
 for(const f of foes){const x=X(f.x);if(x<-24||x>NW+24)continue;const y=f.yy||f.y;
  if(f.cobra)q('cobra'+((T+f.ph)/14&1),x,Y(y)+1,f.v>0);
  else if(f.t==='sapo'){const alto=f.y-y>6;if(!alto){g.fillStyle=xadrez('k');g.fillRect(x-7,gy-1,15,2)}q(alto?'sapo2':(T+f.ph)%80>68?'sapo1':'sapo0',x,Y(y)+1)}
  else if(f.t==='morcego')qc('morc'+[0,1,0,2][(T/6|0)%4],x,Y(y-14));
  else qc('mari'+((T/4|0)&1),x,Y(y-12),f.v>0)}
 for(const s of shots)qc('pacoca'+((T/4|0)%4),X(s.x),Y(s.y));
 if(P.on&&!P.pl){g.fillStyle=xadrez('k');g.fillRect(X(P.x)-10,gy-1,20,2)}
 if(cafe>0){const x=X(P.x);q('h_cafe'+((T0/18|0)&1),x,Y(P.y),P.dir<0);q('cafe'+((T0/12|0)&1),x+22,Y(P.y));placa(x-34,Y(P.y)-84,68,24);txt('CAFÉ! +3',x,Y(P.y)-76,'Y')}
 else if(pisca())q(quadroHeroi(),X(P.x),Y(P.y)+1,P.dir<0);
 if(!leve&&P.on&&P.vx&&!L.ice)for(let i=0;i<3;i++){const t=mod(T+i*7,21);ret(tema===5?'w':'L',X(P.x)-P.dir*(9+t*.6),Y(P.y)-2-t*.15,t<10?2:1,t<10?2:1)}
 if(L.ice&&P.on&&Math.abs(P.vx)>.3)for(let i=0;i<3;i++)ret('w',X(P.x)-P.dir*(9+mod(T+i*5,14)),Y(P.y)-2-i,2,1);
 if(L.chase)q('trator'+((T/6|0)&1),X(rato)-4,gy+1);
 pipocas();
 climaNativo(L,tema);
 if(L.chase&&rato+18<cam&&T%24<16)txt('! RATO-TRATOR A '+Math.max(1,Math.round((P.x-rato)/10))+'M',4,gy-52,'p','e');
}
function pipocas(){for(const p of pops){const y=Y(p.y)-((40-p.l)>>2),x=X(p.x);if(!leve&&p.l>26){const r=(40-p.l)+3;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])ret('Y',x+a*r,y+b*r,1,1)}txt(p.t,x,y-4,p.t==='SALVO!'?'h':'w')}}

function drawSpace(){
 const L=LEVELS[level],tema=level,fim=Y(H);
 if(L.river){
  const sup=Y(30);ceu(1,sup+20);faixa('perto9',T*.3,sup+1);
  ret('c',0,sup,NW,1);ret('T',0,sup+1,NW,NH-sup);const meio=sup+Math.round((fim-sup)*.45);g.fillStyle=xadrez('U');g.fillRect(0,meio-8,NW,8);ret('U',0,meio,NW,NH-meio);const fundo=sup+Math.round((fim-sup)*.8);g.fillStyle=xadrez('u');g.fillRect(0,fundo-8,NW,8);ret('u',0,fundo,NW,NH-fundo);
  for(let i=0;i<22;i++)ret('C',mod(i*47-T*.7,NW),sup+Math.round(Math.sin(T/18+i)),6,1);
  for(let i=0;i<14;i++){const x=Math.round(mod(i*43-T,NW+20)-10),a=14+(i%3)*7;for(let k=0;k<a;k+=2)ret(i&1?'g':'G',x+Math.round(Math.sin(T/20+i+k/6)*2),fim-8-k,2,2);const by=fim-mod(T*.6+i*31,fim-sup-6);ret('C',mod(i*71-T*.5,NW),by,2,2)}
  chao(9,ncam,ncam+NW+32);if(noy){}
 }else if(L.storm){
  ceu(7,fim);
  for(const [y,v] of [[14,.4],[8,.7],[104,.25]])for(let i=0;i<5;i++)q('nuvemS',mod(i*97-T*v+y,NW+80)-50,Y(0)+y+(i*13)%18);
  faixa('longe7',T*.3,fim+4);faixa('perto7',T*.55,fim+12);ret('k',0,fim+12,NW,NH);
  for(let i=0,n=NW*NH/(leve?2600:900)|0;i<n;i++){const x=mod(i*89-T*2.5,NW),y=mod(i*61+T*5,NH);ret('U',x,y,1,3);ret('c',x-1,y+3,1,2)}
 }else{
  ceu(13,fim);estrelas(NW*NH/(leve?1400:600)|0,.35);
  q('planeta',mod(170-T*.07,NW+100)-50,Y(70));q('lua_queijo',mod(400-T*.14,NW+160)-40,Y(188));
  faixa('longe13',T*.15,fim+6);faixa('perto13',T*.3,fim+8);ret('V',0,fim+8,NW,NH);
 }
 for(const r of raios){const t=T-r.t,x=X(r.x);
  if(t<=55){if(leve||T%10<6){for(let y=Y(46);y<fim;y+=8){ret('Y',x-13,y,2,4);ret('Y',x+12,y,2,4)}q('alerta',x,Y(62));}}
  else{if(!leve&&t<60){g.fillStyle=xadrez('w');g.fillRect(x-14,0,28,NH)}let lado=1,ant=x;for(let y=0;y<fim+10;y+=9){const nx=x+lado*6;for(let k=0;k<9;k++){const px=Math.round(ant+(nx-ant)*k/9);ret('Y',px-2,y+k,5,1);ret('w',px-1,y+k,3,1)}ant=nx;lado=-lado}}}
 for(const t of troncos)q('tronco',X(t.x),Y(t.y));
 for(const i of items)q('pao'+((T+i.x|0)%60<8?1:0),X(i.x),Y(i.y));
 for(const f of foes){const y=f.yy||f.y;if(L.river)qc('pira'+((T/8+f.ph|0)&1),X(f.x),Y(y));else q('drone'+((T/8|0)&1),X(f.x),Y(y))}
 if(boss){const {x,y,hp}=boss,h=!leve&&T%8<4&&shots.some(s=>s.x>x-60),fr=(T/8|0)&1;
  q('forno',X(x),Y(y)+38);for(let k=18;k<30;k+=3)ret('C',X(x)-10,Y(y)+k,21,1);
  q(h?'chefeD':(hp<30?'chefeB':'chefe')+fr,X(x),Y(y));
  const bw=Math.min(120,NW-40),bx=(NW-bw)>>1,by=emPe?topoN()+40:24;ret('k',bx-2,by-1,bw+4,7);ret('r',bx,by,bw,5);if(hp>0)ret(hp<30?'O':'R',bx,by,bw*hp/60,5);txt('RATO ESPACIAL',NW/2,by+9,'p')}
 for(const s of shots){ret('Y',X(s.x)-8,Y(s.y),5,1);qc('pacoca'+((T/4|0)%4),X(s.x),Y(s.y))}
 for(const b of bad)q('bala'+((T/5|0)&1),X(b.x),Y(b.y));
 if(pisca()){if(L.river)q('nado'+((T/9|0)&1),X(P.x),Y(P.y)+9);
  else q('voo'+((T/6|0)%4),X(P.x),Y(P.y+Math.sin(T/12)*1.5)+1)}
 pipocas();
}

/* ---------- HUD e telas ---------- */
const pxCss=v=>Math.ceil(v*(devicePixelRatio||1)/K);
const insetN=id=>pxCss(document.getElementById(id).offsetHeight);
function topoN(){return insetN('sat')}
function hud(){
 const L=LEVELS[level],t=topoN(),e=insetN('sal'),d=insetN('sar');
 const barra=(x,y)=>{ret('k',x-2,y-2,75,11);ret('n',x-1,y-1,73,9);for(let i=0;i<12;i++){const c=i<energy?(energy<5?'R':'h'):'u';ret(c,x+i*6,y,5,7);if(i<energy)ret(energy<5?'p':'Y',x+i*6,y,5,1)}};
 const voo=L.type==='fly'&&state==='play'?Math.min(1,T/(L.dur*60)):-1;
 const linha=(x,y,w)=>{ret('k',x,y,w,5);ret('u',x+1,y+1,w-2,3);if(voo>0)ret('Y',x+1,y+1,(w-2)*voo,3);const px=Math.round(x+w*voo);ret('k',px-3,y-2,7,9);ret('R',px-2,y-1,5,7);ret('Y',px+3,y,4,3)};
 const festa_=(x,y)=>{if(L.type!=='run')return;const cheia=festa>=8;for(let i=0;i<8;i++){ret('k',x+i*6,y,6,6);ret(i<festa?(cheia&&(T0/10&1)?'Y':'T'):'n',x+i*6+1,y+1,4,4)}if(cheia)txt('PULE 3X!',x+52,y,'Y','e')};
 if(emPe){q('pao0',e+9,t+11);txt(String(score),e+18,t+8,'Y','e');barra(e+5,t+21);festa_(e+4,t+33);if(voo>=0)linha(e+5,t+36,100)}
 else{q('pao0',e+10,t+9);txt(String(score),e+19,t+6,'Y','e');festa_(e+5,t+17);const bx=NW-d-pxCss(58)-74;barra(bx,t+6);if(voo>=0)linha((NW>>1)-45,t+7,90)}
}
let T0=0; // relógio só do desenho: anda nas telas paradas também
function capa(){
 const m=NW>>1,chaoY=Math.round(emPe?NH*.8:NH-22);
 ceu(2,chaoY);estrelas(NW*NH/1500|0,0);
 faixa('longe0',T0*.1,chaoY+2);faixa('perto0',T0*.25,chaoY+2);
 noy=chaoY-Math.round(GY*S);ncam=Math.round(T0*.4);chao(0,ncam-4,ncam+NW+4);ncam=0;
 const t=topoN(),linhas=['O RATO ESPACIAL LEVOU O FORNO COM TODO O PÃO DE QUEIJO NA VÉSPERA DA FESTA JUNINA!'];
 const pisca_=(T0%60<40)?'w':'Y',salvo=salva?'TOQUE PARA CONTINUAR · FASE '+(salva+1):'TOQUE PARA JOGAR';
 const bob=Math.round(Math.sin(T0/22)*3);
 if(emPe){
  const k=NW>=190?1:1,y0=t+Math.max(18,Math.round(NH*.06));
  q('titulo',m-(CAPI_Q.titulo[2]>>1)+CAPI_Q.titulo[4],y0);
  const ls=quebra(linhas[0],NW-52);let y=y0+52;placa(20,y,NW-40,ls.length*11+9);ls.forEach((l,i)=>txt(l,m,y+7+i*11,'w'));y+=ls.length*11+18;
  txt('TOQUE PARA',m,y,pisca_,'c',2);txt(salva?'CONTINUAR':'JOGAR',m,y+19,pisca_,'c',2);y+=40;
  if(salva){txt('FASE '+(salva+1),m,y,'Y');txt('◀ COMEÇA DO INÍCIO',m,y+11,'C');y+=25}
  for(const l of ['◀ ▶ ANDAR · ▲ PULAR 2X','✦ ATIRAR PAÇOCA','NO VOO: ▲ SOBE,','SOLTE E DESCE']){txt(l,m,y,'w');y+=11}
  const sobra=chaoY-y;
  if(sobra>66){q('disco',NW-34,chaoY-52+bob);g.fillStyle=xadrez('C');g.fillRect(NW-42,chaoY-32+bob,17,24)}q('forno',NW-34,chaoY+1);
  if(sobra>(CAPI_Q.heroi_capa[3])*.9)q('heroi_capa',m-18,chaoY+2);else q('h_anda'+(T0/6|0)%6,m-24,chaoY+1);
  amigo('galinha',20,chaoY+1,false);
  if(best)txt('RECORDE '+best,m,t+7,'L');
  txt('ARTE E MÚSICA PRÓPRIAS',m,Math.min(NH-10,chaoY+22),'L');
 }else{
  q('titulo_p',m-(CAPI_Q.titulo_p[2]>>1)+CAPI_Q.titulo_p[4],t+4);
  const ls=quebra(linhas[0],Math.min(NW-20,250)),lw=Math.max(...ls.map(largura))+16;let y=t+37;placa(m-(lw>>1),y,lw,ls.length*11+8);ls.forEach((l,i)=>txt(l,m,y+6+i*11,'w'));y+=ls.length*11+13;
  txt(salvo,m,y,pisca_);y+=12;if(salva){txt('◀ COMEÇA DO INÍCIO',m,y,'C');y+=11}
  txt('◀ ▶ ANDAR · ▲ PULAR 2X · ✦ PAÇOCA',m,y,'w');txt('NO VOO: ▲ SOBE, SOLTE E DESCE',m,y+11,'w');
  q('h_anda'+(T0/6|0)%6,30,chaoY+1);amigo('galinha',56,chaoY+1,false);
  q('disco',NW-32,chaoY-48+bob);q('forno',NW-32,chaoY+1);
  if(best)txt('RECORDE '+best,NW-6,t+6,'L','d');
 }
}
const CAUSOS=[
 'DONA CARIJÓ: VI UM PRATO VOADOR CHEIRANDO A QUEIJO. FOI PARA O LADO DO PASTO!',
 'O TUCANO JURA QUE CONHECE ATALHO. DA ÚLTIMA VEZ O ATALHO DAVA NUM CUPINZEIRO.',
 'ZÉ BODE: AQUELE RATO PEDIU MINHA VIOLA EMPRESTADA E NUNCA DEVOLVEU NEM A PALHETA.',
 'VÔ JABUTI: SAÍ PARA A FESTA DO ANO PASSADO. SE CORRER, AINDA CHEGO PARA ESSA.',
 'SEU TATU: CAVEI ATÉ A GRUTA PENSANDO QUE ERA A DESPENSA. ERA SÓ MORCEGO.',
 'DIZEM QUE NESSA SERRA FAZ TANTO FRIO QUE O CAUSO CONGELA E SÓ SE OUVE NA PRIMAVERA.',
 'TIA PACA: MEU CAFÉ ACORDA ATÉ DEFUNTO. O SEU COMPADRE ZECA QUE O DIGA.',
 'RAIO NÃO CAI DUAS VEZES NO MESMO LUGAR. MAS NINGUÉM AVISOU O RAIO.',
 'ZÉ BODE: ATRAVESSEI ESSA PINGUELA DE OLHO FECHADO. NA QUARTA TENTATIVA, CLARO.',
 'PIRANHA DAQUI É MUITO EDUCADA: PEDE LICENÇA ANTES DE MORDER.',
 'SEU TATU: O TRATOR DO RATO É MOVIDO A RAPADURA. POR ISSO CORRE TANTO!',
 'TIA PACA: NA FÁBRICA FIZERAM UM QUEIJO TÃO GRANDE QUE VIROU A LUA.',
 'VÔ JABUTI: A FOGUEIRA ESTÁ ACESA E A SANFONA AFINADA. SÓ FALTA O FORNO!'];
function fimDeFase(){
 const m=NW>>1,a=TURMA[level],causo=quebra(CAUSOS[level],Math.min(NW-(emPe?56:28),230)),h=62+causo.length*11+(a?13:0),y=Math.max(topoN()+4,Math.round(NH*(emPe?.28:.14)));
 const w=Math.min(NW-(emPe?40:8),250);placa(m-w/2,y,w,h);
 txt('FASE COMPLETA!',m,y+9,'Y','c',w>200?2:1);txt('PONTOS '+score,m,y+29,'w');
 let l=y+43;if(a){txt(a[1]+' AGRADECE: +500',m,l,'h');l+=13}
 causo.forEach(s=>{txt(s,m,l,'L');l+=11});txt('TOQUE PARA CONTINUAR',m,l+3,(T0%60<40)?'w':'Y');
 const pe=y+h+(emPe?52:40);if(pe<NH){q('h_senta'+((T0/30|0)&1),m-20,pe);if(a)amigo(a[0],m+22,pe,true);else q('voo'+((T0/8|0)%4),m+26,pe)}
}
// quadrilha final com todos os ajudados
function quadrilha(){
 const m=NW>>1,base=Math.round(NH*(emPe?.72:.86));
 ceu(12,base);estrelas(NW*NH/1200|0,0);faixa('longe12',0,base+2);faixa('perto12',0,base+2);
 noy=base-Math.round(GY*S);ncam=0;chao(12,-4,NW+4);
 const h=base-(emPe?104:58);for(let x=0,i=0;x<NW+12;x+=12,i++){const s=Math.round(Math.sin((x%96)/96*3.1416)*7);ret('k',x,h+s,12,1);q('flag'+(i%6),x+6,h+s+1)}
 q('d_fogueira'+((T0/10|0)&1),m,base);
 const gente=['galinha','bode','jabuti','heroi','tatu','paca'];
 gente.forEach((n,i)=>{const a=T0/90+i/gente.length*6.2832,rx=Math.min(NW/2-18,100),x=m+Math.round(Math.cos(a)*rx),y=base+Math.round(Math.sin(a)*(emPe?22:9))+(emPe?8:4),pulo=leve?0:((T0/10+i|0)&1)*3,flip=Math.sin(a)>0;
  if(n==='heroi')q('h_quad'+((T0/12|0)&1),x,y-pulo,flip);else amigo(n,x,y-pulo,flip,i*7)});
 q('forno',m,base+(emPe?48:14));
 if(!leve)for(let i=0;i<40;i++)ret(['Y','R','c','h'][i%4],mod(i*47+Math.sin(T0/20+i)*6,NW),mod(i*29+T0*(.4+i%3*.2),base),2,2);
 const y=topoN()+8;txt('O PÃO DE QUEIJO',m,y,'Y','c',NW>=200?2:1);txt('VOLTOU!',m,y+19,'Y','c',NW>=200?2:1);txt('PONTOS '+score,m,y+39,'w');
 txt('ANARRIÊ! OLHA A CHUVA! É MENTIRA!',m,y+51,'C');if(T>60)txt('TOQUE PARA VOLTAR AO INÍCIO',m,y+64,(T0%60<40)?'w':'Y');
}
function draw(){
 fit();T0++;g.imageSmoothingEnabled=false;
 if(!pronto){ret('k',0,0,NW,NH);txt('CARREGANDO...',NW/2,NH/2,'w');return}
 noy=Math.round(OY*S);ncam=Math.round(cam?cam*S:0);
 if(state==='title'){ncam=0;capa();return}
 if(state==='win'){quadrilha();return}
 const L=LEVELS[level],treme=!leve&&P.inv>66&&state==='play'?(T&2?2:-2):0;
 if(treme){g.save();g.translate(treme,0)}
 if(L.type==='run')drawRun();else{ncam=0;drawSpace()}
 if(treme)g.restore();
 hud();
 const m=NW>>1,cy=Math.round(NH*(emPe?.34:.4));
 if(msgT&&state==='play'){const [a,b]=L.n.split(' · '),ls=quebra(b,NW-30),hs=L.h?quebra(L.h,NW-30):[],w=Math.min(NW-10,Math.max(140,...[...ls,...hs].map(s=>largura(s)+18))),h=22+ls.length*11+hs.length*11+4;
  placa(m-(w>>1),cy-30,w,h);txt(a,m,cy-23,'Y');ls.forEach((s,i)=>txt(s,m,cy-10+i*11,'w'));hs.forEach((s,i)=>txt(s,m,cy-6+(ls.length+i)*11,'C'))}
 if(grito>0&&state==='play'){txt('OLHA A COBRA!',m,cy-34,(grito/6&1)&&!leve?'w':'Y','c',2)}
 if(state==='over'||state==='next'){g.fillStyle=xadrez('k');g.fillRect(0,0,NW,NH)}
 if(state==='next')fimDeFase();
 if(state==='over'){const y=cy-24;placa(m-80,y,160,58);txt('ACABOU A ENERGIA',m,y+10,'p');txt('PONTOS '+score,m,y+25,'w');txt('TOQUE PARA TENTAR DE NOVO',m,y+41,'Y');q('h_dano0',m,y-4)}
}
