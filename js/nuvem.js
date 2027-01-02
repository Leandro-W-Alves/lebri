// ---------- Nuvem: login e cópia dos dados na conta (Firebase) ----------
// Cada ficha, modelo, campanha e anotação vira um documento em usuarios/{uid}/itens/{tipo_id},
// com o conteúdo em texto JSON e a hora da edição ("em"). Entre duas versões, vale a mais recente.
const SDK="https://www.gstatic.com/firebasejs/13.5.1/";
const CH_NUVEM="forja-nuvem-v1",COLS={ficha:"fichas",modelo:"modelos",campanha:"campanhas",nota:"notas",criatura:"criaturas",modelocriatura:"modelosCriatura"};
// estado: semconfig, arquivo, carregando, fora, dentro ou erro
let conta={estado:"carregando",user:null,aviso:""};
// meta.itens[chave]={em: versão já sincronizada, sujo: hora da edição ainda não enviada, apagado}
let meta=ler(CH_NUVEM);if(!meta?.itens)meta={itens:{}};
let vistos={},pronto=false,parar=null,envio=null,tMarcar,tEnviar,fb=null;
const gravarMeta=()=>{try{localStorage.setItem(CH_NUVEM,JSON.stringify(meta))}catch(e){}};
const pendentes=()=>Object.values(meta.itens).filter(x=>x.sujo).length;

function textoCampanha(c){
removerDadosMapa(c);
// o jogador recebe o resto do mestre ao conectar
if(c.papel!=="mestre")return JSON.stringify({id:c.id,codigo:c.codigo,nome:c.nome,owlbear:linkOwlbear(c.owlbear),sistema:c.sistema,introducao:c.introducao,mestre:{nome:c.mestre?.nome},foto:c.foto,papel:c.papel,meus:c.meus||[],pid:c.pid||"",privada:!!c.privada,mpub:c.mpub||"",fora:c.fora||""});
// as fichas completas dos jogadores ficam só no navegador do mestre
c={...c,fichas:c.fichas.map(({f,...r})=>r)};
const t=JSON.stringify(c);if(t.length<700000)return t;
return JSON.stringify({...c,fichas:c.fichas.map(f=>({...f,foto:""})),jogadores:c.jogadores.map(j=>({...j,foto:""}))});
}
function locais(){
const r={perfil_eu:JSON.stringify(DB.eu),preferencias_eu:JSON.stringify({colecoes:DB.colecoes,favoritos:DB.favoritos||[],recentes:DB.recentes||[],dadosFav:DB.dadosFav||[],aparencia:DB.aparencia,modoPdf:DB.modoPdf||"pagina"})};
for(const k of ["versoes","lixeira"])for(const x of DB[k]||[])r[k+"_"+x.em+"-"+x.f.id]=JSON.stringify(x);
for(const [tipo,col] of Object.entries(COLS))for(const o of DB[col])r[tipo+"_"+o.id]=tipo==="campanha"?textoCampanha(o):JSON.stringify(o);
return r;
}
// anota o que mudou desde a última conferência
function marcar(){
clearTimeout(tMarcar);if(!meta.uid)return;
const agora=locais();let mudou=false;
const suja=(k,apagado)=>{const it=meta.itens[k]=meta.itens[k]||{};it.sujo=Math.max(Date.now(),(it.em||0)+1);if(apagado)it.apagado=true;else delete it.apagado;mudou=true};
for(const k in agora)if(agora[k]!==vistos[k])suja(k,false);
for(const k in vistos)if(!(k in agora))suja(k,true);
vistos=agora;
if(mudou){gravarMeta();agendar();statusNuvem()}
}
aoSalvar=()=>{if(!meta.uid)return;clearTimeout(tMarcar);tMarcar=setTimeout(marcar,500)};
let quando=0;
// mantém o envio mais próximo já marcado
function agendar(ms=3000){const t=Date.now()+ms;if(tEnviar&&quando<=t)return;clearTimeout(tEnviar);quando=t;tEnviar=setTimeout(()=>{tEnviar=null;enviarNuvem()},ms)}
addEventListener("pagehide",marcar);
document.addEventListener("visibilitychange",()=>{if(document.hidden){marcar();if(pendentes())enviarNuvem()}});
addEventListener("online",()=>{if(pendentes())enviarNuvem()});

function enviarNuvem(){return envio=envio||enviarTudo().finally(()=>{envio=null;statusNuvem()})}
async function enviarTudo(){
if(!conta.user||!pronto)return;
const itens=fb.F.collection(fb.db,"usuarios",conta.user.uid,"itens");let falha=false;const grandes=[];
for(const k of Object.keys(meta.itens)){
const it=meta.itens[k],em=it?.sujo;if(!em)continue;
const novo={tipo:k.slice(0,k.indexOf("_")),json:it.apagado?"":vistos[k]||"",apagado:!!it.apagado,em};
if(new TextEncoder().encode(novo.json).length>950000){grandes.push(k);continue}
try{
const ref=fb.F.doc(itens,k);
const outro=await fb.F.runTransaction(fb.db,async t=>{const s=await t.get(ref);if(s.exists()&&s.data().em>em)return s.data();t.set(ref,novo);return null});
if(outro)receber([[k,outro]]);
else{it.em=em;if(it.sujo===em)delete it.sujo;gravarMeta()}
conta.aviso="";
}catch(e){falha=true;conta.aviso=erroNuvem(e);break}
}
if(falha)return agendar(30000);
if(grandes.length)conta.aviso="Um item é grande demais para a nuvem e ficou só neste navegador.";
// algo mudou durante o envio
if(Object.keys(meta.itens).some(k=>meta.itens[k].sujo&&!grandes.includes(k)))agendar();
}
// troca o conteúdo sem trocar o objeto, para a ficha ou campanha aberta continuar valendo
function trocar(o,novo){for(const k in o)delete o[k];Object.assign(o,novo)}
function aplicar(k,d){
const tipo=k.slice(0,k.indexOf("_")),id=k.slice(k.indexOf("_")+1);
if(tipo==="preferencias"){
if(!d.apagado){const p=JSON.parse(d.json);DB.colecoes=p.colecoes||{};DB.favoritos=lista(p.favoritos).map(String);DB.recentes=lista(p.recentes).map(String);DB.dadosFav=lista(p.dadosFav).map(x=>({exp:txt(x.exp,40),tipo:txt(x.tipo),dt:txt(x.dt)}));if(p.aparencia){DB.aparencia=preferenciasTema(p.aparencia);pintarTema()}DB.modoPdf=p.modoPdf==="rolagem"?"rolagem":"pagina"}
return true
}
if(["lixeira","versoes"].includes(tipo)){
const itens=(DB[tipo]||[]).filter(x=>x.em+"-"+x.f.id!==id);
if(!d.apagado){const x=JSON.parse(d.json);if(!x?.f?.id||!Number.isFinite(x.em))return false;itens.push(x)}
DB[tipo]=itens.sort((a,b)=>b.em-a.em);return true
}
if(tipo==="perfil"){if(!d.apagado){const p=JSON.parse(d.json);DB.eu={id:txt(p.id,40)||DB.eu.id,nome:txt(p.nome,40),foto:img(p.foto),bio:txt(p.bio,400),sistemas:txt(p.sistemas,120)}}return true}
const col=COLS[tipo];if(!col)return false;
const velho=DB[col].find(o=>o.id===id);
if(d.apagado){if(!velho)return false;DB[col]=DB[col].filter(o=>o!==velho);if(rede.id===id)desligar();return true}
let n=JSON.parse(d.json);
if(!["campanha","nota"].includes(tipo))n={...structuredClone(base),...n};
if(tipo==="campanha")n={jogadores:[],fichas:[],meus:[],mundo:"",agenda:[],combate:[],rolagens:[],...(n.papel==="mestre"?{}:velho),...n};
if(tipo==="campanha")removerDadosMapa(n);
if(tipo==="campanha"&&n.papel==="mestre"&&velho)n.fichas=n.fichas.map(f=>({...f,f:velho.fichas.find(x=>x.id===f.id)?.f}));
n.id=id;if(velho)trocar(velho,n);else DB[col].push(n);
return true;
}
function receber(lista){
marcar();let mudou=false;
for(const [k,d] of lista){
const it=meta.itens[k]=meta.itens[k]||{};
if(!(d.em>(it.em||0)))continue;
// item de uma versão mais nova do site: deixa para quando este navegador atualizar
if(!/^(perfil|preferencias|versoes|lixeira)_/.test(k)&&!COLS[k.slice(0,k.indexOf("_"))]){delete meta.itens[k];continue}
if(it.sujo>d.em)continue;
if(it.sujo!==d.em)try{mudou=aplicar(k,d)||mudou}catch(e){console.warn("Item ilegível na nuvem",k,e);continue}
it.em=d.em;delete it.sujo;if(d.apagado)it.apagado=true;else delete it.apagado;
}
vistos=locais();
// Regrava somente campanhas antigas que ainda carregam o tabuleiro na nuvem.
for(const [k,d] of lista)if(k.startsWith("campanha_")&&vistos[k]&&!d.apagado&&!meta.itens[k]?.sujo&&meta.itens[k]?.em===d.em&&/"(?:mapa|nevoa|cenas|area|pos|tokens)":/.test(d.json)){
 try{if(removerDadosMapa(JSON.parse(d.json)))meta.itens[k].sujo=Math.max(Date.now(),d.em+1)}catch{}
}
gravarMeta();
if(mudou){save();redesenhar()}
}
function redesenhar(){
if((pagina==="ficha"||pagina==="arvore")&&!["fichas","modelos","criaturas","modelosCriatura"].some(l=>DB[l].includes(S))){pagina=S.criatura?"bestiario":"personagens";return mostrar()}
if(pagina==="campanha")return atualizar();
const e=document.activeElement;if(e?.closest?.("#app")&&e.matches("input:not([type=file]),textarea,select"))return;
if(pagina==="sistemas"&&sisAba!=="notas")return repintar();
mostrar();
}
// primeiro acesso neste navegador: junta o que já existia aqui com o que está na conta
function associar(user,docs){
const p=docs.find(([k,d])=>k==="perfil_eu"&&!d.apagado);
if(p){const velho=DB.eu.id,id=txt(JSON.parse(p[1].json).id,40);
if(id&&id!==velho)for(const c of DB.campanhas){if(c.papel==="mestre")c.fichas.forEach(f=>{if(f.dono===velho)f.dono=id});else c.pid=c.pid||velho}}
meta={uid:user.uid,email:user.email,itens:{}};vistos=locais();
for(const k in vistos)if(k!=="perfil_eu"||!p)meta.itens[k]={sujo:1};
gravarMeta();
}
async function fotoGoogle(url){
try{const b=await (await fetch(url)).blob(),f=await foto(b,200);if(!DB.eu.foto){DB.eu.foto=f;perfilMudou();if(pagina==="perfil")mostrar()}}catch(e){}
}
async function entrou(user){
parar?.();parar=null;pronto=false;
if(!user){conta={estado:"fora",user:null,aviso:""};return contaMudou()}
if(meta.uid&&meta.uid!==user.uid){
await fb.A.signOut(fb.auth);
return say(`Este navegador ainda guarda dados da conta ${meta.email||"anterior"}. Entre com ela e use Sair antes de trocar.`)}
conta={estado:"dentro",user,aviso:""};contaMudou();
parar=fb.F.onSnapshot(fb.F.collection(fb.db,"usuarios",user.uid,"itens"),{includeMetadataChanges:true},s=>{
if(s.metadata.fromCache)return;
const docs=s.docs.map(d=>[d.id,d.data()]),primeira=!meta.uid;
if(primeira)associar(user,docs);
pronto=true;receber(docs);
if(primeira&&!docs.some(([k])=>k==="perfil_eu")){
if(!DB.eu.nome&&user.displayName){DB.eu.nome=txt(user.displayName,40);perfilMudou()}
if(!DB.eu.foto&&user.photoURL)fotoGoogle(user.photoURL);
}
if(primeira){say("Conta conectada. Seus dados estão sendo salvos na nuvem.");redesenhar()}
if(pendentes())agendar(500);statusNuvem();
},e=>{conta.aviso=erroNuvem(e);statusNuvem()});
}
const contaMudou=()=>{estadoVisual();if(pagina==="perfil"||pagina==="inicio")mostrar()};
function statusNuvem(){const s=document.getElementById("nuvem");if(s)s.textContent=textoNuvem();estadoVisual()}
function textoNuvem(){
if(conta.aviso)return "⚠️ "+conta.aviso;
const n=pendentes();
if(n)return navigator.onLine?`Salvando na nuvem… (${n})`:`Sem internet: ${n} ${n===1?"alteração será enviada":"alterações serão enviadas"} depois.`;
return pronto?"✔ Tudo salvo na nuvem.":"Conectando à nuvem…";
}
function erroNuvem(e){
const c=String(e?.code||"").replace(/^(auth|firestore)\//,"");
return {"invalid-credential":"Email ou senha incorretos.","wrong-password":"Email ou senha incorretos.","user-not-found":"Email ou senha incorretos.","invalid-email":"Esse email não parece válido.","missing-password":"Digite a senha.","email-already-in-use":"Já existe uma conta com esse email. Use Entrar.","weak-password":"A senha precisa ter pelo menos 6 caracteres.","password-does-not-meet-requirements":"A senha é fraca demais para as regras deste site.","too-many-requests":"Muitas tentativas. Espere alguns minutos.","popup-closed-by-user":"A janela do Google foi fechada antes de terminar.","cancelled-popup-request":"A janela do Google foi fechada antes de terminar.","popup-blocked":"O navegador bloqueou a janela do Google. Permita pop-ups e tente de novo.","unauthorized-domain":"Este endereço ainda não foi autorizado no Firebase (Authentication, Configurações, Domínios autorizados).","operation-not-allowed":"Esse tipo de login não está ativado no Firebase.","account-exists-with-different-credential":"Esse email já tem conta com senha. Entre com email e senha.","network-request-failed":"Sem conexão com a internet.","unavailable":"Sem conexão com a nuvem. Tentarei de novo.","permission-denied":"A nuvem recusou o acesso. Confira as regras do Firestore.","resource-exhausted":"O limite gratuito de hoje acabou. As alterações serão enviadas depois.","api-key-not-valid.-please-pass-a-valid-api-key.":"A chave em firebase-config.js não é válida."}[c]||`Algo deu errado (${c||e?.message||"erro desconhecido"}).`;
}
async function ligarNuvem(){
if(!FIREBASE_CONFIG){conta.estado="semconfig";return contaMudou()}
if(!/^https?:$/.test(location.protocol)){conta.estado="arquivo";return contaMudou()}
try{
const [app,A,F]=await Promise.all(["app","auth","firestore"].map(m=>import(`${SDK}firebase-${m}.js`)));
const a=app.initializeApp(FIREBASE_CONFIG);
fb={A,F,auth:A.getAuth(a),db:F.getFirestore(a)};fb.auth.languageCode="pt-BR";
A.onAuthStateChanged(fb.auth,entrou);
}catch(e){console.warn(e);conta.estado="erro";contaMudou()}
}
async function sairConta(){
marcar();
if(!pronto||pendentes()){await Promise.race([enviarNuvem(),new Promise(r=>setTimeout(r,10000))]);if(!pronto||pendentes())return false}
await filaBanco;parar?.();await fb.A.signOut(fb.auth);desligar();
meta={itens:{}};localStorage.removeItem(CH_NUVEM);
// os PDFs não vão para a nuvem, por isso continuam neste navegador
localStorage.setItem("forja-fichas-v2",JSON.stringify({fichas:[],fechado:DB.fechado,pdfs:DB.pdfs,modoPdf:DB.modoPdf}));
if(bancoGrande)await registroBanco("excluir");location.reload();return true;
}
function iniciarEstadoNuvem(){
vistos=locais();
// consta como recebido mas não está aqui (ex.: veio antes de o site conhecer o tipo): busca de novo
for(const [k,it] of Object.entries(meta.itens))if(!it.sujo&&!it.apagado&&!(k in vistos))delete meta.itens[k];
}
