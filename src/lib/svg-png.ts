/** SVG em texto → PNG, no próprio navegador. O SVG entra como imagem, então nada dele roda como página. */
export async function svgParaPng(svg: string, w: number, h: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    await new Promise<void>((ok, ruim) => {
      img.onload = () => ok();
      img.onerror = () => ruim(new Error("o navegador não abriu a imagem"));
      img.src = url;
    });
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    if (!g) throw new Error("sem canvas");
    g.drawImage(img, 0, 0, w, h);
    return await new Promise((ok, ruim) => c.toBlob((b) => (b ? ok(b) : ruim(new Error("imagem grande demais"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** No celular abre o menu de compartilhar do aparelho; onde ele não existe, ou no computador, baixa o arquivo. */
export async function mandarImagem(b: Blob, nome: string): Promise<"mandou" | "baixou" | "desistiu"> {
  const f = new File([b], nome, { type: "image/png" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) {
    try {
      await navigator.share({ files: [f] });
      return "mandou";
    } catch (e) {
      if ((e as DOMException).name === "AbortError") return "desistiu";
    }
  }
  const url = URL.createObjectURL(b);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "baixou";
}
