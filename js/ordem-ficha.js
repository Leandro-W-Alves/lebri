// Ordem Paranormal na ficha: PV, PE e Sanidade pela classe, e as regras opcionais de Sobrevivendo ao Horror
// (Pontos de Determinação no lugar de PE e Sanidade; Nível separado do NEX). Dados em S.op:
// {ex:{PV,PE,SAN,PD}: extras digitados, nex: exposição quando se usa Nível, pd: PE e Sanidade guardados enquanto se usa PD}
// [inicial, a cada NEX]; o atributo soma nos dois
const GANHOS_OP={
c:{PV:[20,4],PE:[2,2],SAN:[12,3],PD:[6,3]},
e:{PV:[16,3],PE:[3,3],SAN:[16,4],PD:[8,4]},
o:{PV:[12,2],PE:[4,4],SAN:[20,5],PD:[10,5]},
s:{PV:[8,2],PE:[2,1],SAN:[8,2],PD:[4,2]}}; // sobrevivente: por estágio e sem somar o atributo de novo
const ATR_GANHO={PV:"Vig",PE:"Pre",PD:"Pre"};
const VINDO_OP={c:{PV:8},e:{PV:4,PE:1,SAN:4},o:{PE:2,SAN:8}};
const BARRA_OP={PV:["Pontos de Vida","#c0392b",/^(pontos de vida|vida|pv)$/i],PE:["Pontos de Esforço","#d4a017",/^(pontos de esfor[çc]o|esfor[çc]o|pe)$/i],SAN:["Sanidade","#2e86c1",/^(sanidade|san)$/i],PD:["Pontos de Determinação","#7d5fd3",/^(pontos de determina[çc][ãa]o|determina[çc][ãa]o|pd)$/i]};
const barraOP=k=>S.bars.find(b=>!b.no&&BARRA_OP[k][2].test(String(b.n).trim()));
const opc=()=>S.op||(S.op={});
const nomeClasseOP=c=>c==="s"?"Sobrevivente":CLASSES_OP[c].n;
const ligadosOP=()=>(S.skt?.nos||[]).filter(n=>n.op&&n.on);
function classeFicha(){
const l=ligadosOP(),c=l.find(n=>inf(n).tp==="classe");if(c)return inf(c).c;
const t=S.ident.map(x=>x.t).join(" ");
return /combatente/i.test(t)?"c":/especialista/i.test(t)?"e":/ocultista/i.test(t)?"o":l.length||/sobrevivente|mundano/i.test(t)?"s":null;
}
// máximo da barra pelas regras, com os bônus da árvore e do que está ligado; null sem classe
function valorOP(k,ex=S.op?.ex){
const c=classeFicha();if(!c)return null;
const l=ligadosOP(),[ini,mais]=GANHOS_OP[c][k],at=ATR_GANHO[k]?atrBase(valAtr(ATR_GANHO[k])):0;let t=ini+at;
const [si,sm]=GANHOS_OP.s[k],sobrev=si+at+sm*(Math.max(1,...l.map(n=>inf(n).est||1))-1);
if(c==="s")t=sobrev;
else{
// quem veio de sobrevivente soma o ganho da nova classe ao que já tinha; para PD o livro não diz, então vale o maior
if(l.some(n=>n.op==="s1"))t=k==="PD"?Math.max(t,sobrev):sobrev+(VINDO_OP[c][k]||0);
t+=(Math.max(1,nivelOP(nexAtual()))-1)*(mais+at);
// Transcender não dá a Sanidade daquele NEX (na regra de Nível ele deixa de afetar a Sanidade)
if(k==="SAN"&&!porNivel())t-=mais*new Set(l.filter(n=>n.es?.k==="Transcender").map(n=>inf(n).nex)).size;
}
const b=barraOP(k);
if(b)t+=[...(S.skt?.nos||[]).filter(n=>n.on).flatMap(n=>n.ap||[]),...efAtivos()].filter(e=>e.tp==="bar"&&e.alvo===b.n).reduce((s,e)=>s+e.v,0);
return Math.max(0,t+(+ex?.[k]||0));
}
// muda o máximo mantendo o que já foi perdido
function novoMaximo(b,m){b.v=b.v>=b.m?m:Math.max(0,Math.min(m,m-(b.m-b.v)));b.m=m}
const barrasOP=()=>S.op?.pd?["PV","PD"]:["PV","PE","SAN"];

function limpaRegrasOP(o,soEstrutura=false){
const r={},q=v=>v==null||!Number.isFinite(+v)?null:preso(v,-9999,9999);
if(o.nex!=null)r.nex=soEstrutura?0:preso(o.nex,0,100);
if(o.ex&&typeof o.ex==="object"&&!soEstrutura)r.ex=Object.fromEntries(Object.keys(BARRA_OP).filter(k=>+o.ex[k]).map(k=>[k,preso(o.ex[k],-999,999)]));
if(o.pd&&typeof o.pd==="object"){const p=o.pd;r.pd={n:txt(p.n)||BARRA_OP.PE[0],c:/^#[0-9a-f]{6}$/i.test(p.c)?p.c:BARRA_OP.PE[1],...(soEstrutura?{v:10,m:10,ref:null,san:null,pdm:10}:{v:preso(p.v,0,9999),m:preso(p.m,0,9999),ref:q(p.ref),san:q(p.san),pdm:preso(p.pdm,0,9999)})}}
return r;
}

// ---------- Trocas ----------
function renomearBarra(b,n){renomeouNaArvore("bars",b.n,n);b.n=n}
function trocarPD(){
const o=opc();
if(!o.pd){
let b=barraOP("PE");if(!b){b=barra(BARRA_OP.PE[0],2,BARRA_OP.PE[1]);S.bars.push(b)}
o.pd={n:b.n,c:b.c,v:b.v,m:b.m,ref:valorOP("PE"),san:valorOP("SAN")};
const s=barraOP("SAN");if(s)s.oc=true;
renomearBarra(b,BARRA_OP.PD[0]);b.c=BARRA_OP.PD[1];
const m=valorOP("PD");if(m!==null)novoMaximo(b,m);o.pd.pdm=b.m;
return say(`Agora a ficha usa Pontos de Determinação.${m===null?" Escolha a classe para calcular o total.":""}`);
}
const p=o.pd,b=barraOP("PD"),s=S.bars.find(x=>x.oc),dif=b?b.m-p.pdm:0;
const volta=(x,v,m,k,ref)=>{const agora=valorOP(k);
// a classe foi escolhida enquanto se usava PD: não há total antigo para comparar
if(agora!==null&&ref===null){x.m=x.v=agora;return}
const d=agora!==null&&ref!==null?agora-ref:k==="PE"?dif:0;x.m=Math.max(0,m+d);x.v=Math.max(0,Math.min(x.m,v+d))};
delete o.pd;
let e=b;if(e)renomearBarra(e,p.n);else{e=barra(p.n,0,p.c);S.bars.push(e)}
e.c=p.c;volta(e,p.v,p.m,"PE",p.ref);
if(s){delete s.oc;volta(s,s.v,s.m,"SAN",p.san)}
say("A ficha voltou a usar PE e Sanidade, com os valores que estavam guardados.");
}
function trocarNivel(){
const o=opc(),x=nexAtual();
if(porNivel()){const n=nivelOP(x);S.nivel={n:"NEX",v:(n>=20?99:n*5)+"%"};return say("A ficha voltou a usar só o NEX.")}
if(o.nex==null)o.nex=x>5?x:0;
S.nivel={n:"Nível",v:String(nivelOP(x))};
say("Agora o Nível conta a experiência e o NEX conta só a exposição ao paranormal. Ajuste o NEX se precisar.");
}

// ---------- Na ficha ----------
const linhaNex=()=>fichaOP()&&porNivel()&&S.op?.nex!=null?`<div class="row"><strong class="rotulo">NEX</strong><input class="num" type="number" min="0" max="100" data-k="op.nex" value="${preso(S.op.nex,0,100)}" aria-label="NEX"><span>% de exposição</span></div>`:"";
const botaoNivel=()=>fichaOP()?bt("g-nivel",porNivel()?"Usar só NEX":"Usar NEX e Nível separados","","ed"):"";
const botoesBarras=()=>fichaOP()?`<div class="row">${ehModelo()?"":bt("g-calc","Calcular pela classe")}${bt("g-pd",S.op?.pd?"Voltar a PE e Sanidade":"Usar Determinação","","ed")}</div>`:"";
const extrasDigitados=()=>Object.fromEntries([...janela.querySelectorAll("[data-g]")].map(c=>[c.dataset.g,preso(c.value,-999,999)]));
function linhasCalculo(ex){return barrasOP().map(k=>{const b=barraOP(k),m=valorOP(k,ex);return `<tr><th scope="row">${esc(b?.n||BARRA_OP[k][0])}</th><td>${b?`${+b.m} → `:"criar com "}<strong>${m}</strong></td></tr>`}).join("")}
function acaoOP(b){
const {a}=b.dataset;
if(a==="g-pd"||a==="g-nivel"){(a==="g-pd"?trocarPD:trocarNivel)();save();return render()}
const c=classeFicha();
if(a==="g-calc"){
if(!c)return modal(`<h2>Calcular pela classe</h2><p>Falta a classe. Escolha na árvore de habilidades ou escreva Combatente, Especialista, Ocultista ou Sobrevivente no campo Classe.</p>${bt("t-abrir","🌌 Abrir a árvore","","on")}`);
const ex=S.op?.ex||{};
return modal(`<div class="ramo"><h2>Calcular pela classe</h2><p>${nomeClasseOP(c)}, ${c==="s"?"por estágio":rotuloNex(Math.max(5,nexAtual()))}, Vigor ${atrBase(valAtr("Vig"))} e Presença ${atrBase(valAtr("Pre"))}.</p><table class="calc"><tbody id="gt">${linhasCalculo(ex)}</tbody></table>
<h3>Extras</h3><p class="dica">Some aqui o que vem da origem, de poderes paranormais ou do mestre. Os bônus da árvore e das passivas ligadas já entram na conta.</p><div class="row">${barrasOP().map(k=>`<label>${k} <input class="num" type="number" data-g="${k}" value="${+ex[k]||0}"></label>`).join("")}</div>
<p class="dica">O que você já perdeu ou gastou continua descontado.</p>${bt("g-calc-ok","Aplicar","","on")}</div>`);
}
if(a==="g-calc-ok"&&c){
opc().ex={...S.op.ex,...extrasDigitados()};
for(const k of barrasOP()){const m=valorOP(k),x=barraOP(k);if(x)novoMaximo(x,m);else S.bars.push(barra(BARRA_OP[k][0],m,BARRA_OP[k][1]))}
janela.close();save();render();say("Barras calculadas pela classe.");
}
}
document.addEventListener("input",e=>{if(e.target.dataset?.g)document.getElementById("gt").innerHTML=linhasCalculo({...S.op?.ex,...extrasDigitados()})});
