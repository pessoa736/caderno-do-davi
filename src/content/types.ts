// Esquema de conteúdo. Toda matéria/tópico segue a MESMA sequência didática
// (ver docs/METODOLOGIA.md): prever → aprender → ver resolvido → manipular → recuperar → aplicar em código.
//
// Formato de texto ("md-lite") usado nos campos marcados como `Md`:
//   - blocos separados por linha em branco
//   - bloco com linhas "- " = lista; "1. " = lista numerada
//   - linha começando com "$$" = fórmula em destaque, em TeX (KaTeX + mhchem), uma por linha.
//     Ex.: "$$ PV = nRT", "$$ x_C = \\dfrac{\\int x\\,dA}{A}", "$$ \\ce{2H2 + O2 -> 2H2O}".
//     Texto dentro da fórmula vai em \\text{...}; vírgula decimal em {,} (0{,}40).
//     A barra do TeX vem DOBRADA no código (\\frac), porque em string TS "\f" é form feed.
//   - inline: $...$ = fórmula TeX no meio do texto (mesmas regras)
//   - bloco começando com "> " = destaque/dica
//   - inline: **negrito**, *itálico*, `código`
//   O npm test renderiza toda fórmula em modo estrito e acusa barra simples no código.
export type Md = string;

export type SubjectId = "quimica" | "estatica" | "calculo-2" | "redes-2" | "cts-2" | "deep-learning" | "expressao-grafica";

export type SimulationId =
  | "configuracao-eletronica"
  | "eletronegatividade"
  | "reagente-limitante"
  | "gas-ideal"
  | "espectro-hidrogenio"
  | "vsepr"
  | "balanceamento"
  | "mistura-gases"
  | "van-der-waals"
  | "soma-vetores"
  | "equilibrio-cabos"
  | "momento-forca"
  | "viga-biapoiada"
  | "centroide-composto"
  | "faixas-centroide"
  | "perfil-i"
  | "mohr-inercia"
  | "equilibrio-perturbacao"
  | "ph-acido-fraco"
  | "balanceamento-redox"
  | "pilha-galvanica"
  | "serie-atividade"
  | "diagrama-om"
  | "celula-unitaria"
  | "pressao-vapor"
  | "eletrolise-faraday";

export interface MindNode {
  label: string; // curto (≤ 28 caracteres) — cabe no celular
  note?: string; // 1 frase que aparece ao tocar no nó
  children?: MindNode[];
}

export type Question =
  | {
      id: string; // único globalmente: "<topico>-q<n>"
      kind: "mcq";
      prompt: Md;
      options: string[]; // 4 alternativas, distratores = erros conceituais reais
      correct: number; // índice
      explanation: Md; // POR QUE a certa é certa e o erro típico por trás dos distratores
    }
  | {
      id: string;
      kind: "num";
      prompt: Md;
      answer: number;
      tolerance: number; // relativa, ex: 0.02 = 2%
      unit?: string;
      explanation: Md;
    };

export interface WorkedExample {
  statement: Md;
  steps: Md[]; // cada passo = 1 ideia; o aluno revela um por vez
  answer: Md;
}

export interface Topic {
  slug: string;
  title: string;
  summary: string; // 1 frase
  objectives: string[]; // verbos observáveis: "calcular", "prever", "explicar"
  prerequisites?: string[];
  hook: { question: Md; answer: Md }; // pergunta de previsão ANTES da teoria
  sections: { title: string; body: Md }[]; // teoria em blocos curtos
  workedExamples: WorkedExample[]; // 1-2
  simulation?: { id: SimulationId; prompt: Md }; // prompt = "preveja X, depois mexa e observe"
  moreSimulations?: { id: SimulationId; prompt: Md }[]; // simulações extras, mostradas depois da principal na aba Simular
  mindmap: MindNode;
  commonMistakes: string[];
  curiosities: string[];
  applications: { title: string; text: Md }[];
  quiz: Question[]; // 6-8, mistura conceitual e numérica
  problemIds: string[]; // ids em src/content/problems
}

/**
 * Unidade do SIGAA. Agrupa os tópicos na página da matéria, na ordem das aulas.
 * `focus` marca onde estudar primeiro. O site é público: nada de datas de prova nem de notas aqui.
 */
export interface Unit {
  n: number;
  title: string;
  topics: string[]; // slugs, na ordem das aulas
  focus?: "alta" | "media";
  missing?: string[]; // assuntos da unidade que ainda não estão no site
}

/**
 * Como a matéria entra no curso, pela legenda do histórico do SIGAA: sem marca = obrigatória,
 * "*" = optativa (escolhida da lista do próprio curso), "#" = eletiva (de fora do currículo do curso).
 */
export type Categoria = "obrigatoria" | "optativa" | "eletiva";

/** Um material dos professores usado no site. */
export interface TeacherMaterial {
  what: string; // o material, como "Slides da aula 3.1, Sequências"
  use: string; // o que o site fez com ele
  href?: string; // quando o material é público
}

export interface Subject {
  id: SubjectId;
  title: string;
  short: string;
  description: string;
  reference: string; // bibliografia base: livros, normas, RFCs
  /** Código da matéria no SIGAA, como ECT3302. */
  code: string;
  category: Categoria;
  /** Quem dá a matéria na turma que o autor cursa, como está no SIGAA, com "prof." ou "prof.ª" na frente. */
  teachers: string[];
  /**
   * Material dos professores que entrou no site e para quê. Só o que dá para conferir no vault ou no
   * histórico do repositório: na dúvida, fica de fora. Lista vazia = nada da turma além do cronograma.
   */
  teacherMaterial: TeacherMaterial[];
  topics: Topic[];
  units: Unit[]; // todo tópico pertence a exatamente uma unidade (npm test confere)
}

// ---------- Problemas de programação (playground) ----------
// O código do aluno roda no navegador (Web Worker). O servidor só envia as ENTRADAS
// dos testes ocultos; as saídas esperadas são calculadas no servidor pela função
// `reference`, nunca enviadas ao cliente.
export type Json = number | string | boolean | null | Json[] | { [k: string]: Json };

export interface ProblemTest {
  args: Json[];
  note?: string;
}

export interface Problem {
  id: string; // "<subject>-<slug>"
  subject: SubjectId;
  topic: string; // slug do tópico
  title: string;
  difficulty: 1 | 2 | 3;
  statement: Md; // contexto de engenharia + o que a função deve retornar + unidades
  functionName: string;
  starter: string; // JS com assinatura e JSDoc, corpo vazio/TODO
  examples: ProblemTest[]; // públicos (o esperado é mostrado)
  hidden: ProblemTest[]; // ocultos (só as entradas vão ao cliente)
  tolerance: number; // relativa para números
  hints: Md[];
  reference: (...args: any[]) => Json; // gabarito executável (server-only)
  solution: string; // mesmo gabarito em JS, mostrado depois de passar
}
