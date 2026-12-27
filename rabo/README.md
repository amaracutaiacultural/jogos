# Rabo Solto — A guerra pelo quintal começou!

## Diagnóstico da primeira versão (backup/v1.html)
- Um arquivo só, com regras, desenho e toque misturados: um servidor não teria como reaproveitar as regras.
- Física dependente da taxa de quadros e do sorteio do aparelho: não dá para sincronizar.
- Escalada só em parede, sem teto nem fôlego; sempre 2 times de 3.

## Arquitetura (Fase 1)
- `shared/core.js`: regras e física sem DOM, passo fixo de 1/60 s, mapa gerado por semente, comandos (`fire`, `target`, `jump`, `selectWeapon`) e eventos.
- `client/game.js`: desenho, som e controles.
- `tests/core.test.js`: `node --test tests/core.test.js`.
- Rodar: abrir `index.html` (ou servir a pasta com qualquer servidor estático). Publica direto no GitHub Pages.
- Sem bibliotecas por enquanto. Phaser/TypeScript/Vite ficam para avaliar na Fase 4, quando houver sprites.

## Fase 2 (online)
O servidor (Node + Colyseus, a avaliar) importa `shared/core.js`, recebe só os comandos e é a autoridade. Falta escolher a hospedagem e conferir planos e limites atuais.

## Pendências
Servidor, salas e reconexão; sprites e cenários profissionais; dublagem, trilha e sons gravados; outros mapas; demais armas e equipamentos; bots que andam e escalam; salto para trás; campanha, treino e personalização.
Recursos externos usados: nenhum (os ícones das armas são emojis provisórios). Ainda não testado em Android/iPhone reais.


## Fase gráfica (aguardando aprovação)

- `client/art.js`: carregamento, pintura do terreno/crateras, cor dos bandos e som. `client/game.js`: cena, efeitos, interface e controles.
- `shared/core.js` não mudou: mesmas regras de combate. Versão anterior em `backup/`.
- Arte em `assets/`; scripts que a geram em `tools/` (ver CREDITS.md).
- Precisa ser servido por HTTP (ex.: `python3 -m http.server`); abrindo o index.html direto do disco o som e as cores dos bandos não funcionam.
- Testes: `node --test tests/core.test.js`.
- Pendente desta fase: animações próprias de cair, afogar, comemorar e provocar (hoje são poses existentes mais movimento em código); materiais além de tijolo, terra e madeira; vozes mais expressivas; teste em aparelho real.

## Placar e avisos
- Relógio é um anel; vento é biruta + setas (sem número). Símbolo do bando é desenhado (FORMAS e forma() em game.js), não é letra, e fica na linha do nome. Deitado, relógio e vento ficam na linha dos cartões; em pé, na linha dos botões.

## Tela acesa e instrução das armas
- `client/tela.js` mantém a tela acesa na partida e na sala online (Screen Wake Lock; vídeo silencioso de reserva embutido no arquivo).
- Quem puser o jogo num iframe de outro endereço precisa de `allow="screen-wake-lock; autoplay"`.
- Não há janela nem texto fixo de arma: a explicação aparece só enquanto se segura o quadro (ou passa o mouse); ao trocar, só o nome por 1 s.
- O APK leva uma cópia dos arquivos: só muda com um APK novo (assinado com a chave que fica fora daqui).

## Língua-Gancho
- Regras em `shared/core.js` (`LING`, `linguar`, `stepLingua`); é a última arma da lista, porque servidor e clientes falam das armas pelo número.
- 3 usos por bando, 1 por vez, alcance 340, solta sozinha em 6 s, não passa a vez.
- Online só vale quando o servidor é o novo (deploy) e todos os aparelhos da sala também; senão ela nem aparece.
