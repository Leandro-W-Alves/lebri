// Convites e instantâneos portáteis. O fragmento não é enviado ao servidor HTTP.
const enderecoForja = () =>
  location.protocol === "file:"
    ? "https://leandro-w-alves.github.io/lebri/"
    : location.origin + location.pathname;
// "CÓDIGO" ou "CÓDIGO.marca"; a marca confirma a identidade do mestre (rede.js)
function lerConvite(s) {
  const [codigo, marca = ""] = s.trim().split("#convite=").pop().split(".");
  return {
    codigo: codigo.toUpperCase(),
    marca: /^[\w-]{16}$/.test(marca)
      ? marca
      : convite?.codigo === codigo.toUpperCase()
        ? convite.marca
        : "",
  };
}
let convite = null;
let recebida = null,
  pedidoLink = 0;
function dialogoLink(titulo, link, descricao) {
  modal(`<h2>${esc(titulo)}</h2><p>${descricao}</p>
<label>Link<input class="largo" id="enderecoLink" readonly value="${esc(link)}"></label>
<p class="row">${bt("link-copiar", "Copiar link", "", "on")}${navigator.share ? bt("link-enviar", "Compartilhar…") : ""}</p>
${location.protocol === "file:" ? "<small>Este link aponta para o GitHub Pages e requer a versão atualizada publicada.</small>" : /^(localhost|127\.)/.test(location.hostname) ? "<small>Endereço de teste local. Só funciona neste aparelho.</small>" : ""}<p role="status" id="avisoLink"></p>`);
}
async function mostrarConvite(c) {
  const marca = await marcaDaChave((await chaveMestre(c)).pub);
  dialogoLink(
    "Convidar para " + c.nome,
    enderecoForja() + "#convite=" + c.codigo + "." + marca,
    `Mande este link ao grupo. Quem abrir confirma o nome e entra, sem digitar código. Nas próximas vezes, o mesmo link ou a lista de campanhas abre direto. A mesa precisa estar aberta no seu navegador.</p><p>Código da campanha <strong>${esc(c.codigo)}</strong>`,
  );
  document
    .getElementById("avisoLink")
    .insertAdjacentHTML("afterend", bt("tr-novolink", "Gerar novo link"));
}
async function compactarLink(bytes, abrir = false) {
  const fluxo = new Blob([bytes])
    .stream()
    .pipeThrough(
      abrir ? new DecompressionStream("gzip") : new CompressionStream("gzip"),
    );
  let partes = [],
    tamanho = 0;
  for await (const parte of fluxo) {
    tamanho += parte.length;
    if (tamanho > 750000) throw Error("Tamanho");
    partes.push(parte);
  }
  return new Uint8Array(await new Blob(partes).arrayBuffer());
}
function dadosLink(d, modelo) {
  const r = limpaModelo(d);
  r.modelo = txt(d.modelo);
  if (!modelo) {
    r.nome = txt(d.nome);
    r.foto = /^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(
      img(d.foto),
    )
      ? d.foto
      : "";
    if (d.skt && !d.criatura) r.skt = limpaArvore(d.skt, true);
    if (d.dnd && !d.criatura) r.dnd = limpaDD(d.dnd);
    if (d.op && !d.criatura) r.op = limpaRegrasOP(d.op);
    for (const k of ["passivas", "transf", "habs"])
      r[k] = limpaTextos(k, d[k], true);
    r.moedas.forEach((m, i) => (m.q = Number(d.moedas[i]?.q) || 0));
    // mantém o vínculo com o ramo da árvore que deu a barra, a arma ou o item
    for (const k of ["bars", "armas", "itens"])
      r[k].forEach((x, i) => {
        const no = d[k][i]?.no;
        if (/^n[a-z0-9]{1,30}$/.test(no)) x.no = no;
      });
    r.receitas = lerReceitas(d.receitas);
    r.calculos = lista(d.calculos).map((x) => ({
      n: txt(x?.n),
      expr: txt(x?.expr, 200),
    }));
  }
  return r;
}
async function criarLink(f, modelo, extras = false) {
  const req = ++pedidoLink;
  try {
    const d = dadosLink(f, modelo);
    if (!extras) {
      delete d.foto;
      delete d.desc;
      d.blocos.forEach((b) => (b.itens = []));
    }
    const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, modelo, d }));
    if (bytes.length > 750000) throw Error("Tamanho");
    const compactado = await compactarLink(bytes);
    if (req !== pedidoLink) return;
    if (compactado.length > 24000) throw Error("Tamanho");
    const link =
      enderecoForja() +
      "#ficha=" +
      btoa(String.fromCharCode(...compactado))
        .replaceAll("+", "-")
        .replaceAll("/", "_")
        .replace(/=+$/, "");
    dialogoLink(
      "Compartilhar " + (modelo ? d.modelo : d.nome),
      link,
      `Cópia independente. Quem tiver o link poderá ler e importar os dados, incluindo habilidades e inventário. A cópia não expira e não acompanha edições.${extras ? " Inclui notas e imagem disponíveis." : " Sem retrato, descrição e conteúdo de blocos personalizados."}${link.length > 2000 ? "<br><b>Link longo.</b> Alguns aplicativos podem cortá-lo. Nesse caso use Exportar." : ""}`,
    );
    if (!extras)
      document.getElementById("avisoLink").innerHTML = bt(
        "link-extra",
        "Incluir descrição, blocos e foto",
        f.id,
      );
  } catch {
    modal(
      "<h2>Não foi possível criar o link</h2><p>Use Exportar para enviar o arquivo completo. A ficha pode exceder o limite do link ou o navegador não suporta compactação.</p>",
    );
  }
}
async function abrirLink() {
  const hash = location.hash.slice(1);
  if (!/^(convite|ficha)=/.test(hash)) return;
  const req = ++pedidoLink;
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch {}
  if (hash.startsWith("convite=")) {
    convite = lerConvite("#" + hash);
    const { codigo } = convite;
    if (!/^[A-Z2-9]{8}$/.test(codigo)) return say("Convite inválido.");
    const ja = DB.campanhas.find((c) => c.codigo === codigo);
    if (ja) return abrirCamp(ja);
    modal(
      `<h2>Você recebeu um convite</h2><p>Confirme como o grupo vai ver você.</p><input type="hidden" id="mc" value="${esc(codigo)}"><p>Seu nome<input class="largo" id="mj" maxlength="40" value="${esc(DB.eu.nome)}"></p>${bt("c-ok", "Entrar na campanha", "", "on")}`,
    );
    document.getElementById("mj").focus();
    return;
  }
  try {
    const valor = hash.slice(6);
    if (!/^[\w-]{1,32000}$/.test(valor)) throw Error();
    const bytes = Uint8Array.from(
      atob(valor.replaceAll("-", "+").replaceAll("_", "/")),
      (c) => c.charCodeAt(0),
    );
    const { v, d, modelo } = JSON.parse(
      new TextDecoder().decode(await compactarLink(bytes, true)),
    );
    if (req !== pedidoLink) return;
    if (v !== 1 || typeof modelo !== "boolean") throw Error();
    const f = dadosLink(d, modelo);
    recebida = { f, modelo };
    modal(
      `<small>${modelo ? "Modelo" : f.criatura ? "Criatura" : "Personagem"} compartilhado</small><h2>${esc(modelo ? f.modelo : f.nome)}</h2><p>${esc(f.attrs.map((x) => x.n + " " + x.v).join(" · "))}</p><p>${esc(f.bars.map((x) => x.n + " " + x.v + "/" + x.m).join(" · "))}</p><p>Importe apenas de quem conhece. Uma nova cópia será adicionada à sua coleção.</p>${bt("link-importar", "Importar cópia", "", "on")}`,
    );
  } catch {
    say(
      "Link inválido ou incompleto. Peça um novo link ou o arquivo exportado.",
    );
  }
}
async function acaoLink(b) {
  const { a, i } = b.dataset;
  if (a === "link-importar" && recebida) {
    const { f, modelo } = recebida;
    recebida = null;
    janela.close();
    if (modelo) return abrir(guardarModelo(f.modelo, f));
    const copia = nova(f);
    DB[f.criatura ? "criaturas" : "fichas"].push(copia);
    if(f.criatura)pessoalBest();
    save();
    return abrir(copia);
  }
  if (["link-gerar", "link-extra"].includes(a)) {
    const f = i
      ? [
          ...DB.fichas,
          ...DB.criaturas,
          ...DB.modelos,
          ...DB.modelosCriatura,
        ].find((x) => x.id === i)
      : S;
    if (f)
      return criarLink(
        f,
        DB.modelos.includes(f) || DB.modelosCriatura.includes(f),
        a === "link-extra",
      );
    return;
  }
  const entrada = document.getElementById("enderecoLink");
  if (!entrada) return;
  if (a === "link-enviar")
    try {
      return await navigator.share({ url: entrada.value });
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  entrada.select();
  try {
    await navigator.clipboard.writeText(entrada.value);
    b.textContent = "Copiado ✓";
  } catch {
    say("Link selecionado. Use a opção Copiar do navegador.");
  }
}
addEventListener("hashchange", abrirLink);
