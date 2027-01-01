# LebriFichas · Guia da expansão

## Primeiro acesso

Abra o index.html para usar os recursos locais. O menu Oficina contém um assistente de personagem em duas etapas e um gerador de modelos com quatro mecânicas de teste. Abra o modelo gerado para associar as perícias aos atributos corretos e montar a árvore. Na Oficina é possível agrupar modelos de personagem e de criatura em um pacote .forja de até 2 MB. A importação cria cópias e preserva os modelos anteriores.

Na ficha, use Ferramentas para calcular valores, vincular páginas de PDFs locais ou equipar um bônus como passiva. Experimente [Força] * 5 ou 10 + ([Vigor] * [Nível]). Os valores de referência são lidos ao abrir o painel. Não há escrita automática sobre os atributos. Em Regras por turno, o custo é cobrado na ativação. Finalizar meu turno reduz a duração, mesmo sem campanha. Simular em cópia cria outra ficha persistente, inclusive na conta conectada.

## Exemplo de sessão

1. Crie uma campanha e adicione os personagens. Em Combate, escolha participantes da campanha, criaturas do bestiário ou digite nomes. Deixe a iniciativa vazia para rolar um d20. As barras são copiadas no início e os PV do encontro são independentes das fichas.
2. Adicione condições e avance turnos. Cada condição do encontro perde uma rodada quando o último participante termina. As condições do combate são marcadores. Não alteram as regras da ficha. Desfazer recupera a última alteração do combate.
3. Em Mapa, envie uma imagem. Ela ocupa uma grade fixa de 12 por 8. Selecione um token e clique na casa de destino. Linha e cone partem do token. Círculo e quadrado partem da casa clicada. A régua mede em casas. A projeção abre uma janela local que pode ser capturada como janela pelo OBS.
4. A névoa é uma máscara visual. A imagem original e as posições chegam aos participantes. Evite inserir segredos no arquivo do mapa. Use as notas do mestre ou cartões privados. Revelar um cartão compartilha o texto e ocultá-lo depois não recolhe cópias anteriores.
5. Salve cenas e encontros separadamente. Cenas usam nomes para localizar tokens, então dê nomes distintos a criaturas repetidas. Os sons tocam apenas no aparelho do mestre e não são armazenados.
6. Em Testes, use 2d6+3 para soma, vantagem ou desvantagem. Use 4d6 e dificuldade 5 para contar sucessos. Na gaveta de rolagens escolha a visibilidade antes de rolar.

## Dados e limites

- Favoritos, recentes, lixeira e as últimas 12 versões manuais ficam no navegador e podem ser sincronizados com a conta. A recuperação cria um novo identificador. É preciso adicionar a cópia recuperada novamente às campanhas. Sair da conta limpa os dados locais, inclusive essas versões.
- O arquivo JSON da Oficina é para arquivamento. Não existe restauração integral pela interface. Guarde-o em local privado. Os PDFs ficam no IndexedDB e não são incluídos.
- Os mapas e cenas ocupam espaço no navegador e no documento da campanha. Evite muitas imagens. Confira os avisos locais e o estado da nuvem no perfil. Um alerta de armazenamento significa que fechar a página pode perder dados.
- A primeira abertura por localhost ou HTTPS instala o cache do aplicativo se o navegador permitir. Ao publicar, inclua também sw.js, app.webmanifest e forja.svg na raiz, além de index.html, js e css. O leitor de PDF, a autenticação e a conexão P2P dependem de recursos externos. A instalação pode variar conforme o navegador.

## Testes reproduzíveis

Use Node 20 ou posterior e Chrome instalado. Execute na raiz do projeto.

```powershell
npm.cmd install --no-save --no-package-lock playwright-core
node tests/fluxos.cjs
node tests/mesa.cjs
node tests/offline.cjs
```

O primeiro abre uma sessão temporária de 375 px e testa criação, regras, fórmulas, equipamento, receitas, lixeira, pacotes, combate, áreas e sigilo. O segundo usa duas páginas isoladas com transporte simulado, verifica os dados públicos e abre a projeção. O terceiro inicia um servidor local temporário e recarrega a página sem rede. Nenhum teste usa contas reais.

## Propostas que ainda exigem desenvolvimento

| Área | Próximo trabalho |
| --- | --- |
| Interface | Editor de fundos, fontes e molduras, gestos, validação de acessibilidade e dispositivos reais |
| Mesa | Grade ajustável e hexagonal, paredes, luz, visão individual, desenho, arrastar tokens, permissões de movimento e ocultação efetiva no envio |
| Mestre | Painéis redimensionáveis, ficha de NPC vinculada, resistências, ações, fases de chefes, automações e histórico completo |
| Regras | Editor condicional, alvos, integração do contador da ficha à campanha, revisão de D&D, Ordem e migração de Oblívio |
| Árvores | Múltiplas árvores independentes, caminhos secretos, comparação de progressões, ícones e imagens configuráveis |
| Inventário | Baú com saldos compartilhados, durabilidade, munição e categorias. O cartão Baú é texto e transferências atuais são locais |
| Narrativa | Wiki interligada, ligações gráficas entre pistas, calendário ficcional, permissões individuais e resumo automático |
| Apresentação | URL de navegador para OBS, imagens alternativas por estado, transmissão sincronizada de áudio, dados 3D e efeitos visuais |
| Biblioteca | Pesquisa integral, estante com capas, pastas e dois livros lado a lado |
| Comunidade | Catálogo público com autenticação, autoria verificada, moderação, denúncias e avaliações. A troca atual é por arquivo |
| Dados | Restauração integral validada, versionamento automático, conflitos por campo, revisão de arquivos importados e testes com Firebase e PeerJS reais |

Não houve publicação externa nem alteração de regras do servidor. Não há medição comparativa de desempenho com os sites de referência.
