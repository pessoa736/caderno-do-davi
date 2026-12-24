import type { Subject } from "../types.ts";
import { topic as estruturaAtomica } from "./estrutura-atomica.ts";
import { topic as ligacoesQuimicas } from "./ligacoes-quimicas.ts";
import { topic as orbitalMolecular } from "./orbital-molecular.ts";
import { topic as solidosLiquidos } from "./solidos-liquidos.ts";
import { topic as estequiometria } from "./estequiometria.ts";
import { topic as gasesIdeais } from "./gases-ideais.ts";
import { topic as equilibrioQuimico } from "./equilibrio-quimico.ts";
import { topic as equilibrioAcidoBase } from "./equilibrio-acido-base.ts";
import { topic as eletroquimica1 } from "./eletroquimica-1.ts";
import { topic as eletroquimica2 } from "./eletroquimica-2.ts";

export const quimica: Subject = {
  id: "quimica",
  title: "Química Geral",
  short: "Química",
  description:
    "Do átomo às reações: configuração eletrônica e tendências periódicas, ligações e geometria molecular, orbitais moleculares, forças intermoleculares, líquidos e sólidos, mol e estequiometria, comportamento dos gases, equilíbrio químico e ácido-base, e eletroquímica (oxirredução, pilhas e eletrólise), com rigor de nível universitário e foco em aplicações de engenharia.",
  referencias: [
    "ATKINS, Peter; JONES, Loretta; LAVERMAN, Leroy. **Princípios de química**: questionando a vida moderna e o meio ambiente. 7. ed. Porto Alegre: Bookman, 2018.",
    "BROWN, Theodore L. et al. **Química**: a ciência central. 13. ed. São Paulo: Pearson, 2016.",
    "WIKIPEDIA. **Wikipedia**: the free encyclopedia. [S. l.]: Wikimedia Foundation, 2026. Disponível em: https://en.wikipedia.org. Acesso em: 24 dez. 2026.",
  ],
  code: "ECT3206",
  category: "obrigatoria",
  topics: [estruturaAtomica, ligacoesQuimicas, orbitalMolecular, solidosLiquidos, estequiometria, gasesIdeais, equilibrioQuimico, equilibrioAcidoBase, eletroquimica1, eletroquimica2],
  units: [
    {
      n: 1,
      title: "Estrutura atômica e ligações",
      topics: ["estrutura-atomica", "ligacoes-quimicas", "orbital-molecular"],
      focus: "media",
    },
    {
      n: 2,
      title: "Estados da matéria e estequiometria",
      topics: ["solidos-liquidos", "estequiometria", "gases-ideais"],
      focus: "alta",
    },
    {
      n: 3,
      title: "Equilíbrio químico e eletroquímica",
      topics: ["equilibrio-quimico", "equilibrio-acido-base", "eletroquimica-1", "eletroquimica-2"],
      focus: "alta",
    },
  ],
};
