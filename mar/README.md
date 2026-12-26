# Mar Compartilhado
Batalha naval de 2 a 8 jogadores num só oceano.

## Rodar
    npm ci
    npm test            # regras e sigilo
    npm run build
    npm start           # http://localhost:3000
Desenvolvimento: `npm start` num terminal e `npx vite client` noutro.
Testes de navegador: com o servidor ligado, `node tests/e2e.mjs` (e `tests/e2e-full.mjs` contra um servidor na porta 3001 com `BOT_MS=250`).

## Estrutura
`shared/` regras e bots · `server/` salas e rede · `client/` interface e desenho · `tools/` geram arte e sons · `tests/`

## Decisões
- TypeScript, Phaser 3, Socket.IO, servidor autoritativo. Um só serviço serve a página e o multiplayer.
- Menus em HTML; oceano em shader WebGL próprio; animações com o Phaser e CSS (sem React nem GSAP).
- Cada jogador recebe só o que pode ver (`Game.view`). Os bots usam essa mesma visão.
- Manobra só para casas nunca atacadas; uma tentativa recusada por turno, sem informar o motivo.
- Posicionamento manual: choques entre frotas são resolvidos no início, sem dizer com quem.
- Partida sem nenhum tiro por 3 rodadas é encerrada.
- Casas atingidas ficam bloqueadas; casas de água podem receber outro tiro (a bomba não revela frota aliada).

## Hospedagem (Render)
New → Web Service → este repositório. O `render.yaml` traz os comandos. No plano gratuito o serviço dorme sem uso
(a primeira visita demora) e reiniciar apaga as salas abertas. Para crescer: plano pago, depois Redis e várias instâncias.

## Ainda não feito
Contas e estatísticas na nuvem (hoje ficam no aparelho), banco de dados e migrations, recuperação de partida após o
servidor reiniciar, skins, marcação persistente de equipe (hoje é um sinal momentâneo), moderação de denúncias
(vão para o log), teste em iPhone e Android físicos.

## Apps Android e iOS
É uma PWA instalável. Para as lojas: `npm i @capacitor/core @capacitor/cli`, `npx cap init`, `webDir: dist`,
apontar o `io()` do cliente para a URL do servidor, `npx cap add android` / `ios`. iOS exige um Mac com Xcode.
