// Personagens: lista de fichas, modelos e janela de criação
function personagens(){
const app=document.getElementById("app");
app.innerHTML=`<header><h1 class="grow">Personagens</h1><label class="btn">Importar ficha <input type="file" id="imp" accept=".json" hidden></label><button data-a="nav" data-v="modelos">Modelos</button><button class="on" data-a="novo">+ Criar personagem</button></header>`+(DB.fichas.length?`<div class="lista">${DB.fichas.map(f=>`<article class="card"><div class="row">${f.foto.startsWith?.("data:image/")?`<img class="face" src="${esc(f.foto)}" alt="">`:`<span class="face">🧙</span>`}<div class="grow"><h2>${esc(f.nome||"Sem nome")}${f.nivel?.v?` <small>${esc(f.nivel.n)} ${esc(f.nivel.v)}</small>`:""}</h2><div class="info">${esc(f.modelo||"")}</div><div class="info">${esc([f.sis==="obl"&&f.obl?.papel,...f.ident.map(x=>x.t)].filter(Boolean).join(", "))}</div></div></div><div class="row">${bt("of-fav",DB.favoritos?.includes(f.id)?"★":"☆",f.id)}<button class="grow" data-a="abrir" data-i="${esc(f.id)}">Abrir</button>${bt("link-gerar","Compartilhar",f.id)}<button data-a="dup" data-i="${esc(f.id)}">Duplicar</button><button data-a="apagar" data-i="${esc(f.id)}">Excluir</button></div></article>`).join("")}</div>`:`<p class="card vazio">Nenhuma ficha ainda. Use “+ Criar personagem” para começar.</p>`);
}
function abrir(f){S=f;if(DB.fichas.includes(f)){DB.recentes=[f.id,...(DB.recentes||[]).filter(id=>id!==f.id)].slice(0,5);save();ligarPelaFicha(f)}pagina="ficha";pop=false;mostrar();scrollTo(0,0)}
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
skills:peri("Agilidade:Acrobacia,Crime,Furtividade,Iniciativa,Pilotagem,Pontaria,Reflexos;Força:Atletismo,Luta;Intelecto:Atualidades,Ciências,Investigação,Medicina,Ocultismo,Profissão,Sobrevivência,Tática,Tecnologia;Presença:Adestramento,Artes,Diplomacia,Enganação,Intimidação,Intuição,Percepção,Religião,Vontade;Vigor:Fortitude").sort((a,b)=>a.n.localeCompare(b.n)),skt:arvoreOP()})},
dnd:{nome:"D&D 5.5",dados:()=>({sis:"as",dado:"20",cor:"#a93226",nivel:{n:"Nível",v:"1"},ident:ident("Classe","Subclasse","Espécie","Antecedente"),
attrs:atr(10,"Força","Destreza","Constituição","Inteligência","Sabedoria","Carisma"),
bars:[barra("Pontos de Vida",10,"#c0392b"),barra("Dados de Vida",1,"#2e86c1")],
defs:num_({"Classe de Armadura":10,"Bônus de Proficiência":2,"Deslocamento (m)":9,"Percepção Passiva":10}),
skills:peri("Força:Atletismo;Destreza:Acrobacia,Furtividade,Prestidigitação;Inteligência:Arcanismo,História,Investigação,Natureza,Religião;Sabedoria:Intuição,Lidar com Animais,Medicina,Percepção,Sobrevivência;Carisma:Atuação,Enganação,Intimidação,Persuasão").sort((a,b)=>a.n.localeCompare(b.n)),skt:arvoreDND()})},
obl:{nome:"Oblívio RPG 1.4",dados:()=>personaObl()},
livre:{nome:"Em branco",dados:()=>({})}};
// ---------- Criação de personagem ----------
// Única para todo o site, em dois blocos. Com campanha, a ficha pronta já entra nela.
let criacao={};
function janelaFicha(c=null,modelo="op",nome=""){
criacao={c};
modal(`<h2>1 de 2 · Identidade</h2><div class="campos"><label>Personagem<input id="guiaN" maxlength="60" value="${esc(nome)}"></label><label>Sistema<select id="guiaM">${opcoesModelo(modelo)}</select></label>${botOf("atributos","Continuar","","on")}</div>`);
document.getElementById("guiaN").focus();
}
function criacaoClick(a){
const v=campoMesa;
if(a==="guia")return janelaFicha();
if(a==="voltar")return janelaFicha(criacao.c,criacao.modelo,criacao.f.nome);
if(a==="atributos"){
if(!v("guiaN"))return say("Escolha um nome.");
const m=pegarModelo(v("guiaM")),f=nova({...m.dados,nome:v("guiaN"),modelo:m.nome});
Object.assign(criacao,{f,modelo:v("guiaM")});
return modal(`<h2>2 de 2 · ${esc(f.nome)}</h2><p>${esc(m.nome)} · Ajuste os valores conforme sua mesa. Conclua as escolhas de progressão na árvore.</p><div class="campos">${["ident","attrs"].map(k=>f[k].map((x,j)=>`<label>${esc(x.n)}<input id="${k}${j}" type="${k==="attrs"?"number":"text"}" value="${esc(x.t??x.v)}"></label>`).join("")).join("")}${botOf("criar",criacao.c?"Concluir e adicionar à campanha":"Concluir e abrir","","on")}${botOf("voltar","← Voltar")}</div>`);
}
const {f,c}=criacao;
f.attrs.forEach((x,j)=>x.v=+v("attrs"+j)||0);
f.ident.forEach((x,j)=>x.t=v("ident"+j));
DB.fichas.push(f);janela.close();
if(!c)return abrir(f);
// valores que dependem dos atributos, antes de mostrar à mesa
const antes=S;S=f;recalcular();S=antes;
entrarFicha(c,f.id);campAba="personagens";campanhas();
}
