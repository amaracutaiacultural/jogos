/* Servidor único (pago) dos jogos do Salão: cada jogo entra num caminho próprio.
   Rabo Solto na raiz (endereço antigo continua valendo); os outros em /nome/.
   Jogo novo que precise de servidor: exportar o http.Server sem listen e somar em JOGOS. */
"use strict";
const http = require("http");
const rabo = require("./rabo/server/server.js").web;
process.env.JOGOS_JUNTOS = "1";
const JOGOS = { "/arte": require("./arte/server/server.js").server };

function destino(req) {
  for (const p in JOGOS) if (req.url.startsWith(p + "/")) { req.url = req.url.slice(p.length); return JOGOS[p]; }
  return rabo;
}
const porta = http.createServer((req, res) => {
  const barra = Object.keys(JOGOS).find(p => req.url === p || req.url.startsWith(p + "?"));
  if (barra) { res.writeHead(301, { location: barra + "/" + req.url.slice(barra.length) }); return res.end(); }
  const d = destino(req); d.emit("request", req, res);
});
porta.on("upgrade", (req, socket, head) => { const d = destino(req); d.emit("upgrade", req, socket, head); });
/* se a Marinoca falhar ao carregar, os outros jogos seguem no ar */
try { JOGOS["/marinoca"] = require("./marinoca-servidor.js").server; } catch (e) { console.error("Marinoca fora do ar:", e); }
/* o Mar é TypeScript: carrega pelo tsx e só então abre a porta */
JOGOS["/mar"] = require("./mar/node_modules/tsx/dist/cjs/api/index.cjs").require("./mar/server/index.ts", __filename).http;
porta.listen(process.env.PORT || 3000, () => console.log("Jogos na porta " + porta.address().port));
