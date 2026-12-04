// Matérias que o autor já cursou e foi aprovado, tiradas do histórico do SIGAA (emitido em 29/11/2026).
// As que já têm página no site saem sozinhas do "Em breve" pelo código (ver `emBreve` em registry.ts).
// Trancadas e o ENADE não entram.

export interface Cursada {
  code: string;
  title: string;
  semestre: string; // período letivo, como 2025.2
}

export const cursadas: Cursada[] = [
  { code: "ECT3101", title: "Matemática Básica e Modelagem", semestre: "2025.2" },
  { code: "ECT3102", title: "Álgebra Matricial e Vetorial", semestre: "2025.2" },
  { code: "ECT3103", title: "Metodologia Científica, Tecnológica e Empreendedora", semestre: "2025.2" },
  { code: "ECT3104", title: "Lógica de Programação", semestre: "2025.2" },
  { code: "ECT3105", title: "Práticas de Leitura e Escrita I", semestre: "2025.2" },
  { code: "ECT3106", title: "Ciência, Tecnologia e Sociedade", semestre: "2025.2" },
  { code: "ECT3107", title: "Introdução às Ciências e Tecnologia", semestre: "2025.2" },
  { code: "ECT3108", title: "Vivência no Ensino Superior", semestre: "2025.2" },
  { code: "DCO3002", title: "Redes de Computadores I", semestre: "2026.1" },
  { code: "ECT3201", title: "Linguagem de Programação", semestre: "2026.1" },
  { code: "ECT3202", title: "Álgebra Linear", semestre: "2026.1" },
  { code: "ECT3205", title: "Práticas de Leitura e Escrita II", semestre: "2026.1" },
  { code: "ECT3207", title: "Cálculo Diferencial e Integral I", semestre: "2026.1" },
  { code: "ECT3305", title: "Práticas de Leitura em Inglês", semestre: "2026.1" },
];
