# Créditos

| O que | Origem | Autor | Licença |
|---|---|---|---|
| Lagartixas, casa/plantas do quintal, ícones das armas, explosão | renderizados para este jogo (`tools/lagartixas.py` + materiais de `gecko.py`; `quintal.py`, `fx.py`) | feitos para o Rabo Solto | do projeto |
| Fundos pintados e em 3D da Cozinha, Praia, Serra Gelada, Arraiá e Lua; miniaturas desses mapas | pintados e renderizados para este jogo (`tools/cozinha.py`, `tools/mapas.py`; a textura de madeira da cozinha é a `terrain/madeira.webp`, Poly Haven CC0) | feitos para o Rabo Solto | do projeto |
| Céu, cidade e prédios dos mapas urbanos | renderizados para este jogo (`tools/urbano.py`) | feitos para o Rabo Solto | do projeto |
| Músicas, ambientes por mapa e variações de impacto | sintetizados para este jogo (`tools/musica.py`, `tools/sons.py`) | feitos para o Rabo Solto | do projeto |
| Texturas (tijolo, terra, madeira, reboco) e céu/árvores (HDRI garden_nook) | polyhaven.com | Poly Haven | CC0 |
| Fumaça, poeira, clarão, faísca (Particle Pack) | opengameart.org/content/particle-pack-80-sprites | Kenney | CC0 |
| Efeitos sonoros (100 CC0 SFX) | opengameart.org/content/100-cc0-sfx | rubberduck | CC0 |
| Sons de água (40 CC0 water / splash / slime) | opengameart.org/content/40-cc0-water-splash-slime-sfx | rubberduck | CC0 |
| Pássaros (Park ambiences) | opengameart.org/content/park-ambiences | Thimras | CC0 |
| Vozes: sintetizadas com Piper (modelos pt_BR faber, jeff, cadu) | huggingface.co/rhasspy/piper-voices; dados de github.com/OHF-Voice/voice-datasets | projeto Piper / OHF | dados CC0 (conforme MODEL_CARD) |
| Fonte Lilita One | github.com/google/fonts | Juan Montoreano | OFL 1.1 (`assets/ui/OFL.txt`) |

O programa Piper é usado só para gerar os arquivos de voz; não vai dentro do jogo. Nada foi comprado nem extraído de jogo comercial.

- MQTT.js (client/vendor/mqtt.min.js), licença MIT: usado no ranking geral.
- Acessórios, objetos de cenário e ícones das armas novas: desenhados para o Rabo Solto.
- Ícones das armas 17 a 29, itens novos da loja, objetos de cenário e nuvens: desenhos originais feitos para o jogo (tools/icones.py, client/art.js, client/fx.js).

- Ícone da Língua-Gancho (`weapons/31.webp`): desenhado para o jogo por `tools/gancho.py`.

## Login e conta
- Firebase JavaScript SDK 12 (Google), licença Apache 2.0, em `client/vendor/firebase-*-compat.js`.

## Sons, arquivo por arquivo

As três páginas de origem foram conferidas em 27/12/2026 e marcam CC0.

| Arquivo em `assets/` | Origem | Licença |
|---|---|---|
| `audio/agua.mp3` | splash_03.ogg, rubberduck, opengameart.org/content/40-cc0-water-splash-slime-sfx | CC0 |
| `audio/agua2.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/amb_caverna.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/amb_cidade.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/amb_cozinha.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/amb_lua.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/amb_noite.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/amb_praia.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/amb_sertao.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/amb_vento.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/ambiente.mp3` | pássaros, Thimras, opengameart.org/content/park-ambiences | CC0 |
| `audio/ceramica.mp3` | pot_01.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/chinelo.mp3` | slam_05.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/gancho.mp3` | gerado por `tools/gancho.py` | do projeto |
| `audio/solta.mp3` | gerado por `tools/gancho.py` | do projeto |
| `audio/explosao.mp3` | explosion.ogg e slam_01.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/explosao2.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/explosao3.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/impacto.mp3` | hit_01.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/impacto2.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/impacto3.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/impacto4.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/lingua.mp3` | plop_01.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/pulo.mp3` | spring_02.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/quica.mp3` | wooden_01.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/quica2.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/selecao.mp3` | switch_01.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/sumico.mp3` | bell_01.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/tijolo.mp3` | slam_03.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/tijolo2.mp3` | gerado por `tools/sons.py` | do projeto |
| `audio/tiro.mp3` | shot_01.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `audio/vitoria.mp3` | gong_01.ogg, rubberduck, opengameart.org/content/100-cc0-sfx | CC0 |
| `music/baiao.mp3` | gerado por `tools/musica.py` | do projeto |
| `music/baiao_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/bossa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/bossa_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/caverna.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/caverna_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/choro.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/choro_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/lua.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/lua_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/noite.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/noite_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/quadrilha.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/quadrilha_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/serra.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/serra_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/urbano.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/urbano_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/viola.mp3` | gerado por `tools/sons.py` | do projeto |
| `music/viola_tensa.mp3` | gerado por `tools/sons.py` | do projeto |
