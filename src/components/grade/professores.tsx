"use client";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { Info } from "@/components/ui/info";
import { cn } from "@/lib/utils";
import { MAX_PREFERIDOS, notaTexto, type BaseDocentes } from "@/lib/docentes";
import { alternarProfessor } from "@/lib/grade-store";

export interface DadosDocentes extends BaseDocentes {
  de: string;
  ate: string;
  data: string;
  fonte: string;
}

let cache: Promise<DadosDocentes> | null = null;
/** Os professores só carregam quando alguém abre uma matéria ou a lista (são ~36 KB), e uma vez só. */
export function carregarDocentes(): Promise<DadosDocentes> {
  cache ??= import("@/content/grade/docentes").then((m) => ({ docentes: m.docentes, porTurma: m.docentesDaTurma, media: m.docentesConsulta.media, de: m.docentesConsulta.de, ate: m.docentesConsulta.ate, data: m.docentesConsulta.data, fonte: m.docentesConsulta.fonte }));
  return cache;
}

/** Um professor: o nome, a nota dos alunos e o coração que marca "gosto". */
export function Professor({ id, base, gosto }: { id: string; base: BaseDocentes; gosto: boolean }) {
  const d = base.docentes[id];
  if (!d) return null;
  return (
    <span className="flex items-center gap-1" data-professor={id}>
      <button
        type="button"
        aria-pressed={gosto}
        aria-label={`Gosto de ${d.nome}`}
        onClick={() => alternarProfessor(id)}
        className="-ml-2 grid size-9 shrink-0 place-items-center rounded-md hover:bg-accent"
      >
        <Heart aria-hidden className={cn("size-4", gosto ? "fill-[var(--red)] text-[var(--red)]" : "text-muted-foreground")} />
      </button>
      <span className="min-w-0 text-xs leading-snug">
        {d.nome}{" "}
        <span className="whitespace-nowrap text-muted-foreground">
          {d.nota !== undefined ? `· nota ${notaTexto(d.nota)} (${d.n!.toLocaleString("pt-BR")} avaliações)` : "· sem nota"}
        </span>
      </span>
    </span>
  );
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Lista para marcar os professores de que a pessoa gosta, com busca. As marcas valem nas turmas e na Party. */
export function ProfessoresPreferidos({ preferidos }: { preferidos: string[] }) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [base, setBase] = useState<DadosDocentes | null>(null);
  useEffect(() => {
    if (!aberto) return;
    let vivo = true;
    carregarDocentes().then((b) => vivo && setBase(b));
    return () => {
      vivo = false;
    };
  }, [aberto]);
  const gosto = new Set(preferidos);
  const q = semAcento(busca.trim());
  const ids = base ? Object.keys(base.docentes) : [];
  const achados = q ? ids.filter((id) => semAcento(base!.docentes[id].nome).includes(q)) : [];
  // quem a pessoa marcou e não dá turma neste semestre continua marcado: só não aparece
  const marcados = ids.filter((id) => gosto.has(id));
  return (
    <details className="rounded-lg border bg-card/60 px-3" open={aberto} onToggle={(e) => setAberto(e.currentTarget.open)} data-professores>
      <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-medium">
        Professores de que você gosta{preferidos.length > 0 && ` (${preferidos.length})`}
      </summary>
      <div className="space-y-2 pb-3">
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          Busque e toque no coração.
          <Info titulo="Para que serve o coração">
            <p>
              As turmas de quem você marcou passam na frente na Party e ganham o selo de sugerida em cada matéria. As outras são sugeridas pela nota
              que os alunos dão no SIGAA.
            </p>
          </Info>
        </p>
        {!base ? (
          <p className="text-sm text-muted-foreground">carregando…</p>
        ) : (
          <>
            {marcados.length > 0 && (
              <ul data-lista="preferidos">
                {marcados.map((id) => (
                  <li key={id}>
                    <Professor id={id} base={base} gosto />
                  </li>
                ))}
              </ul>
            )}
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar professor pelo nome"
              aria-label="Buscar professor pelo nome"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm sm:w-80"
            />
            {q && (
              <ul data-lista="busca-professores">
                {achados.slice(0, 12).map((id) => (
                  <li key={id}>
                    <Professor id={id} base={base} gosto={gosto.has(id)} />
                  </li>
                ))}
                {achados.length === 0 && <li className="py-2 text-sm text-muted-foreground">Nenhum professor com esse nome nas turmas do semestre.</li>}
                {achados.length > 12 && <li className="py-1 text-xs text-muted-foreground">e mais {achados.length - 12}: escreva mais do nome.</li>}
              </ul>
            )}
            {preferidos.length >= MAX_PREFERIDOS && <p className="text-xs text-[var(--red)]">Limite de {MAX_PREFERIDOS} professores.</p>}
          </>
        )}
      </div>
    </details>
  );
}
