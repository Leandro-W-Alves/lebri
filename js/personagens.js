// Personagens: lista de fichas, modelos e janela de criação
function personagens(){
const app=document.getElementById("app");
app.innerHTML=`<header><h1 class="grow">Personagens</h1><label class="btn">Importar ficha <input type="file" id="imp" accept=".json" hidden></label><button data-a="nav" data-v="modelos">Modelos</button><button data-a="novo">+ Criar ficha</button></header>`+(DB.fichas.length?`<div class="lista">${DB.fichas.map(f=>`<article class="card"><div class="row">${f.foto.startsWith?.("data:image/")?`<img class="face" src="${esc(f.foto)}" alt="">`:`<span class="face">🧙</span>`}<div class="grow"><h2>${esc(f.nome||"Sem nome")}${f.nivel?.v?` <small>${esc(f.nivel.n)} ${esc(f.nivel.v)}</small>`:""}</h2><div class="info">${esc(f.modelo||"")}</div><div class="info">${esc(f.ident.map(x=>x.t).filter(Boolean).join(", "))}</div></div></div><div class="row"><button class="grow" data-a="abrir" data-i="${esc(f.id)}">Abrir</button><button data-a="dup" data-i="${esc(f.id)}">Duplicar</button><button data-a="apagar" data-i="${esc(f.id)}">Excluir</button></div></article>`).join("")}</div>`:`<p class="card vazio">Nenhuma ficha ainda. Use “+ Criar ficha” para começar.</p>`);
}
function abrir(f){S=f;pagina="ficha";pop=false;mostrar();scrollTo(0,0)}
// ---------- Modelos de ficha e janela de criação ----------
const atr=(v,...n)=>n.map(n=>({n,v}));
const peri=t=>t.split(";").flatMap(g=>{const [a,l]=g.split(":");return l.split(",").map(n=>sk(n,a))});
const barra=(n,v,c)=>({n,v,m:v,c});
const ident=(...n)=>n.map(n=>({n,t:""}));
const num_=(o)=>Object.entries(o).map(([n,v])=>({n,v}));
const MODELOS={
op:{nome:"Ordem Paranormal 1",dados:()=>({sis:"rk",dado:"20",cor:"#8e44ad",nivel:{n:"NEX",v:"5%"},ident:ident("Origem","Classe","Trilha","Patente"),
attrs:atr(1,"Agilidade","Força","Intelecto","Presença","Vigor"),
bars:[barra("Pontos de Vida",10,"#c0392b"),barra("Pontos de Esforço",2,"#d4a017"),barra("Sanidade",12,"#2e86c1")],
defs:num_({"Defesa":11,"Deslocamento (m)":9}),
skills:peri("Agilidade:Acrobacia,Crime,Furtividade,Iniciativa,Pilotagem,Pontaria,Reflexos;Força:Atletismo,Luta;Intelecto:Atualidades,Ciências,Investigação,Medicina,Ocultismo,Profissão,Sobrevivência,Tática,Tecnologia;Presença:Adestramento,Artes,Diplomacia,Enganação,Intimidação,Intuição,Percepção,Religião,Vontade;Vigor:Fortitude").sort((a,b)=>a.n.localeCompare(b.n))})},
dnd:{nome:"D&D 5.5",dados:()=>({sis:"as",dado:"20",cor:"#a93226",nivel:{n:"Nível",v:"1"},ident:ident("Classe","Subclasse","Espécie","Antecedente"),
attrs:atr(10,"Força","Destreza","Constituição","Inteligência","Sabedoria","Carisma"),
bars:[barra("Pontos de Vida",10,"#c0392b"),barra("Dados de Vida",1,"#2e86c1")],
defs:num_({"Classe de Armadura":10,"Bônus de Proficiência":2,"Deslocamento (m)":9,"Percepção Passiva":10}),
skills:peri("Força:Atletismo;Destreza:Acrobacia,Furtividade,Prestidigitação;Inteligência:Arcanismo,História,Investigação,Natureza,Religião;Sabedoria:Intuição,Lidar com Animais,Medicina,Percepção,Sobrevivência;Carisma:Atuação,Enganação,Intimidação,Persuasão").sort((a,b)=>a.n.localeCompare(b.n))})},
obl:{nome:"Oblivio RPG",dados:()=>({sis:"rk",dado:"10",cor:"#566573",ident:ident("Papel da Persona","Habilidade principal"),
attrs:atr(0,"Carne","Força","Fuga","Determinação","Mente"),
bars:["Cabeça","Torso","Braços","Perna direita","Perna esquerda"].map(n=>barra("Estresse: "+n,1,"#a93226")),
defs:num_({"Fôlego":0,"Dano":0,"Coragem":0,"Proteção":0,"Velocidade":0}),
skills:peri("Mente:Saber,Místico,Mundo,Rastro;Determinação:Emocional,Social")})},
livre:{nome:"Em branco",dados:()=>({})}};
let paraCampanha=null;
function janelaFicha(c=null,modelo="op"){
paraCampanha=c;
modal(`<h2>Criar ficha</h2><p>Nome do personagem<input class="largo" id="fn" maxlength="60" placeholder="Nome do personagem"></p><p>Modelo de ficha<select class="largo" id="fm">${opcoesModelo(modelo)}</select></p><button type="button" class="on" data-a="f-criar">Criar ficha</button>`);
document.getElementById("fn").focus();
}
function fichaClick(){
const m=pegarModelo(document.getElementById("fm").value),n=nova({...m.dados,nome:document.getElementById("fn").value.trim(),modelo:m.nome});
DB.fichas.push(n);save();janela.close();
if(paraCampanha){entrarFicha(paraCampanha,n.id);campAba="personagens";return campanhas()}
abrir(n);
}
