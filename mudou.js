/* O Pisca Games mudou de endereço. Este arquivo é a primeira coisa de cada página antiga: leva para o endereço novo o que
   está salvo neste aparelho e abre a mesma página lá.
   O app Android antigo (antes da versão 4) não sabe abrir o endereço novo: nele nada muda, a página antiga segue normal. */
(()=>{
const app=window.AndroidSalao;let versao=0;if(app)try{versao=Number(app.versao())||0}catch(e){}
if((app||/; wv\)|RaboApp|ArteCaosApp/.test(navigator.userAgent)&&/Pisca|Salao|RaboApp|ArteCaosApp/.test(navigator.userAgent))&&versao<4)return;
try{window.stop()}catch(e){}
const pinta=()=>{document.documentElement.innerHTML='<head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pisca Games</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;text-align:center;padding:24px;box-sizing:border-box;background:#1a1326;color:#fff1db;font:17px/1.5 system-ui,sans-serif}a{color:#f2cb58}</style></head><body><div><p>O Pisca Games mudou de endereço.<br>Levando seu progresso…</p><p id="s" hidden><a id="a">Abrir os jogos</a></p></div></body>'};
pinta();setTimeout(()=>{const s=document.getElementById('s'),a=document.getElementById('a');if(s){a.href='https://jogos.piscapisca.art.br'+'/'+location.pathname.replace(/^\/jogos\/?/,'')+location.search+location.hash;s.hidden=false}},9000);
(async()=>{
const NOVO='https://jogos.piscapisca.art.br',ir='/'+location.pathname.replace(/^\/jogos\/?/,'').replace(/^\/+/,'')+location.search+location.hash;
const limite=(p,ms)=>Promise.race([p,new Promise(ok=>setTimeout(ok,ms))]);
const dados={};let obras=[],entrada='';
try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^firebase|^(salao_pisca_uid|salao_sala|salao_quer_senha|salao_aviso_google|pisca_)/.test(k))dados[k]=localStorage.getItem(k)}}catch(e){}
/* quem já estava com a conta aberta entra direto do outro lado */
const banco=(nome,loja)=>new Promise(ok=>{let novo=false;const r=indexedDB.open(nome);r.onupgradeneeded=()=>{novo=true;r.transaction.abort()};r.onerror=()=>ok([]);r.onsuccess=()=>{const b=r.result;if(novo||!b.objectStoreNames.contains(loja)){b.close();return ok([])}const g=b.transaction(loja).objectStore(loja).getAll();g.onsuccess=()=>{b.close();ok(g.result)};g.onerror=()=>ok([])}});
try{const l=await limite(banco('firebaseLocalStorageDb','firebaseLocalStorage'),3000)||[];let u=(l.find(x=>/^firebase:authUser:/.test(x.fbase_key))||{}).value;
 if(!u)for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^firebase:authUser:/.test(k))u=JSON.parse(localStorage.getItem(k))}
 if(u&&u.stsTokenManager){const t=u.stsTokenManager;entrada=t.accessToken||'';
  if(!(t.expirationTime>Date.now()+60000)){const r=await limite(fetch('https://securetoken.googleapis.com/v1/token?key='+u.apiKey,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(t.refreshToken)}),6000);entrada=r&&r.ok?(await r.json()).id_token:''}}}catch(e){}
/* quadros do Arte & Caos: os mais novos primeiro, até uns 25 MB */
try{const l=(await limite(banco('arte-e-caos-galeria','obras'),4000)||[]).sort((a,b)=>b.when-a.when);let soma=0;
 const url=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
 for(const o of l){const n={};for(const[k,v]of Object.entries(o))n[k]=v instanceof Blob?{$b:await url(v)}:v;const t=JSON.stringify(n).length;if(soma+t>25e6)break;soma+=t;obras.push(n)}}catch(e){}
const f=document.createElement('form');f.method='POST';f.action=NOVO+'/ponte';f.hidden=true;
for(const[k,v]of Object.entries({dados:JSON.stringify(dados),obras:JSON.stringify(obras),entrada:entrada||'',ir})){const i=document.createElement('input');i.type='hidden';i.name=k;i.value=v;f.appendChild(i)}
document.body.appendChild(f);f.submit();
})();
})();
