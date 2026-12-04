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
  reference: "Atkins & Jones – Princípios de Química; Brown – Química: a Ciência Central",
  code: "ECT3206",
  category: "obrigatoria",
  teachers: ["prof.ª Salete Martins Alves", "prof.ª Elisama Vieira dos Santos"],
  teacherMaterial: [
    { what: "Cronograma da turma no SIGAA", use: "Divisão em unidades e ordem dos tópicos." },
    { what: "Slides da Unidade 3 disponibilizados na turma: equilíbrio químico, eletroquímica 1 e eletroquímica 2; a autoria está sendo confirmada com as professoras", use: "Ordem dos assuntos e parte dos exemplos de reações dos quatro tópicos da Unidade 3. O texto do site foi escrito com ajuda de IA, sem copiar os slides." },
    { what: "Listas de exercícios da Unidade 3 distribuídas na turma, de equilíbrio químico e de eletroquímica, com gabarito", use: "Conferir as respostas dos exercícios de equilíbrio, ácido-base e eletroquímica; alguns exercícios usam os dados de questões das listas, com enunciado próprio. As contas do site são feitas de novo pelo teste automático, sem copiar o gabarito." },
  ],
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
