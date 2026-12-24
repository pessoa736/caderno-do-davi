// Contas das simulações de Redes II: Dijkstra (OSPF) contra saltos (RIP), e a ordem de decisão do BGP.
export interface Enlace { a: string; b: string; custo: number; caiu?: boolean }
export interface Passo { fixado: string; dist: Record<string, number>; via: Record<string, string>; fixos: string[] }

const vizinhos = (es: Enlace[], u: string) => es.filter((e) => !e.caiu && (e.a === u || e.b === u)).map((e) => ({ v: e.a === u ? e.b : e.a, custo: e.custo }));

/** Dijkstra passo a passo: cada passo fixa um nó e mostra as distâncias conhecidas naquele momento. */
export function dijkstra(es: Enlace[], origem: string): Passo[] {
  const dist: Record<string, number> = { [origem]: 0 };
  const via: Record<string, string> = {};
  const fixos: string[] = [];
  const passos: Passo[] = [];
  for (;;) {
    // o menor não fixado; no empate, a ordem alfabética, para a simulação ser sempre igual
    const u = Object.keys(dist).filter((k) => !fixos.includes(k)).sort((x, y) => dist[x] - dist[y] || (x < y ? -1 : 1))[0];
    if (!u) return passos;
    fixos.push(u);
    for (const { v, custo } of vizinhos(es, u)) if (!fixos.includes(v) && dist[u] + custo < (dist[v] ?? Infinity)) (dist[v] = dist[u] + custo), (via[v] = u);
    passos.push({ fixado: u, dist: { ...dist }, via: { ...via }, fixos: [...fixos] });
  }
}
export function caminho(via: Record<string, string>, origem: string, destino: string): string[] | null {
  const c = [destino];
  while (c[0] !== origem) {
    if (!via[c[0]]) return null;
    c.unshift(via[c[0]]);
  }
  return c;
}
/** O que o RIP escolhe: o caminho com menos saltos, ignorando o custo. */
export const menosSaltos = (es: Enlace[], origem: string, destino: string) => {
  const p = dijkstra(es.map((e) => ({ ...e, custo: 1 })), origem);
  return caminho(p[p.length - 1].via, origem, destino);
};
export const custoDe = (es: Enlace[], c: string[]) => c.slice(1).reduce((s, v, i) => s + es.find((e) => !e.caiu && ((e.a === c[i] && e.b === v) || (e.b === c[i] && e.a === v)))!.custo, 0);

// ---------- BGP ----------
export interface RotaBgp { id: string; localPref: number; asPath: number; origem: 0 | 1 | 2; med: number; ebgp: boolean; igp: number }
export interface Etapa { criterio: string; regra: string; sobram: string[]; decidiu: boolean }
const CRITERIOS: { criterio: string; regra: string; nota: (r: RotaBgp) => number }[] = [
  { criterio: "LOCAL_PREF", regra: "maior", nota: (r) => -r.localPref },
  { criterio: "AS_PATH", regra: "mais curto", nota: (r) => r.asPath },
  { criterio: "ORIGIN", regra: "i < e < ?", nota: (r) => r.origem },
  { criterio: "MED", regra: "menor", nota: (r) => r.med },
  { criterio: "eBGP × iBGP", regra: "eBGP ganha", nota: (r) => (r.ebgp ? 0 : 1) },
  { criterio: "métrica IGP", regra: "menor", nota: (r) => r.igp },
];
/** Passa as rotas pelos critérios, em ordem, até sobrar uma. Empate total: fica a primeira (menor router ID). */
export function decidirBgp(rotas: RotaBgp[]): { vencedora: string; etapas: Etapa[] } {
  let r = [...rotas];
  const etapas: Etapa[] = [];
  for (const c of CRITERIOS) {
    const melhor = Math.min(...r.map(c.nota));
    const s = r.filter((x) => c.nota(x) === melhor);
    etapas.push({ criterio: c.criterio, regra: c.regra, sobram: s.map((x) => x.id), decidiu: r.length > 1 && s.length === 1 });
    r = s;
    if (r.length === 1) break;
  }
  return { vencedora: r[0].id, etapas };
}
