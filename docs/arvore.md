# Árvore de habilidades

- Código em `js/arvore.js`, dados em `S.skt`: `{pts, reta, limpo, nos}`. Existe em fichas de personagem e nos modelos delas; criaturas não têm.
- Ramo: `req` são os ids anteriores; `um:true` exige só um deles. O editor não deixa criar ciclos.
- Ao desbloquear, os efeitos (`ef`) mudam a ficha e o que foi aplicado fica em `ap`. Bloquear desfaz só o que está em `ap` e devolve `pago` pontos.
- Habilidades, barras e armas criadas pela árvore têm `no: id do ramo` e somem ao bloquear.
- Bônus de dano (`dano`) não altera a arma: é somado na rolagem por `bonusDano`.
- Modelos guardam os ramos bloqueados. Dos modelos do site, só Ordem Paranormal vem com ramos.

## Árvore de Ordem Paranormal

- `js/ordem-dados.js`: poderes, trilhas e classes em resumo (textos próprios, não os dos livros). O formato das linhas está no topo do arquivo.
- `js/ordem.js`: posição e regra de cada ramo (`NOS_OP`), escolhas, pré-requisitos e efeitos.
- No ramo salvo ficam só `op` (chave em `NOS_OP`) e `es` (escolha feita). Efeitos vindos das regras têm `op:true` e somem ao desfazer.
- O ramo abre pelo NEX da ficha, não por pontos. Se o campo se chamar "Nível", cada nível vale 5% (regra opcional de Sobrevivendo ao Horror).
- Grau de perícia é lido do bônus: +5 treinado, +10 veterano, +15 expert, descontando bônus da árvore que não são treinamento.
- Efeitos com `ni` crescem com o NEX (`escalarOP`). PV, PE e SAN que a classe dá por NEX não são automáticos.
