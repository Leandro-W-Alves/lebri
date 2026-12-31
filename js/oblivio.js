// Oblívio RPG (Playtest 1.4): cálculos, testes e blocos próprios do sistema.
// Vale para fichas, criaturas e modelos com S.sis==="obl"; os dados ficam em S.obl
const PAPEIS={
"Quem Age":{est:15,hab:"Voracidade",con:"Duelo, Engenhosidade, Esforço, Mundo, Rastro e Reflexos"},
"Quem Comanda":{est:10,hab:"Companhia",con:"Duelo, Emocional, Esforço, Místico, Mundo e Social"},
"Quem Cuida":{est:10,hab:"Ajudar os Necessitados (2 PA)",con:"Emocional, Esforço, Místico, Mundo, Saber e Social"},
"Quem Produz":{est:15,hab:"Gambiarra (3 PA)",con:"Engenhosidade, Esforço, Místico, Mundo, Rastro e Saber"},
"Quem Protege":{est:20,hab:"Escudo Humano",con:"Duelo, Esforço, Mundo, Rastro, Reflexos e Saber"},
"Quem Resolve":{est:15,hab:"Dar uma Mãozinha",con:"Duelo, Emocional, Esforço, Reflexos, Saber e Social"},
"Quem Sabe":{est:10,hab:"Repertório de Conhecimento",con:"Duelo, Engenhosidade, Místico, Mundo, Rastro e Saber"}};
const MOTIVOS=["Alcançar o Ideal","Encontrar Aquilo","Retribuir","Salvar Aquilo","Seguir as Regras","Se Redimir","Outra"];
const MAZELAS={"Carne Fraca":"o próximo dano sofrido é dobrado.","Ferida":"3 PE por Ferida ao fim de cada turno seu ou de cada Cena.","Fome":"recupera só metade do Estresse, exceto com alimentos.","Jura de Morte":"atacar você tem Dificuldade Reduzida, e os adversários são obrigados a isso.","Lentidão":"Velocidade pela metade (mínimo 1); Escapar e Esquivar ficam mais difíceis.","Náusea":"testes físicos e de Combate com Dificuldade Aumentada; sem PA fora do seu turno.","No Chão":"atacar você tem Dificuldade Reduzida; seus Testes de Combate, Aumentada.","No Escuro":"todos os testes com Dificuldade Aumentada; também causa Pavor.","Pavor":"-3 PA; testes contra a origem do Pavor com Dificuldade Aumentada.","Pegando Fogo":"2 PE ao adquirir e ao fim de cada turno seu; também causa Ferida.","Sem Fôlego":"suas ações custam +1 PA e você não pode se mover.","Sem Reação":"Proteção 0, sem PA no próximo turno e falha em todos os testes."};
const FARDOS={"Colapso":"teste de Esforço; se falhar, a Persona morre.","Deterioração":"um Atributo perde 1d4 pontos para sempre.","Fraqueza":"ataques bem-sucedidos causam um dado de dano a mais em você.","Guilhotina":"1d4 define a região perdida: 1 Braço Esquerdo, 2 Braço Direito, 3 Perna Esquerda, 4 Perna Direita.","Redução":"limite máximo de Estresse -1 (já descontado).","Temor":"a perda de Coragem é dobrada."};
const ACUMULAM=["Ferida","Deterioração","Guilhotina","Redução"];
const ARQUETIPOS={"Ardilosa":["Esguia","até sofrer PE por um ataque, os Testes de Combate contra ela têm Dificuldade Aumentada."],"Atiradora":["Distante","na Casa 3 ou além, ataca com Dificuldade Reduzida."],"Catalisadora":["Sinergia","no início do Combate, ela e as outras Ameaças recebem 1 de Coragem."],"Comandante":["Bem Acompanhada","no início do Combate, Proteção +1 por Ameaça aliada na Cena."],"Fracote":["Quanto Mais, Melhor","todas as Fracotes usam a maior Velocidade entre elas."],"Numérica":["Inconvenientes","na Ordem de Ação, cada Persona sofre PE igual ao número de Ameaças Numéricas."],"Resiliente":["Resistente","pode gastar 1 PA antes de receber PE para reduzi-lo em 5."],"Sanguinária":["Predadora","pode gastar 1 PA para somar +5 ao primeiro dano do turno."]};
const TAMANHOS={"Pequeno":1,"Médio":1,"Largo":2,"Grande":3,"Enorme":4};
const DANO_AM=["2d4 ou 1d8|1d6","2d6 ou 1d12|2d4 ou 1d8","4d4 ou 2d8|1d10","2d10 ou 1d20|2d6 ou 1d12","4d6 ou 2d12|4d4 ou 2d8","4d10 ou 2d20|2d10 ou 1d20"];
const ZONAS={reduzida:["Reduzida",10],normal:["Normal",13],aumentada:["Aumentada",16]};
const T_OBL={ident:"Persona",bars:"Estresse e recursos",defs:"Aspectos Derivados",skills:"Conhecimentos",armas:"Equipamentos carregados",itens:"Equipamentos guardados"};
const T_OBL_CRI={ident:"Ameaça",bars:"Estresse e recursos",defs:"Aspectos Derivados",skills:"Conhecimentos",itens:"Equipamentos",estado:"Mazelas"};
const PADRAO_OBL={perfil:[0,0,4,0],nivel:[0,.5,4,0],ident:[0,1,4,0],defs:[0,2,4,0],attrs:[4,0,8,0],bars:[4,1,8,0],armas:[4,2,8,0],skills:[0,3,4,0],itens:[4,3,4,0],habs:[8,3,4,0],estado:[0,4,12,0],extra:[0,5,12,0],moedas:[0,6,4,0]};
const PADRAO_OBL_CRI={...PADRAO_OBL,bars:[0,2,4,0],defs:[0,3,4,0],armas:[4,1,8,0],skills:[4,2,4,0],habs:[8,2,4,0],itens:[4,3,4,0]};
const ABAS_OBL={desc:"História e anotações",transf:"Companhia",passivas:"Próteses e Amparos"};
const ABAS_OBL_CRI={desc:"Descrição",transf:"Anotações"};

const ehObl=()=>S.sis==="obl";
const ob=()=>S.obl||(S.obl=limpaObl());
const preso=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(+v)||0));
// copia só o que é conhecido; com soEstrutura, tudo que é do personagem volta ao inicial
function limpaObl(o,soEstrutura=false){
if(soEstrutura||!o||typeof o!=="object")o={};
const um=(v,l)=>l.includes(v)?v:"",conta=(v,l)=>Object.fromEntries(Object.keys(l).filter(k=>+v?.[k]>0).map(k=>[k,ACUMULAM.includes(k)?preso(v[k],1,99):1]));
const arq=Array.isArray(o.arq)?o.arq:[];
return {papel:um(o.papel,Object.keys(PAPEIS)),motiv:um(o.motiv,MOTIVOS),est:txt(o.est||"Carne"),inv:txt(o.inv||"Carne"),mais:preso(o.mais,-999,999),
dif:Object.hasOwn(ZONAS,String(o.dif))?o.dif:"normal",arr:preso(o.arr??1,1,20),fora:preso(o.fora,0,3),maz:conta(o.maz,MAZELAS),fardos:conta(o.fardos,FARDOS),
arq:[um(arq[0],Object.keys(ARQUETIPOS)),um(arq[1],Object.keys(ARQUETIPOS))],tam:um(o.tam,Object.keys(TAMANHOS))||"Médio",reg:preso(o.reg??5,1,15),intr:preso(o.intr??1,1,6)};
}

// ---------- Cálculos ----------
const valor=n=>+S.attrs.find(a=>a.n===n)?.v||0;
const aspecto=n=>+S.defs.find(d=>d.n===n)?.v||0;
const regioes=()=>S.bars.filter(r=>r.pe&&!r.lme);
const limiteCorpo=()=>{const o=ob();return Math.max(0,(PAPEIS[o.papel]?.est||0)+valor(o.est)+(+o.mais||0)-(o.fardos["Redução"]||0))};
function ameaca(){
const o=ob(),niv=preso(parseInt(S.nivel.v)||1,1,6),lme=niv*10+valor(o.est),tot=preso(o.reg,1,niv+9),intr=preso(o.intr,1,Math.min(niv,tot)),limiar=Math.max(1,Math.floor(lme/tot));
return {niv,lme,tot,intr,limiar,resta:Math.max(intr,tot-Math.floor((+S.bars.find(r=>r.lme)?.v||0)/limiar))};
}
// Aspectos vêm de dois Atributos; barras ligadas a um Aspecto (asp) ou ao LME (lme) seguem o novo máximo
function recalcular(){
let mudou=false;
for(const d of S.defs)if(Array.isArray(d.de)){
const eq=d.n==="Proteção"&&!S.criatura?S.armas.reduce((t,x)=>t+(+x.pr||0),0):0;
const v=Math.max(0,Math.floor((valor(d.de[0])+valor(d.de[1]))/2)+(+d.b||0)+eq);
if(v!==d.v){d.v=v;mudou=true}}
for(const r of S.bars){
const d=r.asp&&S.defs.find(d=>d.n===r.asp),m=r.lme&&ehObl()?ameaca().lme:d?d.v:r.m;
if(m===r.m)continue;
r.v=!r.pe&&r.v===r.m?m:Math.min(r.v,m);r.m=m;mudou=true}
return mudou;
}
// nomes trocados pelo usuário continuam ligados aos cálculos
function renomeou(lista,velho,novo){
if(lista==="attrs"){S.defs.forEach(d=>{if(Array.isArray(d.de))d.de=d.de.map(n=>n===velho?novo:n)});if(S.obl)for(const k of ["est","inv"])if(S.obl[k]===velho)S.obl[k]=novo}
if(lista==="defs")S.bars.forEach(r=>{if(r.asp===velho)r.asp=novo});
}

// ---------- Testes ----------
const zona=()=>ZONAS[ob().dif]||ZONAS.normal;
const rotuloZona=()=>`Dificuldade ${zona()[0]}, ${zona()[1]}+`;
// 1 no dado é sempre Falha Extrema; total 20 ou mais é Sucesso Extremo
const grau=(d,total,z=zona()[1])=>d===1?-2:total>=20?2:total>=z?1:-1;
const NOME_GRAU={"-2":"Falha Extrema","-1":"Falha Regular","1":"Sucesso Regular","2":"Sucesso Extremo"};
function testeObl(nome,bonus=0){
const d=rnd(20),t=d+bonus;
rolou(`${nome}: ${t}, ${NOME_GRAU[grau(d,t)]} (dado: ${d}${bonus?`, bônus ${bonus>0?"+":""}${bonus}`:""}; ${rotuloZona()})`);
}
// cada região arriscada é um D20; Ameaças usam todas as que restam e não sofrem PE por falhar
function combateObl(nome){
const n=S.criatura?ameaca().resta:preso(ob().arr,1,20),dados=Array.from({length:n},()=>rnd(20)),g=dados.map(d=>grau(d,d));
const tira=g.reduce((t,x)=>t+Math.max(0,x),0),pe=S.criatura?0:g.reduce((t,x)=>t+Math.max(0,-x),0);
rolou(`${nome}: reduz ${tira} de Proteção${pe?` e você sofre ${pe} PE`:""} (dados: ${dados.join(", ")}; ${rotuloZona()})`);
}
function danoObl(nome,formula="",ex=0){
const dor=aspecto("Dor"),m=/^(?:(\d{1,2})d(\d{1,4}))?([+-]?\d+)?$/i.exec(String(formula).replace(/\s/g,""));
if(!m||m[2]==="0")return say("Escreva o dano assim: 2d6+3. A Dor é somada sozinha.");
const d=Array.from({length:+m[1]||0},()=>rnd(+m[2]));
rolou(`${nome}: ${d.reduce((s,t)=>s+t,0)+(+m[3]||0)+dor+ex} PE (${d.length?`dados: ${d.join(", ")}; `:""}Dor +${dor}${ex?`; árvore ${sinal(ex)}`:""})`);
}

// ---------- Blocos ----------
const optO=(l,s,vazio)=>(vazio?`<option value="">${vazio}</option>`:"")+l.map(v=>`<option ${v===s?"selected":""}>${esc(v)}</option>`).join("");
const selO=(k,l,s,vazio)=>`<select class="grow" data-k="obl.${k}">${optO(l,s,vazio)}</select>`;
const doisAtr=(s,...n)=>[...new Set([...n.filter(x=>S.attrs.some(a=>a.n===x)),s])];
const selDif=()=>`<label>Dificuldade <select data-k="obl.dif">${Object.entries(ZONAS).map(([k,[t,z]])=>`<option value="${k}" ${k===ob().dif?"selected":""}>${t} (${z}+)</option>`).join("")}</select></label>`;
function chips(l,tabela){
const c=ob()[l];
return `<div class="row chips">${Object.keys(tabela).map(k=>{const n=+c[k]||0,ac=ACUMULAM.includes(k)&&n;return `<button class="${n?"on":""}" data-a="o-chip" data-l="${l}" data-v="${k}" aria-pressed="${!!n}">${k}${ac?` ×${n}`:""}</button>${ac?`<button data-a="o-chip" data-l="${l}" data-v="${k}" data-n="1" title="Mais uma: ${k}">+</button>`:""}`}).join("")}</div>`+Object.keys(tabela).filter(k=>c[k]).map(k=>`<p class="dica"><strong>${k}:</strong> ${tabela[k]}</p>`).join("");
}
function blocosObl(nomes){
const o=ob(),cri=!!S.criatura,am=cri&&ameaca(),reg=regioes(),livres=reg.filter(r=>r.v<r.m).length,p=PAPEIS[o.papel],B={};
const linhas=S.ident.map((x,i)=>`<div class="row">${inp(`ident.${i}.n`,x.n,"rotulo")}${inp(`ident.${i}.t`,x.t)}${del("ident",i)}</div>`).join("")+add("ident","Informação");
B.ident=card(nomes.ident,(cri?
`<div class="row">Arquétipos ${selO("arq.0",Object.keys(ARQUETIPOS),o.arq[0],"Nenhum")}${selO("arq.1",Object.keys(ARQUETIPOS),o.arq[1],"Nenhum")}</div>${[...new Set(o.arq)].filter(a=>ARQUETIPOS[a]).map(a=>`<p class="dica"><strong>${ARQUETIPOS[a][0]} ★:</strong> ${ARQUETIPOS[a][1]}</p>`).join("")}
<div class="row">Tamanho ${selO("tam",Object.keys(TAMANHOS),o.tam)} ocupa ${TAMANHOS[o.tam]} Casa${TAMANHOS[o.tam]>1?"s":""}</div>
<div class="row">Regiões ${num("obl.reg",o.reg,'min="1"')} Intrínsecas ${num("obl.intr",o.intr,'min="1"')}</div>
<div class="row">Estresse usa ${selO("est",doisAtr(o.est,"Carne","Determinação"),o.est)}</div>
<p><strong>LME ${am.lme}, Limiar ${am.limiar}</strong><br>Regiões restantes: ${am.resta} de ${am.tot}</p>
<p class="dica">No ${am.niv}° nível: até ${am.niv+9} regiões, ${am.niv} intrínseca${am.niv>1?"s":""} e ${Math.max(1,am.niv+3-(am.intr-1))} habilidades, contando as ★.${o.reg>am.tot||o.intr>am.intr?" Os valores acima desse máximo não entram na conta.":""}</p>`:
`<div class="row">Papel ${selO("papel",Object.keys(PAPEIS),o.papel,"Escolha")}</div>
${p?`<p class="dica"><strong>Habilidade inicial:</strong> ${p.hab}<br><strong>Especialize 3 entre:</strong> ${p.con}</p>`:""}
<div class="row">Motivação ${selO("motiv",MOTIVOS,o.motiv,"Escolha")}</div>`)+linhas);
B.attrs=cri?"":`<p class="dica ed">Pontos distribuídos: ${S.attrs.reduce((t,a)=>t+(+a.v||0),0)}. Uma Persona nova distribui 10, com máximo de 10 em cada Atributo.</p>`;
B.defs=card(nomes.defs,S.defs.map((x,i)=>Array.isArray(x.de)?`<div class="row">${inp(`defs.${i}.n`,x.n)}<strong class="total" title="Metade de ${esc(x.de.join(" + "))}, mais os bônus">${+x.v}</strong><label>Bônus ${num(`defs.${i}.b`,x.b||0)}</label>${del("defs",i)}</div>`:`<div class="row">${inp(`defs.${i}.n`,x.n)}${num(`defs.${i}.v`,x.v)}${del("defs",i)}</div>`).join("")+add("defs","Aspecto")+(cri?"":`<p class="dica">A Proteção já soma o bônus dos equipamentos carregados.</p>`));
const soma=reg.reduce((t,r)=>t+(+r.m||0),0),lim=cri?0:limiteCorpo(),falta=lim-soma;
B.bars=card(nomes.bars,(cri?"":`<div class="row ed">Limite do corpo: ${p?p.est:0} + ${selO("est",doisAtr(o.est,"Carne","Determinação"),o.est)} + extra ${num("obl.mais",o.mais,'title="Aprimoramento de Estresse e outros"')}</div>
<p><strong>Limite de Estresse: ${lim}</strong>${!p?". Escolha o Papel para calcular.":falta?`. ${falta>0?`Falta distribuir ${falta}`:`Passou ${-falta}`} nas regiões.`:", todo distribuído."}</p>`)+
`<div class="barras">${S.bars.map((x,i)=>{const cheia=x.pe&&x.m>0&&x.v>=x.m,fixo=x.asp||x.lme;return `<div><div class="row">${inp(`bars.${i}.n`,x.n)}<input class="ed" type="color" data-k="bars.${i}.c" value="${esc(x.c)}" aria-label="Cor">${del("bars",i)}</div><div class="bar"><i style="width:${Math.max(0,Math.min(100,x.v/x.m*100||0))}%;background:${esc(x.c)}"></i></div><div class="row"><button data-a="step" data-i="${i}" data-n="-1">-1</button>${num(`bars.${i}.v`,x.v)} / ${fixo?`<strong class="total">${+x.m}</strong>`:num(`bars.${i}.m`,x.m)}<button data-a="step" data-i="${i}" data-n="1">+1</button></div>${cheia?`<p class="dica alerta">${x.lme?"Limite atingido: Ameaça derrotada.":x.n==="Torso"?"No limite: Persona Fora de Ação.":"No limite: não pode ser arriscada."}</p>`:""}</div>`}).join("")}</div>
<div class="row">${bt("o-turno","Novo turno","","on")}<span class="dica">recupera PA e Proteção</span></div><div class="row">${cri?"":bt("o-regiao","+ Região","","ed")}${add("bars","Barra")}</div>`);
const esp=S.skills.filter(x=>x.e).length;
B.skills=card(nomes.skills,`<div class="row">${selDif()}</div>${cri?"":`<p class="dica">Especializados: ${esp} de ${3+Math.floor(valor("Mente")/2)} (3 do Papel + metade da Mente)</p>`}
<div class="cab"><span class="cab-e">Especial.</span><span>Bônus</span></div>`+S.skills.map((x,i)=>`<div class="row con"><button data-a="skill" data-i="${i}" title="Rolar ${esc(x.n)}">🎲</button>${inp(`skills.${i}.n`,x.n)}<input type="checkbox" data-k="skills.${i}.e" ${x.e?"checked":""} title="Especializado: +2" aria-label="${esc(x.n)} especializado">${num(`skills.${i}.b`,x.b,'title="Bônus além do +2"')}${del("skills",i)}</div>`).join("")+add("skills","Conhecimento"));
const cap=reg.length,golpes=i=>`<button data-a="ataque" data-i="${i}">🎲 Atacar</button><button data-a="dano" data-i="${i}">🎲 Dano</button>`;
if(cri){const [at,hb]=DANO_AM[am.niv-1].split("|");
B.armas=card(nomes.armas,`<div class="row">${selDif()}<span>Rola ${am.resta}D20, um por região restante</span></div><p class="dica">Dano médio do nível: ${at} no ataque, ${hb} em habilidade. A Dor é somada sozinha.</p>`+S.armas.map((x,i)=>`<div class="ataque"><div class="row">${inp(`armas.${i}.n`,x.n)}${del("armas",i)}</div><div class="row"><label>Dano ${inp(`armas.${i}.dano`,x.dano,"num")}</label><label>Alcance ${inp(`armas.${i}.al`,x.al??"","num")}</label>${golpes(i)}</div>${inp(`armas.${i}.t`,x.t,"largo","text",'placeholder="Efeito do ataque"')}</div>`).join("")+add("armas","Ataque"))}
else B.armas=card(nomes.armas,`<div class="row">${selDif()}<label>Regiões arriscadas ${num("obl.arr",o.arr,'min="1"')}</label><span>${livres} disponíve${livres===1?"l":"is"}</span></div>
<div class="row ataque"><span class="grow">Desarmado, Alcance 1</span>${golpes("d")}</div>`+S.armas.map((x,i)=>`<div class="ataque"><div class="row">${inp(`armas.${i}.n`,x.n)}<button data-a="o-guardar" data-i="${i}">Guardar</button>${del("armas",i)}</div><div class="row"><label>Dano ${inp(`armas.${i}.dano`,x.dano,"num")}</label><label>Alcance ${inp(`armas.${i}.al`,x.al??"","num")}</label>${golpes(i)}</div><div class="row"><label>Estresse ${num(`armas.${i}.v`,x.v||0)} / ${num(`armas.${i}.m`,x.m||0)}</label><label>Proteção + ${num(`armas.${i}.pr`,x.pr||0)}</label><label>Região ${inp(`armas.${i}.rg`,x.rg||"","medio")}</label></div>${inp(`armas.${i}.t`,x.t,"largo","text",'placeholder="Efeitos e modificações"')}</div>`).join("")+`<p class="${S.armas.length>cap?"alerta":"dica"}">Carregados: ${S.armas.length} de ${cap}, um por região.</p>`+add("armas","Equipamento"));
const usa=S.itens.reduce((t,x)=>t+(+x.q||0)*(+x.p||0),0),max=5+valor(o.inv);
B.itens=card(nomes.itens,(cri?"":`<div class="row ed">Espaços: 5 + ${selO("inv",doisAtr(o.inv,"Carne","Força"),o.inv)}</div>`)+S.itens.map((x,i)=>`<div class="ataque"><div class="row">${inp(`itens.${i}.n`,x.n)}${cri?"":`<button data-a="o-carregar" data-i="${i}">Carregar</button>`}${del("itens",i)}</div><div class="row"><label>Qtd ${num(`itens.${i}.q`,x.q)}</label><label>Espaços ${num(`itens.${i}.p`,x.p)}</label></div>${inp(`itens.${i}.t`,x.t,"largo","text",'placeholder="Usos e efeitos"')}</div>`).join("")+(cri?"":`<p class="${usa>max?"alerta":""}"><strong>Espaços ocupados: ${+usa.toFixed(2)} de ${max}</strong></p>`)+add("itens","Equipamento"));
B.estado=cri?card(nomes.estado,chips("maz",MAZELAS)):card(nomes.estado,`<h3>Mazelas</h3>${chips("maz",MAZELAS)}<h3>Fora de Ação nesta Partida</h3><div class="row">${[0,1,2,3].map(n=>`<button class="${o.fora===n?"on":""}" data-a="o-fora" data-v="${n}">${n}</button>`).join("")}<span class="${o.fora===3?"alerta":"dica"}">${["Volte a 0 ao concluir a Partida.","No Chão e Sem Reação; ao se recuperar, cura metade do limite de Estresse. Role um Fardo.",`No Chão e Sem Reação; ao se recuperar, cura ${aspecto("Fôlego")+1} PE. Role um Fardo.`,"Na terceira vez, a Persona morre."][o.fora]}</span></div><h3>Fardos</h3>${chips("fardos",FARDOS)}<div class="row">${bt("o-fardo","🎲 Rolar Fardo (1d6)")}</div>`);
return B;
}

// ---------- Ações ----------
const equip=(n="Equipamento")=>({n,dano:"",al:"1",v:0,m:0,pr:0,p:1,q:1,rg:"",t:""});
const novoObl=l=>({attrs:{n:"Atributo",v:0},defs:{n:"Aspecto",v:0},skills:{...sk("Conhecimento",""),e:false},ident:{n:"Informação",t:""},armas:S.criatura?{n:"Ataque",dano:"2d4",al:"1",t:""}:equip(),itens:equip()})[l];
function acaoObl(b){
const {a,l,i,n,v}=b.dataset,o=ob(),x=+i;
if(a==="o-chip"){const c=o[l];if(n)c[v]=(c[v]||0)+1;else if(c[v])delete c[v];else{c[v]=1;if(v==="No Escuro")c.Pavor=1;if(v==="Pegando Fogo")c.Ferida=c.Ferida||1}}
if(a==="o-fora")o.fora=+v;
if(a==="o-fardo"){const k=Object.keys(FARDOS)[rnd(6)-1],repetido=o.fardos[k]&&!ACUMULAM.includes(k);
if(!repetido)o.fardos[k]=(o.fardos[k]||0)+1;
save();render();return rolou(`Fardo: ${k}${repetido?" (já possui, role de novo)":""}`)}
if(a==="o-turno")S.bars.forEach(r=>{if(r.turno)r.v=r.m});
if(a==="o-regiao")S.bars.push({n:"Região",v:0,m:1,c:"#a93226",pe:true});
if(a==="o-guardar")S.itens.push({...equip(),...S.armas.splice(x,1)[0],q:1});
if(a==="o-carregar"){const it=S.itens[x];S.armas.push({...equip(),...it,q:1});if(it.q>1)it.q--;else S.itens.splice(x,1)}
recalcular();save();render();
}

// ---------- Modelos prontos ----------
const conhec=()=>["Duelo","Emocional","Engenhosidade","Esforço","Místico","Mundo","Rastro","Reflexos","Saber","Social"].map(n=>({...sk(n,""),e:false}));
const aspectos=()=>[["Coragem","Determinação","Mente"],["Dor","Força","Prontidão"],["Fôlego","Carne","Determinação"],["Proteção","Carne","Prontidão"],["Velocidade","Prontidão","Determinação"]].map(([n,...de])=>({n,v:0,b:0,de}));
const recursosObl=()=>[{n:"Coragem",v:0,m:0,c:"#d4a017",asp:"Coragem"},{n:"Proteção",v:0,m:0,c:"#2e86c1",asp:"Proteção",turno:true},{n:"Pontos de Ação",v:5,m:5,c:"#1e8449",turno:true}];
const comumObl=()=>({sis:"obl",dado:"20",cor:"#566573",aba:"desc",attrs:["Carne","Força","Prontidão","Determinação","Mente"].map(n=>({n,v:0})),defs:aspectos(),skills:conhec(),moedas:[],obl:limpaObl()});
const personaObl=()=>({...comumObl(),nivel:{n:"Evoluções",v:""},ident:[{n:"Objetivo",t:""},{n:"Descrição",t:""}],ocultos:["moedas"],
bars:[...["Torso","Braço Direito","Braço Esquerdo","Perna Direita","Perna Esquerda"].map(n=>({n,v:0,m:1,c:"#a93226",pe:true})),...recursosObl()],
habs:[{n:"Habilidade Inicial",t:""},{n:"Habilidade Única ou Geral",t:""}]});
const ameacaObl=()=>({...comumObl(),nivel:{n:"Nível de Ameaça",v:"1"},ident:[{n:"Aparência",t:""}],
bars:[{n:"Estresse",v:0,m:10,c:"#a93226",pe:true,lme:true},...recursosObl()],
armas:[{n:"Ataque",dano:"2d4",al:"1",t:""}],habs:[{n:"Habilidade",t:""}]});
