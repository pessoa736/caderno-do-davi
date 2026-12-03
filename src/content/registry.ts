import type { Subject, SubjectId, Topic } from "./types";
import { quimica } from "./quimica/index";
import { estatica } from "./estatica/index";
import { calculo2 } from "./calculo-2/index";
import { redes2 } from "./redes-2/index";
import { cts2 } from "./cts-2/index";
import { deepLearning } from "./deep-learning/index";
import { expressaoGrafica } from "./expressao-grafica/index";

// Semestre completo, na ordem em que aparece na home. Matéria sem tópico ainda não vira página:
// aparece só em "Em breve" (ver ROADMAP.md, seção 9).
const semestre: Subject[] = [quimica, estatica, calculo2, redes2, cts2, deepLearning, expressaoGrafica];

// Conteúdo seguro para o cliente (não inclui gabaritos dos problemas).
export const subjects: Subject[] = semestre.filter((s) => s.topics.length > 0);

/** Matérias do semestre ainda sem tópico publicado. */
export const upcoming: string[] = semestre.filter((s) => s.topics.length === 0).map((s) => s.title);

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

