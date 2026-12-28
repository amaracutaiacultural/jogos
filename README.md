# Salão de Jogos

Site: https://amaracutaiacultural.github.io/jogos/

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| Lista, cartões e visual do Salão | `index.html` |
| Login, apelido, quem está online, convites, notas e ranking | `salao.js` |
| Configuração do Firebase e "quem joga o quê" | `comum.js` |
| Caixa de ideias, apelido nos jogos e contagem de partidas | `ideias.js` |
| Tutorial "Como jogar" (todo jogo precisa de um) | `tutorial.js` |
| Selo "ATUALIZANDO" | `atualizando.json` |
| Regras de segurança (cópia; valem as do console do Firebase) | `arte/firestore.rules` |

## Login único (projeto Firebase `arte-e-caos`; tudo em `comum.js`)
- **Convidado:** só um apelido. Sem ranking, chat, convites, notas ou ideias.
- **Conta:** apelido + senha (e-mail/senha do Firebase com `<apelido>@piscagames.example.com`, que não recebe e-mail). Precisa de **E-mail/senha** ligado em Authentication → Sign-in method.
- **Quem jogava com Google:** entra uma última vez e cria senha na mesma conta (pontos e skins continuam).
- **Recuperação:** código mostrado uma vez; só funciona depois de publicar no console a regra `salao_recupera` de `arte/firestore.rules`.
- **Dentro do Pisca Pisca:** `?de=pisca#jogador=Nome`, emoldurado por `https://pisca-pisca.onrender.com`, entra direto como convidado. A moldura precisa de `allow="fullscreen; microphone; clipboard-write; web-share; accelerometer; gyroscope"`.
- **Não mude o e-mail inventado:** ele é o login de todo mundo.

## Jogo novo
1. Coloque o `.html` na raiz e o cartão em `index.html`.
2. No fim do jogo: `<script src="ideias.js" data-jogo="Nome" defer></script>`.
3. Para entrar no ranking: acrescente o fim de partida na tabela `FIM` em `ideias.js`.

## Exceções
- **Apps APK e Mar Compartilhado:** ainda abrem sem login.
- **Rabo Solto (APK):** o app atual usa a conta antiga (projeto `rabo-solto`). O site já usa a do Salão.
- **Mutirão:** não tem vencedor, fica fora do ranking.
- **Maracutaia Tycoon:** ranking por recordes (coleção `salao_recordes`), fora dos pontos. O save fica no aparelho.
- **Maracutaia-Tycoon.apk:** app próprio, pede o login Google na primeira vez e joga sem internet. `maracutaia-sw.js` faz o mesmo no navegador (iPhone). Chave de assinatura fora daqui.
- **Mar Compartilhado:** código em outro repositório (privado), roda no Render.

## Cuidado
Quem editar a partir de uma cópia antiga desfaz as mudanças. Baixe a versão atual antes.

## App Android do Salão (Salao-de-Jogos.apk)
- Com internet o app mostra o site (atualizações aparecem sozinhas); sem internet usa a cópia que vai dentro dele.
- Entra como convidado ou com apelido e senha, dentro do app. O Google (só para quem já jogava) abre no navegador: `app-entrar.html`.
- Código em `salao-apk-fonte.zip`. A chave de assinatura NÃO fica aqui: sem ela uma versão nova não atualiza o app instalado.
- Os APKs antigos (Arte, Rabo Solto, Edgar, Empilha) não têm mais botão no site.

## Avisos de convite
Som e aviso no celular ficam em `comum.js` e `aviso-sw.js`. Funcionam com o Salão ou um jogo aberto (mesmo em segundo plano por um tempo); com tudo fechado, ainda não.

## Capas e descrições
Cada jogo tem `capa-<nome>.webp` (600×360, ilustração própria) e a descrição no cartão em `index.html`. O tema visual está no bloco `<style id="tema">`.

## Compartilhar no Pisca Pisca

Todo jogo (inclusive os novos) cria a imagem do resultado com `compartilhar.js`: `PiscaShare.aoTerminar(dados)` no fim da partida e `PiscaShare.botao(el, dados)` no ranking. Nada é enviado sem o toque da pessoa.

## Login do Pisca Pisca (jogos abertos dentro do Pisca)

`login-pisca.js` (carregado pelo `comum.js` só quando o jogo está embutido no Pisca) pede um passe
(`pisca-games:login-ola`), recebe um custom token do Firebase `arte-e-caos` (`pisca-games:passe`, com
`token`, `apelido`, `ligada`) e entra sozinho. Se `ligada` for falso, a tela inicial oferece juntar a
conta antiga (`pisca-games:ligar` / `pisca-games:ligado`). Sem resposta do Pisca, segue como convidado.
