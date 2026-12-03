import type { Subject } from "../types.ts";
import { topic as sequencias } from "./sequencias.ts";
import { topic as seriesETestes } from "./series-e-testes.ts";
import { topic as seriesDePotenciaETaylor } from "./series-de-potencia-e-taylor.ts";

export const calculo2: Subject = {
  id: "calculo-2",
  title: "Cálculo II",
  short: "Cálculo II",
  description:
    "Cálculo de várias variáveis e séries: vetores e geometria no espaço, funções vetoriais e curvatura, derivadas parciais, gradiente, extremos e multiplicadores de Lagrange, e sequências, séries e séries de Taylor. Por enquanto, só a Unidade 3 (sequências e séries) está no site.",
  reference: "Thomas – Cálculo, vol. 2 (11ª ed.), cap. 11; slides do prof. Alexsandro Lima (ECT/UFRN)",
  topics: [sequencias, seriesETestes, seriesDePotenciaETaylor],
};
