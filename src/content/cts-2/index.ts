import type { Subject } from "../types.ts";
import { topic as tecnologiaSocial } from "./tecnologia-social.ts";
import { topic as modulacaoAlgoritmica } from "./modulacao-algoritmica.ts";

export const cts2: Subject = {
  id: "cts-2",
  title: "Ciência, Tecnologia e Sociedade II",
  short: "CTS II",
  description:
    "Desenvolvimento como ideia em disputa (Lisboa, Sen, Veiga), desenvolvimento sustentável, tecnologia social (Dagnino) e as discriminações que algoritmos aprendem e reproduzem. Por enquanto, só a Unidade II está no site.",
  reference:
    "Dagnino – A tecnologia social e seus desafios; Dagnino & Bagattolli – Como transformar a Tecnologia Social em política pública?; Oliveira & Cerqueira – Como sociedades fundadas na escravidão modulam o comportamento algorítmico; slides da prof.ª Erivania Morais (ECT/UFRN)",
  topics: [tecnologiaSocial, modulacaoAlgoritmica],
};
