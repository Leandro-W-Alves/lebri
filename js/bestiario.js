// Bestiário: criaturas, modelos de criatura por sistema e janela de criação
// Uma criatura é uma ficha com criatura:true, por isso usa o mesmo editor (ficha.js)
for(const l of ["criaturas","modelosCriatura"])DB[l]=(Array.isArray(DB[l])?DB[l]:[]).map(c=>({...structuredClone(base),...c,criatura:true}));

// Mesma ideia de T, PADRAO e abas em ficha.js, com nomes e ordem próprios de criatura
const T_CRI={...T,perfil:"Criatura",ident:"Características",armas:"Ataques",skills:"Testes e perícias",itens:"Itens e tesouro",estado:"Mazelas",extra:"Ações e descrição"};
const PADRAO_CRI={perfil:[0,0,4,0],nivel:[0,.5,4,0],bars:[0,1,4,0],defs:[0,2,4,0],ident:[0,3,4,0],attrs:[4,0,8,0],armas:[4,1,8,0],skills:[4,2,4,0],habs:[8,2,4,0],moedas:[4,3,4,0],itens:[8,3,4,0],estado:[0,4,12,0],extra:[0,5,12,0]};
const ABAS_CRI={transf:"Ações",passivas:"Reações",arvore:"Ações especiais",desc:"Descrição"};
const OCULTOS_CRI=["moedas","itens"];

const semTesouro=d=>({criatura:true,moedas:[],ocultos:[...OCULTOS_CRI],...d});
const MODELOS_CRI={
c_op:{nome:"Ordem Paranormal 1",dados:()=>semTesouro({sis:"rk",dado:"20",cor:"#8e44ad",nivel:{n:"VD",v:""},
ident:ident("Tipo","Elemento","Tamanho","Deslocamento","Sentidos","Resistências","Imunidades","Vulnerabilidades","Presença: DT","Presença: dano","NEX imune"),
attrs:atr(1,"Agilidade","Força","Intelecto","Presença","Vigor"),
bars:[barra("Pontos de Vida",20,"#c0392b")],defs:num_({"Defesa":10,"Machucado (PV)":10}),
skills:peri("Presença:Percepção;Agilidade:Iniciativa;Vigor:Fortitude;Agilidade:Reflexos;Presença:Vontade"),
armas:[{n:"Ataque",dano:"1d6",d:1,b:0,t:""}],
habs:[{n:"Presença Perturbadora",t:""},{n:"Enigma de Medo",t:""}]})},
c_dnd:{nome:"D&D 5.5",dados:()=>semTesouro({sis:"as",dado:"20",cor:"#a93226",nivel:{n:"ND",v:""},
ident:ident("Tamanho","Tipo","Tendência","Deslocamento","Dados de Vida","Resistências","Imunidades","Vulnerabilidades","Sentidos","Idiomas","Equipamento"),
attrs:atr(10,"Força","Destreza","Constituição","Inteligência","Sabedoria","Carisma"),
bars:[barra("Pontos de Vida",10,"#c0392b")],defs:num_({"Classe de Armadura":10,"Bônus de Proficiência":2,"Percepção Passiva":10,"XP":0}),
skills:peri("Destreza:Iniciativa;Força:Salvaguarda de Força;Destreza:Salvaguarda de Destreza;Constituição:Salvaguarda de Constituição;Inteligência:Salvaguarda de Inteligência;Sabedoria:Salvaguarda de Sabedoria;Carisma:Salvaguarda de Carisma;Sabedoria:Percepção;Destreza:Furtividade"),
armas:[{n:"Ataque",dano:"1d6",d:0,b:2,t:""}],
habs:[{n:"Traço",t:""}]})},
c_obl:{nome:"Oblívio RPG 1.4",dados:()=>semTesouro(ameacaObl())},
c_livre:{nome:"Em branco",dados:()=>semTesouro({nivel:{n:"Nível",v:""},skills:[],bars:[barra("Vida",10,"#c0392b")],defs:num_({"Defesa":0})})}};

let buscaCri="",filtroCri="";
function bestiario(){
const nomes=[...new Set(DB.criaturas.map(c=>c.modelo||"Sem modelo"))].sort((a,b)=>a.localeCompare(b));
if(!nomes.includes(filtroCri))filtroCri="";
const lista=[...DB.criaturas].sort((a,b)=>a.nome.localeCompare(b.nome));
document.getElementById("app").innerHTML=`<header><h1 class="grow">Bestiário</h1><label class="btn">Importar criatura <input type="file" id="impc" accept=".json" hidden></label><button data-a="nav" data-v="modeloscriatura">Modelos</button>${bt("b-nova","+ Criar criatura")}</header>`+(lista.length?`<div class="row"><input class="grow" id="bb" placeholder="Buscar criatura" aria-label="Buscar criatura" value="${esc(buscaCri)}"><select id="bf" aria-label="Filtrar por modelo"><option value="">Todos os modelos</option>${nomes.map(n=>`<option ${n===filtroCri?"selected":""}>${esc(n)}</option>`).join("")}</select></div><div class="lista" id="criaturas">${lista.map(c=>`<article class="card" data-nome="${esc(c.nome.toLowerCase())}" data-modelo="${esc(c.modelo||"Sem modelo")}"><div class="row">${rosto(c.foto,"🐉")}<div class="grow"><h2>${esc(c.nome||"Sem nome")}${c.nivel?.v?` <small>${esc(c.nivel.n)} ${esc(c.nivel.v)}</small>`:""}</h2><div class="info">${esc(c.modelo||"")}</div><div class="info">${esc([...(c.sis==="obl"&&Array.isArray(c.obl?.arq)?c.obl.arq:[]),...c.ident.slice(0,3).map(x=>x.t)].filter(Boolean).join(", "))}</div></div></div><div class="row">${bt("b-abrir","Abrir",c.id,"grow")}${bt("b-dup","Duplicar",c.id)}${bt("b-apagar","Excluir",c.id)}</div></article>`).join("")}</div><p class="card vazio" id="nada" hidden>Nenhuma criatura encontrada.</p>`:`<p class="card vazio">Nenhuma criatura ainda. Use “+ Criar criatura” para começar.</p>`);
filtrarCri();
}
function filtrarCri(){
const q=buscaCri.trim().toLowerCase();let n=0;
document.querySelectorAll("#criaturas .card").forEach(c=>{c.hidden=!(c.dataset.nome.includes(q)&&(!filtroCri||c.dataset.modelo===filtroCri));if(!c.hidden)n++});
const nada=document.getElementById("nada");if(nada)nada.hidden=n>0;
}
function janelaCriatura(modelo="c_op"){
modal(`<h2>Criar criatura</h2><p>Nome da criatura<input class="largo" id="bn" maxlength="60" placeholder="Nome da criatura"></p><p>Modelo de criatura<select class="largo" id="bm">${opcoesModelo(modelo,true)}</select></p>${bt("b-criar","Criar criatura","","on")}`);
document.getElementById("bn").focus();
}
function bestiarioClick(b){
const {a,i}=b.dataset,c=DB.criaturas.find(x=>x.id===i);
if(a==="b-nova")return janelaCriatura();
if(a==="b-criar"){const m=pegarModelo(document.getElementById("bm").value),n=nova({...m.dados,criatura:true,nome:document.getElementById("bn").value.trim(),modelo:m.nome});
DB.criaturas.push(n);save();janela.close();return abrir(n)}
if(a==="b-abrir")return abrir(c);
if(a==="b-dup"){DB.criaturas.push(nova({...structuredClone(c),nome:(c.nome||"Sem nome")+" (cópia)"}));save()}
if(a==="b-apagar"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Excluir mesmo?";return}DB.criaturas=DB.criaturas.filter(x=>x!==c);save()}
bestiario();
}
document.addEventListener("input",e=>{if(e.target.id==="bb"){buscaCri=e.target.value;filtrarCri()}});
document.addEventListener("change",async e=>{
const t=e.target;if(t.id==="bf"){filtroCri=t.value;return filtrarCri()}
const f=t.files?.[0];if(t.id!=="impc"||!f)return;
try{
const d=JSON.parse(await f.text());t.value="";
if(d?.tipo===TIPO_MODELO)return say("Este arquivo é um modelo. Importe pelo botão Modelos.");
if(!d?.criatura&&Array.isArray(d?.attrs))return say("Este arquivo é uma ficha de personagem. Importe em Personagens.");
const n=nova({...limpaModelo(d),nome:txt(d.nome),foto:img(d.foto),modelo:txt(d.modelo)});
DB.criaturas.push(n);save();abrir(n);
}catch(x){t.value="";say("Arquivo inválido. Escolha uma criatura .json exportada por este site.")}
});
