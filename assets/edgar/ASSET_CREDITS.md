# Créditos dos recursos — Edgar Aventureiro (gráficos v2)

Todos os arquivos abaixo ficam em `assets/edgar/` e são carregados por caminho relativo. O jogo não busca nenhum recurso gráfico nem fonte em endereço externo durante a partida.

Os personagens (Edgar, filhotes, Catuaba, Zé Roberto, Tay, manequim, saruê invejoso), os cenários, os cartazes, o neon, os móveis e a interface são desenhos originais feitos em código para este jogo. Os recursos de terceiros são só os listados aqui.

## Kenney (kenney.nl) — Creative Commons Zero (CC0 1.0)

- Autor: Kenney Vleugels (Kenney.nl)
- Licença: CC0 1.0, domínio público. Permite uso comercial, adaptação e redistribuição. Cópia em `assets/edgar/licenses/Kenney-CC0-LICENSE.txt`.
- Atribuição obrigatória: nenhuma (o crédito aqui é cortesia).
- De onde os arquivos vieram: do espelho público `https://github.com/shorepine/kenney` (commit `3694c6879e487c108f55677be7dd2ca75b07cc3b`), cujo `LICENSE.txt` declara CC0 para todo o conteúdo. Os primeiros pacotes foram baixados quando o site kenney.nl ainda não estava acessível no ambiente de montagem.

| Arquivo no jogo | Pacote | Arquivo original | Página do pacote | Modificações |
|---|---|---|---|---|
| `particles/smoke1.png` | Particle Pack | `smoke_01.png` | https://kenney.nl/assets/particle-pack | reduzido para 128 px; colorido em tempo de execução |
| `particles/smoke2.png` | Particle Pack | `smoke_04.png` | idem | idem |
| `particles/dirt.png` | Particle Pack | `dirt_02.png` | idem | idem |
| `particles/star.png` | Particle Pack | `star_06.png` | idem | idem |
| `particles/burst.png` | Particle Pack | `star_09.png` | idem | idem |
| `particles/flare.png` | Particle Pack | `flare_01.png` | idem | idem |
| `particles/glow.png` | Particle Pack | `circle_05.png` | idem | idem |
| `lighting/cone.png` | Light Masks | `cone_composed_a.png` | https://kenney.nl/assets/light-masks | reduzido para 256 px; tons de cinza convertidos em transparência; colorido em tempo de execução |
| `lighting/soft.png` | Light Masks | `shape_a.png` | idem | idem |
| `props/garrafa1.png` | Generic Items | `genericItem_color_103.png` | https://kenney.nl/assets/generic-items | nenhuma (só renomeado) |
| `props/garrafa2.png` | Generic Items | `genericItem_color_127.png` | idem | nenhuma (só renomeado) |
| `props/copo.png` | Generic Items | `genericItem_color_118.png` | idem | nenhuma (só renomeado) |
| `props/chope.png` | Generic Items | `genericItem_color_119.png` | idem | nenhuma (só renomeado) |
| `props/taca.png` | Generic Items | `genericItem_color_120.png` | idem | nenhuma (só renomeado) |
| `props/caneca.png` | Generic Items | `genericItem_color_121.png` | idem | nenhuma (só renomeado) |
| `props/saleiro.png` | Generic Items | `genericItem_color_123.png` | idem | nenhuma (só renomeado) |
| `props/cafeteira.png` | Generic Items | `genericItem_color_124.png` | idem | nenhuma (só renomeado) |
| `foliage/leaf1.png` | Foliage Sprites | `Flat/sprite_0033.png` | https://kenney.nl/assets/foliage-sprites | reduzido para 128 px; usado como silhueta colorida em tempo de execução |
| `foliage/leaf3.png` | Foliage Sprites | `Flat/sprite_0030.png` | idem | idem |
| `foliage/branch1.png` | Foliage Sprites | `Flat/sprite_0041.png` | idem | idem |
| `bg/bush1.png`, `bg/bush2.png` | Background Elements Remastered | `bush1.png`, `bushAlt1.png` | https://kenney.nl/assets/background-elements-remastered | recortado e reduzido; usado como silhueta colorida em tempo de execução |
| `bg/tree1.png`, `bg/tree2.png`, `bg/palm.png` | Background Elements Remastered | `tree.png`, `treeLong.png`, `treePalm.png` | idem | idem |
| `bg/cloud1.png`, `bg/cloud2.png` | Background Elements Remastered | `cloud2.png`, `cloud5.png` | idem | idem |
| `bg/seaweed1.png`, `bg/seaweed2.png`, `bg/seaweed3.png` | Fish Pack | `seaweed_green_a.png`, `seaweed_pink_a.png`, `seaweed_grass_a.png` | https://kenney.nl/assets/fish-pack | idem |
| `bg/fishbone1.png`, `bg/fishbone2.png`, `bg/rock.png` | Fish Pack | `fish_green_skeleton.png`, `fish_red_skeleton.png`, `rock_a.png` | idem | idem |

A licença CC0 do Kenney foi conferida também na página de suporte do próprio site (https://kenney.nl/support), que declara todos os pacotes como domínio público, com uso comercial permitido e sem exigência de atribuição.

## ambientCG (ambientcg.com) — Creative Commons Zero (CC0 1.0)

- Autor: ambientCG (Lennart Demes)
- Licença: CC0 1.0, conferida em https://docs.ambientcg.com/license/ ("All ambientCG assets are provided under the Creative Commons CC0 1.0 Universal License"). Atribuição obrigatória: nenhuma.
- Arquivos baixados direto do site, versão 1K-JPG, mapa de cor.

| Arquivo no jogo | Material original | Página | Modificações |
|---|---|---|---|
| `textures/plaster.jpg` | Plaster001 | https://ambientcg.com/a/Plaster001 | reduzido para 256 px, convertido em mapa de detalhe em tons de cinza (média neutra), aplicado como sobreposição suave |
| `textures/concrete.jpg` | Concrete034 | https://ambientcg.com/a/Concrete034 | idem |
| `textures/planks.jpg` | Planks037A | https://ambientcg.com/a/Planks037A | idem |
| `textures/tiles.jpg` | Tiles139 | https://ambientcg.com/a/Tiles139 | idem |

## Fontes — SIL Open Font License 1.1

| Arquivo no jogo | Fonte | Autor | Origem | Licença | Modificações |
|---|---|---|---|---|---|
| `fonts/lilita-one.woff2` | Lilita One | Juan Montoreano | pacote npm `@fontsource/lilita-one` 5.3.1 (https://fontsource.org/fonts/lilita-one) | OFL 1.1, em `licenses/LilitaOne-OFL.txt` | nenhuma (subconjunto latino, peso 400) |
| `fonts/nunito-600.woff2`, `fonts/nunito-800.woff2` | Nunito | The Nunito Project Authors | pacote npm `@fontsource/nunito` 5.3.1 (https://fontsource.org/fonts/nunito) | OFL 1.1, em `licenses/Nunito-OFL.txt` | nenhuma (subconjunto latino, pesos 600 e 800) |

A OFL pede que o aviso de direitos autorais e a licença acompanhem a fonte. Os dois arquivos estão em `assets/edgar/licenses/`.

## Biblioteca do modo online — licença MIT

| Arquivo no jogo | Biblioteca | Autor | Origem | Licença | Modificações |
|---|---|---|---|---|---|
| `lib/mqtt.min.js` | MQTT.js 5.10.1 | contribuidores do MQTT.js | pacote npm `mqtt` 5.10.1 (https://github.com/mqttjs/MQTT.js) | MIT, em `licenses/mqtt-MIT-LICENSE.md` | nenhuma |

A corrida online troca as mensagens por servidores MQTT públicos e gratuitos (broker.emqx.io e broker.hivemq.com). Só passam por eles o nome digitado, a posição na fase e os contadores da corrida.

## Bancos consultados e não usados

- OpenGameArt: a busca por cenários de bar, interiores de casa e gambá em CC0 e vista lateral não trouxe nada compatível com o estilo do jogo.
- CraftPix: o site recusa acesso automático; nada foi baixado.
- itch.io, GameArt2D, SVG Repo, Game Icons, OpenMoji, Poly Haven, Freesound e Pixabay: nenhum recurso usado até aqui.
