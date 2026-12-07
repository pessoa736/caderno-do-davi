// Contas das simulações de CTS II. Funções puras: as simulações desenham, o npm test confere.
// Todos os números são de modelos de brinquedo, com dados fictícios: servem para ver o argumento
// dos textos funcionando, não para descrever um país, um sistema ou um orçamento real.

// ---------- Desenvolvimento (Sen): um índice depende dos pesos ----------

export type Dimensao = "renda" | "vida" | "escola" | "voz";
export const dimensoes: { id: Dimensao; nome: string; unidade: string }[] = [
  { id: "renda", nome: "renda per capita", unidade: "R$/mês" },
  { id: "vida", nome: "expectativa de vida", unidade: "anos" },
  { id: "escola", nome: "alfabetização", unidade: "%" },
  { id: "voz", nome: "liberdade política", unidade: "de 0 a 10" },
];

export interface Regiao { id: string; nome: string; renda: number; vida: number; escola: number; voz: number }
/** Quatro regiões fictícias. A é a mais rica e a que vive menos, como no contraste de Sen entre renda e sobrevivência. */
export const regioes: Regiao[] = [
  { id: "A", nome: "Região A", renda: 4000, vida: 66, escola: 85, voz: 3 },
  { id: "B", nome: "Região B", renda: 800, vida: 75, escola: 95, voz: 8 },
  { id: "C", nome: "Região C", renda: 2000, vida: 71, escola: 90, voz: 5 },
  { id: "D", nome: "Região D", renda: 300, vida: 58, escola: 60, voz: 6 },
];

/** Cada dimensão vira um número de 0 a 1. A renda entra em escala logarítmica (de R$ 100 a R$ 5 000), porque o primeiro real pesa mais que o milésimo. */
export function normalizar(r: Regiao): Record<Dimensao, number> {
  const c = (x: number) => Math.max(0, Math.min(1, x));
  return {
    renda: c(Math.log(r.renda / 100) / Math.log(50)),
    vida: c((r.vida - 50) / 35),
    escola: c(r.escola / 100),
    voz: c(r.voz / 10),
  };
}

/** Média ponderada das dimensões normalizadas. Pesos zerados ficam de fora; se todos forem zero, devolve 0. */
export function indice(r: Regiao, pesos: Record<Dimensao, number>): number {
  const n = normalizar(r);
  const soma = dimensoes.reduce((s, d) => s + pesos[d.id], 0);
  if (soma <= 0) return 0;
  return dimensoes.reduce((s, d) => s + pesos[d.id] * n[d.id], 0) / soma;
}

/** Regiões da maior para a menor nota. */
export function ranking(pesos: Record<Dimensao, number>, rs: Regiao[] = regioes): { r: Regiao; nota: number }[] {
  return rs.map((r) => ({ r, nota: indice(r, pesos) })).sort((a, b) => b.nota - a.nota);
}

// ---------- Tecnologia social (Dagnino e Bagattolli): AD = c.C + g.G + e.E + s.S ----------

/**
 * Fatia da agenda decisória que vai para C&T voltada à inclusão social.
 * s = peso dos movimentos sociais (cuja agenda S é toda de TS, como o texto aproxima).
 * x = quanto da agenda da comunidade de pesquisa (C) já foi conquistado para problemas da TS.
 * O resto, 1 − s, é dividido igualmente entre comunidade, governo e empresa: simplificação do modelo.
 */
export function agenda(s: number, x: number) {
  const outros = (1 - s) / 3;
  return { c: outros, g: outros, e: outros, s, social: s + outros * x };
}

// ---------- Modulação algorítmica: acurácia média × erro por grupo ----------

/** Erro do modelo para um grupo, em função da fatia desse grupo nos dados de treino. Curva ilustrativa: 1 % com metade ou mais dos dados, até 36 % sem nenhum dado. */
export function erroGrupo(fatiaTreino: number): number {
  const f = Math.max(0, Math.min(0.5, fatiaTreino));
  return 0.01 + 0.35 * (1 - f / 0.5) ** 2;
}

/**
 * Grupo 1 = maioria dos dados; grupo 2 = minoria. pTreino e pTeste são as fatias do grupo 2 no treino e no teste.
 * A acurácia "anunciada" é a média na base de teste; a "da população" supõe os dois grupos meio a meio.
 */
export function acuracia(pTreino: number, pTeste: number) {
  const e1 = erroGrupo(1 - pTreino);
  const e2 = erroGrupo(pTreino);
  return { e1, e2, anunciada: 1 - ((1 - pTeste) * e1 + pTeste * e2), populacao: 1 - (e1 + e2) / 2 };
}

/** Acurácia média de uma base com fração p do grupo B, dados os erros de cada grupo. */
export const acuraciaMedia = (p: number, eA: number, eB: number) => 1 - ((1 - p) * eA + p * eB);

// ---------- Modulação algorítmica: variável substituta (proxy) ----------

/**
 * O modelo não vê o grupo, só o bairro. Aprendeu do histórico: aprova taxaX no bairro X e taxaY no bairro Y.
 * Segregação r ∈ [0, 1]: fração do grupo A no bairro X = (1 + r)/2; do grupo B = (1 − r)/2.
 */
export function substituta(r: number, taxaX = 0.4, taxaY = 0.1) {
  const xA = (1 + r) / 2;
  const xB = (1 - r) / 2;
  const a = xA * taxaX + (1 - xA) * taxaY;
  const b = xB * taxaX + (1 - xB) * taxaY;
  return { xA, xB, a, b, razao: a > 0 ? b / a : 1 };
}

/** Aprovação de um grupo que tem a fração fX no bairro X. */
export const aprovacao = (fX: number, taxaX: number, taxaY: number) => fX * taxaX + (1 - fX) * taxaY;

// ---------- Modulação algorítmica: ciclo de retroalimentação ----------

/**
 * Dois bairros com a MESMA taxa real de ocorrências. A cada rodada, 100 patrulhas são divididas
 * pelos registros acumulados (peso r^k: k = 1 divide na proporção, k > 1 concentra no que tem mais),
 * e cada patrulha registra o que vê: os registros novos seguem as patrulhas, não o crime real.
 * Devolve a fração das patrulhas no bairro 1 em cada rodada (rodada 0 = antes de começar).
 */
export function ciclo(inicial1: number, k: number, rodadas: number, registrosIniciais = 20, porRodada = 10): number[] {
  let r1 = registrosIniciais * inicial1;
  let r2 = registrosIniciais * (1 - inicial1);
  const out: number[] = [];
  for (let t = 0; t <= rodadas; t++) {
    const p1 = r1 ** k / (r1 ** k + r2 ** k);
    out.push(p1);
    r1 += porRodada * p1;
    r2 += porRodada * (1 - p1);
  }
  return out;
}

// ---------- Desenvolvimento (Lisboa): quantos planetas? ----------

/**
 * Mundo de brinquedo: uma fatia `ricos` da população consome `padrao` vezes o que consome o resto.
 * Uma fração `adocao` do resto passa a consumir como os ricos. Devolve o consumo total em
 * "Terras de hoje" (1 = o consumo total da situação inicial, sem adoção).
 */
export function planetas(adocao: number, padrao: number, ricos = 0.2): number {
  const hoje = ricos * padrao + (1 - ricos);
  const depois = ricos * padrao + (1 - ricos) * (adocao * padrao + (1 - adocao));
  return depois / hoje;
}

// ---------- Tecnologia social (Dagnino): escala ótima sempre crescente ----------

/** Quatro gerações de uma tecnologia: cada uma custa 4× mais para instalar e gasta metade por unidade. Custo em mil reais. */
export const geracoes = [1, 2, 3, 4].map((g) => ({ g, fixo: 10 * 4 ** (g - 1), variavel: 10 / 2 ** (g - 1) }));

/** Custo por unidade produzida, com volume q (unidades por semana). */
export const custoUnitario = (g: { fixo: number; variavel: number }, q: number) => g.fixo / q + g.variavel;

/** Geração mais barata por unidade num volume q. */
export const melhorGeracao = (q: number) => geracoes.reduce((m, g) => (custoUnitario(g, q) < custoUnitario(m, q) ? g : m));
