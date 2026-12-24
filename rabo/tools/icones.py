# Desenha os ícones das armas novas (17 a 29). Uso: python3 tools/icones.py
import base64,pathlib
from playwright.sync_api import sync_playwright
JS=r'''()=>{const out=[];const INK="#231018";
const D=[
 /*galinha*/(x,f,p,el)=>{el(58,72,34,27,"#fff");el(84,44,20,20,"#fff");p(78,26,84,12,90,24,98,16,98,32);f("#e2364f");p(100,42,122,48,100,56);f("#ffb02e");el(90,40,4,4,INK);p(26,62,8,40,34,48,28,28,50,52);f("#fff");el(56,74,18,12,"#e8e4da");x.beginPath();x.moveTo(48,98);x.lineTo(44,116);x.moveTo(70,98);x.lineTo(76,116);x.stroke()},
 /*pernilongo*/(x,f,p,el)=>{el(48,44,26,13,"#d6f3ff");el(78,40,26,13,"#d6f3ff");el(62,66,30,14,"#5a4a42");el(94,58,13,13,"#5a4a42");el(98,55,4,4,"#ff4a4a");x.beginPath();x.moveTo(104,64);x.lineTo(122,96);for(const a of[42,60,78]){x.moveTo(a,76);x.lineTo(a-12,110)}x.stroke();el(120,104,6,9,"#e2364f")},
 /*picole*/(x,f,p,el)=>{x.beginPath();x.roundRect(54,82,16,38,6);f("#e0b76a");x.beginPath();x.roundRect(34,8,56,84,26);f("#ff6f9c");x.fillStyle="#ffffff99";x.fillRect(46,24,9,46);p(70,8,90,20,78,30);f("#1d1630")},
 /*aspirador*/(x,f,p,el)=>{el(46,84,34,28,"#e2364f");el(34,110,10,10,"#333");el(64,110,10,10,"#333");x.lineWidth=14;x.beginPath();x.moveTo(52,62);x.bezierCurveTo(60,8,100,14,100,62);x.stroke();x.strokeStyle="#9aa4b2";x.lineWidth=8;x.stroke();x.strokeStyle=INK;x.lineWidth=5;p(88,58,112,58,120,92,80,92);f("#666f80");el(46,80,10,10,"#ffd23f")},
 /*rapadura*/(x,f,p,el)=>{const g=x.createRadialGradient(64,70,6,64,70,62);g.addColorStop(0,"#fff6a0");g.addColorStop(1,"#fff6a000");x.fillStyle=g;x.fillRect(0,0,128,128);p(26,56,48,40,110,48,90,66);f("#d9974a");p(26,56,90,66,90,104,26,92);f("#a9662a");p(90,66,110,48,110,86,90,104);f("#8a4f1c");el(68,24,26,8,"#ffe36a");el(68,24,14,3,"#1d163000")},
 /*dupla*/(x,f,p,el)=>{el(46,50,28,28,"#ff8a3d");el(82,78,28,28,"#ffd23f");x.font="bold 40px sans-serif";x.fillStyle=INK;x.textAlign="center";x.fillText("x2",82,92)},
 /*tampa*/(x,f,p,el)=>{el(64,70,52,44,"#aab4c2");el(64,66,36,30,"#c8d0dc");el(64,62,12,12,"#333");x.strokeStyle="#fff";x.beginPath();x.arc(64,70,42,3.6,4.6);x.stroke()},
 /*cipo*/(x,f,p,el)=>{x.lineWidth=12;x.beginPath();x.moveTo(20,118);x.bezierCurveTo(90,100,30,60,104,16);x.stroke();x.strokeStyle="#6f9a2e";x.lineWidth=7;x.stroke();x.strokeStyle=INK;x.lineWidth=4;el(34,70,16,9,"#8fce3a");el(88,56,16,9,"#8fce3a");el(106,16,9,9,"#8a5a2c")},
 /*furadeira*/(x,f,p,el)=>{x.beginPath();x.roundRect(14,40,62,38,10);f("#2f8fe0");p(34,76,60,76,52,116,30,116);f("#1f5fa8");p(76,48,90,48,90,70,76,70);f("#8d99a8");p(90,52,122,59,90,66);f("#dfe6ee");x.beginPath();x.moveTo(96,53);x.lineTo(102,65);x.moveTo(107,56);x.lineTo(111,62);x.stroke()},
 /*ratoeira*/(x,f,p,el)=>{p(8,86,100,86,120,104,28,104);f("#c98f4f");p(8,86,28,104,28,114,8,96);f("#8a5a2c");p(28,104,120,104,120,114,28,114);f("#a9703a");x.strokeStyle="#9aa4b2";x.lineWidth=7;x.beginPath();x.moveTo(26,88);x.bezierCurveTo(30,20,92,20,96,88);x.stroke();x.strokeStyle=INK;x.lineWidth=4;p(72,90,104,94,98,66);f("#ffd23f");el(92,86,4,4,"#e0a020")},
 /*trio*/(x,f,p,el)=>{x.beginPath();x.roundRect(10,54,108,48,8);f("#b06cff");for(const a of[30,64,98]){x.beginPath();x.roundRect(a-15,22,30,34,4);f("#333a4a");el(a,39,9,9,"#8d99a8")}el(34,106,13,13,"#222");el(94,106,13,13,"#222");x.fillStyle="#ffd23f";x.fillRect(18,70,92,12)},
 /*troca*/(x,f,p,el)=>{x.lineWidth=13;for(const[a,b,cor]of[[3.4,5.9,"#2fd3bd"],[.26,2.76,"#ff8a3d"]]){x.strokeStyle=INK;x.lineWidth=20;x.beginPath();x.arc(64,64,40,a,b);x.stroke();x.strokeStyle=cor;x.lineWidth=12;x.stroke()}x.strokeStyle=INK;x.lineWidth=4;p(84,44,118,34,106,70);f("#2fd3bd");p(44,84,10,94,22,58);f("#ff8a3d")},
 /*urubu*/(x,f,p,el)=>{p(64,52,6,28,22,58,8,56,30,76,58,74);f("#2b2533");p(64,52,122,28,106,58,120,56,98,76,70,74);f("#2b2533");el(64,74,18,26,"#383042");el(64,44,14,14,"#c05a5a");p(58,50,70,50,64,68);f("#ffd23f");el(58,40,3,3,"#fff");el(70,40,3,3,"#fff")}
];
for(const d of D){const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");x.lineJoin="round";x.lineCap="round";x.lineWidth=5;x.strokeStyle=INK;
 const f=k=>{x.fillStyle=k;x.fill();x.stroke()},p=(...a)=>{x.beginPath();x.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)x.lineTo(a[i],a[i+1]);x.closePath()},el=(a,b,rx,ry,k)=>{x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);f(k)};
 d(x,f,p,el);out.push(c.toDataURL("image/webp",.92))}
return out}'''
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.set_content("<html></html>")
    for i,u in enumerate(pg.evaluate(JS)):pathlib.Path(f"assets/weapons/{17+i}.webp").write_bytes(base64.b64decode(u.split(",")[1]))
    b.close()
