# Transformações, passivas, custos e regras de Ordem Paranormal

## Efeitos ligáveis (`js/efeitos.js`)

- `S.transf` e `S.passivas`: `{n, t, ef, on, ap, k}`. Usam os mesmos efeitos da árvore (`docs/arvore.md`); `k` faz o papel do id do ramo e marca (`no`) as barras e armas criadas.
- Transformações: só uma ativa, até 12 bônus. Passivas: várias ligadas, até 2 bônus em cada (`LIMITE_EF`).
- Desligar um bônus de barra tira só a vida que ele deu (`dv`), então ligar e desligar não cura, e quem tem 1 ou mais não cai a 0.
- Bônus ligados não contam para pré-requisitos, grau de perícia nem para o cálculo da classe (`atrBase`, `grauDe`).
- Sempre use `desligarAtivo` antes de excluir ou mudar os efeitos de um item ligado.
- Criaturas não têm chaves; em Oblívio só as passivas (Próteses e Amparos).
- `S.habs[].cu`: `{b: barra, q: custo, r: rolagem}`. O botão Usar só desconta e rola.
- Modelos guardam os bônus definidos, sempre desligados. "Usar como modelo" a partir de uma ficha não leva esses textos.

## Regras na ficha (`js/ordem-ficha.js`, dados em `S.op`)

- `valorOP(k)`: máximo de PV, PE, SAN ou PD pela classe, NEX, atributos, árvore, bônus ligados e extras (`S.op.ex`). Só muda as barras pelo botão Calcular pela classe.
- Transcender não dá a Sanidade daquele NEX, exceto na regra de Nível. Quem veio de sobrevivente soma o ganho da nova classe ao que já tinha.
- Pontos de Determinação: a barra de PE vira PD e a de Sanidade fica escondida (`oc`), não é apagada. `S.op.pd` guarda os valores para a volta.
- Nível: `S.nivel` vira "Nível" (move a árvore e as contas) e `S.op.nex` guarda a exposição.
