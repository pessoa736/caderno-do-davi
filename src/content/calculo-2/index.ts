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
  referencias: [
    "O'CONNOR, John J.; ROBERTSON, Edmund F. **MacTutor history of mathematics archive**. St Andrews: University of St Andrews, [2026]. Disponível em: https://mathshistory.st-andrews.ac.uk. Acesso em: 4 dez. 2026.",
    "THOMAS, George B. et al. **Cálculo**. 11. ed. São Paulo: Pearson Addison Wesley, 2009. v. 2.",
    "WIKIPEDIA. **Wikipedia**: the free encyclopedia. [S. l.]: Wikimedia Foundation, 2026. Disponível em: https://en.wikipedia.org. Acesso em: 4 dez. 2026.",
  ],
  code: "ECT3302",
  category: "obrigatoria",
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
