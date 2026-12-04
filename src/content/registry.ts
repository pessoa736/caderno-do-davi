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

export const subjectColor: Record<SubjectId, string> = {
  quimica: "text-chem",
  estatica: "text-stat",
  "calculo-2": "text-calc",
  "redes-2": "text-net",
  "cts-2": "text-cts",
  "deep-learning": "text-dl",
  "expressao-grafica": "text-eg",
};
export const subjectBg: Record<SubjectId, string> = {
  quimica: "bg-chem",
  estatica: "bg-stat",
  "calculo-2": "bg-calc",
  "redes-2": "bg-net",
  "cts-2": "bg-cts",
  "deep-learning": "bg-dl",
  "expressao-grafica": "bg-eg",
};

