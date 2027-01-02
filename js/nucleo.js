// Núcleo: dados salvos, utilitários e janela, usados por todas as áreas
const KEY="forja-ficha-v1";
const sk=(n,a)=>({n,a,b:0,d:0});
const base={nome:"",dado:"20",formula:"1d + atributo + bonus",foto:"",tema:"escuro",cor:"#0f7c78",sis:"rk",jogo:false,aba:"transf",ordem:"padrao",
ident:[],
attrs:["Agilidade","Força","Inteligência","Habilidade","Vigor"].map(n=>({n,v:1})),
bars:[{n:"Vida",v:10,m:10,c:"#c0392b"},{n:"Esforço",v:10,m:10,c:"#d4a017"}],
defs:[{n:"Condição de defesa",v:0}],
skills:[sk("Luta","Força"),sk("Reflexo","Agilidade"),sk("Pontaria","Agilidade"),sk("Resistência","Vigor"),sk("Habilidade","Habilidade"),sk("Vontade","Vigor"),sk("Conhecimento","Inteligência")],
moedas:[{n:"Moeda principal",v:0,q:0}],
nivel:{n:"Nível",v:""},layout:{},ocultos:[],blocos:[],itens:[],armas:[],habs:[],transf:[],passivas:[],arvore:[],desc:""};
let S=structuredClone(base);
const migrar=()=>{if(S.sis==="d20")S.sis="as";if(S.sis==="soma"){S.sis="gather";S.dado="6"}};
// Math.random é previsível: quem visse muitas rolagens poderia deduzir códigos internos
const sorteio=n=>{const teto=2**32-2**32%n;let v;do v=crypto.getRandomValues(new Uint32Array(1))[0];while(v>=teto);return v%n};
const uid=()=>Date.now().toString(36)+Array.from({length:8},()=>sorteio(36).toString(36)).join("");
// arquivos .json de ficha, modelo e criatura
const lerArquivo=async f=>{if(f.size>5e6)throw Error("Arquivo grande demais");return JSON.parse(await f.text())};
const nova=(dados={})=>({...structuredClone(base),...dados,id:uid()});
let DB={fichas:[],fechado:false},falhou=false;
const ler=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const guardado=ler("forja-fichas-v2");
if(guardado&&Array.isArray(guardado.fichas))DB=guardado;
else{const antiga=ler(KEY);if(antiga){if(!("dado" in antiga)&&antiga.nome==="Fissuras")antiga.nome="";DB.fichas.push(nova(antiga))}}
DB.fichas=DB.fichas.map(f=>{S={...structuredClone(base),...f,id:f.id||uid()};migrar();return S});
let pagina="inicio";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
// nuvem.js troca aoSalvar para enviar as mudanças à conta
let aoSalvar=()=>{};
const save=()=>{aoSalvar();queueMicrotask(()=>{atualizarProjecao();avisarMesa()});return gravarColecao()};
const say=t=>{const l=document.getElementById("log");(janela.open?janela:document.body).append(l);l.textContent=t;l.style.display="block";clearTimeout(say.t);say.t=setTimeout(()=>l.style.display="none",6000)};
const janela=document.createElement("dialog");document.body.append(janela);
janela.addEventListener("close",()=>{const l=janela.querySelector("#log");if(l)document.body.append(l)});
function modal(h){const l=janela.querySelector("#log");if(l)document.body.append(l);janela.innerHTML=`<form method="dialog">${h}<p><button>Cancelar</button></p></form>`;janela.showModal()}
const bt=(a,t,i="",cls="")=>`<button type="button" class="${cls}" data-a="${a}" data-i="${esc(i)}">${t}</button>`;
janela.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();janela.querySelector("button.on[type=button]:not(.largo)")?.click()}});
