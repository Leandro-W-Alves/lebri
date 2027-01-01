// Bancos grandes migram somente depois de uma transação IndexedDB concluída.
// A chave antiga passa a guardar apenas o indicador da migração.
const chaveBanco = "forja-fichas-v2";
let bancoGrande = guardado?.armazenamento === "indexedDB",
  filaBanco = Promise.resolve(),
  gravacoesBanco = 0;
async function registroBanco(operacao, json) {
  const db = await new Promise((resolve, reject) => {
    const pedido = indexedDB.open("forja-colecao", 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore("dados");
    pedido.onsuccess = () => resolve(pedido.result);
    pedido.onerror = () => reject(pedido.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(
        "dados",
        operacao === "ler" ? "readonly" : "readwrite",
      );
      const dados = tx.objectStore("dados");
      const req =
        operacao === "ler"
          ? dados.get("colecao")
          : operacao === "excluir"
            ? dados.delete("colecao")
            : dados.put(json, "colecao");
      tx.oncomplete = () => resolve(req.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
function gravarColecao() {
  const alerta = document.getElementById("erroLocal");
  let json;
  try {
    json = JSON.stringify(DB);
  } catch {
    alerta.hidden = false;
    return false;
  }
  if (!bancoGrande && !gravacoesBanco) {
    try {
      localStorage.setItem(chaveBanco, json);
      alerta.hidden = true;
      return true;
    } catch {}
  }
  gravacoesBanco++;
  filaBanco = filaBanco.then(async () => {
    try {
      await registroBanco("salvar", json);
      if (!bancoGrande) {
        localStorage.setItem(
          chaveBanco,
          JSON.stringify({ armazenamento: "indexedDB" }),
        );
        bancoGrande = true;
      }
      alerta.hidden = true;
    } catch {
      alerta.hidden = false;
    } finally {
      gravacoesBanco--;
    }
  });
  return false;
}
async function carregarColecao() {
  if (!bancoGrande) return;
  const dados = JSON.parse(await registroBanco("ler"));
  if (
    !Array.isArray(dados?.fichas) ||
    !dados.eu ||
    !Array.isArray(dados.campanhas)
  )
    throw Error("Banco local incompleto");
  DB = dados;
  S = structuredClone(base);
  vistos = locais();
}
addEventListener("beforeunload", (e) => {
  if (gravacoesBanco || !document.getElementById("erroLocal").hidden) {
    e.preventDefault();
    e.returnValue = true;
  }
});
