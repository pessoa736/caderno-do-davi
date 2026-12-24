// Retrato de onde a pessoa está no curso, pelo que ela marcou na /grade: o caminho já feito, o que está liberado e os índices.
// Funções puras, sem React nem localStorage, para o `npm test` chamar direto (imports relativos com .ts).
import { contarPeriodos, indices, PERIODO_RE, satisfaz, type Grade, type Item } from "./grade.ts";
import type { GradeState, LinhaSalva, Marca } from "./grade-store.ts";

type Marcas = Record<string, Marca>;

export interface Caminho {
  pagas: number; // matérias desta estrutura, obrigatórias e optativas
  pagando: number;
  obrig: number;
  obrigPagas: number;
  h: number; // horas que contam para se formar: obrigatórias pagas e optativas pagas até o mínimo
  hTotal: number; // obrigatórias mais o mínimo de optativas; as atividades complementares ficam de fora
  hOptFaltam: number;
  pct: number; // arredondado para baixo: 100 só quando não falta nada
}

/** Quanto do curso a pessoa já fez. Optativa além do mínimo não conta: ela não aproxima do fim. */
export function caminho(g: Grade, marcas: Marcas): Caminho {
  let pagas = 0, pagando = 0, obrig = 0, obrigPagas = 0, hObrig = 0, hObrigPagas = 0, hOptPagas = 0;
  for (const it of g.itens.values()) {
    const m = marcas[it.code];
    if (m === "feita") pagas++;
    if (m === "cursando") pagando++;
    if (it.obrigatoria) {
      obrig++;
      hObrig += it.ch;
      if (m === "feita") {
        obrigPagas++;
        hObrigPagas += it.ch;
      }
    } else if (m === "feita") hOptPagas += it.ch;
  }
  const min = g.estrutura.chOptMin;
  const h = hObrigPagas + Math.min(min, hOptPagas);
  const hTotal = hObrig + min;
  return { pagas, pagando, obrig, obrigPagas, h, hTotal, hOptFaltam: Math.max(0, min - hOptPagas), pct: hTotal ? Math.floor((100 * h) / hTotal) : 0 };
}

/**
 * Obrigatórias que a pessoa ainda não pagou e já pode pagar, na ordem do curso. Com `contaPagando`, o que ela está
 * pagando agora vale como pago: é a pergunta do próximo semestre, e não a de hoje.
 */
export function jaPode(g: Grade, marcas: Marcas, contaPagando: boolean): Item[] {
  const tem = (c: string) => marcas[c] === "feita" || (contaPagando && marcas[c] === "cursando");
  return [...g.itens.values()]
    .filter((it) => it.obrigatoria && !tem(it.code) && marcas[it.code] !== "cursando" && satisfaz(it.pre, tem))
    .sort((a, b) => a.nivel! - b.nivel! || a.code.localeCompare(b.code));
}

/** Obrigatórias de cada semestre ideal, em ordem. */
export function niveis(g: Grade): [number, Item[]][] {
  const m = new Map<number, Item[]>();
  for (const it of g.itens.values()) if (it.obrigatoria) m.set(it.nivel!, [...(m.get(it.nivel!) ?? []), it]);
  return [...m.entries()].sort((a, b) => a[0] - b[0]);
}

/** Marcas depois de tocar num semestre inteiro: tudo pago, ou, se já estava tudo pago, sem marca. */
export function semestreInteiro(its: Item[], marcas: Marcas): Marcas {
  const out = { ...marcas };
  const tudo = its.every((it) => marcas[it.code] === "feita");
  for (const it of its)
    if (tudo) delete out[it.code];
    else out[it.code] = "feita";
  return out;
}

/** Nota digitada: número de 0 a 10, `null` se vazia, NaN se não dá para entender. */
export function lerNota(s: string): number | null {
  const t = s.trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 && n <= 10 ? n : NaN;
}

export interface LinhaLida {
  l: LinhaSalva;
  i: number;
  n: number | null;
  p: string;
  pOk: boolean;
  fora: boolean; // semestre atual sem a opção de contar com ele: fica fora da conta
}

/** As linhas da calculadora já lidas, o P e os índices. `atual` é o semestre de hoje, ou null onde não há data (servidor). */
export function indicesDe(st: Pick<GradeState, "linhas" | "periodos" | "pManual" | "contarAtual">, e: { chTotal: number; prazoPadrao: number }, atual: string | null) {
  const info: LinhaLida[] = st.linhas.map((l, i) => {
    const p = l.periodo?.trim() ?? "";
    const pOk = PERIODO_RE.test(p) && (!atual || p <= atual);
    return { l, i, n: lerNota(l.nota), p, pOk, fora: pOk && p === atual && !st.contarAtual };
  });
  const lista = contarPeriodos(info.filter((x) => x.pOk).map((x) => x.p), atual, st.contarAtual);
  const P = st.pManual ? st.periodos : lista.length;
  const r = indices(
    info.filter((x) => !x.fora).map((x) => ({ ch: x.l.ch, nota: x.n === null || Number.isNaN(x.n) ? null : x.n, situacao: x.l.situacao })),
    P,
    e.chTotal,
    e.prazoPadrao,
  );
  return { info, lista, P, r };
}
