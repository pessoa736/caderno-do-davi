import type { Subject, SubjectId, Topic } from "./types";
import { quimica } from "./quimica/index";
import { estatica } from "./estatica/index";

// Conteúdo seguro para o cliente (não inclui gabaritos dos problemas).
export const subjects: Subject[] = [quimica, estatica];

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
};
export const subjectBg: Record<SubjectId, string> = {
  quimica: "bg-chem",
  estatica: "bg-stat",
};

/** Semestre completo — matérias ainda sem conteúdo aparecem como "em breve" (ver ROADMAP.md). */
export const upcoming = ["Cálculo II", "Redes II", "CTS II", "Deep Learning", "Expressão Gráfica"];
