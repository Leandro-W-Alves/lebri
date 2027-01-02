// Navegação entre as áreas. Carregado por último: é ele que inicia o site
const MENU={inicio:["🏠","Início"],personagens:["🧙","Personagens"],campanhas:["🗺️","Campanhas"],bestiario:["🐉","Bestiário"],sistemas:["📘","Sistemas"],oficina:["⚒","Oficina"],perfil:["👤","Meu perfil"]};
const AREAS={oficina,inicio,personagens,modelos,arvore:telaArvore,modeloscriatura:()=>modelos(true),ficha:render,campanhas,campanha:campanhas,fichacamp:verFicha,bestiario,sistemas,perfil};
function menu(){
const n=document.getElementById("nav"),atual=pagina==="modeloscriatura"||(pagina==="ficha"&&S.criatura)?"bestiario":["ficha","modelos","arvore"].includes(pagina)?"personagens":["campanha","fichacamp"].includes(pagina)?"campanhas":pagina;n.className=DB.fechado?"fechado":"";
menuVisual(n,atual);
}
function mostrar(){
menu();esconder();
if(pagina!=="ficha"){obs.disconnect();document.getElementById("app").className=""}
pintarPainel();
AREAS[pagina]();
}
function navegar(b){
const {a,i,v}=b.dataset,f=DB.fichas.find(x=>x.id===i);
if(a==="novo")return janelaFicha();
if(a==="abrir")return abrir(f);
if(a==="dup"){DB.fichas.push(nova({...structuredClone(f),nome:(f.nome||"Sem nome")+" (cópia)"}));save()}
if(a==="apagar"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Excluir mesmo?";return}arquivar(f,"Exclusão");DB.fichas=DB.fichas.filter(x=>x!==f);save()}
if(a==="nav"){if(pagina==="campanha")limparSons();pagina=v}
if(a==="menu"){DB.fechado=!DB.fechado;save();menu();if(pagina==="ficha")place();return}
mostrar();
}

document.addEventListener("click",e=>{
const b=e.target.closest("[data-a]");if(!b)return;
const {a}=b.dataset;
if(["nav","novo","abrir","dup","apagar","menu"].includes(a))return navegar(b);
if(pagina==="fichacamp"&&a==="aba"){vista.aba=b.dataset.v;return verFicha()}
if(a.startsWith("tr-"))return acaoTempoReal(b);
if(a.startsWith("link-"))return acaoLink(b);
if(a==="pac-novo")return painelPacote();
if(a==="pac-exp")return exportarPacote();
if(a.startsWith("inv-"))return acaoMochila(b);
if(a.startsWith("reg-"))return aplicarRegra(b);
if(a.startsWith("ses-"))return acaoSessao(b);
if(a.startsWith("mesa-"))return acaoMesa(b);
if(a==="of-atributos"||a==="of-criar")return passoGuia();
if(a.startsWith("of-"))return acaoOficina(b);
if(a.startsWith("sis-"))return sisClick(b);
if(a.startsWith("c-"))return campClick(b);
if(a.startsWith("m-"))return modeloClick(b);
if(a.startsWith("b-"))return bestiarioClick(b);
if(a.startsWith("t-"))return arvoreClick(b);
if(a.startsWith("p-"))return perfilClick(b);
acaoFicha(b);
});

function iniciarForja(){if(DB.campanhas.map(removerDadosMapa).some(Boolean))gravarColecao();iniciarEstadoNuvem();mostrar();ligarNuvem();abrirLink()}
if(bancoGrande)carregarColecao().then(iniciarForja,()=>{
document.getElementById("app").innerHTML='<h1>Banco local indisponível</h1><p>Não foi possível ler sua coleção. Os dados não foram substituídos. Verifique o armazenamento do navegador e recarregue.</p>'
});else iniciarForja();

if(location.protocol!=="file:"){const l=document.createElement("link");l.rel="manifest";l.href="app.webmanifest";document.head.append(l)}
if(location.protocol!=="file:"&&"serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>say("O modo offline não está disponível."));
