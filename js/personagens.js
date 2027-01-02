// Personagens: lista de fichas, modelos e janela de criação
function personagens(){mostrarColecao(false)}
function abrir(f){S=f;if(DB.fichas.includes(f)){DB.recentes=[f.id,...(DB.recentes||[]).filter(id=>id!==f.id)].slice(0,5);save();ligarPelaFicha(f)}pagina="ficha";pop=false;mostrar();scrollTo(0,0)}
// ---------- Modelos de ficha e janela de criação ----------
const atr=(v,...n)=>n.map(n=>({n,v}));
const peri=t=>t.split(";").flatMap(g=>{const [a,l]=g.split(":");return l.split(",").map(n=>sk(n,a))});
const barra=(n,v,c)=>({n,v,m:v,c});
const ident=(...n)=>n.map(n=>({n,t:""}));
const num_=(o)=>Object.entries(o).map(([n,v])=>({n,v}));
const MODELOS={
op:{nome:"Ordem Paranormal 1",dados:()=>({sistemaArcano:"op",sis:"rk",dado:"20",cor:"#8e44ad",nivel:{n:"NEX",v:"5%"},ident:ident("Origem","Classe","Trilha","Patente"),
attrs:atr(1,"Agilidade","Força","Intelecto","Presença","Vigor"),
bars:[barra("Pontos de Vida",10,"#c0392b"),barra("Pontos de Esforço",2,"#d4a017"),barra("Sanidade",12,"#2e86c1")],
defs:num_({"Defesa":11,"Deslocamento (m)":9}),
skills:peri("Agilidade:Acrobacia,Crime,Furtividade,Iniciativa,Pilotagem,Pontaria,Reflexos;Força:Atletismo,Luta;Intelecto:Atualidades,Ciências,Investigação,Medicina,Ocultismo,Profissão,Sobrevivência,Tática,Tecnologia;Presença:Adestramento,Artes,Diplomacia,Enganação,Intimidação,Intuição,Percepção,Religião,Vontade;Vigor:Fortitude").sort((a,b)=>a.n.localeCompare(b.n)),skt:arvoreOP()})},
dnd:{nome:"D&D 5.5",dados:()=>({sistemaArcano:"dnd",sis:"as",dado:"20",cor:"#a93226",nivel:{n:"Nível",v:"1"},ident:ident("Classe","Subclasse","Espécie","Antecedente"),
attrs:atr(10,"Força","Destreza","Constituição","Inteligência","Sabedoria","Carisma"),
bars:[barra("Pontos de Vida",10,"#c0392b"),barra("Dados de Vida",1,"#2e86c1")],
defs:num_({"Classe de Armadura":10,"Bônus de Proficiência":2,"Deslocamento (m)":9,"Percepção Passiva":10}),
skills:peri("Força:Atletismo;Destreza:Acrobacia,Furtividade,Prestidigitação;Inteligência:Arcanismo,História,Investigação,Natureza,Religião;Sabedoria:Intuição,Lidar com Animais,Medicina,Percepção,Sobrevivência;Carisma:Atuação,Enganação,Intimidação,Persuasão").sort((a,b)=>a.n.localeCompare(b.n)),skt:arvoreDND()})},
obl:{nome:"Oblívio RPG 1.4",dados:()=>personaObl()},
livre:{nome:"Em branco",dados:()=>({})}};
