// Um pacote carrega modelos escolhidos, nunca os registros de uma campanha.
const modelosPacote = () => [...DB.modelos, ...DB.modelosCriatura];
function painelPacote() {
  const modelos = modelosPacote();
  modal(`<div class="campos"><h2>Compartilhar um sistema</h2><p>Marque apenas modelos que você possa distribuir. Textos e regras dos modelos selecionados serão incluídos.</p>
<label>Nome do pacote<input id="nomePac" maxlength="60"></label>
<label>Créditos<input id="autorPac" maxlength="80"></label>
<label>Versão<input id="versaoPac" maxlength="20" value="1.0"></label></div>
${modelos.map((x, i) => `<p><label><input type="checkbox" data-pac="${i}"> ${esc(x.modelo)} · ${x.criatura ? "Criatura" : "Personagem"}</label></p>`).join("") || "Crie um modelo na Oficina para começar."}
${modelos.length ? bt("pac-exp", "Exportar .forja", "", "on") : ""}`);
}
function montarPacote(nome, autor, versao, modelos) {
  return {
    tipo: "forja-sistema",
    formato: 1,
    nome,
    autor,
    versao,
    modelos: modelos.map((m) => ({ modelo: txt(m.modelo), ...limpaModelo(m) })),
  };
}
function lerPacote(d) {
  if (
    d?.tipo !== "forja-sistema" ||
    d.formato !== 1 ||
    !Array.isArray(d.modelos) ||
    !d.modelos.length ||
    d.modelos.length > 50
  )
    throw Error("Formato inválido");
  return montarPacote(
    txt(d.nome),
    txt(d.autor, 80),
    txt(d.versao, 20),
    d.modelos,
  );
}
function exportarPacote() {
  const modelos = modelosPacote(),
    itens = [...janela.querySelectorAll("[data-pac]:checked")].map(
      (el) => modelos[el.dataset.pac],
    );
  if (!campoMesa("nomePac") || !itens.length || itens.length > 50)
    return say("Nomeie o pacote e selecione de 1 a 50 modelos.");
  const pacote = montarPacote(
    campoMesa("nomePac"),
    campoMesa("autorPac"),
    campoMesa("versaoPac"),
    itens,
  );
  const blob = new Blob([JSON.stringify(pacote)], { type: "application/json" });
  if (blob.size > 2000000)
    return say("Divida o pacote em arquivos menores que 2 MB.");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = pacote.nome.replace(/[^a-z0-9_-]/gi, "-") + ".forja";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  janela.close();
}
document.addEventListener("change", async (e) => {
  if (e.target.id !== "pacoteArquivo") return;
  const file = e.target.files?.[0];
  if (!file) return;
  e.target.value = "";
  try {
    if (file.size > 2000000) throw Error("Tamanho");
    const p = lerPacote(JSON.parse(await file.text()));
    if (
      !confirm(
        [
          p.nome + " · " + p.versao,
          p.autor,
          ...p.modelos.map((m) => m.modelo),
          "Adicionar esses modelos como cópias?",
        ].join("\n"),
      )
    )
      return;
    for (const m of p.modelos) {
      const nome = nomeLivre(m.modelo, !!m.criatura);
      DB[colModelos(m.criatura)].push(
        nova({ ...m, modelo: nome, credito: p.autor, versaoPacote: p.versao }),
      );
    }
    if (save() || (await filaBanco, document.getElementById("erroLocal").hidden))
      say("Modelos adicionados. Consulte Personagens ou Bestiário → Modelos.");
  } catch {
    say("Pacote inválido. Escolha um arquivo .forja de até 2 MB.");
  }
});
