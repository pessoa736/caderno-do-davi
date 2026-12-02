import type { Subject } from "../types.ts";
import { topic as estruturaAtomica } from "./estrutura-atomica.ts";
import { topic as ligacoesQuimicas } from "./ligacoes-quimicas.ts";
import { topic as estequiometria } from "./estequiometria.ts";
import { topic as gasesIdeais } from "./gases-ideais.ts";

export const quimica: Subject = {
  id: "quimica",
  title: "Química Geral",
  short: "Química",
  description:
    "Do átomo às reações: configuração eletrônica e tendências periódicas, ligações e geometria molecular, mol e estequiometria, e o comportamento dos gases, com rigor de nível universitário e foco em aplicações de engenharia.",
  reference: "Atkins & Jones – Princípios de Química; Brown – Química: a Ciência Central",
  topics: [estruturaAtomica, ligacoesQuimicas, estequiometria, gasesIdeais],
};
