"use client";
import { useEffect, useState } from "react";
import { descreverHorario, limitesDoSemestre, situacaoDoSemestre, turmasDoComponente, turmasPorCodigo, type TurmaLida } from "@/lib/horario";

interface Dados {
  semestre: string;
  data: string;
  porCodigo: Map<string, TurmaLida[]>;
  lim: { inicio: string; fim: string } | null;
}

let cache: Promise<Dados> | null = null;
/** As turmas só carregam quando alguém abre o detalhe de uma matéria (são ~40 KB), e uma vez só. */
function carregar(): Promise<Dados> {
  cache ??= import("@/content/grade/turmas").then((m) => {
    const porCodigo = turmasPorCodigo(m.turmas);
    return { semestre: m.turmasConsulta.semestre, data: m.turmasConsulta.data, porCodigo, lim: limitesDoSemestre([...porCodigo.values()].flat()) };
  });
  return cache;
}

const br = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const hojeIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Turmas da matéria no semestre raspado, com o horário em português e o código do SIGAA ao lado. */
export function TurmasDe({ code }: { code: string }) {
  const [d, setD] = useState<Dados | null>(null);
  useEffect(() => {
    let vivo = true;
    carregar().then((x) => vivo && setD(x));
    return () => {
      vivo = false;
    };
  }, [code]);
  if (!d) return <p className="text-muted-foreground">carregando…</p>;
  const ts = turmasDoComponente(d.porCodigo, code);
  const situacao = situacaoDoSemestre(d.lim, hojeIso());
  return (
    <div className="space-y-1.5" data-turmas={code}>
      {ts.length === 0 ? (
        <p className="text-muted-foreground">Nenhuma turma para o curso em {d.semestre}.</p>
      ) : (
        <ul className="space-y-1">
          {ts.map((t) => (
            <li key={t.code + t.turma} data-turma={t.turma} className="flex items-baseline gap-2 leading-snug">
              <span className="font-mono text-xs font-semibold">{t.turma}</span>
              <span className="min-w-0 flex-1">
                {t.parte && <span className="text-muted-foreground">{t.parte}: </span>}
                {descreverHorario(t.periodos, d.lim ?? undefined)}
              </span>
              <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground" title="vagas reservadas ao curso de C&T">
                {t.vagas} {t.vagas === 1 ? "vaga" : "vagas"}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted-foreground" data-turmas-fonte>
        Turmas de {d.semestre}, do SIGAA público em {br(d.data)}. Vagas reservadas ao curso de C&amp;T. Turma aberta não é vaga garantida: a
        matrícula é no SIGAA.
        {situacao === "passado" && <strong className="text-foreground"> Atenção: {d.semestre} já terminou, estas turmas são antigas.</strong>}
      </p>
    </div>
  );
}
