import type { Subject } from "../types.ts";
import { topic as derivadasParciais } from "./derivadas-parciais.ts";
import { topic as gradienteEPlanoTangente } from "./gradiente-e-plano-tangente.ts";
import { topic as extremosELagrange } from "./extremos-e-lagrange.ts";
import { topic as sequencias } from "./sequencias.ts";
import { topic as seriesETestes } from "./series-e-testes.ts";
import { topic as seriesDePotenciaETaylor } from "./series-de-potencia-e-taylor.ts";

export const calculo2: Subject = {
  id: "calculo-2",
  title: "Cálculo II",
  short: "Cálculo II",
  description:
    "Cálculo de várias variáveis e séries: vetores e geometria no espaço, funções vetoriais e curvatura, derivadas parciais, gradiente, extremos e multiplicadores de Lagrange, e sequências, séries e séries de Taylor. No site: Unidade 2 (várias variáveis) e Unidade 3 (sequências e séries).",
  reference: "Thomas – Cálculo, vol. 2 (11ª ed.), cap. 11 e 14",
  code: "ECT3302",
  category: "obrigatoria",
  teachers: ["prof. Alexsandro Pereira Lima"],
  teacherMaterial: [
    { what: "Cronograma da turma no SIGAA", use: "Divisão em unidades e ordem dos tópicos." },
    { what: "Slides da aula 3.1, Sequências, do prof. Alexsandro Pereira Lima", use: "Fonte do tópico de sequências, junto com o Thomas." },
  ],
  topics: [derivadasParciais, gradienteEPlanoTangente, extremosELagrange, sequencias, seriesETestes, seriesDePotenciaETaylor],
  units: [
    {
      n: 1,
      title: "Geometria no espaço e funções vetoriais",
      topics: [],
      missing: ["Vetores, produto escalar e vetorial", "Retas e planos no espaço", "Funções vetoriais, comprimento de arco e curvatura"],
    },
    {
      n: 2,
      title: "Funções de várias variáveis",
      topics: ["derivadas-parciais", "gradiente-e-plano-tangente", "extremos-e-lagrange"],
      focus: "alta",
      missing: ["Derivadas com variáveis condicionadas"],
    },
    {
      n: 3,
      title: "Sequências e séries",
      topics: ["sequencias", "series-e-testes", "series-de-potencia-e-taylor"],
      focus: "alta",
    },
  ],
};
