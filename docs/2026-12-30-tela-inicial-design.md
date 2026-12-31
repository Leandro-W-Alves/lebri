# Tela inicial e separação em arquivos

**Objetivo:** abrir em uma tela inicial com um cartão por área, com o código de cada área no seu próprio arquivo.

**Decisão:** vários arquivos (substitui a regra de "arquivo único"), carregados por um só `index.html`.
- Arquivo único: mais fácil de enviar, mas difícil de editar. Descartado pelo usuário.
- Uma página HTML por área: descartada, pois trocar de página derruba a conexão P2P da campanha.

**Regras**
- Scripts comuns, não `type="module"`: módulos não funcionam ao abrir o arquivo direto do disco.
- Os arquivos compartilham o mesmo escopo global. `nucleo.js` vem primeiro e `app.js` por último.
- Chaves e formato dos dados salvos não mudam.
- Modelos do usuário ficam em `DB.modelos` (`js/modelos.js`), no formato de uma ficha, com o nome em `modelo`. O arquivo exportado leva `tipo: "forja-modelo"`. Campo novo na ficha: incluir também em `limpaModelo()`, senão ele se perde no modelo.
- Nova área: criar `js/<area>.js`, incluir no `index.html` e registrar em `MENU` e `AREAS` (`app.js`) e em `info` (`inicio.js`).
