# Bestiário

- Criatura: ficha com `criatura:true`, em `DB.criaturas`. Modelos do usuário em `DB.modelosCriatura`, separados dos de personagem.
- Usa o editor de `js/ficha.js`; nomes, ordem dos blocos e modelos prontos ficam em `js/bestiario.js` (`T_CRI`, `PADRAO_CRI`, `ABAS_CRI`, `MODELOS_CRI`).
- Ataques têm teste (`d` dados, `b` bônus) além do dano. Em "Ability Scores", `d` são dados extras.
- As rolagens de criatura aparecem só na tela do mestre, não na campanha.
- Oblívio: ver [oblivio.md](oblivio.md).

## Blocos personalizados (fichas, criaturas e modelos)
- Ficam em `S.blocos`: `{id, n, itens:[{n,t}]}`. O `id` começa com "x" e também é a chave da posição em `S.layout`.
- Ao gerar um modelo a partir de uma ficha ou criatura, vai o bloco com o nome, sem os itens.
- Criaturas não mostram a linha "Blocos ocultos"; "Restaurar layout" traz de volta o que foi ocultado.
