# Palio 1687

Jogo de corrida 2D no navegador, com gráficos inspirados nos anos 90, ambientado no Palio de Siena de 1687.

**Jogar:** https://welyngton.github.io/palio/

Você nasce em uma das 17 contradas com vinte scudi no bolso. Aposte, compre um ronzino, treine, equipe, venda, compre um cavalo melhor e vença o Palio de Provenzano em 2 de julho.

## Controles

| Ação | Teclado | Toque |
| --- | --- | --- |
| Galopar | Seta para cima ou W | Galope |
| Puxar para dentro | Seta direita ou D | Dentro |
| Abrir para fora | Seta esquerda ou A | Fora |
| Chicote | Espaço | Chicote |
| Pausa | P ou Esc | II |

## Desenvolvimento

Sem dependências e sem build: JavaScript puro, com todos os gráficos e sons gerados por código.

```sh
python3 -m http.server 8123      # abre em http://localhost:8123
node --test tests/jogo.test.mjs  # regras, economia e física
node tests/bot.mjs               # dificuldade de cada corrida
node tests/e2e.cjs               # telas em celular, dobrável, tablet e PC (precisa do Playwright)
```

## História e licenças do jogo

Contradas, rivais e regras vêm da [Wikipedia](https://it.wikipedia.org/wiki/Palio_di_Siena). A vitória de 2 de julho de 1687, atribuída ao Bruco, vem de [ilpalio.org](https://www.ilpalio.org/vittorie1633-1691.htm). No Palio real os cavalos são sorteados; aqui você compra o seu. O limite de dez contradas, as rivalidades atuais e a corrida de agosto são posteriores a 1687.

Fontes Jacquard 24 e Jersey 15, sob a SIL Open Font License (em `fonts/`).
