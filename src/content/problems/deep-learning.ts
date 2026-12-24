import type { Problem } from "../types.ts";
import { atencao, zeroShot } from "../../lib/dl.ts";

// Problemas da Unidade 3 de Deep Learning para o Lua Lab: a conta de cada tópico, à mão, num laço.
// A solução que o aluno vê são os blocos de lua-dl.ts, conferidos no `npm test` contra o `reference` daqui.

type Passo = { s: number; a: number; r: number; prox: number; fim: boolean };

function qLearning(Q: number[][], passos: Passo[], alfa: number, gama: number): number[][] {
  const T = Q.map((l) => [...l]);
  for (const p of passos) {
    const futuro = p.fim ? 0 : Math.max(...T[p.prox - 1]);
    T[p.s - 1][p.a - 1] += alfa * (p.r + gama * futuro - T[p.s - 1][p.a - 1]);
  }
  return T;
}

type Caixa = number[]; // {x1, y1, x2, y2}
function iouCaixas(a: Caixa, b: Caixa): number {
  const larg = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
  const alt = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  if (larg <= 0 || alt <= 0) return 0;
  const area = (c: Caixa) => (c[2] - c[0]) * (c[3] - c[1]);
  return (larg * alt) / (area(a) + area(b) - larg * alt);
}

function classificar(imagem: number[], textos: number[][], tau: number) {
  const { probs } = zeroShot(imagem, textos, tau);
  const prob = Math.max(...probs);
  return { classe: probs.indexOf(prob) + 1, prob };
}

export const deepLearningProblems: Problem[] = [
  {
    id: "dl-q-learning",
    subject: "deep-learning",
    topic: "aprendizado-por-reforco",
    title: "Q-learning: corrigir a tabela passo a passo",
    difficulty: 2,
    statement: `O agente guarda na tabela Q o valor de cada ação em cada estado. A cada passo ele vê a recompensa e corrige um pouco a estimativa:

$$ Q(s,a) \\leftarrow Q(s,a) + \\alpha\\left[\\,r + \\gamma\\,\\max_{a'} Q(s',a') - Q(s,a)\\right]

Escreva \`qLearning(Q, passos, alfa, gama)\`, que aplica as correções **na ordem** e retorna a tabela corrigida.

- Q: \`Q[s][a]\` é o valor da ação a no estado s, contando os dois a partir de 1;
- passos: cada um tem s, a, a recompensa r, o estado seguinte prox e fim;
- se fim for verdadeiro, o episódio acabou e não há futuro: o alvo é só r.

As correções se encadeiam: a segunda já usa a tabela que a primeira mudou.`,
    functionName: "qLearning",
    examples: [
      { args: [[[0.5, 0], [0.8, 0.2]], [{ s: 1, a: 1, r: -0.04, prox: 2, fim: false }], 0.5, 0.9], note: "a conta do exemplo resolvido do tópico" },
      { args: [[[0, 0], [0, 0]], [{ s: 2, a: 1, r: 1, prox: 1, fim: true }], 0.5, 0.9], note: "chegou ao fim: o alvo é só a recompensa" },
    ],
    hidden: [
      { args: [[[0, 0], [0, 0]], [{ s: 2, a: 1, r: 1, prox: 1, fim: true }, { s: 1, a: 2, r: 0, prox: 2, fim: false }], 0.5, 0.9], note: "a segunda correção já usa a primeira" },
      { args: [[[0.3, 0.7], [0.1, 0.9]], [{ s: 1, a: 1, r: 0, prox: 2, fim: false }], 0.1, 0.95], note: "o maior valor do estado seguinte é o da outra ação" },
      { args: [[[1, 2], [3, 4]], [{ s: 1, a: 2, r: 5, prox: 2, fim: true }], 1, 0.9], note: "α = 1 troca o valor pelo alvo" },
      { args: [[[1, 2], [3, 4]], [{ s: 2, a: 2, r: -1, prox: 1, fim: false }], 0.25, 0], note: "γ = 0: só a recompensa importa" },
      { args: [[[0.2, 0.4, 0.1], [0, 0, 0], [0.6, 0.5, 0.9]], [{ s: 1, a: 3, r: -0.04, prox: 3, fim: false }, { s: 3, a: 1, r: 1, prox: 3, fim: true }], 0.3, 0.9], note: "três estados e três ações" },
      { args: [[[0.5, 0.5], [0.5, 0.5]], [], 0.5, 0.9], note: "nenhum passo: a tabela não muda" },
    ],
    tolerance: 1e-9,
    hints: [],
    reference: qLearning as Problem["reference"],
  },
  {
    id: "dl-iou",
    subject: "deep-learning",
    topic: "modelos-pre-treinados",
    title: "IoU de duas caixas",
    difficulty: 1,
    statement: `Para saber se um modelo acertou o objeto, compara-se a caixa prevista com a anotada pela interseção sobre a união:

$$ \\text{IoU} = \\dfrac{\\text{área da interseção}}{\\text{área da união}}

Escreva \`iou(a, b)\`, em que cada caixa é \`{x1, y1, x2, y2}\`, com o canto de menor x e y primeiro. Retorne o IoU, de 0 a 1. Caixas que não se tocam, ou que só encostam, dão 0.

A mesma conta vale para máscaras, como as do SAM: em vez de área, conte pixels.`,
    functionName: "iou",
    examples: [
      { args: [[0, 0, 10, 10], [5, 0, 15, 10]], note: "metade de cada uma: 50 / 150" },
      { args: [[0, 0, 4, 4], [0, 0, 4, 4]], note: "iguais" },
    ],
    hidden: [
      { args: [[0, 0, 10, 10], [2, 2, 6, 6]], note: "uma dentro da outra" },
      { args: [[0, 0, 4, 4], [6, 0, 10, 4]], note: "separadas só na horizontal" },
      { args: [[0, 0, 4, 4], [0, 7, 4, 12]], note: "separadas só na vertical" },
      { args: [[0, 0, 4, 4], [6, 6, 9, 9]], note: "separadas nas duas direções" },
      { args: [[0, 0, 5, 5], [5, 0, 10, 5]], note: "só encostam" },
      { args: [[1, 2, 7, 9], [3, 4, 12, 11]] },
      { args: [[0, 0, 20, 2], [9, 0, 11, 20]], note: "em cruz" },
      { args: [[2.5, 1.5, 8, 6], [4, 0, 9.5, 5]], note: "cantos que não são inteiros" },
    ],
    tolerance: 1e-9,
    hints: [],
    reference: iouCaixas as Problem["reference"],
  },
  {
    id: "dl-atencao",
    subject: "deep-learning",
    topic: "transformer-e-atencao",
    title: "Atenção de uma consulta, à mão",
    difficulty: 3,
    statement: `Uma palavra pergunta e as outras respondem. Para a consulta **q**, com chaves $k_i$ e valores $v_i$:

$$ e_i = \\dfrac{q \\cdot k_i}{\\sqrt{d}} \\qquad p_i = \\dfrac{e^{\\,e_i}}{\\sum_j e^{\\,e_j}} \\qquad \\text{saída} = \\sum_i p_i\\,v_i

Escreva \`atencao(q, K, V)\`, em que K e V são listas de vetores na mesma ordem e d é o tamanho de q. Retorne uma tabela com:

- pesos: a lista dos $p_i$, que soma 1;
- saida: o vetor misturado, do tamanho dos valores.`,
    functionName: "atencao",
    examples: [
      { args: [[1, 0], [[1, 0], [0, 1]], [[10, 0], [0, 10]]], note: "a primeira chave combina mais" },
      { args: [[0, 0], [[1, 2], [3, 4]], [[2], [4]]], note: "consulta nula: pesos iguais, saída na média" },
    ],
    hidden: [
      { args: [[2, 1, 0, 1], [[1, 1, 0, 0], [0, 1, 1, 1], [2, 0, 0, 1]], [[1, 0], [0, 1], [1, 1]]], note: "d = 4: divide por 2" },
      { args: [[3, -1], [[2, 0], [-1, 1], [0, -2]], [[1, 2, 3], [4, 5, 6], [7, 8, 9]]], note: "valores maiores que a consulta" },
      { args: [[1, 1], [[0.5, 0.5]], [[7, -3]]], note: "uma palavra só: peso 1" },
      { args: [[4, 4], [[1, 1], [-1, -1]], [[1], [0]]], note: "quase todo o peso numa palavra" },
      { args: [[0.5, -0.2, 0.1], [[0.3, 0.8, -0.5], [0.9, 0.1, 0.4]], [[0.2, 0.4], [0.6, 0.8]]] },
    ],
    tolerance: 1e-6,
    hints: [],
    reference: ((q: number[], K: number[][], V: number[][]) => {
      const { pesos, saida } = atencao(q, K, V);
      return { pesos, saida };
    }) as Problem["reference"],
  },
  {
    id: "dl-zero-shot",
    subject: "deep-learning",
    topic: "vlms",
    title: "Classificar sem treinar: zero-shot do CLIP",
    difficulty: 2,
    statement: `O CLIP transforma a foto num vetor e cada frase candidata em outro. A classe é a frase mais parecida, e a confiança sai da softmax das semelhanças divididas pela temperatura τ:

$$ s_i = \\dfrac{x \\cdot t_i}{|x|\\,|t_i|} \\qquad p_i = \\dfrac{e^{\\,s_i/\\tau}}{\\sum_j e^{\\,s_j/\\tau}}

Escreva \`zeroShot(imagem, textos, tau)\`. Retorne uma tabela com:

- classe: a posição da frase escolhida, contando a partir de 1 (em empate, a primeira);
- prob: a probabilidade dela.

O tamanho do vetor não pode contar, só a direção: por isso a divisão pelos módulos.`,
    functionName: "zeroShot",
    examples: [
      { args: [[1, 0], [[1, 0], [0, 1]], 1], note: "s = 1 e 0" },
      { args: [[0.6, 0.8], [[1, 0], [0, 1], [0.8, 0.6]], 0.1], note: "temperatura baixa: mais certeza" },
    ],
    hidden: [
      { args: [[1, 1], [[10, 0], [1, 1]], 0.5], note: "vetor comprido não é vetor parecido" },
      { args: [[3, 4], [[0.6, 0.8], [6, 8]], 1], note: "mesma direção: empate, fica o primeiro" },
      { args: [[1, 2, 3], [[1, 2, 2.5], [3, 2, 1], [-1, -2, -3]], 0.07], note: "a temperatura do CLIP" },
      { args: [[0.2, -0.5, 0.4], [[0.1, 0.5, 0.2], [0.3, -0.4, 0.5]], 0.2] },
      { args: [[2, 1], [[-2, -1], [-1, 2]], 1], note: "nenhuma combina: a menos ruim" },
    ],
    tolerance: 1e-6,
    hints: [],
    reference: classificar as Problem["reference"],
  },
];
