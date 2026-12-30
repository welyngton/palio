# Palio 1687

Jogo de corrida no Palio de Siena, ambientado em 1687, com cara de Super Nintendo. Roda no navegador do celular, do dobrável, do tablet e do PC.

**Jogar:** https://welyngton.github.io/palio/

## O jogo

Só há um modo: a história. Você mora com os avós, Nono Dorvalino e Nona Pina, na Ferraria Dal Pra, de onde saem as ferraduras do Palio. No seu aniversário, a Nona lhe dá dez scudi. Você resolve apostar, ganha setenta e compra o primeiro cavalo. Depois vêm treino, acessórios, cavalos melhores e o Palio de 2 de julho. Entre uma corrida e outra dá para apostar uma vez.

- Cavalos que se encostam se desequilibram e, se não separarem, caem e se machucam.
- O chicote dá velocidade e aumenta o risco de ferimento.
- Mais de um ferimento grave pode aposentar o cavalo.
- Treinar, vencer e apresentar o cavalo aumenta o preço de venda.

| Ação | Teclado | Toque |
|---|---|---|
| Galope | ↑ ou W | botão Galope |
| Rédea | ← → ou A D | metade esquerda da tela |
| Chicote | Espaço | botão Chicote |
| Pausa | P ou Esc | botão no canto |

## História e licenças

Contradas, cores, rivalidades e regras vêm da [Wikipédia italiana](https://it.wikipedia.org/wiki/Palio_di_Siena). O jogo toma liberdades: o dono compra o próprio cavalo, dez contradas correm, as rivalidades são as atuais e há um Palio em agosto. Os personagens são inventados, com exceção da família Chigi e da vila de Cetinale.

## Desenvolvimento

Sem dependências e sem etapa de build: HTML, CSS, módulos JavaScript e WebGL 2.

```
python3 -m http.server 8123
node --test tests/jogo.test.mjs
node tests/e2e.cjs http://localhost:8123/
```

`tools/` tem os geradores dos sprites (pré-renderizados em baixa resolução com three.js) e dos cenários do estábulo.

## Créditos

- Modelo e animação de base do cavalo: Quaternius, *Ultimate Animated Animals*, CC0.
- Fontes: Jersey 15 e Jacquard 24, licença OFL (em `fonts/`).
- Música: arranjo próprio sobre *La Folia*, tema de domínio público, sintetizado no navegador.
