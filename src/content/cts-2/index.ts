import type { Subject } from "../types.ts";
import { topic as desenvolvimento } from "./desenvolvimento.ts";
import { topic as tecnologiaSocial } from "./tecnologia-social.ts";
import { topic as modulacaoAlgoritmica } from "./modulacao-algoritmica.ts";

export const cts2: Subject = {
  id: "cts-2",
  title: "Ciência, Tecnologia e Sociedade II",
  short: "CTS II",
  description:
    "Desenvolvimento como ideia em disputa (Lisboa, Sen, Veiga), desenvolvimento sustentável, tecnologia social (Dagnino) e as discriminações que algoritmos aprendem e reproduzem. No site: Lisboa e Sen (Unidade I) e a Unidade II inteira.",
  reference:
    "Lisboa – Desenvolvimento, uma idéia subdesenvolvida (1996); Sen – Desenvolvimento como Liberdade, cap. 1; Dagnino – A tecnologia social e seus desafios; Dagnino & Bagattolli – Como transformar a Tecnologia Social em política pública?; Oliveira & Cerqueira – Como sociedades fundadas na escravidão modulam o comportamento algorítmico",
  code: "ECT3308",
  category: "obrigatoria",
  topics: [desenvolvimento, tecnologiaSocial, modulacaoAlgoritmica],
  units: [
    {
      n: 1,
      title: "Desenvolvimento",
      topics: ["desenvolvimento"],
      focus: "media",
      missing: ["Veiga & Zatz — desenvolvimento sustentável (lido na unidade, fora da prova)"],
    },
    {
      n: 2,
      title: "Tecnologia social e algoritmos",
      topics: ["tecnologia-social", "modulacao-algoritmica"],
      focus: "alta",
    },
  ],
};
