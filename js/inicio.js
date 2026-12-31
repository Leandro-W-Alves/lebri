// Tela inicial: um cartão para cada área do MENU (app.js)
function inicio(){
const qtd=(n,um,varios)=>n?`${n} ${n===1?um:varios}`:"";
const info={
personagens:qtd(DB.fichas.length,"ficha","fichas")||"Nenhuma ficha ainda",
campanhas:qtd(DB.campanhas.length,"campanha","campanhas")||"Nenhuma campanha ainda",
sistemas:qtd(DB.pdfs.length,"PDF","PDFs")||"Nenhum PDF ainda",
bestiario:qtd(DB.criaturas.length,"criatura","criaturas")||"Nenhuma criatura ainda",
perfil:esc(DB.eu.nome||(conta.user?conta.user.email:"")||"Nome, foto e conta")};
const portas=Object.entries(MENU).filter(([k])=>k!=="inicio");
document.getElementById("app").innerHTML=`<div class="inicio"><h1>Forja de Fichas</h1><p>O que vamos fazer hoje?</p><div class="portas">${portas.map(([k,[i,t]])=>`<button class="porta" data-a="nav" data-v="${k}"><span class="simbolo" aria-hidden="true">${i}</span><strong>${t}</strong><small>${info[k]}</small></button>`).join("")}</div></div>`;
}
