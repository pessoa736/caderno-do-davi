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
  referencias: [
    "DAGNINO, Renato. A tecnologia social e seus desafios. In: DAGNINO, Renato (org.). **Tecnologia social**: ferramenta para construir outra sociedade. 2. ed. rev. e ampl. Campinas: Komedi, 2010. p. 53-70.",
    "DAGNINO, Renato; BAGATTOLLI, Carolina. Como transformar a tecnologia social em política pública? In: DAGNINO, Renato (org.). **Tecnologia social**: ferramenta para construir outra sociedade. 2. ed. rev. e ampl. Campinas: Komedi, 2010. p. 265-292.",
    "LISBOA, Armando de Melo. Desenvolvimento, uma idéia subdesenvolvida. **Cadernos do CEAS**, Salvador, n. 161, p. 11-21, 1996.",
    "OLIVEIRA, Max Fabiano Rodrigues de; CERQUEIRA, Diego André. Como sociedades fundadas na escravidão modulam o comportamento algorítmico. In: BARBOSA, Bia; TRESCA, Laura; LAUSCHNER, Tanara (org.). **TIC, governança da internet, gênero, raça e diversidade**: tendências e desafios. São Paulo: Comitê Gestor da Internet no Brasil, 2023. p. 281-299.",
    "PACEY, Arnold. **The culture of technology**. Cambridge, MA: MIT Press, 1983.",
    "SEN, Amartya. **Desenvolvimento como liberdade**. Tradução: Laura Teixeira Motta. São Paulo: Companhia das Letras, 2000.",
    "WIKIPEDIA. **Wikipedia**: the free encyclopedia. [S. l.]: Wikimedia Foundation, 2026. Disponível em: https://en.wikipedia.org. Acesso em: 24 dez. 2026.",
  ],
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
