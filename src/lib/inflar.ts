// Descompressão com teto, para o que vem de fora (PDF escolhido pela pessoa, perfil que chega pela rede da party).
// Um arquivo comprimido de poucos KB pode abrir em GB: aqui a leitura para assim que passa do limite, sem juntar tudo antes.
// Só usa APIs que o navegador e o node têm, para o `npm test` chamar direto.

export class GrandeDemais extends Error {
  constructor(max: number) {
    super(`passa de ${Math.round(max / 1024)} KB depois de aberto`);
    this.name = "GrandeDemais";
  }
}

export async function inflarAte(dados: Uint8Array, formato: "deflate" | "deflate-raw", max: number): Promise<Uint8Array> {
  const leitor = new Blob([dados as BlobPart]).stream().pipeThrough(new DecompressionStream(formato)).getReader();
  const partes: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      leitor.cancel().catch(() => {});
      throw new GrandeDemais(max);
    }
    partes.push(value);
  }
  const out = new Uint8Array(total);
  let i = 0;
  for (const p of partes) {
    out.set(p, i);
    i += p.length;
  }
  return out;
}
