import type { Categoria, Subject, SubjectId, Topic } from "./types";
import { quimica } from "./quimica/index";
import { estatica } from "./estatica/index";
import { calculo2 } from "./calculo-2/index";
import { redes2 } from "./redes-2/index";
import { cts2 } from "./cts-2/index";
import { deepLearning } from "./deep-learning/index";
import { expressaoGrafica } from "./expressao-grafica/index";
import { cursadas } from "./cursadas";

// Semestre completo, na ordem em que aparece na home. Matéria sem tópico ainda não vira página:
// aparece só em "Em breve" (ver ROADMAP.md, seção 9).
const semestre: Subject[] = [quimica, estatica, calculo2, redes2, cts2, deepLearning, expressaoGrafica];

// Conteúdo seguro para o cliente (não inclui gabaritos dos problemas).
export const subjects: Subject[] = semestre.filter((s) => s.topics.length > 0);

/** Matérias do semestre ainda sem tópico publicado. */
const upcoming = semestre.filter((s) => s.topics.length === 0).map((s) => ({ title: s.title, category: s.category }));

/**
 * "Em breve" da home: as matérias já cursadas que ainda não têm página, agrupadas por período,
 * mais as do semestre atual sem tópico. Derivado, nunca escrito à mão: quando uma matéria ganha
 * página (mesmo código no SIGAA), ela sai daqui sozinha.
 */
const noSite = new Set(subjects.map((s) => s.code));
export const emBreve: { periodo: string; materias: { title: string; category: Categoria }[] }[] = [
  ...[...new Set(cursadas.map((c) => c.semestre))].sort().map((p) => ({
    periodo: p,
    materias: cursadas.filter((c) => c.semestre === p && !noSite.has(c.code)).map((c) => ({ title: c.title, category: c.category })),
  })),
  { periodo: "2026.2", materias: upcoming },
].filter((g) => g.materias.length);

/** "prof. Fulano" ou "prof.ª Fulana e prof. Sicrano". */
export const docentes = (s: Subject) => s.teachers.join(" e ");

export function getSubject(id: string): Subject | undefined {
  return subjects.find((s) => s.id === id);
}

export function getTopic(subject: string, slug: string): { subject: Subject; topic: Topic; index: number } | undefined {
  const s = getSubject(subject);
  if (!s) return;
  const index = s.topics.findIndex((t) => t.slug === slug);
  if (index < 0) return;
  return { subject: s, topic: s.topics[index], index };
}

// Desde 04/12 as matérias não têm cor própria: título em tinta e barra de progresso neutra.
export const subjectColor: Record<SubjectId, string> = {
  quimica: "text-foreground",
  estatica: "text-foreground",
  "calculo-2": "text-foreground",
  "redes-2": "text-foreground",
  "cts-2": "text-foreground",
  "deep-learning": "text-foreground",
  "expressao-grafica": "text-foreground",
};
export const subjectBg: Record<SubjectId, string> = {
  quimica: "bg-foreground/60",
  estatica: "bg-foreground/60",
  "calculo-2": "bg-foreground/60",
  "redes-2": "bg-foreground/60",
  "cts-2": "bg-foreground/60",
  "deep-learning": "bg-foreground/60",
  "expressao-grafica": "bg-foreground/60",
};

