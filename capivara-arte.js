/* Arte de "Capivara e o Pão de Queijo": desenhos próprios, feitos em código para este jogo.
   Fonte: Barlow Condensed (SIL Open Font License 1.1, ver assets/fontes/barlow-condensed-OFL.txt).
   Só desenha: nada aqui muda física, fases ou salvamento. Usa as variáveis do jogo (g, T, P, ...).
   Cada personagem é uma folha de quadros pronta em canvas fora da tela e reaproveitada. */
const TINTA='#3b1f14',TAU=6.2832;
let K=2,folhas={},fundos={},leve=false;
try{const v=localStorage.getItem('capi_leve');leve=v!=null?v==='1':matchMedia('(prefers-reduced-motion:reduce)').matches}catch(_){}
let FONTE='system-ui,sans-serif';
try{const f=new FontFace('CapiFonte','url(assets/fontes/BarlowCondensed_700Bold.ttf)');f.load().then(()=>{document.fonts.add(f);FONTE='CapiFonte,system-ui,sans-serif'}).catch(()=>{})}catch(_){}

/* ---------- ferramentas ---------- */
let c; // contexto em que o traço está sendo feito
function tela(w,h,k=K){const t=document.createElement('canvas');t.width=Math.max(1,Math.ceil(w*k));t.height=Math.max(1,Math.ceil(h*k));const x=t.getContext('2d');x.scale(k,k);return [t,x]}
// quadro: caixa w×h com a âncora (ox,oy); o desenho usa a âncora como origem
function quadro(chave,w,h,ox,oy,fn){let q=folhas[chave];if(q)return q;const [t,x]=tela(w,h),antes=c;c=x;x.lineJoin=x.lineCap='round';x.translate(ox,oy);fn();c=antes;return folhas[chave]={t,w,h,ox,oy}}
function por(q,x,y,d=1,e=1,giro=0){g.save();g.translate(x,y);if(giro)g.rotate(giro);g.scale(d*e,e);g.drawImage(q.t,-q.ox,-q.oy,q.w,q.h);g.restore()}
function pinta(cor,l=1.5){if(cor){c.fillStyle=cor;c.fill()}if(l){c.strokeStyle=TINTA;c.lineWidth=l;c.stroke()}}
function oval(x,y,rx,ry,cor,l,r=0){c.beginPath();c.ellipse(x,y,rx,ry,r,0,TAU);pinta(cor,l)}
function caixa(x,y,w,h,r,cor,l){c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));pinta(cor,l)}
function forma(p,cor,l){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();pinta(cor,l)}
function curva(d,cor,l){const p=new Path2D(d);if(cor){c.fillStyle=cor;c.fill(p)}if(l!==0){c.strokeStyle=TINTA;c.lineWidth=l||1.5;c.stroke(p)}}
function risco(p,cor,l){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=cor;c.lineWidth=l;c.stroke()}
function olho(x,y,r,bravo){oval(x,y,r,r*1.12,'#fff',.9);oval(x+r*.25,y+r*.1,r*.55,r*.65,'#1d0f0a',0);oval(x+r*.45,y-r*.25,r*.2,r*.2,'#fff',0);if(bravo)risco([x-r-1,y-r-1.5,x+r,y-r*.45],TINTA,1.5)}
const grad=(x,y0,y1,a,b)=>{const q=x.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
const mod=(a,b)=>((a%b)+b)%b;

/* ---------- personagens ---------- */
// capivara: âncora nos pés. pose: anda0-7, parada, pisca, sobe, cai, sentada
function capivara(pose){return quadro('capi_'+pose,66,62,30,54,()=>{
 const anda=pose.startsWith('anda'),f=anda?+pose.slice(4)/8*TAU:0,ar=pose==='sobe'||pose==='cai',senta=pose==='sentada';
 const bob=anda?-Math.abs(Math.sin(f))*1.6:pose==='pisca'?.4:0;
 const perna=(x,fase,cor)=>{if(senta)return;let dx=0,dy=0;if(anda){dx=Math.sin(f+fase)*5;dy=-Math.max(0,Math.cos(f+fase))*4}
  if(pose==='sobe'){dx=x<0?-5:5;dy=-3}if(pose==='cai'){dx=x<0?-2:3;dy=-1}
  c.beginPath();c.moveTo(x,-9+bob);c.lineTo(x+dx,-3+dy);c.strokeStyle=TINTA;c.lineWidth=8.8;c.stroke();c.strokeStyle=cor;c.lineWidth=6;c.stroke();oval(x+dx+1.6,-2.4+dy,4,2.4,'#5b3018',1.2)};
 perna(-9,Math.PI,'#8c5328');perna(7,0,'#8c5328');
 c.save();c.translate(0,bob+(senta?5:0));if(ar)c.rotate(pose==='sobe'?-.14:.1);
 curva('M-19,-14C-21,-28 -8,-31 3,-28C13,-26 17,-20 16,-13C15,-6 6,-5 -4,-5C-14,-5 -18,-8 -19,-14Z','#b9763d',1.7);
 curva('M-12,-7C-4,-13 8,-13 13,-10C10,-5 2,-5 -4,-5C-8,-5 -11,-6 -12,-7Z','#dca467',0);
 curva('M-16,-22C-10,-28 0,-28 6,-25C-2,-24 -10,-22 -16,-18Z','#cd8a4c',0);
 // cabeça quadradona de capivara
 oval(5,-38,3.6,4,'#8c5328',1.5,-.3);oval(5.3,-37.6,1.7,2,'#e9a08a',0,-.3);
 curva('M2,-31C2,-39 9,-40 15,-39C23,-38 28,-33 28,-27C28,-21 23,-19 16,-19C8,-19 2,-22 2,-31Z','#b9763d',1.7);
 curva('M17,-34C24,-35 28,-31 28,-27C28,-22 24,-20 18,-20C16,-24 16,-30 17,-34Z','#8c5328',1.3);
 oval(25,-30.5,1.5,1.9,TINTA,0,.4);risco([22,-22.5,26,-23.5],TINTA,1.1);
 if(pose==='pisca')risco([12,-32,16,-32],TINTA,1.6);else olho(14,-32,2.7);
 oval(11,-26,2.6,1.6,'#e9806e88',0);
 curva('M9,-41C11,-44 13,-44 14,-41','#8c5328',1.2);
 // lenço vermelho
 const v=anda?Math.sin(f*2)*2:ar?-3:0;
 curva(`M5,-21C0,-20 -6,${-23+v} -11,${-20+v}C-7,${-18+v} -6,${-15+v} -9,${-13+v}C-3,-13 2,-16 7,-18Z`,'#e63b36',1.4);
 curva('M2,-23C8,-20 15,-19 20,-20C17,-15 13,-12 9,-11C7,-15 4,-19 2,-23Z','#e63b36',1.4);
 oval(9,-17,1,1,'#fff',0);oval(13,-18,1,1,'#fff',0);
 c.restore();
 perna(-13,0,'#a8682f');perna(11,Math.PI,'#a8682f');
})}
function capi(x,y,d,walk,vy,sent){
 const pose=sent?'sentada':vy<-.5?'sobe':vy>1?'cai':walk?'anda'+(T/3|0)%8:T%190>180?'pisca':'parada';
 por(capivara(pose),x,y,d);
}
function paoQ(chave){return quadro('pao'+chave,24,22,12,11,()=>{
 curva('M-8.5,1C-10,-5 -5,-8 0,-8C6,-9 10,-4 9,1C10,6 4,8 0,8C-5,8 -9,6 -8.5,1Z','#f2b648',1.5);
 curva('M-7,2C-4,7 5,7 8,2C7,6 3,7 0,7C-3,7 -6,6 -7,2Z','#d98e2b',0);
 oval(-3,-3.5,3.6,2.3,'#ffe18f',0,-.5);oval(-4,-4,1.3,.8,'#fffbe6',0,-.5);
 oval(3,1,1.6,1.1,'#c77a22',0);oval(-2,3,1,.8,'#c77a22',0);oval(4,-4,.9,.7,'#c77a22',0);
})}
function pao(x,y){
 y+=Math.sin(T/10+x)*2;
 if(!leve){g.fillStyle='rgba(255,232,140,.28)';g.beginPath();g.arc(x,y,12+Math.sin(T/8+x),0,TAU);g.fill()}
 por(paoQ(''),x,y);
 const t=mod(T+x*3,70);if(!leve&&t<16)brilho(x+6,y-6,Math.sin(t/16*3.14)*4);
}
function brilho(x,y,r,cor='#fff'){if(r<=0)return;g.fillStyle=cor;g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fill()}
function tucanoQ(n){return quadro('tuc'+n,100,66,44,34,()=>{
 const asa=Math.sin(n/6*TAU);
 curva('M-20,4L-36,0C-34,6 -35,9 -38,12C-30,13 -24,11 -18,10Z','#231b2e',1.5);
 curva('M-22,7C-22,-6 -4,-8 10,-6C10,-16 20,-18 25,-12C30,-6 27,4 20,10C10,18 -20,19 -22,7Z','#2b2238',1.8);
 curva('M12,-2C18,-2 24,-4 26,-3C26,6 20,11 12,12C8,8 8,2 12,-2Z','#fff6dd',1.3);
 curva('M-16,13C-6,17 6,15 12,12C6,18 -10,19 -16,13Z','#e8403a',0);
 curva('M23,-14C36,-18 48,-12 52,-2C49,-1 48,0 47,3C42,-3 33,-3 25,-3Z','#ffa126',1.6);
 curva('M43,-12C48,-9 51,-6 52,-2C49,-1 48,0 47,3C45,-1 43,-4 40,-5Z','#e8403a',1.2);
 risco([26,-8,43,-7],'#c96a12',1.2);
 oval(19,-10,4.2,4.2,'#46c9ee',1.1);olho(19.5,-10,2.5);
 // asa que bate
 c.save();c.translate(-2,0);c.rotate(-asa*.55);const s=asa*.9+.1;
 curva(`M8,0C2,${-4-s*14} -12,${-6-s*18} -24,${-s*20}C-18,${2-s*10} -18,${4-s*8} -14,${6-s*6}C-6,9 4,7 8,0Z`,'#453a5c',1.6);
 risco([-4,1,-15,2-s*13],'#6e5f8e',1.4);c.restore();
 risco([0,16,2,20,7,20],'#ffa126',2.4);
})}
function toucan(x,y){por(tucanoQ(T/4%6|0),x,y)}
function sapoQ(pulando){return quadro('sapo'+pulando,40,34,20,27,()=>{
 if(pulando){risco([-7,-5,-12,2,-15,3],TINTA,5);risco([-7,-5,-12,2,-15,3],'#2f9e4f',2.6);risco([7,-5,11,1,15,2],TINTA,5);risco([7,-5,11,1,15,2],'#2f9e4f',2.6)}
 else{oval(-9,-4,6,4.5,'#2f9e4f',1.4,.4);oval(9,-4,6,4.5,'#2f9e4f',1.4,-.4);oval(-11,-.8,5,1.8,'#2f9e4f',1.1);oval(11,-.8,5,1.8,'#2f9e4f',1.1)}
 curva('M-11,-7C-11,-16 -6,-17 0,-17C6,-17 11,-16 11,-7C11,-1 6,0 0,0C-6,0 -11,-1 -11,-7Z','#45c263',1.6);
 oval(0,-5,7,4.5,'#e8f59a',0);
 oval(-6,-17,4.6,4.6,'#45c263',1.4);oval(6,-17,4.6,4.6,'#45c263',1.4);olho(-6,-17,2.8);olho(6,-17,2.8);
 curva('M-7,-10C-3,-6 3,-6 7,-10','',1.4);oval(-8,-10,1.8,1.2,'#ff8a80aa',0);oval(8,-10,1.8,1.2,'#ff8a80aa',0);
 oval(-5,-14,1,1,'#2f9e4f',0);oval(2,-13,.8,.8,'#2f9e4f',0);
})}
function abelhaQ(n){return quadro('abe'+n,40,36,20,30,()=>{
 const a=n?-.35:.35;
 oval(-4,-21+(n?2:0),5,7.5,'#e6fbffdd',1.1,-.5+a);
 forma([-11,-11,-16,-10,-11,-7],'#3b1f14',1);
 oval(0,-10,12,8,'#ffd32e',1.6);
 c.save();c.beginPath();c.ellipse(0,-10,11.2,7.2,0,0,TAU);c.clip();c.fillStyle=TINTA;c.fillRect(-6,-19,3.6,18);c.fillRect(0,-19,3.6,18);c.restore();
 oval(9,-11,6,6,'#ffdf5a',1.4);olho(10.5,-12,2.4,1);risco([8,-16,9,-20],TINTA,1.1);risco([11,-16,14,-19],TINTA,1.1);oval(9,-20,1.2,1.2,TINTA,0);oval(14,-19,1.2,1.2,TINTA,0);
 oval(2,-19+(n?1:-1),5,8,'#f4feffee',1.1,.5+a);
})}
function morcegoQ(n){return quadro('mor'+n,48,38,24,29,()=>{
 const s=[-7,-2,5,-2][n];
 for(const d of [-1,1]){c.save();c.scale(d,1);curva(`M3,-15C8,${-18+s} 14,${-22+s} 21,${-16+s}C18,${-14+s} 19,${-10+s} 17,${-9+s}C15,${-11+s} 13,${-10+s} 12,-8C10,-10 7,-10 5,-9Z`,'#7a4a9e',1.4);c.restore()}
 forma([-6,-17,-6,-25,-1,-19],'#4f2b6b',1.3);forma([6,-17,6,-25,1,-19],'#4f2b6b',1.3);
 oval(0,-13,7.5,7,'#5b337b',1.6);olho(-2.8,-14,2);olho(2.8,-14,2);
 curva('M-3,-10C-1,-8 1,-8 3,-10','#2a0f22',.9);forma([-2,-9.4,-1,-7,0,-9],'#fff',.6);forma([1,-9,2,-7,3,-9.6],'#fff',.6);
})}
function piranhaQ(n){return quadro('pir'+n,42,30,20,15,()=>{
 const r=n?3:-3; // nada para a esquerda
 forma([10,0,18,-8+r,16,0,18,8+r],'#5d7397',1.4);
 forma([-2,-8,3,-13,8,-7],'#5d7397',1.3);
 curva('M-14,0C-12,-8 -3,-10 4,-9C10,-8 13,-3 13,0C12,6 6,9 -2,9C-9,9 -13,5 -14,0Z','#8ea6c6',1.6);
 curva('M-13,2C-7,4 4,3 12,1C11,6 6,8.4 -2,8.4C-8,8.4 -12,6 -13,2Z','#ee5a42',0);
 curva('M-14,1L-4,2L-10,7Z','#5a1420',1.2);
 forma([-13,1.3,-11.5,4,-10,1.6,-8.5,4.2,-7,1.8,-5.5,3.8,-4,2],'#fff',.6);
 olho(-7,-3,2.8,1);curva('M2,-3C4,0 4,3 2,5','',1.1);
})}
// capanga do Ratão: ratinho num disco voador
function droneQ(n){return quadro('dro'+n,40,44,20,24,()=>{
 curva('M-6,8L-9,17L-3,9Z','#ffb52a',0);curva('M6,8L9,17L3,9Z','#ffb52a',0);if(n)oval(0,13,2.5,4,'#ffe66b',0);
 oval(0,-5,9,11,'#a8e6ff99',1.3);
 oval(-4.5,-11,3.4,3.4,'#9aa0b4',1.1);oval(4.5,-11,3.4,3.4,'#9aa0b4',1.1);oval(0,-6,6,5.5,'#aab0c4',1.1);olho(-2.3,-7,1.8,1);olho(2.3,-7,1.8);oval(0,-3,1.3,1,'#f48fa8',0);
 oval(0,3,15,6.5,'#d8383f',1.6);oval(0,1,11,2.5,'#ff7a5c',0);
 for(let i=-1;i<2;i++)oval(i*8,5,1.7,1.7,(i+n)&1?'#ffe66b':'#fff',.8);
})}
// Ratão, o ladrão espacial (chefe): âncora no centro
function rataoQ(n,dano,bravo){return quadro('rat'+n+dano+bravo,132,108,66,52,()=>{
 const pele=dano?'#eceef6':bravo?'#b07f8a':'#9ba1b6';
 curva('M20,8C40,0 46,-14 40,-24C50,-20 52,4 24,16Z','#f4a6b8',1.6);
 for(const d of [-1,1]){oval(d*27,-30,13,14,pele,2);oval(d*27,-29,7,8,'#f4a6b8',1.2)}
 curva('M-25,-6C-27,-32 -12,-38 0,-38C12,-38 27,-32 25,-6C22,10 12,18 0,18C-12,18 -22,10 -25,-6Z',pele,2);
 oval(0,5,15,11,'#c9cdda',0);
 olho(-9,-13,6,1);c.save();c.scale(-1,1);olho(-9,-13,6,1);c.restore();
 oval(0,-2,5,3.8,'#f48fa8',1.4);
 for(const d of [-1,1]){risco([d*6,0,d*27,-5],TINTA,.9);risco([d*6,3,d*27,4],TINTA,.9)}
 curva(bravo?'M-11,7C-4,2 4,2 11,7C6,15 -6,15 -11,7Z':'M-11,5C-4,9 4,9 11,5C7,14 -7,14 -11,5Z','#5a1420',1.4);
 forma([-5,6.2,-.8,7,-1.2,11.5,-4.6,11],'#fff',.9);forma([.8,7,5,6.2,4.6,11,1.2,11.5],'#fff',.9);
 // coroa de latão e disco
 forma([-11,-36,-12,-46,-5,-41,0,-49,5,-41,12,-46,11,-36],'#ffc93d',1.6);oval(0,-41,2,2,'#e8403a',.8);
 curva('M-55,24C-55,14 -30,12 0,12C30,12 55,14 55,24C50,36 30,40 0,40C-30,40 -50,36 -55,24Z','#8089a8',2);
 curva('M-50,19C-30,13 30,13 50,19C30,25 -30,25 -50,19Z','#aab3d0',1.2);
 for(let i=0;i<5;i++)oval(-36+i*18,30,4,4,(i+n)&1?'#ffe66b':'#ff5c5c',1.2);
 for(const d of [-1,1]){oval(d*25,14,6,5,pele,1.6)}
 curva('M-18,39L-10,47L10,47L18,39Z','#5a5f78',1.6);
})}
function ratazana(){ // trator-ratazana que persegue na fase 11
 const x=rato,n=(T/4|0)%4,b=Math.sin(T/3)*1.5;
 const q=quadro('trat'+n,160,132,100,122,()=>{
  const roda=(rx,ry,r)=>{oval(rx,ry,r,r,'#2d2a33',2);for(let i=0;i<10;i++){const a=(i+n/4)/10*TAU;oval(rx+Math.cos(a)*r,ry+Math.sin(a)*r,2.2,2.2,'#2d2a33',1)}oval(rx,ry,r*.5,r*.5,'#ffc93d',1.6);const a=n/4*TAU/3;risco([rx-Math.cos(a)*r*.45,ry-Math.sin(a)*r*.45,rx+Math.cos(a)*r*.45,ry+Math.sin(a)*r*.45],TINTA,1.6)};
  caixa(-84,-62,70,40,9,'#d8383f',2);caixa(-78,-55,38,7,3,'#ff7a5c',0);caixa(-86,-84,9,26,3,'#5a5f78',1.6);
  for(let i=0;i<3;i++)oval(-82-i*5-n,-90-i*7,4+i*1.6,4+i*1.6,'#c9cdda88',0);
  // ratazana
  for(const d of [-20,12]){oval(-30+d,-98,9,11,'#9ba1b6',1.8);oval(-30+d,-97,5,6,'#f4a6b8',1)}
  curva('M-52,-60C-58,-84 -48,-96 -34,-96C-20,-96 -10,-88 6,-74C-2,-64 -12,-60 -24,-58Z','#9ba1b6',2);
  olho(-32,-80,4.6,1);olho(-19,-80,4.2,1);oval(6,-74,4,3.5,'#f48fa8',1.3);
  curva('M-22,-68C-14,-64 -6,-66 0,-70C-4,-58 -16,-58 -22,-68Z','#5a1420',1.3);forma([-14,-66,-10,-65.6,-11,-60],'#fff',.8);forma([-9,-65.8,-5,-67,-7,-61],'#fff',.8);
  // moedor na frente
  caixa(-12,-52,20,40,4,'#8089a8',2);for(let i=0;i<5;i++){const s=(n+i)%3*3;forma([8,-50+i*8,17+s,-47+i*8,8,-44+i*8],'#e6e9f2',1.2)}
  roda(-70,-17,17);roda(-24,-13,13);
 });
 por(q,x,GY+b*.4);
}

/* ---------- cenário ---------- */
const BIOMA=[
 {ceu:['#1f74e0','#aee4ff'],longe:'#86b6d8',perto:'#4f9a52',chao:['#7a4526','#4cbb3a'],enfeite:'ipe',sol:'#fff2a8'},null,
 {ceu:['#c2416a','#ffb566'],longe:'#a9567a',perto:'#6d3550',chao:['#6b3626','#8fae3a'],enfeite:'coqueiro',sol:'#ffd96b'},
 {ceu:['#2f5f70','#8fc0bc'],longe:'#4d8578',perto:'#27604c',chao:['#43372a','#3fa34a'],enfeite:'junco',nublado:1},
 {ceu:['#120c22','#3a2a5c'],longe:'#2a2048',perto:'#3d2f63',chao:['#2c2336','#77629a'],enfeite:'cristal',caverna:1},
 {ceu:['#5f9fe0','#e3f4ff'],longe:'#9db8da',perto:'#6f8fb8',chao:['#5b7b9b','#f2fbff'],enfeite:'pinheiro',neve:1,sol:'#fffbe0'},
 {ceu:['#e57b35','#ffd57a'],longe:'#c8743f',perto:'#a14f2c',chao:['#8f5a2a','#e0ab52'],enfeite:'mandacaru',sol:'#fff0b0'},null,
 {ceu:['#4b3aa8','#b39bea'],longe:'#6f5fc0',perto:'#453a92',chao:['#4a3226','#5cb847'],enfeite:'coqueiro',sol:'#ffe9c2'},null,
 {ceu:['#6e1f3c','#ee7a52'],longe:'#8d3346',perto:'#5d1f33',chao:['#472a1a','#9cb832'],enfeite:'cana',sol:'#ffc15c'},
 {ceu:['#2f3346','#7d8098'],longe:'#4a4e66',perto:'#343848',chao:['#2f3240','#d2ae3c'],enfeite:'chamine',nublado:1},
 {ceu:['#050c2e','#27468c'],longe:'#1c2c66',perto:'#24387c',chao:['#252c46','#7fd1ff'],enfeite:'torre',estrelas:1,lua:1}];
const LARG=960;
// faixa de morros que se repete sem emenda
function morros(chave,cor,alt,n,semente,enfeite,nevoa){
 let f=fundos[chave];if(f)return f;const h=alt+90,[t,x]=tela(LARG,h),antes=c;c=x;x.lineJoin=x.lineCap='round';
 const y=i=>{const a=i/LARG*TAU;return h-alt*(.55+.27*Math.sin(a*n+semente)+.18*Math.sin(a*(n*2+1)+semente*3))};
 x.beginPath();x.moveTo(0,h);for(let i=0;i<=LARG;i+=8)x.lineTo(i,y(i));x.lineTo(LARG,h);x.closePath();x.fillStyle=cor;x.fill();
 x.save();x.clip();x.fillStyle='rgba(255,255,255,.12)';x.translate(0,0);x.beginPath();for(let i=0;i<=LARG;i+=8)x.lineTo(i,y(i));for(let i=LARG;i>=0;i-=8)x.lineTo(i,y(i)+11);x.fill();
 x.fillStyle=grad(x,h-alt*.7,h,'rgba(0,0,0,0)','rgba(0,0,0,.28)');x.fillRect(0,0,LARG,h);x.restore();
 if(enfeite)for(let i=0;i<9;i++){const px=40+i*104+((i*47)%36);enfeitar(enfeite,px,y(px)+5,.75+((i*7)%4)*.12,i)}
 // névoa: o enfeite de fundo fica apagado para não se confundir com o que está no caminho
 if(enfeite&&nevoa){x.globalCompositeOperation='source-atop';x.globalAlpha=.42;x.fillStyle=nevoa;x.fillRect(0,0,LARG,h)}
 c=antes;return fundos[chave]={t,w:LARG,h};
}
function enfeitar(tipo,x,y,e,i){c.save();c.translate(x,y);c.scale(e,e);
 const tronco=(h,cor)=>caixa(-3,-h,6,h+4,3,cor,1.3);
 if(tipo==='ipe'){tronco(30,'#7a4a2a');const cor=['#ffd12e','#ff7fb4','#ffd12e'][i%3];for(const [a,b,r] of [[-11,-32,11],[11,-32,11],[0,-43,13],[0,-31,11]])oval(a,b,r,r*.85,cor,1.3);for(let j=0;j<7;j++)oval(-12+j*4,-38+(j*5)%11,1.4,1.4,'#fff8',0)}
 else if(tipo==='coqueiro'){curva('M-3,4C-2,-18 2,-34 8,-46L13,-44C7,-30 4,-14 4,4Z','#8a5a32',1.3);for(const [a,b] of [[-20,-40],[-12,-60],[14,-64],[30,-48],[24,-32]])curva(`M10,-46Q${(10+a)/2},${b-8} ${a},${b}Q${(10+a)/2},${b+4} 10,-46Z`,'#2f9e4f',1.2);oval(8,-44,3,3,'#a8682f',1);oval(13,-43,3,3,'#a8682f',1)}
 else if(tipo==='pinheiro'){tronco(10,'#6b4a3a');for(let j=0;j<3;j++){const b=-8-j*13,w=18-j*4;forma([-w,b,0,b-22,w,b],'#2f6e6a',1.3);forma([-w*.4,b-13,0,b-22,w*.4,b-13,0,b-10],'#f4fbff',0)}}
 else if(tipo==='mandacaru'){caixa(-4.5,-40,9,44,4.5,'#4f8a3c',1.4);caixa(-16,-30,8,18,4,'#4f8a3c',1.4);caixa(-12,-19,10,7,3,'#4f8a3c',0);caixa(8,-36,8,16,4,'#4f8a3c',1.4);caixa(2,-27,10,7,3,'#4f8a3c',0);risco([0,-37,0,-2],'#76b85a',1);oval(0,-41,3,2.5,'#ff6f91',1)}
 else if(tipo==='junco'){for(let j=-3;j<=3;j++){risco([j*4,4,j*5.5,-20-((j*j*7)%14)],'#2f8a55',2.2);if(j&1)caixa(j*5.5-2,-28-((j*j*7)%14),4,10,2,'#8a5a32',1)}}
 else if(tipo==='cana'){for(let j=-2;j<=2;j++){const h=34+((j*j*11)%16);risco([j*7,4,j*8,-h],'#8fae3a',4);for(let k=10;k<h;k+=10)risco([j*7.5-2,-k,j*7.5+2,-k],'#5d6f22',1.4);risco([j*8,-h,j*8+12,-h+6],'#b8d152',2);risco([j*8,-h,j*8-12,-h+2],'#b8d152',2)}}
 else if(tipo==='cristal'){const cor=['#8ff0ff','#d59bff','#8fffc4'][i%3];forma([-10,4,-7,-18,-2,4],cor,1.2);forma([-4,4,2,-30,8,4],cor,1.2);forma([6,4,12,-13,14,4],cor,1.2);risco([2,-26,4,0],'#fff9',1.2)}
 else if(tipo==='chamine'){caixa(-9,-46,18,50,2,'#8b5a55',1.4);caixa(-12,-50,24,7,2,'#a96f62',1.4);for(let j=0;j<3;j++)oval(5+j*9,-60-j*9,7+j*2,6+j*2,'#c9cdda66',0);caixa(12,-20,26,24,2,'#6b6f88',1.4);for(let j=0;j<2;j++)caixa(16+j*11,-14,6,7,1,'#ffd96b',.8)}
 else if(tipo==='torre'){risco([-10,4,-3,-58],'#9fb4e8',2);risco([10,4,3,-58],'#9fb4e8',2);for(let k=0;k<52;k+=12)risco([-9+k*.11,-k,8-k*.1,-k-12],'#9fb4e8',1.2);if(i%3===0){curva('M22,4V-34C22,-46 28,-54 30,-56C32,-54 38,-46 38,-34V4Z','#e9edf7',1.4);oval(30,-34,4,4,'#46c9ee',1.2);forma([22,-8,15,5,22,4],'#d8383f',1.2);forma([38,-8,45,5,38,4],'#d8383f',1.2)}else oval(0,-61,3,3,'#ff5c5c',1)}
 c.restore();
}
// copia 1 para 1 em pixels do aparelho: sem reamostrar, muito mais leve
function faixa(f,desl,base){const m=g.getTransform(),px=Math.round(m.e-mod(desl,f.w)*m.a),py=Math.round(m.f+(base-f.h)*m.d);g.save();g.setTransform(1,0,0,1,0,0);
 for(let i=px;i<cv.width;i+=f.t.width-1)g.drawImage(f.t,i,py);g.restore()}
// o céu é o fundo CSS do canvas (o navegador pinta sem custo por quadro)
let ceuAtual='';
function ceu(a,b,fim=GY){const k=a+' 0,'+b+' '+Math.round((OY+fim)/VH*100)+'%';
 if(k!==ceuAtual){ceuAtual=k;cv.style.background='linear-gradient(180deg,'+k+')'}
 g.clearRect(0,-OY,W,VH)}
function nuvemQ(n){return quadro('nuv'+n,84,40,8,8,()=>{
 const p='M6,24C-4,24 -3,11 9,12C9,2 27,-3 34,6C40,-1 56,1 56,11C68,9 74,23 62,24Z';
 curva(p,n?'#9aa6b8':'#ffffff',0);c.save();c.clip(new Path2D(p));c.fillStyle=n?'#7d889c':'#d6ecff';c.fillRect(-6,18,90,12);c.restore();
})}
function estrelas(vel,n){for(let i=0;i<n;i++){const s=1+i%3,x=mod(i*97-T*s*vel,W),y=(i*61+(i*i%37)*7)%VH-OY;if(s===3&&!leve)brilho(x,y,2+Math.sin(T/20+i),'#ffe9b0');else{g.fillStyle=['#fff','#9cf','#fc9'][i%3];g.fillRect(x,y,s>1?1.4:.9,s>1?1.4:.9)}}}
function disco(x,y,r,cor){g.fillStyle=cor;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function enfeiteCeu(B){const sy=62-OY*.65,sx=W-92;
 if(B.sol){disco(sx,sy,30,'rgba(255,240,170,.22)');disco(sx,sy,21,B.sol)}
 if(B.lua){disco(sx,sy,18,'#f3f0d8');disco(sx-5,sy-3,4,'#d9d5b8');disco(sx+6,sy+5,3,'#d9d5b8')}
}

/* ---------- chão e objetos ---------- */
function terra(a,b,B){
 const fim=VH-OY,x0=Math.max(a,cam-30),x1=Math.min(b,cam+W+30);if(x1<=x0)return;
 g.fillStyle=B.chao[0];g.fillRect(x0,GY,x1-x0,fim-GY);
 g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x0,GY+26,x1-x0,fim-GY-26);
 for(let i=Math.floor(x0/29)*29;i<x1-8;i+=29){if(i<a+3)continue;const h=mod(i*7,31);
  g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.ellipse(i+6,GY+17+h%12,4.5,3,0,0,TAU);g.fill();
  if(OY>0||fim>GY+50)for(let y=GY+52+h;y<fim;y+=47){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(i+10+(y%13),y,6,4,0,0,TAU);g.fill()}}
 g.fillStyle=B.chao[1];g.fillRect(x0,GY,x1-x0,7);
 g.beginPath();for(let i=Math.floor(x0/11)*11;i<x1;i+=11){const p=Math.max(a,i),q=Math.min(b,i+11);if(q>p){g.moveTo(p,GY+6);g.quadraticCurveTo((p+q)/2,GY+13,q,GY+6)}}g.fill();
 g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x0,GY+1,x1-x0,1.6);
 g.fillStyle=TINTA;g.fillRect(x0,GY-.8,x1-x0,1.6);
 if(x0===a)g.fillRect(a,GY,1.6,fim-GY);if(x1===b)g.fillRect(b-1.6,GY,1.6,fim-GY);
}
function bloco(x,y,w,h,r,cor,l=1.5){c=g;g.lineJoin='round';caixa(x,y,w,h,r,cor,l)}
function novidades(L){
 c=g;
 for(const [a,b] of esteiras){bloco(a,GY-1,b-a,11,5,'#3a3f52');g.fillStyle='#ffd21f';for(let i=0;i<b-a-12;i+=18){const x=a+6+mod(i-T,b-a-12);forma([x+5,GY+1.5,x,GY+4.5,x+5,GY+7.5],'#ffd21f',0)}for(let x=a+7;x<b;x+=(b-a-14)/6)oval(x,GY+12,4,4,'#8089a8',1.2)}
 for(const x of molas){c=g;bloco(x-13,GY-2,26,3,1,'#5a5f78',1);risco([x-10,GY-1,x+9,GY-3,x-9,GY-5,x+9,GY-6.5],TINTA,3);risco([x-10,GY-1,x+9,GY-3,x-9,GY-5,x+9,GY-6.5],'#e6e9f2',1.4);bloco(x-16,GY-11,32,5,2.5,'#ff4d5e');oval(x,GY-9,3,1.2,'#fff',0)}
 for(const [a,b] of esp){for(let x=a;x<b-3;x+=9){forma([x,GY,x+4.5,GY-13,x+9,GY],'#cfd8e8',1.3);risco([x+4.5,GY-10,x+3,GY-2],'#fff',1.3)}}
 for(const m of movs){if(m.gone)continue;const sh=m.t0?Math.sin(T*2)*2:0,y=m.cy,x=m.cx;c=g;
  if(m.cr){risco([x+4+sh,y+3,x+4+sh,y-7],'#caa06a',1.6);risco([x+m.w-4+sh,y+3,x+m.w-4+sh,y-7],'#caa06a',1.6);bloco(x+sh,y,m.w,8,3,'#b57738');for(let i=14;i<m.w-4;i+=13)risco([x+sh+i,y+1,x+sh+i,y+7],'#5a3a22',1.4);risco([x+sh+3,y+2.5,x+sh+m.w-3,y+2.5],'#dfa763',1.2);if(m.t0)for(let i=0;i<3;i++)disco(x+10+i*14,y+12+(T+i*7)%14,1.4,'#b57738')}
  else if(m.dy){g.fillStyle='#8089a8';g.fillRect(x+m.w/2-2,y+10,4,VH-OY-y);for(let k=y+18;k<VH-OY;k+=12){g.fillStyle='#5a5f78';g.fillRect(x+m.w/2-4,k,8,3)}bloco(x,y,m.w,9,3,'#d5dbea');for(let i=5;i<m.w-8;i+=14)forma([x+i,y+7.5,x+i+5,y+2,x+i+10,y+2,x+i+5,y+7.5],'#ffc93d',0)}
  else{ // vitória-régia
   const cx=x+m.w/2,r=m.w/2+3;g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(cx,y+10,r+5+Math.sin(T/15)*2,4,0,0,TAU);g.fill();
   c=g;oval(cx,y+4,r,7,'#1d8a4a',1.6);oval(cx,y+2.5,r-3,4.4,'#35c46c',0);for(let i=-2;i<=2;i++)risco([cx,y+3,cx+i*r*.34,y+(Math.abs(i)>1?2:0)],'#1d8a4a',1);
   for(let i=0;i<5;i++){const a=Math.PI+i/4*Math.PI;oval(x+m.w-13+Math.cos(a)*4,y-1+Math.sin(a)*3,2.4,3.6,'#ff8ad0',1,a+1.57)}disco(x+m.w-13,y-1,2,'#ffe66b')}}
 for(const q of prensas){const y=pePrensa(q);c=g;bloco(q.x-6,-OY-4,12,y-30+OY+6,0,'#8089a8');g.fillStyle='#c5cbe0';g.fillRect(q.x-3,-OY,2.5,y-30+OY);
  bloco(q.x-q.w/2,y-30,q.w,30,6,'#aab2cc',2);for(let i=0;i<q.w-12;i+=12)forma([q.x-q.w/2+i+4,y-12,q.x-q.w/2+i+10,y-22,q.x-q.w/2+i+15,y-22,q.x-q.w/2+i+9,y-12],'#ffc93d',0);
  bloco(q.x-q.w/2,y-7,q.w,7,2,'#e8403a');disco(q.x-q.w/2+5,y-25,1.8,'#5a5f78');disco(q.x+q.w/2-5,y-25,1.8,'#5a5f78');disco(q.x,y-35,3,y>GY-60?'#ff4d5e':'#8fffc4')}
 for(const e of estal){if(e.y>=GY)continue;const sh=e.f&&T-e.f<=16?Math.sin(T*3)*2:0,x=e.x+sh,y=e.y;c=g;
  forma([x-10,y-7,x+10,y-7,x+6,y+4,x+3,y+4,x,y+21,x-3,y+6,x-6,y+4],'#a898c8',1.6);risco([x-5,y-4,x-1,y+12],'#e4dcf8',1.6)}
}
function plataforma(x,y,w,B){c=g;
 bloco(x,y,w,10,4,'#c8403a');g.fillStyle='rgba(255,255,255,.55)';for(let i=4;i<w-6;i+=12){g.fillRect(x+i,y+1,6,4);g.fillRect(x+i+6,y+5,6,4)}
 bloco(x,y,w,10,4,null);bloco(x+1,y-2,w-2,4,2,'#d99a55',1.2);
 risco([x+8,y+10,x+14,y+17],TINTA,2);risco([x+w-8,y+10,x+w-14,y+17],TINTA,2);
}
function bandeira(x,salvo){c=g;bloco(x-1,GY-60,3.4,60,1.5,'#f1e3c4',1.2);disco(x+.7,GY-62,3,'#ffc93d');
 const o=Math.sin(T/10+x)*2.5;g.beginPath();g.moveTo(x+2,GY-58);g.quadraticCurveTo(x+14,GY-62+o,x+26,GY-55+o);g.quadraticCurveTo(x+14,GY-50-o,x+2,GY-44);g.closePath();g.fillStyle=salvo?'#38d65a':'#e8403a';g.fill();g.strokeStyle=TINTA;g.lineWidth=1.4;g.stroke();
 if(salvo)por(paoQ(''),x+12,GY-52,1,.6)}
function padaria(){const fx=len-60,q=quadro('padaria',104,112,44,104,()=>{
 caixa(-27,-66,68,66,3,'#ffe3b0',2);caixa(-27,-12,68,12,0,'#d9a066',1.4);
 forma([-37,-64,7,-96,51,-64],'#c8453a',2);for(let i=-26;i<42;i+=11)curva(`M${i-5},-66q5.5,9 11,0`,'#a8332e',1);
 caixa(20,-92,9,16,1,'#a8332e',1.4);
 caixa(-21,-60,56,13,3,'#5a3a22',1.4);
 caixa(-4,-36,22,36,9,'#8a5a32',1.8);oval(13,-17,1.8,1.8,'#ffc93d',.8);risco([7,-34,7,-2],'#6b3f22',1.2);
 for(const x of [-21,23]){caixa(x,-40,14,17,5,'#9fe0ff',1.5);risco([x+7,-39,x+7,-24],TINTA,1.2);risco([x+1,-31,x+13,-31],TINTA,1.2);caixa(x-2,-23,18,4,1,'#8a5a32',1.1)}
 oval(-14,-25,4,3,'#f2b648',1);oval(30,-25,4,3,'#f2b648',1);
});
 por(q,fx,GY);txt('PADARIA',fx+7,GY-50,10,'#ffe66b');
 if(!leve)for(let i=0;i<3;i++){const t=mod(T+i*30,90);disco(fx+24.5+Math.sin(t/12)*4,GY-96-t*.35,3+t*.05,`rgba(255,255,255,${.5-t/190})`)}
}
function clima(L,B){
 const vh=VH;
 if(L.rain){g.strokeStyle='rgba(215,240,255,.6)';g.lineWidth=1.1;g.beginPath();for(let i=0,n=vh/(leve?14:5)|0;i<n;i++){const y=(i*61+T*7)%vh-OY,x=mod(i*89-T*2,W);g.moveTo(x,y);g.lineTo(x-2,y+9)}g.stroke()}
 if(B.neve)for(let i=0,n=vh/(leve?28:8)|0;i<n;i++)disco(mod(i*89-T*.6+Math.sin(T/30+i)*9,W),(i*61+T*(.6+i%3*.3))%vh-OY,1+i%3*.5,'#ffffffcc');
 if(!leve&&B.enfeite==='ipe'||!leve&&B.enfeite==='cana')for(let i=0;i<6;i++){const x=mod(i*137-T*.9-cam*.6,W+40)-20,y=80+mod(i*53+T*.5,130);g.fillStyle=B.enfeite==='ipe'?(i&1?'#ffd12e':'#ff9cc6'):'#c6d86a';g.beginPath();g.ellipse(x,y,3,1.6,T/15+i,0,TAU);g.fill()}
 if(L.wind&&T%300>140){const forte=T%300>170;g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.lineCap='round';g.beginPath();for(let i=0;i<9;i++){const x=W-((T*(forte?9:3)+i*173)%(W+80)),y=40+i*21;g.moveTo(x,y);g.quadraticCurveTo(x+17,y-3,x+(forte?34:12),y)}g.stroke()}
 if(L.wind&&T%300>140&&T%300<=170)txt('◀ LÁ VEM O VENTO',W/2,60,14,'#ffd96b');
 if(L.dark){const x=P.x-cam,y=P.y-22,r=g.createRadialGradient(x,y,50,x,y,190);r.addColorStop(0,'rgba(5,2,14,0)');r.addColorStop(1,'rgba(5,2,14,.9)');g.fillStyle=r;g.fillRect(0,-OY,W,VH);
  for(const f of foes)if(f.t==='morcego'){const fx=f.x-cam,fy=(f.yy||f.y)-14;disco(fx-2.8,fy,1.6,'#ff6b6b');disco(fx+2.8,fy,1.6,'#ff6b6b')}
  for(const e of estal)if(e.y<GY)brilho(e.x-cam,e.y+18,3,'#e4dcf8')}
}
function drawRun(){
 const L=LEVELS[level],B=BIOMA[level];
 if(fundos.nivel!==level)fundos={nivel:level};
 ceu(B.ceu[0],B.ceu[1]);
 if(B.estrelas||B.caverna)estrelas(.02,B.caverna?18:60);
 enfeiteCeu(B);
 if(!B.caverna){const n=B.nublado?1:0,q=nuvemQ(n);for(let i=0;i<(emPe?9:5);i++)por(q,mod(i*157-cam*.12-T*.08,W+160)-90,18+(i*53)%90-(emPe?OY*.75*((i%3)/2):0),1,.7+(i%3)*.2)}
 faixa(morros('l'+level,B.longe,95,3,level),cam*.18,GY+4);
 faixa(morros('p'+level,B.perto,54,5,level*2+1,B.enfeite,B.ceu[1]),cam*.45,GY+4);
 if(B.caverna){c=g;const d=mod(cam*.6,62);for(let x=-d,i=Math.floor(cam*.6/62);x<W+62;x+=62,i++)forma([x-26,-OY-2,x+26,-OY-2,x+4,-OY+26+mod(i*23,34),x-3,-OY+22+mod(i*23,30)],'#2a2048',1.6)}
 g.save();g.translate(-cam,0);
 // buracos: água ou abismo
 for(const [a,b] of holes){if(b<cam-10||a>cam+W+10)continue;
  if(L.rain){g.fillStyle='#2a8fb8';g.fillRect(a,GY+18,b-a,VH-OY-GY);g.fillStyle='#8fe0f5';for(let x=a;x<b-8;x+=16)g.fillRect(x+4+Math.sin(T/20+x)*3,GY+19,9,2)}
  else{g.fillStyle=grad(g,GY,GY+60,'rgba(0,0,0,0)','rgba(8,2,10,.8)');g.fillRect(a,GY,b-a,VH-OY-GY)}}
 let x=-200;for(const [a,b] of [...holes].sort((p,q)=>p[0]-q[0]).concat([[len+200,len+200]])){terra(x,a,B);x=b}
 novidades(L);
 for(const [px,py,w] of plats)if(px+w>cam-20&&px<cam+W+20)plataforma(px,py,w,B);
 for(let m=850;m<len-200;m+=850){const q=chaoFirme(m);bandeira(q,checkpoint>=q)}
 padaria();
 for(const i of items)if(i.x>cam-20&&i.x<cam+W+20)pao(i.x,i.y);
 for(const f of foes){if(f.x<cam-40||f.x>cam+W+40)continue;const y=f.yy||f.y,d=f.v<0?-1:1;
  if(f.t==='sapo'){const alto=f.y-y>5;if(!alto){g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(f.x,f.y+1,13,2.5,0,0,TAU);g.fill()}por(sapoQ(alto?1:0),f.x,y)}
  else if(f.t==='morcego')por(morcegoQ((T/5|0)%4),f.x,y);
  else por(abelhaQ((T/3|0)%2),f.x,y,d)}
 for(const s of shots)pacoca(s.x,s.y,s.vx);
 if(P.on&&!P.pl){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(P.x+P.dir*2,P.y+1,19,3,0,0,TAU);g.fill()}
 if(P.inv%10<5)capi(P.x,P.y,P.dir,P.on&&P.vx,P.on?0:P.vy);
 if(!leve&&P.on&&P.vx&&!L.ice)for(let i=0;i<3;i++){const t=mod(T+i*7,21);disco(P.x-P.dir*(14+t),P.y-2-t*.2,3-t/9,'rgba(255,240,210,.55)')}
 if(L.ice&&P.on&&Math.abs(P.vx)>.3)for(let i=0;i<3;i++)brilho(P.x-P.dir*(14+mod(T*2+i*9,24)),P.y-2-i*2,2.4);
 if(L.chase)ratazana();
 pipocas();
 g.restore();
 clima(L,B);
 if(L.chase&&rato+18<cam&&T%24<16)txt('⚠ '+Math.max(1,Math.round((P.x-rato)/10))+'m',8,GY-60,15,'#ff8f8f','left');
}
function pacoca(x,y,vx){c=g;g.save();g.translate(x,y);g.rotate(T*.3*Math.sign(vx||1));bloco(-4.5,-3.5,9,7,2.5,'#c98a45',1.2);disco(-1,-1,1,'#f0c686');disco(2,1,.8,'#8b4a1b');g.restore()}
function pipocas(){for(const p of pops){const y=p.y-(40-p.l)/2;if(!leve&&p.l>24){const r=(40-p.l)*1.2+4;for(let i=0;i<6;i++){const a=i/6*TAU;brilho(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,(p.l-24)/4,'#fff3b0')}}txt(p.t,p.x,y,13,p.t==='SALVO!'?'#8fffa8':'#fff')}}
function drawSpace(){
 const L=LEVELS[level];
 if(fundos.nivel!==level)fundos={nivel:level};
 if(L.river){
  ceu('#4fb0dc','#c8f0f5',30);
  g.fillStyle=grad(g,30,H,'#1b93a0','#07465a');g.fillRect(0,30,W,VH-OY-30);
  faixa(morros('rio','#0c5f66',80,4,2,'junco','#1b93a0'),T*.5,H-4);
  if(!leve){g.fillStyle='rgba(190,245,255,.09)';for(let i=0;i<5;i++){const x=mod(i*113-T*.3,W+100)-50;g.beginPath();g.moveTo(x,30);g.lineTo(x+22,30);g.lineTo(x-20,H);g.lineTo(x-62,H);g.fill()}}
  for(let i=0;i<18;i++){const x=mod(i*61-T*1.6,W+40)-20,a=30+(i%3)*9,o=Math.sin(T/20+i)*5;g.strokeStyle=i&1?'#189058':'#1fae68';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x,H-6);g.quadraticCurveTo(x+o,H-a/2,x-o,H-a);g.stroke();
   g.strokeStyle='rgba(220,250,255,.6)';g.lineWidth=1;g.beginPath();g.arc(mod(i*131-T*.8,W),H-((T*.9+i*47)%(H-34)),2+i%2,0,TAU);g.stroke()}
  g.fillStyle='#e8fdff';for(let i=0;i<14;i++){const x=mod(i*83-T*1.2,W);g.beginPath();g.ellipse(x,30+Math.sin(T/18+i)*2,15,2,0,0,TAU);g.fill()}
  g.fillStyle='#a57c46';g.fillRect(0,H-9,W,VH-OY-H+9);g.fillStyle='#c79c5e';g.fillRect(0,H-9,W,3);for(let i=0;i<20;i++){g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(mod(i*71-T*1.9,W+20)-10,H+4+(i*29)%50,5,3,0,0,TAU);g.fill()}
 }else if(L.storm){
  ceu('#141a33','#4a5478',H);
  for(const [y,v,e] of [[40,.6,1.5],[30,1.1,1.1],[190,.4,1.3]])for(let i=0;i<5;i++)por(nuvemQ(1),mod(i*151-T*v+y,W+160)-90,y+(i*13)%22-(y<100?OY*.3:0),1,e);
  faixa(morros('temp','#20284a',60,5,5,'pinheiro','#4a5478'),T*.8,H+6);g.fillStyle='#20284a';g.fillRect(0,H+5,W,VH-OY-H);
  g.strokeStyle='rgba(170,200,255,.55)';g.lineWidth=1.1;g.beginPath();for(let i=0,n=VH/(leve?14:5)|0;i<n;i++){const x=mod(i*89-T*4,W),y=(i*61+T*8)%VH-OY;g.moveTo(x,y);g.lineTo(x-4,y+10)}g.stroke();
 }else{
  ceu('#04020d','#22103f',H);estrelas(.7,VH/(leve?9:4)|0);
  const px=mod(300-T*.12,W+200)-100;disco(px,66,26,'#7b4fc0');disco(px-7,60,8,'#9a6ddc');disco(px+9,76,5,'#5d379c');g.strokeStyle='#e9c46a';g.lineWidth=2.5;g.beginPath();g.ellipse(px,66,42,9,-.25,0,TAU);g.stroke();
  // lua de queijo
  const qx=mod(700-T*.25,W+300)-60;disco(qx,185,14,'#ffd45c');disco(qx-4,181,3.5,'#dfa62e');disco(qx+5,190,2.5,'#dfa62e');disco(qx+4,179,1.8,'#dfa62e');
 }
 for(const r of raios){const t=T-r.t;if(t<=55){if(T%10<6){g.fillStyle='rgba(255,210,31,.6)';g.fillRect(r.x-22,44-OY,3,VH-44);g.fillRect(r.x+19,44-OY,3,VH-44);c=g;forma([r.x,44,r.x+13,66,r.x-13,66],'#ffd21f',1.8);txt('!',r.x,64,15,'#3b1f14')}}
  else{g.fillStyle='rgba(255,255,255,.14)';g.fillRect(r.x-24,30-OY,48,VH);g.beginPath();let lado=1;g.moveTo(r.x,30-OY);for(let y=52-OY;y<VH-OY+22;y+=22){g.lineTo(r.x+lado*10,y);lado=-lado}g.lineJoin='round';g.strokeStyle='#fff8a0';g.lineWidth=7;g.stroke();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke()}}
 for(const t of troncos){c=g;bloco(t.x-38,t.y-9,76,18,8,'#9a6532',1.8);oval(t.x-31,t.y,6,8,'#e0b072',1.4);oval(t.x-31,t.y,3,4,null,.8);for(let i=-18;i<32;i+=17)risco([t.x+i,t.y-3+(i&3),t.x+i+10,t.y-3+(i&3)],'#6b4220',1.4);oval(t.x+14,t.y-10,6,3,'#3fa34a',1.1,-.3)}
 for(const i of items)pao(i.x,i.y);
 for(const f of foes){const y=f.yy||f.y;if(L.river)por(piranhaQ((T/6+f.ph|0)%2),f.x,y);else por(droneQ((T/6|0)%2),f.x,y)}
 if(boss){const {x,y,hp}=boss,h=T%8<4&&shots.some(s=>s.x>x-60),n=(T/8|0)%2;
  por(rataoQ(n,h?1:0,hp<30?1:0),x,y);pao(x+43,y+4);
  const bw=Math.min(200,W-60),by=emPe?topo()+48-OY:30;c=g;bloco((W-bw)/2-2,by-2,bw+4,12,6,'#3a0d18',1.4);if(hp>0)bloco((W-bw)/2,by,bw*hp/60,8,4,hp<30?'#ff9a2a':'#ff4d5e',0);txt('RATÃO',W/2,by+23,13)}
 for(const s of shots){g.fillStyle='rgba(255,200,80,.45)';g.beginPath();g.ellipse(s.x-7,s.y,9,2,0,0,TAU);g.fill();pacoca(s.x,s.y,s.vx)}
 for(const b of bad){disco(b.x,b.y,8,'rgba(255,60,120,.3)');disco(b.x,b.y,5,'#ff3d6e');disco(b.x-1.5,b.y-1.5,2,'#fff')}
 if(P.inv%10<5){if(L.river){capi(P.x,P.y+14,1,true);g.fillStyle='rgba(120,230,240,.45)';g.beginPath();g.ellipse(P.x+2,P.y+13,30,6,0,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.4;g.beginPath();g.ellipse(P.x+2,P.y+10,26+Math.sin(T/8)*3,4,0,0,TAU);g.stroke()}
  else{const o=Math.sin(T/12)*1.5;toucan(P.x,P.y+6+o);capi(P.x-7,P.y+9+o,1,false,0,true)}}
 pipocas();
}

/* ---------- textos, HUD e telas ---------- */
function txt(t,x,y,s=12,cor='#fff',al='center'){
 const fonte=v=>'700 '+v+'px '+FONTE;g.font=fonte(s);
 if(al==='center'){const l=g.measureText(t).width;if(l>W-12){s*=(W-12)/l;g.font=fonte(s)}}
 g.textAlign=al;g.textBaseline='alphabetic';
 if(cor===TINTA){g.fillStyle=cor;g.fillText(t,x,y);return}
 g.lineJoin='round';g.lineWidth=Math.max(2.4,s*.22);g.strokeStyle=TINTA;g.strokeText(t,x,y);
 if(s>=20)g.strokeText(t,x,y+s*.07);g.fillStyle=cor;g.fillText(t,x,y)}
function topo(){return document.getElementById('sat').offsetHeight/ESC}
function placa(x,y,w,h){c=g;bloco(x,y+2,w,h,8,'rgba(40,16,6,.45)',0);bloco(x,y,w,h,8,'#fff0cf',2)}
function capa(){
 const m=W/2,alt=VH,chao=emPe?alt*.8:232;
 g.fillStyle=grad(g,0,chao,'#f0742f','#ffe08a');g.fillRect(0,0,W,alt);
 if(!leve){g.save();g.translate(m,chao-60);g.rotate(T/500);g.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(0,0);g.lineTo(alt+W,-40);g.lineTo(alt+W,40);g.fill()}g.restore()}
 faixa(morros('c1','#c4603a',90,3,2),T*.15,chao+4);faixa(morros('c2','#5d9a3c',48,5,4,'ipe','#ffd98a'),T*.35,chao+4);
 const sv=[OY,cam];OY=chao-GY;cam=0;g.save();g.translate(0,OY);terra(0,W,BIOMA[0]);g.restore();OY=sv[0];cam=sv[1];
 const o=emPe?Math.max(topo()+16,alt*.22-70):0;
 g.save();g.translate(m,o+(emPe?48:46));g.rotate(-.04);txt('CAPIVARA',0,0,emPe?58:48,'#fff0a8');g.restore();
 txt('e o PÃO DE QUEIJO',m,o+(emPe?80:72),emPe?27:22,'#fff');
 const py=chao;
 por(capivara('anda'+(T/5|0)%8),m-22,py,1,emPe?2.3:1.55);
 if(emPe){por(tucanoQ(T/6%6|0),m+56+Math.sin(T/40)*8,o+128+Math.sin(T/22)*5,1,.9);por(paoQ(''),m+54,py-46+Math.sin(T/14)*4,1,2.2)}
 else{por(paoQ(''),m+40,py-34+Math.sin(T/14)*3,1,1.9);por(tucanoQ(T/6%6|0),m+186,o+52+Math.sin(T/22)*5,-1,.8)}
 const pisca=T%60<40?'#fff':'#ffe66b';
 if(emPe){
  const y=o+170;placa(20,y,W-40,salva?92:74);
  txt(salva?'TOQUE PARA CONTINUAR':'TOQUE PARA JOGAR',m,y+24,19,pisca);
  if(salva){txt('FASE '+(salva+1),m,y+43,15,'#ffd96b');txt('◀ começa do início',m,y+59,12,TINTA)}
  txt('◀ ▶ andar · ▲ pular (2x) · ✦ atirar paçoca',m,y+(salva?73:49),12,TINTA);txt('no voo: ▲ sobe, solte para descer',m,y+(salva?86:64),11.5,TINTA)}
 else{placa(m-150,82,300,salva?64:52);txt(salva?'TOQUE PARA CONTINUAR · FASE '+(salva+1):'TOQUE PARA JOGAR',m,100,17,pisca);
  if(salva)txt('◀ começa do início',m,113,11,TINTA);txt('◀ ▶ andar · ▲ pular (2x) · ✦ atirar paçoca',m,salva?126:115,12,TINTA);txt('no voo: ▲ sobe, solte para descer',m,salva?139:127,11,TINTA)}
 if(best)emPe?txt('RECORDE '+best,m,topo()+14,13,'#fff0a8'):txt('RECORDE '+best,W-8,16,13,'#fff0a8','right');
 txt('arte própria · fonte Barlow (OFL)',m,emPe?chao+24:262,9,'#ffe9c2');
}
function hud(){
 const L=LEVELS[level];
 const barra=(x,y)=>{c=g;bloco(x-3,y-3,101,16,6,'rgba(40,16,6,.55)',1.4);for(let i=0;i<12;i++)bloco(x+i*8,y,7,10,2,i<energy?(energy<5?'#ff4d5e':'#4fe06a'):'rgba(255,255,255,.18)',0)};
 const voo=L.type==='fly'&&state==='play'?Math.min(1,T/(L.dur*60)):-1;
 const linha=(x,y,w)=>{c=g;bloco(x,y,w,6,3,'rgba(40,16,6,.55)',1);if(voo>0)bloco(x+1,y+1,(w-2)*voo,4,2,'#ffd96b',0);por(tucanoQ(T/6%6|0),x+w*voo,y+3,1,.3)};
 if(emPe){const t=topo();por(paoQ(''),16,t+17,1,.9);txt(''+score,28,t+23,18,'#ffd96b','left');txt('ENERGIA',9,t+40,12,'#fff','left');barra(58,t+31);if(voo>=0)linha(10,t+52,150)}
 else{por(paoQ(''),16,14,1,.85);txt(''+score,28,19,17,'#ffd96b','left');txt('ENERGIA',372-folga,18,13,'#fff','right');barra(380-folga,9);if(voo>=0)linha(175,10,120)}
}
function draw(){
 fit();
 g.setTransform(cv.width/W,0,0,cv.height/VH,0,0);
 if(state==='title'){capa();return}
 g.save();g.translate(0,OY);if(LEVELS[level].type==='run')drawRun();else drawSpace();g.restore();
 hud();
 const m=W/2,cy=emPe?VH*.4:135,L=LEVELS[level];
 if(msgT&&state==='play'){const [a,b]=L.n.split(' · ');g.globalAlpha=Math.min(1,msgT/20);
  const larg=Math.min(W-24,300);placa(m-larg/2,cy-66,larg,L.h?74:56);
  txt(a,m,cy-45,14,'#ffd96b');txt(b,m,cy-22,b.length>22?18:21);if(L.h)txt(L.h,m,cy,12,TINTA);g.globalAlpha=1}
 if(state!=='play'){g.fillStyle='rgba(20,6,2,.62)';g.fillRect(0,0,W,VH);
  const t={over:['ACABOU A ENERGIA','toque para tentar de novo'],next:['FASE COMPLETA!','toque para continuar'],win:['O PÃO DE QUEIJO É SEU!','toque para voltar ao início']}[state];
  const larg=Math.min(W-24,310);placa(m-larg/2,cy-52,larg,114);
  txt(t[0],m,cy-19,26,'#ffd96b');txt('PONTOS '+score,m,cy+12,17);txt(t[1],m,cy+44,14,TINTA);
  por(capivara(state==='over'?'pisca':'anda'+(T/5|0)%8),m-22,cy-54,1,1.3);if(state!=='over')por(paoQ(''),m+26,cy-72+Math.sin(T/8)*4,1,1.6)}
}
