// Navegação entre as áreas. Carregado por último: é ele que inicia o site
const MENU={inicio:["🏠","Início"],personagens:["🧙","Personagens"],campanhas:["🗺️","Campanhas"],bestiario:["🐉","Bestiário"],sistemas:["📘","Sistemas"],perfil:["👤","Meu perfil"]};
const AREAS={inicio,personagens,modelos,arvore:telaArvore,modeloscriatura:()=>modelos(true),ficha:render,campanhas,campanha:campanhas,bestiario,sistemas,perfil};
function menu(){
const n=document.getElementById("nav"),atual=pagina==="modeloscriatura"||(pagina==="ficha"&&S.criatura)?"bestiario":["ficha","modelos","arvore"].includes(pagina)?"personagens":pagina==="campanha"?"campanhas":pagina;n.className=DB.fechado?"fechado":"";
n.hidden=pagina==="inicio";
n.innerHTML=`<button class="menu" data-a="menu" title="Recolher menu">☰</button><div class="marca">Forja de Fichas</div>`+Object.entries(MENU).map(([k,[i,t]])=>`${k==="sistemas"?"<hr>":""}<button class="${k===atual?"on":""}" data-a="nav" data-v="${k}" title="${t}">${i} <span class="tx">${t}</span></button>`).join("");
}
function mostrar(){
menu();esconder();
if(pagina!=="ficha"){obs.disconnect();document.getElementById("app").className=""}
AREAS[pagina]();
}
function navegar(b){
const {a,i,v}=b.dataset,f=DB.fichas.find(x=>x.id===i);
if(a==="novo")return janelaFicha();
if(a==="abrir")return abrir(f);
if(a==="dup"){DB.fichas.push(nova({...structuredClone(f),nome:(f.nome||"Sem nome")+" (cópia)"}));save()}
if(a==="apagar"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Excluir mesmo?";return}DB.fichas=DB.fichas.filter(x=>x!==f);save()}
if(a==="nav")pagina=v;
if(a==="menu"){DB.fechado=!DB.fechado;save();menu();return place()}
mostrar();
}

document.addEventListener("click",e=>{
const b=e.target.closest("[data-a]");if(!b)return;
const {a}=b.dataset;
if(["nav","novo","abrir","dup","apagar","menu"].includes(a))return navegar(b);
if(a.startsWith("sis-"))return sisClick(b);
if(a.startsWith("c-"))return campClick(b);
if(a.startsWith("m-"))return modeloClick(b);
if(a.startsWith("b-"))return bestiarioClick(b);
if(a.startsWith("t-"))return arvoreClick(b);
if(a.startsWith("p-"))return perfilClick(b);
if(a.startsWith("f-"))return fichaClick();
acaoFicha(b);
});

mostrar();
ligarNuvem();
