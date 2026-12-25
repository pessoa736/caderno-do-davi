"use client";
import { useEffect, useState } from "react";
import { Info } from "@/components/ui/info";
import { turmasSugeridas } from "@/lib/docentes";
import { useGrade } from "@/lib/grade-store";
import { carregarDocentes, Professor, type DadosDocentes } from "./professores";
import { descreverHorario, limitesDoSemestre, situacaoDoSemestre, turmasDoComponente, turmasPorCodigo, type TurmaLida } from "@/lib/horario";

export interface DadosTurmas {
  semestre: string;
  data: string;
  porCodigo: Map<string, TurmaLida[]>;
  lim: { inicio: string; fim: string } | null;
  profs: DadosDocentes;
}

let cache: Promise<DadosTurmas> | null = null;
/** As turmas só carregam quando alguém abre o detalhe de uma matéria ou o Plano (são ~40 KB), e uma vez só. */
export function carregarTurmas(): Promise<DadosTurmas> {
  cache ??= Promise.all([import("@/content/grade/turmas"), carregarDocentes()]).then(([m, profs]) => {
    const porCodigo = turmasPorCodigo(m.turmas);
    return { semestre: m.turmasConsulta.semestre, data: m.turmasConsulta.data, porCodigo, lim: limitesDoSemestre([...porCodigo.values()].flat()), profs };
  });
  return cache;
}

export const br = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
export const hojeIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Turmas da matéria no semestre raspado, com o horário em português e o código do SIGAA ao lado. */
export function TurmasDe({ code }: { code: string }) {
  const [d, setD] = useState<DadosTurmas | null>(null);
  const gosto = new Set(useGrade().professores ?? []);
  useEffect(() => {
    let vivo = true;
    carregarTurmas().then((x) => vivo && setD(x));
    return () => {
      vivo = false;
    };
  }, [code]);
  if (!d) return <p className="text-muted-foreground">carregando…</p>;
  const ts = turmasDoComponente(d.porCodigo, code);
  // componente em partes: a sugestão é entre as turmas da mesma parte
  const partes = [...new Set(ts.map((t) => t.code))];
  const sugeridas = new Map(partes.flatMap((c) => [...turmasSugeridas(d.profs, ts.filter((t) => t.code === c), gosto)]));
  const situacao = situacaoDoSemestre(d.lim, hojeIso());
  return (
    <div className="space-y-1.5" data-turmas={code}>
      {ts.length === 0 ? (
        <p className="text-muted-foreground">Nenhuma turma para o curso em {d.semestre}.</p>
      ) : (
        <ul className="space-y-1">
          {ts.map((t) => {
            const chave = `${t.code}/${t.turma}`;
            const motivo = sugeridas.get(chave);
            return (
            <li key={t.code + t.turma} data-turma={t.turma} className="flex items-baseline gap-2 leading-snug">
              <span className="font-mono text-xs font-semibold">{t.turma}</span>
              <span className="min-w-0 flex-1">
                {t.parte && <span className="text-muted-foreground">{t.parte}: </span>}
                {descreverHorario(t.periodos, d.lim ?? undefined)}
                {motivo && (
                  <span className="mt-1 block w-fit rounded border border-[var(--green)] px-1.5 text-xs font-medium text-[var(--green)]" data-sugerida-turma={motivo}>
                    {motivo === "preferido" ? "sugerida: você gosta" : "sugerida: maior nota"}
                  </span>
                )}
                {(d.profs.porTurma[chave] ?? []).map((id) => (
                  <Professor key={id} id={id} base={d.profs} gosto={gosto.has(id)} />
                ))}
                {!d.profs.porTurma[chave] && <span className="block text-xs text-muted-foreground">professor a definir</span>}
              </span>
              <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground" title="vagas reservadas ao curso de C&T">
                {t.vagas} {t.vagas === 1 ? "vaga" : "vagas"}
              </span>
            </li>
            );
          })}
        </ul>
      )}
      {situacao === "passado" && <p className="text-xs font-semibold">Atenção: {d.semestre} já terminou, estas turmas são antigas.</p>}
      <p className="flex items-center gap-1 text-xs text-muted-foreground" data-turmas-fonte>
        Turmas de {d.semestre}, vistas em {br(d.data)}
        <Info titulo="Sobre as turmas e as notas">
          <p>As turmas e as vagas reservadas ao C&amp;T vêm do SIGAA público. Turma aberta não é vaga garantida: a matrícula é no SIGAA.</p>
          <p>
            A nota do professor é a média, de 0 a 10, da avaliação que os alunos fazem dele no SIGAA em todas as turmas, de {d.profs.de} a{" "}
            {d.profs.ate}, dos{" "}
            <a href={d.profs.fonte} className="underline underline-offset-2" rel="noopener noreferrer">
              dados abertos da UFRN
            </a>
            .
          </p>
          <p>Toque na estrela para marcar os professores de que você gosta: as turmas deles passam na frente.</p>
        </Info>
      </p>
    </div>
  );
}
