"use client";
import { useState } from "react";
import { FileUp } from "lucide-react";
import { Info } from "@/components/ui/info";
import { indices, montarGrade, type Grade } from "@/lib/grade";
import { setGrade, type GradeState } from "@/lib/grade-store";
import { aplicarHistorico, estruturaDoHistorico, lerHistorico, type Aplicado, type Historico } from "@/lib/historico";
import { LIMITES, textoDoPdf } from "@/lib/pdf-texto";
import { componentes, estruturas } from "@/content/grade/dados";
import type { EstruturaId } from "@/content/grade/tipos";

const f4 = (v: number | null) => (v === null ? "—" : v.toLocaleString("pt-BR", { minimumFractionDigits: 4, maximumFractionDigits: 4 }));

type Lido = { h: Historico; a: Aplicado; mc: number | null; det: { id: string | null; motivo: string }; trocou: boolean };
type Antes = Pick<GradeState, "estrutura" | "marcas" | "linhas" | "periodos" | "pManual">;

/**
 * Canto da grade para o PDF do histórico do SIGAA: lê o arquivo no próprio navegador (nada é enviado), descobre a
 * estrutura (campo Ênfase e obrigatórias pendentes) e troca para ela, marca o que foi pago e o que está sendo pago,
 * troca as linhas da calculadora de índices pelas do histórico e põe o P. Dá para desfazer enquanto a página estiver aberta.
 */
export function HistoricoPdf({ g, st }: { g: Grade; st: GradeState }) {
  const [fase, setFase] = useState<"nada" | "lendo" | "pronto" | "erro">("nada");
  const [erro, setErro] = useState("");
  const [lido, setLido] = useState<Lido | null>(null);
  const [antes, setAntes] = useState<Antes | null>(null);
  const e = g.estrutura;

  const ler = async (arq: File) => {
    setFase("lendo");
    try {
      // antes de abrir: um vídeo escolhido por engano não vai inteiro para a memória
      if (arq.size > LIMITES.arquivo) throw new Error(`Este arquivo tem ${Math.round(arq.size / 1024 / 1024)} MB. O histórico do SIGAA tem menos de 1 MB.`);
      const h = lerHistorico(await textoDoPdf(new Uint8Array(await arq.arrayBuffer())));
      if (!h.linhas.length) throw new Error("Não achei nenhuma matéria neste PDF. Ele é o histórico emitido pelo SIGAA?");
      const det = estruturaDoHistorico(h, estruturas);
      const alvo = (det.id ?? st.estrutura) as EstruturaId;
      const gAlvo = alvo === e.id ? g : montarGrade(estruturas[alvo], componentes);
      const a = aplicarHistorico(h, gAlvo, st.marcas);
      const mc = indices(
        a.linhas.map((l) => ({ ch: l.ch, nota: l.nota ? Number(l.nota.replace(",", ".")) : null, situacao: l.situacao })),
        a.periodos,
        gAlvo.estrutura.chTotal,
        gAlvo.estrutura.prazoPadrao,
      ).mc;
      setAntes({ estrutura: st.estrutura, marcas: st.marcas, linhas: st.linhas, periodos: st.periodos, pManual: st.pManual });
      // o P passa a ser contado pelos períodos das linhas do histórico
      setGrade({ estrutura: alvo, marcas: a.marcas, linhas: a.linhas, periodos: a.periodos, pManual: false });
      setLido({ h, a, mc, det, trocou: alvo !== st.estrutura });
      setFase("pronto");
    } catch (x) {
      setErro(x instanceof Error ? x.message : "Não consegui ler este arquivo.");
      setFase("erro");
    }
  };

  // as do histórico e as que o currículo antigo cobre
  const marcou = (m: "feita" | "cursando") => (lido ? (m === "feita" ? lido.a.pagas : lido.a.cursando).length + lido.a.equivalentes.filter((x) => x.marca === m).length : 0);

  const desfazer = () => {
    if (antes) setGrade(antes);
    setAntes(null);
    setLido(null);
    setFase("nada");
  };

  const curriculoDiferente = lido?.h.curriculo && lido.h.curriculo.replace(/\s+/g, " ") !== `${e.codigo} - ${e.vigor}`;

  return (
    <section aria-labelledby="historico-titulo" className="space-y-2 rounded-lg border bg-card/60 p-3 text-sm" data-historico>
      <h2 id="historico-titulo" className="flex items-center gap-2 font-semibold">
        <FileUp className="size-4 shrink-0" aria-hidden />
        Histórico do SIGAA (PDF)
      </h2>
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        O arquivo não sai do seu aparelho.
        <Info titulo="O que o histórico faz">
          <p>Marca o que você pagou e está pagando e preenche os índices. O PDF é lido aqui mesmo, no navegador, e não fica guardado.</p>
        </Info>
      </p>
      <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent focus-within:ring-2 focus-within:ring-ring">
        {fase === "lendo" ? "Lendo…" : lido ? "Escolher outro PDF" : "Escolher o PDF do histórico"}
        <input
          id="historico-pdf"
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          disabled={fase === "lendo"}
          onChange={(ev) => {
            const arq = ev.target.files?.[0];
            ev.target.value = ""; // deixa escolher o mesmo arquivo de novo
            if (arq) ler(arq);
          }}
        />
      </label>

      <div aria-live="polite" className="space-y-2">
        {fase === "erro" && (
          <p role="alert" className="text-xs text-[var(--red)]" data-historico-erro>
            {erro}
          </p>
        )}
        {fase === "pronto" && lido && (
          <div className="space-y-1.5 text-xs" data-historico-resumo>
            <p>
              <strong>{lido.h.linhas.length} matérias</strong> lidas ({lido.h.periodosLista[0]} a {lido.h.periodosLista.at(-1)}). Marquei{" "}
              <strong data-pagas={marcou("feita")}>{marcou("feita")} como pagas</strong> e{" "}
              <strong data-cursando={marcou("cursando")}>{marcou("cursando")} como pagando</strong>; {lido.a.linhas.length} linhas nos
              índices e P = {lido.a.periodos} {lido.a.periodos === 1 ? "período" : "períodos"}.
            </p>
            <p data-historico-estrutura={lido.det.id ?? "?"}>
              {lido.det.id ? (
                <>
                  Estrutura: <strong>{estruturas[lido.det.id as EstruturaId].nome}</strong>
                  {lido.trocou ? ", troquei para ela." : ", a que já estava escolhida."} Como eu sei: {lido.det.motivo}.
                </>
              ) : (
                <>
                  Não deu para saber a estrutura: {lido.det.motivo}. Fiquei com a <strong>{e.nome}</strong>; se for outra, troque acima.
                </>
              )}
            </p>
            <p data-historico-mc>
              MC do histórico: <span className="font-mono">{f4(lido.h.mcOficial)}</span> · calculada aqui:{" "}
              <span className="font-mono">{f4(lido.mc)}</span>
              {lido.h.mcOficial !== null && lido.mc !== null && Math.abs(lido.h.mcOficial - lido.mc) < 5e-5 ? " ✓" : ""}
            </p>
            {lido.a.desmarcadas.length > 0 && (
              <p>
                Tirei Paguei/Pagando de {lido.a.desmarcadas.join(", ")}: no histórico só há reprovação, trancamento ou cancelamento.
              </p>
            )}
            {lido.a.equivalentes.length > 0 && (
              <p data-historico-equivalentes={lido.a.equivalentes.length}>
                Do currículo antigo, pela tabela de equivalências do SIGAA:{" "}
                {lido.a.equivalentes.map((x) => `${g.itens.get(x.code)?.name ?? x.code} (${x.marca === "feita" ? "paga" : "pagando"}, por ${x.por.join(" e ")})`).join("; ")}. Quem confirma a
                equivalência é a coordenação.
              </p>
            )}
            {lido.a.foraDaGrade.length > 0 && (
              <p data-historico-fora>
                Não estão nesta estrutura, então não viram marca: {lido.a.foraDaGrade.map((x) => x.code).join(", ")}.
              </p>
            )}
            {lido.a.mantidas > 0 && (
              <p className="text-muted-foreground">
                {lido.a.mantidas === 1
                  ? "Mantive 1 marca sua de matéria que não aparece no histórico."
                  : `Mantive ${lido.a.mantidas} marcas suas de matérias que não aparecem no histórico.`}
              </p>
            )}
            {lido.h.desconhecidas.length > 0 && (
              <p className="border-l-4 border-[var(--hl)] pl-2">Situações que eu não conheço e ficaram de fora: {lido.h.desconhecidas.join(", ")}.</p>
            )}
            {curriculoDiferente && (
              <p className="border-l-4 border-[var(--hl)] pl-2">
                Seu histórico é do currículo {lido.h.curriculo}; esta página usa a estrutura {e.codigo} ({e.vigor}). Confira as marcas.
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <a href="#indices" className="inline-flex min-h-9 items-center rounded-md border px-3 font-medium hover:bg-accent">
                Ver índices
              </a>
              <button type="button" onClick={desfazer} className="min-h-9 rounded-md px-3 text-muted-foreground hover:bg-accent" data-acao="desfazer-historico">
                Desfazer
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
