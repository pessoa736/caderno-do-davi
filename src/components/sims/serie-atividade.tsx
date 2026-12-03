"use client";
import { useState } from "react";
import { Btn } from "./controls";
import { cn } from "@/lib/utils";
import { ZONAS, deslocamento, itemSerie, serie } from "@/lib/eletroquimica";

type Palpite = "reage" | "nao";

const selectCls = "h-10 w-full rounded-lg border bg-background px-2 text-sm";

export default function SerieAtividade() {
  const [m, setM] = useState("Cu");
  const [s, setS] = useState("Ag");
  const [palpite, setPalpite] = useState<Palpite | null>(null);
  const a = itemSerie(m);
  const b = itemSerie(s);
  const mesmo = a.id === b.id;
  const d = deslocamento(a, b);
  const acido = b.id === "H2";
  const certo = palpite === (d.ocorre ? "reage" : "nao");
  const mudar = (f: () => void) => {
    f();
    setPalpite(null);
  };

  const veredito = mesmo
    ? `É o mesmo metal e o seu próprio íon: não há o que deslocar.`
    : d.ocorre
      ? `${a.simbolo} está acima de ${acido ? "H₂" : b.simbolo} na série: é mais redutor, oxida mais facilmente e reduz ${acido ? "o H⁺ a H₂" : `o ${b.ion}`}.`
      : `${a.simbolo} está abaixo de ${acido ? "H₂" : b.simbolo} na série: é menos redutor e não consegue reduzir ${acido ? "o H⁺" : `o ${b.ion}`}.`;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1 text-xs text-muted-foreground">
          Metal sólido
          <select value={m} onChange={(e) => mudar(() => setM(e.target.value))} className={selectCls} aria-label="metal sólido">
            {serie
              .filter((x) => x.id !== "H2")
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.simbolo}
                </option>
              ))}
          </select>
        </label>
        <label className="space-y-1 text-xs text-muted-foreground">
          Solução com
          <select value={s} onChange={(e) => mudar(() => setS(e.target.value))} className={selectCls} aria-label="solução">
            {serie.map((x) => (
              <option key={x.id} value={x.id}>
                {x.id === "H2" ? "H⁺ (ácido)" : x.ion}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>↑ mais redutor: oxida com mais facilidade</span>
        </div>
        {ZONAS.map((z, zi) => (
          <div key={z} className={cn("rounded-lg border p-1.5", zi === 3 && "bg-muted/60")}>
            <div className="mb-1 text-[10px] uppercase text-muted-foreground">{z}</div>
            <div className="flex flex-wrap gap-1">
              {serie
                .filter((x) => x.zona === zi)
                .map((x) => (
                  <span
                    key={x.id}
                    className={cn(
                      "min-w-8 rounded border px-1.5 py-0.5 text-center text-xs",
                      x.id === a.id && "border-chem bg-chem/30 font-bold",
                      x.id === b.id && x.id !== a.id && "border-dashed border-foreground font-bold",
                    )}
                  >
                    {x.simbolo}
                  </span>
                ))}
            </div>
          </div>
        ))}
        <div className="text-[10px] text-muted-foreground">↓ menos redutor · caixa cheia = metal sólido · tracejada = metal do íon em solução</div>
      </div>

      <div className="space-y-2 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-2 text-sm">
        <p>
          <strong>Preveja:</strong> {a.simbolo}(s) em contato com {acido ? "um ácido (H⁺)" : `uma solução de ${b.ion}`}. Há reação?
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          <Btn disabled={palpite !== null} onClick={() => setPalpite("reage")}>
            reage
          </Btn>
          <Btn disabled={palpite !== null} onClick={() => setPalpite("nao")}>
            não reage
          </Btn>
        </div>
      </div>

      {palpite !== null && (
        <div className={cn("space-y-1 rounded-lg border p-2 text-sm", certo ? "border-ok/60 bg-ok/10" : "border-bad/60 bg-bad/10")}>
          <p>
            <strong>{certo ? "Acertou." : `Não: você previu “${palpite === "reage" ? "reage" : "não reage"}”.`}</strong> {veredito}
          </p>
          {!mesmo && d.ocorre && (
            <>
              <p className="break-words font-mono text-sm font-semibold">{d.equacao}</p>
              <p className="text-xs text-muted-foreground">
                Elétrons transferidos na equação balanceada: {d.eletrons}. {a.simbolo} fica na zona “{ZONAS[a.zona]}”.
              </p>
            </>
          )}
          {!mesmo && !d.ocorre && (
            <p className="text-xs text-muted-foreground">
              Nada acontece. O espontâneo seria o contrário: {b.simbolo}, que está acima na série, reduz {a.ion}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
