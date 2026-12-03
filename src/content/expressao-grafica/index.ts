import type { Subject } from "../types.ts";
import { topic as vistasOrtograficas } from "./vistas-ortograficas.ts";
import { topic as cortesESecoes } from "./cortes-e-secoes.ts";

export const expressaoGrafica: Subject = {
  id: "expressao-grafica",
  title: "Expressão Gráfica",
  short: "Expressão Gráfica",
  description:
    "Desenho técnico segundo a ABNT: folha, linhas e escalas, vistas ortográficas no 1º e no 3º diedro, perspectivas, cotagem, cortes e seções, e a passagem para o CAD. Por enquanto: vistas, escalas, cortes, seções e cotagem (base da P4 em papel).",
  reference: "ABNT NBR 16752, 16861, 17006, 17067 e 17068; slides do prof. Benjamim Monteiro (ECT/UFRN)",
  topics: [vistasOrtograficas, cortesESecoes],
};
