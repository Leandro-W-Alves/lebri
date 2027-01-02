// Roda de classes de D&D 5.5: espécie e antecedente no centro, 12 classes em raios e um ramo por nível (dados em dnd-dados.js e dnd-opcoes.js)
// O ramo salva só dd (chave em NOS_DD) e ed: {r:{pergunta:[respostas]}, pv: dado de vida do nível, ini: primeira classe}
// Perguntas e ganhos de um ramo saem juntos de montarDD. PV, proficiência, barras e identidade são refeitos por calcularDD
const NOS_DD=(()=>{
const r={esp:{tp:"esp",n:"Espécie",ic:"🐺",cor:"#4fae8a",x:0,y:-160},ant:{tp:"ant",n:"Antecedente",ic:"📖",cor:"#c2a25a",x:0,y:160}};
Object.entries(CLASSES_DD).forEach(([c,K],i)=>{
const a=(-75+30*i)*Math.PI/180;
for(let l=1;l<=20;l++){
const d=340+150*(l-1),e=K.esc[l]||[],f=K.f.find(f=>f.nv===l&&f.n==="Ataque Extra")||K.f.find(f=>f.nv===l),so=K.subs.some(s=>s.f.some(f=>f.nv===l));
const n=e.includes("sub")?"Subclasse":e.includes("tal")?l===19?"Dádiva Épica":"Talento":f?f.n.replace(/ \(.*/,""):so?"Habilidade de subclasse":K.cj||c==="brx"?"Mais magia":"Novo nível";
r[c+l]={tp:"cl",c,l,n,ic:e.includes("sub")?"✨":e.includes("tal")?"💪":K.ic,cor:K.cor,x:Math.round(d*Math.cos(a)),y:Math.round(d*Math.sin(a)),req:l>1?c+(l-1):null};
}});
return r})();
const arvoreDND=()=>({pts:0,reta:false,limpo:false,nos:Object.entries(NOS_DD).map(([k,d])=>({id:"ndd"+k,dd:k,n:d.n,t:"",ic:d.ic,cor:d.cor,custo:0,x:d.x,y:d.y,req:d.req?["ndd"+d.req]:[],um:false,ef:[]}))});
const infD=n=>NOS_DD[n.dd];
const nosDD=()=>(S.skt?.nos||[]).filter(n=>n.dd);
const noDD=k=>nosDD().find(n=>n.dd===k);
const temDD=()=>nosDD().length>0;
const semAc=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
// aceita nomes abreviados na ficha, como DES ou Des.
const atrD=nome=>S.attrs.find(a=>semAc(a.n)===semAc(nome))||S.attrs.find(a=>semAc(a.n).slice(0,3)===semAc(nome).slice(0,3));
const fichaDD=()=>!S.criatura&&!ehObl()&&!fichaOP()&&Object.values(LETRA_DD).every(atrD);
const valD=nome=>{const a=atrD(nome);return a?atrBase(a):10};
const modD=nome=>Math.floor((valD(nome)-10)/2);
const nivelFicha=()=>preso(parseInt(S.nivel?.v),0,20);
const profDD=t=>2+Math.floor((Math.max(1,t)-1)/4);
const rotuloDD=n=>{const d=infD(n);return d.tp==="cl"?`${CLASSES_DD[d.c].n} ${d.l}`:d.n};
function nomeDD(n){const r=n.on&&n.ed?.r||{};return r.sub?.[0]||r.tal?.[0]||r.esp?.[0]||r.ant?.[0]||n.n}
const buscaDD=n=>{const d=infD(n);if(d.tp!=="cl")return rotuloDD(n)+" "+nomeDD(n);const K=CLASSES_DD[d.c];return [rotuloDD(n),nomeDD(n),...K.f.filter(f=>f.nv===d.l).map(f=>f.n),...K.subs.flatMap(s=>s.f.filter(f=>f.nv===d.l).map(f=>s.n+" "+f.n))].join(" ")};
// perícias pelo nome do livro, mesmo que o usuário as tenha renomeado (S.dnd.al guarda {livro: ficha})
const perLivro=n=>Object.entries(S.dnd?.al||{}).find(([,v])=>v===n)?.[0]||n;
const perFicha=n=>S.dnd?.al&&Object.hasOwn(S.dnd.al,n)?S.dnd.al[n]:n;
function renomeouDD(lista,velho,novo){if(lista==="skills"&&S.dnd){const l=perLivro(velho);S.dnd.al={...S.dnd.al,[l]:novo};if(l===novo)delete S.dnd.al[l]}}

// ---------- Perguntas e ganhos de cada ramo ----------
const subDe=(c,r)=>CLASSES_DD[c].subs.find(s=>s.n===(r||noDD(c+3)?.ed?.r)?.sub?.[0]);
function montarDD(n,ed=n.ed||{}){
const d=infD(n),r=ed.r||{},qs=[],fixos={};
const g={habs:[],per:[],esp:[],pe:[],attr:[],tal:[],inv:[],met:[],man:[],tau:[],tr:"",desl:0,pvn:0,pv:0};
let resto;const fora=()=>resto||(resto=somaDD(n));
// valor do atributo sem o que este ramo já deu
const valor=a=>valD(a)-(n.on?(n.ap||[]).filter(e=>e.tp==="attr"&&e.alvo===atrD(a)?.n).reduce((t,e)=>t+e.v,0):0);
const P=(id,t,l,q=1,o={})=>{
if(fixos[id])return fixos[id];
const v=l.length===1?[l[0].n]:[...new Set(r[id]||[])].filter(x=>l.some(y=>y.n===x)).slice(0,q);
qs.push({id,t,l,q,min:q,v,...o});return v};
const hab=(n,t)=>{const h={n,t};g.habs.push(h);return h};
const listaPer=t=>{const todas=S.skills.map(s=>perLivro(s.n));return t==="*"||!t?todas:t.split("/").filter(x=>todas.includes(x))};
const jaTem=x=>fora().per.has(x)||g.per.includes(x);
const pericias=(id,q,t,opcional)=>{const v=P(id,q>1?`Escolha ${opcional?"até ":""}${q} perícias`:"Escolha uma perícia",listaPer(t).map(x=>({n:x,f:()=>(fora().per.has(x)||g.per.filter(y=>y===x).length>+(r[id]||[]).includes(x))&&"já é proficiente"})),q,{per:true,...(opcional&&{min:0})});g.per.push(...v)};
const especialista=(id,q,t)=>{const v=P(id,q>1?`Especialista: escolha ${q} perícias`:"Especialista: escolha uma perícia",listaPer(t).map(x=>({n:x,f:()=>!jaTem(x)?"não é proficiente":fora().esp.has(x)&&"já é especialista"})),q,{per:true});g.esp.push(...v)};
const atributos=(id,t,nomes,q,v,teto,f)=>P(id,t,nomes.map(a=>({n:a,ro:`${a} (${valor(a)} → ${Math.min(teto,valor(a)+v)})`,f:()=>f?.(a)||(valor(a)>=teto&&"já está no máximo")})),q).forEach(a=>g.attr.push([a,v,teto]));
const cods=(ex,id,h)=>ex.forEach((c,i)=>{
const k=id+"."+i;let m;
if((m=c.match(/^per(\d)(\??):(.+)$/)))pericias(k,+m[1],m[3],!!m[2]);
else if((m=c.match(/^e(\d)(?::(.+))?$/)))especialista(k,+m[1],m[2]);
else if((m=c.match(/^pe:(.+)$/)))g.pe.push(...P(k,"Proficiência ou especialização",listaPer(m[1]).map(x=>({n:x,f:()=>fora().esp.has(x)&&"já é especialista"})),1,{per:true}));
else if((m=c.match(/^p:(.+)$/)))g.per.push(...m[1].split("/"));
else if((m=c.match(/^op:(.+?):(.+)$/))){const v=P(k,m[1],m[2].split("/").map(n=>({n})));if(h&&v[0])h.t+=`\n${m[1]}: ${v[0]}.`}
else if(c==="to")talentos(k,"Talento de Origem",[["",TALENTOS_DD.origem]]);
else if(c==="am"){
const v=P(k,"Como aumentar",[{n:"+2 em um atributo"},{n:"+1 em dois atributos"}])[0],todos=Object.values(LETRA_DD);
if(v)atributos(k+"a",v[1]==="2"?"Atributo":"Escolha 2 atributos",todos,v[1]==="2"?1:2,+v[1],20)}
else if(c==="rs"){const sv=nosDD().filter(x=>x.on&&x.ed?.ini).map(x=>CLASSES_DD[infD(x).c].sv).join();atributos(k,"Atributo e salvaguarda",Object.values(LETRA_DD),1,1,20,a=>sv.includes(a)&&"já tem a salvaguarda");const v=qs.at(-1).v[0];if(v)h.t+=`\nSalvaguarda: ${v}.`}
else if((m=c.match(/^Desl\+([\d.]+)$/)))g.desl+=+m[1];
else if((m=c.match(/^pvn(\d)$/)))g.pvn+=+m[1];
else if((m=c.match(/^pv(\d+)$/)))g.pv+=+m[1];
else if((m=c.match(/^t([LMPE]+)$/)))g.tr+=m[1];
else if((m=c.match(/^AT:(.+)$/)))m[1].split("/").forEach(a=>g.attr.push([a,4,25]));
else if((m=c.match(/^tau:(.+)$/)))g.tau.push(...m[1].split("/"));
else if(["todas","meia","glam"].includes(c))g[c]=true;
});
const talento=(t,id,teto=20)=>{
g.tal.push(t.n);const h=t.ex.includes("am")?null:hab(t.n,t.t);
if(t.at)atributos(id+".at",t.at.length>1||t.at==="*"?"Aumentar um atributo em 1":"Atributo",t.at==="*"?Object.values(LETRA_DD):[...t.at].map(c=>LETRA_DD[c]),1,1,teto);
cods(t.ex,id,h)};
const falta=t=>()=>{
if(!t.ex.includes("rep")&&fora().tal.includes(t.n))return "você já tem";
for(const q of t.req){let m;
if(q==="conj"){if(!conjuraDD(d.c))return "saber conjurar magias"}
else if((m=q.match(/^t([LMPE])$/))){if(!(fora().tr+g.tr).includes(m[1]))return "treinamento com "+{L:"armadura leve",M:"armadura média",P:"armadura pesada",E:"escudo"}[m[1]]}
else{const l=q.split("/").map(x=>x.match(/^(.+?)(\d+)$/));if(!l.some(([,a,v])=>valor(a)>=+v))return l.map(([,a,v])=>`${a} ${v}`).join(" ou ")}}
return ""};
const talentos=(id,t,grupos)=>{
const l=grupos.flatMap(([gr,ts])=>ts.map(x=>({...x,gr,f:falta(x)}))),v=P(id,t,l)[0],x=l.find(x=>x.n===v);
if(x)talento(x,id,TALENTOS_DD.epico.some(e=>e.n===x.n)?30:20)};
const varias=(id,tipo,t,l,q)=>{
const v=P(id,t,l.map(o=>({...o,f:()=>{
if(!o.ex.includes("rep")&&fora()[tipo].includes(o.n))return "você já tem";
for(const q of o.req){
if(q[0]==="n"&&Math.max(d.l,nivelDD(d.c))<+q.slice(1))return `nível ${q.slice(1)} de Bruxo`;
if(q[0]==="i"&&!fora()[tipo].includes(q.slice(2))&&!(r[id]||[]).includes(q.slice(2)))return q.slice(2)}
return ""}})),q);
for(const x of v){const o=l.find(o=>o.n===x),h=hab(x,o.t);g[tipo].push(x);cods(o.ex,id+l.indexOf(o),h)}};

if(d.tp==="esp"){
const e=ESPECIES_DD.find(e=>e.n===P("esp","Espécie",ESPECIES_DD)[0]);
if(e){const h=hab(e.n,e.t);g.especie=e.n;
if(e.op){const v=P("lin",e.op[0],e.op[1].map(([n,t])=>({n,t})))[0],o=e.op[1].find(o=>o[0]===v);if(o){h.t+=`\n${v}: ${o[1]}`;if(o[2])cods([o[2]],"li",h)}}
cods(e.ex||[],"e",h)}
}else if(d.tp==="ant"){
const a=ANTECEDENTES_DD.find(a=>a.n===P("ant","Antecedente",ANTECEDENTES_DD)[0]);
if(a){g.antecedente=a.n;
hab("Antecedente: "+a.n,`Perícias: ${a.per.join(" e ")}. Ferramenta: ${a.fer}.`);g.per.push(...a.per);
const c=[...a.at.flatMap(x=>a.at.filter(y=>y!==x).map(y=>[[x,2],[y,1]])),a.at.map(x=>[x,1])].map(l=>({n:l.map(([a,v])=>`+${v} ${a}`).join(", "),l}));
c.find(x=>x.n===P("atr","Aumento de atributos",c.map(({n})=>({n})))[0])?.l.forEach(([a,v])=>g.attr.push([a,v,20]));
if(a.lista)fixos["tal.0"]=[a.lista];
talento(TALENTOS_DD.origem.find(t=>t.n===a.tal),"tal")}
}else{
const K=CLASSES_DD[d.c],l=d.l,esc=K.esc[l]||[];
if(l===1){
if(ed.ini){g.tr+=K.tr;pericias("cl",K.pq,K.pl.replace(/,/g,"/"));hab("Treinamento de "+K.n,`Salvaguardas: ${K.sv}. Proficiências: ${K.eq}.`)}
else{g.tr+=K.mtr;if(K.mp)pericias("mc",K.mp,K.pl.replace(/,/g,"/"));if(K.meq[0]!=="N")hab(`Treinamento de ${K.n} (multiclasse)`,`Ganha: ${K.meq}.`)}
}
if(esc.includes("sub"))g.sub=P("sub","Subclasse",K.subs.map(s=>({n:s.n,t:s.f.filter(f=>f.nv===3).map(f=>f.n).join(" · ")})))[0];
const s=l>=3&&subDe(d.c,l===3?r:null);
K.f.filter(f=>f.nv===l).forEach((f,i)=>cods(f.ex,"f"+i,hab(f.n,f.t)));
if(s)s.f.filter(f=>f.nv===l).forEach((f,i)=>cods(f.ex,"s"+i,hab(f.n,f.t)));
const listas={inv:["Invocações Místicas",INVOCACOES_DD],met:["Metamagia",METAMAGIAS_DD],man:["Manobras",MANOBRAS_DD]};
const faz=(e,p)=>{let m;
if(e==="tal")talentos("tal",l===19?"Dádiva Épica ou outro talento":"Talento",[...(l===19?[["Dádivas Épicas",TALENTOS_DD.epico]]:[]),["Talentos gerais",TALENTOS_DD.geral],["Talentos de Origem",TALENTOS_DD.origem],...(["gue1","gdr2","pal2"].some(k=>noDD(k)?.on)?[["Estilos de Luta",TALENTOS_DD.estilo]]:[])]);
else if(e==="est")talentos(p+"est","Estilo de Luta",[["",[...TALENTOS_DD.estilo,...(p?[]:TROCA_ESTILO[d.c]||[])]]]);
else if(e==="ord"||e==="gol"){const [t,o]=K[e],v=P(e,t,o.map(([n,,t])=>({n,t})))[0],x=o.find(o=>o[0]===v);if(x)cods(x[1]?[x[1]]:[],e,hab(`${t}: ${v}`,x[2]))}
else if((m=e.match(/^(inv|met|man)(\d)$/)))varias(m[1],m[1],listas[m[1]][0]+(m[2]>1?`: escolha ${m[2]}`:""),listas[m[1]][1],+m[2]);
else if((m=e.match(/^per(\d)$/)))pericias(p+"per",+m[1],K.pl.replace(/,/g,"/"));
else if(e!=="sub")cods([e],p+"x")};
esc.forEach(e=>faz(e,""));(s&&s.esc[l]||[]).forEach(e=>faz(e,"s"));
}
return {qs,g};
}
const nivelDD=c=>nosDD().filter(n=>n.on&&infD(n).c===c).length;
// tudo o que os ramos ligados dão, menos o ramo "fora"
function somaDD(fora){
const T={per:new Set(),esp:new Set(),tal:[],inv:[],met:[],man:[],tau:[],tr:"",pvn:0,pv:0,sub:{},nv:{},total:0,dados:[]},pe=[],esp=[];
for(const n of nosDD())if(n.on&&n!==fora){
const d=infD(n),{g}=montarDD(n);
for(const k of ["tal","inv","met","man","tau"])T[k].push(...g[k]);
g.per.forEach(x=>T.per.add(x));pe.push(...g.pe);esp.push(...g.esp);T.tr+=g.tr;T.pvn+=g.pvn;T.pv+=g.pv;
for(const k of ["todas","meia","glam","especie","antecedente"])if(g[k])T[k]=g[k];
if(d.tp==="cl"){T.nv[d.c]=(T.nv[d.c]||0)+1;T.total++;if(g.sub)T.sub[d.c]=g.sub;T.dados.push([CLASSES_DD[d.c].d,n.ed?.ini?CLASSES_DD[d.c].d:n.ed?.pv||1]);if(n.ed?.ini)T.ini=d.c}
}
if(T.todas)S.skills.forEach(s=>T.per.add(perLivro(s.n)));
for(const x of pe)T.per.has(x)?T.esp.add(x):T.per.add(x);
esp.forEach(x=>T.per.has(x)&&T.esp.add(x));
return T;
}
const TERCO={gue:"Cavaleiro Místico",lad:"Trapaceiro Arcano"};
const conjuraDD=c=>[c,...nosDD().filter(n=>n.on).map(n=>infD(n).c)].some(c=>c&&(CLASSES_DD[c].cj||c==="brx"||(TERCO[c]&&subDe(c)?.n===TERCO[c])));
// classes já abertas, com a primeira na frente
const classesDD=()=>{const l=nosDD().filter(n=>n.on&&infD(n).l===1).sort((a,b)=>!!b.ed?.ini-!!a.ed?.ini);return l.map(n=>infD(n).c)};
const totalDD=()=>nosDD().filter(n=>n.on&&infD(n).tp==="cl").length;
const textoClasses=()=>{const l=classesDD();return l.length===1?CLASSES_DD[l[0]].n:l.map(c=>`${CLASSES_DD[c].n} ${nivelDD(c)}`).join(" / ")};

// ---------- Regras de escolha ----------
function motivosDD(n){
const d=infD(n);if(d.tp!=="cl"||n.on)return [];
const m=[],l=classesDD();
if(d.l>1){if(!noDD(d.c+(d.l-1))?.on)m.push(`Pegue antes ${CLASSES_DD[d.c].n} ${d.l-1}.`)}
else if(l.length)for(const c of [...l,d.c]){const K=CLASSES_DD[c],baixo=K.at.filter(a=>valD(a)<13);
if(K.ou?baixo.length===K.at.length:baixo.length)m.push(`${K.n} exige ${K.at.join(K.ou?" ou ":" e ")} 13 para multiclasse. Você tem ${K.at.map(a=>`${a} ${valD(a)}`).join(" e ")}.`)}
if(totalDD()>=20)m.push("O personagem já chegou ao nível 20.");
return m;
}
const semNivel=()=>totalDD()>=nivelFicha();
// invocações de outros níveis que dependem do que este ramo dá
function dependeDD(n,nova=[]){
const T=somaDD(n),tem=[...T.inv,...nova];
return T.inv.find(x=>INVOCACOES_DD.find(o=>o.n===x).req.some(q=>q[0]==="i"&&!tem.includes(q.slice(2))));
}
// por que um ramo ligado não pode ser desfeito agora
function impedeDD(n){
const d=infD(n);
if(n.ed?.ini&&totalDD()>1)return `Desfaça antes os outros níveis: ${CLASSES_DD[d.c].n} é a sua primeira classe.`;
const x=d.c==="brx"&&dependeDD(n);if(x)return `${x} depende deste nível. Troque essa invocação antes.`;
return "";
}
function mudarNivelDD(q){
const v=nivelFicha()+q;if(v<1||v>20)return;
if(v<totalDD())return say("Desfaça antes um nível de classe.");
mudarArvore(()=>{S.nivel.v=String(v)});
}
function efeitosDD(g){
const ef=(tp,o)=>({tp,alvo:"",v:0,n:"",t:"",op:true,...o}),efs=g.habs.map(h=>ef("hab",{n:h.n,t:h.t}));
const dados={};
for(const [a,v,teto] of g.attr){const x=atrD(a);if(!x)continue;const s=Math.min(v,teto-valD(a)-(dados[a]||0));if(s>0){dados[a]=(dados[a]||0)+s;efs.push(ef("attr",{alvo:x.n,v:s}))}}
const desl=S.defs.find(x=>/^desloc/i.test(x.n));if(g.desl&&desl)efs.push(ef("def",{alvo:desl.n,v:g.desl}));
return efs;
}
const refazerDD=n=>religar(n,()=>{n.ef=[...n.ef.filter(e=>!e.op),...efeitosDD(montarDD(n).g)]});
function limparDD(n){n.ef=n.ef.filter(e=>!e.op);delete n.ed}

// ---------- Cálculo da ficha ----------
const ESPACOS=["2","3","42","43","432","433","4331","4332","43331","43332","433321","433321","4333211","4333211","43332111","43332111","433321111","433331111","433332111","433332211"];
function barrasDD(T){
const B=[],N=T.nv,p=profDD(T.total),md=a=>Math.max(1,modD(a)),faixa=(l,...f)=>f.reduce((v,[a,b])=>l>=a?b:v,0);
const b=(k,n,m,c)=>m>0&&B.push({k,n,m,c}),K=CLASSES_DD,so=(c,s)=>T.sub[c]===s;
for(const d of [6,8,10,12])b("dv"+d,`Dados de Vida (d${d})`,T.dados.filter(x=>x[0]===d).length,"#2e86c1");
// quem conjura por uma classe só usa a tabela dela; com duas ou mais, a de Conjurador Multiclasse
const cj=Object.keys(N).map(c=>[N[c],K[c].cj||(TERCO[c]&&so(c,TERCO[c])&&N[c]>=3?3:0)]).filter(x=>x[1]),um=cj.length===1;
const nc=cj.reduce((t,[l,q])=>t+(q===1?l:q===2?Math.ceil(l/2):um?Math.ceil(l/3):Math.floor(l/3)),0);
if(nc)[...ESPACOS[nc-1]].forEach((q,i)=>b("es"+(i+1),`Espaços de ${i+1}º círculo`,+q,"#4f7fe0"));
const x=N.brx||0;
b("pacto",`Magia de Pacto (${Math.min(5,Math.ceil(x/2))}º círculo)`,faixa(x,[1,1],[2,2],[11,3],[17,4]),K.brx.cor);
if(so("brx","Patrono Celestial"))b("luz","Luz Medicinal (d6)",1+x,K.brx.cor);
b("furia","Fúrias",faixa(N.bar,[1,2],[3,3],[6,4],[12,5],[17,6]),K.bar.cor);
if(so("bar","Trilha do Fanático"))b("deuses","Campeão dos Deuses (d12)",faixa(N.bar,[3,4],[6,5],[12,6],[17,7]),K.bar.cor);
if(N.brd)b("insp",`Inspiração de Bardo (d${faixa(N.brd,[1,6],[5,8],[10,10],[15,12])})`,md("Carisma"),K.brd.cor);
b("canal",N.pal>=3?"Canalizar Divindade (Clérigo)":"Canalizar Divindade",faixa(N.clr,[2,2],[6,3],[18,4]),K.clr.cor);
b("canalp",N.clr>=2?"Canalizar Divindade (Paladino)":"Canalizar Divindade",faixa(N.pal,[3,2],[11,3]),K.pal.cor);
b("maos","Mãos Consagradas",5*(N.pal||0),K.pal.cor);
b("forma","Forma Selvagem",faixa(N.drd,[2,2],[6,3],[17,4]),K.drd.cor);
b("inata","Feitiçaria Inata",N.fet?2:0,K.fet.cor);
b("feit","Pontos de Feitiçaria",N.fet>=2?N.fet:0,K.fet.cor);
b("inim","Inimigo Favorito",faixa(N.gdr,[1,2],[5,3],[9,4],[13,5],[17,6]),K.gdr.cor);
b("folego","Recuperar Fôlego",faixa(N.gue,[1,2],[4,3],[10,4]),K.gue.cor);
b("surto","Surto de Ação",faixa(N.gue,[2,1],[17,2]),K.gue.cor);
b("indom","Indomável",faixa(N.gue,[9,1],[13,2],[17,3]),K.gue.cor);
if(so("gue","Mestre da Batalha"))b("super",`Dados de Superioridade (d${faixa(N.gue,[3,8],[10,10],[18,12])})`,faixa(N.gue,[3,4],[7,5],[15,6]),K.gue.cor);
for(const [c,s] of [["gue","Combatente Psíquico"],["lad","Adaga Espiritual"]])if(so(c,s))b("psi"+c,`Energia Psiônica (d${faixa(N[c],[3,6],[5,8],[11,10],[17,12])})`,faixa(N[c],[3,4],[5,6],[9,8],[13,10],[17,12]),K[c].cor);
b("foco","Pontos de Foco",N.mon>=2?N.mon:0,K.mon.cor);
if(T.especie==="Draconato")b("sopro","Ataque de Sopro",p,NOS_DD.esp.cor);
if(T.especie==="Golias")b("gigante","Ancestralidade gigante",p,NOS_DD.esp.cor);
if(T.especie==="Orc")b("adren","Pico de Adrenalina",p,NOS_DD.esp.cor);
if(T.tal.includes("Sortudo"))b("sorte","Pontos de Sorte",p,NOS_DD.ant.cor);
return B;
}
const extraDD=(tp,nome)=>[...S.skt.nos.filter(n=>n.on).flatMap(n=>n.ap||[]),...efAtivos()].filter(e=>e.tp===tp&&e.alvo===nome).reduce((t,e)=>t+e.v,0);
// Aplica à ficha só a diferença entre o cálculo novo e o anterior (guardado em S.dnd), para manter ajustes feitos à mão. Devolve se mudou algo
function calcularDD(){
if(S.criatura||!S.skt||ehModelo()||(!S.dnd&&!nosDD().some(n=>n.on)))return false;
const foto=()=>JSON.stringify([S.dnd,S.bars,S.skills,S.defs,S.ident]),antes=foto(),tem=nosDD().some(n=>n.on),T=somaDD(),p=profDD(T.total),pf=profDD(nivelFicha());
if(!S.dnd){
S.dnd={sk:{},b:{},id:{},man:{}};
// proficiências que o usuário já tinha posto à mão, para não somar duas vezes
for(const s of S.skills){const v=s.b-(+s.adicional||0)-extraDD("skill",s.n);if([pf,2*pf].includes(v))S.dnd.man[s.n]=v}
}
const a=S.dnd,tem_=(o,k)=>o&&Object.hasOwn(o,k);
// PV
let b=barraOP("PV");
if(T.total){
if(!b){b=barra("Pontos de Vida",0,"#c0392b");S.bars.unshift(b)}
const con=modD("Constituição"),alvo=T.dados.reduce((t,[,v])=>t+Math.max(1,v+con),0)+T.pvn*T.total+T.pv+(T.sub.fet==="Feitiçaria Dracônica"?T.nv.fet:0);
const v=b.v,primeiro=a.pv===undefined;if(primeiro)a.pv=a.pv0=b.m-extraDD("bar",b.n);
if(alvo!==a.pv){novoMaximo(b,Math.max(0,b.m+alvo-a.pv));a.pv=alvo;
// o máximo digitado antes de usar a roda não diz quanto de vida foi perdido
if(primeiro)b.v=Math.max(b.v,Math.min(v,b.m))}
}else if(a.pv!==undefined){if(b)novoMaximo(b,Math.max(0,b.m+a.pv0-a.pv));delete a.pv;delete a.pv0}
// Bônus de Proficiência e perícias
const d=S.defs.find(x=>/profici[eê]ncia/i.test(x.n));
if(d&&T.total){if(a.pr===undefined)a.pr=a.pr0=d.v-extraDD("def",d.n);d.v+=p-a.pr;a.pr=p}
else if(d&&a.pr!==undefined){d.v+=a.pr0-a.pr;delete a.pr;delete a.pr0}
const car=atrD("Carisma")?.n,sab=Math.max(1,modD("Sabedoria")),vistas=new Set();
for(const s of S.skills){
const n=perLivro(s.n);if(vistas.has(n))continue;vistas.add(n);
const alvo=Math.floor(p*(T.per.has(n)?T.esp.has(n)?2:1:T.meia?.5:0))+sab*T.tau.filter(x=>x===n).length+(T.glam&&s.a===car?sab:0);
const velho=tem_(a.sk,n)?a.sk[n]:alvo&&tem_(a.man,n)?a.man[n]:0;
if(alvo&&tem_(a.man,n))delete a.man[n];
s.b=(+s.b||0)+alvo-velho;if(alvo)a.sk[n]=alvo;else delete a.sk[n];
}
// barras de dados de vida, espaços de magia e recursos
const quer=barrasDD(T);
for(const q of quer){
const no="nddb"+q.k,r=S.bars.find(b=>b.no===no),v=tem_(a.b,q.k)?a.b[q.k]:null;
if(!r){if(!v||v[0]!==q.m)S.bars.push({...barra(q.n,q.m,q.c),no})}
else{if(v&&v[1]!==q.n&&r.n===v[1])renomearBarra(r,q.n);const dif=q.m-(v?v[0]:r.m);if(dif)novoMaximo(r,Math.max(0,r.m+dif))}
a.b[q.k]=[q.m,q.n];
}
for(const k of Object.keys(a.b))if(!quer.some(q=>q.k===k))delete a.b[k];
const ordem=quer.map(q=>"nddb"+q.k),minhas=S.bars.filter(b=>ordem.includes(b.no)).sort((x,y)=>ordem.indexOf(x.no)-ordem.indexOf(y.no));
S.bars=[...S.bars.filter(b=>!String(b.no||"").startsWith("nddb")),...minhas];
// a barra única do modelo dá lugar às separadas por tipo de dado
const dv=S.bars.find(b=>!b.no&&/^dados? de vida$/i.test(String(b.n).trim()));if(dv){if(T.total)dv.oc=true;else delete dv.oc}
// identidade
for(const [k,re,v] of [["cl",/^classes?$/i,textoClasses()],["sub",/^subclasses?$/i,classesDD().map(c=>T.sub[c]).filter(Boolean).join(" / ")],["esp",/^(esp[ée]cie|ra[çc]a)$/i,T.especie||""],["ant",/^antecedente$/i,T.antecedente||""]]){
const c=S.ident.find(x=>re.test(String(x.n).trim())),u=a.id[k]||"";if(v===u)continue;
if(c&&(v||c.t===u))c.t=v;a.id[k]=v;
}
if(!tem)delete S.dnd;
return foto()!==antes;
}
function limpaDD(o){
const n0=v=>preso(v,-9999,9999),mapa=(m,f)=>Object.fromEntries(Object.entries(m&&typeof m==="object"?m:{}).slice(0,200).map(([k,v])=>[txt(k),f(v)])),num=["pv","pv0","pr","pr0"].filter(k=>Number.isFinite(o?.[k]));
return {sk:mapa(o?.sk,n0),man:mapa(o?.man,n0),b:mapa(o?.b,v=>[n0(v?.[0]),txt(v?.[1])]),id:mapa(o?.id,v=>txt(v,200)),...(o?.al&&{al:mapa(o.al,v=>txt(v))}),...Object.fromEntries(num.map(k=>[k,n0(o[k])]))};
}
const limpaEd=e=>({r:Object.fromEntries(Object.entries(e?.r&&typeof e.r==="object"?e.r:{}).slice(0,40).map(([k,v])=>[txt(k,40),(Array.isArray(v)?v.slice(0,10):[]).map(x=>txt(x))])),...(e?.pv&&{pv:preso(e.pv,1,12)}),...(e?.ini===true&&{ini:true})});

// ---------- Janelas ----------
let rasD=null;
const semVerbo=t=>t.replace(/escolha /i,"");
const cabDD=n=>`<h2>${n.ic} ${esc(nomeDD(n)===n.n&&infD(n).l===1?CLASSES_DD[infD(n).c].n:nomeDD(n))}</h2><p>${esc(rotuloDD(n))}</p>`;
const habsHtml=l=>l.map(h=>`<h3>${esc(h.n)}</h3><p class="texto">${esc(h.t)}</p>`).join("");
function abrirDD(n){
const d=infD(n);
if(n.on){
const {qs,g}=montarDD(n),pend=qs.filter(q=>q.v.length<minimoDD(q)),outros=n.ef.filter(e=>!(e.op&&e.tp==="hab")),per=[...new Set([...g.per,...g.pe])],pre=presosPor(n),imp=pre.length?`Para desfazer, comece por ${pre[0].dd?rotuloDD(pre[0]):pre[0].n}.`:impedeDD(n);
return modal(`<div class="ramo">${cabDD(n)}${pend.length?`<p class="alerta">Falta escolher: ${esc(pend.map(q=>semVerbo(q.t)).join("; "))}.</p>`:""}${habsHtml(g.habs)||`<p>Sem característica nova neste nível.</p>`}${per.length?`<p>Perícias: ${esc(per.map(perFicha).join(", "))}</p>`:""}${g.esp.length?`<p>Especialista em: ${esc(g.esp.map(perFicha).join(", "))}</p>`:""}${d.tp==="cl"?`<p>Dado de Vida: d${CLASSES_DD[d.c].d}. PV deste nível: ${n.ed?.ini?CLASSES_DD[d.c].d:n.ed?.pv||1} + Constituição.</p>`:""}${outros.length?`<h3>Efeitos na ficha</h3>${listaEf({ef:outros})}`:""}<div class="row">${qs.some(q=>q.l.length>1)?bt("t-dd-troca","Trocar escolhas",n.id,"on"):""}${imp?"":bt("t-bloquear","Desfazer",n.id)}</div>${imp?`<p class="dica">${esc(imp)}</p>`:""}</div>`);
}
const m=motivosDD(n);
if(!ehModelo()&&!m.length)return formDD(n);
const K=d.c&&CLASSES_DD[d.c],e=K?.esc[d.l]||[];
modal(`<div class="ramo">${cabDD(n)}${K?habsHtml(K.f.filter(f=>f.nv===d.l))+(e.includes("sub")?`<h3>Subclasses</h3><p>${esc(K.subs.map(s=>s.n).join(", "))}</p>`:"")+(e.includes("tal")?`<p>Aqui você escolhe um talento.</p>`:"")+(K.subs.some(s=>s.f.some(f=>f.nv===d.l))&&d.l>3?`<p>Também traz uma habilidade da subclasse.</p>`:""):`<p>Aqui você escolhe ${d.tp==="esp"?"a espécie":"o antecedente"} do personagem.</p>`}${ehModelo()?`<p class="dica">Em um modelo os ramos ficam bloqueados. Escolha na ficha criada com ele.</p>`:m.map(x=>`<p class="alerta">${esc(x)}</p>`).join("")}</div>`);
}
function formDD(n){
const d=infD(n);
rasD={n,r:structuredClone(n.ed?.r||{}),pv:"f",busca:{},ini:n.on?!!n.ed?.ini:d.l===1&&!totalDD()};
if(janela.open)janela.close();
modal(`<div class="ramo" id="fdd"></div>`);pintarDD();janela.scrollTop=0;
}
const edRasc=()=>({r:rasD.r,...(rasD.ini&&{ini:true})});
// não exige mais do que há para escolher
const minimoDD=q=>Math.min(q.min,q.l.filter(o=>q.v.includes(o.n)||!o.f?.()).length);
function pintarDD(){
const cx=document.getElementById("fdd");if(!cx)return;
const {n,ini,r}=rasD,d=infD(n),K=d.c&&CLASSES_DD[d.c],{qs,g}=montarDD(n,edRasc()),foco=document.activeElement?.dataset?.fo,rol=janela.scrollTop,rols=Object.fromEntries([...cx.querySelectorAll("[data-rol]")].map(x=>[x.dataset.rol,x.scrollTop]));
const perg=q=>{
const cheio=q.v.length>=q.q,l=q.l.map((o,i)=>({o,i,s:q.v.includes(o.n),f:q.v.includes(o.n)?"":o.f?.()||""})),so=q.l.length===1;
if(so)return `<p>${esc(q.t)}: <strong>${esc(q.l[0].ro||q.l[0].n)}</strong></p>`;
if(q.per){const v=l.filter(x=>!x.f);
return `<h3>${esc(q.t)}</h3>${v.length?`<div class="pais oper" data-rol="${esc(q.id)}">${v.map(({o,i,s})=>`<label><input type="checkbox" data-dq="${esc(q.id)}" data-i="${i}" data-fo="${esc(q.id)}.${i}" ${s?"checked":cheio&&q.q>1?"disabled":""}> ${esc(perFicha(o.n))}</label>`).join("")}</div>`:`<p class="dica">Nenhuma perícia disponível.</p>`}`}
if(!q.l.some(o=>o.t)){
if(q.q===1)return `<h3>${esc(q.t)}</h3><select class="largo" data-dq="${esc(q.id)}" data-fo="${esc(q.id)}" aria-label="${esc(q.t)}"><option value="">Escolha...</option>${l.map(({o,i,s,f})=>`<option value="${i}" ${s?"selected":f?"disabled":""}>${esc(o.ro||o.n)}${f?` (${esc(f)})`:""}</option>`).join("")}</select>`;
return `<h3>${esc(q.t)}</h3><div class="pais">${l.map(({o,i,s,f})=>`<label><input type="checkbox" data-dq="${esc(q.id)}" data-i="${i}" data-fo="${esc(q.id)}.${i}" ${s?"checked":f||cheio?"disabled":""}> ${esc(o.ro||o.n)}</label>`).join("")}</div>`}
const op=({o,i,s,f})=>`<button type="button" class="opcao${f?" falta":""}${s?" sel":""}" aria-pressed="${s}" data-a="t-dd-op" data-q="${esc(q.id)}" data-i="${i}" data-fo="${esc(q.id)}.${i}" ${f||(!s&&cheio&&q.q>1)?"disabled":""}><strong>${s?"✓ ":""}${esc(o.n)}</strong><span>${esc(o.t)}</span>${f?`<em>${f.startsWith("você já")?"Você já tem":"Falta: "+esc(f)}</em>`:""}</button>`;
if(q.q===1&&q.v.length)return `<h3>${esc(q.t)}</h3>${op(l.find(x=>x.s))}<p>${bt("t-dd-tira","Trocar",q.id)}</p>`;
const gr=[...new Set(l.map(x=>x.o.gr||""))],b=rasD.busca[q.id]||"";
return `<h3>${esc(q.t)}</h3>${l.length>11?`<input class="largo" data-dbusca="${esc(q.id)}" data-fo="b.${esc(q.id)}" placeholder="Buscar..." aria-label="Buscar opção" value="${esc(b)}">`:""}<div class="opcoes lista-dd" data-rol="${esc(q.id)}">${gr.map(t=>`<section>${t?`<h4>${esc(t)}</h4>`:""}${l.filter(x=>(x.o.gr||"")===t).map(op).join("")}</section>`).join("")}</div>`;
};
// características fixas do nível primeiro; as que vêm de uma escolha aparecem na própria pergunta
const fixas=K?[...K.f.filter(f=>f.nv===d.l),...(d.l>=3&&subDe(d.c,d.l===3?r:null)?.f.filter(f=>f.nv===d.l)||[])]:[];
const con=modD("Constituição"),fixo=K&&K.d/2+1,sobe=!n.on&&K&&semNivel(),alvo=totalDD()+1;
cx.innerHTML=`${cabDD(n)}${K&&d.l===1&&!n.on?`<p>${ini?`Primeira classe: você recebe todas as proficiências de ${K.n} e o máximo do Dado de Vida.`:`Multiclasse: ${K.meq[0]==="N"?"esta classe não dá proficiências novas.":`você ganha ${esc(K.meq[0].toLowerCase()+K.meq.slice(1))}.`}`}</p>`:""}
${ini&&K?`<p>Salvaguardas: ${esc(K.sv)}. ${esc(K.eq)}.</p>`:""}${habsHtml(fixas)}${K&&!fixas.length&&!qs.length?`<p>${K.cj||d.c==="brx"?"Mais magias preparadas e, em alguns níveis, novos espaços.":"Sem característica nova. PV e recursos da classe continuam crescendo."}</p>`:""}
${qs.map(perg).join("")}
${K&&!ini&&!n.on?`<h3>Pontos de Vida deste nível</h3><div class="pais">${[["f",`Valor fixo: ${fixo}`],["r",`Rolar 1d${K.d}`]].map(([v,t])=>`<label><input type="radio" name="dpv" value="${v}" data-fo="pv.${v}" ${rasD.pv===v?"checked":""}> ${t}</label>`).join("")}</div><p class="dica">Soma sua Constituição (${sinal(con)}), com pelo menos 1 PV no nível.</p>`:""}
${sobe?`<p class="dica">Você já usou os ${nivelFicha()} níveis do personagem. Confirmar também sobe a ficha para o nível ${alvo}.</p>`:""}
<div class="row">${bt("t-dd-ok",n.on?"Salvar escolhas":K?sobe?`Subir para o nível ${alvo}`:"Pegar este nível":"Confirmar","","on")}</div>`;
for(const q of cx.querySelectorAll("[data-dbusca]"))filtrarDD(q);
for(const x of cx.querySelectorAll("[data-rol]"))x.scrollTop=rols[x.dataset.rol]||0;
janela.scrollTop=rol;
if(foco)[...cx.querySelectorAll("[data-fo]")].find(x=>x.dataset.fo===foco)?.focus({preventScroll:true});
}
function filtrarDD(t){
const q=semAc(t.value);rasD.busca[t.dataset.dbusca]=t.value;
for(const s of t.nextElementSibling.querySelectorAll("section")){let v=0;for(const b of s.querySelectorAll(".opcao")){b.hidden=!!q&&!semAc(b.textContent).includes(q);v+=!b.hidden}s.hidden=!v}
}
// marca ou desmarca uma resposta; as que não existem mais somem ao salvar
function responderDD(id,i,liga){
const q=montarDD(rasD.n,edRasc()).qs.find(q=>q.id===id);if(!q)return;
const o=q.l[i]?.n,l=q.v.filter(x=>x!==o);
rasD.r[id]=!o?[]:liga?(q.q===1?[o]:[...l,o].slice(0,q.q)):l;pintarDD();
}
function confirmarDD(){
const {n}=rasD,d=infD(n),K=d.c&&CLASSES_DD[d.c];
if(!noDe(n.id)||ehModelo()||motivosDD(n).length){janela.close();return telaArvore()}
const {qs,g}=montarDD(n,edRasc()),f=qs.find(q=>q.v.length<minimoDD(q)||q.v.some(x=>q.l.find(o=>o.n===x).f?.()));
if(f)return say(`Falta escolher: ${semVerbo(f.t)}.`);
if(n.on&&d.c==="brx"){const x=dependeDD(n,g.inv);if(x)return say(`${x} depende de uma invocação que você está trocando. Troque essa antes.`)}
const ed={r:Object.fromEntries(qs.filter(q=>q.l.length>1&&q.v.length).map(q=>[q.id,q.v]))},rolado=!n.on&&K&&!rasD.ini&&rasD.pv==="r";
if(rasD.ini)ed.ini=true;else if(K)ed.pv=n.on?n.ed?.pv||1:rolado?rnd(K.d):K.d/2+1;
const novoNo=!n.on,subAntes=n.ed?.r?.sub?.[0],sub=ed.r.sub?.[0];
janela.close();
mudarArvore(()=>{
if(novoNo&&K&&semNivel())S.nivel.v=String(totalDD()+1);
if(novoNo){n.ed=ed;n.ef=[...n.ef.filter(e=>!e.op),...efeitosDD(montarDD(n).g)];n.on=true;n.pago=0;ligarEfeitos(n)}
else{n.ed=ed;refazerDD(n)}
// trocar a subclasse refaz os níveis seguintes
if(!novoNo&&sub!==subAntes)nosDD().filter(m=>m.on&&infD(m).c===d.c&&infD(m).l>3).forEach(refazerDD);
});
const pend=!novoNo&&sub!==subAntes?nosDD().find(m=>m.on&&infD(m).c===d.c&&montarDD(m).qs.some(q=>q.v.length<minimoDD(q))):null;
if(rolado)rolou(`PV de ${rotuloDD(n)}: ${ed.pv} (dados: ${ed.pv})`);
else say(pend?`Subclasse trocada. Abra ${rotuloDD(pend)} para refazer as escolhas.`:`${K?rotuloDD(n):nomeDD(n)}: na ficha.`);
if(novoNo)seguirDD(n);
}
function cliqueDD(b,n){
const {a,q,i}=b.dataset;
if(a==="t-dd-usar")return usarArvoreDD();
if(a==="t-dd-troca")return n&&formDD(n);
if(!rasD)return;
if(a==="t-dd-op")return responderDD(q,+i,b.getAttribute("aria-pressed")!=="true");
if(a==="t-dd-tira"){rasD.r[i]=[];return pintarDD()}
if(a==="t-dd-ok")return confirmarDD();
}
document.addEventListener("change",e=>{
const t=e.target;if(!rasD||!t.closest?.("#fdd"))return;
if(t.name==="dpv")rasD.pv=t.value;
else if(t.dataset.dq)t.tagName==="SELECT"?responderDD(t.dataset.dq,t.value===""?-1:+t.value,true):responderDD(t.dataset.dq,+t.dataset.i,t.checked);
});
document.addEventListener("input",e=>{if(e.target.dataset?.dbusca)filtrarDD(e.target)});

// ---------- Vista ----------
// personagem no meio da roda, raios até as classes e nome de cada classe na ponta
function centroDD(){
const a=noDD("esp"),b=noDD("ant");if(!a||!b)return "";
const x=(a.x+b.x)/2,y=(a.y+b.y)/2,f=!ehModelo()&&S.foto.startsWith?.("data:image/")?S.foto:"";
return `<g class="lig">${Object.keys(CLASSES_DD).map(c=>noDD(c+1)).filter(Boolean).map(n=>`<path class="${n.on?"on":"raio"}" d="M${x} ${y}L${n.x} ${n.y}"/>`).join("")}</g>
<g class="centro" transform="translate(${x} ${y})" aria-hidden="true"><circle r="58"/>${f?`<clipPath id="cdd"><circle r="54"/></clipPath><image href="${esc(f)}" x="-54" y="-54" width="108" height="108" preserveAspectRatio="xMidYMid slice" clip-path="url(#cdd)"/>`:`<text y="16">🧙</text>`}</g>
${Object.entries(CLASSES_DD).map(([c,K])=>{const n=noDD(c+20),m=noDD(c+19);return n&&m?`<text class="raio-nome" aria-hidden="true" fill="${K.cor}" x="${n.x+(n.x-m.x)*1.7}" y="${n.y+(n.y-m.y)*1.5+40}">${esc(K.n)}</text>`:""}).join("")}`;
}
const pertoDD=()=>nosDD().filter(n=>{const d=infD(n);return d.tp!=="cl"||d.l===1||n.on||noDD(d.c+(d.l-1))?.on});
function focarDD(){
const s=document.getElementById("arv"),W=s.clientWidth,H=s.clientHeight,l=pertoDD();if(!l.length)return caberArvore();
const m=W<700,topo=m?225:70,pe=m?130:40,xs=l.map(n=>n.x),ys=l.map(n=>n.y),x0=Math.min(...xs)-90,x1=Math.max(...xs)+90,y0=Math.min(...ys)-50,y1=Math.max(...ys)+100;
const k=Math.max(m?.36:.4,Math.min(.95,W/(x1-x0),(H-topo-pe)/(y1-y0)));
Object.assign(vis,{k,x:W/2-(x0+x1)/2*k,y:topo+(H-topo-pe)/2-(y0+y1)/2*k});moverMundo();
}
function seguirDD(n){
const d=infD(n),f=d.tp==="cl"&&noDD(d.c+(d.l+1))||n,s=document.getElementById("arv"),W=s.clientWidth,H=s.clientHeight,px=f.x*vis.k+vis.x,py=f.y*vis.k+vis.y;
if(py<(W<700?250:90)||py>H-150||px<60||px>W-60){vis.x=W/2-f.x*vis.k;vis.y=H*.52-f.y*vis.k;moverMundo()}
}
function usarArvoreDD(){
const o=ar(),novos=arvoreDND().nos.filter(n=>!noDe(n.id));
if(o.nos.length+novos.length>LIMITE_NOS)return say(`A árvore passaria do limite de ${LIMITE_NOS} ramos.`);
mudarArvore(()=>{const dx=o.nos.length?Math.max(...o.nos.map(n=>n.x))+3700:0;o.nos.push(...novos.map(n=>({...n,x:n.x+dx})))});
editando=false;telaArvore();focarDD();
}
const infoDD=()=>{const t=totalDD(),v=nivelFicha(),c=textoClasses(),r=v-t;return `Nível ${v} · ${c?esc(c):"Sem classe"}${r>0?` · ${r} ${r>1?"níveis":"nível"} para escolher`:""}`};
