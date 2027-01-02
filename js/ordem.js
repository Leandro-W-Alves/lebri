// Árvore de Ordem Paranormal: ramos por NEX em que o jogador escolhe classe, trilha e poderes (dados em ordem-dados.js)
// O ramo guarda só op (chave em NOS_OP) e es (o que foi escolhido); efeitos vindos daqui têm op:true em n.ef
const NOS_OP=(()=>{
const r={s1:{c:"s",tp:"hab",nex:0,n:"Mundano / Sobrevivente",ic:"🏃",x:0,y:0,o:{...SOBREV[0]}}};
[["s2","tri","Trilha de sobrevivente","✨"],["s3","attr","Aumento de atributo","💪"],["s4","tri","Habilidade de trilha","✨"],["s5","hab","Cicatrizado","🩸"]].forEach(([k,tp,n,ic],i)=>r[k]={c:"s",tp,nex:0,est:i+2,n,ic,x:0,y:140*(i+1),req:"s"+(i+1),i:k==="s4"?1:0,...(k==="s5"&&{o:SOBREV[1]})});
for(const [c,K] of Object.entries(CLASSES_OP)){
let y=-210,ant=c+"5",i=0;
r[ant]={c,tp:"classe",nex:5,n:K.n,ic:K.ic,x:K.x*230,y,req:"s1",o:K.ini};y-=40;
const add=(k,d)=>{y-=140;i++;r[k]={c,x:Math.round(K.x*(270+140*Math.sin(Math.min(i,9)/9*Math.PI/2))),y,req:ant,...d};ant=k};
for(const nex of [10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,99]){
if(K.hab[nex])add(c+nex+"h",{tp:"hab",nex,n:K.hab[nex][0],ic:K.ic,o:{n:K.hab[nex][0],req:[],ex:[],t:K.hab[nex][1]}});
const t=[10,40,65,99].indexOf(nex);
if(t>=0)add(c+nex+"t",{tp:"tri",nex,i:t,n:t?"Habilidade de trilha":"Escolha de trilha",ic:"✨"});
else if([20,50,80,95].includes(nex))add(c+nex+"a",{tp:"attr",nex,n:"Aumento de atributo",ic:"💪"});
else if([35,70].includes(nex))add(c+nex+"g",{tp:"grau",nex,n:"Grau de treinamento",ic:"📖"});
else if(nex%15===0)add(c+nex+"p",{tp:"poder",nex,n:"Poder de "+K.n.toLowerCase(),ic:"⚡"});
if(nex===50)add(c+"50v",{tp:"vers",nex,n:"Versatilidade",ic:"🌀"});
}}
return r})();
function arvoreOP(){
const nos=Object.entries(NOS_OP).map(([k,d])=>({id:"nop"+k,op:k,n:d.n,t:"",ic:d.ic,cor:d.c==="s"?"#2fae7d":CLASSES_OP[d.c].cor,custo:0,x:d.x,y:d.y,req:d.req?["nop"+d.req]:[],um:false,ef:[]}));
return {pts:0,reta:false,limpo:false,nos};
}
const temOP=()=>ar().nos.some(n=>n.op);
const fichaOP=()=>!S.criatura&&!ehObl()&&(S.nivel?.n==="NEX"||S.skills.some(s=>s.n==="Ocultismo"));
const inf=n=>NOS_OP[n.op];
const nosOP=()=>ar().nos.filter(n=>n.op);

// ---------- NEX e nível ----------
const NEXES=[0,...Array.from({length:19},(_,i)=>5*(i+1)),99];
// na regra opcional de SaH o campo se chama Nível, e cada nível vale 5% de NEX
const porNivel=()=>/^n[ií]vel/i.test(S.nivel?.n||"");
function nexAtual(){const v=parseInt(String(S.nivel?.v).replace(/\D+/g," ").trim())||0;const x=porNivel()?(v>=20?99:v*5):v;return Math.max(0,Math.min(99,x))}
const nivelOP=x=>x>=99?20:Math.floor(x/5);
const rotuloNex=x=>porNivel()?"Nível "+nivelOP(x):`NEX ${x}%`;
const rotuloNo=d=>d.est?`Estágio ${d.est}`:d.nex?rotuloNex(d.nex):"Início";
function mudarNex(q){
const a=nexAtual(),x=q>0?NEXES.find(v=>v>a):NEXES.filter(v=>v<a).pop();if(x===undefined)return;
const alto=nosOP().filter(n=>n.on&&inf(n).nex>x);
if(alto.length)return say(`Desfaça antes o que você escolheu em ${rotuloNo(inf(alto.at(-1)))}.`);
mudarArvore(()=>{S.nivel.v=porNivel()?String(nivelOP(x)):x+"%";escalarOP()});
}
// bônus por NEX (como +1 PV a cada 5%) acompanham o personagem
function escalarOP(){
if(!S.skt||S.criatura)return;
const N=nivelOP(nexAtual());
for(const n of S.skt.nos)if(n.on)for(const e of n.ap||[])if(e.ni){const v=Math.floor(N/e.ni);if(v===e.v)continue;const f=n.ef.find(x=>x.ni&&x.alvo===e.alvo);somar(e,v-e.v);e.v=v;if(f)f.v=v}
}

// ---------- Regras ----------
const classeOP=()=>{const n=nosOP().find(n=>n.on&&inf(n).tp==="classe");return n&&inf(n).c};
const noTrilha=c=>{const n=nosOP().find(n=>n.on&&inf(n).c===c&&inf(n).tp==="tri"&&inf(n).i===0);return n};
const trilhaDe=c=>{const n=noTrilha(c);return n&&TRILHAS_OP[c].find(t=>t.n===n.es?.tr)};
const nomeNo=n=>n.dd?nomeDD(n):n.op&&n.es?.n||n.n;
const reqOk=n=>n.op&&inf(n).tp==="classe"||!n.req.length||(n.um?n.req.some(r=>noDe(r)?.on):n.req.every(r=>noDe(r)?.on));
function motivos(n){
const d=inf(n),c=classeOP(),m=[];
if(d.c==="s"&&d.est&&c)m.push(`Você já é ${CLASSES_OP[c].n.toLowerCase()} e não sobe mais como sobrevivente.`);
if(d.c!=="s"&&c&&c!==d.c)m.push(`Você já segue a classe ${CLASSES_OP[c].n}.`);
else{
if(nexAtual()<d.nex)m.push(`Chegue a ${rotuloNex(d.nex)}. Você está em ${rotuloNex(nexAtual())}.`);
if(!reqOk(n))m.push("Desbloqueie antes: "+n.req.map(noDe).filter(p=>p&&!p.on).map(nomeNo).join(", ")+".")}
return m;
}
const ATR={For:"Força",Agi:"Agilidade",Int:"Intelecto",Pre:"Presença",Vig:"Vigor"};
const BARRAS_OP={PV:"Pontos de Vida",PE:"Pontos de Esforço"};
const valAtr=k=>S.attrs.find(a=>a.n===ATR[k]);
// grau da perícia (0 a 3), sem contar transformações, passivas ligadas e bônus da árvore que não são treinamento nem o ramo "fora"
function grauDe(nome,fora){
const s=S.skills.find(s=>s.n===nome);if(!s)return 0;
let b=(+s.b||0)-(+s.adicional||0)-bonusAtivo("skill",nome);for(const n of ar().nos)if(n.on)for(const e of n.ap||[])if(e.tp==="skill"&&e.alvo===nome&&(!e.tr||n===fora))b-=e.v;
return Math.max(0,Math.min(3,Math.floor(b/5)));
}
const GRAUS=["destreinado","treinado","veterano","expert"];
const pegos=fora=>nosOP().filter(n=>n.on&&n!==fora&&n.es).map(n=>n.es.k);
function falta(o,n){
const r=[],p=pegos(n);
if(["poder","vers","tri"].includes(inf(n).tp)&&p.includes(o.n)&&!o.ex.includes("*"))r.push("você já tem");
for(const q of o.req){let m;
if((m=q.match(/^(For|Agi|Int|Pre|Vig)(\d)$/))){const a=valAtr(m[1]);if(a&&atrBase(a)<+m[2])r.push(`${ATR[m[1]]} ${m[2]}`)}
else if((m=q.match(/^N(\d+)$/))){if(inf(n).nex<+m[1])r.push(rotuloNex(+m[1]))}
else if(q.startsWith("t:")){const l=q.slice(2).split("/");if(l.some(s=>S.skills.some(x=>x.n===s))&&!l.some(s=>grauDe(s,n)>0))r.push("treinado em "+l.join(" ou "))}
else if(q.startsWith("p:")&&!p.includes(q.slice(2)))r.push(q.slice(2))}
return r;
}
const NOVO={novo:true,n:"Novo",req:[],ex:[],t:"Crie uma habilidade própria, com nome, descrição e efeitos na ficha."};
const NIVEIS_TRI=[10,40,65,99];
// opções de um ramo: grupos [título, lista]. Um grupo só com uma opção vai direto para a confirmação
function opcoesOP(n){
const d=inf(n),c=d.c,t=trilhaDe(c),K=CLASSES_OP[c];
const transc=()=>PODERES_OP.o.filter(p=>p.n==="Transcender");
const outras=()=>TRILHAS_OP[c].filter(x=>x!==t).map(x=>({...x.h[0],req:[...x.req,...x.h[0].req],de:x.n}));
if(d.o)return [["",[d.o]]];
if(d.tp==="attr")return [["",[{n:"Aumento de atributo",req:[],ex:[c==="s"?"A3":"A5"],t:`Aumente um atributo em 1, até o máximo de ${c==="s"?3:5}.`}]]];
if(d.tp==="grau")return [["",[{n:"Grau de treinamento",req:[],ex:["G"+K.grau],t:`Suba em um grau ${K.grau} + Intelecto perícias treinadas.`}]]];
if(d.tp==="tri"&&d.i===0)return [["Trilhas",TRILHAS_OP[c].map(x=>({...x.h[0],n:x.n,hab:x.h[0].n,req:x.req,tri:x}))],["Fora dos livros",[{...NOVO,n:"Nova trilha",tri:true}]]];
if(d.tp==="tri"){
if(!t)return [["",[{...NOVO,de:noTrilha(c)?.es?.tr}]]];
const h=t.h[d.i];
if(h.ex.includes("VERS"))return [["Transcender",transc()],["Primeiro poder de outra trilha",outras()]].map(([g,l])=>[g,l.map(o=>({...o,pre:h.n}))]);
return [["",[{...h,de:t.n}]]];
}
// o Possuído troca todo poder de ocultista por Transcender
const poss=t?.n==="Possuído",cl=poss?[["Poder Não Desejado",transc()]]:[["Poderes de "+K.n.toLowerCase(),PODERES_OP[c]],["Poderes gerais",PODERES_OP.g.filter(p=>!PODERES_OP[c].some(q=>q.n===p.n))]];
if(d.tp==="vers")cl.splice(1,0,["Primeiro poder de outra trilha",outras()]);
return [...cl,["Fora dos livros",[NOVO]]];
}

// ---------- Janelas ----------
let esco=null;
function abrirOP(n){
const d=inf(n),cab=`<h2>${n.ic} ${esc(nomeNo(n))}</h2><p>${esc(rotuloNo(d))}${n.es&&n.es.n!==n.n?" · "+esc(n.n):""}${n.es?.tr&&d.tp==="tri"?` · ${esc(n.es.tr)}`:""}</p>`;
if(n.on){
const hab=n.ef.filter(e=>e.op&&e.tp==="hab"),outros=n.ef.filter(e=>!(e.op&&e.tp==="hab"));
const fixo=d.tp==="tri"&&d.i===0&&nosOP().some(m=>m.on&&inf(m).c===d.c&&inf(m).tp==="tri"&&inf(m).i>0);
const troca=["poder","vers","attr","grau","tri"].includes(d.tp)&&!fixo&&!(d.tp==="tri"&&d.i>0&&opcoesOP(n).flatMap(g=>g[1]).length===1&&!n.es?.novo);
return modal(`<div class="ramo">${cab}${hab.map(e=>`<h3>${esc(e.n)}</h3><p class="texto">${esc(e.t)}</p>`).join("")}${n.es?.x?.length?`<p>Perícias: ${esc(n.es.x.join(", "))}</p>`:""}${outros.length?`<h3>Efeitos na ficha</h3>${listaEf({ef:outros})}`:""}<div class="row">${troca?bt("t-op-troca","Trocar escolha",n.id,"on"):""}${bt("t-bloquear","Desfazer",n.id)}</div></div>`);
}
const m=motivos(n);
if(ehModelo()||m.length){
const g=opcoesOP(n),so=g.length===1&&g[0][1].length===1?g[0][1][0]:null;
return modal(`<div class="ramo">${cab}${so?`<p>${esc(so.t)}</p>`:`<p>Aqui você escolhe entre: ${esc(g.map(x=>x[0].toLowerCase()).join(", "))}.</p>`}${ehModelo()?`<p class="dica">Em um modelo os ramos ficam bloqueados. Escolha na ficha criada com ele.</p>`:m.map(x=>`<p class="alerta">${esc(x)}</p>`).join("")}</div>`);
}
escolherOP(n);
}
function escolherOP(n){
const g=opcoesOP(n);esco={n,l:g.flatMap(x=>x[1]),i:0};
if(esco.l.length===1)return formOP(0);
let i=0;
modal(`<div class="ramo"><h2>${n.ic} ${esc(n.n)}</h2><p>${esc(rotuloNo(inf(n)))} · Escolha uma opção</p>${esco.l.length>9?`<input class="largo" id="tq" placeholder="Buscar..." aria-label="Buscar opção">`:""}
<div class="opcoes">${g.map(([t,l])=>`<section><h3>${esc(t)}</h3>${l.map(o=>{const f=falta(o,n);return `<button type="button" class="opcao${f.length?" falta":""}" data-a="t-op-ver" data-i="${i++}"><strong>${esc(o.n)}${o.de?` <small>${esc(o.de)}</small>`:""}</strong><span>${esc(o.tri?.h?o.tri.h.map(h=>h.n).join(" · "):o.t)}</span>${f.length?`<em>${f[0]==="você já tem"?"Você já tem":"Falta: "+esc(f.join(", "))}</em>`:""}</button>`}).join("")}</section>`).join("")}</div></div>`);
}
const LUTAS=["Luta","Pontaria"];
// perícias que a automação P/G deixa marcar, com o limite
function escolhaPericias(o,n){
const ex=o.ex.find(x=>/^(P\d[tfm]|G\d|E:)/.test(x));if(!ex)return null;
const nex=inf(n).nex,g=s=>grauDe(s.n,n);
if(ex.startsWith("E:"))return {q:1,ex,l:S.skills.filter(s=>ex.slice(2).split("/").includes(s.n)),t:"Escolha a perícia"};
if(ex[0]==="G"){const q=+ex[1]+Math.max(0,atrBase(valAtr("Int")));return {q,ex,l:S.skills.filter(s=>g(s)>0&&g(s)<3),t:`Suba até ${q} perícias em um grau`}}
const q=+ex[1],m=ex[2];
if(m==="t")return {q,ex,l:S.skills.filter(s=>g(s)===0||(g(s)===1&&nex>=35)||(g(s)===2&&nex>=70)),t:q>1?`Escolha ${q} perícias`:"Escolha a perícia"};
const ja=m==="f"?nosOP().filter(x=>x.on&&x!==n&&x.es?.k===o.n).flatMap(x=>x.es.x||[]):[];
return {q,ex,l:S.skills.filter(s=>g(s)>0&&!LUTAS.includes(s.n)&&!ja.includes(s.n)),t:q>1?`Escolha ${q} perícias treinadas`:"Escolha a perícia treinada"};
}
const sugestoes=o=>o.n==="Transcender"?PARANORMAIS:o.n==="Especialista Diletante"?Object.fromEntries(["c","o"].flatMap(c=>PODERES_OP[c]).filter(p=>!["Transcender","Treinamento em Perícia"].includes(p.n)).map(p=>[p.n,p.t])):null;
function formOP(i){
const {n,l}=esco,o=l[i],d=inf(n),f=falta(o,n);esco.i=i;
const per=o.novo?null:escolhaPericias(o,n),per1=o.ex.find(x=>x[0]==="?"),at=o.ex.find(x=>/^A\d$/.test(x)),sug=sugestoes(o);
const antes=n.on&&n.es?.k===o.n?n.es:null;
let h=`<div class="ramo"><h2>${n.ic} ${esc(o.novo?(o.tri?"Nova trilha":"Nova habilidade"):o.n)}</h2><p>${esc(rotuloNo(d))}${o.de?" · "+esc(o.de):""}${o.tri?.l?` · ${esc(o.tri.l)}`:""}</p>`;
if(o.novo){
rasc={ef:[]};
h+=(o.tri?`<p>Nome da trilha<input class="largo" id="otr" maxlength="60" placeholder="Nome da trilha"></p>`:"")+`<p>${o.tri?"Primeira habilidade":"Nome"}<input class="largo" id="onn" maxlength="60" placeholder="Nome da habilidade"></p><p>Descrição<textarea id="ont" maxlength="5000" placeholder="O que esta habilidade faz"></textarea></p><h3>O que muda na ficha</h3><div id="ref"></div><p>${bt("t-ef-mais","+ Efeito")}</p>`;
}else h+=o.tri?`${o.tri.h.map((x,k)=>`<h3>${d.c==="s"?`Estágio ${[2,4][k]}`:esc(rotuloNex(NIVEIS_TRI[k]))} · ${esc(x.n)}</h3><p>${esc(x.t)}</p>`).join("")}`:`<p>${esc(o.t)}</p>`;
if(per1)h+=`<p>${esc(per1.slice(1))}<input class="largo" id="otx" maxlength="60" ${sug?`list="osug"`:""} value="${esc(antes?.tx||"")}"></p>${sug?`<datalist id="osug">${Object.keys(sug).map(k=>`<option value="${esc(k)}">`).join("")}</datalist><p class="dica" id="osd"></p>`:""}`;
if(at)h+=`<label>Atributo <select id="oat">${S.attrs.map(a=>{const v=atrBase(a)-(n.on?(n.ap||[]).filter(e=>e.op&&e.tp==="attr"&&e.alvo===a.n).reduce((t,e)=>t+e.v,0):0);return `<option value="${esc(a.n)}" ${v>=+at[1]?"disabled":antes&&n.es.x?.[0]===a.n?"selected":""}>${esc(a.n)} (${v} → ${v+1})</option>`}).join("")}</select></label>`;
if(per)h+=`<h3>${esc(per.t)}</h3>${per.l.length?`<div class="pais oper" data-q="${per.q}">${per.l.map(s=>{const g=grauDe(s.n,n);return `<label><input type="checkbox" value="${esc(s.n)}" ${antes?.x?.includes(s.n)?"checked":""}> ${esc(s.n)}${/^(P\dt|G)/.test(per.ex)?` <small>${GRAUS[g]} → ${GRAUS[g+1]}</small>`:""}</label>`}).join("")}</div>`:`<p class="alerta">Nenhuma perícia da ficha serve. Uma perícia conta como treinada com bônus de +5 ou mais.</p>`}`;
if(d.tp==="classe"&&noDe("nops1")?.on)h+=`<p class="dica">Vindo de sobrevivente, você ganha ${{c:"+8 PV",e:"+4 PV, +1 PE e +4 SAN",o:"+2 PE e +8 SAN"}[d.c]}. O botão Calcular pela classe já soma isso.</p>`;
if(o.n==="Transcender"&&porNivel())h+=`<p class="dica">Na regra de Nível, Transcender não é poder de classe: ele vem da exposição, quando o NEX chega a certos valores. Combine com o mestre antes de usar aqui.</p>`;
h+=f.length?`<p class="alerta">${f[0]==="você já tem"?"Você já tem esta opção.":"Falta: "+esc(f.join(", "))+"."}</p>`:"";
h+=`<div class="row">${f.length?"":bt("t-op-ok",o.novo?"Criar e desbloquear":d.tp==="classe"?`Seguir como ${CLASSES_OP[d.c].n.toLowerCase()}`:o.tri?"Seguir esta trilha":n.on?"Trocar por esta":"Desbloquear","","on")}${l.length>1?bt("t-op-lista","← Ver opções"):""}</div></div>`;
modalNovo(h);if(o.novo)pintarEf();
}
// troca o conteúdo sem erro de janela já aberta
function modalNovo(h){if(janela.open)janela.close();modal(h);janela.scrollTop=0}
function efeitosOP(o,n,x,tx){
const efs=[],ef=(tp,alvo,v,m={})=>efs.push({tp,alvo,v,n:"",t:"",op:true,...m}),sobe=s=>ef("skill",s,5,{tr:true});
const treina=(s,mais)=>grauDe(s,n)?mais&&ef("skill",s,mais):sobe(s);
for(const e of o.ex){let m;
if((m=e.match(/^T(5?):(.+)$/)))treina(m[2],m[1]?5:2);
else if(e.startsWith("t:"))treina(e.slice(2),0);
else if(e.startsWith("V:")){const s=e.slice(2),g=grauDe(s,n);if(g>=2)ef("skd",s,1);else ef("skill",s,5*(2-g),{tr:true})}
else if(e.startsWith("E:"))x.forEach(s=>treina(s,2));
else if(/^(P\dt|G\d)$/.test(e))x.forEach(sobe);
else if(/^P\df$/.test(e))x.forEach(s=>ef("skd",s,1));
else if(/^A\d$/.test(e))x.forEach(a=>ef("attr",a,1));
else if((m=e.match(/^([^?].*?)([+-]\d+)(?:\/(\d))?$/))){const [,a,v,ni]=m;
if(BARRAS_OP[a])ef("bar",barraOP(a==="PE"&&S.op?.pd?"PD":a)?.n||BARRAS_OP[a],ni?Math.floor(nivelOP(nexAtual())/+ni):+v,ni?{ni:+ni}:{});
else ef(S.defs.some(q=>q.n===a)||/^(Defesa|Desloc)/.test(a)?"def":S.attrs.some(q=>q.n===a)||Object.values(ATR).includes(a)?"attr":"skill",a,+v)}
}
return efs;
}
const marcaIdent=(nome,v,so)=>{const c=S.ident.find(x=>x.n===nome);if(c&&(!so||c.t===so))c.t=v};
function limparOP(n){
const d=inf(n);
if(d.tp==="classe")marcaIdent("Classe","",CLASSES_OP[d.c].n);
if(d.tp==="tri"&&d.i===0)marcaIdent("Trilha","",n.es?.tr);
n.ef=n.ef.filter(e=>!e.op);delete n.es;
}
function confirmarOP(){
const {n,l,i}=esco,o=l[i],d=inf(n),v=id=>document.getElementById(id)?.value.trim()||"";
if(!noDe(n.id)||(!n.on&&motivos(n).length)||falta(o,n).length||ehModelo()){janela.close();return telaArvore()}
let nome=o.hab||o.n,texto=o.t,tri=o.tri?.n||(d.tp==="tri"?noTrilha(d.c)?.es?.tr:"")||"",extra=[],x=[],tx=v("otx");
if(o.novo){
nome=v("onn");texto=v("ont");if(o.tri===true){tri=v("otr");if(!tri)return say("Dê um nome à trilha.")}
if(!nome)return say("Dê um nome à habilidade.");
extra=rasc.ef.map(e=>({...e,op:true}));
}
const per=o.novo?null:escolhaPericias(o,n);
if(per){x=[...janela.querySelectorAll(".oper input:checked")].map(c=>c.value);const min=per.ex[0]==="G"?Math.min(1,per.l.length):Math.min(per.q,per.l.length);
if(x.length>per.q||x.length<min)return say(per.q>1?`Marque ${min===per.q?"":"de 1 a "}${per.q} perícias.`:"Marque uma perícia.")}
if(document.getElementById("oat")){x=[v("oat")];if(!x[0])return say("Nenhum atributo pode subir mais.")}
const perg=o.ex.find(e=>e[0]==="?");if(perg&&!tx){document.getElementById("otx").focus();return say("Preencha: "+perg.slice(1))}
const seguinte=nosOP().filter(m=>m.on&&m!==n&&m.es).find(m=>n.on&&[...PODERES_OP[d.c]||[]].some(p=>p.n===m.es.k&&p.req.includes("p:"+n.es?.k)));
if(seguinte&&o.n!==n.es.k)return say(`${seguinte.es.n} depende desta escolha. Troque ou desfaça esse ramo antes.`);
janela.close();
const inteiro=nome+(tx?` (${tx})`:""),aj=sugestoes(o)?.[tx],pre=o.pre?o.pre+": ":"";
mudarArvore(()=>{
if(n.on){desligarEfeitos(n);limparOP(n)}
n.on=false;
const efs=[...efeitosOP(o,n,x,tx),...extra];
if(!["attr","grau"].includes(d.tp))efs.unshift({tp:"hab",alvo:"",v:0,n:pre+inteiro,t:texto+(x.length?`\nPerícias: ${x.join(", ")}.`:"")+(aj?`\n${tx}: ${aj}`:""),op:true});
n.es={k:o.novo?"":o.tri?.n?o.tri.h[0].n:o.n,n:d.tp==="classe"?n.n:d.tp==="attr"?"+1 "+x[0]:d.tp==="grau"?n.n:inteiro,x,tx,tr:d.tp==="tri"?tri:"",...(o.novo&&{novo:true})};
n.ef=[...n.ef,...efs];n.on=true;n.pago=0;ligarEfeitos(n);
if(d.tp==="classe")marcaIdent("Classe",n.n);
if(d.tp==="tri"&&d.i===0)marcaIdent("Trilha",tri);
});
const sem=n.ef.length-n.ap.length;say(`${nomeNo(n)}: na ficha.${sem?` ${sem} efeito(s) sem alvo: use Reparar vínculos.`:""}`);
seguirOP(n);
}
// leva a vista para o próximo ramo a escolher
function focarOP(){
const s=document.getElementById("arv"),W=s.clientWidth,H=s.clientHeight,l=nosOP(),c=classeOP();
const alvo=c?l.filter(n=>inf(n).c===c&&(n.on||estadoNo(n)==="livre")).sort((a,b)=>a.y-b.y)[0]:null,fim=l.filter(n=>n.on&&inf(n).c==="s").sort((a,b)=>b.y-a.y)[0];
const k=W<700?.62:.85,x=alvo?alvo.x:0,y=alvo?alvo.y+90:fim&&fim.y>0?fim.y-40:-150;
Object.assign(vis,{k,x:W*(W<700?.5:.54)-x*k,y:H*.52-y*k});moverMundo();
}
function seguirOP(n){
const f=ar().nos.find(m=>m.req.includes(n.id)&&estadoNo(m)==="livre"&&(!inf(n).c||inf(m)?.c===inf(n).c))||n,s=document.getElementById("arv"),W=s.clientWidth,H=s.clientHeight,px=f.x*vis.k+vis.x,py=f.y*vis.k+vis.y;
if(py<(W<700?250:150)||py>H-150||px<80||px>W-80){vis.x=W/2-f.x*vis.k;vis.y=H*.5-f.y*vis.k;moverMundo()}
}
function usarArvoreOP(){
mudarArvore(()=>{const o=ar(),dx=o.nos.length?Math.max(...o.nos.map(n=>n.x))+900:0;o.nos.push(...arvoreOP().nos.filter(n=>!noDe(n.id)).map(n=>({...n,x:n.x+dx})))});
editando=false;telaArvore();focarOP();
}
document.addEventListener("input",e=>{
const t=e.target;
if(t.id==="tq"){const q=t.value.trim().toLowerCase();for(const s of janela.querySelectorAll(".opcoes section")){let v=0;for(const b of s.querySelectorAll(".opcao")){b.hidden=!!q&&!b.textContent.toLowerCase().includes(q);v+=!b.hidden}s.hidden=!v}}
if(t.id==="otx"&&document.getElementById("osd"))document.getElementById("osd").textContent=sugestoes(esco.l[esco.i])?.[t.value.trim()]||"";
const p=t.closest?.(".oper");if(p){const cheio=p.querySelectorAll("input:checked").length>=+p.dataset.q;for(const c of p.querySelectorAll("input"))c.disabled=cheio&&!c.checked}
});
document.addEventListener("change",e=>{if(e.target.dataset?.k==="nivel.v"&&S.skt){escalarOP();save();if(pagina==="ficha")render()}});
