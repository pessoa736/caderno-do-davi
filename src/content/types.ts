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

/** Dificuldade de questões e exercícios: 1 fácil, 2 médio, 3 difícil, 4 muito difícil, 5 ultra difícil. */
export type Nivel = 1 | 2 | 3 | 4 | 5;
export const NOME_NIVEL = ["", "fácil", "médio", "difícil", "muito difícil", "ultra difícil"] as const;

/**
 * Seção "Como isso surgiu": uma linha do tempo, um slide por marco, seguida de alegorias.
 * Todo fato e toda data precisam estar conferidos numa obra das referências da matéria.
 */
export interface Historia {
  marcos: { quando: string; titulo: string; texto: Md }[]; // em ordem cronológica, de 4 a 8
  alegorias: { titulo: string; texto: Md; ondeFalha: Md }[]; // comparação simples e onde ela deixa de valer; 2 ou mais
}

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
  | "eletrolise-faraday"
  | "limite-epsilon"
  | "somas-parciais"
  | "taylor-raio"
  | "fatias-parciais"
  | "gradiente-direcional"
  | "lagrange-circulo"
  | "teia-recorrencia"
  | "teste-integral"
  | "intervalo-convergencia"
  | "regra-cadeia"
  | "linearizacao"
  | "forma-quadratica"
  | "pesos-desenvolvimento"
  | "planetas"
  | "agenda-decisoria"
  | "escala-otima"
  | "acuracia-grupos"
  | "variavel-substituta"
  | "ciclo-retroalimentacao"
  | "atencao-2d"
  | "matriz-atencao"
  | "q-learning-grade"
  | "retorno-descontado"
  | "clip-zero-shot"
  | "patches-vit"
  | "knn-poucos-rotulos"
  | "iou-mascara"
  | "vistas-peca"
  | "perspectiva-bloco"
  | "corte-bucha"
  | "perceptron-xor"
  | "treino-neuronio"
  | "dijkstra-ospf"
  | "decisao-bgp";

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
      nivel?: Nivel;
    }
  | {
      id: string;
      kind: "num";
      prompt: Md;
      answer: number;
      /**
       * Resposta exata, de marcar: "15π/2", "e³", "−√2/4". A primeira é a certa; a tela embaralha. Use sempre que o
       * resultado for múltiplo de π ou de e, raiz, ln ou fração que não acaba, em vez de pedir o número digitado
       * (pedido do Davi em 24/12/2026). O que dá para escrever está em src/lib/exato.ts, e o npm test confere o valor.
       */
      alternativas?: string[];
      tolerance: number; // relativa, ex: 0.02 = 2%; com alternativas, só o npm test usa
      unit?: string;
      explanation: Md;
      nivel?: Nivel;
    };

/** Pergunta com a resposta fechada: no meio da leitura (Pausa) ou depois de um exemplo (Explique com suas palavras). */
export interface Pergunta {
  pergunta: Md; // uma frase, que se responde sem voltar o texto
  resposta: Md; // curta: a resposta e o porquê
}

export interface WorkedExample {
  statement: Md;
  steps: Md[]; // cada passo = 1 ideia; o aluno revela um por vez, e depois refaz com passos apagados
  answer: Md;
  porque: Pergunta; // "Explique com suas palavras": um porquê deste exemplo, e não a conta de novo
}

export interface Topic {
  slug: string;
  title: string;
  summary: string; // 1 frase
  objectives: string[]; // verbos observáveis: "calcular", "prever", "explicar"
  prerequisites?: string[]; // slugs de tópicos da mesma matéria; o que vem de fora vai em `antes`
  antes: { tema: string; lembrete: Md }[]; // "Antes de começar": de 2 a 5 lembretes para quem parte do zero; fica fechado
  hook: { question: Md; answer: Md }; // pergunta de previsão ANTES da teoria
  sections: { title: string; body: Md; pausa?: Pergunta }[]; // teoria em blocos curtos; a pausa vem no fim da seção, 2 ou mais por tópico
  workedExamples: WorkedExample[]; // 1-2
  simulation?: { id: SimulationId; prompt: Md }; // prompt = "preveja X, depois mexa e observe"
  moreSimulations?: { id: SimulationId; prompt: Md }[]; // simulações extras, mostradas depois da principal na aba Simular
  mindmap: MindNode;
  historia?: Historia; // como o conhecimento surgiu, em slides; vem antes do mapa na aba Ler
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

export interface Subject {
  id: SubjectId;
  title: string;
  short: string;
  description: string;
  /**
   * Bibliografia base: livros, normas, RFCs e textos publicados, uma entrada por obra, no formato da
   * ABNT NBR 6023:2018 (versão corrigida 2:2020), em ordem alfabética, com o destaque do título entre
   * **asteriscos duplos**. Só obra publicada entra aqui: por motivos legais o site não usa slides,
   * listas, provas nem notas de aula dos professores (decisão do Davi em 04/12/2026).
   */
  referencias: string[];
  /** Código da matéria no SIGAA, como ECT3302. */
  code: string;
  category: Categoria;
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
  examples: ProblemTest[]; // públicos (o esperado é mostrado)
  hidden: ProblemTest[]; // conferidos no navegador junto com os exemplos, sem o esperado à vista
  tolerance: number; // relativa para números
  hints: Md[];
  reference: (...args: any[]) => Json; // gabarito executável (server-only)
  solution?: string; // gabarito em JS (problemas antigos); nos só-Lua a solução são os blocos da LuaSpec
}
