'use strict';
/* SOM — tudo sintetizado em WebAudio (nenhum arquivo externo).
 * API: APP.audio.unlock(), .music(dt,G), .toggle()->bool mudo. Reage a eventos por APP.on.
 * Outros módulos podem definir APP.mapMusic[idDoMapa]='jazz'|'classica'|'impressao'|'experimental'|'brasileira'|'prensa'. */
(()=>{
const KEY='ac_audio',MAXV=20;
const cfg={mus:70,sfx:85,muted:false,silent:true,musOn:true,sfxOn:true};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s){for(const k of['mus','sfx'])if(Number.isFinite(s[k]))cfg[k]=Math.max(0,Math.min(100,s[k]));for(const k of['muted','silent','musOn','sfxOn'])if(typeof s[k]==='boolean')cfg[k]=s[k];}}catch(_){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(_){}};
const AC_=window.AudioContext||window.webkitAudioContext;
const hz=m=>440*Math.pow(2,(m-69)/12);
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};
const vol=v=>(v/100)*(v/100);

/* ---------- músicas (originais) ----------
 * Uma nota por passo na melodia: número MIDI, 0 = silêncio. ch = acordes (um por compasso). */
const SONGS={
 /* jazz de ateliê: baixo andando, vassourinha, piano elétrico — 4/4 em colcheias com suingue */
 jazz:{bpm:132,div:2,len:8,swing:.3,ch:[[50,53,57,60],[43,53,59,64],[48,52,55,59],[45,55,61,64]],
  mel:[74,0,77,76,0,72,69,0, 71,0,74,0,77,76,74,0, 76,0,0,79,76,0,71,72, 73,0,76,0,0,69,0,0,
       77,76,74,0,81,0,0,77, 0,79,0,77,74,0,71,0, 72,0,71,0,67,0,64,67, 69,0,0,0,73,0,76,0],
  play(k,t,bar,s,d){const c=this.ch[bar%4],n=this.ch[(bar+1)%4];
   if(s%2===0){const walk=[c[0],c[1],c[2],n[0]+1];k.bass(t,walk[s/2]-12,d*1.8,.2);}
   if(s===2||s===6)k.hiss(t,.16,5200,.075,'highpass');else if(s===3||s===7)k.hiss(t,.05,7000,.045,'highpass');else k.hiss(t,.04,6500,.025,'highpass');
   if(s===3||(s===0&&bar%2))for(const m of c.slice(1))k.keys(t,m+12,d*1.6,.04);
   const m=this.mel[(bar%8)*8+s];if(m)k.reed(t,m,d*1.5,.075);}},
 /* clássica renascentista: alaúde/cravo em modo dórico — 3/4 em colcheias */
 classica:{bpm:104,div:2,len:6,ch:[[50,57,62,65],[48,55,60,64],[46,53,58,62],[45,52,57,61],[50,57,62,65],[53,60,65,69],[43,50,58,62],[45,52,57,61]],
  mel:[74,0,77,76,74,0, 76,0,79,77,76,0, 77,0,74,0,70,72, 73,0,76,0,69,0, 74,76,77,79,81,0, 81,0,77,0,72,0, 74,0,70,72,74,70, 73,0,0,0,0,0],
  play(k,t,bar,s,d){const c=this.ch[bar%8],arp=[0,1,2,3,2,1];
   k.lute(t,c[arp[s]],d*2.4,.085);if(s===0){k.bass(t,c[0]-12,d*5,.13);k.drum(t,110,.07);}
   const m=this.mel[(bar%8)*6+s];if(m)k.harpsi(t,m,d*1.7,.06);}},
 /* clássica impressionista: harpa em cascata, cordas suaves, pentatônica — 4/4 */
 impressao:{bpm:84,div:3,len:12,ch:[[53,57,60,64],[51,55,58,62],[49,53,56,60],[48,55,58,62]],
  mel:[81,0,0,0,0,0,79,0,0,76,0,0, 77,0,0,74,0,0,70,0,0,0,0,0, 72,0,0,75,0,0,77,0,0,80,0,0, 79,0,0,0,0,0,74,0,0,0,0,0],
  play(k,t,bar,s,d){const c=this.ch[bar%4];
   const up=[0,1,2,3],m0=s<6?c[up[s%4]]+(s>3?12:0):c[up[(11-s)%4]]+(s<8?12:0);k.lute(t,m0+12,d*4,.05);
   if(s===0){k.bass(t,c[0]-12,d*11,.12);for(const m of c.slice(1))k.pad(t,m,d*12,.022);}
   const m=this.mel[(bar%4)*12+s];if(m)k.bell(t,m,d*5,.055);}},
 /* experimental: compasso 7/8, frígio, relógios derretendo (notas que escorregam) */
 experimental:{bpm:112,div:2,len:7,ch:[[40,47,53],[41,48,52],[40,46,52],[38,45,51]],
  mel:[76,0,0,77,0,71,0, 0,72,0,0,0,65,64, 70,0,69,0,0,0,76, 0,0,75,0,62,0,0, 88,0,0,0,77,0,0, 0,64,65,71,0,0,0, 0,0,82,0,0,81,0, 63,0,0,0,0,0,0],
  play(k,t,bar,s,d){const c=this.ch[bar%4];
   if(s===0){k.bass(t,c[0]-12,d*3,.18);k.pad(t,c[1]+12,d*7,.02);k.pad(t,c[2]+12.3,d*7,.02);k.drum(t,70,.14);}
   if(s===3||s===5)k.wood(t,s===3?900:640,.07);
   if(s%2===1)k.hiss(t,.03,3000+((bar*7+s)%5)*1300,.03,'bandpass');
   if(s===4)k.lute(t,c[(bar+1)%3]+12,d*2,.08);
   const m=this.mel[(bar%8)*7+s];if(m)k.theremin(t,m,d*2.4,.05,(bar+s)%3?-3:2);}},
 /* brasileira: samba de roda — surdo, tamborim, pandeiro, cavaquinho e flauta; 2/4 em semicolcheias */
 brasileira:{bpm:100,div:4,len:8,ch:[[48,64,67,72],[45,64,67,73],[50,65,69,72],[43,65,71,74]],
  mel:[76,0,79,76,0,74,0,72, 73,0,0,76,0,79,81,0, 77,0,81,77,0,74,0,72, 71,74,0,77,0,79,0,0,
       84,0,0,83,81,0,79,0, 81,0,79,76,0,73,0,0, 74,0,77,0,81,0,84,81, 79,0,0,74,0,71,0,0],
  play(k,t,bar,s,d){const c=this.ch[bar%4];
   if(s===0){k.drum(t,82,.16);k.bass(t,c[0]-12,d*3,.14);}
   if(s===4){k.drum(t,62,.3);k.bass(t,c[0]-5-12,d*3,.14);}
   k.hiss(t,.03,7500,s%4===2?.06:.022,'highpass');
   if([0,3,6].includes(s)&&bar%2===0||[2,4,7].includes(s)&&bar%2===1)k.wood(t,1500,.045);
   if([0,2,3,5,6].includes(s))for(let i=1;i<4;i++)k.cavaco(t+i*.007,c[i],d*.9,.032);
   const m=this.mel[(bar%8)*8+s];if(m)k.flute(t,m,d*1.8,.07);}},
 /* gráfica: pulso mecânico de prensa, catraca de rolo e melodia curta de duas cores — 4/4 */
 prensa:{bpm:116,div:4,len:16,ch:[[45,57,60,64],[45,57,62,65],[41,57,60,65],[43,55,59,62]],
  mel:[69,0,0,72,0,0,76,0,0,0,74,0,72,0,0,0, 69,0,0,74,0,0,77,0,0,0,76,0,74,0,0,0,
       72,0,0,77,0,0,81,0,0,0,79,0,77,0,76,0, 74,0,71,0,67,0,0,0,71,0,74,0,79,0,0,0],
  play(k,t,bar,s,d){const c=this.ch[bar%4];
   if(s%8===0){k.drum(t,58,.26);k.wood(t,420,.06);}
   if(s===4||s===12)k.hiss(t,.11,1800,.09,'bandpass');
   if(s%2===1)k.hiss(t,.02,5200+(s%4)*900,.028,'bandpass');
   if(bar%2&&s>12)k.wood(t,800+s*90,.035);
   if([0,3,6,10].includes(s))k.bass(t,c[0]-12+(s===6?7:0),d*2.2,.16);
   if(s===2||s===10)for(const m of c.slice(1))k.lute(t,m,d*2,.035);
   const m=this.mel[(bar%4)*16+s];if(m)k.harpsi(t,m,d*2.2,.05);}}
};
const BYMAP={noturno:'classica',flutuante:'impressao',carnaval:'brasileira',circo:'jazz',cordel:'brasileira',gogh:'jazz',leonardo:'classica',monet:'impressao',dali:'experimental',maracutaia:'brasileira',grafica:'prensa',louvre:'classica',masp:'brasileira',inhotim:'impressao',guggenheim:'experimental',uffizi:'classica'};
function songFor(id){const o=APP.mapMusic&&APP.mapMusic[id];if(typeof o==='string'&&SONGS[o])return o;if(BYMAP[id])return BYMAP[id];
 const n=Object.keys(SONGS);return n[hash(id)%n.length];}

/* ---------- motor (serve para AudioContext e OfflineAudioContext) ---------- */
function createEngine(c){
 const master=c.createGain(),comp=c.createDynamicsCompressor(),clip=c.createWaveShaper(),pre=c.createGain();
 comp.threshold.value=-12;comp.knee.value=8;comp.ratio.value=12;comp.attack.value=.002;comp.release.value=.22;
 const curve=new Float32Array(2049);for(let i=0;i<curve.length;i++){const x=i/1024-1,a=Math.abs(x);curve[i]=a<.7?x:Math.sign(x)*(.7+.25*Math.tanh((a-.7)/.25));}
 clip.curve=curve;pre.gain.value=.6;
 const sfxBus=c.createGain(),musBus=c.createGain(),gate=c.createGain();
 sfxBus.connect(master);gate.connect(musBus);musBus.connect(master);master.connect(pre);pre.connect(comp);comp.connect(clip);clip.connect(c.destination);
 const nb=c.createBuffer(1,c.sampleRate*2|0,c.sampleRate),nd=nb.getChannelData(0);
 for(let i=0,s=12345;i<nd.length;i++){s=(s*48271)%2147483647;nd[i]=s/1073741823.5-1;}

 function env(dest,t,dur,v,atk){const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0008,t+Math.max(dur,atk+.01));g.connect(dest);return g;}
 function tone(dest,t,f,dur,v,o={}){const s=c.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+(o.glide||dur));if(o.det)s.detune.value=o.det;
  let out=env(dest,t,dur,v,o.atk||.005);if(o.lp){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;l.connect(out);out=l;}
  if(o.vib){const l=c.createOscillator(),g=c.createGain();l.frequency.value=o.vib;g.gain.value=f*(o.depth||.012);l.connect(g);g.connect(s.frequency);l.start(t);l.stop(t+dur+.05);}
  s.connect(out);s.start(t);s.stop(t+dur+.05);}
 function noise(dest,t,dur,v,o={}){const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=nb;s.loop=true;f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.f||1200,t);if(o.to)f.frequency.exponentialRampToValueAtTime(Math.max(30,o.to),t+dur);f.Q.value=o.q??.8;
  s.connect(f);f.connect(env(dest,t,dur,v,o.atk||.003));s.start(t,(t*7.31)%1.7);s.stop(t+dur+.05);}

 /* instrumentos da trilha */
 const kit={
  bass:(t,m,d,v)=>tone(gate,t,hz(m),d,v*1.5,{type:'triangle',lp:700,atk:.012}),
  keys:(t,m,d,v)=>{tone(gate,t,hz(m),d,v,{type:'sine'});tone(gate,t,hz(m)*2,d*.5,v*.3);},
  reed:(t,m,d,v)=>tone(gate,t,hz(m),d,v,{type:'sawtooth',lp:1600,atk:.025,vib:5.5}),
  lute:(t,m,d,v)=>{tone(gate,t,hz(m),d,v,{type:'triangle'});tone(gate,t,hz(m)*3,d*.25,v*.18);},
  harpsi:(t,m,d,v)=>{tone(gate,t,hz(m),d,v,{type:'sawtooth',lp:3200});tone(gate,t,hz(m)*2,d*.6,v*.3,{type:'square',lp:4000});},
  pad:(t,m,d,v)=>{for(const x of[-7,7])tone(gate,t,hz(m),d,v,{type:'sawtooth',det:x,lp:900,atk:d*.35});},
  bell:(t,m,d,v)=>{tone(gate,t,hz(m),d,v,{atk:.02});tone(gate,t,hz(m)*2.76,d*.4,v*.2);},
  theremin:(t,m,d,v,bend)=>tone(gate,t,hz(m),d,v,{to:hz(m+bend),atk:.07,vib:6,depth:.02}),
  cavaco:(t,m,d,v)=>tone(gate,t,hz(m),d,v,{type:'sawtooth',lp:3500}),
  flute:(t,m,d,v)=>{tone(gate,t,hz(m),d,v,{atk:.025,vib:5});tone(gate,t,hz(m)*2,d,v*.12,{atk:.03});noise(gate,t,.04,v*.25,{type:'bandpass',f:hz(m)*2,q:2});},
  drum:(t,f,v)=>{tone(gate,t,f*1.6,.22,v,{to:f*.7,glide:.12});noise(gate,t,.03,v*.25,{f:500});},
  wood:(t,f,v)=>tone(gate,t,f,.05,v,{type:'triangle',to:f*.85}),
  hiss:(t,d,f,v,type)=>noise(gate,t,d,v,{type,f,q:type==='bandpass'?3:.7})
 };

 /* ---------- efeitos: [prioridade, intervalo mínimo(s), duração(s), função(dest,t,opts)] ---------- */
 const n=(d,t,dur,v,o)=>noise(d,t,dur,v,o),o=(d,t,f,dur,v,x)=>tone(d,t,f,dur,v,x);
 const seq=(d,t,ms,gap,dur,v,x)=>ms.forEach((m,i)=>o(d,t+i*gap,hz(m),dur,v,x));
 /* explosões: tinta estourando; o tipo da bomba muda o timbre */
 const BOOM={
  '':(d,t)=>{o(d,t,150,.42,.8,{to:38});n(d,t,.34,.55,{f:2600,to:180});for(let i=1;i<4;i++)n(d,t+i*.045,.07,.22,{type:'bandpass',f:1500-i*330,q:4});},
  water:(d,t)=>{o(d,t,130,.35,.55,{to:45});n(d,t,.55,.4,{type:'bandpass',f:500,to:2600,q:1.2});for(let i=0;i<4;i++)o(d,t+.06+i*.06,500+i*170,.07,.16,{to:1100+i*200});},
  oil:(d,t)=>{o(d,t,95,.6,.85,{to:30});n(d,t,.5,.5,{f:800,to:90});o(d,t+.14,190,.2,.25,{to:80,type:'triangle'});},
  spray:(d,t)=>{n(d,t,.5,.4,{type:'highpass',f:2500,atk:.02});o(d,t,170,.25,.45,{to:50});},
  clay:(d,t)=>{o(d,t,120,.25,.75,{to:55,type:'triangle'});n(d,t,.18,.6,{f:900,to:200});for(let i=0;i<4;i++)o(d,t+.05+i*.035,900-i*130,.05,.15,{type:'square',lp:1800});},
  spark:(d,t)=>{o(d,t,160,.3,.55,{to:45});n(d,t,.25,.35,{type:'highpass',f:1800});seq(d,t+.03,[84,91,88,96],.045,.18,.14,{type:'triangle'});},
  odd:(d,t)=>{o(d,t,320,.5,.4,{to:40,type:'sawtooth',lp:1200,vib:17,depth:.2});n(d,t,.35,.45,{type:'bandpass',f:300,to:3000,q:2});}
 };
 const boomKind=s=>{if(!s)return'';const k=[[/agua|aguarr|aquarel|solvent|onda/,'water'],[/oleo|piche|betume|grande|mega/,'oil'],[/spray|aeros|vapor|pont/,'spray'],[/argila|gesso|cola|massa|barro/,'clay'],[/ouro|glit|luz|neon|eletr|estrel|fogo/,'spark']].find(([r])=>r.test(s));return k?k[1]:['water','oil','spray','clay','spark','odd'][hash(s)%6];};
 /* quebra por material: 0 caixote, 1 tela/cavalete, 2 cerâmica, 3 papel e potes */
 const BREAK=[
  (d,t)=>{for(let i=0;i<3;i++){o(d,t+i*.035,260-i*45,.08,.35,{type:'square',to:120,lp:1100});n(d,t+i*.035,.06,.35,{type:'bandpass',f:900+i*250,q:2});}},
  (d,t)=>{n(d,t,.22,.5,{type:'bandpass',f:3200,to:900,q:1});o(d,t,140,.14,.4,{to:70});n(d,t+.08,.08,.25,{type:'highpass',f:2200});},
  (d,t)=>{n(d,t,.12,.4,{type:'highpass',f:2800});[2100,2750,3400,1700].forEach((f,i)=>o(d,t+i*.025,f,.12,.14,{type:'triangle'}));},
  (d,t)=>{for(let i=0;i<5;i++)n(d,t+i*.028,.045,.32,{type:'bandpass',f:1800+((i*5)%7)*380,q:1.5});o(d,t,200,.1,.25,{to:90});}
 ];
 const POWER=[
  /* Vincent: redemoinho de céu */(d,t)=>{n(d,t,.9,.3,{type:'bandpass',f:400,to:3800,q:5,atk:.15});seq(d,t,[64,68,71,76,80,83],.09,.4,.16,{type:'triangle'});},
  /* Leonardo: engrenagens */(d,t)=>{for(let i=0;i<9;i++){const x=t+i*(.075-i*.004);o(d,x,i%2?1300:950,.035,.2,{type:'square',lp:3000});n(d,x,.025,.2,{type:'highpass',f:4000});}o(d,t+.45,440,.4,.25,{to:880,type:'triangle'});},
  /* Artemisia: golpe solene e escudo */(d,t)=>{for(const m of[50,57,62,65,69])o(d,t,hz(m),.8,.11,{type:'sawtooth',lp:1500,atk:.03});o(d,t,90,.3,.5,{to:45});seq(d,t+.1,[86,93],.1,.55,.13);},
  /* Hokusai: a grande onda */(d,t)=>{n(d,t,1.1,.65,{f:200,to:2600,atk:.45});n(d,t+.5,.6,.3,{type:'highpass',f:2000,atk:.1});o(d,t,60,.9,.35,{to:110,atk:.3});seq(d,t+.1,[62,64,69,70],.11,.35,.12,{type:'triangle'});}
 ];
 const FX={
  bomb:[2,.05,.25,(d,t)=>{o(d,t,520,.13,.45,{to:130});n(d,t+.01,.1,.25,{type:'bandpass',f:700,to:300,q:3});o(d,t+.08,240,.08,.2,{to:380});}],
  boom:[3,.05,.7,(d,t,x)=>BOOM[boomKind(x.type)](d,t)],
  break:[2,.045,.35,(d,t,x)=>BREAK[(x.k|0)%4](d,t)],
  splat:[0,.09,.12,(d,t)=>{n(d,t,.08,.13,{type:'bandpass',f:850,to:350,q:2});o(d,t,260,.06,.06,{to:120});}],
  wall:[0,.09,.1,(d,t)=>{n(d,t,.06,.14,{f:650});}],
  death:[5,.08,.85,(d,t)=>{n(d,t,.3,.45,{f:1800,to:200});o(d,t,520,.7,.32,{to:110,type:'sawtooth',lp:1400,vib:9,depth:.05});o(d,t+.55,100,.18,.4,{to:55});}],
  revive:[5,.1,.8,(d,t)=>{n(d,t,.4,.2,{type:'bandpass',f:500,to:4000,q:3,atk:.2});seq(d,t+.05,[60,64,67,72,76,79],.065,.3,.2,{type:'triangle'});}],
  shield:[4,.08,.6,(d,t)=>{for(const f of[1180,1770,2510])o(d,t,f,.5,.14);n(d,t,.08,.25,{type:'highpass',f:3000});}],
  item:[3,.06,.4,(d,t)=>{seq(d,t,[79,84,91],.06,.2,.22,{type:'triangle'});}],
  curse:[4,.08,.8,(d,t)=>{for(const m of[63,57])o(d,t,hz(m),.7,.16,{type:'square',lp:1300,to:hz(m-7),vib:12,depth:.04});o(d,t,95,.6,.25,{to:50});}],
  power:[5,.1,1.2,(d,t,x)=>POWER[AC.KIND[x.a|0]|0](d,t)],
  kick:[2,.08,.3,(d,t)=>{o(d,t,180,.1,.55,{to:60});n(d,t+.03,.2,.25,{type:'bandpass',f:1500,to:600,q:3});}],
  /* miado e o som do poder de cada gato */
  cat:[4,.1,.7,(d,t,x)=>{o(d,t,560,.2,.22,{type:'sawtooth',lp:1900,to:920,vib:9});o(d,t+.17,920,.3,.2,{type:'sawtooth',lp:1600,to:430,vib:11});
   if(x.k===1){n(d,t,.35,.25,{type:'bandpass',f:400,to:3200,q:4,atk:.1});}
   else if(x.k===2){o(d,t+.02,200,.14,.6,{to:60});n(d,t,.12,.45,{type:'highpass',f:2600});}
   else{n(d,t,.6,.3,{type:'bandpass',f:900,to:5000,q:3,atk:.05});o(d,t,300,.5,.12,{to:1200,type:'triangle'});}}],
  throw:[2,.1,.45,(d,t)=>{n(d,t,.4,.3,{type:'bandpass',f:300,to:2200,q:4,atk:.12});o(d,t,300,.35,.12,{to:700});}],
  warn:[6,.3,.55,(d,t)=>{for(const[dt,f]of[[0,1250],[.18,940]]){o(d,t+dt,f,.14,.3,{type:'triangle'});o(d,t+dt,f*2.4,.05,.12);}}],
  frame:[1,.12,.25,(d,t)=>{o(d,t,210,.1,.3,{to:90,type:'triangle'});n(d,t,.05,.25,{type:'bandpass',f:1300,q:3});}],
  /* mecânicas dos mapas: aviso ('mapfx' warn), ativação (go) e portal */
  mapwarn:[5,.3,.6,(d,t)=>{for(let i=0;i<3;i++){o(d,t+i*.17,620+i*90,.09,.28,{type:'triangle'});n(d,t+i*.17,.03,.14,{type:'bandpass',f:2400,q:4});}}],
  mapgo:[5,.2,1,(d,t,x)=>{const m=x.id;
   if(m==='grafica'){o(d,t,110,.3,.85,{to:35});n(d,t,.16,.6,{f:1400,to:200});for(const f of[520,790])o(d,t+.02,f,.3,.1,{type:'square',lp:2000});}
   else if(m==='leonardo')for(let i=0;i<6;i++){o(d,t+i*.07,700+(i%2)*260,.04,.22,{type:'square',lp:2600});n(d,t+i*.07,.03,.18,{type:'highpass',f:3500});}
   else if(m==='monet'){n(d,t,.9,.45,{type:'bandpass',f:400,to:1600,q:1.5,atk:.3});for(let i=0;i<4;i++)o(d,t+.2+i*.1,600+i*120,.08,.12,{to:1200+i*150});}
   else if(m==='dali'){for(const f of[440,466])o(d,t,f,.9,.16,{to:f/2,vib:8,depth:.06});seq(d,t+.1,[88,83,77],.14,.4,.12);}
   else if(m==='maracutaia'){o(d,t,180,.5,.3,{type:'sawtooth',to:520,lp:1500,vib:14,depth:.15});n(d,t,.35,.3,{type:'bandpass',f:600,to:2400,q:6,atk:.1});}
   else{n(d,t,.9,.4,{type:'bandpass',f:300,to:2600,q:4,atk:.25});seq(d,t,[64,71,76],.12,.4,.13,{type:'triangle'});}}],
  portal:[3,.12,.45,(d,t)=>{o(d,t,240,.3,.28,{to:1500,vib:22,depth:.08});o(d,t+.12,1500,.25,.18,{to:360});n(d,t,.3,.12,{type:'bandpass',f:800,to:5000,q:6});}],
  stroke:[0,.13,.2,(d,t,x)=>{const b=(x.brush|0)%5;n(d,t,.15,.075,{type:'bandpass',f:1900+b*450,to:900+b*200,q:1.4,atk:.045});}],
  win:[6,.5,1.4,(d,t)=>{seq(d,t,[67,72,76],.13,.3,.22,{type:'triangle'});for(const m of[72,76,79,84])o(d,t+.4,hz(m),.9,.12,{type:'sawtooth',lp:2200,atk:.02});}],
  lose:[6,.5,1.3,(d,t)=>{seq(d,t,[67,63,60],.22,.35,.22,{type:'triangle'});o(d,t+.66,hz(55),.6,.2,{type:'sawtooth',lp:800,to:hz(53)});}],
  draw:[6,.5,1,(d,t)=>{seq(d,t,[65,65,70],.18,.35,.2,{type:'triangle'});}],
  applause:[6,1,2.4,(d,t)=>{for(let i=0;i<70;i++){const r=(i*.618)%1;n(d,t+i*.028+r*.02,.04,.22*Math.min(1,(75-i)/30),{type:'bandpass',f:900+r*1900,q:1.5});}seq(d,t,[60,64,67,72,71,72],.16,.4,.16,{type:'triangle'});}]
 };
 let voices=[];const last={};
 function sfx(name,x={},at){const F=FX[name];if(!F)return false;const[pri,gap,dur,fn]=F,t=at??c.currentTime+.005;
  if(t-(last[name]??-9)<gap)return false;
  voices=voices.filter(v=>v.end>t);
  if(voices.length>=MAXV){let w=voices[0];for(const v of voices)if(v.pri<w.pri)w=v;if(w.pri>=pri&&pri<5)return false;
   w.g.gain.setTargetAtTime(0,t,.02);voices.splice(voices.indexOf(w),1);}
  last[name]=t;const g=c.createGain();g.gain.value=x.v??1;
  if(x.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,x.pan));g.connect(p);p.connect(sfxBus);}else g.connect(sfxBus);
  voices.push({g,pri,end:t+dur});fn(g,t,x);return true;}

 /* sequenciador */
 let song=null,bar=0,step=0,next=0;
 function play(name){if(song!==SONGS[name]){song=SONGS[name];bar=step=0;next=0;}}
 /* agenda as notas até "until"; fast = últimos 30 s */
 function schedule(now,until,fast){if(!song)return;if(next<now-.05)next=now+.03;
  while(next<until){const S=song,d=60/(S.bpm*(fast?1.24:1))/S.div,sw=S.swing?(step%2?S.swing*d:0):0;
   S.play(kit,next+sw,bar,step,d);
   if(fast&&step%S.div===0){kit.wood(next,step?1900:2400,.06);}
   next+=d;if(++step>=S.len){step=0;bar++;}}}
 function duck(on,t=c.currentTime){gate.gain.cancelScheduledValues(t);gate.gain.setTargetAtTime(on?0:1,t,on?.12:.03);}
 function levels(mus,sf,muted){sfxBus.gain.value=cfg.sfxOn?vol(sf):0;musBus.gain.value=cfg.musOn?vol(mus)*.9:0;master.gain.value=muted?0:1;}
 levels(cfg.mus,cfg.sfx,cfg.muted);
 return{ctx:c,sfx,play,schedule,duck,levels,boomKind,names:Object.keys(FX),voiceCount:t=>voices.filter(v=>v.end>(t??c.currentTime)).length};
}

/* ---------- contexto ao vivo + desbloqueio (iPhone/Android) ---------- */
let ctx=null,E=null,hush=null,curG=null,overG=null,ducked=false;
const iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
/* Chave de silêncio do iPhone: WebAudio fica mudo com ela ligada. Safari 16.4+: audioSession='playback'.
 * Antes disso: um <audio> em laço (silêncio gerado aqui) muda a sessão do mesmo jeito. */
function silentSwitch(){const on=cfg.silent&&!cfg.muted;
 try{if(navigator.audioSession){navigator.audioSession.type=on?'playback':'ambient';return;}}catch(_){}
 if(!iOS)return;
 try{if(!on){if(hush)hush.pause();return;}
  if(!hush){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>{for(let i=0;i<s.length;i++)b[o+i]=s.charCodeAt(i);};
   w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);
   hush=new Audio('data:audio/wav;base64,'+btoa(String.fromCharCode.apply(null,b)));hush.loop=true;hush.setAttribute('playsinline','');}
  if(hush.paused){const p=hush.play();if(p)p.catch(()=>{});}
 }catch(_){}}
function unlock(){if(!AC_||document.hidden)return;
 try{
  if(!ctx||ctx.state==='closed'){silentSwitch();ctx=new AC_({latencyHint:'interactive'});E=createEngine(ctx);curG=null;}
  if(ctx.state!=='running'){silentSwitch();const p=ctx.resume();if(p)p.catch(()=>{});
   const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,ctx.sampleRate);s.connect(ctx.destination);s.start(0);}
  else if(hush&&hush.paused&&cfg.silent&&!cfg.muted)silentSwitch();
 }catch(err){console.warn('som indisponível',err);}}
/* o iOS só aceita touchend/click como gesto; deixamos os ouvintes para retomar após interrupções */
for(const t of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(t,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;const p=document.hidden?ctx.suspend():ctx.resume();if(p)p.catch(()=>{});if(document.hidden&&hush)hush.pause();});
const live=()=>E&&!cfg.muted&&ctx.state==='running';

function music(dt,G){if(!G||!live())return;
 if(G!==curG){curG=G;ducked=false;E.duck(false);E.play(songFor(G.map));}
 if(G.over){if(!ducked){ducked=true;E.duck(true);}return;}
 if(!cfg.mus||!cfg.musOn)return;
 E.schedule(ctx.currentTime,ctx.currentTime+.25,G.time<=30);}

/* ---------- eventos do jogo ---------- */
APP.on((e,G)=>{if(e.replay)return;
 if(e.t==='over'&&overG!==G){overG=G;if(E){ducked=true;E.duck(true);}}
 if(!live())return;
 const mine=e.p===APP.me,x=e.x!==undefined?e.x:G&&G.players[e.p]&&G.players[e.p].x,pan=x===undefined?0:(x/(AC.COLS-1)*2-1)*.45,s=(n,o)=>E.sfx(n,Object.assign({pan},o));
 switch(e.t){
  case'bomb':s('bomb',{v:mine?1:.65});break;
  case'boom':s('boom',{type:e.type});break;
  case'break':s('break',{k:e.k});break;
  case'splat':if(e.d<0||e.end)s('splat');break;
  case'wall':s('wall');break;
  case'death':s('death',{v:mine?1:.8});break;
  case'revive':s('revive');break;
  case'shield':s('shield');break;
  case'item':{const I=AC.ITEMS[e.k];s(I&&I.bad?'curse':'item',{v:mine?1:.45});break;}
  case'curse':case'maldicao':s('curse');break;
  case'mapfx':E.sfx(e.k==='warn'?'mapwarn':'mapgo',{id:e.id});break;
  case'portal':s('portal');break;
  case'power':s('power',{a:e.a});break;
  case'kick':s('kick');break;
  case'throw':s('throw');break;
  case'cat':s('cat',{k:e.k,v:e.p===APP.me?1:.7});break;
  case'warn':E.sfx('warn');break;
  case'frame':s('frame');break;
  case'stroke':if(mine)s('stroke',{brush:e.brush});break;
  case'over':E.sfx(e.winner<0?'draw':e.winner===APP.me?'win':'lose');break;
  case'result':if(e.champ>=0)E.sfx('applause');break;
 }});

/* ---------- controles na pausa ---------- */
function apply(){if(E)E.levels(cfg.mus,cfg.sfx,cfg.muted);save();}
const muteText=()=>{const b=document.getElementById('mute');if(b)b.textContent=cfg.muted?'Som: desligado':'Som: ligado';};
function toggle(){cfg.muted=!cfg.muted;apply();silentSwitch();if(!cfg.muted)unlock();muteText();return cfg.muted;}
function ui(){const pause=document.getElementById('pause');if(!pause||document.getElementById('audioctl'))return;
 const css=document.createElement('style');css.textContent='#audioctl{display:flex;flex-direction:column;gap:2px;width:min(300px,86vw);font-size:13px}#audioctl label{display:flex;align-items:center;gap:10px;min-height:34px}#audioctl span{width:56px;flex:none}#audioctl input[type=range]{flex:1;min-width:0;height:32px;accent-color:#8c3326;touch-action:none}#audioctl input[type=checkbox]{width:20px;height:20px;flex:none;accent-color:#8c3326}';document.head.append(css);
 const box=document.createElement('div');box.id='audioctl';
 const row=(txt,el,first)=>{const l=document.createElement('label'),s=document.createElement(first?'span':'em');s.textContent=txt;if(first)l.append(s,el);else{s.style.fontStyle='normal';l.append(el,s);}box.append(l);};
 for(const[k,txt,id]of[['mus','Música','vol-mus'],['sfx','Efeitos','vol-sfx']]){const r=document.createElement('input');r.type='range';r.min=0;r.max=100;r.step=5;r.value=cfg[k];r.id=id;
  r.oninput=()=>{cfg[k]=+r.value;apply();};
  if(k==='sfx')r.onchange=()=>{unlock();if(live())E.sfx('item');};
  row(txt,r,true);}
 if(iOS){const c=document.createElement('input');c.type='checkbox';c.checked=cfg.silent;c.onchange=()=>{cfg.silent=c.checked;save();silentSwitch();};row('Tocar mesmo com o iPhone no silencioso',c,false);}
 pause.insertBefore(box,document.getElementById('mute'));muteText();}
ui();

/* ligar/desligar música e efeitos, separados */
const CHAVE={mus:'musOn',sfx:'sfxOn'};
APP.audio={unlock,music,toggle,opts:()=>({mus:cfg.musOn&&!cfg.muted,sfx:cfg.sfxOn&&!cfg.muted}),
 set(k,on){if(on&&cfg.muted){cfg.muted=false;cfg.musOn=cfg.sfxOn=false;muteText();}cfg[CHAVE[k]]=!!on;apply();silentSwitch();unlock();if(on&&k==='sfx'&&live())E.sfx('item');},
 /* para testes e ajustes */ _engine:createEngine,_songFor:songFor,_songs:Object.keys(SONGS),_state:()=>({ctx:ctx&&ctx.state,voices:E?E.voiceCount():0,cfg:Object.assign({},cfg)}),_live:()=>E};
})();
