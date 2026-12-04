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
  reference: "ABNT NBR 16752, 16861, 17006, 17067 e 17068",
  code: "ECT3414",
  category: "optativa",
  teachers: ["prof. Benjamim Monteiro da Silva Neto"],
  teacherMaterial: [
    { what: "Cronograma da turma no SIGAA", use: "Divisão em unidades e ordem dos tópicos." },
  ],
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
      missing: ["Cotagem: casos especiais e tolerâncias (NBR 17068)"],
    },
    {
      n: 3,
      title: "CAD e desenho de conjunto",
      topics: [],
      missing: ["Modelagem, folha e vista explodida (prática no software)"],
    },
  ],
};
