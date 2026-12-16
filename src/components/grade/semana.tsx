"use client";
import { cn } from "@/lib/utils";

// Semana no formato do SIGAA: colunas de segunda (2) a sábado (7), linhas M1–M6, T1–T6 e N1–N4.
// Dois usos: marcar os horários em que a pessoa não pode (tocar alterna) e mostrar a semana do grupo, com uma faixa
// de cor por pessoa em cada aula.

export const DIAS_SEMANA = [
  { d: "2", curto: "Seg" },
  { d: "3", curto: "Ter" },
  { d: "4", curto: "Qua" },
  { d: "5", curto: "Qui" },
  { d: "6", curto: "Sex" },
  { d: "7", curto: "Sáb" },
];
export const AULAS = [
  ...[1, 2, 3, 4, 5, 6].map((a) => `M${a}`),
  ...[1, 2, 3, 4, 5, 6].map((a) => `T${a}`),
  ...[1, 2, 3, 4].map((a) => `N${a}`),
];

// cores das pessoas: distintas entre si e legíveis no tema claro e no escuro
export const CORES_PESSOAS = ["#2563eb", "#db2777", "#16a34a", "#d97706", "#7c3aed", "#0891b2", "#dc2626", "#65a30d"];

export function SemanaEditavel({ marcados, alternar, rotulo }: { marcados: Set<string>; alternar: (blocos: string[]) => void; rotulo: string }) {
  return (
    <div className="overflow-x-auto" data-semana-editavel>
      <table className="w-full min-w-[20rem] border-separate border-spacing-0.5 text-center text-xs" aria-label={rotulo}>
        <thead>
          <tr>
            <th className="w-9" />
            {DIAS_SEMANA.map((d) => (
              <th key={d.d} scope="col" className="py-1 font-medium">
                <button
                  type="button"
                  className="min-h-8 w-full rounded hover:bg-accent"
                  title={`Alternar o dia inteiro (${d.curto})`}
                  onClick={() => alternar(AULAS.map((a) => d.d + a))}
                >
                  {d.curto}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {AULAS.map((a) => (
            <tr key={a} className={cn((a === "T1" || a === "N1") && "[&>*]:border-t-4 [&>*]:border-t-transparent")}>
              <th scope="row" className="font-mono font-normal text-muted-foreground">
                {a}
              </th>
              {DIAS_SEMANA.map((d) => {
                const b = d.d + a;
                const on = marcados.has(b);
                return (
                  <td key={b} className="p-0">
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`${d.curto} ${a}${on ? ", não posso" : ""}`}
                      data-bloco={b}
                      onClick={() => alternar([b])}
                      className={cn(
                        "h-7 w-full rounded-sm border transition-colors",
                        on ? "border-[var(--red)] bg-[var(--red)]/70" : "border-border bg-card hover:bg-accent",
                      )}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A semana do grupo: em cada aula, uma faixa da cor de cada pessoa que tem aula ali. */
export function SemanaDoGrupo({ pessoas }: { pessoas: { apelido: string; cor: string; blocos: Set<string> }[] }) {
  const usadas = AULAS.filter((a) => DIAS_SEMANA.some((d) => pessoas.some((p) => p.blocos.has(d.d + a))));
  if (usadas.length === 0) return <p className="text-sm">Ninguém tem aula na semana.</p>;
  return (
    <div data-semana-grupo>
      <table className="w-full border-separate border-spacing-0.5 text-center text-[11px]">
        <thead>
          <tr>
            <th className="w-8" />
            {DIAS_SEMANA.map((d) => (
              <th key={d.d} scope="col" className="font-medium">
                {d.curto}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {usadas.map((a) => (
            <tr key={a}>
              <th scope="row" className="font-mono font-normal opacity-70">
                {a}
              </th>
              {DIAS_SEMANA.map((d) => {
                const quem = pessoas.filter((p) => p.blocos.has(d.d + a));
                return (
                  <td key={d.d} className="h-5 rounded-sm bg-black/10 p-0 dark:bg-white/10" title={quem.map((p) => p.apelido).join(", ")}>
                    <div className="flex h-5 overflow-hidden rounded-sm">
                      {quem.map((p) => (
                        <span key={p.apelido} className="h-full flex-1" style={{ background: p.cor }} />
                      ))}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {pessoas.map((p) => (
          <li key={p.apelido} className="flex items-center gap-1">
            <span className="inline-block size-3 rounded-sm" style={{ background: p.cor }} aria-hidden /> {p.apelido}
          </li>
        ))}
      </ul>
    </div>
  );
}
