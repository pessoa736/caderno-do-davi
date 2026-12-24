import type { Subject } from "../types.ts";
import { topic as vistasOrtograficas } from "./vistas-ortograficas.ts";
import { topic as perspectivas } from "./perspectivas.ts";
import { topic as cortesESecoes } from "./cortes-e-secoes.ts";

export const expressaoGrafica: Subject = {
  id: "expressao-grafica",
  title: "Expressão Gráfica",
  short: "Expressão Gráfica",
  description:
    "Desenho técnico segundo a ABNT: folha, linhas e escalas, vistas ortográficas no 1º e no 3º diedro, perspectivas, cotagem, cortes e seções, e a passagem para o CAD. No site: vistas, escalas, perspectivas isométrica e cavaleira, cortes, seções e cotagem, a base do desenho no papel.",
  referencias: [
    "ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 16752**: desenho técnico: requisitos para apresentação em folhas de desenho. Rio de Janeiro: ABNT, 2020.",
    "ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 16861**: desenho técnico: requisitos para representação de linhas e escrita. Rio de Janeiro: ABNT, 2020.",
    "ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 17006**: desenho técnico: requisitos para representação dos métodos de projeção. Rio de Janeiro: ABNT, 2021.",
    "ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 17067**: desenho técnico: requisitos para as especificidades das representações ortográficas. Rio de Janeiro: ABNT, 2022.",
    "ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 17068**: desenho técnico: requisitos para representação de dimensões e tolerâncias. Rio de Janeiro: ABNT, 2022.",
    "WIKIPEDIA. **Wikipedia**: the free encyclopedia. [S. l.]: Wikimedia Foundation, 2026. Disponível em: https://en.wikipedia.org. Acesso em: 24 dez. 2026.",
  ],
  code: "ECT3414",
  category: "optativa",
  topics: [vistasOrtograficas, perspectivas, cortesESecoes],
  units: [
    {
      n: 1,
      title: "Normas, vistas e perspectivas",
      topics: ["vistas-ortograficas", "perspectivas"],
      focus: "media",
      missing: ["Normas: folha, legenda e tipos de linha (NBR 16752 e 16861)"],
    },
    {
      n: 2,
      title: "Cotagem, cortes e seções",
      topics: ["cortes-e-secoes"],
      focus: "alta",
    },
    {
      n: 3,
      title: "CAD e desenho de conjunto",
      topics: [],
      missing: ["Modelagem, folha e vista explodida (prática no software)"],
    },
  ],
};
