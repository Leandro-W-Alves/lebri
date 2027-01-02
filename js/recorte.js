async function editarFoto(file, max = 400) {
  const url = URL.createObjectURL(file),
    d = document.createElement("dialog");
  d.className = "editorFoto";
  d.innerHTML = `<h2>Recortar imagem</h2><div class="previaFoto"><img alt="Foto para recortar"></div>
 <p>Arraste a seleção ou os cantos. Use a roda do mouse ou dois dedos para aproximar.</p>
 <div class="row">${["Livre", "1:1", "3:4", "4:3", "9:16", "16:9"].map((r) => `<button data-ratio="${r}">${r}</button>`).join("")}</div>
 <div class="row"><button data-giro="-90">↶ Esquerda</button><button data-giro="90">↷ Direita</button><button id="restaurarFoto">Restaurar</button></div>
 <label class="row">Zoom<input class="grow" type="range" min="0.1" max="5" step=".01" value="1"></label>
 <div class="row"><button id="cancelarFoto">Cancelar</button><button id="originalFoto">Usar original</button><button class="on" id="aplicarFoto" disabled>Recortar e usar</button></div>`;
  const img = d.querySelector("img"),
    zoom = d.querySelector("input");
  let crop, base;
  try {
    img.src = url;
    await img.decode();
    document.body.append(d);
    d.showModal();
    crop = new Cropper(img, {
      viewMode: 1,
      autoCropArea: 1,
      checkOrientation: false,
      ready() {
        base = crop.getImageData().width / img.naturalWidth;
        d.querySelector("#aplicarFoto").disabled = false;
      },
      zoom(e) {
        if (base) zoom.value = e.detail.ratio / base;
      },
    });
    zoom.oninput = () => {
      if (base) crop.zoomTo(base * zoom.value);
    };
    d.onclick = (e) => {
      const b = e.target,
        r = b.dataset.ratio;
      if (r || b.id === "restaurarFoto") {
        const [w, h] = (r || "Livre").split(":");
        if (!r) {
          crop.reset();
          zoom.value = 1;
        }
        crop.setAspectRatio(w / h);
        d.querySelectorAll("[data-ratio]").forEach((x) =>
          x.classList.toggle("on", x.dataset.ratio === (r || "Livre")),
        );
      }
      if (b.dataset.giro) crop.rotate(+b.dataset.giro);
      if (["cancelarFoto", "originalFoto", "aplicarFoto"].includes(b.id))
        d.close(b.id);
    };
    await new Promise((resolve) => (d.onclose = resolve));
    if (d.returnValue === "originalFoto") return foto(file, max);
    if (d.returnValue === "aplicarFoto")
      return crop
        .getCroppedCanvas({
          maxWidth: max,
          maxHeight: max,
          fillColor: "#fff",
          imageSmoothingQuality: "high",
        })
        .toDataURL("image/jpeg", 0.88);
    return null;
  } finally {
    crop?.destroy();
    d.remove();
    URL.revokeObjectURL(url);
  }
}
