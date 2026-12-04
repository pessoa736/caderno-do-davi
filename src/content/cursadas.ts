// Matérias que o autor já cursou e foi aprovado, tiradas do histórico do SIGAA (emitido em 29/11/2026).
// As que já têm página no site saem sozinhas do "Em breve" pelo código (ver `emBreve` em registry.ts).
// Trancadas e o ENADE não entram.

import type { Categoria } from "./types";

export interface Cursada {
  code: string;
  category: Categoria; // pela legenda do histórico: "*" = optativa, "#" = eletiva
  title: string;
  semestre: string; // período letivo, como 2025.2
}

export const cursadas: Cursada[] = [
  { code: "ECT3101", category: "obrigatoria", title: "Matemática Básica e Modelagem", semestre: "2025.2" },
  { code: "ECT3102", category: "obrigatoria", title: "Álgebra Matricial e Vetorial", semestre: "2025.2" },
  { code: "ECT3103", category: "obrigatoria", title: "Metodologia Científica, Tecnológica e Empreendedora", semestre: "2025.2" },
  { code: "ECT3104", category: "obrigatoria", title: "Lógica de Programação", semestre: "2025.2" },
  { code: "ECT3105", category: "obrigatoria", title: "Práticas de Leitura e Escrita I", semestre: "2025.2" },
  { code: "ECT3106", category: "obrigatoria", title: "Ciência, Tecnologia e Sociedade", semestre: "2025.2" },
  { code: "ECT3107", category: "obrigatoria", title: "Introdução às Ciências e Tecnologia", semestre: "2025.2" },
  { code: "ECT3108", category: "optativa", title: "Vivência no Ensino Superior", semestre: "2025.2" },
  { code: "DCO3002", category: "optativa", title: "Redes de Computadores I", semestre: "2026.1" },
  { code: "ECT3201", category: "obrigatoria", title: "Linguagem de Programação", semestre: "2026.1" },
  { code: "ECT3202", category: "obrigatoria", title: "Álgebra Linear", semestre: "2026.1" },
  { code: "ECT3205", category: "obrigatoria", title: "Práticas de Leitura e Escrita II", semestre: "2026.1" },
  { code: "ECT3207", category: "obrigatoria", title: "Cálculo Diferencial e Integral I", semestre: "2026.1" },
  { code: "ECT3305", category: "obrigatoria", title: "Práticas de Leitura em Inglês", semestre: "2026.1" },
];
