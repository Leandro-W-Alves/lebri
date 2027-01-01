// Transformações (uma ativa por vez), passivas (liga/desliga) e habilidades com custo e rolagem
// transf e passivas: {n,t,ef:[efeitos],on,ap:[aplicados],k}; os efeitos são os mesmos da árvore. habs: {n,t,cu:{b:barra,q:custo,r:rolagem}}
const TIPOS_ATIVOS=["attr","skill","skd","bar","temp","def","nbar","arma","dano"];
const LIMITE_EF={transf:12,passivas:2};
// em Oblívio a aba "transf" é a Companhia: só mostra a chave se já houver bônus
const podeLigar=(l,x)=>!!LIMITE_EF[l]&&!S.criatura&&(l==="passivas"||!ehObl()||!!x.ef?.length);
const efAtivos=()=>[...S.transf,...S.passivas].filter(x=>x.on).flatMap(x=>x.ap||[]);
const bonusAtivo=(tp,alvo)=>efAtivos().filter(e=>e.tp===tp&&e.alvo===alvo).reduce((t,e)=>t+e.v,0);
const atrBase=a=>(+a?.v||0)-(a?bonusAtivo("attr",a.n):0);

const comoRamo=x=>({id:x.k,n:x.n,cor:"#17a589",ef:x.ef||[],ap:x.ap||[]});
function ligarAtivo(l,x){
if(l==="transf")S.transf.forEach(desligarAtivo);
x.k=x.k||"k"+uid();const r=comoRamo(x);ligarEfeitos(r);x.ap=r.ap;x.on=true;
}
function desligarAtivo(x){if(!x.on)return;desligarEfeitos(comoRamo(x));delete x.ap;delete x.on}

// copia só o que é conhecido; vivo=true mantém o que está ligado (importar uma ficha inteira)
function limpaTextos(l,v,vivo=false){
let transf=false;
return (Array.isArray(v)?v.slice(0,500):[]).map(x=>{
const r={n:txt(x?.n,130),t:txt(x?.t,20000)},c=x?.cu;
if(vivo&&/^n[a-z0-9]{1,30}$/.test(x?.no))r.no=x.no;
if(l==="habs"&&c&&typeof c==="object")r.cu={b:txt(c.b),q:preso(c.q,0,9999),r:txt(c.r,40)};
if(l==='passivas'&&x?.regra){r.regra={b:txt(x.regra.b),c:limitarMesa(x.regra.c),t:limitarMesa(x.regra.t,99)||1};if(vivo)r.restante=limitarMesa(x.restante,99)||r.regra.t}
if(LIMITE_EF[l]){
const ef=limpaEfeitos(x?.ef).filter(e=>TIPOS_ATIVOS.includes(e.tp)).slice(0,LIMITE_EF[l]);if(ef.length)r.ef=ef;
if(vivo&&x?.on===true&&!(l==="transf"&&transf)){transf=true;r.on=true;r.k=/^k[a-z0-9]{1,30}$/.test(x.k)?x.k:"k"+uid();r.ap=limpaEfeitos(x.ap)}
}
return r});
}

// ---------- Na ficha ----------
function chaveAtivo(l,x,i){
if(!podeLigar(l,x)||ehModelo())return "";
const nome=esc(x.n||"Sem nome");
return l==="transf"?`<button data-a="x-liga" data-i="${l}.${i}" class="${x.on?"on":""}" aria-pressed="${!!x.on}" aria-label="${x.on?"Desativar":"Ativar"} ${nome}">${x.on?"✓ Ativa":"Ativar"}</button>`
:`<button data-a="x-liga" data-i="${l}.${i}" class="chave${x.on?" on":""}" role="switch" aria-checked="${!!x.on}" aria-label="${nome}" title="${x.on?"Desligar":"Ligar"}"></button>`;
}
function rodapeAtivo(l,x,i){
if(l==="habs"){const c=x.cu,p=c&&[c.q&&c.b?`${c.q} ${c.b}`:"",c.r].filter(Boolean).join(" · ");
return `<div class="row sub">${c&&!ehModelo()?`<button data-a="x-usa" data-i="${l}.${i}">🎲 Usar${p?" · "+esc(p):""}</button>`:p?`<span class="dica">${esc(p)}</span>`:""}${bt("x-cu","⚙ Custo e rolagem",l+"."+i,"ed")}</div>`}
if(!podeLigar(l,x))return "";
return `<div class="row sub"><span class="dica grow">${x.ef?.length?esc(x.ef.map(textoEfeito).join(" · ")):"Sem bônus definido."}</span>${bt("x-ef","⚙ Bônus",l+"."+i,"ed")}</div>`;
}
// termos somados: 2d6+1d4+3
function rolarFormula(f){
f=String(f).toLowerCase().replace(/\s/g,"");
if(!/^[+-]?(\d{0,2}d[1-9]\d{0,3}|\d{1,5})([+-](\d{0,2}d[1-9]\d{0,3}|\d{1,5}))*$/.test(f))return null;
let total=0;const dados=[];
for(const [,s,t] of f.matchAll(/([+-]?)(\d*d\d+|\d+)/g)){
let v=+t;if(t.includes("d")){const [q,x]=t.split("d"),r=Array.from({length:q===""?1:+q},()=>rnd(+x));dados.push(...r);v=r.reduce((a,b)=>a+b,0)}
total+=s==="-"?-v:v}
return {total,dados};
}

let editado=null;
function acaoAtivos(b){
const {a}=b.dataset,[l,i]=(b.dataset.i||"").split("."),x=l&&S[l]?.[+i];
if(a==="x-ef-ok"||a==="x-cu-ok"){
const {l,x}=editado;if(!S[l].includes(x)){janela.close();return say("A ficha mudou. Abra de novo para editar.")}
if(a==="x-ef-ok"){
const on=x.on;desligarAtivo(x);x.ef=rasc.ef.slice(0,LIMITE_EF[l]);if(!x.ef.length)delete x.ef;if(on)ligarAtivo(l,x);
}else{
const v=id=>document.getElementById(id).value.trim(),c={b:v("cb"),q:preso(v("cq"),0,9999),r:v("cr")};
if(c.r&&!rolarFormula(c.r)){document.getElementById("cr").focus();return say("Escreva a rolagem assim: 2d6+3")}
if(c.q&&!c.b)return say("Escolha de qual recurso sai o custo.");
if(!c.q)c.b="";if(c.q||c.r)x.cu=c;else delete x.cu;
}
janela.close();save();return render();
}
if(!x)return;
if(a==="x-liga"){
if(ehModelo())return;
if(!x.on&&x.regra&&!pagarRegra(x))return;
const outra=l==="transf"&&!x.on&&S.transf.find(o=>o.on);
x.on?desligarAtivo(x):ligarAtivo(l,x);
const sem=x.on?(x.ef||[]).length-x.ap.length:0;save();render();
if(x.regra&&janela.open)painelRegras();
if(outra||sem)say([outra&&`${outra.n||"A outra transformação"} foi desativada: só uma fica ativa por vez.`,sem&&`${sem} bônus sem alvo na ficha. Confira em ⚙ Bônus.`].filter(Boolean).join(" "));
return;
}
if(a==="x-usa"){
const c=x.cu;if(!c)return;
const r=c.q&&c.b?S.bars.find(r=>r.n===c.b&&!r.oc):null,d=c.r?rolarFormula(c.r):null;
if(c.q&&!r)return say(`O recurso ${c.b} não existe mais na ficha. Ajuste em ⚙ Custo e rolagem.`);
if(r&&r.v<c.q)return say(`${r.n} insuficiente: custa ${c.q}, você tem ${r.v}.`);
if(c.r&&!d)return say("Rolagem inválida. Ajuste em ⚙ Custo e rolagem.");
if(r)r.v-=c.q;
save();render();
const gasto=r?`gastou ${c.q} de ${r.n}`:"";
return rolou(`${x.n||"Habilidade"}: ${d?`${d.total} (${[d.dados.length?`dados: ${d.dados.join(", ")}`:"",gasto].filter(Boolean).join("; ")||"valor fixo"})`:gasto||"usada"}`);
}
editado={l,x};
if(a==="x-ef"){
const m=LIMITE_EF[l];rasc={ef:structuredClone(x.ef||[]),so:TIPOS_ATIVOS,max:m};
modal(`<div class="ramo"><h2>${esc(x.n||"Sem nome")}</h2><p>${l==="transf"?"O que muda enquanto a transformação está ativa. Só uma fica ativa por vez.":`O que muda enquanto está ligada: até ${m} bônus em cada passiva.`} Use valor negativo para penalidade.</p><div id="ref"></div><p>${bt("t-ef-mais","+ Bônus")}</p>${bt("x-ef-ok","Salvar","","on")}</div>`);
return pintarEf();
}
if(a==="x-cu"){
const c=x.cu||{b:"",q:0,r:""},bs=S.bars.filter(r=>!r.pe&&!r.oc).map(r=>r.n);if(c.b&&!bs.includes(c.b))bs.push(c.b);
modal(`<div class="ramo"><h2>${esc(x.n||"Habilidade")}</h2><p>O botão Usar desconta o custo e rola os dados. O efeito no alvo continua com você.</p><div class="row"><label>Custo <input class="num" type="number" id="cq" min="0" value="${c.q}"></label><label>de <select id="cb"><option value="">Nenhum recurso</option>${bs.map(n=>`<option value="${esc(n)}" ${n===c.b?"selected":""}>${esc(n)}</option>`).join("")}</select></label></div><p>Rolagem<input class="largo" id="cr" maxlength="40" value="${esc(c.r)}" placeholder="Ex.: 2d6+3 (deixe vazio se não rola nada)"></p>${bt("x-cu-ok","Salvar","","on")}</div>`);
}
}
