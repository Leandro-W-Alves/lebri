// ---------- Campanhas (conexão direta entre navegadores) ----------
DB.campanhas=DB.campanhas||[];DB.eu=DB.eu||{id:uid()+uid(),nome:""};
let campId=null,campAba="personagens",gaveta=false,verCod=false;
const camp=()=>DB.campanhas.find(c=>c.id===campId);
const txt=(v,n=60)=>String(v??"").slice(0,n);
const img=v=>typeof v==="string"&&v.length<300000&&/^data:image\/(jpeg|png|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(v)?v:"";
const lista=v=>Array.isArray(v)?v.slice(0,100):[];
const limpaFicha=f=>({id:txt(f?.id,30),nome:txt(f?.nome),foto:img(f?.foto),attrs:lista(f?.attrs).map(a=>({n:txt(a?.n,30),v:+a?.v||0})),bars:lista(f?.bars).filter(b=>!b?.oc).map(b=>({n:txt(b?.n,30),v:+b?.v||0,m:+b?.m||0}))});
const novoCodigo=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>"ABCDEFGHJKMNPQRSTUVWXYZ23456789"[n%31]).join("");
const peerId=c=>"forja-camp-"+c;
function foto(file,max=400){return new Promise((ok,no)=>{const i=new Image();i.onerror=no;i.onload=()=>{const c=document.createElement("canvas"),k=Math.min(1,max/Math.max(i.width,i.height));c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL("image/jpeg",.8))};i.src=URL.createObjectURL(file)})}

function mudou(c){save();difundir(c);atualizar()}
function atualizar(){pintarChip();if(pagina!=="campanha")return;const e=document.activeElement;if(e?.closest?.("#app")&&e.matches("input:not([type=file]),textarea,select")){pintarPainel();return}campanhas()}
const enviar=m=>{if(envia(rede.conns[0],m))return true;say("Você está desconectado do mestre.");return false};
function anotar(c,q,t){c.rolagens.unshift({q:txt(q),t});c.rolagens.length=Math.min(50,c.rolagens.length)}
function publicar(c,texto){
if(c.privada){(c.locais??=[]).unshift({q:"Só você",t:texto});c.locais.length=Math.min(c.locais.length,50);save();return atualizar()}
if(c.papel==="mestre"){anotar(c,DB.eu.nome?DB.eu.nome+" (Mestre)":"Mestre",texto);mudou(c)}else enviar({t:"rolar",texto});
}
// nome ou foto do perfil mudou: salva e avisa a campanha conectada
function perfilMudou(){save();const c=DB.campanhas.find(c=>c.id===rede.id);if(!c)return;
if(c.papel==="mestre")difundir(c);else envia(rede.conns[0],{t:"perfil",nome:DB.eu.nome,foto:DB.eu.foto||""})}
function rolou(texto){say(texto);efeitoRolagem();const c=DB.campanhas.find(c=>c.id===campId&&c.meus?.includes(S.id));if(c)publicar(c,`${S.nome||"Sem nome"}, ${texto}`)}

function campanhas(){
obs.disconnect();menu();pintarPainel();const app=document.getElementById("app");app.className="";
if(pagina==="campanhas"){
const botoes=`<div class="row barra">${bt("c-criar","+ Criar campanha","","on")}${bt("c-entrar","Entrar em campanha")}</div>`;
app.innerHTML=`<h1>Campanhas</h1>`+(DB.campanhas.length?botoes+`<div class="lista">${DB.campanhas.map(c=>`<article class="card">${c.foto?`<img class="capa" src="${esc(c.foto)}" alt="">`:""}<h2>${esc(c.nome)}</h2><p class="info">${c.papel==="mestre"?"Mestre":"Jogador"}</p>${bt("c-abrir","Abrir",c.id)}</article>`).join("")}</div>`:`<div class="card vazio"><div class="escudo">🛡️</div><h2>Nenhuma campanha</h2><p class="info">Crie ou entre em uma campanha para começar.</p>${botoes}</div>`);return}
const c=camp();if(!c){pagina="campanhas";return campanhas()}
const m=c.papel==="mestre",abas={personagens:"Personagens",testes:"Testes",combate:"Combate",mesa:"Mapa",quadro:"Mural",jogadores:"Jogadores",calendario:"Calendário",mundo:"Sistema e Mundo",...(m&&{escudo:"Escudo do Mestre",area:"Área do Mestre"})};
let h="";
if(campAba==="personagens")h=(!m&&!c.meus?.length?`<div class="card row"><span class="grow">Escolha com qual personagem você vai jogar.</span>${bt("c-add","+ Adicionar meu personagem","","on")}</div>`:"")+(c.fichas.length?`<div class="lista">${c.fichas.map(f=>cartao(c,f)).join("")}</div>`:`<p class="card vazio">Nenhum personagem na campanha ainda.</p>`);
if(campAba==="testes")h=painelDados(c)+`<div class="card row barra">${[4,6,8,10,12,20,100].map(d=>bt("c-dado","d"+d,d)).join("")}</div>`;
if(["mesa","combate","quadro"].includes(campAba)||(m&&campAba==="escudo"))h=painelMesa(c,m,campAba);
if(campAba==="jogadores")h=painelJogadores(c,m);
if(campAba==="calendario")h=`<div class="card">${m?`<div class="row"><input type="date" id="ad"><input class="grow" id="at" placeholder="O que vai acontecer">${bt("c-data","Adicionar")}</div>`:""}${c.agenda.map((x,i)=>`<div class="row"><strong>${esc(x.d.split("-").reverse().join("/"))}</strong><span class="grow">${esc(x.t)}</span>${m?bt("c-deldata","✕",i):""}</div>`).join("")||`<p class="info">Nada marcado.</p>`}</div>`;
if(campAba==="mundo")h=`<textarea data-c="mundo" rows="14" ${m?"":"readonly"} placeholder="Sistema usado, regras da casa e informações do mundo">${esc(c.mundo)}</textarea>`;

if(campAba==="area"&&m)h=`<textarea data-c="notas" rows="14" placeholder="Anotações secretas, os jogadores não veem">${esc(c.notas)}</textarea>`;
app.innerHTML=`<header>${bt("c-voltar","← Voltar")}<span class="grow info">${esc(rede.id===c.id?rede.estado:"")}</span>${bt("c-add","+ Personagem")}${m?bt("c-convidar","Convidar por link","","on")+bt("c-editar","Editar"):bt("c-religar","Reconectar")}${bt("c-apagar",m?"Excluir":"Sair")}</header>
<section class="card row">${c.foto?`<img class="capa mini" src="${esc(c.foto)}" alt="">`:`<span class="escudo">${icone("campanhas")}</span>`}<div><h1>${esc(c.nome)}</h1><div class="row">${m?"Mestre":"Jogador"}, ${c.jogadores.length} ${c.jogadores.length===1?"jogador":"jogadores"}. Código: <strong>${verCod?esc(c.codigo):"••••••••"}</strong>${bt("c-ver",verCod?"Ocultar":"Mostrar")}${bt("c-copiar","Copiar")}</div></div></section>
<div class="row tabs">${Object.entries(abas).map(([k,t])=>bt("c-aba",t,k,campAba===k?"on":"")).join("")}</div>${h}
<section class="card gaveta">${bt("c-gaveta",`${icone("dado")} Rolagens ${gaveta?"▾":"▴"}`)}${gaveta?`<div class="row">${bt("c-priv",c.privada?"Minhas rolagens: privadas":"Minhas rolagens: públicas")}${m?bt("c-limpar","Limpar"):""}</div><div class="rols">${[...(c.locais||[]),...c.rolagens].map(r=>`<p><strong>${esc(r.q)}:</strong> ${esc(r.t)}</p>`).join("")||`<p class="info">Nenhuma rolagem ainda.</p>`}</div>`:""}</section>`;
}
function abrirCamp(c){if(campId!==c.id){limparSons();tokenMesa=0;ferramentaMesa="mover";verCod=false;campAba="personagens"}campId=c.id;pagina="campanha";ligar(c);enviarFichas();mostrar()}
function entrarFicha(c,id){const f=DB.fichas.find(f=>f.id===id);c.meus=[...new Set([...(c.meus||[]),id])];
if(c.papel==="mestre"){guardarPropria(c,f);return mudou(c)}
save();rede.enviado.delete(id);const p=rede.conns[0]?.open&&pacoteFicha(f);if(!p||!enviar({t:"ficha",nova:true,...p}))say("A ficha será enviada quando reconectar.")}
function campClick(b){
const {a,i}=b.dataset,c=camp(),val=id=>document.getElementById(id)?.value.trim()||"";
if(a==="c-criar"||a==="c-editar"){const e=a==="c-editar";return modal(`<h2>${e?"Editar":"Criar"} campanha</h2><p>Nome<input class="largo" id="mn" maxlength="60" placeholder="Nome da campanha" value="${e?esc(c.nome):""}"></p><p>Foto (opcional)<input class="largo" type="file" id="mf" accept="image/*"></p>${bt(e?"c-salvar":"c-nova",e?"Salvar":"Criar campanha","","on")}`)}
if(a==="c-entrar")return modal(`<h2>Entrar em campanha</h2><p>Código ou link de convite<input class="largo" id="mc" maxlength="500" autocomplete="off"></p><p>Seu nome<input class="largo" id="mj" maxlength="40" value="${esc(DB.eu.nome)}"></p>${bt("c-ok","Entrar","","on")}`);
if(a==="c-nova"||a==="c-salvar"){const nome=val("mn"),f=document.getElementById("mf").files[0];if(!nome){document.getElementById("mn").focus();return say("Dê um nome à campanha.")}
return (f?editarFoto(f):Promise.resolve(null)).then(img=>{if(f&&!img)return;janela.close();
if(a==="c-salvar"){c.nome=nome;if(img)c.foto=img;return mudou(c)}
const n={id:uid(),codigo:novoCodigo(),nome,foto:img||"",papel:"mestre",jogadores:[],fichas:[],meus:[],mundo:"",notas:"",agenda:[],combate:[],rolagens:[]};DB.campanhas.push(n);save();abrirCamp(n)}).catch(()=>say("Não consegui ler essa imagem."))}
if(a==="c-ok"){const {codigo,marca}=lerConvite(val("mc"));if(!/^[A-Z2-9]{8}$/.test(codigo))return say("O código tem 8 letras e números.");
DB.eu.nome=val("mj")||"Jogador";janela.close();let n=DB.campanhas.find(x=>x.codigo===codigo);
if(!n){n={id:uid(),codigo,nome:"Campanha "+codigo,foto:"",papel:"jogador",jogadores:[],fichas:[],meus:[],mundo:"",agenda:[],combate:[],rolagens:[]};DB.campanhas.push(n)}
delete n.fora;if(!n.mpub&&marca)n.marca=marca;if(rede.id===n.id)desligar();save();return abrirCamp(n)}
if(a==="c-abrir")return abrirCamp(DB.campanhas.find(x=>x.id===i));
if(a==="c-add")return modal(`<h2>Adicionar personagem</h2>${DB.fichas.map(f=>`<p>${bt("c-por",esc(f.nome||"Sem nome"),f.id,"largo")}</p>`).join("")}<p>${bt("c-por","+ Criar personagem","","on largo")}</p>`);
if(a==="c-por"){janela.close();if(!i)return janelaFicha(c);entrarFicha(c,i);campAba="personagens";return campanhas()}
if(a==="c-abrirficha")return abrir(DB.fichas.find(f=>f.id===i));
if(a==="c-aba")campAba=i;
if(a==="c-ver")verCod=!verCod;
if(a==="c-convidar")return mostrarConvite(c);
if(a==="c-copiar")return navigator.clipboard?.writeText(c.codigo).then(()=>say("Código copiado."),()=>say(c.codigo))||say(c.codigo);
if(a==="c-gaveta")gaveta=!gaveta;
if(a==="c-priv"){c.privada=!c.privada;save()}
if(a==="c-dado"){const t=`d${+i}: ${rnd(+i)}`;say(t);gaveta=true;publicar(c,t)}
if(a==="c-voltar"){limparSons();pagina="campanhas"}
if(a==="c-religar"){delete c.fora;desligar();ligar(c)}

if(a==="c-data"&&val("at")){c.agenda.push({d:val("ad"),t:val("at")});c.agenda.sort((x,y)=>x.d.localeCompare(y.d));mudou(c)}

if(a==="c-deldata"){c.agenda.splice(+i,1);mudou(c)}
if(a==="c-limpar"){c.locais=[];c.rolagens=[];mudou(c)}
if(a==="c-tirar"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Confirmar?";return}desvincular(c,i)}
if(a==="c-apagar"){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Confirmar?";return}desligar();DB.campanhas=DB.campanhas.filter(x=>x!==c);save();pagina="campanhas"}
campanhas();
}
document.addEventListener("input",e=>{const k=e.target.dataset.c,c=camp();if(!k||c?.papel!=="mestre")return;c[k]=e.target.value;save();difundir(c)});
