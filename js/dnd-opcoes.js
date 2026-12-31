// D&D 5.5: talentos, opções de classe, espécies e antecedentes. Os textos são resumos, não o texto do livro
// Linha: Nome|requisito|atributos|automação|resumo
// Requisito (separado por ;): Força13/Destreza13 (basta um), conj (sabe conjurar), tM (treino com armadura), n5 (nível de Bruxo), i:Nome (outra invocação)
// Atributos que o talento aumenta em 1: letras de LETRA_DD, ou * para qualquer um
// Automação (separada por ;): per1:A/B (proficiência; * = qualquer), pe:A/B (proficiência ou especialização), e1 (especialização), op:Título:A/B (opção), to (talento de Origem),
// Desl+3, pvn2 (PV por nível), pv40, tLE (treino com armadura), todas (todas as perícias), am (+2 ou +1/+1), rs (salvaguarda), rep (pode repetir)
const LETRA_DD={F:"Força",D:"Destreza",C:"Constituição",I:"Inteligência",S:"Sabedoria",A:"Carisma"};
const opcoesDD=t=>t.trim().split("\n").map(l=>{const [n,req,at,ex,t]=l.split("|");return {n,req:req?req.split(";"):[],at,ex:ex?ex.split(";"):[],t}});
const DANOS="Ácido/Elétrico/Gélido/Ígneo/Trovejante",FD="Força13/Destreza13";
const TALENTOS_DD={
origem:opcoesDD(`Alerta||||Soma o Bônus de Proficiência à Iniciativa e pode trocar de Iniciativa com um aliado voluntário.
Artifista||||Proficiência com 3 ferramentas de artesão, 20% de desconto em itens não mágicos e fabricação de um item simples a cada Descanso Longo.
Atacante Selvagem||||Uma vez por turno, ao acertar com arma, rola o dano duas vezes e escolhe.
Curandeiro||||Com um Kit de Curandeiro, uma criatura gasta um Dado de Vida e recupera o resultado + seu Bônus de Proficiência. Rola de novo os 1 em dados de cura.
Habilidoso|||per3?:*;rep|Proficiência em 3 perícias ou ferramentas. Marque as perícias; o que sobrar são ferramentas.
Iniciado em Magia|||op:Lista de magias:Clérigo/Druida/Mago;op:Atributo de conjuração:Inteligência/Sabedoria/Carisma;rep|2 truques e 1 magia de 1º círculo da lista escolhida, sempre preparada. Conjura a magia uma vez por Descanso Longo sem gastar espaço.
Músico||||Proficiência com 3 instrumentos. Em cada descanso, dá Inspiração Heroica a aliados em número igual ao Bônus de Proficiência.
Sortudo||||Pontos de Sorte iguais ao Bônus de Proficiência por Descanso Longo: 1 ponto dá Vantagem a você ou Desvantagem a um ataque contra você.
Valentão de Taverna||||Ataque desarmado causa 1d4 + Força, rola de novo os 1 e empurra 1,5 m uma vez por turno. Proficiência com armas improvisadas.
Vigoroso|||pvn2|+2 PV por nível de personagem (já entra no cálculo).`),
geral:opcoesDD(`Aumento no Valor de Atributo|||am;rep|Um atributo aumenta em 2, ou dois atributos aumentam em 1, até 20.
Adepto Elemental|conj|ISA|op:Tipo de dano:${DANOS};rep|Suas magias ignoram resistência ao tipo escolhido, e cada 1 nos dados desse dano conta como 2.
Agressor|${FD}|FD||Correr dá +3 m. Depois de avançar 3 m em linha reta, um acerto corpo a corpo por turno causa +1d8 ou empurra 3 m.
Analítico|Inteligência13/Sabedoria13|IS|pe:Intuição/Investigação/Percepção|Proficiência na perícia escolhida, ou especialização se já tiver. Procurar vira Ação Bônus.
Atirador Arcano|conj|ISA||Ataques com magia ignoram cobertura parcial e de três quartos, não sofrem por inimigo próximo e ganham 18 m de alcance.
Atleta|${FD}|FD||Escalada igual ao Deslocamento, levanta-se com 1,5 m e salta com 1,5 m de corrida.
Ator|Carisma13|A||Vantagem em Atuação e Enganação para se passar por alguém, e imita vozes e sons.
Chef||CS||Em Descanso Curto, sua comida dá +1d8 PV a quem gastar Dados de Vida. Também faz guloseimas que dão PV temporários.
Combatente Montado||FDS||Montado, Vantagem contra criaturas menores que a montaria, e protege a montaria de ataques e áreas.
Conjurador Bélico|conj|ISA||Vantagem para manter a concentração, magia no lugar de Ataque de Oportunidade e gestos com as mãos ocupadas.
Conjurador Ritualista|Inteligência13/Sabedoria13/Carisma13|ISA||Rituais de 1º círculo sempre preparados, em número igual ao Bônus de Proficiência. Uma vez por Descanso Longo, conjura um ritual no tempo normal.
Duelista Defensivo|Destreza13|D||Com arma de Acuidade, a Reação soma o Bônus de Proficiência à CA contra ataques corpo a corpo até seu próximo turno.
Envenenador||DI||Ignora resistência a veneno e fabrica doses que causam 2d8 e Envenenado (Constituição).
Esmagador||FC||Dano contundente move o alvo 1,5 m uma vez por turno. Seu crítico dá Vantagem aos ataques contra ele.
Especialista Ambidestro|${FD}|FD||Com arma Leve, a Ação Bônus permite atacar com outra arma sem Duas Mãos. Saca duas armas de uma vez.
Especialista em Armaduras Leves||FD|tLE|Treinamento com armadura leve e escudos.
Especialista em Armaduras Médias|tL|FD|tM|Treinamento com armadura média.
Especialista em Armaduras Pesadas|tM|FC|tP|Treinamento com armadura pesada.
Especialista em Besta|Destreza13|D||Ignora Recarga de bestas, atira de perto sem Desvantagem e soma o atributo no ataque extra com besta Leve.
Especialista em Perícia||*|per1:*;e1|Proficiência em uma perícia e especialização em outra na qual já seja proficiente.
Exterminador de Conjuradores||FD||Quem sofre dano seu tem Desvantagem para manter a concentração. Uma vez por descanso, passa em uma salvaguarda mental que falhou.
Imobilizador|${FD}|FD||Uma vez por turno, o ataque desarmado causa dano e imobiliza. Vantagem contra quem você imobiliza.
Líder Inspirador|Sabedoria13/Carisma13|SA||Em cada descanso, dá a até seis aliados PV temporários iguais ao nível + o atributo aumentado.
Mente Aguçada|Inteligência13|I|pe:Arcanismo/História/Investigação/Natureza/Religião|Proficiência na perícia escolhida, ou especialização se já tiver. Analisar vira Ação Bônus.
Mestre das Armas||FD||Usa a maestria de mais um tipo de arma, que pode trocar em Descanso Longo.
Mestre em Armaduras Médias|tM|FD||Com Destreza 16 ou mais, a armadura média soma 3 à CA, em vez de 2.
Mestre em Armaduras Pesadas|tP|FC||Com armadura pesada, reduz dano contundente, cortante e perfurante de ataques em seu Bônus de Proficiência.
Mestre em Armas de Haste|${FD}|FD||Ação Bônus: golpe de 1d4 com a outra ponta. Reação: ataca quem entra no seu alcance.
Mestre em Armas Grandes|Força13|F||Armas Pesadas causam dano extra igual ao Bônus de Proficiência. Crítico ou queda a 0 PV dá um ataque como Ação Bônus.
Mestre em Escudos|tE|F||Uma vez por turno, depois de acertar, empurra ou derruba com o escudo. Reação: nenhum dano se passar em Destreza.
Mestre-Atirador|Destreza13|D||Ataques à distância ignoram cobertura parcial e de três quartos, e não sofrem por inimigo próximo nem por alcance longo.
Perfurador||FD||Uma vez por turno, rola de novo um dado de dano perfurante. Crítico perfurante causa um dado a mais.
Resiliente|||rs|+1 em um atributo em que não tenha salvaguarda, e proficiência nessa salvaguarda.
Resistente||C||Vantagem em salvaguardas contra a morte. Ação Bônus: gasta um Dado de Vida para se curar.
Sentinela|${FD}|FD||Ataque de Oportunidade contra quem Desengaja ou ataca outro perto de você, e o alvo atingido por ele para de se mover.
Sorrateiro|Destreza13|D||Visão às Cegas de 3 m e Vantagem ao se Esconder em combate.
Talhador||FD||Dano cortante reduz o Deslocamento do alvo em 3 m uma vez por turno. Seu crítico dá Desvantagem aos ataques dele.
Telecinético||ISA||Mãos Mágicas invisível e mais longe. Ação Bônus: move uma criatura 1,5 m (salvaguarda de Força).
Telepático||ISA||Fala por telepatia a até 18 m. Detectar Pensamentos sempre preparada, uma vez por Descanso Longo sem espaço.
Tocado pelas Sombras||ISA||Invisibilidade e uma magia de 1º círculo de ilusão ou necromancia sempre preparadas, uma vez cada por Descanso Longo sem espaço.
Tocado por Fadas||ISA||Passo Nebuloso e uma magia de 1º círculo de adivinhação ou encantamento sempre preparadas, uma vez cada por Descanso Longo sem espaço.
Treinamento com Armas Marciais||FD||Proficiência com armas marciais.
Velocista|Destreza13/Constituição13|DC|Desl+3|Deslocamento +3 m. Correr ignora terreno difícil, e Ataques de Oportunidade têm Desvantagem contra você.`),
estilo:opcoesDD(`Arquearia||||+2 nos ataques com armas à distância.
Combate com Armas de Arremesso||||+2 no dano ao acertar à distância com arma de Arremesso.
Combate com Armas Grandes||||Com arma corpo a corpo em duas mãos, 1 e 2 nos dados de dano valem 3.
Combate com Duas Armas||||Soma o atributo ao dano do ataque extra de arma Leve.
Combate Desarmado||||Ataque desarmado causa 1d6 + Força (1d8 sem arma nem escudo), e 1d4 por turno em quem você imobiliza.
Defensivo||||+1 na CA ao usar armadura.
Duelismo||||+2 no dano com uma arma corpo a corpo em uma mão e nenhuma outra arma.
Interceptação||||Reação, com escudo ou arma: reduz em 1d10 + Proficiência o dano em alguém a até 1,5 m.
Luta às Cegas||||Visão às Cegas de 3 m.
Protetivo||||Reação, com escudo: Desvantagem nos ataques contra um aliado a até 1,5 m, até seu próximo turno.`),
epico:opcoesDD(`Dádiva da Fortitude||*|pv40|+40 PV (já entra no cálculo). Uma vez por rodada, ao recuperar PV, soma Constituição.
Dádiva da Proeza em Combate||*||Uma vez por rodada, um ataque que errou vira acerto.
Dádiva da Proficiência em Perícia||*|todas;e1|Proficiência em todas as perícias e especialização em uma.
Dádiva da Recordação de Magia|conj|ISA||Ao gastar espaço de 1º a 4º círculo, role 1d4: se for igual ao círculo, o espaço não é gasto.
Dádiva da Recuperação||*||Uma vez por Descanso Longo, ao cair a 0 PV fica com 1 e recupera metade do máximo. Reserva de dez d10 para se curar com a Ação Bônus.
Dádiva da Resistência à Energia||*||Resistência a dois tipos de dano, que pode trocar em Descanso Longo. A Reação devolve 2d12 + Constituição a outra criatura.
Dádiva da Velocidade||*|Desl+9|Deslocamento +9 m. Desengajar como Ação Bônus, o que também encerra Imobilizado.
Dádiva da Viagem Dimensional||*||Depois de Atacar ou Usar Magia, teleporta-se até 9 m.
Dádiva da Visão Verdadeira||*||Visão Verdadeira de 18 m.
Dádiva do Ataque Irresistível||FD||Seu dano físico ignora resistência. Com 20 no ataque, causa dano extra igual ao valor do atributo aumentado.
Dádiva do Destino||*||Soma ou subtrai 2d4 do Teste de D20 de alguém a até 18 m. Volta na Iniciativa ou em descanso.
Dádiva do Espírito da Noite||*||Na penumbra ou escuridão, fica Invisível como Ação Bônus e resiste a todos os danos, exceto psíquico e radiante.`)};
// no lugar do Estilo de Luta
const TROCA_ESTILO={gdr:opcoesDD(`Combatente Druídico||||No lugar de um Estilo de Luta: 2 truques de Druida, com Sabedoria.`),pal:opcoesDD(`Combatente Abençoado||||No lugar de um Estilo de Luta: 2 truques de Clérigo, com Carisma.`)};
const INVOCACOES_DD=opcoesDD(`Armadura de Sombras||||Conjura Armadura Arcana em si sem gastar espaço.
Explosão Agonizante|n2||rep|Soma Carisma ao dano de um truque de Bruxo.
Explosão Repulsiva|n2||rep|Um truque de ataque empurra o alvo até 3 m.
Investimento do Mestre da Corrente|n5;i:Pacto da Corrente|||O familiar voa ou nada 12 m, ataca com sua Ação Bônus, usa sua CD, troca o tipo de dano e pode receber resistência com sua Reação.
Lamento das Sepulturas|n7|||Conjura Falar com Mortos sem gastar espaço.
Lâmina Devoradora|n12;i:Lâmina Sedenta|||Lâmina Sedenta dá dois ataques extras, em vez de um.
Lâmina Sedenta|n5;i:Pacto da Lâmina|||Dois ataques com a arma de pacto na ação Atacar.
Lança Mística|n2||rep|O alcance de um truque de dano aumenta em 9 m x nível de Bruxo.
Lições dos Grandes Antigos|n2||to;rep|Um talento de Origem à sua escolha.
Máscara das Muitas Faces|n2|||Conjura Disfarçar-se sem gastar espaço.
Mente Mística||||Vantagem para manter a concentração.
Mestre das Infindáveis Formas|n5|||Conjura Alterar-se sem gastar espaço.
Olhar de Duas Mentes|n5|||Percebe pelos sentidos de uma criatura voluntária e conjura do lugar dela, se estiver a até 18 m.
Pacto da Corrente||||Conjura Convocar Familiar sem espaço, com formas especiais, e troca um ataque seu por um dele.
Pacto da Lâmina||||Cria ou vincula uma arma de pacto: usa Carisma nela, serve de foco e pode causar dano necrótico, psíquico ou radiante.
Pacto do Tomo||||Livro com 3 truques e 2 rituais de 1º círculo de qualquer lista, que também serve de foco.
Passo Ascendente|n5|||Conjura Levitação em si sem gastar espaço.
Presente das Profundezas|n5|||Respira na água, nada na velocidade do Deslocamento e conjura Respirar na Água uma vez por Descanso Longo.
Presente dos Protetores|n9;i:Pacto do Tomo|||Quem assina o livro fica com 1 PV ao cair a 0. Uma vez por Descanso Longo.
Punição Mística|n5;i:Pacto da Lâmina|||Uma vez por turno, gaste um espaço de pacto ao acertar: 1d8 + 1d8 por círculo de dano energético, e pode derrubar.
Salto Sobrenatural|n2|||Conjura Salto em si sem gastar espaço.
Sorvedouro de Vida|n9;i:Pacto da Lâmina|||Uma vez por turno, a arma de pacto causa +1d6 e você pode gastar um Dado de Vida para se curar.
Uno com as Sombras|n5|||Na penumbra ou escuridão, conjura Invisibilidade em si sem gastar espaço.
Vigor Ínfero|n2|||Conjura Vitalidade Vazia em si sem espaço, com o valor máximo.
Visão da Bruxa|n15|||Visão Verdadeira de 9 m.
Visão Diabólica|n2|||Enxerga normalmente na penumbra e na escuridão, mesmo mágica, a até 36 m.
Visões de Reinos Distantes|n9|||Conjura Olho Arcano sem gastar espaço.
Visões Nebulosas|n2|||Conjura Imagem Silenciosa sem gastar espaço.`);
const METAMAGIAS_DD=opcoesDD(`Magia Acelerada||||2 pontos: uma magia de uma ação vira Ação Bônus. Só uma magia de 1º círculo ou mais no turno.
Magia Agravada||||2 pontos: um alvo tem Desvantagem na salvaguarda contra a magia.
Magia Buscadora||||1 ponto: rola de novo um ataque de magia que errou. Combina com outra Metamagia.
Magia Cautelosa||||1 ponto: criaturas em número igual a Carisma passam na salvaguarda e não sofrem metade do dano.
Magia Distante||||1 ponto: dobra o alcance, ou faz um toque alcançar 9 m.
Magia Duplicada||||1 ponto: aumenta em 1 o círculo efetivo de magias que ganham alvos com círculo maior.
Magia Persistente||||1 ponto: dobra a duração, até 24 horas, e dá Vantagem para manter a concentração nela.
Magia Potencializada||||1 ponto: rola de novo dados de dano em número igual a Carisma. Combina com outra Metamagia.
Magia Sutil||||1 ponto: conjura sem componentes, exceto materiais caros ou consumidos.
Magia Transmutada||||1 ponto: troca entre dano ácido, elétrico, gélido, ígneo, trovejante e venenoso.`);
const MANOBRAS_DD=opcoesDD(`Aparar||||Reação: reduz o dano corpo a corpo sofrido no dado + Força ou Destreza.
Ataque Ameaçador||||Soma o dado ao dano; o alvo faz salvaguarda de Sabedoria ou fica Amedrontado.
Ataque de Varredura||||Outra criatura junto ao alvo sofre dano igual ao dado, se o ataque também a acertaria.
Ataque Estendido||||Ação Bônus: Correr e, depois de avançar em linha reta, somar o dado ao dano.
Ataque para Distrair||||Soma o dado ao dano, e o próximo ataque de outra pessoa contra o alvo tem Vantagem.
Ataque Preciso||||Soma o dado a um ataque que errou.
Ataque Provocante||||Soma o dado ao dano; o alvo faz salvaguarda de Sabedoria ou tem Desvantagem contra os outros.
Avaliação Tática||||Soma o dado a um teste de História, Investigação ou Intuição.
Contra-ataque||||Reação quando erram você corpo a corpo: ataca e soma o dado ao dano.
Desarme||||Soma o dado ao dano; o alvo faz salvaguarda de Força ou solta um objeto.
Emboscada||||Soma o dado a Furtividade ou Iniciativa.
Encontrão||||Soma o dado ao dano; o alvo faz salvaguarda de Força ou é empurrado até 4,5 m.
Finta||||Ação Bônus: Vantagem no próximo ataque contra alguém perto e o dado somado ao dano.
Gato por Lebre||||Troca de lugar com um aliado próximo, e um dos dois soma o dado à CA.
Golpe do Comandante||||Troca um ataque seu por um ataque de um aliado, com o dado somado ao dano.
Manobrar||||Soma o dado ao dano, e um aliado se move metade do Deslocamento sem Ataque de Oportunidade do alvo.
Movimentação Evasiva||||Ação Bônus: Desengajar e somar o dado à CA até seu próximo turno.
Presença de Autoridade||||Soma o dado a Atuação, Intimidação ou Persuasão.
Prostrar||||Soma o dado ao dano; o alvo faz salvaguarda de Força ou fica Caído.
Recuperar Energia||||Ação Bônus: aliado a até 9 m ganha PV temporários iguais ao dado + metade do nível de Guerreiro.`);

// Espécies: v (deslocamento, se não for 9), ex (automação), op [título, [[nome, resumo, automação]]]
const CONJ_ESPECIE="op:Atributo de conjuração:Inteligência/Sabedoria/Carisma";
const dragoes=Object.entries({Azul:"elétrico",Branco:"gélido",Bronze:"elétrico",Cobre:"ácido",Latão:"ígneo",Negro:"ácido",Ouro:"ígneo",Prata:"gélido",Verde:"venenoso",Vermelho:"ígneo"}).map(([n,d])=>[n,`Sopro e resistência a dano ${d}.`]);
const ESPECIES_DD=[
{n:"Aasimar",t:"Resistência a dano necrótico e radiante, visão no escuro de 18 m e o truque Luz (Carisma). Mãos Curativas: uma vez por Descanso Longo, cura d4s em número igual ao Bônus de Proficiência. No nível 3, Revelação Celestial: por 1 minuto, asas, manto que amedronta ou brilho que fere, com dano extra igual ao Bônus de Proficiência uma vez por turno."},
{n:"Anão",ex:["pvn1"],t:"Visão no escuro de 36 m, resistência a dano venenoso e Vantagem contra Envenenado. Tenacidade Anã: +1 PV por nível (já entra no cálculo). Conhecimento de Pedras: Ação Bônus para sentir vibrações a 18 m sobre pedra, em usos iguais ao Bônus de Proficiência."},
{n:"Draconato",op:["Herança Dracônica",dragoes],t:"Visão no escuro de 18 m. Sopro no lugar de um ataque, em cone de 4,5 m ou linha de 9 m: 1d10 (2d10 no nível 5; 3d10 no 11; 4d10 no 17), Destreza para metade, em usos iguais ao Bônus de Proficiência. No nível 5, voo por 10 minutos uma vez por Descanso Longo."},
{n:"Elfo",ex:["per1:Intuição/Percepção/Sobrevivência",CONJ_ESPECIE],op:["Linhagem élfica",[["Alto Elfo","Prestidigitação Arcana, que pode trocar por outro truque de Mago em Descanso Longo. Detectar Magia no nível 3 e Passo Nebuloso no 5."],["Drow","Visão no escuro de 36 m e Luzes Dançantes. Fogo das Fadas no nível 3 e Escuridão no 5."],["Elfo Silvestre","Deslocamento 10,5 m e Arte Druídica. Passos Largos no nível 3 e Passo Sem Rastro no 5.","Desl+1.5"]]],t:"Visão no escuro de 18 m, Vantagem contra Enfeitiçado e Descanso Longo em 4 horas de transe. As magias da linhagem ficam preparadas e saem uma vez por Descanso Longo sem gastar espaço."},
{n:"Gnomo",ex:[CONJ_ESPECIE],op:["Linhagem gnômica",[["Gnomo das Rochas","Prestidigitação Arcana e Reparar, e fabrica até três pequenos dispositivos mecânicos."],["Gnomo do Bosque","Ilusão Menor e Falar com Animais, sem espaço em usos iguais ao Bônus de Proficiência."]]],t:"Tamanho Pequeno, visão no escuro de 18 m e Vantagem em salvaguardas de Inteligência, Sabedoria e Carisma."},
{n:"Golias",ex:["Desl+1.5"],op:["Ancestralidade gigante",[["Gelo","Ao acertar, +1d6 gélido e -3 m no Deslocamento do alvo."],["Fogo","Ao acertar, +1d10 ígneo."],["Pedra","Reação: reduz o dano em 1d12 + Constituição."],["Nuvens","Ação Bônus: teleporta-se até 9 m."],["Colina","Ao acertar criatura Grande ou menor, ela fica Caída."],["Tempestade","Reação ao sofrer dano de alguém a até 18 m: 1d8 trovejante nele."]]],t:"Deslocamento 10,5 m, Vantagem para escapar de Imobilizado e mais capacidade de carga. A ancestralidade tem usos iguais ao Bônus de Proficiência. No nível 5, fica Grande por 10 minutos uma vez por Descanso Longo."},
{n:"Humano",ex:["per1:*","to"],t:"Inspiração Heroica a cada Descanso Longo, proficiência em uma perícia e um talento de Origem."},
{n:"Orc",t:"Visão no escuro de 36 m. Pico de Adrenalina: Correr como Ação Bônus com PV temporários, em usos iguais ao Bônus de Proficiência por descanso. Vigor Implacável: uma vez por Descanso Longo, fica com 1 PV ao cair a 0."},
{n:"Pequenino",t:"Tamanho Pequeno. Vantagem contra Amedrontado, passa pelo espaço de criaturas maiores, rola de novo os 1 em Testes de D20 e pode se Esconder atrás de criaturas maiores."},
{n:"Tiferino",ex:[CONJ_ESPECIE],op:["Legado ínfero",[["Abissal","Resistência a dano venenoso e Rajada de Veneno. Raio Nauseante no nível 3 e Paralisar Pessoa no 5."],["Ctônico","Resistência a dano necrótico e Toque Necrótico. Vitalidade Vazia no nível 3 e Raio do Enfraquecimento no 5."],["Infernal","Resistência a dano ígneo e Raio de Fogo. Repreensão Diabólica no nível 3 e Escuridão no 5."]]],t:"Visão no escuro de 18 m e o truque Taumaturgia. As magias do legado ficam preparadas e saem uma vez por Descanso Longo sem gastar espaço."}];
// Antecedentes: nome|atributos|talento|perícias|ferramenta
const ANTECEDENTES_DD=`Acólito|ISA|Iniciado em Magia:Clérigo|Intuição/Religião|Suprimentos de Calígrafo
Andarilho|DSA|Sortudo|Furtividade/Intuição|Ferramentas de Ladrão
Artesão|FDI|Artifista|Investigação/Persuasão|Ferramentas de Artesão
Artista|FDA|Músico|Acrobacia/Atuação|Instrumento Musical
Charlatão|DCA|Habilidoso|Enganação/Prestidigitação|Kit de Falsificação
Criminoso|DCI|Alerta|Furtividade/Prestidigitação|Ferramentas de Ladrão
Eremita|CSA|Curandeiro|Medicina/Religião|Kit de Herbalismo
Escriba|DIS|Habilidoso|Investigação/Percepção|Suprimentos de Calígrafo
Fazendeiro|FCS|Vigoroso|Lidar com Animais/Natureza|Ferramentas de Carpinteiro
Guarda|FIS|Alerta|Atletismo/Percepção|Kit de Jogos
Guia|DCS|Iniciado em Magia:Druida|Furtividade/Sobrevivência|Ferramentas de Cartógrafo
Marinheiro|FDS|Valentão de Taverna|Acrobacia/Percepção|Ferramentas de Navegador
Mercador|CIA|Sortudo|Lidar com Animais/Persuasão|Ferramentas de Navegador
Nobre|FIA|Habilidoso|História/Persuasão|Kit de Jogos
Sábio|CIS|Iniciado em Magia:Mago|Arcanismo/História|Suprimentos de Calígrafo
Soldado|FDC|Atacante Selvagem|Atletismo/Intimidação|Kit de Jogos`.split("\n").map(l=>{const [n,at,tal,per,fer]=l.split("|"),[t,lista]=tal.split(":");return {n,at:[...at].map(c=>LETRA_DD[c]),tal:t,lista,per:per.split("/"),fer,t:`${[...at].map(c=>LETRA_DD[c]).join(", ")} · ${t}${lista?` (${lista})`:""} · ${per.replace("/"," e ")} · ${fer}`}});
