/* Conversa na partida: frases faladas, emojis, texto e (online) recado de voz. */
(function(){
"use strict";
const $=id=>document.getElementById(id),G=window.GAME,MAX=5000;
let calado=false;try{calado=localStorage.getItem("rabo_calado")==="1"}catch(e){}
let ultimo=0,rec=null,tempo=0;
const aberto=()=>!$("chat").hidden;
function fecha(){$("chat").hidden=true;para(true)}
function linha(t,nome,txt){
 const d=document.createElement("div"),b=document.createElement("b");b.textContent=nome+": ";b.style.color=ART.CORES[t];d.appendChild(b);d.appendChild(document.createTextNode(txt));
 const box=$("papo");box.appendChild(d);while(box.children.length>4)box.firstChild.remove();setTimeout(()=>d.remove(),7000);
}
/* mostra o que chegou: {p:frase} | {e:emoji} | {x:texto} */
function chegou(t,nome,m){
 if(calado&&t!==G.meuBando())return;
 if(Number.isInteger(m.p)&&FRASES[m.p]){linha(t,nome,FRASES[m.p]);G.fala(t,FRASES[m.p]);const c=G.personagem(t);if(c)ART.dizer(c+"_f"+m.p)}
 else if(EMOJIS.includes(m.e)){linha(t,nome,m.e);G.fala(t,m.e,true);ART.play("s_selecao","efeitos",.7,1.6)}
 else if(typeof m.x==="string"){const x=m.x.slice(0,60);linha(t,nome,x);G.fala(t,x);ART.play("s_selecao","efeitos",.7,1.3)}
}
function envia(m){
 const agora=Date.now();if(agora-ultimo<1500){G.say("Calma, um de cada vez!");return}ultimo=agora;
 const r=G.rede(),t=G.meuBando();if(t<0)return;
 if(r)r.chat(m);else{chegou(t,G.nomeBando(t),m);
  /* os robôs respondem às vezes */
  const bot=G.robo();if(bot>=0&&Math.random()<.5)setTimeout(()=>{if(G.robo()>=0)chegou(bot,G.nomeBando(bot),Math.random()<.7?{p:Math.random()*FRASES.length|0}:{e:EMOJIS[Math.random()*EMOJIS.length|0]})},1800)}
 fecha();
}
function para(descarta){if(!rec)return;clearTimeout(tempo);const r=rec;rec=null;r.descarta=descarta;try{r.stop()}catch(e){}}
async function grava(){
 if(rec){para(false);return}
 const b=$("chatmic");
 if(!navigator.mediaDevices||!window.MediaRecorder){G.say("Este celular não grava áudio aqui");return}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){G.say("Libere o microfone para mandar voz");return}
 const tipo=["audio/mp4","audio/webm;codecs=opus","audio/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";
 const r=new MediaRecorder(st,Object.assign({audioBitsPerSecond:24000},tipo?{mimeType:tipo}:{})),partes=[];
 r.ondataavailable=e=>e.data.size&&partes.push(e.data);
 r.onstop=()=>{st.getTracks().forEach(t=>t.stop());b.textContent="🎤 Gravar recado";b.classList.remove("gravando");
  if(r.descarta)return;const blob=new Blob(partes);blob.arrayBuffer().then(a=>{const n=G.rede();if(!n||!a.byteLength)return;if(a.byteLength>120000){G.say("Recado grande demais");return}n.voz(a);$("chat").hidden=true;G.say("Recado enviado!")})};
 if(!aberto()){st.getTracks().forEach(t=>t.stop());return}
 rec=r;r.start();b.textContent="⏹ Enviar recado (até 5 s)";b.classList.add("gravando");tempo=setTimeout(()=>para(false),MAX);
}
function monta(){
 const em=$("chatemojis"),fr=$("chatfrases");
 for(const e of EMOJIS){const b=document.createElement("button");b.textContent=e;b.onclick=()=>envia({e});em.appendChild(b)}
 FRASES.forEach((f,p)=>{const b=document.createElement("button");b.textContent=f;b.onclick=()=>envia({p});fr.appendChild(b)});
}
monta();
const rotuloCala=()=>{$("chatcala").textContent=calado?"🔇 Conversa dos outros silenciada":"🔔 Ouvindo os outros"};
$("chatbtn").onclick=()=>{ART.unlock();if(aberto()){fecha();return}rotuloCala();$("chatmic").hidden=!G.rede();$("chat").hidden=false};
$("chatfecha").onclick=fecha;
$("chatcala").onclick=()=>{calado=!calado;try{localStorage.setItem("rabo_calado",calado?"1":"0")}catch(e){}rotuloCala()};
$("chatmic").onclick=grava;
$("chatform").onsubmit=e=>{e.preventDefault();const i=$("chattexto"),x=i.value.trim().slice(0,60);if(!x)return;i.value="";i.blur();envia({x})};
for(const n of["keydown","keyup"])$("chattexto").addEventListener(n,e=>e.stopPropagation());
window.CONVERSA={chegou,fecha,limpa(){fecha();$("papo").textContent=""},
 voz(t,nome,a){if(calado)return;linha(t,nome,"🎤 recado de voz");G.fala(t,"🎤",true);ART.ouvir(a)}};
})();
