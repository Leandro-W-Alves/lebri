# Oblívio RPG (Playtest 1.4)

- Sistema de rolagem `obl` em `SIS`; regras, tabelas, blocos e modelos prontos ficam em `js/oblivio.js`. Dados próprios em `S.obl`.
- Aspectos: item de `defs` com `de:[atributo, atributo]`; valor = metade da soma, arredondada para baixo, + bônus (`b`). A Proteção soma o `pr` dos equipamentos carregados.
- Barras: `pe` (Estresse, começa em 0), `asp` (máximo vem do Aspecto), `lme` (limite da Ameaça), `turno` (volta ao máximo em "Novo turno").
- Conhecimento com `e:true` é especializado (+2).
- Ameaça: LME = nível x 10 + Carne ou Determinação; Limiar = LME / regiões; perde uma região a cada Limiar, menos as intrínsecas.
- Onde o livro diverge entre o capítulo e a ficha do final, vale o capítulo.
- Fichas antigas do modelo "Oblivio RPG" não são convertidas.
