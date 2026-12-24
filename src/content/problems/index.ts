import "server-only";
import type { Json, Problem } from "../types";
import { quimicaProblems } from "./quimica";
import { estaticaProblems } from "./estatica";
import { estaticaLuaProblems } from "./estatica-lua";
import { deepLearningProblems } from "./deep-learning";
import { comVariacoes } from "./casos";

// Cada problema chega a 10 casos: os escritos à mão e variações deles (casos.ts).
export const problems: Problem[] = [...quimicaProblems, ...estaticaProblems, ...estaticaLuaProblems, ...deepLearningProblems].map(comVariacoes);

export function getProblem(id: string): Problem | undefined {
  return problems.find((p) => p.id === id);
}

/** Versão que vai para a página: entradas e esperados de todos os testes (a correção é no navegador). */
export interface PublicProblem {
  id: string;
  subject: Problem["subject"];
  topic: string;
  title: string;
  difficulty: 1 | 2 | 3;
  statement: string;
  functionName: string;
  tolerance: number;
  hints: string[];
  examples: { args: Json[]; expected: Json; note?: string }[];
  hidden: { args: Json[]; expected: Json; note?: string }[];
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
    tolerance: p.tolerance,
    hints: p.hints,
    examples: p.examples.map((t) => ({ args: t.args, expected: p.reference(...structuredClone(t.args)), note: t.note })),
    hidden: p.hidden.map((t) => ({ args: t.args, expected: p.reference(...structuredClone(t.args)), note: t.note })),
  };
}

export function summary(p: Problem) {
  return { id: p.id, subject: p.subject, topic: p.topic, title: p.title, difficulty: p.difficulty };
}
