// Contas das simulações de Deep Learning, Unidade 3 (Transformer, aprendizado por reforço e VLMs).
// Funções puras: as simulações desenham, o npm test confere. Os vetores e o mundo de grade são de brinquedo,
// pequenos para caber na tela; as fórmulas são as mesmas dos modelos de verdade.

// ---------- utilidades ----------

export const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
export const norma = (a: number[]) => Math.sqrt(dot(a, a));
export const cosseno = (a: number[], b: number[]) => dot(a, b) / (norma(a) * norma(b));

/** Softmax estável: subtrai o máximo antes do exponencial. Entradas −Infinity (máscara) viram peso 0. */
export function softmax(z: number[], temperatura = 1): number[] {
  const m = Math.max(...z);
  const e = z.map((x) => (x === -Infinity ? 0 : Math.exp((x - m) / temperatura)));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

/** Entropia em bits de uma distribuição: 0 = toda a massa num item; log₂ n = espalhada por igual. */
export const entropiaBits = (p: number[]) => -p.reduce((s, x) => s + (x > 0 ? x * Math.log2(x) : 0), 0);

/** Gerador pseudoaleatório com semente (mulberry32): mesma semente, mesma sequência. */
export function rng(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Normal padrão por Box–Muller. */
export function normal(r: () => number): number {
  const u = Math.max(r(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}

// ---------- atenção ----------

/** Atenção de uma consulta: escores q·kᵢ (divididos por √d se `escalar`), pesos pela softmax e saída Σ pesoᵢ·vᵢ. */
export function atencao(q: number[], K: number[][], V: number[][], escalar = true) {
  const d = q.length;
  const escores = K.map((k) => dot(q, k) / (escalar ? Math.sqrt(d) : 1));
  const pesos = softmax(escores);
  const saida = V[0].map((_, j) => pesos.reduce((s, p, i) => s + p * V[i][j], 0));
  return { escores, pesos, saida };
}

/** Matriz de atenção n×n de Q e K: linha i = pesos que o token i dá a cada token. Com `causal`, o token i só vê j ≤ i. */
export function matrizAtencao(Q: number[][], K: number[][], { escalar = true, causal = false } = {}): number[][] {
  const d = Q[0].length;
  return Q.map((q, i) => softmax(K.map((k, j) => (causal && j > i ? -Infinity : dot(q, k) / (escalar ? Math.sqrt(d) : 1)))));
}

/** n vetores de dimensão d com componentes normais padrão, sempre os mesmos para a mesma semente. */
export function vetoresAleatorios(n: number, d: number, semente: number): number[][] {
  const r = rng(semente);
  return Array.from({ length: n }, () => Array.from({ length: d }, () => normal(r)));
}

/** Média, entre as linhas, do maior peso de cada linha: perto de 1 = a softmax saturou (cada token olha um só). */
export const pesoMaximoMedio = (A: number[][]) => A.reduce((s, l) => s + Math.max(...l), 0) / A.length;

/** Desvio padrão de uma lista. */
export function desvio(x: number[]): number {
  const m = x.reduce((a, b) => a + b, 0) / x.length;
  return Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / x.length);
}

/** Parâmetros de uma camada de atenção com h cabeças em dimensão d_model: W_Q, W_K, W_V e W_O, cada uma d×d com viés. */
export const parametrosAtencao = (dModelo: number) => 4 * (dModelo * dModelo + dModelo);

// ---------- aprendizado por reforço ----------

/** Retorno descontado G = Σ γᵗ rₜ, com t a partir de 0. */
export const retorno = (r: number[], gama: number) => r.reduce((s, x, t) => s + gama ** t * x, 0);

export type Acao = 0 | 1 | 2 | 3; // cima, direita, baixo, esquerda
export const ACOES: Acao[] = [0, 1, 2, 3];
export const SETA = ["↑", "→", "↓", "←"];
const DL = [-1, 0, 1, 0];
const DC = [0, 1, 0, -1];

/** Mundo de grade: 4 × 4, determinístico. Entrar na meta dá +1, no buraco dá −1 (os dois terminam o episódio); cada outro passo custa `custo`. */
export interface Mundo {
  linhas: number;
  colunas: number;
  inicio: number;
  meta: number;
  buraco: number;
  parede: number;
  custo: number;
}
export const mundo: Mundo = { linhas: 4, colunas: 4, inicio: 12, meta: 3, buraco: 7, parede: 5, custo: -0.04 };

export const terminal = (m: Mundo, s: number) => s === m.meta || s === m.buraco;

/** Um passo: borda e parede deixam o agente onde está. */
export function passo(m: Mundo, s: number, a: Acao): { s2: number; r: number; fim: boolean } {
  const l = Math.floor(s / m.colunas) + DL[a];
  const c = (s % m.colunas) + DC[a];
  let s2 = l < 0 || l >= m.linhas || c < 0 || c >= m.colunas ? s : l * m.colunas + c;
  if (s2 === m.parede) s2 = s;
  const r = s2 === m.meta ? 1 : s2 === m.buraco ? -1 : m.custo;
  return { s2, r, fim: terminal(m, s2) };
}

export const novoQ = (m: Mundo) => Array.from({ length: m.linhas * m.colunas }, () => [0, 0, 0, 0]);

/** Ação com o maior Q; empate decidido pelo sorteio `r` (ou pela primeira, sem sorteio). */
export function gulosa(q: number[], r?: () => number): Acao {
  const mx = Math.max(...q);
  const melhores = ACOES.filter((a) => q[a] >= mx - 1e-12);
  return r ? melhores[Math.floor(r() * melhores.length)] : melhores[0];
}

export interface Hiper {
  alfa: number; // taxa de aprendizado
  gama: number; // desconto
  eps: number; // exploração ε-greedy
}

/** Um episódio de Q-learning, do início até um terminal ou até `maxPassos`. Altera Q no lugar. */
export function episodioQ(m: Mundo, Q: number[][], h: Hiper, r: () => number, maxPassos = 100) {
  let s = m.inicio;
  let G = 0;
  const caminho = [s];
  for (let t = 0; t < maxPassos; t++) {
    const a: Acao = r() < h.eps ? ACOES[Math.floor(r() * 4)] : gulosa(Q[s], r);
    const { s2, r: rec, fim } = passo(m, s, a);
    const alvo = rec + (fim ? 0 : h.gama * Math.max(...Q[s2]));
    Q[s][a] += h.alfa * (alvo - Q[s][a]);
    G += h.gama ** t * rec;
    s = s2;
    caminho.push(s);
    if (fim) break;
  }
  return { retorno: G, passos: caminho.length - 1, caminho };
}

/** Q ótimo por iteração de valor (o mundo é conhecido e determinístico): a referência que o Q-learning deve alcançar. */
export function qOtimo(m: Mundo, gama: number, iter = 500): number[][] {
  let Q = novoQ(m);
  for (let k = 0; k < iter; k++) {
    Q = Q.map((_, s) =>
      terminal(m, s) || s === m.parede
        ? [0, 0, 0, 0]
        : ACOES.map((a) => {
            const { s2, r, fim } = passo(m, s, a);
            return r + (fim ? 0 : gama * Math.max(...Q[s2]));
          }),
    );
  }
  return Q;
}

/** Caminho guloso a partir do início (sem exploração), até um terminal ou até repetir casa. */
export function caminhoGuloso(m: Mundo, Q: number[][], max = 20): number[] {
  let s = m.inicio;
  const c = [s];
  for (let t = 0; t < max && !terminal(m, s); t++) {
    s = passo(m, s, gulosa(Q[s])).s2;
    if (c.includes(s)) {
      c.push(s);
      break;
    }
    c.push(s);
  }
  return c;
}

// ---------- VLMs ----------

/** Tokens de imagem de um ViT: (H/P)·(W/P) patches, mais 1 se houver o token [CLS]. */
export const tokensVit = (lado: number, patch: number, cls = true) => (lado / patch) ** 2 + (cls ? 1 : 0);

/** Parâmetros da projeção de patches: cada patch P×P×C vira um vetor de dimensão d (matriz e viés). */
export const parametrosPatch = (patch: number, canais: number, d: number) => patch * patch * canais * d + d;

/** Zero-shot no estilo do CLIP: cosseno entre a imagem e cada frase, dividido pela temperatura, e softmax. */
export function zeroShot(imagem: number[], textos: number[][], temperatura: number) {
  const sims = textos.map((t) => cosseno(imagem, t));
  return { sims, probs: softmax(sims, temperatura) };
}

/**
 * Perda contrastiva do CLIP (InfoNCE simétrica) para um lote: S = sims/τ; a perda é a média das entropias cruzadas
 * das linhas (imagem → texto certo, na diagonal) e das colunas (texto → imagem certa).
 */
export function perdaContrastiva(imgs: number[][], txts: number[][], temperatura: number): number {
  const S = imgs.map((i) => txts.map((t) => cosseno(i, t) / temperatura));
  const ce = (linha: number[], k: number) => -Math.log(softmax(linha)[k]);
  const n = S.length;
  const linhas = S.reduce((s, l, k) => s + ce(l, k), 0) / n;
  const colunas = S[0].reduce((s, _, k) => s + ce(S.map((l) => l[k]), k), 0) / n;
  return (linhas + colunas) / 2;
}

// ---------- modelos pré-treinados: características congeladas e máscaras ----------

export interface Rotulado {
  v: number[];
  classe: number;
}

/** 1-vizinho mais próximo por cosseno: a classe do exemplo rotulado mais parecido com a consulta. */
export function vizinhoMaisProximo(q: number[], suporte: Rotulado[]): { classe: number; indice: number; cosseno: number } {
  let melhor = { classe: -1, indice: -1, cosseno: -Infinity };
  suporte.forEach((s, i) => {
    const c = cosseno(q, s.v);
    if (c > melhor.cosseno) melhor = { classe: s.classe, indice: i, cosseno: c };
  });
  return melhor;
}

/** Pontos de brinquedo em 2D, na direção de cada classe com um espalhamento angular (graus): características "boas" separam as classes. */
export function pontosPorClasse(centros: number[], porClasse: number, espalhamento: number, semente: number): Rotulado[] {
  const r = rng(semente);
  return centros.flatMap((c, classe) =>
    Array.from({ length: porClasse }, () => {
      const a = ((c + espalhamento * normal(r)) * Math.PI) / 180;
      return { v: [Math.cos(a), Math.sin(a)], classe };
    }),
  );
}

/** Acerto do 1-NN num conjunto de teste. */
export const acertoKnn = (teste: Rotulado[], suporte: Rotulado[]) => teste.filter((t) => vizinhoMaisProximo(t.v, suporte).classe === t.classe).length / teste.length;

/** Máscara n × n (linha a linha) de uma elipse com centro (cx, cy) e semieixos rx, ry, em unidades de célula. */
export function mascaraElipse(n: number, cx: number, cy: number, rx: number, ry: number): boolean[] {
  return Array.from({ length: n * n }, (_, k) => {
    const x = (k % n) + 0.5;
    const y = Math.floor(k / n) + 0.5;
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  });
}

/** Interseção sobre união de duas máscaras: |A ∩ B| / |A ∪ B|. Duas máscaras vazias contam como 1. */
export function iou(a: boolean[], b: boolean[]): number {
  let i = 0;
  let u = 0;
  a.forEach((x, k) => {
    if (x && b[k]) i++;
    if (x || b[k]) u++;
  });
  return u ? i / u : 1;
}

/** Coeficiente de Dice: 2|A ∩ B| / (|A| + |B|). Vale 2·IoU/(1 + IoU). */
export function dice(a: boolean[], b: boolean[]): number {
  let i = 0;
  let s = 0;
  a.forEach((x, k) => {
    if (x && b[k]) i++;
    s += (x ? 1 : 0) + (b[k] ? 1 : 0);
  });
  return s ? (2 * i) / s : 1;
}
