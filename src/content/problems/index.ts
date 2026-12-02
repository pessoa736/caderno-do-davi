import "server-only";
import type { Json, Problem } from "../types";
import { quimicaProblems } from "./quimica";
import { estaticaProblems } from "./estatica";

export const problems: Problem[] = [...quimicaProblems, ...estaticaProblems];

export function getProblem(id: string): Problem | undefined {
  return problems.find((p) => p.id === id);
}

/** Versão pública: exemplos com esperado; ocultos só com entradas; sem gabarito. */
export interface PublicProblem {
  id: string;
  subject: Problem["subject"];
  topic: string;
  title: string;
  difficulty: 1 | 2 | 3;
  statement: string;
  functionName: string;
  starter: string;
  tolerance: number;
  hints: string[];
  examples: { args: Json[]; expected: Json; note?: string }[];
  hidden: { args: Json[] }[];
}

export function toPublic(p: Problem): PublicProblem {
  return {
    id: p.id,
    subject: p.subject,
    topic: p.topic,
    title: p.title,
    difficulty: p.difficulty,
    statement: p.statement,
    functionName: p.functionName,
    starter: p.starter,
    tolerance: p.tolerance,
    hints: p.hints,
    examples: p.examples.map((t) => ({ args: t.args, expected: p.reference(...structuredClone(t.args)), note: t.note })),
    hidden: p.hidden.map((t) => ({ args: t.args })),
  };
}

export function summary(p: Problem) {
  return { id: p.id, subject: p.subject, topic: p.topic, title: p.title, difficulty: p.difficulty };
}
