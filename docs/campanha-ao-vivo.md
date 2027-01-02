# Campanha ao vivo

`js/rede.js` cuida da conexão e das permissões. `js/fichas-mesa.js` cuida do painel lateral, da ficha completa e da aba Jogadores.

## Conexão

- Direta entre navegadores (PeerJS). Mestre e jogador precisam estar com o site aberto. O servidor público do PeerJS só apresenta um ao outro.
- Ordem: o jogador manda `quem` com um número aleatório, o mestre responde `sou` com a assinatura, e só então o jogador manda `oi` com perfil e fichas.
- A chave do mestre (`c.chave`) nasce com a campanha e nunca vai para os jogadores. O link é `#convite=CÓDIGO.marca`, e a marca é um resumo da chave pública. Quem entra só pelo código confia na primeira resposta e guarda a chave (`c.mpub`).
- Cada `save()` chama `avisarMesa()`, que envia as fichas alteradas em até 350 ms. O mestre repassa a cada jogador só os pedaços que mudaram (`visao`).
- A conexão volta sozinha quando cai.
- Limites por campanha em `LIMITE_REDE`.

## Quem vê o quê

- Toda ficha entra privada (`pub: false`). Dono e mestre podem trocar, e vale a última escolha.
- Privada: os outros jogadores recebem só nome, foto e dono. Pública: recebem a ficha inteira, só para leitura.
- O mestre sempre recebe a ficha inteira, sem a árvore (o que ela dá já está na ficha).
- A ficha completa dos jogadores fica só no navegador do mestre, não na nuvem dele. As públicas ficam só na memória dos outros jogadores.
- Pelo painel, o mestre muda apenas as barras. Quem altera é o navegador do dono, depois de conferir a origem.

## Combate

`mesaPublica` (em `js/mesa.js`) decide o que sai do navegador do mestre:

- PV só de quem tem `grupo: true`: fichas dos jogadores e fichas públicas do mestre. Bestiário e nomes digitados começam ocultos. O mestre troca no botão de cada participante.
- O mestre pode ocultar um participante na aba Combate. O grupo não recebe os dados desse participante e lê "Vez do mestre" no turno dele.
- O histórico do grupo (`c.publico`) é separado do histórico do mestre (`c.registro`).
- O mestre compartilha o link do Owlbear Rodeo com todos os membros. Remover o link do Lebri não revoga convites já copiados.

## Controle

- Remover jogador: bloqueia o perfil (`c.banidos`). Outro perfil ainda entra com o mesmo código, então gere também um novo link.
- Gerar novo link: troca o código e desconecta todos. Quem entra pelo novo link mantém os personagens, porque a chave do mestre é a mesma.
- Desvincular: a ficha sai da mesa (`c.tiradas`) e só volta se o jogador a adicionar de novo.
