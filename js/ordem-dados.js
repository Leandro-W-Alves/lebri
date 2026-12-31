// Ordem Paranormal: classes, trilhas e poderes em resumo, com as regras que a ficha aplica
// Fontes: livro de regras 1.3 (OPRPG) e Sobrevivendo ao Horror 1.3 (SaH). Os textos são resumos, não o texto dos livros
// Linha: Nome|pré-requisitos|automação|resumo
// Pré-requisitos: For2 (atributo), N30 (NEX), t:Luta/Pontaria (treinado em um), p:Poder
// Automação: Defesa+2, PV+1/1 (por nível), T:Crime (treina ou +2), T5:x (treina ou +5), t:x (só treina), V:x (veterano ou +1 dado),
// E:a/b (escolhe uma: treina ou +2), P2t (treina 2), P1f (+1 dado em 1), P2m (anota 2), A5 (atributo até 5), G2 (grau em 2+Int), ?pergunta, * (pode repetir)
const lerOP=t=>t.trim().split("\n").map(l=>{const [n,req,ex,t]=l.split("|");return {n,req:req?req.split(","):[],ex:ex?ex.split(";"):[],t}});
const TREINO="Treinamento em Perícia||P2t;*|Torna-se treinado em duas perícias. A partir de NEX 35% pode subir uma treinada para veterano; a partir de 70%, uma veterana para expert.";
const TRANSC="Transcender||?Qual poder paranormal?;*|Recebe um poder paranormal, mas não ganha a Sanidade deste aumento de NEX.";
const ARTISTA="Artista Marcial|||Ataques desarmados causam 1d6, podem ser letais e são ágeis. O dano vira 1d8 em NEX 35% e 1d10 em NEX 70%.";
const PODERES_OP={
c:lerOP(`Armamento Pesado|For2||Proficiência com armas pesadas.
${ARTISTA}
Ataque de Oportunidade|||Quando um ser sai por vontade própria de um espaço adjacente, gaste uma reação e 1 PE para atacá-lo corpo a corpo.
Combater com Duas Armas|Agi3,t:Luta/Pontaria||Com duas armas, uma delas leve, ao agredir faz um ataque com cada. Sofre –1 dado em ataques até seu próximo turno.
Combate Defensivo|Int2||Ao agredir, pode sofrer –1 dado em ataques e receber +5 na Defesa até seu próximo turno.
Golpe Demolidor|For2,t:Luta||Ao quebrar ou atacar um objeto, gaste 1 PE para causar dois dados extras de dano da arma.
Golpe Pesado|||Sua arma corpo a corpo causa mais um dado de dano do mesmo tipo.
Incansável|||Uma vez por cena, gaste 2 PE para uma ação de investigação extra, usando Força ou Agilidade no teste.
Presteza Atlética|||Ao facilitar a investigação, gaste 1 PE para usar Força ou Agilidade. Se passar, o próximo aliado a usar o bônus ganha +1 dado.
Proteção Pesada|N30||Proficiência com proteções pesadas.
Reflexos Defensivos|Agi2|Defesa+2;Fortitude+2;Reflexos+2;Vontade+2|+2 na Defesa e nos testes de resistência.
Saque Rápido|t:Iniciativa||Saca ou guarda itens como ação livre. Com contagem de munição, recarrega uma arma de disparo como ação livre uma vez por rodada.
Segurar o Gatilho|N60||Ao acertar com arma de fogo, pode atacar de novo o mesmo alvo pagando 2 PE por ataque já feito no turno, até errar ou atingir seu limite de PE.
Sentido Tático|Int2,t:Percepção,t:Tática||Ação de movimento e 2 PE: soma seu Intelecto na Defesa e nos testes de resistência até o fim da cena.
Tanque de Guerra|p:Proteção Pesada||A Defesa e a resistência a dano da sua proteção pesada aumentam em 2.
Tiro Certeiro|t:Pontaria||Soma Agilidade no dano com armas de disparo e ignora a penalidade contra alvos em combate corpo a corpo.
Tiro de Cobertura|||Ação padrão e 1 PE: Pontaria contra Vontade do alvo. Se vencer, ele não sai do lugar e sofre –5 em ataques até seu próximo turno. Efeito de medo.
${TRANSC}
${TREINO}
Apego Angustiado|||Não fica inconsciente por estar morrendo, mas perde 2 de Sanidade ao fim de cada rodada nessa condição.
Caminho para Forca|||Com 1 PE, seu sacrifício em perseguições dá +1 dado extra aos outros, e chamar atenção em furtividade reduz em 2 a visibilidade dos aliados próximos.
Ciente das Cicatrizes|t:Luta/Pontaria||Usa Luta ou Pontaria para encontrar pistas ligadas a armas ou ferimentos.
Correria Desesperada||Deslocamento (m)+3|+3m de deslocamento e +1 dado em testes para fugir em perseguições.
Engolir o Choro|||Condições não penalizam seus testes para fugir nem os de Furtividade.
Instinto de Fuga|t:Intuição||Quando uma perseguição começa, recebe +2 em todos os testes de perícia da cena.
Mochileiro|Vig2||Carrega 5 espaços a mais e se beneficia de uma vestimenta adicional.
Paranoia Defensiva|||Uma vez por cena, uma rodada e 3 PE: você e cada aliado presente escolhem +5 na Defesa contra o próximo ataque ou +5 em um teste de perícia.
Sacrificar os Joelhos|t:Atletismo||Uma vez por perseguição, ao fazer esforço extra, gaste 2 PE para passar automaticamente no teste.
Sem Tempo, Irmão|||Uma vez por investigação, passa automaticamente ao facilitar a investigação, mas causa uma rolagem extra na tabela de eventos.
Valentão|||Usa Força para Intimidação. Uma vez por cena, gaste 1 PE para assustar como ação livre.`),
e:lerOP(`${ARTISTA}
Balística Avançada|||Proficiência com armas táticas de fogo e +2 no dano com armas de fogo.
Conhecimento Aplicado|Int2||Gaste 2 PE para usar Intelecto em um teste de perícia (exceto Luta e Pontaria).
Hacker|t:Tecnologia||+5 em Tecnologia para invadir sistemas, e qualquer invasão leva só uma ação completa.
Mãos Rápidas|Agi3,t:Crime||Gaste 1 PE para fazer um teste de Crime como ação livre.
Mochila de Utilidades||?Qual item?|Um item (exceto armas) conta como uma categoria abaixo e ocupa 1 espaço a menos.
Movimento Tático|t:Atletismo||Gaste 1 PE para ignorar a penalidade de terreno difícil e de escalada até o fim do turno.
Na Trilha Certa|||Ao achar uma pista, gaste 1 PE para receber +1 dado no próximo teste. Custos e bônus se acumulam.
Nerd|||Uma vez por cena, 2 PE e Atualidades (DT 20) para receber uma informação útil para a cena.
Ninja Urbano|||Proficiência com armas táticas corpo a corpo e de disparo (exceto de fogo) e +2 no dano com armas corpo a corpo e de disparo.
Pensamento Ágil|||Uma vez por rodada de investigação, gaste 2 PE para procurar pistas mais uma vez.
Perito em Explosivos|||Soma Intelecto na DT dos seus explosivos e exclui da explosão até esse número de alvos.
Primeira Impressão|||+2 dados no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição da cena.
${TRANSC}
${TREINO}
Acolher o Terror|||Pode se entregar ao medo uma vez a mais por sessão.
Contatos Oportunos|t:Crime||Com uma ação de interlúdio, recebe um aliado local até o fim da missão. Só um por vez.
Disfarce Sutil|Pre2,t:Enganação||Gaste 1 PE para se disfarçar como ação completa e sem kit. Com kit, recebe +5.
Esconderijo Desesperado|||Não sofre penalidade de Furtividade por andar no deslocamento normal. Ao se esconder, a visibilidade cai 2 em vez de 1.
Especialista Diletante|N30|?Qual poder de outra classe?|Aprende um poder de outra classe (exceto de trilha ou paranormal) cujos pré-requisitos você cumpra.
Flashback||?De qual origem?|Recebe o poder de uma origem que não seja a sua.
Leitura Fria|t:Intuição||Uma vez por interlúdio, faz três perguntas pessoais sobre um NPC. Cada pergunta sem resposta dá 2 PE temporários até o fim da missão.
Mãos Firmes|t:Furtividade||Gaste 2 PE para +1 dado em Furtividade ao se esconder ou manipular um objeto com discrição.
Plano de Fuga|||Usa Intelecto para criar obstáculos em perseguições. Uma vez por cena, gaste 2 PE para ter sucesso sem teste.
Remoer Memórias|Int1||Uma vez por cena, gaste 2 PE para trocar um teste de perícia de Intelecto ou Presença por um teste de Intelecto (DT 15).
Resistir à Pressão|t:Investigação||Uma vez por investigação, 5 PE: a urgência aumenta 1 rodada e todos recebem +2 em perícias nela.`),
o:lerOP(`Camuflar Ocultismo|||Esconde símbolos e sigilos como ação livre. Com +2 PE, lança um ritual sem componentes nem gestos; só percebe quem passar em Ocultismo (DT 25).
Criar Selo|||Fabrica selos dos rituais que conhece com uma ação de interlúdio e o custo do ritual. Máximo de selos igual à Presença.
Envolto em Mistério|||+5 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo.
Especialista em Elemento||?Qual elemento?|A DT dos seus rituais do elemento escolhido aumenta em 2.
Ferramentas Paranormais|||Reduz em I a categoria de um item paranormal e ativa itens paranormais sem pagar PE.
Fluxo de Poder|N60||Mantém dois rituais sustentados com uma única ação livre, pagando os dois custos.
Guiado pelo Paranormal|||Uma vez por cena, gaste 2 PE para uma ação de investigação adicional.
Identificação Paranormal|||+10 em Ocultismo para identificar criaturas, objetos ou rituais.
Improvisar Componentes|||Uma vez por cena, ação completa e Investigação (DT 15) para achar componentes de um elemento.
Intuição Paranormal|||Ao facilitar a investigação, soma Intelecto ou Presença no teste.
Mestre em Elemento|N45,p:Especialista em Elemento|?Qual elemento?|Rituais do elemento em que é especialista custam –1 PE.
Ritual Potente|Int2||Soma Intelecto no dano ou na cura dos seus rituais.
Ritual Predileto||?Qual ritual?|O ritual escolhido custa –1 PE, somando com outras reduções.
Tatuagem Ritualística|||Rituais de alcance pessoal que têm você como alvo custam –1 PE.
${TRANSC}
${TREINO}
Deixe os Sussurros Guiarem|||Uma vez por cena, uma rodada e 2 PE: +2 em perícias de investigação na cena, mas cada falha em perícia custa 1 de Sanidade.
Domínio Esotérico|Int3||Combina até dois catalisadores ritualísticos diferentes no mesmo ritual.
Estalos Macabros|||Gaste 1 PE para usar Ocultismo ao distrair ou fintar. Contra pessoa ou animal, recebe +5.
Minha Dor me Impulsiona|Vig2||Com ao menos 5 de dano sofrido, gaste 1 PE para +1d6 em Acrobacia, Atletismo ou Furtividade.
Nos Olhos do Monstro|||Uma rodada e 3 PE encarando uma criatura paranormal: +5 em testes contra ela (exceto ataque) até o fim da cena.
Olhar Sinistro|Pre1||Usa Presença para Ocultismo e pode usar essa perícia para coagir.
Sentido Premonitório|||3 PE, mais 1 por rodada: sabe com uma rodada de antecedência eventos de investigação e ações inimigas em furtividade e perseguição. Não vale em combate.
Sincronia Paranormal|Pre2||Ação padrão e 2 PE, mais 1 por rodada: distribui por rodada dados de bônus iguais à Presença a aliados sincronizados, para perícias de Intelecto ou Presença.
Traçado Conjuratório|||Ação completa e 1 PE: dentro do símbolo traçado, +2 em Ocultismo, em resistência e na DT dos rituais até o fim da cena.`),
g:lerOP(`Acrobático|Agi2|T:Acrobacia|Terreno difícil não reduz seu deslocamento nem impede investidas.
Ás do Volante|Agi2|T:Pilotagem|Uma vez por rodada, um teste de Pilotagem evita o dano sofrido pelo veículo que você pilota.
Atlético|For2|T:Atletismo;Deslocamento (m)+3|+3m de deslocamento.
Atraente|Pre2||+5 em Artes, Diplomacia, Enganação e Intimidação contra quem possa sentir atração por você.
Dedos Ágeis|Agi2|T:Crime|Arromba com ação padrão, furta com ação livre (uma vez por rodada) e sabota com ação completa.
Detector de Mentiras|Pre2|T:Intuição|Outros seres sofrem –10 em Enganação para mentir para você.
Especialista em Emergências|Int2|T:Medicina|Aplica cicatrizantes e medicamentos com ação de movimento e saca um deles como ação livre por rodada.
Estigmado|||Pode trocar dano mental de medo por perda de PV na mesma quantidade.
Foco em Perícia||P1f;*|+1 dado nos testes de uma perícia treinada (exceto Luta e Pontaria).
Inventário Organizado|Int2||Soma Intelecto no limite de carga. Itens de meio espaço ocupam um quarto.
Informado|Int2|T:Atualidades|Usa Atualidades no lugar de outras perícias para obter informações, se o mestre aprovar.
Interrogador|For2|T:Intimidação|Coage como ação padrão, uma vez por cena contra a mesma pessoa.
Mentiroso Nato|Pre2|T:Enganação|A penalidade por mentiras muito implausíveis cai para –1 dado.
Observador|Int2|T:Investigação|Soma Intelecto em Intuição.
Pai de Pet|Pre2|T:Adestramento;?Qual animal?|Um animal de estimação aliado dá +2 em duas perícias aprovadas pelo mestre.
Palavras de Devoção|Pre2|T:Religião|Uma vez por cena, ação completa e 3 PE: até o dobro da sua Presença em pessoas recebe resistência mental 5 na cena.
Parceiro|t:Diplomacia,N30|?Nome do parceiro|Um aliado do tipo que você escolher acompanha você nas missões.
Pensamento Tático|Int2|T:Tática|Ao analisar o terreno com sucesso, o grupo ganha uma ação de movimento extra na primeira rodada do próximo combate ali.
Personalidade Esotérica|Int2|PE+3;T:Ocultismo|+3 PE.
Persuasivo|Pre2|T:Diplomacia|A penalidade por pedir coisas custosas ou perigosas diminui em 5.
Pesquisador Científico|Int2|T:Ciências|Usa Ciências para identificar criaturas e animais.
Proativo|Agi2|T:Iniciativa|Com 19 ou 20 em um dado de Iniciativa, ganha uma ação padrão extra no primeiro turno.
Provisões de Emergência|||Uma vez por missão, com um interlúdio, recupera um esconderijo com novos equipamentos da sua patente.
Racionalidade Inflexível|Int3||Usa Intelecto no lugar de Presença para Vontade e para calcular PE.
Rato de Computador|Int2|T:Tecnologia|Hackeia, localiza arquivos ou opera dispositivos com ação completa e, uma vez por investigação, procura pistas em um computador sem gastar rodada.
Resposta Rápida|Agi2|T:Reflexos|Ao falhar em Percepção para não ficar desprevenido, gaste 2 PE para rolar de novo com Reflexos.
Talentoso|Pre2|T:Artes|Ao impressionar com Artes, o bônus sobe +1 para cada 5 pontos acima da DT.
Teimosia Obstinada|Pre2|T:Vontade|Gaste 2 PE para +5 em Vontade contra condições mentais ou efeitos que mudem sua atitude.
Tenacidade|Vig2|T:Fortitude|Morrendo e consciente, pode encerrar a condição com Fortitude (DT 20, +10 por tentativa na cena).
Sentidos Aguçados|Pre2|T:Percepção|Não fica desprevenido contra inimigos que não vê e rola de novo falhas por camuflagem.
Sobrevivencialista|Int2|T:Sobrevivência|+2 para resistir ao clima, e terreno difícil natural não atrapalha você.
Sorrateiro|Agi2|T:Furtividade|Sem penalidade por se mover normalmente furtivo ou seguir alguém em lugar sem esconderijo.
Vitalidade Reforçada|Vig2|PV+1/1;Fortitude+2|+1 PV para cada 5% de NEX e +2 em Fortitude.
Vontade Inabalável|Pre2|PE+1/2;Vontade+2|+1 PE para cada 10% de NEX e +2 em Vontade.`)};
// quatro poderes de classe também são gerais (SaH)
PODERES_OP.g.push(...PODERES_OP.c.filter(p=>["Artista Marcial","Combater com Duas Armas","Saque Rápido","Tiro Certeiro"].includes(p.n)));

// Trilha: [nome, pré-requisitos, livro, habilidades na ordem 10/40/65/99]
const tr=(n,req,l,t)=>({n,req:req?req.split(","):[],l,h:lerOP(t)});
const TRILHAS_OP={
c:[tr("Aniquilador","","OPRPG",`A Favorita||?Qual arma?|A categoria da sua arma favorita é reduzida em I.
Técnica Secreta|||Categoria da favorita reduzida em II. Ao atacar com ela, 2 PE por efeito: Amplo (atinge outro alvo adjacente ao original) ou Destruidor (+1 no multiplicador de crítico).
Técnica Sublime|||Novos efeitos da Técnica Secreta: Letal (+2 na margem de ameaça; duas vezes, +5) e Perfurante (ignora 5 de resistência a dano).
Máquina de Matar|||Categoria da favorita reduzida em III, +2 na margem de ameaça e mais um dado de dano.`),
tr("Comandante de Campo","","OPRPG",`Inspirar Confiança|||Reação e 2 PE: um aliado em alcance curto rola de novo um teste recém-feito.
Estrategista|||Ação padrão e 1 PE por aliado em alcance curto (até seu Intelecto): cada um ganha uma ação de movimento no próximo turno.
Brecha na Guarda|||Uma vez por rodada, quando um aliado fere um inimigo próximo, reação e 2 PE para você ou outro aliado atacá-lo. Inspirar Confiança e Estrategista passam a alcance médio.
Oficial Comandante|||Ação padrão e 5 PE: cada aliado visível em alcance médio ganha uma ação padrão no próximo turno.`),
tr("Guerreiro","","OPRPG",`Técnica Letal|||+2 na margem de ameaça em ataques corpo a corpo.
Revidar|||Ao bloquear um ataque, reação e 2 PE para atacar corpo a corpo quem atacou você.
Força Opressora|||Ao acertar corpo a corpo, 1 PE para derrubar ou empurrar como ação livre. Empurrar ganha +5 a cada 10 de dano; se derrubar, 1 PE para outro ataque.
Potência Máxima|||Os bônus do Ataque Especial com armas corpo a corpo são dobrados.`),
tr("Operações Especiais","","OPRPG",`Iniciativa Aprimorada||Iniciativa+5|+5 em Iniciativa e uma ação de movimento extra na primeira rodada.
Ataque Extra|||Uma vez por rodada, ao atacar, 2 PE para um ataque adicional.
Surto de Adrenalina|||Uma vez por rodada, 5 PE para uma ação padrão ou de movimento adicional.
Sempre Alerta|||Ação padrão adicional no início de cada cena de combate.`),
tr("Tropa de Choque","","OPRPG",`Casca Grossa||PV+1/1|+1 PV para cada 5% de NEX. Ao bloquear, soma Vigor na resistência a dano.
Cai Dentro|||Reação e 1 PE quando um oponente próximo ataca um aliado: Vontade (DT Vig) ou ele ataca você. Quem passa fica imune na cena.
Duro de Matar|||Reação e 2 PE para reduzir dano não paranormal à metade. Em NEX 85%, também dano paranormal.
Inquebrável|||Machucado: +5 na Defesa e resistência a dano 5. Morrendo: não fica indefeso e ainda age.`),
tr("Agente Secreto","","SaH",`Carteirada||E:Diplomacia/Enganação|Recebe no início de cada missão documentos com privilégios jurídicos definidos pelo mestre.
O Sorriso||Diplomacia+2;Enganação+2|+2 em Diplomacia e Enganação. Ao falhar, 2 PE para repetir e aceitar o novo resultado. Uma vez por cena, acalma a si mesmo.
Método Investigativo|||A urgência das investigações aumenta 1 rodada. 2 PE (+2 por uso na cena) transformam um evento em "sem evento".
Multifacetado|||Uma vez por cena, 5 de Sanidade para ter até o fim dela as habilidades até NEX 65% de uma trilha de combatente ou especialista.`),
tr("Caçador","","SaH",`Rastrear o Paranormal||T:Sobrevivência|Usa Sobrevivência para identificar criaturas e achar rastros e pistas paranormais.
Estudar Fraquezas|||Interlúdio com uma pista de um ser: recebe uma informação útil e +1 em testes contra ele por pista até o fim da missão.
Atacar das Sombras|||Sem penalidade de Furtividade por andar normalmente; com arma silenciosa, atacar penaliza só 1 dado. Visibilidade inicial 1 ponto menor.
Estudar a Presa|||Transforma um tipo de criatura ou cultista em presa: +1 dado em perícias, +1 em margem e multiplicador de crítico e resistência a dano 5 contra ele.`),
tr("Monstruoso","","SaH",`Ser Amaldiçoado||T:Ocultismo;?Qual elemento?|Cumpre uma etapa ritualística diária do elemento para ter resistências e vantagens dele, com penalidade em duas perícias. Sem ela, sofre fome e sede.
Ser Macabro|||A resistência do elemento sobe para 10, a penalidade em perícias aumenta para –2 dados e surgem novos efeitos do elemento.
Ser Assustador||Presença-1|A resistência sobe para 15, com mais efeitos do elemento. Perde 1 de Presença para sempre.
Ser Aterrorizante|||Os efeitos viram permanentes, a resistência sobe para 20 e você conta como criatura. Ajuste na ficha os atributos do seu elemento.`)],
e:[tr("Atirador de Elite","","OPRPG",`Mira de Elite|||Proficiência com armas de fogo de balas longas e soma Intelecto no dano delas.
Disparo Letal|||Ao mirar, 1 PE para +2 na margem de ameaça do próximo ataque.
Disparo Impactante|||Com arma de fogo, 2 PE para derrubar, desarmar, empurrar ou quebrar em vez de causar dano.
Atirar para Matar|||Acertos críticos com arma de fogo causam dano máximo.`),
tr("Infiltrador","","OPRPG",`Ataque Furtivo|||Uma vez por rodada, 1 PE para +1d6 de dano em alvo desprevenido ou flanqueado. +2d6 em NEX 40%, +3d6 em 65% e +4d6 em 99%.
Gatuno||Atletismo+5;Crime+5|+5 em Atletismo e Crime. Esconde-se no deslocamento normal sem penalidade.
Assassinar|||Ação de movimento e 3 PE para analisar um alvo: o próximo Ataque Furtivo dobra os dados extras e pode deixá-lo inconsciente ou morrendo (Fortitude DT Agi evita).
Sombra Fugaz|||3 PE para não sofrer a penalidade de Furtividade após atacar ou chamar atenção.`),
tr("Médico de Campo","t:Medicina","OPRPG",`Paramédico|||Com kit de medicina, ação padrão e 2 PE para curar 2d10 PV. Em NEX 40%, 65% e 99%, +1d10 por +1 PE.
Equipe de Trauma|||Ação padrão e 2 PE para remover uma condição negativa (exceto morrendo) de um aliado adjacente.
Resgate|||Uma vez por rodada, aproxima-se de aliado machucado ou morrendo como ação livre. Ao curar, ambos ganham +5 na Defesa. Carregar alguém ocupa metade.
Reanimação|||Uma vez por cena, ação completa e 10 PE para reviver quem morreu na cena (exceto dano massivo).`),
tr("Negociador","","OPRPG",`Eloquência|||Ação completa e 1 PE por alvo próximo: Diplomacia, Enganação ou Intimidação contra Vontade para fascinar enquanto se concentrar.
Discurso Motivador|||Ação padrão e 4 PE: você e aliados próximos ganham +1 dado em perícias na cena. Em NEX 65%, 8 PE para +2 dados.
Eu Conheço um Cara|||Uma vez por missão, pede um favor à sua rede de contatos, com aprovação do mestre.
Truque de Mestre|||5 PE para copiar uma habilidade que viu um aliado usar na cena, pagando os custos dela.`),
tr("Técnico","","OPRPG",`Inventário Otimizado|||Soma Intelecto à Força para calcular a capacidade de carga.
Remendão|||Ação completa e 1 PE para consertar um equipamento até o fim da cena. Equipamentos gerais têm categoria reduzida em I para você.
Improvisar|||Ação completa e 2 PE, mais 2 por categoria, para criar um equipamento geral que dura a cena.
Preparado para Tudo|||Ação de movimento e 3 PE por categoria para achar na bolsa qualquer item, exceto armas.`),
tr("Bibliotecário","","SaH",`Conhecimento Prático|||2 PE para usar Intelecto em um teste de perícia (exceto Luta e Pontaria). Com Conhecimento Aplicado, custa 1 PE a menos.
Leitor Contumaz|||O bônus de ler no interlúdio vira 1d8 e vale para qualquer perícia. 2 PE para somar mais um dado.
Rato de Biblioteca|||Uma vez por cena, em lugar cheio de livros, recebe o benefício de ler ou revisar caso.
A Força do Saber||Intelecto+1;?Qual perícia passa a usar Intelecto?|+1 em Intelecto, e soma Intelecto no total de PE (ajuste a barra na ficha).`),
tr("Perseverante","","SaH",`Soluções Improvisadas|||2 PE para rolar de novo um dado de um teste e ficar com o melhor.
Fuga Obstinada|||+1 dado em testes para fugir. Em perseguições, aguenta 4 falhas antes de ser pego.
Determinação Inquestionável|||Uma vez por cena, ação padrão e 5 PE para remover uma condição de medo, mental ou de paralisia.
Só Mais um Passo...|||Uma vez por rodada, 5 PE para ficar com 1 PV em vez de cair a 0 (exceto dano massivo).`),
tr("Muambeiro","","SaH",`Mascate||t:Profissão;?Armeiro, engenheiro ou químico?|Treinado na profissão, +5 de capacidade de carga e –10 na DT de itens improvisados.
Fabricação Própria|||Fabrica itens mundanos na metade do tempo.
Laboratório de Campo||T5:Profissão;?Armeiro, engenheiro ou químico?|Pode fabricar e consertar itens paranormais em campo, com três interlúdios.
Achado Conveniente|||Ação completa e 5 PE para produzir um item de até categoria III (exceto paranormal) que dura a cena.`)],
o:[tr("Conduíte","","OPRPG",`Ampliar Ritual|||+2 PE para aumentar o alcance de um ritual em um passo ou dobrar sua área.
Acelerar Ritual|||Uma vez por rodada, +4 PE para conjurar um ritual como ação livre.
Anular Ritual|||Alvo de um ritual, pague o mesmo custo e vença um teste oposto de Ocultismo para anulá-lo.
Canalizar o Medo|||Aprende o ritual Canalizar o Medo.`),
tr("Flagelador","","OPRPG",`Poder do Flagelo|||Paga rituais com PV, 2 PV por PE. Esses PV só voltam com descanso.
Abraçar a Dor|||Reação e 2 PE para reduzir dano não paranormal à metade.
Absorver Agonia|||Ao levar inimigos a 0 PV com um ritual, ganha PE temporários iguais ao círculo dele.
Medo Tangível|||Aprende o ritual Medo Tangível.`),
tr("Graduado","","OPRPG",`Saber Ampliado|||Aprende um ritual de 1º círculo e mais um a cada novo círculo, fora do limite.
Grimório Ritualístico|||Grimório com rituais de 1º ou 2º círculo iguais ao Intelecto, mais um a cada novo círculo. Usá-los exige uma ação completa folheando.
Rituais Eficientes|||A DT dos seus rituais aumenta em 5.
Conhecendo o Medo|||Aprende o ritual Conhecendo o Medo.`),
tr("Intuitivo","","OPRPG",`Mente Sã|||+5 em testes de resistência contra efeitos paranormais.
Presença Poderosa|||Soma Presença ao limite de PE por turno, só para rituais.
Inabalável|||Resistência a dano mental e paranormal 10. Ao passar em Vontade que reduziria à metade, não sofre dano.
Presença do Medo|||Aprende o ritual Presença do Medo.`),
tr("Lâmina Paranormal","","OPRPG",`Lâmina Maldita|||Aprende Amaldiçoar Arma (ou o lança com ação de movimento por +1 PE) e ataca com Ocultismo com a arma amaldiçoada.
Gladiador Paranormal|||Cada acerto corpo a corpo dá 2 PE temporários, até seu limite de PE por cena.
Conjuração Marcial|||Uma vez por rodada, ao lançar ritual de ação padrão, 2 PE para um ataque corpo a corpo livre.
Lâmina do Medo|||Aprende o ritual Lâmina do Medo.`),
tr("Exorcista","","SaH",`Revelação do Mal||T:Religião|Usa Religião no lugar de Ocultismo e para notar seres, rastros e pistas paranormais.
Poder da Fé||V:Religião|Ao falhar em resistência, 2 PE para repetir com Religião e aceitar o novo resultado.
Parareligiosidade|||+2 PE para somar a um ritual o efeito de um catalisador.
Chagas da Resistência|||Quando a Sanidade chegaria a 0, gaste 10 PV para ficar com 1.`),
tr("Possuído","","SaH",`Poder Não Desejado|||Todo novo poder de ocultista vira Transcender. Tem 3 pontos de possessão, mais 2 por Transcender; cada um recupera 10 PV ou 2 PE, até a Presença por turno. Dormir recupera 1.
As Sombras Dentro de Mim|||Dormir recupera 2 pontos de possessão. 2 PE: +1 dado em Acrobacia, Atletismo e Furtividade por uma rodada.
Ele Me Ensina||VERS|Escolhe entre transcender ou o primeiro poder de outra trilha de ocultista.
Tornamo-nos Um||?Qual presente (Obsessão, Tempo, Saber ou Espaço)?|Poder de 6 PE do seu elemento: recuperar 50 PV (Sangue), um turno extra (Morte), um poder qualquer na cena (Conhecimento) ou teletransporte (Energia).`),
tr("Parapsicólogo","t:Profissão","SaH",`Terapia|||Usa Profissão (psicólogo) como Diplomacia. Uma vez por rodada, 2 PE para trocar uma resistência falha contra dano mental por esse teste.
Palavras-chave|||Ao acalmar alguém, cada PE gasto (até seu limite) recupera 1 de Sanidade.
Reprogramação Mental|||Interlúdio e 5 PE: uma pessoa voluntária ganha até o próximo interlúdio um poder geral, da classe dela ou o primeiro de outra trilha.
A Sanidade Está Lá Fora|||Ação de movimento e 5 PE para remover todas as condições de medo ou mentais de alguém adjacente.`)],
s:[tr("Durão","","SaH",`Durão||PV+4|+4 PV. No 3º estágio, some mais 2 PV na ficha.
Pancada Forte|||1 PE para +1 dado em um ataque. Se virar combatente, troque por –1 PE no custo do Ataque Especial.`),
tr("Esperto","","SaH",`Esperto||P1t|Treinado em mais uma perícia.
Entendido||P2m|1 PE para +1d4 em testes de duas perícias. Se virar especialista, troque por –1 PE no custo de Perito.`),
tr("Esotérico","","SaH",`Esotérico|||Ação padrão e 1 PE para sentir energias paranormais em alcance curto.
Iniciado||?Qual ritual de 1º círculo?|Aprende um ritual de 1º círculo. Se virar ocultista, mantém este ritual.`)]};

const PARANORMAIS=Object.fromEntries(lerOP(`Aprender Ritual|||Aprende um ritual de 1º círculo (até 2º em NEX 45%, até 3º em 75%). Pode repetir.
Resistir a Conhecimento|||Resistência 10 a Conhecimento.
Resistir a Energia|||Resistência 10 a Energia.
Resistir a Morte|||Resistência 10 a Morte.
Resistir a Sangue|||Resistência 10 a Sangue.
Expansão de Conhecimento|||Conhecimento 1. Aprende um poder de outra classe.
Percepção Paranormal|||Ao procurar pistas, rola de novo um dado menor que 10.
Precognição|||Conhecimento 1. +2 na Defesa e em resistências.
Sensitivo|||+5 em Diplomacia, Intimidação e Intuição.
Visão do Oculto|||+5 em Percepção e enxerga no escuro.
Absorver Conhecimento|||1 PE e ação completa: obtém uma resposta contida em um texto que empunha.
Apatia Herege|||Conhecimento 1. 2 PE para rolar de novo um teste contra medo.
Afortunado|||Uma vez por rolagem, rola de novo um resultado 1 que não seja em d20.
Campo Protetor|||Energia 1. Ao se esquivar, 1 PE para +5 na Defesa.
Causalidade Fortuita|||DT para procurar pistas –5 até achar uma.
Golpe de Sorte|||Energia 1. +1 na margem de ameaça.
Manipular Entropia|||Energia 1. 2 PE para um ser próximo rolar de novo um dado de perícia.
Conexão Empática|||Energia 1. 2 PE para conversar com um objeto elétrico ligado.
Valer-se do Caos|||+1 dado em um teste, com risco de perder 1d4 de Sanidade.
Encarar a Morte|||Limite de PE +1 em cenas de ação.
Escapar da Morte|||Morte 1. Uma vez por cena, fica com 1 PV em vez de 0.
Potencial Aprimorado|||+1 PE por NEX.
Potencial Reaproveitado|||Uma vez por rodada, ao passar em resistência, 2 PE temporários.
Surto Temporal|||Morte 2. Uma vez por cena, 3 PE para uma ação padrão extra.
Antecipar Vitalidade|||+1 dado em um teste em troca da cura do próximo sono.
Aura de Pavor|||2 PE para apavorar uma pessoa ou animal (Vontade DT Pre).
Anatomia Insana|||Sangue 2. 50% de chance de ignorar dano extra de crítico ou ataque furtivo.
Arma de Sangue|||2 PE para criar uma arma natural de 1d6 de Sangue na cena.
Sangue de Ferro|||+2 PV por NEX.
Sangue Fervente|||Sangue 2. Machucado, +1 em Agilidade ou Força.
Sangue Vivo|||Sangue 1. Ao ficar machucado, cura acelerada 2.
Espreitar da Besta|||+5 em Furtividade e vantagens em furtividade e perseguição.
Instintos Sanguinários|||Visão no escuro e faro.`).map(p=>[p.n,p.t]));

// Classes: [nome, cor, símbolo, habilidade de NEX 5%, grau de treinamento, [NEX, habilidade fixa]]
const CLASSES_OP={
c:{n:"Combatente",cor:"#e0503f",ic:"⚔️",x:-1,grau:2,ini:lerOP(`Ataque Especial|||Ao atacar, 2 PE para +5 no ataque ou no dano. Classe: 20+Vig PV, 2+Pre PE e 12 SAN; por NEX, 4+Vig PV, 2+Pre PE e 3 SAN. Treinado em Luta ou Pontaria, Fortitude ou Reflexos e mais 1+Int perícias.`)[0],
hab:{25:["Ataque Especial (+10)","3 PE para +10, dividido entre ataque e dano."],55:["Ataque Especial (+15)","4 PE para +15, dividido entre ataque e dano."],85:["Ataque Especial (+20)","5 PE para +20, dividido entre ataque e dano."]}},
e:{n:"Especialista",cor:"#e0a030",ic:"🎯",x:0,grau:5,ini:lerOP(`Eclético e Perito||P2m|Eclético: 2 PE para contar como treinado em um teste. Perito: 2 PE para +1d6 em duas perícias treinadas (exceto Luta e Pontaria). Classe: 16+Vig PV, 3+Pre PE e 16 SAN; por NEX, 3+Vig PV, 3+Pre PE e 4 SAN. Treinado em 7+Int perícias.`)[0],
hab:{25:["Perito (+1d8)","3 PE para +1d8 nas suas perícias de Perito."],40:["Engenhosidade (veterano)","Com Eclético, +2 PE para contar como veterano."],55:["Perito (+1d10)","4 PE para +1d10 nas suas perícias de Perito."],75:["Engenhosidade (expert)","Com Eclético, +4 PE para contar como expert."],85:["Perito (+1d12)","5 PE para +1d12 nas suas perícias de Perito."]}},
o:{n:"Ocultista",cor:"#8b5cf0",ic:"🔮",x:1,grau:3,ini:lerOP(`Escolhido pelo Outro Lado|||Lança rituais de 1º círculo e começa com três; aprende mais um a cada NEX. Classe: 12+Vig PV, 4+Pre PE e 20 SAN; por NEX, 2+Vig PV, 4+Pre PE e 5 SAN. Treinado em Ocultismo, Vontade e mais 3+Int perícias.`)[0],
hab:{25:["Rituais de 2º círculo","Pode lançar e aprender rituais de 2º círculo."],55:["Rituais de 3º círculo","Pode lançar e aprender rituais de 3º círculo."],85:["Rituais de 4º círculo","Pode lançar e aprender rituais de 4º círculo."]}}};
const SOBREV=lerOP(`Empenho|||1 PE para +2 em um teste de perícia. Sobrevivente: 8+Vig PV, 2+Pre PE e 8 SAN; por estágio, +2 PV, +1 PE e +2 SAN.
Cicatrizado||?Qual perigo paranormal?|–1 dado em resistências contra o perigo escolhido. Uma vez por sessão, sacrifica 1 PV permanente para ignorar dano mental ou gasto de PE, ou 1 PE permanente para reduzir dano físico à metade.`);
