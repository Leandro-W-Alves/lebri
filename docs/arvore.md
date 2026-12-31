# Árvore de habilidades

- Código em `js/arvore.js`, dados em `S.skt`: `{pts, reta, limpo, nos}`. Existe em fichas de personagem e nos modelos delas; criaturas não têm.
- Ramo: `req` são os ids anteriores; `um:true` exige só um deles. O editor não deixa criar ciclos.
- Ao desbloquear, os efeitos (`ef`) mudam a ficha e o que foi aplicado fica em `ap`. Bloquear desfaz só o que está em `ap` e devolve `pago` pontos.
- Habilidades, barras e armas criadas pela árvore têm `no: id do ramo` e somem ao bloquear.
- Bônus de dano (`dano`) não altera a arma: é somado na rolagem por `bonusDano`.
- Modelos guardam os ramos bloqueados. Dos modelos do site, Ordem Paranormal e D&D 5.5 vêm com ramos. O limite é de 600 ramos (`LIMITE_NOS`).

## Árvore de Ordem Paranormal

- `js/ordem-dados.js`: poderes, trilhas e classes em resumo (textos próprios, não os dos livros). O formato das linhas está no topo do arquivo.
- `js/ordem.js`: posição e regra de cada ramo (`NOS_OP`), escolhas, pré-requisitos e efeitos.
- No ramo salvo ficam só `op` (chave em `NOS_OP`) e `es` (escolha feita). Efeitos vindos das regras têm `op:true` e somem ao desfazer.
- O ramo abre pelo NEX da ficha, não por pontos. Se o campo se chamar "Nível", cada nível vale 5% (regra opcional de Sobrevivendo ao Horror).
- Grau de perícia é lido do bônus: +5 treinado, +10 veterano, +15 expert, descontando bônus da árvore que não são treinamento.
- Efeitos com `ni` crescem com o NEX (`escalarOP`). PV, PE e SAN por NEX: ver `docs/ativos.md`.

## Roda de classes de D&D 5.5

- `js/dnd-dados.js` (classes e subclasses) e `js/dnd-opcoes.js` (talentos, invocações, metamagias, manobras, espécies e antecedentes): resumos próprios do Livro do Jogador 2024. O formato das linhas está no topo de cada arquivo.
- `js/dnd.js`: posição dos ramos (`NOS_DD`: espécie e antecedente no centro, 12 raios de 20 níveis), escolhas e cálculos.
- No ramo salvo ficam só `dd` (chave em `NOS_DD`) e `ed`: `r` são as respostas de cada pergunta, `pv` o dado de vida do nível e `ini` marca a primeira classe.
- `montarDD(ramo)` devolve juntas as perguntas (`qs`) e o que o ramo dá (`g`). `somaDD()` junta os ganhos de todos os ramos ligados.
- Multiclasse: exige 13 no atributo primário da nova classe e no das atuais (Guerreiro aceita Força ou Destreza; Guardião, Monge e Paladino exigem os dois). Transformações e passivas ligadas não contam.
- `calcularDD()` roda a cada mudança na árvore e ao abrir a ficha. Atualiza PV, Bônus de Proficiência, perícias, Dados de Vida, espaços de magia, recursos e identidade.
- O último cálculo fica em `S.dnd`, e só a diferença é aplicada. Por isso os ajustes feitos à mão e os recursos gastos são mantidos. As barras calculadas têm `no: "nddb..."`.
- Não são calculados: CA, Percepção Passiva, Iniciativa, salvaguardas e lista de magias.
