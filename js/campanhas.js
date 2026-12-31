// ---------- Campanhas (conexão direta entre navegadores) ----------
DB.campanhas=DB.campanhas||[];DB.eu=DB.eu||{id:uid()+uid(),nome:""};
let campId=null,campAba="personagens",gaveta=false,verCod=false,rede={peer:null,id:null,conns:[],estado:""};
const camp=()=>DB.campanhas.find(c=>c.id===campId);
const txt=(v,n=60)=>String(v??"").slice(0,n);
const img=v=>typeof v==="string"&&v.startsWith("data:image/")&&v.length<300000?v:"";
const lista=v=>Array.isArray(v)?v.slice(0,100):[];
const limpaFicha=f=>({id:txt(f?.id,30),nome:txt(f?.nome),foto:img(f?.foto),attrs:lista(f?.attrs).map(a=>({n:txt(a?.n,30),v:+a?.v||0})),bars:lista(f?.bars).filter(b=>!b?.oc).map(b=>({n:txt(b?.n,30),v:+b?.v||0,m:+b?.m||0}))});
const novoCodigo=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>"ABCDEFGHJKMNPQRSTUVWXYZ23456789"[n%31]).join("");
const peerId=c=>"forja-camp-"+c;
function foto(file,max=400){return new Promise((ok,no)=>{const i=new Image();i.onerror=no;i.onload=()=>{const c=document.createElement("canvas"),k=Math.min(1,max/Math.max(i.width,i.height));c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL("image/jpeg",.8))};i.src=URL.createObjectURL(file)})}

function desligar(){rede.peer?.destroy();rede={peer:null,id:null,conns:[],estado:""}}
// o que o mestre envia a cada jogador (notas privadas nunca saem daqui)
const visao=(c,pid)=>({t:"estado",nome:c.nome,foto:c.foto,mundo:c.mundo,agenda:c.agenda,combate:c.combate,rolagens:c.rolagens,mestre:{nome:DB.eu.nome,foto:DB.eu.foto},jogadores:c.jogadores.map(j=>({nome:j.nome,foto:j.foto})),fichas:c.fichas.map(({dono,...f})=>({...f,meu:dono===pid}))});
function difundir(c){if(c.papel==="mestre"&&rede.id===c.id)rede.conns.forEach(k=>k.open&&k.send(visao(c,k.pid)))}
function mudou(c){save();difundir(c);atualizar()}
function atualizar(){if(pagina!=="campanha")return;const e=document.activeElement;if(e?.closest?.("#app")&&e.matches("input:not([type=file]),textarea"))return;campanhas()}
function guardarFicha(c,f,dono){const i=c.fichas.findIndex(x=>x.id===f.id);if(i<0)c.fichas.push({...f,dono});else if(c.fichas[i].dono===dono)c.fichas[i]={...f,dono}}
function ligar(c){
if(rede.id===c.id&&rede.peer&&!rede.peer.destroyed&&(c.papel==="mestre"||rede.conns[0]?.open||rede.estado==="Conectando…"))return;
desligar();
if(!window.Peer){rede.estado="Sem conexão: recarregue com internet";return}
rede.id=c.id;rede.estado="Conectando…";
const mestre=c.papel==="mestre",peer=rede.peer=mestre?new Peer(peerId(c.codigo),window.PEER_OPTS):new Peer(window.PEER_OPTS);
const estado=t=>{if(rede.peer!==peer)return;rede.estado=t;atualizar()};
const prazo=mestre?0:setTimeout(()=>estado("Mestre offline ou código errado"),12000);
peer.on("error",e=>estado(e.type==="unavailable-id"?"Campanha já aberta em outra aba":e.type==="peer-unavailable"?"Mestre offline ou código errado":"Sem conexão"));
peer.on("open",()=>{
if(mestre){estado("Online: jogadores podem entrar");return}
const k=peer.connect(peerId(c.codigo),{reliable:true});rede.conns=[k];
k.on("open",()=>k.send({t:"oi",pid:c.pid||DB.eu.id,nome:DB.eu.nome,foto:DB.eu.foto,fichas:minhas(c)}));
k.on("data",d=>{if(d?.t!=="estado")return;clearTimeout(prazo);
Object.assign(c,{nome:txt(d.nome),foto:img(d.foto),mundo:txt(d.mundo,5000),agenda:lista(d.agenda).map(a=>({d:txt(a?.d,10),t:txt(a?.t,200)})),combate:lista(d.combate).map(a=>({n:txt(a?.n),i:+a?.i||0})),rolagens:lista(d.rolagens).map(r=>({q:txt(r?.q),t:txt(r?.t,300)})),jogadores:lista(d.jogadores).map(j=>({nome:txt(j?.nome),foto:img(j?.foto)})),mestre:{nome:txt(d.mestre?.nome),foto:img(d.mestre?.foto)},fichas:lista(d.fichas).map(f=>({...limpaFicha(f),meu:!!f?.meu}))});
rede.estado="Conectado ao mestre";save();atualizar()});
k.on("close",()=>estado("Mestre offline"));
});
if(mestre)peer.on("connection",k=>{
k.on("data",d=>{
if(d?.t==="oi"){k.pid=txt(d.pid,40);if(!k.pid)return;rede.conns.push(k);
const j=c.jogadores.find(j=>j.id===k.pid),nome=txt(d.nome)||"Jogador";if(j)Object.assign(j,{nome,foto:img(d.foto)});else c.jogadores.push({id:k.pid,nome,foto:img(d.foto)});
lista(d.fichas).forEach(f=>guardarFicha(c,limpaFicha(f),k.pid))}
else if(!k.pid)return;
else if(d?.t==="perfil"){const j=c.jogadores.find(j=>j.id===k.pid);if(j)Object.assign(j,{nome:txt(d.nome)||"Jogador",foto:img(d.foto)})}
else if(d?.t==="ficha")guardarFicha(c,limpaFicha(d.ficha),k.pid);
else if(d?.t==="tirar")c.fichas=c.fichas.filter(f=>!(f.id===d.id&&f.dono===k.pid));
else if(d?.t==="rolar")anotar(c,c.jogadores.find(j=>j.id===k.pid)?.nome,txt(d.texto,300));
mudou(c)});
k.on("close",()=>{rede.conns=rede.conns.filter(x=>x!==k);atualizar()});
});
}
const minhas=c=>(c.meus||[]).map(id=>DB.fichas.find(f=>f.id===id)).filter(Boolean).map(limpaFicha);
const enviar=m=>{const k=rede.conns[0];if(k?.open){k.send(m);return true}say("Você está desconectado do mestre.");return false};
function anotar(c,q,t){c.rolagens.unshift({q:txt(q),t});c.rolagens.length=Math.min(50,c.rolagens.length)}
function publicar(c,texto){
if(c.privada){anotar(c,"Só você",texto);save();return atualizar()}
if(c.papel==="mestre"){anotar(c,DB.eu.nome?DB.eu.nome+" (Mestre)":"Mestre",texto);mudou(c)}else enviar({t:"rolar",texto});
}
// nome ou foto do perfil mudou: salva e avisa a campanha conectada
function perfilMudou(){save();const c=DB.campanhas.find(c=>c.id===rede.id);if(!c)return;
if(c.papel==="mestre")difundir(c);else if(rede.conns[0]?.open)rede.conns[0].send({t:"perfil",nome:DB.eu.nome,foto:DB.eu.foto})}
function rolou(texto){say(texto);const c=DB.campanhas.find(c=>c.id===campId&&c.meus?.includes(S.id));if(c)publicar(c,`${S.nome||"Sem nome"}, ${texto}`)}

function cartao(c,f){const pode=c.papel==="mestre"||f.meu;
return `<article class="card"><div class="row">${f.foto?`<img class="face" src="${esc(f.foto)}" alt="">`:`<span class="face">🧙</span>`}<h2 class="grow">${esc(f.nome||"Sem nome")}</h2></div><p class="info">${f.attrs.map(a=>`${esc(a.n)} ${+a.v}`).join(", ")}</p>${f.bars.map(b=>`<div>${esc(b.n)}: ${+b.v}/${+b.m}</div>`).join("")}<div class="row">${DB.fichas.some(x=>x.id===f.id)?bt("c-abrirficha","Abrir ficha",f.id):""}${pode?bt("c-tirar","Remover",f.id):""}</div></article>`}
function campanhas(){
obs.disconnect();menu();const app=document.getElementById("app");app.className="";
if(pagina==="campanhas"){
const botoes=`<div class="row barra">${bt("c-criar","+ Criar campanha","","on")}${bt("c-entrar","Entrar em campanha")}</div>`;
app.innerHTML=`<h1>Campanhas</h1>`+(DB.campanhas.length?botoes+`<div class="lista">${DB.campanhas.map(c=>`<article class="card">${c.foto?`<img class="capa" src="${esc(c.foto)}" alt="">`:""}<h2>${esc(c.nome)}</h2><p class="info">${c.papel==="mestre"?"Mestre":"Jogador"}</p>${bt("c-abrir","Abrir",c.id)}</article>`).join("")}</div>`:`<div class="card vazio"><div class="escudo">🛡️</div><h2>Nenhuma campanha</h2><p class="info">Crie ou entre em uma campanha para começar.</p>${botoes}</div>`);return}
const c=camp();if(!c){pagina="campanhas";return campanhas()}
const m=c.papel==="mestre",abas={personagens:"Personagens",testes:"Testes",combate:"Combate",jogadores:"Jogadores",calendario:"Calendário",mundo:"Sistema e Mundo",...(m&&{escudo:"Escudo do Mestre",area:"Área do Mestre"})};
let h="";
if(campAba==="personagens")h=c.fichas.length?`<div class="lista">${c.fichas.map(f=>cartao(c,f)).join("")}</div>`:`<p class="card vazio">Nenhum personagem na campanha ainda.</p>`;
if(campAba==="testes")h=`<div class="card row barra">${[4,6,8,10,12,20,100].map(d=>bt("c-dado","d"+d,d)).join("")}</div>`;
if(campAba==="combate")h=`<div class="card"><div class="row"><input class="grow" id="cn" placeholder="Nome"><input class="num" id="ci" type="number" placeholder="Inic.">${m?bt("c-ini","Adicionar"):""}</div>${c.combate.map((x,i)=>`<div class="row"><strong>${+x.i}</strong><span class="grow">${esc(x.n)}</span>${m?bt("c-delini","✕",i):""}</div>`).join("")||`<p class="info">Ninguém na ordem de iniciativa.</p>`}</div>`;
if(campAba==="jogadores"){const mes=m?DB.eu:c.mestre||{};h=`<div class="card"><div class="row">${rosto(mes.foto,"🛡️")}<strong>${esc(mes.nome||"Mestre")}</strong><span class="info">Mestre</span></div>${c.jogadores.map(j=>`<div class="row">${rosto(j.foto)}<span>${esc(j.nome)}</span></div>`).join("")||`<p class="info">Nenhum jogador entrou ainda.</p>`}</div>`}
if(campAba==="calendario")h=`<div class="card">${m?`<div class="row"><input type="date" id="ad"><input class="grow" id="at" placeholder="O que vai acontecer">${bt("c-data","Adicionar")}</div>`:""}${c.agenda.map((x,i)=>`<div class="row"><strong>${esc(x.d.split("-").reverse().join("/"))}</strong><span class="grow">${esc(x.t)}</span>${m?bt("c-deldata","✕",i):""}</div>`).join("")||`<p class="info">Nada marcado.</p>`}</div>`;
if(campAba==="mundo")h=`<textarea data-c="mundo" rows="14" ${m?"":"readonly"} placeholder="Sistema usado, regras da casa e informações do mundo">${esc(c.mundo)}</textarea>`;
if(campAba==="escudo"&&m)h=`<div class="card">${c.fichas.map(f=>`<p><strong>${esc(f.nome||"Sem nome")}</strong>: ${f.bars.map(b=>`${esc(b.n)} ${+b.v}/${+b.m}`).join(", ")}</p>`).join("")||`<p class="info">Sem personagens.</p>`}</div>`;
if(campAba==="area"&&m)h=`<textarea data-c="notas" rows="14" placeholder="Anotações secretas, os jogadores não veem">${esc(c.notas)}</textarea>`;
app.innerHTML=`<header>${bt("c-voltar","← Voltar")}<span class="grow info">${esc(rede.id===c.id?rede.estado:"")}</span>${bt("c-add","+ Personagem")}${m?bt("c-convidar","Convidar")+bt("c-editar","Editar"):bt("c-religar","Reconectar")}${bt("c-apagar",m?"Excluir":"Sair")}</header>
<section class="card row">${c.foto?`<img class="capa mini" src="${esc(c.foto)}" alt="">`:`<span class="escudo">🛡️</span>`}<div><h1>${esc(c.nome)}</h1><div class="row">${m?"Mestre":"Jogador"}, ${c.jogadores.length} jogador(es). Código: <strong>${verCod?esc(c.codigo):"••••••••"}</strong>${bt("c-ver",verCod?"Ocultar":"Mostrar")}${bt("c-copiar","Copiar")}</div></div></section>
<div class="row tabs">${Object.entries(abas).map(([k,t])=>bt("c-aba",t,k,campAba===k?"on":"")).join("")}</div>${h}
<section class="card gaveta">${bt("c-gaveta",`🎲 Rolagens ${gaveta?"▾":"▴"}`)}${gaveta?`<div class="row">${bt("c-priv",c.privada?"Minhas rolagens: privadas":"Minhas rolagens: públicas")}${m?bt("c-limpar","Limpar"):""}</div><div class="rols">${c.rolagens.map(r=>`<p><strong>${esc(r.q)}:</strong> ${esc(r.t)}</p>`).join("")||`<p class="info">Nenhuma rolagem ainda.</p>`}</div>`:""}</section>`;
}
function abrirCamp(c){if(campId!==c.id){desligar();verCod=false;campAba="personagens"}campId=c.id;pagina="campanha";ligar(c);
if(c.papel==="mestre"){minhas(c).forEach(f=>guardarFicha(c,f,DB.eu.id));save();difundir(c)}else minhas(c).forEach(f=>rede.conns[0]?.open&&rede.conns[0].send({t:"ficha",ficha:f}));
campanhas()}
function entrarFicha(c,id){c.meus=[...new Set([...(c.meus||[]),id])];const f=limpaFicha(DB.fichas.find(f=>f.id===id));
if(c.papel==="mestre"){guardarFicha(c,f,DB.eu.id);mudou(c)}else{if(!enviar({t:"ficha",ficha:f}))say("A ficha será enviada quando reconectar.");save()}}
function campClick(b){
const {a,i}=b.dataset,c=camp(),val=id=>document.getElementById(id)?.value.trim()||"";
if(a==="c-criar"||a==="c-editar"){const e=a==="c-editar";return modal(`<h2>${e?"Editar":"Criar"} campanha</h2><p>Nome<input class="largo" id="mn" maxlength="60" placeholder="Nome da campanha" value="${e?esc(c.nome):""}"></p><p>Foto (opcional)<input class="largo" type="file" id="mf" accept="image/*"></p>${bt(e?"c-salvar":"c-nova",e?"Salvar":"Criar campanha","","on")}`)}
if(a==="c-entrar")return modal(`<h2>Entrar em campanha</h2><p>Código<input class="largo" id="mc" maxlength="8" autocomplete="off"></p><p>Seu nome<input class="largo" id="mj" maxlength="40" value="${esc(DB.eu.nome)}"></p>${bt("c-ok","Entrar","","on")}`);
if(a==="c-nova"||a==="c-salvar"){const nome=val("mn"),f=document.getElementById("mf").files[0];if(!nome){document.getElementById("mn").focus();return say("Dê um nome à campanha.")}
return (f?foto(f):Promise.resolve(null)).then(img=>{janela.close();
if(a==="c-salvar"){c.nome=nome;if(img)c.foto=img;return mudou(c)}
const n={id:uid(),codigo:novoCodigo(),nome,foto:img||"",papel:"mestre",jogadores:[],fichas:[],meus:[],mundo:"",notas:"",agenda:[],combate:[],rolagens:[]};DB.campanhas.push(n);save();abrirCamp(n)}).catch(()=>say("Não consegui ler essa imagem."))}
if(a==="c-ok"){const codigo=val("mc").toUpperCase();if(!/^[A-Z2-9]{8}$/.test(codigo))return say("O código tem 8 letras e números.");
DB.eu.nome=val("mj")||"Jogador";janela.close();let n=DB.campanhas.find(x=>x.codigo===codigo);
if(!n){n={id:uid(),codigo,nome:"Campanha "+codigo,foto:"",papel:"jogador",jogadores:[],fichas:[],meus:[],mundo:"",agenda:[],combate:[],rolagens:[]};DB.campanhas.push(n)}save();return abrirCamp(n)}
if(a==="c-abrir")return abrirCamp(DB.campanhas.find(x=>x.id===i));
if(a==="c-add")return modal(`<h2>Adicionar personagem</h2>${DB.fichas.map(f=>`<p>${bt("c-por",esc(f.nome||"Sem nome"),f.id,"largo")}</p>`).join("")}<p>${bt("c-por","+ Criar ficha nova","","on largo")}</p>`);
if(a==="c-por"){janela.close();if(!i)return janelaFicha(c);entrarFicha(c,i);campAba="personagens";return campanhas()}
if(a==="c-abrirficha")return abrir(DB.fichas.find(f=>f.id===i));
if(a==="c-aba")campAba=i;
if(a==="c-ver")verCod=!verCod;
if(a==="c-copiar"||a==="c-convidar"){const t=a==="c-copiar"?c.codigo:`Entre na minha campanha na Forja de Fichas com o código ${c.codigo}: ${location.href}`;return navigator.clipboard?.writeText(t).then(()=>say("Copiado."),()=>say("Código: "+c.codigo))}
if(a==="c-gaveta")gaveta=!gaveta;
if(a==="c-priv"){c.privada=!c.privada;save()}
if(a==="c-dado"){const t=`d${+i}: ${rnd(+i)}`;say(t);gaveta=true;publicar(c,t)}
if(a==="c-voltar")pagina="campanhas";
if(a==="c-religar"){desligar();ligar(c)}
if(a==="c-ini"&&val("cn")){c.combate.push({n:val("cn"),i:+val("ci")||0});c.combate.sort((x,y)=>y.i-x.i);mudou(c)}
if(a==="c-data"&&val("at")){c.agenda.push({d:val("ad"),t:val("at")});c.agenda.sort((x,y)=>x.d.localeCompare(y.d));mudou(c)}
if(a==="c-delini"){c.combate.splice(+i,1);mudou(c)}
if(a==="c-deldata"){c.agenda.splice(+i,1);mudou(c)}
if(a==="c-limpar"){c.rolagens=[];mudou(c)}
if(a==="c-tirar"){c.meus=(c.meus||[]).filter(x=>x!==i);if(c.papel==="mestre"){c.fichas=c.fichas.filter(f=>f.id!==i);mudou(c)}else if(enviar({t:"tirar",id:i}))save()}
if(a==="c-apagar"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Confirmar?";return}desligar();DB.campanhas=DB.campanhas.filter(x=>x!==c);save();pagina="campanhas"}
campanhas();
}
document.addEventListener("input",e=>{const k=e.target.dataset.c,c=camp();if(!k||c?.papel!=="mestre")return;c[k]=e.target.value;save();difundir(c)});
