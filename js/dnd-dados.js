// D&D 5.5 (Livro do Jogador 2024): classes e subclasses. Os textos são resumos, não o texto do livro
// f: linhas "nível|Nome|automação|resumo". Automação: Desl+3 (deslocamento), p:A/B (proficiência), AT:Força/Constituição (+4, até 25)
// esc: escolhas por nível: sub, tal, est (estilo de luta), ord, gol, e2 (2 de Especialista), e1:A/B, per1 (lista da classe), per3:* (qualquer), per1:A/B, inv, met, man
// d: dado de vida; at: atributos primários (ou:true exige só um); tr/mtr: treino com armadura Leve, Média, Pesada, Escudo na 1ª classe / em multiclasse
const linhasDD=t=>t.trim().split("\n").map(l=>{const [nv,n,ex,t]=l.split("|");return {nv:+nv,n,ex:ex?ex.split(";"):[],t}});
const subDD=(n,esc,t)=>({n,esc,f:linhasDD(t)});
const EXTRA="Dois ataques, em vez de um, na ação Atacar. Não acumula com o Ataque Extra de outra classe.";
const CLASSES_DD={
bar:{n:"Bárbaro",ic:"🔥",cor:"#e2603b",d:12,at:["Força"],sv:"Força e Constituição",pq:2,pl:"Atletismo,Intimidação,Lidar com Animais,Natureza,Percepção,Sobrevivência",
eq:"Armas simples e marciais; armaduras leves e médias; escudos",tr:"LME",meq:"Armas marciais e escudos",mtr:"E",mp:0,
esc:{3:["sub","per1"],4:["tal"],8:["tal"],12:["tal"],16:["tal"],19:["tal"]},
f:linhasDD(`1|Fúria||Ação Bônus, sem armadura pesada: resistência a dano contundente, cortante e perfurante, Vantagem em testes e salvaguardas de Força e dano extra em ataques de Força (+2; +3 no nível 9; +4 no 16). Não dá para conjurar nem se concentrar.
1|Defesa sem Armadura (Bárbaro)||Sem armadura, sua CA é 10 + Destreza + Constituição. Pode usar escudo. Vale só uma forma de calcular a CA por vez.
1|Maestria em Arma||Usa a maestria de 2 tipos de arma corpo a corpo (3 no nível 4; 4 no nível 10). Pode trocar um tipo a cada Descanso Longo.
2|Ataque Imprudente||No primeiro ataque do turno, pode ganhar Vantagem nos ataques de Força; ataques contra você também têm Vantagem até seu próximo turno.
2|Sentido de Perigo||Vantagem em salvaguardas de Destreza, a menos que esteja Incapacitado.
3|Conhecimento Primordial||Mais uma perícia de Bárbaro. Em Fúria, pode usar Força em Acrobacia, Furtividade, Intimidação, Percepção e Sobrevivência.
5|Ataque Extra||${EXTRA}
5|Movimento Rápido|Desl+3|Deslocamento +3 m enquanto não usar armadura pesada.
7|Bote Instintivo||Ao entrar em Fúria, move-se até metade do Deslocamento na mesma Ação Bônus.
7|Instintos Primitivos||Vantagem na Iniciativa.
9|Golpe Brutal||Com Ataque Imprudente, abra mão da Vantagem em um ataque de Força: se acertar, +1d10 de dano e um efeito, como empurrar o alvo 4,5 m ou reduzir o Deslocamento dele em 4,5 m.
11|Fúria Implacável||Ao cair a 0 PV em Fúria, salvaguarda de Constituição CD 10 para ficar com o dobro do nível de Bárbaro em PV. A CD sobe 5 a cada uso e volta ao normal em um descanso.
13|Golpe Brutal Fortalecido||Novos efeitos: atrapalhar a próxima salvaguarda do alvo e impedir Ataques de Oportunidade, ou dar bônus ao próximo ataque de um aliado contra ele.
15|Fúria Persistente||Uma vez por Descanso Longo, recupera todas as Fúrias ao rolar Iniciativa. A Fúria dura 10 minutos sem precisar ser mantida.
17|Golpe Brutal Supremo||O dano extra do Golpe Brutal sobe para 2d10 e você aplica dois efeitos diferentes.
18|Força Indomável||Se um teste ou salvaguarda de Força der menos que seu valor de Força, use o valor.
20|Campeão Primitivo|AT:Força/Constituição|Força e Constituição +4, até 25.`),
subs:[
subDD("Trilha da Árvore do Mundo",{},`3|Vitalidade da Árvore||Ao entrar em Fúria, ganha PV temporários iguais ao nível de Bárbaro. No início de cada turno em Fúria, pode dar PV temporários a uma criatura a até 3 m.
6|Ramos da Árvore||Reação em Fúria: criatura que começa o turno a até 9 m faz salvaguarda de Força ou é teleportada para perto de você e pode ficar com Deslocamento 0.
10|Raízes Devastadoras||No seu turno, +3 m de alcance com armas corpo a corpo pesadas ou versáteis, e pode usar Derrubar ou Empurrar junto com outra maestria.
14|Percorrer a Árvore||Ao entrar em Fúria, e como Ação Bônus durante ela, teleporta-se até 18 m. Uma vez por Fúria pode ir a 45 m e levar até seis aliados.`),
subDD("Trilha do Berserker",{},`3|Frenesi||Com Ataque Imprudente em Fúria, o primeiro alvo atingido no turno sofre d6s extras em número igual ao bônus de dano da Fúria.
6|Fúria Irracional||Em Fúria, é imune a Amedrontado e Enfeitiçado; entrar em Fúria encerra essas condições.
10|Retaliação||Ao sofrer dano de alguém a até 1,5 m, use a Reação para um ataque corpo a corpo contra ele.
14|Presença Intimidante||Ação Bônus: criaturas à sua escolha a até 9 m fazem salvaguarda de Sabedoria ou ficam Amedrontadas por 1 minuto. Uma vez por Descanso Longo, ou gastando uma Fúria.`),
subDD("Trilha do Coração Selvagem",{},`3|Arauto da Fauna||Conjura Falar com Animais e Sentido Feral como rituais, com Sabedoria.
3|Fúria dos Selvagens||A cada Fúria, escolha: Águia (Correr e Desengajar como Ação Bônus), Lobo (aliados têm Vantagem contra inimigos perto de você) ou Urso (resistência a quase todos os danos).
6|Aspecto dos Selvagens||Escolha, e troque em Descanso Longo: Coruja (visão no escuro 18 m), Pantera (escalada) ou Salmão (natação).
10|Arauto da Natureza||Conjura Comunhão com a Natureza como ritual.
14|Poder dos Selvagens||A cada Fúria, escolha: Carneiro (derruba ao acertar), Falcão (voo sem armadura) ou Leão (inimigos próximos têm Desvantagem contra os outros).`),
subDD("Trilha do Fanático",{},`3|Campeão dos Deuses||Reserva de d12s para se curar com uma Ação Bônus: 4 dados (5 no nível 6; 6 no 12; 7 no 17). Volta em Descanso Longo.
3|Fúria Divina||Em Fúria, o primeiro alvo atingido em cada turno seu sofre +1d6 + metade do nível de Bárbaro, necrótico ou radiante.
6|Concentração Fanática||Uma vez por Fúria, rola de novo uma salvaguarda que falhou, somando o bônus de dano da Fúria.
10|Presença Zelosa||Ação Bônus: até dez aliados a 18 m têm Vantagem em ataques e salvaguardas até seu próximo turno. Uma vez por Descanso Longo, ou gastando uma Fúria.
14|Fúria dos Deuses||Ao entrar em Fúria, assume forma divina por 1 minuto: voo, resistência a necrótico, psíquico e radiante, e pode gastar Fúria para salvar um aliado de cair a 0 PV. Uma vez por Descanso Longo.`)]},

brd:{n:"Bardo",ic:"🎵",cor:"#c86dd7",d:8,at:["Carisma"],sv:"Destreza e Carisma",pq:3,pl:"*",cj:1,
eq:"Armas simples; armadura leve; 3 instrumentos musicais",tr:"L",meq:"1 perícia, 1 instrumento musical e armadura leve",mtr:"L",mp:1,
esc:{2:["e2"],3:["sub"],4:["tal"],8:["tal"],9:["e2"],12:["tal"],16:["tal"],19:["tal"]},
f:linhasDD(`1|Inspiração de Bardo||Ação Bônus: dá um dado de inspiração a uma criatura a até 18 m, que o soma a um Teste de D20 que falhou. O dado é d6 (d8 no nível 5; d10 no 10; d12 no 15). Usos iguais ao modificador de Carisma.
1|Conjuração (Bardo)||Conjura magias de Bardo com Carisma. Começa com 2 truques e 4 magias preparadas. O foco é um instrumento musical.
2|Especialista (Bardo)||Dobra o Bônus de Proficiência em 2 perícias, e em mais 2 no nível 9.
2|Pau pra Toda Obra|meia|Soma metade do Bônus de Proficiência em perícias nas quais não é proficiente.
5|Fonte de Inspiração||Recupera a Inspiração também em Descanso Curto e pode gastar um espaço de magia para recuperar um uso.
7|Contra-Encantamento||Reação: quem falhou contra Amedrontado ou Enfeitiçado a até 9 m rola de novo com Vantagem.
10|Segredos Mágicos||As novas magias preparadas podem vir das listas de Bardo, Clérigo, Druida e Mago.
18|Inspiração Superior||Ao rolar Iniciativa, volta a ter pelo menos 2 usos de Inspiração.
20|Palavras de Criação||Sempre tem Palavra de Poder: Matar e Salvar preparadas, e elas podem atingir um segundo alvo a até 3 m do primeiro.`),
subs:[
subDD("Colégio da Bravura",{},`3|Inspiração em Combate||Quem tem seu dado de Inspiração pode somá-lo à CA contra um ataque ou ao dano de um acerto.
3|Treinamento Marcial|tME|Proficiência com armas marciais, armadura média e escudos. Pode usar uma arma como foco de conjuração.
6|Ataque Extra (Bravura)||Dois ataques na ação Atacar, e um deles pode virar um truque. Não acumula com o Ataque Extra de outra classe.
14|Magia de Batalha||Depois de conjurar uma magia de uma ação, faz um ataque com arma como Ação Bônus.`),
subDD("Colégio da Dança",{},`3|Ginga Fascinante||Sem armadura nem escudo: CA 10 + Destreza + Carisma, Vantagem em Atuação ao dançar, ataques desarmados com Destreza e dano do dado de Inspiração, e um ataque desarmado ao gastar Inspiração.
6|Gingado Coordenado||Ao rolar Iniciativa, gaste uma Inspiração para somar o dado à Iniciativa sua e dos aliados a até 9 m.
6|Movimento Inspirador||Reação, quando um inimigo termina o turno perto de você: gaste uma Inspiração para você e um aliado se moverem metade do Deslocamento sem Ataques de Oportunidade.
14|Evasão Liderada||Em salvaguardas de Destreza para metade do dano, não sofre nada se passar e metade se falhar. Divide o benefício com quem está a até 1,5 m.`),
subDD("Colégio do Conhecimento",{3:["per3:*"]},`3|Palavras de Interrupção||Reação: gaste uma Inspiração para subtrair o dado do ataque, teste ou dano de uma criatura a até 18 m.
3|Proficiências Bônus||Proficiência em 3 perícias à sua escolha.
6|Descobertas Mágicas||Aprende 2 magias das listas de Clérigo, Druida ou Mago, sempre preparadas.
14|Perícia Inigualável||Ao falhar em um teste ou ataque, some um dado de Inspiração. O uso só é gasto se der certo.`),
subDD("Colégio do Glamour",{},`3|Magia Fascinante||Sempre tem Enfeitiçar Pessoa e Reflexos. Depois de conjurar encantamento ou ilusão com espaço, pode deixar uma criatura Amedrontada ou Enfeitiçada por 1 minuto (salvaguarda de Sabedoria).
3|Manto de Inspiração||Ação Bônus: gaste uma Inspiração para dar PV temporários (o dobro do dado) a aliados, que também podem se mover com a Reação.
6|Manto de Majestade||Por 1 minuto, conjura Comando como Ação Bônus sem gastar espaço. Uma vez por Descanso Longo, ou com um espaço de 3º círculo ou mais.
14|Majestade Inquebrável||Ação Bônus, por 1 minuto: quem acerta você pela primeira vez no turno precisa passar em salvaguarda de Carisma ou erra. Volta em descanso.`)]},

brx:{n:"Bruxo",ic:"👁️",cor:"#8e5bd0",d:8,at:["Carisma"],sv:"Sabedoria e Carisma",pq:2,pl:"Arcanismo,Enganação,História,Intimidação,Investigação,Natureza,Religião",
eq:"Armas simples; armadura leve",tr:"L",meq:"Armadura leve",mtr:"L",mp:0,
esc:{1:["inv1"],2:["inv2"],3:["sub"],4:["tal"],5:["inv2"],7:["inv1"],8:["tal"],9:["inv1"],12:["tal","inv1"],15:["inv1"],16:["tal"],18:["inv1"],19:["tal"]},
f:linhasDD(`1|Invocações Místicas||Segredos que dão poderes permanentes. Ao subir de nível de Bruxo, pode trocar uma invocação que não seja requisito de outra.
1|Magia de Pacto||Conjura magias de Bruxo com Carisma. Todos os espaços são do mesmo círculo e voltam em Descanso Curto ou Longo. Também servem para magias das outras classes.
2|Astúcia Mágica||Rito de 1 minuto: recupera metade dos espaços de pacto, arredondada para cima. Uma vez por Descanso Longo.
9|Contatar Patrono||Sempre tem Contato Extraplanar e o conjura uma vez por Descanso Longo sem espaço e sem risco.
11|Arcana Mística (6º círculo)||Escolha uma magia de Bruxo de 6º círculo e conjure-a uma vez por Descanso Longo sem gastar espaço.
13|Arcana Mística (7º círculo)||O mesmo com uma magia de 7º círculo.
15|Arcana Mística (8º círculo)||O mesmo com uma magia de 8º círculo.
17|Arcana Mística (9º círculo)||O mesmo com uma magia de 9º círculo.
20|Mestre Místico||A Astúcia Mágica recupera todos os espaços de pacto.`),
subs:[
subDD("Patrono Arquifada",{},`3|Magias da Arquifada||Sempre preparadas: Acalmar Emoções, Fogo das Fadas, Força Espectral, Passo Nebuloso e Sono; mais magias nos níveis 5, 7 e 9.
3|Passos Feéricos||Conjura Passo Nebuloso sem espaço (usos iguais ao modificador de Carisma). O teleporte dá PV temporários a alguém ou atrapalha os ataques de quem estava perto.
6|Fuga em Névoa||Conjura Passo Nebuloso como Reação ao sofrer dano, com opção de ficar Invisível ou ferir quem está perto.
10|Defesas Sedutoras||Imune a Enfeitiçado. Reação ao ser atingido: metade do dano, e o atacante pode sofrer o mesmo em dano psíquico. Uma vez por Descanso Longo, ou com um espaço de pacto.
14|Magia Sedutora||Depois de conjurar encantamento ou ilusão com ação e espaço, conjura Passo Nebuloso de graça.`),
subDD("Patrono Celestial",{},`3|Luz Medicinal||Reserva de d6s igual a 1 + nível de Bruxo. Ação Bônus: cura alguém a até 18 m gastando até seu modificador de Carisma em dados.
3|Magias do Celestial||Sempre preparadas: Auxílio, Chama Sagrada, Curar Ferimentos, Luz, Raio Guia e Restauração Menor; mais magias nos níveis 5, 7 e 9.
6|Alma Radiante||Resistência a dano radiante. Uma vez por turno, soma Carisma ao dano ígneo ou radiante de uma magia.
10|Resiliência Celestial||Em descansos e ao usar Astúcia Mágica, ganha PV temporários (nível de Bruxo + Carisma) e dá parte a até cinco aliados.
14|Vingança Calcinante||Quando você ou um aliado a até 18 m faria salvaguarda contra a morte, ele recupera metade dos PV e inimigos próximos sofrem 2d8 + Carisma e ficam Cegos. Uma vez por Descanso Longo.`),
subDD("Patrono Grande Antigo",{},`3|Magias do Grande Antigo||Sempre preparadas: Detectar Pensamentos, Força Espectral, Gargalhada Nefasta de Tasha e Sussurros Dissonantes; mais magias nos níveis 5, 7 e 9.
3|Magias Psíquicas||Pode trocar o dano das magias de Bruxo por psíquico, e conjurar encantamentos e ilusões sem componentes verbais e somáticos.
3|Mente Desperta||Ação Bônus: conversa por telepatia com uma criatura a até 9 m, por minutos iguais ao nível de Bruxo.
6|Combatente Clarividente||Ao criar a telepatia, o alvo faz salvaguarda de Sabedoria: se falhar, ele tem Desvantagem contra você e você tem Vantagem contra ele. Volta em descanso ou com um espaço de pacto.
10|Danação Mística||Sempre tem Danação, e o alvo também tem Desvantagem em salvaguardas do atributo escolhido.
10|Escudo Mental||Ninguém lê sua mente sem permissão. Resistência a dano psíquico, e quem o causa sofre o mesmo.
14|Criar Servo||Invocar Aberração pode durar 1 minuto sem concentração, com PV temporários, e a aberração causa o dano extra da sua Danação.`),
subDD("Patrono Ínfero",{},`3|Bênção do Tenebroso||Ao reduzir um inimigo a 0 PV, ou se alguém o fizer a até 3 m, ganha PV temporários iguais a Carisma + nível de Bruxo.
3|Magias do Ínfero||Sempre preparadas: Comando, Mãos Flamejantes, Raio Ardente e Sugestão; mais magias nos níveis 5, 7 e 9.
6|A Sorte do Próprio Tenebroso||Soma 1d10 a um teste de atributo ou salvaguarda depois de ver o dado. Usos iguais ao modificador de Carisma por Descanso Longo.
10|Resistência Ínfera||Em cada descanso, escolha um tipo de dano, exceto energético, para ter resistência.
14|Lançar no Inferno||Uma vez por turno ao acertar, o alvo faz salvaguarda de Carisma ou some, sofre 8d10 psíquico e fica Incapacitado. Uma vez por Descanso Longo, ou com um espaço de pacto.`)]},

clr:{n:"Clérigo",ic:"☀️",cor:"#d9b13b",d:8,at:["Sabedoria"],sv:"Sabedoria e Carisma",pq:2,pl:"História,Intuição,Medicina,Persuasão,Religião",cj:1,
eq:"Armas simples; armaduras leves e médias; escudos",tr:"LME",meq:"Armaduras leves e médias e escudos",mtr:"LME",mp:0,
esc:{1:["ord"],3:["sub"],4:["tal"],7:["gol"],8:["tal"],12:["tal"],16:["tal"],19:["tal"]},
ord:["Ordem Divina",[["Protetor","tP","Proficiência com armas marciais e treinamento com armadura pesada."],["Taumaturgo","tau:Arcanismo/Religião","Um truque de Clérigo a mais e bônus igual ao modificador de Sabedoria (mínimo +1) em Arcanismo e Religião."]]],
gol:["Golpes Abençoados",[["Conjuração Poderosa","","Soma Sabedoria ao dano dos truques de Clérigo. No nível 14, o truque também dá PV temporários iguais ao dobro de Sabedoria."],["Golpe Divino","","Uma vez por turno, +1d8 necrótico ou radiante em um acerto com arma (2d8 no nível 14)."]]],
f:linhasDD(`1|Conjuração (Clérigo)||Conjura magias de Clérigo com Sabedoria. Começa com 3 truques e 4 magias preparadas. O foco é um símbolo sagrado.
2|Canalizar Divindade||Efeitos: Centelha Divina (cura ou fere com 1d8 + Sabedoria, com mais dados nos níveis 7, 13 e 18) e Expulsar Mortos-Vivos. 2 usos (3 no nível 6; 4 no 18): um volta em Descanso Curto, todos em Longo.
5|Fulminar Mortos-Vivos||Ao Expulsar Mortos-Vivos, quem falha sofre d8s radiantes em número igual ao modificador de Sabedoria.
10|Intervenção Divina||Conjura qualquer magia de Clérigo de até 5º círculo sem espaço nem materiais. Uma vez por Descanso Longo.
20|Intervenção Divina Maior||A intervenção pode ser Desejo. Depois disso, só volta em 2d4 Descansos Longos.`),
subs:[
subDD("Domínio da Guerra",{},`3|Magias da Guerra||Sempre preparadas: Arma Espiritual, Arma Mágica, Escudo da Fé e Raio Guia; mais magias nos níveis 5, 7 e 9.
3|Ataque Direcionado||Canalizar Divindade: +10 em um ataque que errou, seu ou (com a Reação) de alguém a até 9 m.
3|Sacerdote da Guerra||Ataque como Ação Bônus. Usos iguais ao modificador de Sabedoria, que voltam em descanso.
6|Bênção do Deus da Guerra||Canalizar Divindade: conjura Arma Espiritual ou Escudo da Fé sem espaço nem concentração.
17|Avatar da Guerra||Resistência a dano contundente, cortante e perfurante.`),
subDD("Domínio da Luz",{},`3|Brilho do Amanhecer||Canalizar Divindade: dissipa escuridão mágica a até 9 m e causa 2d10 + nível de Clérigo radiante (Constituição para metade).
3|Labareda Protetora||Reação: Desvantagem em um ataque a até 9 m. Usos iguais ao modificador de Sabedoria.
3|Magias da Luz||Sempre preparadas: Fogo das Fadas, Mãos Flamejantes, Raio Ardente e Ver o Invisível; mais magias nos níveis 5, 7 e 9.
6|Labareda Protetora Aprimorada||Os usos voltam também em Descanso Curto, e o alvo do ataque ganha 2d6 + Sabedoria em PV temporários.
17|Coroa de Luz||Por 1 minuto emite luz solar; inimigos nela têm Desvantagem contra seu Brilho do Amanhecer e magias ígneas ou radiantes. Usos iguais ao modificador de Sabedoria.`),
subDD("Domínio da Trapaça",{},`3|Magias da Trapaça||Sempre preparadas: Disfarçar-se, Enfeitiçar Pessoa, Invisibilidade e Passo Sem Rastro; mais magias nos níveis 5, 7 e 9.
3|Bênção do Trapaceiro||Você ou uma criatura a até 9 m tem Vantagem em Furtividade até o próximo Descanso Longo.
3|Invocar Duplicidade||Canalizar Divindade: cria uma ilusão sua por 1 minuto. Conjura do lugar dela e tem Vantagem contra quem está perto de vocês dois.
6|Transposição do Trapaceiro||Ao criar ou mover a ilusão, pode trocar de lugar com ela.
17|Duplicidade Aprimorada||Aliados também têm Vantagem contra quem está perto da ilusão, e ela cura alguém em seu nível de Clérigo ao terminar.`),
subDD("Domínio da Vida",{},`3|Magias da Vida||Sempre preparadas: Auxílio, Bênção, Curar Ferimentos e Restauração Menor; mais magias nos níveis 5, 7 e 9.
3|Discípulo da Vida||Magias de cura com espaço curam 2 + círculo do espaço a mais.
3|Preservar a Vida||Canalizar Divindade: divide 5 x nível de Clérigo em PV entre criaturas Sangrando a até 9 m, até metade dos PV de cada uma.
6|Curandeiro Abençoado||Ao curar outra criatura com um espaço, você recupera 2 + círculo do espaço.
17|Cura Suprema||Os dados de cura das suas magias e de Canalizar Divindade dão sempre o valor máximo.`)]},

drd:{n:"Druida",ic:"🌿",cor:"#5aa84f",d:8,at:["Sabedoria"],sv:"Inteligência e Sabedoria",pq:2,pl:"Arcanismo,Intuição,Lidar com Animais,Medicina,Natureza,Percepção,Religião,Sobrevivência",cj:1,
eq:"Armas simples; armadura leve; escudos; Kit de Herbalismo",tr:"LE",meq:"Armadura leve e escudos",mtr:"LE",mp:0,
esc:{1:["ord"],3:["sub"],4:["tal"],7:["gol"],8:["tal"],12:["tal"],16:["tal"],19:["tal"]},
ord:["Ordem Primal",[["Protetor","tM","Proficiência com armas marciais e treinamento com armadura média."],["Xamã","tau:Arcanismo/Natureza","Um truque de Druida a mais e bônus igual ao modificador de Sabedoria (mínimo +1) em Arcanismo e Natureza."]]],
gol:["Fúria Elemental",[["Ataque Primal","","Uma vez por turno, +1d8 elétrico, gélido, ígneo ou trovejante em um acerto com arma ou forma animal (2d8 no nível 15)."],["Conjuração Poderosa","","Soma Sabedoria ao dano dos truques de Druida. No nível 15, o alcance deles passa a 90 m."]]],
f:linhasDD(`1|Conjuração (Druida)||Conjura magias de Druida com Sabedoria. Começa com 2 truques e 4 magias preparadas.
1|Idioma Druídico||Conhece a língua secreta dos druidas e sempre tem Falar com Animais preparada.
2|Companheiro Selvagem||Gaste um espaço de magia ou uma Forma Selvagem para conjurar Convocar Familiar.
2|Forma Selvagem||Ação Bônus: vira um animal conhecido por horas iguais a metade do nível de Druida e ganha PV temporários iguais ao nível. 2 usos (3 no nível 6; 4 no 17): um volta em Descanso Curto, todos em Longo.
5|Ressurgimento Selvagem||Troca um espaço de magia por um uso de Forma Selvagem ou, uma vez por Descanso Longo, um uso por um espaço de 1º círculo.
15|Fúria Elemental Aprimorada||A opção escolhida em Fúria Elemental fica mais forte.
18|Magias Bestiais||Pode conjurar em Forma Selvagem, exceto magias com material caro ou consumido.
20|Arquidruida||Recupera um uso de Forma Selvagem na Iniciativa se não tiver nenhum, converte usos em espaço de magia e envelhece mais devagar.`),
subs:[
subDD("Círculo da Lua",{},`3|Formas do Círculo||Formas de ND até nível de Druida ÷ 3, CA mínima 13 + Sabedoria e PV temporários iguais a 3 x nível de Druida.
3|Magias da Lua||Sempre preparadas: Curar Ferimentos, Fagulha Estelar e Raio Lunar, que pode conjurar na forma animal; mais magias nos níveis 5, 7 e 9.
6|Formas do Círculo Aprimoradas||Na forma animal, os ataques podem causar dano radiante e você soma Sabedoria às salvaguardas de Constituição.
10|Passo Lunar||Ação Bônus: teleporta-se 9 m e tem Vantagem no próximo ataque do turno. Usos iguais ao modificador de Sabedoria.
14|Forma Lunar||Uma vez por turno, +2d10 radiante com a forma animal. O Passo Lunar pode levar um aliado.`),
subDD("Círculo da Terra",{},`3|Auxílio da Terra||Gaste uma Forma Selvagem: em uma esfera de 3 m, inimigos sofrem 2d6 necrótico (Constituição para metade) e uma criatura recupera 2d6. Mais dados nos níveis 10 e 14.
3|Magias da Terra||Em cada Descanso Longo, escolha um terreno (árido, polar, temperado ou tropical) e tenha as magias dele preparadas.
6|Recuperação Natural||Uma vez por Descanso Longo, conjura uma magia do círculo sem espaço e, em um Descanso Curto, recupera espaços que somem até metade do nível de Druida.
10|Proteção Natural||Imune a Envenenado, com resistência ligada ao terreno: ígneo, gélido, elétrico ou venenoso.
14|Santuário Natural||Gaste uma Forma Selvagem: cubo de 4,5 m de árvores espectrais dá cobertura e sua resistência aos aliados por 1 minuto.`),
subDD("Círculo das Estrelas",{},`3|Forma Estrelada||Gaste uma Forma Selvagem: por 10 minutos brilha como Arqueiro (ataque radiante), Taça (cura extra) ou Dragão (mínimo 10 em testes mentais e concentração).
3|Mapa Estelar||Com o mapa, tem Orientação e Raio Guia preparados. Conjura Raio Guia sem espaço em usos iguais ao modificador de Sabedoria.
6|Presságio Cósmico||A cada Descanso Longo, role um dado: par soma e ímpar subtrai 1d6 de testes próximos, com a Reação. Usos iguais ao modificador de Sabedoria.
10|Constelações Cintilantes||Arqueiro e Taça usam 2d8, Dragão dá voo de 6 m, e você pode trocar de constelação a cada turno.
14|Repleto de Estrelas||Na Forma Estrelada, resistência a dano contundente, cortante e perfurante.`),
subDD("Círculo do Mar",{},`3|Ira do Mar||Gaste uma Forma Selvagem: por 10 minutos, uma Ação Bônus força uma criatura na emanação a passar em Constituição ou sofrer d6s gélidos (número igual a Sabedoria) e ser empurrada.
3|Magias do Mar||Sempre preparadas: Despedaçar, Lufada de Vento, Névoa Obscurecente, Onda Trovejante e Raio de Gelo; mais magias nos níveis 5, 7 e 9.
6|Afinidade Aquática||A Ira do Mar alcança 3 m e você nada na velocidade do seu Deslocamento.
10|Filho da Tempestade||Com a Ira do Mar ativa: voo e resistência a dano elétrico, gélido e trovejante.
14|Manifestação Oceânica||Pode colocar a Ira do Mar em um aliado a até 18 m, ou nos dois gastando dois usos.`)]},

fet:{n:"Feiticeiro",ic:"⚡",cor:"#e0475f",d:6,at:["Carisma"],sv:"Constituição e Carisma",pq:2,pl:"Arcanismo,Enganação,Intimidação,Intuição,Persuasão,Religião",cj:1,
eq:"Armas simples",tr:"",meq:"Nenhuma proficiência nova",mtr:"",mp:0,
esc:{2:["met2"],3:["sub"],4:["tal"],8:["tal"],10:["met2"],12:["tal"],16:["tal"],17:["met2"],19:["tal"]},
f:linhasDD(`1|Conjuração (Feiticeiro)||Conjura magias de Feiticeiro com Carisma. Começa com 4 truques e 2 magias preparadas.
1|Feitiçaria Inata||Ação Bônus, por 1 minuto: CD das magias de Feiticeiro +1 e Vantagem nos ataques delas. 2 usos por Descanso Longo.
2|Fonte de Magia||Pontos de Feitiçaria iguais ao nível de Feiticeiro. Troca espaço por pontos (igual ao círculo) ou cria espaços: 1º por 2 pontos, 2º por 3, 3º por 5, 4º por 6 e 5º por 7.
2|Metamagia||Gasta Pontos de Feitiçaria para alterar magias, uma opção por magia. 2 opções, mais 2 nos níveis 10 e 17.
5|Restauração Feiticeira||Em um Descanso Curto, recupera pontos até metade do nível de Feiticeiro. Uma vez por Descanso Longo.
7|Feitiçaria Encarnada||Sem usos de Feitiçaria Inata, ative-a por 2 pontos. Com ela ativa, pode usar duas Metamagias na mesma magia.
20|Apoteose Arcana||Com Feitiçaria Inata ativa, uma Metamagia por turno sai de graça.`),
subs:[
subDD("Feitiçaria Aberrante",{},`3|Fala Telepática||Ação Bônus: conversa por telepatia com uma criatura a até 9 m, por minutos iguais ao nível de Feiticeiro.
3|Magias Psiônicas||Sempre preparadas: Acalmar Emoções, Braços de Hadar, Detectar Pensamentos, Sussurros Dissonantes e Talho Mental; mais magias nos níveis 5, 7 e 9.
6|Defesas Psíquicas||Resistência a dano psíquico e Vantagem contra Amedrontado e Enfeitiçado.
6|Feitiçaria Psiônica||Conjura as Magias Psiônicas com Pontos de Feitiçaria iguais ao círculo, sem componentes.
14|Revelação em Carne||Por 1 ponto cada, durante 10 minutos: nadar, voar, ver o invisível ou passar por frestas.
18|Implosão de Distorção||Teleporta-se 36 m; quem estava a até 9 m faz salvaguarda de Força ou sofre 3d10 energético e é puxado. Uma vez por Descanso Longo, ou por 5 pontos.`),
subDD("Feitiçaria Dracônica",{},`3|Magias Dracônicas||Sempre preparadas: Alterar-se, Comando, Orbe Cromático e Sopro de Dragão; mais magias nos níveis 5, 7 e 9.
3|Resiliência Dracônica||+1 PV por nível de Feiticeiro (já entra no cálculo). Sem armadura, CA 10 + Destreza + Carisma. Vale só uma forma de calcular a CA por vez.
6|Afinidade Elemental||Escolha ácido, elétrico, gélido, ígneo ou venenoso: resistência a ele e Carisma no dano das suas magias desse tipo.
14|Asas de Dragão||Ação Bônus: voo de 18 m por 1 hora. Uma vez por Descanso Longo, ou por 3 pontos.
18|Companheiro Dracônico||Conjura Invocar Dragão sem material, uma vez por Descanso Longo sem espaço, e pode dispensar a concentração por 1 minuto.`),
subDD("Feitiçaria Mecânica",{},`3|Magias Mecânicas||Sempre preparadas: Alarme, Auxílio, Proteção Contra o Bem e o Mal e Restauração Menor; mais magias nos níveis 5, 7 e 9.
3|Restaurar Equilíbrio||Reação: anula Vantagem e Desvantagem de um d20 a até 18 m. Usos iguais ao modificador de Carisma.
6|Bastião da Lei||Gaste de 1 a 5 pontos para dar a uma criatura o mesmo número de d8s, usados para reduzir dano.
14|Transe da Ordem||Ação Bônus, por 1 minuto: ataques contra você não têm Vantagem e seus d20 de 9 ou menos valem 10. Uma vez por Descanso Longo, ou por 5 pontos.
18|Cavalgada Mecânica||Em um cubo de 9 m: cura até 100 PV divididos, conserta objetos e encerra magias de até 6º círculo. Uma vez por Descanso Longo, ou por 7 pontos.`),
subDD("Feitiçaria Selvagem",{},`3|Marés do Caos||Vantagem em um Teste de D20. Volta em Descanso Longo ou ao conjurar com espaço, o que causa um Surto de Magia Selvagem.
3|Surto de Magia Selvagem||Uma vez por turno, ao conjurar com espaço, role 1d20: com 20, role na tabela de Surto.
6|Distorcer a Sorte||Reação e 1 ponto: soma ou subtrai 1d4 do Teste de D20 de outra criatura.
14|Caos Controlado||Na tabela de Surto, role duas vezes e escolha.
18|Surto Controlado||Escolhe o efeito do Surto, exceto o último da tabela. Uma vez por Descanso Longo.`)]},

gdr:{n:"Guardião",ic:"🏹",cor:"#3f9c80",d:10,at:["Destreza","Sabedoria"],sv:"Força e Destreza",pq:3,pl:"Atletismo,Furtividade,Intuição,Investigação,Lidar com Animais,Natureza,Percepção,Sobrevivência",cj:2,
eq:"Armas simples e marciais; armaduras leves e médias; escudos",tr:"LME",meq:"1 perícia de Guardião, armas marciais, armaduras leves e médias e escudos",mtr:"LME",mp:1,
esc:{2:["est","e1"],3:["sub"],4:["tal"],8:["tal"],9:["e2"],12:["tal"],16:["tal"],19:["tal"]},
f:linhasDD(`1|Conjuração (Guardião)||Conjura magias de Guardião com Sabedoria. Começa com 2 magias preparadas.
1|Inimigo Favorito||Sempre tem Marca do Predador e a conjura sem espaço 2 vezes por Descanso Longo (3 no nível 5; 4 no 9; 5 no 13; 6 no 17).
1|Maestria em Arma||Usa a maestria de 2 tipos de arma. Pode trocar em Descanso Longo.
2|Explorador Hábil||Especialista em uma perícia e dois idiomas a mais.
5|Ataque Extra||${EXTRA}
6|Errante|Desl+3|Deslocamento +3 m sem armadura pesada, e escalada e natação iguais a ele.
9|Especialista (Guardião)||Dobra o Bônus de Proficiência em mais 2 perícias.
10|Incansável||Ganha 1d8 + Sabedoria em PV temporários (usos iguais ao modificador de Sabedoria) e reduz 1 de Exaustão em cada Descanso Curto.
13|Predador Implacável||Sofrer dano não quebra a concentração em Marca do Predador.
14|Véu da Natureza||Ação Bônus: Invisível até o fim do próximo turno. Usos iguais ao modificador de Sabedoria.
17|Caçador Preciso||Vantagem em ataques contra o alvo da Marca do Predador.
18|Sentidos Selvagens||Visão às Cegas de 9 m.
20|Matador de Inimigos Favoritos||O dado da Marca do Predador vira d10.`),
subs:[
subDD("Andarilho Feérico",{3:["per1:Atuação/Enganação/Persuasão"]},`3|Golpes Terríveis||Uma vez por turno, +1d4 psíquico em um acerto com arma (1d6 no nível 11).
3|Magias do Andarilho Feérico||Enfeitiçar Pessoa sempre preparada; mais uma magia nos níveis 5, 9, 13 e 17.
3|Glamour Transcendental|glam|Soma Sabedoria (mínimo +1) aos testes de Carisma e ganha uma perícia social.
7|Detalhe Sedutor||Vantagem contra Amedrontado e Enfeitiçado. Quando alguém a até 36 m passa nessa salvaguarda, a Reação força outra criatura a resistir.
11|Reforços Feéricos||Conjura Convocar Feérico sem material, uma vez por Descanso Longo sem espaço, e pode dispensar a concentração por 1 minuto.
15|Andarilho Nebuloso||Conjura Passo Nebuloso sem espaço (usos iguais ao modificador de Sabedoria) e pode levar um aliado.`),
subDD("Caçador",{},`3|Conhecimento do Caçador||Sabe as imunidades, resistências e vulnerabilidades do alvo da Marca do Predador.
3|Presa do Caçador||Escolha, e troque em descanso: Assassino de Colossos (+1d8 em alvo ferido, uma vez por turno) ou Destruidor de Hordas (ataque extra em outro alvo próximo).
7|Táticas Defensivas||Escolha, e troque em descanso: Defesa Contra Ataques Múltiplos ou Escapar de Hordas (Desvantagem em Ataques de Oportunidade contra você).
11|Presa do Caçador Superior||Uma vez por turno, o dano da Marca do Predador também atinge outra criatura a até 9 m da primeira.
15|Defesa do Caçador Superior||Reação ao sofrer dano: resistência a esse tipo até o fim do turno.`),
subDD("Senhor das Feras",{},`3|Companheiro Primal||Uma Fera da Terra, do Céu ou do Mar luta ao seu lado. No combate, age quando você usa a Ação Bônus ou abre mão de um ataque.
7|Treinamento Excepcional||Ao comandar a fera, ela também pode Ajudar, Correr, Desengajar ou Esquivar, e pode causar dano energético.
11|Fúria Bestial||A fera golpeia duas vezes e causa o dano extra da Marca do Predador uma vez por turno.
15|Compartilhar Magias||Magias que você conjura em si também afetam a fera a até 9 m.`),
subDD("Vigilante das Sombras",{},`3|Emboscador das Sombras||Soma Sabedoria à Iniciativa, +3 m de Deslocamento no primeiro turno e +2d6 psíquico em um acerto por turno (usos iguais ao modificador de Sabedoria).
3|Magias do Vigilante||Disfarçar-se sempre preparada; mais uma magia nos níveis 5, 9, 13 e 17.
3|Visão Umbrosa||Visão no Escuro de 18 m (ou +18 m). Na Escuridão, fica Invisível para quem depende dela.
7|Mente de Ferro||Proficiência em salvaguardas de Sabedoria (ou de Inteligência ou Carisma, se já tiver).
11|Torrente do Vigilante||O Golpe Terrível vira 2d8 e ainda permite outro ataque ou amedronta quem está perto do alvo.
15|Esquiva Sombria||Reação: Desvantagem em um ataque contra você e teleporte de 9 m.`)]},

gue:{n:"Guerreiro",ic:"⚔️",cor:"#c98a4a",d:10,at:["Força","Destreza"],ou:true,sv:"Força e Constituição",pq:2,pl:"Acrobacia,Atletismo,História,Intimidação,Intuição,Lidar com Animais,Percepção,Persuasão,Sobrevivência",
eq:"Armas simples e marciais; todas as armaduras; escudos",tr:"LMPE",meq:"Armas marciais, armaduras leves e médias e escudos",mtr:"LME",mp:0,
esc:{1:["est"],3:["sub"],4:["tal"],6:["tal"],8:["tal"],12:["tal"],14:["tal"],16:["tal"],19:["tal"]},
f:linhasDD(`1|Maestria em Arma||Usa a maestria de 3 tipos de arma (4 no nível 4; 5 no 10; 6 no 16). Pode trocar um tipo em Descanso Longo.
1|Recuperar Fôlego||Ação Bônus: recupera 1d10 + nível de Guerreiro em PV. 2 usos (3 no nível 4; 4 no 10): um volta em Descanso Curto, todos em Longo.
2|Mente Tática||Ao falhar em um teste de atributo, gaste um Recuperar Fôlego para somar 1d10. O uso só é gasto se der certo.
2|Surto de Ação||Uma ação a mais no turno, exceto Usar Magia. Uma vez por descanso (2 no nível 17, uma por turno).
5|Ajuste Tático||Ao usar Recuperar Fôlego, move-se metade do Deslocamento sem Ataques de Oportunidade.
5|Ataque Extra||${EXTRA}
9|Indomável||Rola de novo uma salvaguarda que falhou, somando o nível de Guerreiro. Uma vez por Descanso Longo (2 no nível 13; 3 no 17).
9|Mestre Tático||Pode trocar a maestria da arma por Empurrar, Drenar ou Lentidão em um ataque.
11|Dois Ataques Extras||Três ataques na ação Atacar.
13|Ataques Estudados||Ao errar uma criatura, tem Vantagem no próximo ataque contra ela até o fim do seu próximo turno.
17|Surto de Ação Aprimorado||Dois Surtos de Ação por descanso, um por turno, e três usos de Indomável por Descanso Longo.
20|Três Ataques Extras||Quatro ataques na ação Atacar.`),
subs:[
subDD("Campeão",{7:["est"]},`3|Atleta Extraordinário||Vantagem na Iniciativa e em Atletismo. Depois de um crítico, move-se metade do Deslocamento sem Ataques de Oportunidade.
3|Crítico Aprimorado||Crítico com 19 ou 20.
7|Estilo de Luta Adicional||Mais um talento de Estilo de Luta.
10|Combatente Heroico||No combate, ganha Inspiração Heroica ao começar o turno sem ela.
15|Crítico Superior||Crítico com 18 a 20.
18|Sobrevivente||Vantagem em salvaguardas contra a morte, e 18 a 20 nelas vale 20. Sangrando, recupera 5 + Constituição por turno.`),
subDD("Cavaleiro Místico",{},`3|Conjuração (Cavaleiro Místico)||Conjura magias de Mago com Inteligência. Começa com 2 truques e 3 magias preparadas.
3|Vínculo com Arma||Até duas armas vinculadas não podem ser tiradas de você e voltam à mão com uma Ação Bônus.
7|Magia de Guerra||Troca um dos ataques da ação Atacar por um truque de Mago.
10|Golpe Místico||Quem você acerta com arma tem Desvantagem na próxima salvaguarda contra uma magia sua.
15|Investida Mística||Ao usar Surto de Ação, teleporta-se até 9 m.
18|Magia de Guerra Aprimorada||Troca dois ataques por uma magia de Mago de 1º ou 2º círculo.`),
subDD("Combatente Psíquico",{},`3|Poder Psiônico||Dados de Energia Psiônica para reduzir dano (Vínculo Protetivo), causar dano energético extra (Golpe Psiônico) ou mover coisas com a mente. Um volta em Descanso Curto, todos em Longo.
7|Adepto Telecinético||O Golpe Psiônico pode derrubar ou mover o alvo. Ação Bônus: voo com o dobro do Deslocamento até o fim do turno.
10|Resguardo Mental||Resistência a dano psíquico. Gaste um dado para encerrar Amedrontado e Enfeitiçado.
15|Baluarte de Energia||Ação Bônus: aliados em número igual a Inteligência têm Cobertura Parcial por 1 minuto. Uma vez por Descanso Longo, ou com um dado.
18|Mestre Telecinético||Sempre tem Telecinese, que conjura sem espaço, e ataca como Ação Bônus enquanto se concentra nela. Uma vez por Descanso Longo, ou com um dado.`),
subDD("Mestre da Batalha",{3:["man3","per1"],7:["man2"],10:["man2"],15:["man2"]},`3|Estudioso da Guerra||Proficiência com uma ferramenta de artesão e uma perícia de Guerreiro.
3|Superioridade em Combate||Gasta Dados de Superioridade em manobras. 4 dados d8 (5 no nível 7; 6 no 15), que voltam em descanso. CD 8 + Força ou Destreza + Proficiência.
7|Conheça Seu Inimigo||Ação Bônus: descobre imunidades, resistências e vulnerabilidades de alguém a até 9 m. Uma vez por Descanso Longo, ou com um dado.
10|Superioridade em Combate Aprimorada||Os Dados de Superioridade viram d10.
15|Implacável||Uma vez por turno, usa 1d8 em uma manobra em vez de gastar um dado.
18|Superioridade em Combate Suprema||Os Dados de Superioridade viram d12.`)]},

lad:{n:"Ladino",ic:"🗡️",cor:"#7f8ba6",d:8,at:["Destreza"],sv:"Destreza e Inteligência",pq:4,pl:"Acrobacia,Atletismo,Enganação,Furtividade,Intimidação,Intuição,Investigação,Percepção,Persuasão,Prestidigitação",
eq:"Armas simples e marciais com Acuidade ou Leve; armadura leve; Ferramentas de Ladrão",tr:"L",meq:"1 perícia de Ladino, Ferramentas de Ladrão e armadura leve",mtr:"L",mp:1,
esc:{1:["e2"],3:["sub"],4:["tal"],6:["e2"],8:["tal"],10:["tal"],12:["tal"],16:["tal"],19:["tal"]},
f:linhasDD(`1|Ataque Furtivo||Uma vez por turno, com arma de Acuidade ou à distância, dano extra se tiver Vantagem ou um aliado junto ao alvo. 1d6, e mais 1d6 a cada nível ímpar de Ladino.
1|Especialista (Ladino)||Dobra o Bônus de Proficiência em 2 perícias, e em mais 2 no nível 6.
1|Gíria do Ladrão||Conhece a Gíria dos Ladrões e mais um idioma.
1|Maestria em Arma||Usa a maestria de 2 tipos de arma. Pode trocar em Descanso Longo.
2|Ação Ardilosa||Correr, Desengajar ou Esconder como Ação Bônus.
3|Mira Firme||Ação Bônus, sem ter se movido: Vantagem no próximo ataque do turno, e o Deslocamento vira 0.
5|Golpe Astuto||Troca dados do Ataque Furtivo por efeitos: Envenenar, Derrubar ou Recuar, 1d6 cada. CD 8 + Destreza + Proficiência.
5|Esquiva Sobrenatural||Reação ao ser atingido: metade do dano.
7|Evasão||Em salvaguardas de Destreza para metade do dano, não sofre nada se passar e metade se falhar.
7|Talento Confiável||Em testes com proficiência, um d20 de 9 ou menos vale 10.
11|Golpe Astuto Aprimorado||Usa até dois efeitos de Golpe Astuto no mesmo ataque.
14|Golpes Sujos||Novos efeitos: Aturdir (2d6), Obscurecer (3d6) e Nocaute (6d6).
15|Mente Escorregadia||Proficiência em salvaguardas de Sabedoria e Carisma.
18|Elusivo||Nenhum ataque tem Vantagem contra você, a menos que esteja Incapacitado.
20|Golpe de Sorte||Transforma um Teste de D20 que falhou em 20. Uma vez por descanso.`),
subs:[
subDD("Adaga Espiritual",{},`3|Lâminas Psíquicas||Cria lâminas psíquicas que causam 1d6 (1d4 na segunda, com a Ação Bônus) e podem ser arremessadas.
3|Poder Psiônico||Dados de Energia Psiônica para salvar um teste de perícia que falhou ou criar telepatia com aliados. Um volta em Descanso Curto, todos em Longo.
9|Lâminas da Alma||Gaste um dado para somar a um ataque de lâmina que errou, ou para se teleportar.
13|Véu Psíquico||Invisível por 1 hora ou até atacar. Uma vez por Descanso Longo, ou com um dado.
17|Rasgar Mente||Ao causar Ataque Furtivo com a lâmina, o alvo faz salvaguarda de Sabedoria ou fica Atordoado por 1 minuto. Uma vez por Descanso Longo, ou com três dados.`),
subDD("Assassino",{},`3|Assassinar||Vantagem na Iniciativa. Na primeira rodada, Vantagem contra quem ainda não agiu, e o Ataque Furtivo causa dano extra igual ao nível de Ladino.
3|Ferramentas de Assassino||Proficiência com Kit de Disfarce e Kit de Veneno.
9|Especialista em Infiltração||Imita fala e caligrafia depois de 1 hora de estudo. Mira Firme não reduz o Deslocamento.
13|Armas Venenosas||Envenenar também causa 2d6 venenoso, que ignora resistência.
17|Golpe Mortal||Na primeira rodada, o alvo do Ataque Furtivo faz salvaguarda de Constituição ou sofre o dobro do dano.`),
subDD("Ladrão",{},`3|Andarilho de Telhados||Escalada igual ao Deslocamento, e saltos usam Destreza.
3|Mão Leve||Ação Bônus: usar Prestidigitação, Ferramentas de Ladrão ou um objeto, mesmo mágico.
9|Furtividade Suprema||Novo Golpe Astuto (1d6): atacar sem perder a invisibilidade de Esconder, se terminar o turno coberto.
13|Usar Dispositivo Mágico||Até quatro itens sintonizados, chance de não gastar cargas e uso de qualquer pergaminho.
17|Reflexos de Ladrão||Dois turnos na primeira rodada: na sua Iniciativa e na Iniciativa menos 10.`),
subDD("Trapaceiro Arcano",{},`3|Conjuração (Trapaceiro Arcano)||Conjura magias de Mago com Inteligência. Começa com 3 truques, um deles Mãos Mágicas, e 3 magias preparadas.
3|Mãos Mágicas Ligeiras||Conjura e controla Mãos Mágicas com a Ação Bônus, invisível, e usa Prestidigitação por ela.
9|Emboscada Mágica||Se estiver Invisível ao conjurar, o alvo tem Desvantagem na salvaguarda.
13|Trapaceiro Versátil||Ao usar Derrubar, também derruba outra criatura perto das Mãos Mágicas.
17|Ladrão de Magias||Reação: quem conjurou contra você faz salvaguarda de Inteligência; se falhar, a magia é anulada e você a rouba por 8 horas. Uma vez por Descanso Longo.`)]},

mag:{n:"Mago",ic:"🔮",cor:"#4f7fe0",d:6,at:["Inteligência"],sv:"Inteligência e Sabedoria",pq:2,pl:"Arcanismo,História,Intuição,Investigação,Medicina,Natureza,Religião",cj:1,
eq:"Armas simples",tr:"",meq:"Nenhuma proficiência nova",mtr:"",mp:0,
esc:{2:["e1:Arcanismo/História/Investigação/Medicina/Natureza/Religião"],3:["sub"],4:["tal"],8:["tal"],12:["tal"],16:["tal"],19:["tal"]},
f:linhasDD(`1|Adepto de Ritual||Conjura rituais direto do livro de magias, sem prepará-los.
1|Conjuração (Mago)||Conjura magias de Mago com Inteligência. Começa com 3 truques, 6 magias no livro e 4 preparadas. Aprende 2 magias a cada nível.
1|Recuperação Arcana||Uma vez por Descanso Longo, em um Descanso Curto, recupera espaços de até 5º círculo que somem metade do nível de Mago, arredondada para cima.
2|Acadêmico||Especialista em uma perícia de estudo em que seja proficiente.
5|Memorizar Magia||Em um Descanso Curto, troca uma magia preparada por outra do livro.
18|Maestria de Magias||Escolha uma magia de 1º e uma de 2º círculo para conjurar à vontade.
20|Assinatura Mágica||Duas magias de 3º círculo sempre preparadas, conjuradas uma vez cada por descanso sem espaço.`),
subs:[
subDD("Abjurador",{},`3|Proteção Arcana||Ao conjurar abjuração com espaço, cria um escudo com PV iguais ao dobro do nível de Mago + Inteligência, que se recarrega com novas abjurações.
3|Versado em Abjuração||Duas abjurações de graça no livro, e mais uma a cada novo círculo.
6|Proteção Projetada||Reação: o escudo absorve o dano de alguém a até 9 m.
10|Rompe-Magia||Sempre tem Contramagia e Dissipar Magia, com Proficiência no teste. O espaço não é gasto se falhar.
14|Resistência à Magia||Vantagem em salvaguardas contra magias e resistência ao dano delas.`),
subDD("Adivinhador",{},`3|Prodígio||Em cada Descanso Longo, role e guarde 2d20. Use-os no lugar do d20 seu ou de alguém à vista, antes da rolagem.
3|Versado em Adivinhação||Duas adivinhações de graça no livro, e mais uma a cada novo círculo.
6|Perito em Adivinhação||Ao conjurar adivinhação de 2º círculo ou mais, recupera um espaço menor, até o 5º.
10|O Terceiro Olho||Ação Bônus: até o próximo descanso, lê qualquer idioma, vê o invisível ou tem visão no escuro de 36 m.
14|Prodígio Maior||O Prodígio guarda 3d20.`),
subDD("Evocador",{},`3|Truque Potente||Truques de dano causam metade mesmo quando você erra ou o alvo passa.
3|Versado em Evocação||Duas evocações de graça no livro, e mais uma a cada novo círculo.
6|Esculpir Magias||Protege 1 + círculo da magia em criaturas das suas evocações: elas passam e não sofrem dano.
10|Evocação Potencializada||Soma Inteligência a uma rolagem de dano das evocações.
14|Sobrecarga||Dano máximo em uma magia de 1º a 5º círculo. A partir do segundo uso antes de um Descanso Longo, você sofre dano necrótico.`),
subDD("Ilusionista",{},`3|Ilusões Aprimoradas||Ilusões sem componente verbal e com +18 m de alcance. Ilusão Menor faz som e imagem juntos, como Ação Bônus.
3|Versado em Ilusão||Duas ilusões de graça no livro, e mais uma a cada novo círculo.
6|Criaturas Espectrais||Sempre tem Convocar Feérico e Invocar Fera. A versão ilusória sai sem espaço, com metade dos PV, uma vez cada por Descanso Longo.
10|Autoimagem Ilusória||Reação ao ser atingido: o ataque erra. Uma vez por descanso, ou com um espaço de 2º círculo ou mais.
14|Realidade Ilusória||Ação Bônus: um objeto da sua ilusão fica real por 1 minuto, sem causar dano.`)]},

mon:{n:"Monge",ic:"🌀",cor:"#45b3c4",d:8,at:["Destreza","Sabedoria"],sv:"Força e Destreza",pq:2,pl:"Acrobacia,Atletismo,Furtividade,História,Intuição,Religião",
eq:"Armas simples e marciais com Leve; uma ferramenta de artesão ou instrumento",tr:"",meq:"Nenhuma proficiência nova",mtr:"",mp:0,
esc:{3:["sub"],4:["tal"],8:["tal"],12:["tal"],16:["tal"],19:["tal"]},
f:linhasDD(`1|Artes Marciais||Sem armadura nem escudo: ataque desarmado como Ação Bônus, Destreza nos ataques e dano do dado de Artes Marciais: d6 (d8 no nível 5; d10 no 11; d12 no 17).
1|Defesa sem Armadura (Monge)||Sem armadura nem escudo, sua CA é 10 + Destreza + Sabedoria. Vale só uma forma de calcular a CA por vez.
2|Foco do Monge||Pontos de Foco iguais ao nível de Monge, que voltam em descanso: Torrente de Golpes (2 ataques), Defesa Paciente (Desengajar e Esquivar) e Passo do Vento (Desengajar e Correr). CD 8 + Sabedoria + Proficiência.
2|Metabolismo Incomum||Ao rolar Iniciativa, recupera todo o Foco e PV iguais ao nível de Monge + dado de Artes Marciais. Uma vez por Descanso Longo.
2|Movimento sem Armadura|Desl+3|Deslocamento +3 m sem armadura nem escudo. Cresce nos níveis 6, 10, 14 e 18.
3|Defletir Ataques||Reação: reduz 1d10 + Destreza + nível de Monge do dano de um ataque físico. Se zerar, gaste 1 Foco para devolver parte dele.
4|Queda Lenta||Reação: reduz o dano de queda em 5 x nível de Monge.
5|Ataque Extra||${EXTRA}
5|Golpe Atordoante||Uma vez por turno, 1 Foco ao acertar: salvaguarda de Constituição ou Atordoado até seu próximo turno. Se passar, o alvo fica lento e o próximo ataque contra ele tem Vantagem.
6|Golpes Potencializados||Ataques desarmados podem causar dano energético.
6|Movimento sem Armadura (4,5 m)|Desl+1.5|O bônus sobe para 4,5 m.
7|Evasão||Em salvaguardas de Destreza para metade do dano, não sofre nada se passar e metade se falhar.
9|Movimento Acrobático||Sem armadura, anda por paredes e sobre líquidos no seu turno.
10|Foco Aprimorado||Defesa Paciente dá PV temporários, Passo do Vento leva um aliado e Torrente de Golpes faz três ataques.
10|Restauro Pessoal||No fim de cada turno, remove Amedrontado, Enfeitiçado ou Envenenado. Não sofre exaustão por fome ou sede.
10|Movimento sem Armadura (6 m)|Desl+1.5|O bônus sobe para 6 m.
13|Defletir Energia||Defletir Ataques funciona contra qualquer tipo de dano.
14|Sobrevivente Disciplinado||Proficiência em todas as salvaguardas. Gaste 1 Foco para rolar de novo uma que falhou.
14|Movimento sem Armadura (7,5 m)|Desl+1.5|O bônus sobe para 7,5 m.
15|Foco Perfeito||Na Iniciativa, sem usar Metabolismo Incomum, volta a ter pelo menos 4 de Foco.
18|Defesa Superior||3 Foco no início do turno: resistência a todos os danos, exceto energético, por 1 minuto.
18|Movimento sem Armadura (9 m)|Desl+1.5|O bônus sobe para 9 m.
20|Corpo e Mente|AT:Destreza/Sabedoria|Destreza e Sabedoria +4, até 25.`),
subs:[
subDD("Combatente da Mão Espalmada",{},`3|Técnica da Mão Espalmada||Cada acerto da Torrente de Golpes pode derrubar, empurrar 4,5 m ou impedir Ataques de Oportunidade.
6|Integridade Corporal||Ação Bônus: cura o dado de Artes Marciais + Sabedoria. Usos iguais ao modificador de Sabedoria.
11|Passo Veloz||Depois de outra Ação Bônus, usa também Passo do Vento.
17|Palma Vibrante||4 Foco ao acertar: vibrações que você encerra depois para causar 10d12 energético (Constituição para metade).`),
subDD("Combatente da Misericórdia",{},`3|Implementos de Misericórdia|p:Intuição/Medicina|Proficiência em Intuição, Medicina e Kit de Herbalismo.
3|Mão de Cura||1 Foco: cura o dado de Artes Marciais + Sabedoria. Pode trocar um golpe da Torrente por ela, sem custo.
3|Mão de Dolo||Uma vez por turno, 1 Foco ao acertar desarmado: dano necrótico extra igual ao dado de Artes Marciais + Sabedoria.
6|Toque de Médico||Mão de Cura encerra uma condição e Mão de Dolo pode Envenenar.
11|Torrente de Cura e Dolo||Na Torrente de Golpes, usa Mão de Cura e Mão de Dolo sem gastar Foco. Usos iguais ao modificador de Sabedoria.
17|Mão da Misericórdia Final||5 Foco: ressuscita quem morreu nas últimas 24 horas com 4d10 + Sabedoria em PV. Uma vez por Descanso Longo.`),
subDD("Combatente das Sombras",{},`3|Artes das Sombras||1 Foco: conjura Escuridão e enxerga nela. Visão no Escuro de 18 m (ou +18 m) e o truque Ilusão Menor.
6|Passo da Sombra||Ação Bônus: teleporta-se até 18 m entre sombras e tem Vantagem no próximo ataque corpo a corpo.
11|Passo da Sombra Aprimorado||1 Foco: teleporta-se sem precisar de sombras e faz um ataque desarmado em seguida.
17|Manto da Sombra||3 Foco, por 1 minuto: Invisível, atravessa criaturas e objetos, e Torrente de Golpes sem custo.`),
subDD("Combatente dos Elementos",{},`3|Manipular Elementos||Conhece Elementalismo.
3|Sintonia Elemental||1 Foco, por 10 minutos: ataques desarmados com +3 m de alcance, dano elemental e chance de mover o alvo 3 m.
6|Explosão Elemental||2 Foco: esfera de 6 m a até 36 m causa três dados de Artes Marciais (Destreza para metade).
11|Passo dos Elementos||Com a Sintonia ativa, voo e natação iguais ao Deslocamento.
17|Ápice Elemental||Com a Sintonia ativa: resistência a um elemento, um dado extra de dano por turno e Passo do Vento que fere quem você passa perto.`)]},

pal:{n:"Paladino",ic:"🛡️",cor:"#d6cf8e",d:10,at:["Força","Carisma"],sv:"Sabedoria e Carisma",pq:2,pl:"Atletismo,Intimidação,Intuição,Medicina,Persuasão,Religião",cj:2,
eq:"Armas simples e marciais; todas as armaduras; escudos",tr:"LMPE",meq:"Armas marciais, armaduras leves e médias e escudos",mtr:"LME",mp:0,
esc:{2:["est"],3:["sub"],4:["tal"],8:["tal"],12:["tal"],16:["tal"],19:["tal"]},
f:linhasDD(`1|Conjuração (Paladino)||Conjura magias de Paladino com Carisma. Começa com 2 magias preparadas.
1|Maestria em Arma||Usa a maestria de 2 tipos de arma. Pode trocar em Descanso Longo.
1|Mãos Consagradas||Ação Bônus: cura com uma reserva de 5 x nível de Paladino, que volta em Descanso Longo. 5 pontos removem Envenenado.
2|Destruição do Paladino||Sempre tem Destruição Divina e a conjura sem espaço uma vez por Descanso Longo.
3|Canalizar Divindade (Paladino)||Sentido Divino: percebe celestiais, ínferos e mortos-vivos a até 18 m por 10 minutos. 2 usos (3 no nível 11): um volta em Descanso Curto, todos em Longo.
5|Ataque Extra||${EXTRA}
5|Montaria Fiel||Sempre tem Convocar Montaria e a conjura sem espaço uma vez por Descanso Longo.
6|Aura de Proteção||Você e aliados a até 3 m somam seu Carisma (mínimo +1) às salvaguardas.
9|Repudiar Inimigos||Canalizar Divindade: inimigos em número igual a Carisma, a até 18 m, fazem salvaguarda de Sabedoria ou ficam Amedrontados e limitados por 1 minuto.
10|Aura de Coragem||Você e aliados na aura são imunes a Amedrontado.
11|Golpes Radiantes||+1d8 radiante em acertos corpo a corpo ou desarmados.
14|Toque Restaurador||Mãos Consagradas também remove Amedrontado, Atordoado, Cego, Enfeitiçado, Paralisado ou Surdo, por 5 pontos cada.
18|Aura Expandida||Sua Aura de Proteção alcança 9 m.`),
subs:[
subDD("Juramento da Devoção",{},`3|Magias da Devoção||Escudo da Fé e Proteção Contra o Bem e o Mal sempre preparadas; mais magias nos níveis 5, 9, 13 e 17.
3|Arma Sagrada||Canalizar Divindade, por 10 minutos: soma Carisma aos ataques com a arma, que brilha e pode causar dano radiante.
7|Aura de Devoção||Você e aliados na aura são imunes a Enfeitiçado.
15|Destruição Protetora||Ao conjurar Destruição Divina, você e aliados na aura têm Cobertura Parcial até seu próximo turno.
20|Resplendor Sagrado||Ação Bônus, por 10 minutos: a aura fere inimigos com dano radiante, emite luz solar e dá Vantagem contra ínferos e mortos-vivos. Uma vez por Descanso Longo, ou com um espaço de 5º círculo.`),
subDD("Juramento da Glória",{},`3|Atleta Inigualável||Canalizar Divindade, por 1 hora: Vantagem em Atletismo e Acrobacia e saltos 3 m maiores.
3|Destruição Inspiradora||Depois de Destruição Divina, Canalizar Divindade divide 2d8 + nível de Paladino em PV temporários entre criaturas a até 9 m.
3|Magias da Glória||Heroísmo e Raio Guia sempre preparadas; mais magias nos níveis 5, 9, 13 e 17.
7|Aura de Vivacidade|Desl+3|Deslocamento +3 m, também para aliados que entram na sua aura.
15|Defesa Gloriosa||Reação: soma Carisma à CA de alguém a até 3 m; se o ataque errar, você pode revidar. Usos iguais ao modificador de Carisma.
20|Lenda Viva||Ação Bônus, por 10 minutos: Vantagem em testes de Carisma, um ataque errado por turno vira acerto e refaz salvaguardas com a Reação. Uma vez por Descanso Longo, ou com um espaço de 5º círculo.`),
subDD("Juramento da Vingança",{},`3|Magias da Vingança||Marca do Predador e Perdição sempre preparadas; mais magias nos níveis 5, 9, 13 e 17.
3|Voto de Inimizade||Canalizar Divindade: Vantagem nos ataques contra uma criatura a até 9 m por 1 minuto. Se ela cair, passe o voto para outra.
7|Vingador Implacável||Ao acertar um Ataque de Oportunidade, o Deslocamento do alvo vira 0 e você se move metade do seu.
15|Alma Vingativa||Quando o alvo do Voto ataca, use a Reação para atacá-lo.
20|Anjo Vingador||Ação Bônus, por 10 minutos: voo de 18 m e aura que amedronta inimigos. Uma vez por Descanso Longo, ou com um espaço de 5º círculo.`),
subDD("Juramento dos Anciões",{},`3|A Ira da Natureza||Canalizar Divindade: criaturas à sua escolha a até 4,5 m fazem salvaguarda de Força ou ficam Contidas por 1 minuto.
3|Magias dos Anciões||Falar com Animais e Golpe Constritor sempre preparadas; mais magias nos níveis 5, 9, 13 e 17.
7|Aura de Resistência||Você e aliados na aura têm resistência a dano necrótico, psíquico e radiante.
15|Sentinela Imortal||Ao cair a 0 PV, fica com 1 e recupera 3 x nível de Paladino. Uma vez por Descanso Longo. Você não envelhece.
20|Campeão Ancestral||Ação Bônus, por 1 minuto: inimigos na aura têm Desvantagem contra suas magias e Canalizar Divindade, você recupera 10 PV por turno e conjura mais rápido. Uma vez por Descanso Longo, ou com um espaço de 5º círculo.`)]}
};
