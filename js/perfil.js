// Meu perfil: nome, foto e conta
DB.eu.foto=img(DB.eu.foto);
const rosto=(f,vazio=icone("perfil"))=>img(f)?`<img class="face" src="${esc(f)}" alt="">`:`<span class="face">${vazio}</span>`;
function perfil(){
const {estado,user}=conta;let c;
if(estado==="dentro")c=`<h2>Conta</h2><p>Você entrou como <strong>${esc(user.email||"conta Google")}</strong>.</p><p class="info" id="nuvem" role="status">${esc(textoNuvem())}</p><p class="dica">Fichas, criaturas, modelos, campanhas, anotações, versões, lixeira e favoritos são sincronizados. Os PDFs ficam só neste navegador.</p><div class="row">${bt("p-sync","Sincronizar agora","","on")}${!user.emailVerified?bt("p-verificar","Verificar e-mail"):""}${bt("p-sair","Sair da conta")}</div>`;
else if(estado==="fora")c=`<h2>Entrar ou criar conta</h2>${meta.uid?`<p>Sua sessão terminou. Entre de novo como <strong>${esc(meta.email)}</strong> para continuar salvando na nuvem.</p>`:`<p class="dica">Com uma conta, suas fichas, criaturas, modelos, campanhas e anotações ficam salvos e aparecem em qualquer aparelho. O que já está neste navegador vai junto.</p>`}
<form id="entrar"><p><label>E-mail<input class="largo" id="pe" type="email" autocomplete="email" required value="${esc(meta.email)}"></label></p><p><label>Senha<input class="largo" id="ps" type="password" autocomplete="current-password" minlength="6" required></label></p><label><input id="mostrarSenha" type="checkbox"> Mostrar senha</label><p id="confirmaSenha" hidden>Confirmar senha<input type="password" id="ps2" class="largo" autocomplete="new-password"></p><div class="row"><button class="on">Entrar</button>${bt("p-criar","Criar conta")}${bt("p-esqueci","Esqueci a senha")}</div></form><p>ou</p>${bt("p-google","Continuar com o Google")}`;
else c=`<h2>Conta</h2><p class="info">${{semconfig:"O login ainda não foi configurado neste site. Por enquanto, tudo fica salvo só neste navegador.",arquivo:"O login só funciona no endereço publicado do site, não ao abrir o arquivo do computador.",carregando:"Carregando…",erro:"Não consegui carregar o login. Verifique sua internet e recarregue."}[estado]}</p>`;
document.getElementById("app").innerHTML=`<h1>Meu perfil</h1>${painelTemas()}<div class="contas"><section class="card perfil acesso">${c}</section><div><section class="card perfil"><div class="row">${rosto(DB.eu.foto)}<div class="grow"><label>Nome<input class="largo" id="pn" maxlength="40" value="${esc(DB.eu.nome)}" placeholder="Como os outros vão ver você"></label></div></div><div class="row"><label class="btn">${DB.eu.foto?"Trocar foto":"Adicionar foto"}<input type="file" accept="image/*" id="pf" hidden></label>${DB.eu.foto?bt("p-semfoto","Remover foto"):""}</div><p class="dica">Seu nome e sua foto aparecem para os outros nas campanhas.</p></section>${cartaoPerfil()}</div></div>`;
}
async function perfilClick(b,a=b.dataset.a){
if(a==="p-sync"){marcar();b.disabled=true;try{await enviarNuvem();say(textoNuvem())}finally{b.disabled=false}return}
if(a==="p-verificar"){b.disabled=true;try{await fb.A.sendEmailVerification(conta.user);say("Confira a caixa de entrada para verificar seu e-mail.")}catch(e){say(erroNuvem(e));b.disabled=false}return}
if(a==="p-semfoto"){DB.eu.foto="";perfilMudou();return perfil()}
if(a==="p-sair"){
if(!pronto){if(!meta.uid){await fb.A.signOut(fb.auth);return}return say("Aguarde a leitura da conta antes de sair. Exporte uma cópia na Oficina se estiver offline.")}
b.disabled=true;b.textContent="Salvando…";
if(!await sairConta()&&b.isConnected){b.disabled=false;b.textContent="Tentar sair novamente";say("Nem tudo foi salvo na nuvem ainda. Verifique a internet antes de sair.")}
return}
const repetir=document.getElementById("confirmaSenha");
if(a==="p-criar"&&repetir.hidden){repetir.hidden=false;document.getElementById("ps").autocomplete="new-password";document.getElementById("ps2").focus();b.textContent="Confirmar cadastro";return}
if(a==="p-entrar"&&!repetir.hidden){repetir.hidden=true;document.querySelector('[data-a="p-criar"]').textContent="Criar conta";document.getElementById("ps").autocomplete="current-password";return say("Modo de entrada. Confira seus dados e clique em Entrar.")}
if(a==="p-criar"&&document.getElementById("ps").value!==document.getElementById("ps2").value)return say("As senhas precisam ser iguais.");
if(a==="p-criar"&&!document.getElementById("entrar").reportValidity())return;
const email=document.getElementById("pe").value.trim(),senha=document.getElementById("ps").value;
b.disabled=true;
try{
if(a==="p-google")await fb.A.signInWithPopup(fb.auth,new fb.A.GoogleAuthProvider());
else if(!email)say("Digite seu email.");
else if(a==="p-esqueci"){await fb.A.sendPasswordResetEmail(fb.auth,email);say("Se houver uma conta com esse email, você receberá um link para trocar a senha. Veja também o spam.")}
else if(!senha)say("Digite a senha.");
else if(a==="p-criar")await fb.A.createUserWithEmailAndPassword(fb.auth,email,senha);
else await fb.A.signInWithEmailAndPassword(fb.auth,email,senha);
}catch(e){say(erroNuvem(e))}
b.disabled=false;
}
document.addEventListener("submit",e=>{if(e.target.id!=="entrar")return;e.preventDefault();perfilClick(e.target.querySelector("button.on"),"p-entrar")});
document.addEventListener("input",e=>{if(e.target.id==="pn"){DB.eu.nome=e.target.value.trim();clearTimeout(perfil.t);perfil.t=setTimeout(perfilMudou,600);save()}});
document.addEventListener("change",async e=>{
const t=e.target;if(t.id==="mostrarSenha"){for(const id of ["ps","ps2"])document.getElementById(id).type=t.checked?"text":"password";return}if(t.id!=="pf"||!t.files[0])return;
try{const imagem=await editarFoto(t.files[0],200);t.value="";if(!imagem)return;DB.eu.foto=imagem;perfilMudou();if(pagina==="perfil")perfil()}catch(x){say("Não consegui ler essa imagem.")}
});
