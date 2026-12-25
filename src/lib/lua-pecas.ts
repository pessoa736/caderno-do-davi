// Peças do Lua Lab: embaralhar os blocos, plantar um erro num programa certo e facilitar depois de errar.
// Funções puras: o `npm test` passa todos os problemas e todas as armadilhas por aqui.

export interface Pecas {
  blocks: string[]; // a solução, na ordem
  distractors: string[]; // armadilhas
}

/** Uma peça do monte: o texto e o lugar dela na solução (−1 = armadilha). */
export interface Peca {
  texto: string;
  lugar: number;
}

/** Sempre a mesma ordem para o mesmo problema: o que ficou salvo aponta para a posição no monte. */
export function embaralhar<T>(arr: T[], semente: string): T[] {
  let s = [...semente].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const r = [...arr];
  for (let i = r.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) >>> 0;
    const j = s % (i + 1);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export const monte = (spec: Pecas, id: string): Peca[] =>
  embaralhar([...spec.blocks.map((texto, lugar) => ({ texto, lugar })), ...spec.distractors.map((texto) => ({ texto, lugar: -1 }))], id);

/** O bloco da solução que uma armadilha imita: o que começa igual ou, se nenhum começa, o último com a mesma palavra-chave. */
export function blocoImitado(spec: Pecas, armadilha: string): number {
  const inicio = (t: string) => t.trim().split(/[ (=]/).slice(0, 3).join(" ");
  const palavra = (t: string) => t.trim().split(/\s/)[0];
  let k = spec.blocks.findIndex((b) => inicio(b) === inicio(armadilha));
  if (k < 0) k = spec.blocks.findIndex((b) => b.trim().slice(0, 8) === armadilha.trim().slice(0, 8));
  if (k < 0) k = spec.blocks.findLastIndex((b) => palavra(b) === palavra(armadilha));
  return k;
}

export interface Defeito {
  blocos: string[]; // a solução com uma armadilha no lugar do bloco que ela imita
  onde: number;
  errado: string;
  certo: string;
}

/** Modo Conserte: um programa quase certo, com um erro só. Cada armadilha do problema dá um erro. */
export function comErro(spec: Pecas, qual: number): Defeito {
  const errado = spec.distractors[qual % spec.distractors.length];
  const onde = blocoImitado(spec, errado);
  return { blocos: spec.blocks.map((b, i) => (i === onde ? errado : b)), onde, errado, certo: spec.blocks[onde] };
}

/** Primeira dica do Conserte: até 3 blocos seguidos com o errado no meio deles, sem dizer qual. Num programa de 3 blocos, são 2. */
export function suspeitos(n: number, onde: number, semente: string): number[] {
  const quantos = Math.min(3, n - 1);
  const recuo = [...semente].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % quantos;
  const inicio = Math.min(Math.max(0, onde - recuo), n - quantos);
  return Array.from({ length: quantos }, (_, i) => inicio + i);
}

/** O que já foi facilitado: posições do monte que saíram, e lugares i da solução colados ao i + 1. */
export interface Ajuda {
  fora: number[];
  colados: number[];
}
export const SEM_AJUDA: Ajuda = { fora: [], colados: [] };

/** Um bloco colado ao anterior anda com ele: só o primeiro do grupo aparece como peça. */
export const ehCabeca = (pecas: Peca[], ajuda: Ajuda, i: number) => pecas[i].lugar < 0 || !ajuda.colados.includes(pecas[i].lugar - 1);

/** A peça i e as que estão coladas nela, na ordem. */
export function grupo(pecas: Peca[], ajuda: Ajuda, i: number): number[] {
  const g = [i];
  for (let l = pecas[i].lugar; l >= 0 && ajuda.colados.includes(l); l++) g.push(pecas.findIndex((p) => p.lugar === l + 1));
  return g;
}

/** O que o próximo toque em Facilitar faz; null quando já não há o que facilitar sem entregar a resposta. */
export function proximaAjuda(pecas: Peca[], ajuda: Ajuda): "armadilha" | "colar" | null {
  if (pecas.some((p, i) => p.lugar < 0 && !ajuda.fora.includes(i))) return "armadilha";
  const blocos = pecas.filter((p) => p.lugar >= 0).length;
  return blocos - ajuda.colados.length > 3 ? "colar" : null;
}

/**
 * Menos blocos depois de errar: primeiro saem as armadilhas, uma por vez, a que está no programa antes das outras;
 * depois dois blocos vizinhos viram um, começando pelo primeiro par que a pessoa não pôs junto.
 */
export function facilitar(pecas: Peca[], ajuda: Ajuda, postas: number[]): { ajuda: Ajuda; postas: number[]; estava: boolean } | null {
  const qual = proximaAjuda(pecas, ajuda);
  if (!qual) return null;
  if (qual === "armadilha") {
    const armadilhas = pecas.map((_, i) => i).filter((i) => pecas[i].lugar < 0 && !ajuda.fora.includes(i));
    const naTela = armadilhas.find((i) => postas.includes(i));
    const sai = naTela ?? armadilhas[0];
    return { ajuda: { ...ajuda, fora: [...ajuda.fora, sai] }, postas: postas.filter((i) => i !== sai), estava: naTela !== undefined };
  }
  const soltos = pecas.map((p) => p.lugar).filter((l) => l >= 0 && l < pecas.filter((p) => p.lugar >= 0).length - 1 && !ajuda.colados.includes(l)).sort((a, b) => a - b);
  const lugarEm = (k: number) => (k >= 0 && k < postas.length ? pecas[postas[k]].lugar : -2);
  const junto = (l: number) => { const k = postas.findIndex((i) => pecas[i].lugar === l); return k >= 0 && lugarEm(k + 1) === l + 1; };
  const l = soltos.find((x) => !junto(x)) ?? soltos[0];
  const nova = { ...ajuda, colados: [...ajuda.colados, l] };
  // o grupo inteiro fica onde estava o primeiro bloco dele; se só a segunda metade estava no programa, ela volta para o monte
  const cabeca = pecas.findIndex((p, i) => p.lugar >= 0 && ehCabeca(pecas, nova, i) && grupo(pecas, nova, i).some((j) => pecas[j].lugar === l));
  const g = grupo(pecas, nova, cabeca);
  const estava = postas.includes(cabeca);
  return { ajuda: nova, postas: postas.flatMap((i) => (i === cabeca ? g : g.includes(i) ? [] : [i])), estava };
}
